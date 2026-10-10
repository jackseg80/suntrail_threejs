import * as THREE from 'three';
const reference = new URLSearchParams(location.search).get('reference') === 'true';
const {state} = reference ? await import('/@fs/D:/Python/suntrail_threejs/src/modules/state.ts') : await import('/candidate/src/modules/state.ts');
const terrain = reference ? await import('/@fs/D:/Python/suntrail_threejs/src/modules/terrain.ts') : await import('/candidate/src/modules/terrain.ts');
const {Tile} = reference ? await import('/@fs/D:/Python/suntrail_threejs/src/modules/terrain/Tile.ts') : await import('/candidate/src/modules/terrain/Tile.ts');
const {insertTile,queryTiles} = reference ? await import('/@fs/D:/Python/suntrail_threejs/src/modules/tileSpatialIndex.ts') : await import('/candidate/src/modules/tileSpatialIndex.ts');
const {retainCachedTileData} = reference ? await import('/@fs/D:/Python/suntrail_threejs/src/modules/tileCache.ts') : await import('/candidate/src/modules/tileCache.ts');
const {getTerrainAltitudeAt, resetAnalysisCache} = reference ? await import('/@fs/D:/Python/suntrail_threejs/src/modules/analysis.ts') : await import('/candidate/src/modules/analysis.ts');
Object.assign(state, {
  scene:new THREE.Scene(), camera:new THREE.PerspectiveCamera(70,1,1,30000), controls:null,
  originTile:{x:4270,y:2895,z:13}, ZOOM:13, RESOLUTION:32, RANGE:2,
  MAP_SOURCE:'opentopomap', IS_2D_MODE:true, PERFORMANCE_PRESET:'balanced', RELIEF_EXAGGERATION:1,
  SHOW_SIGNPOSTS:false, SHOW_VEGETATION:false, SHOW_BUILDINGS:false, SHOW_HYDROLOGY:false, SHOW_TRAILS:false,
});
state.camera.position.set(0,5000,.001);
state.camera.up.set(0,0,-1);
state.camera.lookAt(0,0,0);
state.scene.background = new THREE.Color('white');
state.scene.add(new THREE.AmbientLight('white',3));
const renderer = new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
renderer.setSize(256,256);renderer.setPixelRatio(1);state.renderer=renderer;
document.body.appendChild(renderer.domElement);
function colorTexture(bytes){
  const t=new THREE.DataTexture(new Uint8Array(bytes),1,1);
  t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t;
}
function heightTexture(height){
  const n=Math.round((height+10000)*10);
  const bytes=new Uint8Array([n>>16,(n>>8)&255,n&255,255]);
  const t=new THREE.DataTexture(bytes,1,1);t.needsUpdate=true;
  return {texture:t,pixels:new Uint8ClampedArray(bytes)};
}
function fill(tile,height,color){
  const elev=heightTexture(height);tile.elevationTex=elev.texture;
  tile.colorTex=colorTexture(color);tile.pixelData=tile.dataMode2D?null:elev.pixels;
  retainCachedTileData({elev:tile.elevationTex,color:tile.colorTex,overlay:null,normal:null});
  tile.status='loaded';tile.buildMesh(32);return tile;
}
let old;
let replacement;
function render(){
  renderer.render(state.scene,state.camera);
  const pixel = new Uint8Array(4);
  renderer.getContext().readPixels(128,128,1,1,renderer.getContext().RGBA,renderer.getContext().UNSIGNED_BYTE,pixel);
  return {pixel:[...pixel],retained:terrain.fadingOutTiles.size,active:terrain.activeTiles.size,
    unknown:getTerrainAltitudeAt(0,0)===null,physicalHeight:getTerrainAltitudeAt(0,0),
    oldInIndex:queryTiles(0,0).includes(old),depthWrite:old?.mesh?.material.depthWrite,
    glRenderer:renderer.getContext().getParameter(renderer.getContext().RENDERER),
    textureCount:renderer.info.memory.textures};
}
window.modeFixture={
  start(){
    terrain.resetTerrain();resetAnalysisCache();state.IS_2D_MODE=true;
    old=new Tile(4270,2895,13,'opentopomap_4270_2895_13');
    terrain.activeTiles.set(old.key,old);insertTile(old);fill(old,0,[220,30,30,255]);
    return render();
  },
  enter(){
    state.IS_2D_MODE=false;terrain.rebuildActiveTiles();
    replacement=new Tile(old.tx,old.ty,old.zoom,old.key);
    terrain.activeTiles.set(replacement.key,replacement);insertTile(replacement);
    terrain.animateTiles(.1);return render();
  },
  supply(height=-200){
    fill(replacement,height,[20,30,220,255]);
    replacement.opacity=.5;replacement.mesh.material.opacity=.5;
    return render();
  },
  settle(){terrain.animateTiles(1);return render();},
  reverse(){state.IS_2D_MODE=true;terrain.rebuildActiveTiles();return render();},
  reset(){terrain.resetTerrain();resetAnalysisCache();return render();},
  render,
};
window.fixtureReady=true;
