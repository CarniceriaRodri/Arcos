/* Aceras hasta la pared: en las calles con casas a los lados, el hueco que quedaba de tierra entre la acera y las fachadas se pavimenta.
   Se mira a cada lado de la calle, tramo a tramo, a qué distancia empieza la casa según el Catastro. También pinta de amarillo el bordillo de un lado en algunas
   calles, como en Bulería. Qué calles lo llevan de verdad no consta: es un reparto fijo, no un inventario. */
import {trozos} from './asfalto.js';
const azar=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)},CALLE=/^(residential|living_street|tertiary|unclassified)$/,HASTA=6.6;
/* ¿hay casa en este punto? */
export function dondeCasas(edificios){const C=20,G=new Map();for(const b of edificios){const P=b.points;if(!P||P.length<3)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}const q={P,x0,x1,z0,z1};for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++){const k=i*1e5+j;(G.get(k)||G.set(k,[]).get(k)).push(q)}}
 return(x,z)=>{for(const q of G.get(Math.floor(x/C)*1e5+Math.floor(z/C))||[]){if(x<q.x0||x>q.x1||z<q.z0||z>q.z1)continue;const P=q.P;let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],c=P[j];if((a[1]>z)!==(c[1]>z)&&x<(c[0]-a[0])*(z-a[1])/(c[1]-a[1])+a[0])r=!r}if(r)return true}return false}}
export function aceras(vias,casa,anchos,line,asf){let n=0;if(!casa)return n;
 vias.forEach((v,nv)=>{if(!CALLE.test(v.kind)||v.propia||v.oculta||v.ruta||v.name==='Calle Cuesta de Belén')return;const hw=(v.ancho||(anchos[v.kind]||[4])[0])/2,de=hw+1.3;
  for(const t of trozos(v.points,v.kind)){const c=t.casco?'#d9d3c6':'#b4b2ad',tex=t.casco?null:asf,P=t.puntos;let casas=0,trozosN=0;
   for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1.5)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,k=Math.max(1,Math.round(L/6)),w=L/k;
    for(const s of[-1,1]){const nx=-uz*s,nz=ux*s;let ini=null,dist=0;const cierra=j=>{if(ini===null)return;const an=dist-de+.35,m=de+an/2-.1,q=u=>[a[0]+ux*u+nx*m,a[1]+uz*u+nz*m];line([q(ini*w),q(j*w)],c,an,.3,tex,0,true);n++;ini=null};
     for(let j=0;j<k;j++){const u=(j+.5)*w,x=a[0]+ux*u,z=a[1]+uz*u;let d=0;for(let e=de+.2;e<=HASTA+hw;e+=.3)if(casa(x+nx*e,z+nz*e)){d=e;break}trozosN++;if(d)casas++;
      if(!d||d<de+.15||casa(x+nx*(de-.2),z+nz*(de-.2))){cierra(j);continue}if(ini!==null&&Math.abs(d-dist)>.7)cierra(j);if(ini===null){ini=j;dist=d}else dist=Math.max(dist,d)}
     cierra(k)}}
   if(!t.casco&&casas>trozosN*.45&&azar(nv,17)<.3){const s=azar(nv,3)<.5?1:-1,Q=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,m=(hw+.09)*s;return[p[0]-(b[1]-a[1])/l*m,p[1]+(b[0]-a[0])/l*m]});line(Q,'#b48c3f',.17,.37,asf)}}});return n}
/* las tres calles hermanas de Bulería: misma promoción, así que también llevan naranjos en un lado, donde la acera da de sí. Deducido: no salen en el vídeo */
export function naranjosBarrio(vias,casa){const R=[];if(!casa)return R;for(const v of vias){if(!/^Calle (Soleá|Tango|Bambera)$/.test(v.name||'')||v.kind!=='residential')continue;const hw=2.25;let falta=9;const P=v.points;
  for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;while(falta<L){const x=a[0]+ux*falta,z=a[1]+uz*falta,r=azar(x,z);falta+=11+r*7;if(z>330||z<20)continue;
     for(const s of[1,-1]){const nx=-uz*s,nz=ux*s;let d=0;for(let e=hw+.8;e<7;e+=.3)if(casa(x+nx*e,z+nz*e)){d=e;break}if(d>hw+2.1){const m=hw+.75;R.push([x+nx*m,z+nz*m,3.3+r*.8,1,1.02+r*.35,'naranjo']);break}}}falta-=L}}return R}
