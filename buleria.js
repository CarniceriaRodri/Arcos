/* Bloque blanco de Calle Bulería: modelado a partir de fotos a pie de calle aportadas por el usuario
   (sin usarlas como textura). Medidas aproximadas. Devuelve {capas:{'#color':[x,y,z,...]}, id}. */
export const BULERIA='ES.SDGC.BU.8113801TF4781S';
export function bloqueBuleria(buildings,heightAt){
 const b=buildings.find(e=>e.id===BULERIA+'_part1');if(!b)return null;
 const capas={},tri=(c,...p)=>{const o=capas[c]||(capas[c]=[]);for(const v of p)o.push(v[0],v[1],v[2])};
 const quad=(c,a,b2,d,e)=>{tri(c,a,b2,d);tri(c,a,d,e)};
 const BLANCO='#ece9e0',ZOCALO='#c7b594',CORNISA='#6f6a63',HUECO='#2b343b',PERSIANA='#f7f6f1',MARCO='#d6cbb2',HIERRO='#1c1d1f',MADERA='#a98452',AZOTEA='#b9a48c',AIRE='#cfd1d0';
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
 const calle=muro([-1090.6,118.7],[-1119.6,-6.8]);calle.nx=.9743;calle.nz=-.2251;
 const suelos=[];for(let x=0;x<=calle.len;x+=4){const p=en(calle,x,1.2,0);suelos.push(heightAt(p[0],p[2]))}
 const orden=[...suelos].sort((p,q)=>p-q),G=orden[orden.length>>1],bajo=orden[0]-.5,ALTO=G+9.3;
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
 const reja=(w,x,y,an,al)=>{caja(w,x,y+al,an,.05,.1,.16,HIERRO);caja(w,x,y,an,.05,.1,.16,HIERRO);for(let k=0;k<=8;k++)caja(w,x-an/2+k*an/8,y,.035,al,.11,.15,HIERRO)};
 /* ventana alta con persiana y barandilla baja */
 const alta=(w,x,y,k)=>{caja(w,x,y,1.15,2.15,0,.05,HUECO);const baja=[1.25,.8,1.6,1.05][k%4];caja(w,x,y+2.15-baja,1.15,baja,0,.08,PERSIANA);caja(w,x,y+2.15,1.35,.24,0,.11,PERSIANA);reja(w,x,y,1.15,1.05)};
 /* ventana pequeña con recerco y paño debajo */
 const chica=(w,x,y,k)=>{caja(w,x,y+.05,1.2,2.25,0,.04,MARCO);caja(w,x,y+.13,1.04,.72,0,.06,BLANCO);caja(w,x,y+.95,.95,1.25,0,.07,HUECO);const baja=[1.1,.75,1.25][k%3];caja(w,x,y+2.2-baja,.95,baja,0,.09,PERSIANA)};
 const aire=(w,x,y)=>{caja(w,x,y,.9,.62,0,.34,AIRE);caja(w,x-.14,y+.1,.44,.42,.34,.36,'#8d9294');caja(w,x,y-.06,1,.06,0,.36,HIERRO)};
 const PASO=3.15,N=Math.floor((calle.len-1.6)/PASO),X0=(calle.len-N*PASO)/2+PASO/2;
 for(let k=0;k<N;k++){const x=X0+k*PASO,m=k%5,p=en(calle,x,1.2,0),gy=heightAt(p[0],p[2]);
  for(let f=1;f<3;f++){const y=G+f*3.05;(m===0||m===3)?chica(calle,x,y,k+f):alta(calle,x,y,k*3+f);if((k*7+f*5)%11===0)aire(calle,x+(m===0?0:1.15),y+(m===0?.1:.55))}
  /* planta baja */
  if(k%14===5){caja(calle,x,gy,2.5,2.45,0,.05,'#d9dde0');caja(calle,x-.55,gy,1.1,2.35,0,.09,HUECO);caja(calle,x+.65,gy,.9,2.35,0,.09,'#55626a');caja(calle,x,gy+2.45,2.6,.4,0,.18,'#9ea3a6');caja(calle,x,gy+2.88,2.4,.75,0,.1,'#d8c04a');caja(calle,x-.75,gy+3,.5,.5,.1,.13,'#b4472f');aire(calle,x-1.9,gy+3)}
  else if(k%9===2||k%9===3){caja(calle,x,gy,1.75,2.75,0,.04,'#9b978e');caja(calle,x,gy,1.45,2.55,0,.07,MADERA);caja(calle,x,gy,.05,2.55,.07,.09,'#7d5f38')}
  else if(k%6===4){caja(calle,x,gy,1.15,2.3,0,.05,MARCO);caja(calle,x,gy,.95,2.18,0,.08,'#6d7f8c')}
  else if(k%4===1){caja(calle,x,gy+1.35,1.2,1.15,0,.04,MARCO);caja(calle,x,gy+1.43,1,.98,0,.07,HUECO);reja(calle,x,gy+1.43,1,.98)}
 }
 /* zócalo beige que sigue la pendiente de la acera, imposta y remates del pretil */
 for(let x=0;x<calle.len-.01;x+=3){const an=Math.min(3,calle.len-x),p=en(calle,x+an/2,1.2,0),gy=heightAt(p[0],p[2]);caja(calle,x+an/2,gy-.4,an,1.45,0,.025,ZOCALO)}
 for(let x=5;x<calle.len;x+=10.5){caja(calle,x,ALTO+1.1,.8,.45,-.22,.06,BLANCO);caja(calle,x,ALTO+1.55,.92,.08,-.24,.1,MARCO)}
 /* naranjos recortados y farolas en la acera */
 const prisma=(cx,cz,y0,y1,r0,r1,c,l=8)=>{for(let i=0;i<l;i++){const a=i/l*Math.PI*2,d=(i+1)/l*Math.PI*2,p=(r,t,y)=>[cx+Math.cos(t)*r,y,cz+Math.sin(t)*r];quad(c,p(r0,a,y0),p(r0,d,y0),p(r1,d,y1),p(r1,a,y1))}};
 for(let x=14,k=0;x<calle.len-8;x+=6.3,k++){const p=en(calle,x,2.1,0),cx=p[0],cz=p[2],gy=heightAt(cx,cz);
  if(k%5===2){prisma(cx,cz,gy,gy+.5,.16,.09,'#3b3f42');prisma(cx,cz,gy+.5,gy+3.6,.07,.05,'#3b3f42');prisma(cx,cz,gy+3.6,gy+4.15,.14,.3,'#e9e4c8',6);prisma(cx,cz,gy+4.15,gy+4.4,.36,.05,'#2c3033',6);continue}
  prisma(cx,cz,gy,gy+1.5,.11,.09,'#6b4c33',6);const hoja=k%2?'#4d7a34':'#5a873b';
  prisma(cx,cz,gy+1.4,gy+1.9,.35,1.05,hoja);prisma(cx,cz,gy+1.9,gy+2.7,1.05,1,hoja);prisma(cx,cz,gy+2.7,gy+3.15,1,.05,hoja)}
 return{capas,b}}
