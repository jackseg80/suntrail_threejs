import assert from 'node:assert/strict';
// Restrict the extra guard to the two sites used by the directional PCF target.
// Cube framebuffers, multisample renderbuffers and VSM are separate scopes.
export function extendShadowTargetGuard(source) {
    for (const [kind, arg] of [
        ['Framebuffer', 'renderTargetProperties.__webglFramebuffer'],
        ['Texture', 'attachmentProperties.__webglTexture'],
    ]) {
        const needle = '_gl.delete' + kind + '( ' + arg + ' );';
        assert.equal(
            source.split(needle).length - 1,
            1,
            'Pinned shadow delete site: ' + kind
        );
        source = source.replace(
            needle,
            'if ( _gl.is' + kind + '( ' + arg + ' ) ) ' + needle
        );
    }
    const buffer = 'gl.deleteBuffer( data.buffer );';
    assert.equal(
        source.split(buffer).length - 1,
        1,
        'Pinned vertex buffer delete'
    );
    source = source.replace(
        buffer,
        'if ( gl.isBuffer( data.buffer ) ) ' + buffer
    );
    const vao = 'return gl.deleteVertexArray( vao );';
    assert.equal(source.split(vao).length - 1, 1, 'Pinned vertex array delete');
    source = source.replace(
        vao,
        'return gl.isVertexArray( vao ) ? gl.deleteVertexArray( vao ) : undefined;'
    );
    return source;
}
