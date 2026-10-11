export const originalDelete =
    '\t\t_gl.deleteTexture( textureProperties.__webglTexture );';
export const guardedDelete = `\t\t// An old texture manager can still receive dispose after context recovery.
\t\t// Keep source/reference cleanup, but delete only a current-context handle.
\t\tif ( _gl.isTexture( textureProperties.__webglTexture ) ) {
\t\t\t_gl.deleteTexture( textureProperties.__webglTexture );
\t\t}`;
export function patchModule(source) {
    if (source.split(originalDelete).length !== 2)
        throw new Error('Expected one pinned deleteTexture call');
    return source.replace(originalDelete, guardedDelete);
}
