import * as THREE from "three";
export function normalTexture(normalBitmap){const data={normalBitmap};const holder={};(function(){
            if (data.normalBitmap) {
                this.normalTex = new THREE.Texture(data.normalBitmap);
                this.normalTex.flipY = false;
                this.normalTex.generateMipmaps = false;
                this.normalTex.minFilter = THREE.LinearFilter;
                this.normalTex.wrapS = this.normalTex.wrapT =
                    THREE.ClampToEdgeWrapping;
                this.normalTex.needsUpdate = true;
            }
}).call(holder);return holder.normalTex;}
