/* Bloque blanco de Calle Bulería: modelado a partir de fotos a pie de calle aportadas por el usuario
   (sin usarlas como textura). Medidas aproximadas. Devuelve {capas:{'#color':[x,y,z,...]}, id}. */
import {ELEMENTOS} from './objetos.js';import {redondo} from './solidos.js';
export const BULERIA='ES.SDGC.BU.8113801TF4781S';
/* bloques de detrás que llevan la misma fachada en los muros que dan a la calle */
export const DETRAS=['ES.SDGC.BU.8013701TF4781S_part2','ES.SDGC.BU.8013801TF4781S_part5'];
export function bloqueBuleria(buildings,heightAt,vias=[]){
 const b=buildings.find(e=>e.id===BULERIA+'_part1');if(!b)return null;
 const capas={},tri=(c,...p)=>{const o=capas[c]||(capas[c]=[]);for(const v of p)o.push(v[0],v[1],v[2])};
 const quad=(c,a,b2,d,e)=>{tri(c,a,b2,d);tri(c,a,d,e)};
 const BLANCO='#f3ecda',ZOCALO='#bcb4a3',CORNISA='#8b877e',HUECO='#2b343b',PERSIANA='#f7f6f1',MARCO='#cdbf9f',HIERRO='#1c1d1f',MADERA='#a98452',AZOTEA='#b9a48c',AIRE='#cfd1d0';
 const P=b.points,n=P.length;
 let area=0;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n];area+=a[0]*c[1]-c[0]*a[1]}
 /* muro: origen, dirección y normal hacia fuera */
 const muro=(a,c)=>{const len=Math.hypot(c[0]-a[0],c[1]-a[1]),ux=(c[0]-a[0])/len,uz=(c[1]-a[1])/len,s=area>0?1:-1;return{a,len,ux,uz,nx:uz*s,nz:-ux*s}};
 const en=(w,x,f,y)=>[w.a[0]+w.ux*x+w.nx*f,y,w.a[1]+w.uz*x+w.nz*f];
 const caja=(w,x,y,an,al,f0,f1,c)=>{const p=(dx,f,h)=>en(w,x+dx,f,y+h),s=an/2;
  quad(c,p(-s,f1,0),p(s,f1,0),p(s,f1,al),p(-s,f1,al));quad(c,p(-s,f0,al),p(s,f0,al),p(s,f1,al),p(-s,f1,al));
  quad(c,p(-s,f0,0),p(-s,f1,0),p(-s,f1,al),p(-s,f0,al));quad(c,p(s,f1,0),p(s,f0,0),p(s,f0,al),p(s,f1,al));
  quad(c,p(-s,f0,0),p(s,f0,0),p(s,f1,0),p(-s,f1,0))};
 /* fachada a la calle: recta de sur a norte */
 const calle=muro([-1090.44,118.66],[-1119.44,-6.84]);/* justo por delante de los quiebros del Catastro */calle.nx=.9743;calle.nz=-.2251;
 const suelos=[];for(let x=0;x<=calle.len;x+=4){const p=en(calle,x,1.2,0);suelos.push(heightAt(p[0],p[2]))}
 const orden=[...suelos].sort((p,q)=>p-q),G=orden[orden.length>>1],bajo=orden[0]-.5,ALTO=G+9.3;
 const volumen=(P,n,area,bajo,ALTO)=>{
 /* paredes, cornisa oscura y pretil de azotea */
 for(let i=0;i<n;i++){const w=muro(P[i],P[(i+1)%n]);if(w.len<.3)continue;
  quad(BLANCO,en(w,0,0,bajo),en(w,w.len,0,bajo),en(w,w.len,0,ALTO),en(w,0,0,ALTO));
  caja(w,w.len/2,ALTO,w.len,.18,-.1,.28,CORNISA);caja(w,w.len/2,ALTO+.18,w.len,.85,-.22,.04,BLANCO);caja(w,w.len/2,ALTO+1.03,w.len,.08,-.24,.08,MARCO)}
 const contorno=P.map(p=>[p[0],p[1]]);
 /* azotea plana: triangulación por orejas */
 {const idx=contorno.map((_,i)=>i);if(area<0)idx.reverse();
  const cr=(a,c,d)=>(c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0]);
  const dentro=(p,a,c,d)=>cr(a,c,p)>1e-9&&cr(c,d,p)>1e-9&&cr(d,a,p)>1e-9;
  let guarda=500;while(idx.length>2&&guarda--){let hecho=false;
   for(let k=0;k<idx.length;k++){const i=idx[(k+idx.length-1)%idx.length],j=idx[k],l=idx[(k+1)%idx.length],a=contorno[i],c=contorno[j],d=contorno[l];
    if(cr(a,c,d)<=0||idx.some(m=>m!==i&&m!==j&&m!==l&&dentro(contorno[m],a,c,d)))continue;
    tri(AZOTEA,[a[0],ALTO+.05,a[1]],[c[0],ALTO+.05,c[1]],[d[0],ALTO+.05,d[1]]);idx.splice(k,1);hecho=true;break}
   if(!hecho)break}}
 };
 volumen(P,n,area,bajo,ALTO);
 const reja=(w,x,y,an,al)=>{caja(w,x,y+al,an,.05,.1,.16,HIERRO);caja(w,x,y,an,.05,.1,.16,HIERRO);for(let k=0;k<=8;k++)caja(w,x-an/2+k*an/8,y,.035,al,.11,.15,HIERRO)};
 /* ventana alta con persiana y barandilla baja */
 const alta=(w,x,y,k)=>{caja(w,x,y,1.15,2.15,0,.05,HUECO);const baja=[1.25,.8,1.6,1.05][k%4];caja(w,x,y+2.15-baja,1.15,baja,0,.08,PERSIANA);caja(w,x,y+2.15,1.45,.26,0,.13,'#ffffff');caja(w,x,y+.02,.05,2.13,.08,.09,MARCO);caja(w,x,y-.1,1.35,.1,0,.14,MARCO);reja(w,x,y,1.15,1.05)};
 /* ventana pequeña con recerco y paño debajo */
 const chica=(w,x,y,k)=>{caja(w,x,y+.05,1.2,2.25,0,.04,MARCO);caja(w,x,y+.13,1.04,.72,0,.06,BLANCO);caja(w,x,y+.95,.95,1.25,0,.07,HUECO);const baja=[1.1,.75,1.25][k%3];caja(w,x,y+2.2-baja,.95,baja,0,.09,PERSIANA)};
 const aire=(w,x,y)=>{caja(w,x,y,.9,.62,0,.34,AIRE);caja(w,x-.14,y+.1,.44,.42,.34,.36,'#8d9294');caja(w,x,y-.06,1,.06,0,.36,HIERRO)};
 const PASO=3.15;let rotulo=null;
 /* huecos, zócalo y remates de una fachada: calle = muro, G = suelo de referencia; el local solo en la principal */
 const fachada=(calle,G,ALTO,plantas,principal)=>{
 const N=Math.floor((calle.len-1.6)/PASO),X0=(calle.len-N*PASO)/2+PASO/2;
 /* los tipos de hueco se repiten cada seis: dos con barandilla, uno pequeño, dos estrechos altos y otro pequeño */
 const estrecha=(w,x,y)=>{caja(w,x,y+.1,1.08,2.22,0,.04,MARCO);caja(w,x,y+.18,.9,2.06,0,.07,HUECO);caja(w,x,y+.62,.9,1.62,0,.09,PERSIANA)};
 const pequena=(w,x,y,k)=>{caja(w,x,y+.8,1.32,1.52,0,.04,MARCO);caja(w,x,y+.12,1.04,.62,0,.05,MARCO);caja(w,x,y+.9,1.05,1.3,0,.07,HUECO);caja(w,x,y+2.2-[1,.75,1.3][k%3],1.05,[1,.75,1.3][k%3],0,.09,PERSIANA);caja(w,x,y+.9,.05,1.3,.07,.1,PERSIANA)};
 const porton=(w,x,gy)=>{caja(w,x,gy,2.3,2.8,0,.04,MARCO);caja(w,x,gy,1.6,2.55,0,.06,'#22252a');for(let q=-3;q<=3;q++)caja(w,x+q*.22,gy+.1,.035,2.1,.06,.09,HIERRO);for(const h of[.1,1.1,2.2])caja(w,x,gy+h,1.55,.06,.06,.1,HIERRO);caja(w,x,gy-.1,1.9,.18,0,.45,'#d5d2ca')};
 for(let k=0;k<N;k++){const x=X0+k*PASO,p=en(calle,x,1.2,0),gy=heightAt(p[0],p[2]),j=N-1-k,m=j%6;/* j cuenta desde la esquina norte */
  for(let f=1;f<plantas;f++){const y=G+f*3.05;
   if(j===0&&f===2){caja(calle,x,y+.75,1.3,1.5,0,.04,PERSIANA);for(const d of[-.3,.3])caja(calle,x+d,y+.83,.52,1.34,0,.07,HUECO)}
   else if(m===1||m===2)alta(calle,x,y,k*3+f);else if(m===4||m===5)estrecha(calle,x,y);
   else if(j===3&&f===2){caja(calle,x,y+.9,1.15,1.35,0,.05,PERSIANA);for(let q=-4;q<=4;q++)caja(calle,x+q*.12,y+.95,.03,1.25,.05,.08,MARCO)}
   else pequena(calle,x,y,k+f)}
  if(j===1)aire(calle,x+1.5,G+5.2);else if(j===3)aire(calle,x+1.4,G+2.55);else if(j===6)aire(calle,x-.2,G+5.2);else if(j%8===7)aire(calle,x+1.3,G+3.7);
  /* planta baja: portales, paños ciegos, el local de la COAG y ventanas con reja */
  if(j===3&&principal){caja(calle,x,gy,2.1,2.75,0,.05,PERSIANA);for(const d of[-.62,0,.62])caja(calle,x+d,gy+.1,.56,1.95,0,.08,HUECO);
   for(let q=0;q<6;q++)caja(calle,x,gy+2.12+q*.1,2,.07,0,.1,'#8d9296');caja(calle,x,gy+2.75,2.2,.72,0,.11,'#d8c04a');
   const c=en(calle,x,.14,gy+3.11);rotulo={x:c[0],y:c[1],z:c[2],yaw:Math.atan2(calle.nx,calle.nz),an:2.1,al:.68}}
  else if(j%9===0)porton(calle,x,gy);
  else if(m===4||m===5){caja(calle,x,gy+1.05,1.1,1.45,0,.04,PERSIANA);caja(calle,x,gy+1.12,.96,1.31,0,.07,HUECO);reja(calle,x,gy+1.12,.96,1.31)}
  else if(j<3)caja(calle,x,gy+1.45,2.2,1.5,0,.012,'#ebe8df');
 }
 /* cajas de contadores junto a la esquina */
 {const x=calle.len-1.3,p=en(calle,x,1.2,0),gy=heightAt(p[0],p[2]);for(const d of[-.22,.22])caja(calle,x+d,gy+.55,.38,.75,0,.09,AIRE)}
 /* zócalo beige que sigue la pendiente de la acera, imposta y remates del pretil */
 for(let x=0;x<calle.len-.01;x+=3){const an=Math.min(3,calle.len-x),p=en(calle,x+an/2,1.2,0),gy=heightAt(p[0],p[2]);caja(calle,x+an/2,gy-.4,an,1.75,0,.07,ZOCALO)}
 for(let x=6;x<calle.len-4;x+=17){caja(calle,x,ALTO+1.1,6.4,.38,-.22,.05,BLANCO);caja(calle,x,ALTO+1.48,4.2,.3,-.22,.05,BLANCO);
  for(let q=0;q<4;q++)caja(calle,x-2.1+q*1.4,ALTO+.62,.2,.2,.04,.06,'#3f5f9a')}
 return{N,X0}};
 const{N,X0}=fachada(calle,G,ALTO,3,true);
 /* farolas en la acera (los naranjos quedaban pegados al bloque) */const farolas=[];
 const prisma=(cx,cz,y0,y1,r0,r1,c,l=8)=>{for(let i=0;i<l;i++){const a=i/l*Math.PI*2,d=(i+1)/l*Math.PI*2,p=(r,t,y)=>[cx+Math.cos(t)*r,y,cz+Math.sin(t)*r];quad(c,p(r0,a,y0),p(r0,d,y0),p(r1,d,y1),p(r1,a,y1))}};
 for(let x=14,k=0;x<calle.len-8;x+=6.3,k++){const p=en(calle,x,2.1,0),cx=p[0],cz=p[2],gy=heightAt(cx,cz);
  if(k%5===2){prisma(cx,cz,gy,gy+.5,.16,.09,'#3b3f42');prisma(cx,cz,gy+.5,gy+3.6,.07,.05,'#3b3f42');farolas.push([cx,gy+3.9,cz]);redondo(cx,cz,.1,4);ELEMENTOS.push({tipo:'farola',x:cx,z:cz,y:gy,h:4.1});prisma(cx,cz,gy+3.6,gy+4.15,.14,.3,'#e9e4c8',6);prisma(cx,cz,gy+4.15,gy+4.4,.36,.05,'#2c3033',6);continue}
}
 /* ¿el muro mira a una calle sin otra casa en medio? */
 const enPoli=(Q,x,z)=>{let r=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const[a,c]=Q[i],[d,e]=Q[j];if((c>z)!==(e>z)&&x<(d-a)*(z-c)/(e-c)+a)r=!r}return r};
 const casas=buildings.filter(o=>o.points.some(p=>p[0]<-1000&&p[0]>-1300&&p[1]>-80&&p[1]<220));
 const tramos=[];for(const v of vias){if(/footway|path|track|steps/.test(v.kind))continue;for(let i=0;i<v.points.length-1;i++)tramos.push([v.points[i],v.points[i+1]])}
 const daACalle=w=>{const x=w.a[0]+w.ux*w.len/2,z=w.a[1]+w.uz*w.len/2;for(let d=.8;d<26;d+=.8){const px=x+w.nx*d,pz=z+w.nz*d;
   if(casas.some(o=>enPoli(o.points,px,pz)))return false;
   if(tramos.some(([a,c])=>{const dx=c[0]-a[0],dz=c[1]-a[1],t=Math.max(0,Math.min(1,((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t)<1.5}))return true}return false};
 const extra=[];
 for(const id of[b.id,...DETRAS]){const o=buildings.find(e=>e.id===id);if(!o)continue;const Q=o.points,m=Q.length;
  let ar=0;for(let i=0;i<m;i++){const a=Q[i],c=Q[(i+1)%m];ar+=a[0]*c[1]-c[0]*a[1]}
  /* los muros curvos vienen troceados en el Catastro: se juntan los tramos casi rectos */
  const muros=[],sg=ar>0?1:-1;
  const desvio=(i,n)=>{const a=Q[i%m],c=Q[(i+n)%m],len=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=(c[1]-a[1])/len*sg,nz=-(c[0]-a[0])/len*sg;let fuera=0,max=0;
   for(let k=1;k<n;k++){const p=Q[(i+k)%m],d=(p[0]-a[0])*nx+(p[1]-a[1])*nz;max=Math.max(max,Math.abs(d));fuera=Math.max(fuera,d)}return{a,c,len,nx,nz,fuera,max}};
  /* se empieza en la esquina más marcada para no partir un muro */
  let ini=0,giro=0;for(let i=0;i<m;i++){const p=Q[(i+m-1)%m],q=Q[i],r=Q[(i+1)%m];let g=Math.abs(Math.atan2(r[1]-q[1],r[0]-q[0])-Math.atan2(q[1]-p[1],q[0]-p[0]));if(g>Math.PI)g=2*Math.PI-g;if(g>giro){giro=g;ini=i}}
  for(let k=0;k<m;){let n=1;while(k+n<m&&desvio(ini+k,n+1).max<.45)n++;const t=desvio(ini+k,n);k+=n;if(t.len<6)continue;
   const w={a:[t.a[0]+t.nx*t.fuera,t.a[1]+t.nz*t.fuera],len:t.len,ux:(t.c[0]-t.a[0])/t.len,uz:(t.c[1]-t.a[1])/t.len,nx:t.nx,nz:t.nz};
   if(id===b.id&&w.nx>-.5)continue;/* del bloque principal solo falta la trasera */if(daACalle(w))muros.push(w)}
  const suelo=w=>{const h=[];for(let x=0;x<=w.len;x+=3){const p=en(w,x,1.2,0);h.push(heightAt(p[0],p[2]))}return h.sort((p,q)=>p-q)};
  const plantas=Math.max(2,Math.min(3,Math.round(o.floors||3)));
  if(id!==b.id){const todos=Q.map(p=>heightAt(p[0],p[1])),alto=Math.max(...muros.map(w=>suelo(w)[suelo(w).length>>1]),...[Math.min(...todos)]);volumen(Q,m,ar,Math.min(...todos)-.6,alto+plantas*3.1);extra.push(o)
   for(const w of muros)fachada(w,alto,alto+plantas*3.1,plantas,false)}
  else for(const w of muros)fachada(w,Math.min(G,suelo(w)[suelo(w).length>>1]),ALTO,3,false)}
 return{capas,b,rotulo,extra,farolas}}
