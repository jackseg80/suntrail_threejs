import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { syncSHA256, hashBytes } from './sync-sha.mjs';
const hex = (b) => Buffer.from(b).toString('hex'),
    oracle = (b) =>
        crypto
            .createHash('sha256')
            .update(new Uint8Array(b.buffer, b.byteOffset, b.byteLength))
            .digest('hex');
test('standard empty, abc and million-a vectors agree with native SHA-256', () => {
    for (const data of [
        new Uint8Array(),
        new TextEncoder().encode('abc'),
        new Uint8Array(1000000).fill(97),
    ]) {
        const expected = oracle(data);
        assert.equal(hex(syncSHA256(data)), expected);
        assert.equal(hex(hashBytes(expected)), expected);
    }
});
test('500 deterministic typed-view cases cover SHA padding/block boundaries and byte offsets without mutation', () => {
    let random = 17;
    for (let i = 0; i < 500; i++) {
        const size = [
                0, 1, 55, 56, 63, 64, 65, 127, 128, 129, 257, 1024, 16384,
                65536,
            ][i % 14],
            bytes = new Uint8Array(size + 16);
        for (let j = 0; j < bytes.length; j++) {
            random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
            bytes[j] = random >>> 24;
        }
        const saved = bytes.slice(),
            view = bytes.subarray(7, 7 + size);
        assert.equal(hex(syncSHA256(view)), oracle(view));
        assert.deepEqual(bytes, saved);
    }
    const view = new Uint16Array(
        new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]).buffer,
        2,
        2
    );
    assert.equal(hex(syncSHA256(view)), oracle(view));
});
test('resource boundary accepted, oversize/non-view/invalid witness rejected', () => {
    const data = new Uint8Array(4 * 1024 * 1024);
    assert.equal(hex(syncSHA256(data)), oracle(data));
    assert.throws(() => syncSHA256(new Uint8Array(data.length + 1)), /bound/);
    assert.throws(() => syncSHA256({}), /bound/);
    for (const value of ['a'.repeat(63), 'G'.repeat(64), null])
        assert.throws(() => hashBytes(value), /witness/);
});
