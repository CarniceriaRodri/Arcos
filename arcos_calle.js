/* Arcos entre casas sobre los callejones estrechos, como los que se ven en las fotos del pueblo.
   Su sitio exacto no se conoce: se colocan donde la calle queda encajonada entre dos casas. */
export function arcosCallejon(buildings,vias,heightAt,fijos=[]){
 const C=20,celdas=new Map();
 for(const b of buildings){if(b.floors===0)continue;const X=b.points.map(p=>p[0]),Z=b.points.map(p=>p[1]);
  for(let i=Math.floor(Math.min(...X)/C);i<=Math.floor(Math.max(...X)/C);i++)for(let j=Math.floor(Math.min(...Z)/C);j<=Math.floor(Math.max(...Z)/C);j++){const k=i+','+j;(celdas.get(k)||celdas.set(k,[]).get(k)).push(b)}}
 const casa=(x,z)=>(celdas.get(Math.floor(x/C)+','+Math.floor(z/C))||[]).find(b=>{const P=b.points;let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,c]=P[i],[d,e]=P[j];if((c>z)!==(e>z)&&x<(d-a)*(z-c)/(e-c)+a)r=!r}return r});
 const capas={},puestos=[],tri=(c,...p)=>{const o=capas[c]||(capas[c]=[]);for(const v of p)o.push(v[0],v[1],v[2])},quad=(c,a,b,d,e)=>{tri(c,a,b,d);tri(c,a,d,e)};
 const mide=(x,z,nx,nz)=>{const pared=k=>{for(let t=.6;t<=3.6;t+=.2){const b=casa(x+nx*t*k,z+nz*t*k);if(b)return{t,b}}return null};return[pared(1),pared(-1)]},levanta=(x,z,ux,uz,nx,nz,a,c)=>{
    puestos.push([x,z]);
    const y=heightAt(x,z),ancho=a.t+c.t+.5,centro=(a.t-c.t)/2,r=ancho/2,arranque=y+3.1,flecha=Math.min(1.5,r*.75),cima=arranque+flecha+.45,N=12;
    const p=(q,h,f)=>[x+nx*(centro+q)+ux*f,h,z+nz*(centro+q)+uz*f];
    for(let i=0;i<N;i++){const t0=Math.PI*i/N,t1=Math.PI*(i+1)/N,q0=-Math.cos(t0)*r*.92,q1=-Math.cos(t1)*r*.92,h0=arranque+Math.sin(t0)*flecha,h1=arranque+Math.sin(t1)*flecha;
     for(const f of[-.3,.3])quad('#f6f5f0',p(q0,h0,f),p(q1,h1,f),p(q1,cima,f),p(q0,cima,f));
     quad('#dddbd3',p(q0,h0,-.3),p(q1,h1,-.3),p(q1,h1,.3),p(q0,h0,.3))}
    for(const k of[-1,1]){const q0=k*r*.92,q1=k*r;for(const f of[-.3,.3])quad('#f6f5f0',p(q0,arranque-.4,f),p(q1,arranque-.4,f),p(q1,cima,f),p(q0,cima,f));quad('#dddbd3',p(q0,arranque-.4,-.3),p(q0,arranque,-.3),p(q0,arranque,.3),p(q0,arranque-.4,.3))}
    quad('#eceae3',p(-r,cima,-.3),p(r,cima,-.3),p(r,cima,.3),p(-r,cima,.3));
    /* albardilla de teja */
    for(const f of[-1,1])quad('#a85b40',p(-r,cima,f*.4),p(r,cima,f*.4),p(r,cima+.18,0),p(-r,cima+.18,0))};
 for(const[fx,fz]of fijos){let m=null;for(const v of vias)for(let s=0;s<v.points.length-1;s++){const[x0,z0]=v.points[s],[x1,z1]=v.points[s+1],L=Math.hypot(x1-x0,z1-z0)||1,ux=(x1-x0)/L,uz=(z1-z0)/L,k=Math.max(0,Math.min(L,(fx-x0)*ux+(fz-z0)*uz)),d=Math.hypot(x0+ux*k-fx,z0+uz*k-fz);if(!m||d<m.d)m={d,ux,uz}}if(!m||m.d>4)continue;const[a,c]=mide(fx,fz,-m.uz,m.ux);if(a&&c)levanta(fx,fz,m.ux,m.uz,-m.uz,m.ux,a,c)}
 for(const v of vias){if(!/^(residential|living_street|pedestrian|footway|steps|service)$/.test(v.kind))continue;
  for(let s=0;s<v.points.length-1;s++){const[x0,z0]=v.points[s],[x1,z1]=v.points[s+1],L=Math.hypot(x1-x0,z1-z0);if(L<1)continue;const ux=(x1-x0)/L,uz=(z1-z0)/L,nx=-uz,nz=ux;
   for(let d=2;d<L;d+=4){const x=x0+ux*d,z=z0+uz*d;
    if(Math.hypot(x-320,z-534)>600||casa(x,z)||fijos.some(p=>Math.hypot(p[0]-x,p[1]-z)<32)||puestos.some(p=>Math.hypot(p[0]-x,p[1]-z)<32))continue;
    const[a,c]=mide(x,z,nx,nz);
    if(!a||!c||a.t+c.t>6||Math.min(a.b.height||6,c.b.height||6)<5.5)continue;
    const azar=Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1;if(azar>.22)continue;
    levanta(x,z,ux,uz,nx,nz,a,c)}}}
 return{capas,puestos}}
