import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import WebSocket from 'ws';
import { createHostClock } from '../normal-window-local-2026-10-12/collector.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const hash = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');

export function verifySources() {
    const pins = JSON.parse(
        fs.readFileSync(path.join(root, 'source-pins.json'))
    );
    for (const p of pins) {
        if (hash(fs.readFileSync(path.resolve(root, p.file))) !== p.sha256)
            throw new Error('Changed browser-reader dependency: ' + p.file);
    }
    const require = createRequire(import.meta.url);
    const wsRequire = createRequire(require.resolve('ws'));
    for (const optional of ['bufferutil', 'utf-8-validate']) {
        let available = false;
        try {
            wsRequire.resolve(optional);
            available = true;
        } catch (error) {
            if (error.code !== 'MODULE_NOT_FOUND') throw error;
        }
        if (available)
            throw new Error(
                'Unqualified optional WebSocket dependency: ' + optional
            );
    }
}

export class Evidence {
    constructor(folder) {
        this.folder = path.resolve(folder);
        fs.mkdirSync(this.folder);
        this.sequence = 0;
        this.bytes = 0;
        this.failed = false;
    }
    write(name, value) {
        if (this.failed) throw new Error('Evidence sink failed');
        let fd;
        try {
            if (!/^[a-zA-Z0-9_.-]+$/.test(name))
                throw new Error('Unsafe evidence name');
            const bytes = Buffer.from(
                typeof value === 'string'
                    ? value
                    : JSON.stringify(value, null, 2) + '\n'
            );
            if (bytes.length > 32768 || this.bytes + bytes.length > 512 * 1024)
                throw new Error('Evidence byte budget exceeded');
            fd = fs.openSync(path.join(this.folder, name), 'wx');
            fs.writeFileSync(fd, bytes);
            fs.fsyncSync(fd);
            this.bytes += bytes.length;
            return { file: name, bytes: bytes.length, sha256: hash(bytes) };
        } catch (error) {
            this.failed = true;
            throw error;
        } finally {
            if (fd !== undefined) fs.closeSync(fd);
        }
    }
    event(direction, value) {
        if (++this.sequence > 128)
            throw new Error('Evidence event budget exceeded');
        return this.write(
            `${String(this.sequence).padStart(3, '0')}-${direction}.json`,
            value
        );
    }
}

export function validateRequest(endpoint, expected) {
    const ws = new URL(endpoint),
        url = new URL(expected.url);
    if (
        ws.protocol !== 'ws:' ||
        ws.hostname !== '127.0.0.1' ||
        !ws.port ||
        ws.username ||
        ws.password ||
        ws.search ||
        ws.hash ||
        !/^\/devtools\/page\/[a-zA-Z0-9_-]+$/.test(ws.pathname)
    )
        throw new Error('Exact loopback page WebSocket required');
    if (
        !['http:', 'https:'].includes(url.protocol) ||
        !['localhost', '127.0.0.1'].includes(url.hostname) ||
        url.username ||
        url.password ||
        url.hash ||
        url.searchParams.get('mode') !== 'test'
    )
        throw new Error('Exact local Diagnostic test URL required');
    for (const key of ['epoch', 'frameId', 'uniqueContextId'])
        if (
            typeof expected[key] !== 'string' ||
            !expected[key] ||
            expected[key].length > 128
        )
            throw new Error('Bounded document identity required: ' + key);
}

const SAMPLE = 'globalThis.__residencyDiagnostic.clock.sample()';

export class BrowserClockReader {
    constructor({ endpoint, expected, evidence }) {
        validateRequest(endpoint, expected);
        this.endpoint = endpoint;
        this.expected = Object.freeze({ ...expected });
        this.evidence = evidence;
        this.host = createHostClock();
        this.pending = new Map();
        this.contexts = new Map();
        this.requests = 0;
        this.messageBytes = 0;
        this.failed = null;
        this.state = 'new';
        this.reads = 0;
        this.last = -1;
        this.active = false;
    }
    fail(error) {
        if (!this.failed) this.failed = error;
        this.state = 'failed';
        for (const { reject } of this.pending.values()) reject(this.failed);
        this.pending.clear();
        if (this.socket && this.socket.readyState !== WebSocket.CLOSED)
            this.socket.terminate();
    }
    receive(raw) {
        try {
            if (this.failed || this.state === 'closed') return;
            this.messageBytes += raw.length;
            if (raw.length > 16384 || this.messageBytes > 256 * 1024)
                throw new Error('Protocol message budget exceeded');
            const text = raw.toString('utf8');
            this.evidence.event('receive', text);
            const message = JSON.parse(text);
            if (
                !message ||
                typeof message !== 'object' ||
                Array.isArray(message)
            )
                throw new Error('Invalid protocol message');
            if ('id' in message) {
                if (
                    'method' in message ||
                    !Number.isSafeInteger(message.id) ||
                    !this.pending.has(message.id)
                )
                    throw new Error('Unknown/ambiguous protocol response');
                const pending = this.pending.get(message.id);
                this.pending.delete(message.id);
                if (message.error)
                    pending.reject(
                        new Error(
                            'CDP refused: ' + JSON.stringify(message.error)
                        )
                    );
                else if (!message.result || typeof message.result !== 'object')
                    pending.reject(new Error('Missing CDP result'));
                else pending.resolve(message.result);
            } else {
                if (typeof message.method !== 'string')
                    throw new Error('Missing protocol event method');
                const context = message.params?.context;
                if (
                    message.method === 'Runtime.executionContextCreated' &&
                    context
                )
                    this.contexts.set(context.uniqueId, context);
                if (
                    this.state === 'ready' &&
                    (message.method === 'Runtime.executionContextsCleared' ||
                        (message.method ===
                            'Runtime.executionContextDestroyed' &&
                            (message.params?.executionContextUniqueId ===
                                this.expected.uniqueContextId ||
                                message.params?.executionContextId ===
                                    this.contexts.get(
                                        this.expected.uniqueContextId
                                    )?.id)))
                )
                    throw new Error('Pinned document context destroyed');
            }
        } catch (error) {
            this.fail(error);
        }
    }
    request(method, params = {}) {
        if (this.failed) return Promise.reject(this.failed);
        const simple =
            ['Page.getFrameTree', 'Runtime.enable'].includes(method) &&
            Object.keys(params).length === 0;
        const sample =
            method === 'Runtime.evaluate' &&
            Object.keys(params).sort().join(',') ===
                'awaitPromise,expression,returnByValue,timeout,uniqueContextId' &&
            params.expression === SAMPLE &&
            params.uniqueContextId === this.expected.uniqueContextId &&
            params.returnByValue === true &&
            params.awaitPromise === false &&
            params.timeout === 200;
        if (!simple && !sample) {
            const error = new Error('Read-only CDP operation required');
            this.fail(error);
            return Promise.reject(error);
        }
        if (++this.requests > 64)
            return Promise.reject(
                new Error('Protocol request budget exceeded')
            );
        const id = this.requests;
        return new Promise((resolve, reject) => {
            try {
                const packet = JSON.stringify({ id, method, params });
                this.evidence.event('send', packet);
                this.pending.set(id, { resolve, reject });
                this.socket.send(packet, (error) => {
                    if (error) this.fail(error);
                });
            } catch (error) {
                reject(error);
                this.fail(error);
            }
        });
    }
    frame(result) {
        const frame = result.frameTree?.frame;
        if (
            !frame ||
            frame.id !== this.expected.frameId ||
            frame.url !== this.expected.url ||
            frame.urlFragment
        )
            throw new Error('Pinned main frame/URL changed');
    }
    async bounded(label, milliseconds, action) {
        if (this.failed) throw this.failed;
        if (this.active) {
            const error = new Error('Concurrent clock operation refused');
            this.fail(error);
            throw error;
        }
        this.active = true;
        const start = this.host.hostNowNs(),
            endBy = start + BigInt(milliseconds) * 1000000n;
        let timer;
        try {
            const timeout = new Promise((_, reject) => {
                timer = setTimeout(
                    () => reject(new Error(label + ' deadline exceeded')),
                    milliseconds
                );
            });
            const value = await Promise.race([action(), timeout]);
            const end = this.host.hostNowNs();
            if (this.failed) throw this.failed;
            if (end > endBy)
                throw new Error(label + ' completed beyond deadline');
            return {
                value,
                startNs: start.toString(),
                endNs: end.toString(),
                hostClockId: this.host.hostClockId,
            };
        } catch (error) {
            this.fail(error);
            try {
                this.evidence.write(label + '-refusal.json', {
                    status: 'refused',
                    error: error.message,
                    startNs: start.toString(),
                    observedEndNs: this.host.hostNowNs().toString(),
                    hostClockId: this.host.hostClockId,
                    nativeExecutionReady: false,
                    physicalClockBoundsQualified: false,
                });
            } catch (preservationError) {
                // eslint-disable-next-line preserve-caught-error -- Both original failures are retained in AggregateError.errors.
                throw new AggregateError(
                    [error, preservationError],
                    'Clock read and preservation failed'
                );
            }
            throw error;
        } finally {
            clearTimeout(timer);
            this.active = false;
        }
    }
    async open() {
        if (this.state !== 'new')
            throw new Error('Reader connection already consumed');
        this.state = 'connecting';
        await this.bounded('prepare', 1000, async () => {
            verifySources();
            this.socket = new WebSocket(this.endpoint, {
                maxPayload: 16384,
                perMessageDeflate: false,
                followRedirects: false,
                handshakeTimeout: 1000,
            });
            this.socket.on('message', (data, binary) => {
                if (binary) this.fail(new Error('Binary CDP message refused'));
                else this.receive(data);
            });
            this.socket.on('error', (error) => this.fail(error));
            this.socket.on('close', () => {
                if (this.state !== 'closed')
                    this.fail(new Error('Debugger connection closed'));
            });
            await new Promise((resolve, reject) => {
                this.socket.once('open', resolve);
                this.socket.once('error', reject);
                this.socket.once('close', () =>
                    reject(new Error('Debugger closed during connect'))
                );
            });
            this.frame(await this.request('Page.getFrameTree'));
            await this.request('Runtime.enable');
            const context = this.contexts.get(this.expected.uniqueContextId);
            if (
                !context ||
                !context.auxData?.isDefault ||
                context.auxData.frameId !== this.expected.frameId ||
                context.origin !== new URL(this.expected.url).origin
            )
                throw new Error('Pinned default execution context unavailable');
            this.state = 'ready';
        });
        return this;
    }
    async read() {
        if (this.state !== 'ready')
            throw this.failed ?? new Error('Reader not ready');
        const label = 'read-' + ++this.reads;
        const receipt = await this.bounded(label, 250, async () => {
            this.frame(await this.request('Page.getFrameTree'));
            const response = await this.request('Runtime.evaluate', {
                expression: SAMPLE,
                uniqueContextId: this.expected.uniqueContextId,
                returnByValue: true,
                awaitPromise: false,
                timeout: 200,
            });
            if (response.exceptionDetails || response.result?.type !== 'object')
                throw new Error('Clock sample evaluation failed');
            const value = response.result.value;
            if (
                !value ||
                typeof value !== 'object' ||
                Array.isArray(value) ||
                Object.keys(value).sort().join(',') !== 'clock,epoch,nowMs' ||
                value.epoch !== this.expected.epoch ||
                value.clock !== 'performance.now' ||
                typeof value.nowMs !== 'number' ||
                !Number.isFinite(value.nowMs) ||
                value.nowMs < 0 ||
                value.nowMs < this.last
            )
                throw new Error('Clock sample identity/domain/order invalid');
            this.frame(await this.request('Page.getFrameTree'));
            this.last = value.nowMs;
            return value;
        });
        try {
            this.evidence.write(label + '-receipt.json', {
                status: 'sample-observed-pending-final-budget-check',
                ...receipt,
                expected: this.expected,
                physicalClockBoundsQualified: false,
                targetOwnershipIndependentlyQualified: false,
                nativeExecutionReady: false,
                performanceQualified: false,
            });
            // The caller's host bracket includes all synchronous evidence writes.
            if (this.host.hostNowNs() - BigInt(receipt.startNs) > 250000000n)
                throw new Error(
                    'Clock receipt persistence exceeded read budget'
                );
            return receipt.value;
        } catch (error) {
            this.fail(error);
            try {
                this.evidence.write(label + '-post-refusal.json', {
                    status: 'refused',
                    error: error.message,
                    nativeExecutionReady: false,
                });
            } catch (preservationError) {
                // eslint-disable-next-line preserve-caught-error -- Both original failures are retained in AggregateError.errors.
                throw new AggregateError(
                    [error, preservationError],
                    'Clock receipt and preservation failed'
                );
            }
            throw error;
        }
    }
    close() {
        this.state = 'closed';
        for (const { reject } of this.pending.values())
            reject(new Error('Reader closed'));
        this.pending.clear();
        this.socket?.terminate();
    }
}
