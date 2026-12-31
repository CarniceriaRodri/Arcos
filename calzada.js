/* Calles pintadas sobre el terreno. Cada tramo lleva solo los cortes que pide el relieve (antes, si el suelo no era plano, 4 × 7 en todos los casos)
   y las aceras son dos tiras a los lados en vez de una banda entera escondida bajo la calzada: se pinta la mitad de veces cada punto de la calle. */
import {raiz,geometria} from './ligera.js';
const TOL=.055;
export function trazador(THREE,heightAt,CELDA=192){let lotes=new Map();
 const de=(x,z,tex)=>{const k=(tex?1:0)+'|'+Math.floor(x/CELDA)+'|'+Math.floor(z/CELDA);let l=lotes.get(k);if(!l)lotes.set(k,l={tex,p:[],n:[],c:[],i:[]});return l};
 /* rejilla de (na+1)×(nl+1) puntos con su altura y su normal */
 const malla=(L,punto,na,nl,alto,C)=>{const b=L.p.length/3,W=nl+1,X=[],Y=[],Z=[];for(let u=0;u<=na;u++)for(let w=0;w<=nl;w++){const[x,z]=punto(u/na,w/nl);X.push(x);Z.push(z);Y.push(heightAt(x,z)+alto)}
  for(let u=0;u<=na;u++)for(let w=0;w<=nl;w++){const o=u*W+w,a=Math.max(0,u-1)*W+w,c=Math.min(na,u+1)*W+w,d=u*W+Math.max(0,w-1),e=u*W+Math.min(nl,w+1),ax=X[c]-X[a],ay=Y[c]-Y[a],az=Z[c]-Z[a],bx=X[e]-X[d],by=Y[e]-Y[d],bz=Z[e]-Z[d];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=Math.hypot(nx,ny,nz);if(l<1e-9){nx=nz=0;ny=l=1}if(ny<0)l=-l;L.p.push(X[o],Y[o],Z[o]);L.n.push(nx/l*127,ny/l*127,nz/l*127,0);L.c.push(C[0],C[1],C[2],255)}
  /* de u hacia u+1 y de w hacia w+1: mirando hacia arriba */const s=(X[W+nl]-X[nl])*(Z[nl]-Z[0])-(Z[W+nl]-Z[nl])*(X[nl]-X[0])>0;
  for(let u=0;u<na;u++)for(let w=0;w<nl;w++){const o=b+u*W+w;s?L.i.push(o,o+1,o+W,o+W,o+1,o+W+1):L.i.push(o,o+W,o+1,o+1,o+W,o+W+1)}};
 const colores=new Map(),color=c=>{let v=colores.get(c);if(!v){const k=new THREE.Color(c);colores.set(c,v=[raiz(k.r),raiz(k.g),raiz(k.b)])}return v};
 /* hueco: anchura del centro que no se pinta porque otra capa va encima */
 function line(points,c,width=2,alto=.35,tex=null,hueco=0,seco=false){const C=color(c),hw=width/2,h=Math.max(0,hueco/2),bandas=h>.05?[[hw,h],[-h,-hw]]:[[hw,-hw]];
  for(let k=0;k<points.length-1;k++){const[x0,z0]=points[k],[x1,z1]=points[k+1],dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);if(len<.05)continue;const n=Math.max(1,Math.ceil(len/8)),nx=-dz/len,nz=dx/len;
   for(let m=0;m<n;m++)for(const[l0,l1]of bandas){const punto=(t,l)=>{const s=l0+(l1-l0)*l,q=(m+t)/n;return[x0+dx*q+nx*s,z0+dz*q+nz*s]},H=(t,l)=>{const[x,z]=punto(t,l);return heightAt(x,z)};
    /* cuánto se aparta el suelo de la cuerda, a lo largo y a lo ancho: el error baja con el cuadrado de los cortes */
    let el=0,ea=0;const e0=H(0,0),e1=H(1,0),f0=H(0,1),f1=H(1,1);for(const l of[0,1]){const a=l?f0:e0,b=l?f1:e1;for(const t of[.25,.5,.75])el=Math.max(el,Math.abs(H(t,l)-a-(b-a)*t))}
    for(const t of[0,.5,1]){const a=t===0?e0:t===1?e1:H(t,0),b=t===0?f0:t===1?f1:H(t,1);for(const l of[.33,.67])ea=Math.max(ea,Math.abs(H(t,l)-a-(b-a)*l))}
    const na=Math.min(8,Math.max(1,Math.ceil(Math.sqrt(el/TOL)))),nl=Math.min(Math.max(1,Math.ceil(Math.abs(l0-l1)/1.1)),Math.max(1,Math.ceil(Math.sqrt(ea/TOL))));
    const[cx,cz]=punto(.5,.5);malla(de(cx,cz,tex),punto,na,nl,alto,C)}}
  /* juntas redondas en los extremos y en los giros marcados */
  if(!seco&&width>.5&&(points.length>2||Math.hypot(points[1][0]-points[0][0],points[1][1]-points[0][1])>width*.5))for(let k=0;k<points.length;k++){const[x,z]=points[k],p=points[k-1],q=points[k+1];let a0=0,a1=Math.PI*2,na=8;
   if(p&&q){const g1=Math.atan2(z-p[1],x-p[0]),g2=Math.atan2(q[1]-z,q[0]-x);const gi=Math.atan2(Math.sin(g2-g1),Math.cos(g2-g1));if(Math.abs(gi)<.012)continue;/* giro suave: basta con tapar la cuña que se abre por fuera de la curva */if(Math.abs(gi)<.2){a0=g1-Math.sign(gi)*Math.PI/2-gi*.05;a1=a0+gi*1.1;na=1}}
   const r0=h>.05?h/hw:0,punto=(t,l)=>{const a=a0+(a1-a0)*t,r=hw*(r0+(1-r0)*l);return[x+Math.cos(a)*r,z+Math.sin(a)*r]};malla(de(x,z,tex),punto,na,1,alto,C)}}
 return{line,/* saca lo acumulado: [{tex,geometria}] */saca(){const R=[];for(const l of lotes.values()){if(!l.i.length)continue;R.push({tex:l.tex,g:geometria(THREE,{pos:new Float32Array(l.p),nor:new Int8Array(l.n),col:new Uint8Array(l.c),ind:l.i,suelo:true})})}lotes=new Map();return R}}}
