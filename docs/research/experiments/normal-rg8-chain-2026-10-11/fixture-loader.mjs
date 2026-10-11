import { tileWorkerManager } from '/@fs/D:/Python/suntrail_threejs/src/modules/workerManager.ts';
let blobs;
export const calls = [];
export function configureFixture(value) {
    blobs = value;
}
export async function loadTileData(x, y, z, is2D) {
    const task = tileWorkerManager.loadTile(
        x,
        y,
        null,
        location.origin + '/provided-color',
        null,
        z,
        z,
        blobs,
        is2D,
        { elevation: 'offline-cache', color: 'offline-cache' },
        false
    );
    calls.push({ taskId: task.taskId, x, y, z });
    return { ...task, usedLocalReads: true, localSourcesAvailable: false };
}
export function cancelTileLoad(id) {
    tileWorkerManager.cancelTile(id);
}
