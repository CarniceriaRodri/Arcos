/* Ajustes de muestreo perceptual para texturas del visor.
   Conserva los píxeles originales: aprovecha mipmaps existentes y anisotropía de GPU
   para reducir aliasing en superficies oblicuas sin degradar fachadas cercanas. */
const MAPAS=['map','normalMap','roughnessMap','metalnessMap','aoMap','lightMap','emissiveMap','alphaMap','bumpMap','displacementMap'];
export function percepcion(THREE,renderer,escena){
 let activo=true,nivel=1,texturas=0,ajustadas=0;
 const max=Math.max(1,renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():1);
 const recorrer=()=>{
  const vistas=new Set();texturas=0;ajustadas=0;
  escena.traverse(o=>{
   if(!o.isMesh||!o.material)return;
   const mats=Array.isArray(o.material)?o.material:[o.material];
   for(const m of mats)for(const k of MAPAS){
    const t=m&&m[k];if(!t||!t.isTexture||vistas.has(t))continue;
    vistas.add(t);texturas++;
    if(!activo)continue;
    const a=Math.min(max,[1,2,4][nivel]||1);
    if(t.anisotropy!==a){t.anisotropy=a;t.needsUpdate=true;ajustadas++}
   }
  });
  return{texturas,ajustadas,anisotropia:Math.min(max,[1,2,4][nivel]||1),maxAnisotropia:max,activo};
 };
 const api={
  repasar:recorrer,
  calidad(n){nivel=Math.max(0,Math.min(2,Math.round(n)||0));return recorrer()},
  activar(v){activo=!!v;return recorrer()},
  get activo(){return activo},
  diagnostico(){return{texturas,ajustadas,anisotropia:Math.min(max,[1,2,4][nivel]||1),maxAnisotropia:max,activo}}
 };
 recorrer();return api;
}
