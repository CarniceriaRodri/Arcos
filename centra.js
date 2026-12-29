/* Calles por su sitio: el eje de OpenStreetMap se desvía a menudo un metro o dos y la calzada acababa metida bajo las casas, con hierba en el hueco de la calle.
   Aquí cada calle se corre lo justo para caer en el hueco que dejan las casas del Catastro. Los cruces se mueven a la vez para todas las calles que los comparten. */
const MUEVE=/^(residential|living_street|pedestrian|service|steps|unclassified|footway)$/;
/* estas ya se colocaron a mano o tienen su propio trazado */
export const FIJAS=['Calle Cuesta de Belén','Callejón de las Monjas','Calle Bulería'];
export function centraCalles(vias,edificios,anchos,fijas=FIJAS){
 const C=20,celdas=new Map();for(const b of edificios){if(!b.floors||b.points.length<3)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of b.points){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}const q={P:b.points,x0,x1,z0,z1};for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++){const k=i*100000+j;(celdas.get(k)||celdas.set(k,[]).get(k)).push(q)}}
 const nada=[],casa=(x,z)=>{for(const q of celdas.get(Math.floor(x/C)*100000+Math.floor(z/C))||nada){if(x<q.x0||x>q.x1||z<q.z0||z>q.z1)continue;const P=q.P;let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],c=P[j];if((a[1]>z)!==(c[1]>z)&&x<(c[0]-a[0])*(z-a[1])/(c[1]-a[1])+a[0])r=!r}if(r)return true}return false};
 /* cuánto hay que correrse hacia un lado para que quepa medio ancho m a cada mano; null si no hay hueco cerca */
 const PASO=.25,LEJOS=3.2,corre=(x,z,nx,nz,m)=>{let k0=null;for(let k=0;k<=LEJOS;k+=PASO){if(!casa(x+nx*k,z+nz*k)){k0=k;break}if(k&&!casa(x-nx*k,z-nz*k)){k0=-k;break}}if(k0===null)return null;let a=0,b=0;while(a<m*2&&!casa(x+nx*(k0-a-PASO),z+nz*(k0-a-PASO)))a+=PASO;while(b<m*2&&!casa(x+nx*(k0+b+PASO),z+nz*(k0+b+PASO)))b+=PASO;
  if(a+b<1)return null;const h=Math.min(m,(a+b)/2);let d=k0;if(a<h)d+=h-a;else if(b<h)d-=h-b;return d};
 const mias=vias.filter(v=>MUEVE.test(v.kind)&&!fijas.includes(v.name)&&v.points.length>1),clave=p=>p[0].toFixed(1)+','+p[1].toFixed(1),quietos=new Set();for(const v of vias)if(!mias.includes(v))for(const p of v.points)quietos.add(clave(p));for(const v of vias)for(const p of v.quietos||[])quietos.add(clave(p));
 let movidos=0;
 for(let vuelta=0;vuelta<2;vuelta++){
  /* puntos intermedios solo donde la calle toca alguna casa */
  if(!vuelta)for(const v of mias){const P=[v.points[0]];for(let s=0;s<v.points.length-1;s++){const a=v.points[s],b=v.points[s+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.min(40,Math.ceil(L/4.5));if(n>1){const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,m=(anchos[v.kind]||[4])[0]/2;let mal=false;for(let i=0;i<=n*2&&!mal;i++){const t=i/n/2,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;mal=casa(x,z)||casa(x+nx*m*.7,z+nz*m*.7)||casa(x-nx*m*.7,z-nz*m*.7)}if(mal)for(let i=1;i<n;i++)P.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])}P.push(b)}v.points=P}
  const N=new Map();for(const v of mias){const m=(anchos[v.kind]||[4])[0]/2;for(let s=0;s<v.points.length;s++){const p=v.points[s],k=clave(p);if(quietos.has(k))continue;const o=N.get(k)||N.set(k,{p:[p[0],p[1]],xx:.06,xz:0,zz:.06,bx:0,bz:0,mal:0}).get(k);
    for(const q of[v.points[s-1],v.points[s+1]]){if(!q)continue;const L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.3)continue;const ux=(q[0]-p[0])/L,uz=(q[1]-p[1])/L,nx=-uz,nz=ux,e=Math.min(L/2,1),d=corre(p[0]+ux*e,p[1]+uz*e,nx,nz,m);if(d===null)continue;o.xx+=nx*nx;o.xz+=nx*nz;o.zz+=nz*nz;o.bx+=nx*d;o.bz+=nz*d;if(Math.abs(d)>.3)o.mal=1}}}
  for(const o of N.values()){if(!o.mal)continue;const D=o.xx*o.zz-o.xz*o.xz;let dx=(o.bx*o.zz-o.bz*o.xz)/D,dz=(o.bz*o.xx-o.bx*o.xz)/D;const l=Math.hypot(dx,dz);if(l>LEJOS){dx*=LEJOS/l;dz*=LEJOS/l}if(l<.2)continue;const x=o.p[0]+dx,z=o.p[1]+dz;if(casa(x,z)&&!casa(o.p[0],o.p[1]))continue;o.a=[Math.round(x*100)/100,Math.round(z*100)/100];movidos++}
  for(const v of mias)v.points=v.points.map(p=>{const o=N.get(clave(p));return o&&o.a?[o.a[0],o.a[1]]:p})}
 centraCalles.movidos=movidos;centraCalles.casa=casa;return vias}
