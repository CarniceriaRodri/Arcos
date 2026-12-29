/* Mallas más ligeras con meshoptimizer: menos triángulos para la tarjeta gráfica con casi la misma forma. */
import {MeshoptSimplifier as M} from './lib/meshopt_simplifier.module.js';
export const listo=M.ready;
/* Simplifica una geometría sin índice con posición, normal y color por vértice. Devuelve la original si no gana nada. */
export function aligerar(THREE,geo,parte=.5,error=.02){
 if(!M.supported)return geo;if(geo.index)geo=geo.toNonIndexed();
 const P=geo.attributes.position,N=geo.attributes.normal,C=geo.attributes.color,mapa=new Map(),idx=new Uint32Array(P.count),orig=[];
 /* suelda los vértices que comparten sitio y color */
 for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*1000))+'|'+(C?[C.getX(i),C.getY(i),C.getZ(i)].map(v=>Math.round(v*255)):'');
  let j=mapa.get(k);if(j===undefined){j=orig.length;orig.push(i);mapa.set(k,j)}idx[i]=j}
 const pos=new Float32Array(orig.length*3);orig.forEach((i,j)=>{pos[j*3]=P.getX(i);pos[j*3+1]=P.getY(i);pos[j*3+2]=P.getZ(i)});
 const[res]=M.simplify(idx,pos,3,Math.floor(idx.length*parte/3)*3,error);
 if(!res.length||res.length>idx.length*.9)return geo;
 const g=new THREE.BufferGeometry(),n=orig.length;
 for(const[nombre,a]of[['position',P],['normal',N],['color',C]]){if(!a)continue;const d=new Float32Array(n*3);orig.forEach((i,j)=>{d[j*3]=a.getX(i);d[j*3+1]=a.getY(i);d[j*3+2]=a.getZ(i)});g.setAttribute(nombre,new THREE.BufferAttribute(d,3))}
 /* normales de nuevo, que las de antes eran de otras caras */g.setIndex(new THREE.BufferAttribute(res.slice(),1));return g}
