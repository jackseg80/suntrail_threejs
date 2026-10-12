const NativeWorker = window.Worker;
Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 2 });
window.transport = { posted: [], received: [], weak: [] };
window.Worker = class extends NativeWorker {
    constructor(...args) {
        super(...args);
        this.addEventListener('message', ({ data }) => {
            if (data.error) throw new Error(data.error);
            window.transport.received.push({
                id: data.id,
                normalBytes: data.normalPixels?.data.byteLength ?? 0,
                kind: data.normalPixels ? 'RG' : 'bitmap',
            });
            for (const [kind, object] of [
                ['normal-buffer', data.normalPixels?.data],
                ['dem-buffer', data.pixelData],
                ['normal-bitmap', data.normalBitmap],
                ['elev-bitmap', data.elevBitmap],
                ['color-bitmap', data.colorBitmap],
            ])
                if (object)
                    window.transport.weak.push({
                        kind,
                        task: data.id,
                        ref: new WeakRef(object),
                    });
        });
    }
    postMessage(data, ...args) {
        window.transport.posted.push({
            id: data.id,
            type: data.type ?? 'load',
            rg: data.useRGNormalTexture ?? false,
        });
        return super.postMessage(data, ...args);
    }
};
await import('./fixture.mjs');
