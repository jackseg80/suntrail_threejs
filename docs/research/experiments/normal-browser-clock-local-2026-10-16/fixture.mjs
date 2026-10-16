import { WebSocketServer } from 'ws';
export const expected = {
    epoch: 'fixture-epoch',
    frameId: 'fixture-frame',
    uniqueContextId: 'fixture-context',
    url: 'http://127.0.0.1:32100/app.html?mode=test',
};
export async function fixture() {
    const state = {
        nowMs: 100,
        url: expected.url,
        epoch: expected.epoch,
        uniqueId: expected.uniqueContextId,
        evaluates: 0,
        behavior: 'normal',
    };
    const server = new WebSocketServer({
        host: '127.0.0.1',
        port: 0,
        maxPayload: 16384,
    });
    await new Promise((resolve) => server.once('listening', resolve));
    server.on('connection', (socket) => {
        socket.on('error', () => {});
        socket.on('message', (data) => {
            const request = JSON.parse(data.toString());
            const send = (result) =>
                socket.send(JSON.stringify({ id: request.id, result }));
            if (request.method === 'Page.getFrameTree')
                send({
                    frameTree: {
                        frame: { id: expected.frameId, url: state.url },
                    },
                });
            else if (request.method === 'Runtime.enable') {
                socket.send(
                    JSON.stringify({
                        method: 'Runtime.executionContextCreated',
                        params: {
                            context: {
                                id: 1,
                                uniqueId: state.uniqueId,
                                origin: new URL(state.url).origin,
                                auxData: {
                                    isDefault: true,
                                    frameId: expected.frameId,
                                },
                            },
                        },
                    })
                );
                send({});
            } else if (request.method === 'Runtime.evaluate') {
                state.evaluates++;
                if (state.behavior === 'hang') return;
                if (state.behavior === 'oversize') {
                    socket.send('x'.repeat(20000));
                    return;
                }
                if (state.behavior === 'binary') {
                    socket.send(Buffer.from('{}'));
                    return;
                }
                if (state.behavior === 'unknown-id') {
                    socket.send(JSON.stringify({ id: 999, result: {} }));
                    return;
                }
                if (state.behavior === 'destroy') {
                    socket.send(
                        JSON.stringify({
                            method: 'Runtime.executionContextsCleared',
                            params: {},
                        })
                    );
                    return;
                }
                if (state.behavior === 'error') {
                    socket.send(
                        JSON.stringify({
                            id: request.id,
                            error: { code: -1, message: 'synthetic CDP error' },
                        })
                    );
                    return;
                }
                if (state.behavior === 'exception') {
                    send({ exceptionDetails: { text: 'fixture exception' } });
                    return;
                }
                const value = {
                    epoch: state.epoch,
                    clock: 'performance.now',
                    nowMs: state.nowMs,
                };
                if (state.behavior === 'extra') value.unexpected = true;
                if (state.behavior === 'wrong-domain') value.clock = 'Date.now';
                if (state.behavior === 'wrong-type') value.nowMs = '100';
                send({ result: { type: 'object', value } });
            } else socket.close(1002, 'Unsupported fixture command');
        });
    });
    return {
        state,
        endpoint: `ws://127.0.0.1:${server.address().port}/devtools/page/fixture-target`,
        async close() {
            for (const client of server.clients) client.terminate();
            await new Promise((resolve) => server.close(resolve));
        },
    };
}
