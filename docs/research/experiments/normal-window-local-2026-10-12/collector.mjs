// Reader injection only; this module contains no ADB/install/trace launch.
import { randomUUID } from 'node:crypto';
export function createHostClock() {
    return Object.freeze({
        hostClockId: 'node.hrtime.bigint:' + randomUUID(),
        hostNowNs: () => process.hrtime.bigint(),
    });
}
export async function collectAnchors({
    io,
    phase,
    hostClockId,
    epoch,
    bootId,
}) {
    if (
        !['before', 'after'].includes(phase) ||
        !hostClockId ||
        !epoch ||
        !bootId
    )
        throw new Error('Anchor identity required');
    const records = [];
    for (let round = 0; round < 2; round++)
        for (const kind of ['browser', 'boot']) {
            const hostStartNs = io.hostNowNs();
            const value = await (kind === 'browser'
                ? io.readBrowser()
                : io.readBoot());
            const hostEndNs = io.hostNowNs();
            if (
                typeof hostStartNs !== 'bigint' ||
                typeof hostEndNs !== 'bigint' ||
                hostStartNs < 0n ||
                hostEndNs < hostStartNs
            )
                throw new Error('One monotonic host clock required');
            if (
                kind === 'browser' &&
                (value.epoch !== epoch || value.clock !== 'performance.now')
            )
                throw new Error('Browser document/clock changed');
            if (kind === 'boot' && value.bootId !== bootId)
                throw new Error('Android boot changed');
            records.push({
                kind,
                phase,
                hostClockId,
                hostStartNs: hostStartNs.toString(),
                hostEndNs: hostEndNs.toString(),
                value,
            });
        }
    return records;
}
export async function readWindowMarker({ io, action }) {
    if (!['begin', 'end'].includes(action))
        throw new Error('Exact window marker action required');
    const hostStartNs = io.hostNowNs(),
        value = await io[action](),
        hostEndNs = io.hostNowNs();
    if (
        typeof hostStartNs !== 'bigint' ||
        typeof hostEndNs !== 'bigint' ||
        hostStartNs < 0n ||
        hostEndNs < hostStartNs
    )
        throw new Error('Invalid host marker bracket');
    return {
        hostStartNs: hostStartNs.toString(),
        hostEndNs: hostEndNs.toString(),
        value,
    };
}
export function assembleWindow(begin, end, { hostClockId, bootId }) {
    if (
        begin.value.epoch !== end.value.epoch ||
        begin.value.clock !== end.value.clock ||
        begin.value.startMs !== end.value.startMs
    )
        throw new Error('Window document/start marker drift');
    return {
        ...end.value,
        hostClockId,
        bootId,
        hostBeginLowNs: begin.hostStartNs,
        hostEndHighNs: end.hostEndNs,
    };
}
