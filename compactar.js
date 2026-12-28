/* Junta las miles de piezas fijas sueltas (cajas de ventanas, rejas…) en una malla por color y manzana,
   para que el móvil las dibuje de una vez y descarte las que no se ven. */
/* Un monumento hecho de cientos de piezas pasa a ser una malla por color */
export function fundir(THREE,mergeGeometries,grupo){const G=new Map();grupo.updateMatrixWorld(true);for(const o of[...grupo.children]){if(!o.isMesh||o.isInstancedMesh||o.children.length||o.material.map||o.material.transparent)continue;const k=[o.material.type,o.material.color.getHex(),o.material.side,o.material.emissive&&o.material.emissive.getHex(),o.castShadow].join();(G.get(k)||G.set(k,[]).get(k)).push(o)}
 for(const l of G.values()){if(l.length<2)continue;const u=mergeGeometries(l.map(o=>{o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal')g.deleteAttribute(a);g.clearGroups();return g.applyMatrix4(o.matrix)}));if(!u)continue;const m=new THREE.Mesh(u,l[0].material);m.castShadow=l[0].castShadow;m.receiveShadow=true;if(l[0].userData.ranges)m.userData.ranges=[];grupo.remove(...l);for(const o of l)o.geometry.dispose();grupo.add(m)}}
export function compactar(THREE,mergeGeometries,escena,celda=150){
 const grupos=new Map(),c=new THREE.Vector3();
 for(const o of[...escena.children]){const m=o.material;
  if(!o.isMesh||o.isInstancedMesh||!o.visible||o.children.length||Object.keys(o.userData).length||Array.isArray(m)||m.map||m.transparent||m.vertexColors||m.polygonOffset)continue;
  const g=o.geometry;if(!g.attributes.position||!g.attributes.normal||g.attributes.position.count>600)continue;
  o.updateMatrixWorld(true);g.computeBoundingBox();g.boundingBox.getCenter(c).applyMatrix4(o.matrixWorld);
  const k=[m.type,m.color.getHex(),m.side,m.flatShading,m.shininess,m.emissive&&m.emissive.getHex(),Math.floor(c.x/celda),Math.floor(c.z/celda)].join();
  (grupos.get(k)||grupos.set(k,[]).get(k)).push(o)}
 /* las mallas enormes que abarcan todo el pueblo se trocean, para no dibujar lo que queda fuera de la vista */
 const todas=[];escena.traverse(o=>{if(o.isMesh)todas.push(o)});
 for(const o of todas){const g=o.geometry,rangos=o.userData.ranges;
  if(!o.isMesh||o.isInstancedMesh||!o.visible||o.children.length||Object.keys(o.userData).some(k=>k!=='ranges')||Array.isArray(o.material)||o.material.polygonOffset||g.index||g.userData.troceada||g.attributes.position.count<15000)continue;
  o.updateMatrixWorld(true);const p=g.attributes.position,zonas=new Map();
  for(let i=0;i<p.count;i+=3){c.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const k=Math.floor(c.x/250)+','+Math.floor(c.z/250);(zonas.get(k)||zonas.set(k,[]).get(k)).push(i)}
  g.userData.troceada=true;if(zonas.size<2)continue;
  for(const l of zonas.values()){const h=new THREE.BufferGeometry();h.userData.troceada=true;
   for(const[n,at]of Object.entries(g.attributes)){const t=at.itemSize,v=new at.array.constructor(l.length*3*t);l.forEach((i,j)=>v.set(at.array.subarray(i*t,(i+3)*t),j*3*t));h.setAttribute(n,new THREE.BufferAttribute(v,t,at.normalized))}
   const m=new THREE.Mesh(h,o.material);m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.updateMatrix();m.matrixAutoUpdate=false;/* se conserva a qué casa pertenece cada trozo, para poder tocarla */
   if(rangos){const r=[];let q=0,n=0;for(const i of l){while(q<rangos.length-1&&i>=rangos[q][0])q++;n+=3;const b=rangos[q]&&rangos[q][1];if(r.length&&r[r.length-1][1]===b)r[r.length-1][0]=n;else r.push([n,b])}m.userData.ranges=r}
   o.parent.add(m)}
  o.removeFromParent();g.dispose()}
 let antes=0,despues=0;
 for(const l of grupos.values()){if(l.length<2)continue;
  const geos=l.map(o=>{let g=o.geometry.clone();if(g.index)g=g.toNonIndexed();for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal')g.deleteAttribute(a);g.morphAttributes={};g.clearGroups();return g.applyMatrix4(o.matrixWorld)});
  const unida=mergeGeometries(geos);if(!unida)continue;const n=new THREE.Mesh(unida,l[0].material);n.castShadow=n.receiveShadow=true;n.matrixAutoUpdate=false;escena.remove(...l);escena.add(n);antes+=l.length;despues++}
 return[antes,despues]}
