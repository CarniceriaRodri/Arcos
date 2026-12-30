import {mergeGeometries} from './lib/three/jsm/utils/BufferGeometryUtils.js';
import {fueraDeCalzada} from './calle.js';import {ELEMENTOS} from './objetos.js';import {redondo} from './solidos.js';
/* Parques y jardines (OpenStreetMap) con césped y árboles, y farolas de báculo en las avenidas. */
export function urbano(THREE,escena,{arbolado,parques,vias,heightAt,edificios}){
 const celdas=new Map();for(const b of edificios){const P=b.points,X=P.map(p=>p[0]),Z=P.map(p=>p[1]);for(let i=Math.floor(Math.min(...X)/30);i<=Math.floor(Math.max(...X)/30);i++)for(let j=Math.floor(Math.min(...Z)/30);j<=Math.floor(Math.max(...Z)/30);j++){const k=i+','+j;(celdas.get(k)||celdas.set(k,[]).get(k)).push(P)}}
 const dentro=(x,z)=>(celdas.get(Math.floor(x/30)+','+Math.floor(z/30))||[]).some(P=>enPoli(P,x,z));
 const enPoli=(P,x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r}return r};
 const cesped=[],arboles=[];
 const tri=(a,b,c,n)=>{const l=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);if(n<6&&Math.max(l(a,b),l(b,c),l(c,a))>6){const m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],ab=m(a,b),bc=m(b,c),ca=m(c,a);for(const t of[[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]])tri(...t,n+1);return}
  for(const p of[a,b,c])cesped.push(p[0],heightAt(p[0],p[1])+.3,p[1])};
 for(const P of parques||[]){if(P.length<3)continue;for(const t of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[]))tri(P[t[0]],P[t[1]],P[t[2]],0);
  const X=P.map(p=>p[0]),Z=P.map(p=>p[1]);for(let x=Math.min(...X)+4;x<Math.max(...X);x+=9)for(let z=Math.min(...Z)+4;z<Math.max(...Z);z+=9){const a=Math.abs(Math.sin(x*12.9+z*78.2)*43758.5)%1,px=x+a*4-2,pz=z+((a*7)%1)*4-2;if(a>.3&&enPoli(P,px,pz)&&![[0,0],[3.8,0],[-3.8,0],[0,3.8],[0,-3.8],[2.7,2.7],[-2.7,-2.7],[2.7,-2.7],[-2.7,2.7],[1.8,0],[-1.8,0],[0,1.8],[0,-1.8]].some(([a2,b2])=>dentro(px+a2,pz+b2))&&arboles.length<500)arboles.push([px,pz,.8+a*.5])}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(cesped,3));g.computeVertexNormals();
 escena.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:'#586e3c',side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})));
 const o=new THREE.Object3D(),/* por manzanas de 300 m, para no dibujar las que no se ven */muchos=(geo,color,todos,colocar)=>{const zonas=new Map();for(const e of todos){const k=Math.floor(e[0]/300)+','+Math.floor(e[1]/300);(zonas.get(k)||zonas.set(k,[]).get(k)).push(e)}const mat=new THREE.MeshLambertMaterial({color});if(color==='#fff1b8')mat.userData.lampara=true;for(const l of zonas.values()){const m=new THREE.InstancedMesh(geo,mat,l.length);l.forEach((e,i)=>{colocar(e);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.computeBoundingSphere();m.castShadow=m.receiveShadow=true;m.userData.hasta=600;escena.add(m)}};
 const planta=(y,s=1)=>e=>{o.position.set(e[0],(e[4]??heightAt(e[0],e[1]))+y*s,e[1]);o.rotation.set(0,e[3]||0,0);o.scale.setScalar(s)};
 arboles.splice(0,arboles.length,...fueraDeCalzada(arboles,vias));
 arbolado.plantar(arboles.map(([x,z,s])=>[x,z,4.7*s,0,1.7*s]));
 /* farolas: solo en vías anchas, al borde y nunca dentro de un edificio */
 const farolas=[],puestos=new Set();
 for(const v of vias){if(!/^(primary|secondary|tertiary)/.test(v.kind))continue;let resto=12,lado=1;
  for(let s=0;s<v.points.length-1;s++){const[a,b]=v.points[s],[c,d]=v.points[s+1],L=Math.hypot(c-a,d-b);if(L<.5)continue;const ux=(c-a)/L,uz=(d-b)/L;
   for(;resto<L;resto+=26){lado=-lado;let x=a+ux*resto-uz*4.6*lado,z=b+uz*resto+ux*4.6*lado,y=heightAt(x,z);const yc=heightAt(a+ux*resto,b+uz*resto),k=Math.round(x/14)+','+Math.round(z/14);/* en puentes y terraplenes, la farola va en el borde de la calzada y a su altura, no al fondo */if(yc-y>.45)for(const d of[4.1,3.7,3.4]){x=a+ux*resto-uz*d*lado;z=b+uz*resto+ux*d*lado;y=heightAt(x,z);if(yc-y<.45)break}y=Math.max(y,yc-.3);if(!puestos.has(k)&&!dentro(x,z)&&farolas.length<700){puestos.add(k);farolas.push([x,z,1,Math.atan2(uz*lado,-ux*lado),y]);redondo(x,z,.12,6);ELEMENTOS.push({tipo:'farola',x,z,y:y+.3,h:6})}}
   resto-=L}}
 /* poste y brazo, en una sola pieza */
 const brazo=new THREE.BoxGeometry(.08,.08,1.1);brazo.translate(0,3,.5);muchos(mergeGeometries([new THREE.CylinderGeometry(.07,.11,6,6),brazo]),'#3c4046',farolas,planta(3.3));
 const luz=new THREE.BoxGeometry(.28,.14,.5);luz.translate(0,0,1.15);muchos(luz,'#fff1b8',farolas,planta(6.26));
 return farolas.map(([x,z,,g,y])=>[x+Math.sin(g)*1.15,y+6.1,z+Math.cos(g)*1.15]);
}
