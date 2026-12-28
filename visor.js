/* Dibujar solo lo que se ve. Lo que queda fuera de la vista lo descarta la tarjeta sector a sector; aquí se decide, unas cuantas veces por segundo,
   qué merece la pena según la distancia y el tamaño con que se vería: nada de rejas a 200 m ni terreno fino al otro lado del pueblo. */
const TOPE={0:420,1:260,8:150,9:220,10:150};/* metros a los que se dejan de pintar aceras, bordillos, líneas, franjas y señales del suelo */
export function visor(THREE,{escena,grupos,terreno}){const c=new THREE.Vector3(),tapados=new Set();let fijos=[],tRepaso=-1e9,tVista=-1e9,antes=null;
 const repasar=()=>{fijos=[];for(const g of[escena,...grupos])for(const o of g.children){const m=o.material;if(!o.isMesh||(o.isInstancedMesh&&!o.userData.hasta)||o.isSkinnedMesh||!m||Array.isArray(m)||m.depthTest===false||o.userData.cielo||o.userData.pies||o.userData.terreno||o.userData.detalle)continue;if(!o.visible&&!tapados.has(o))continue;if(o.isInstancedMesh){if(!o.boundingSphere)o.computeBoundingSphere()}else if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();fijos.push(o)}for(const o of tapados)if(!o.parent)tapados.delete(o)};
 return{get tapados(){return tapados.size},
  /* todo visible otra vez, antes de juntar mallas */
  destapar(){for(const o of tapados)o.visible=true;tapados.clear();tRepaso=tVista=-1e9},
  cuadro(t,ojo,andando,exigente){if(t-tVista<200&&antes===andando)return;tVista=t;if(t-tRepaso>3500||t<tRepaso){tRepaso=t;repasar()}antes=andando;
   const R=andando?95:240;for(const s of terreno()){const d=Math.hypot(s.e.center.x-ojo.x,s.e.center.z-ojo.z,andando?0:s.e.center.y-ojo.y)-s.e.radius,cerca=d<(s.cerca.visible?R*1.15:R)*(andando&&exigente?.6:1);if(cerca!==s.cerca.visible){s.cerca.visible=cerca;s.lejos.visible=!cerca}}
   if(!andando){for(const o of tapados)o.visible=true;tapados.clear();return}
   const minimo=exigente?.009:.0055;for(const o of fijos){const b=o.isInstancedMesh?o.boundingSphere:o.geometry.boundingSphere;c.copy(b.center);if(o.position.x||o.position.y||o.position.z||o.rotation.y)c.applyMatrix4(o.matrixWorld);const d=Math.max(1,c.distanceTo(ojo)-b.radius),tope=o.userData.hasta||TOPE[o.userData.capa],lejos=b.radius/d<minimo||(tope!==undefined&&d>tope*(exigente?.65:1));
    if(lejos){if(o.visible){o.visible=false;tapados.add(o)}}else if(tapados.has(o)){o.visible=true;tapados.delete(o)}}}}}
