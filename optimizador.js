/* Optimizador conservador de Arcos 3D.
   Convierte grupos de mallas estáticas realmente repetidas en InstancedMesh.
   Conserva geometría, material, transformaciones, sombras y visibilidad.
   Excluye objetos interactivos, animados, transparentes, texturizados,
   con shader personalizado o con metadatos de aplicación. */
function elegible(THREE,o){
 if(!o?.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||!o.visible)return false;
 if(!o.geometry||!o.material||Array.isArray(o.material)||o.morphTargetInfluences)return false;
 if(o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender||o.matrixAutoUpdate===false)return false;
 if(Object.keys(o.userData||{}).length)return false;
 o.updateMatrix();if(o.matrix.determinant()<0)return false;
 const m=o.material;
 if(m.transparent||m.opacity<.999||m.alphaTest>0||m.map||m.normalMap||m.roughnessMap||m.metalnessMap||m.alphaMap)return false;
 const base=THREE.Material.prototype.onBeforeCompile;
 if(m.onBeforeCompile!==base)return false;
 if(o.geometry.morphAttributes&&Object.keys(o.geometry.morphAttributes).length)return false;
 return true;
}
function firma(o){
 return [o.parent?.uuid,o.geometry.uuid,o.material.uuid,o.castShadow?1:0,o.receiveShadow?1:0,o.renderOrder,o.layers.mask,o.frustumCulled?1:0].join('|');
}
export function optimizarEscena(THREE,escena,{minimo=3}={}){
 const grupos=new Map(),resultado={mallasAnalizadas:0,gruposCandidatos:0,instanciasCreadas:0,mallasSustituidas:0,ahorroMallas:0,exclusiones:0};
 escena.updateMatrixWorld(true);
 escena.traverse(o=>{
  if(!o.isMesh)return;
  resultado.mallasAnalizadas++;
  if(!elegible(THREE,o)){resultado.exclusiones++;return}
  const k=firma(o),l=grupos.get(k)||[];l.push(o);grupos.set(k,l);
 });
 for(const lista of grupos.values()){
  if(lista.length<minimo)continue;
  const primero=lista[0],padre=primero.parent;
  if(!padre||lista.some(o=>o.parent!==padre))continue;
  const inst=new THREE.InstancedMesh(primero.geometry,primero.material,lista.length);
  inst.name='Instancias optimizadas · '+(primero.geometry.type||'geometría');
  inst.castShadow=primero.castShadow;inst.receiveShadow=primero.receiveShadow;
  inst.renderOrder=primero.renderOrder;inst.layers.mask=primero.layers.mask;
  inst.frustumCulled=primero.frustumCulled;
  for(let i=0;i<lista.length;i++){lista[i].updateMatrix();inst.setMatrixAt(i,lista[i].matrix)}
  inst.instanceMatrix.needsUpdate=true;
  inst.computeBoundingBox();inst.computeBoundingSphere();
  for(const o of lista)padre.remove(o);
  padre.add(inst);
  resultado.gruposCandidatos++;resultado.instanciasCreadas++;
  resultado.mallasSustituidas+=lista.length;resultado.ahorroMallas+=lista.length-1;
 }
 resultado.mallasFinales=resultado.mallasAnalizadas-resultado.ahorroMallas;
 resultado.activo=true;
 return resultado;
}
