import {rugoso} from './materiales.js';
import {conRaiz,juntaMallas} from './ligera.js';
/* Junta las miles de piezas fijas sueltas (cajas de ventanas, rejas…) en una malla por color y manzana,
   para que el móvil las dibuje de una vez y descarte las que no se ven. */
/* Un monumento hecho de cientos de piezas pasa a ser una malla por color */
export function fundir(THREE,mergeGeometries,grupo){const G=new Map();grupo.updateMatrixWorld(true);for(const o of[...grupo.children]){if(!o.isMesh||o.isInstancedMesh||o.children.length||o.material.map||o.material.transparent)continue;const k=[o.material.type,o.material.color.getHex(),o.material.side,o.material.emissive&&o.material.emissive.getHex(),o.castShadow].join();(G.get(k)||G.set(k,[]).get(k)).push(o)}
 for(const l of G.values()){if(l.length<2)continue;const u=mergeGeometries(l.map(o=>{o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal')g.deleteAttribute(a);g.clearGroups();return g.applyMatrix4(o.matrix)}));if(!u)continue;const m=new THREE.Mesh(u,l[0].material);m.castShadow=l[0].castShadow;m.receiveShadow=true;if(l[0].userData.ranges)m.userData.ranges=[];grupo.remove(...l);for(const o of l)o.geometry.dispose();grupo.add(m)}}
/* Todo lo fijo y liso del pueblo (ventanas, rejas, cornisas, bloques hechos a mano…), por celdas de 128 m y en una sola malla por celda,
   con el mismo material que las casas. Antes iba una malla por color: cientos de cambios de material en cada imagen. */
let comun=null;const T=128;
export function compactar(THREE,mergeGeometries,escena,edificios){
 comun=comun||rugoso(THREE,conRaiz(new THREE.MeshLambertMaterial({color:0xffffff,side:THREE.DoubleSide})),'casa');const c=new THREE.Vector3();let antes=0,despues=0;
 for(const raiz of[escena,edificios]){if(!raiz)continue;const celdas=new Map(),casas=raiz===edificios;
  for(const o of raiz.children){const m=o.material,g=o.geometry;
   if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.visible||o.children.length||!m||Array.isArray(m)||m.type!=='MeshLambertMaterial'||m.userData.ruido!=='casa'||m.map||m.transparent||m.polygonOffset||m.flatShading||m.emissive.getHex()||g.userData.ligera||!g.attributes.position||!g.attributes.normal||Object.keys(o.userData).some(k=>k!=='ranges')||(!casas&&!m.vertexColors&&g.attributes.position.count>60000))continue;
   o.updateMatrixWorld(true);if(!g.boundingBox)g.computeBoundingBox();g.boundingBox.getCenter(c).applyMatrix4(o.matrixWorld);const k=Math.floor(c.x/T)+','+Math.floor(c.z/T)+(o.castShadow?'s':'');(celdas.get(k)||celdas.set(k,[]).get(k)).push(o)}
  for(const l of celdas.values()){const n=new THREE.Mesh(juntaMallas(THREE,l,casas),comun);n.castShadow=l[0].castShadow;n.receiveShadow=true;n.matrixAutoUpdate=false;for(const o of l){o.removeFromParent();o.geometry.dispose()}raiz.add(n);antes+=l.length;despues++}}
 return[antes,despues]}
