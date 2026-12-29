/* Límites físicos de las casas. Cada cuerpo es un círculo (persona, animal) o dos (coche: morro y cola) que no puede montarse en la pared:
   si se mete, se le empuja hacia la calle lo justo. En una calleja más estrecha que él se queda en el centro.
   La pared de verdad está 22 cm más afuera que la huella del Catastro (jambas, zócalo y rejas), así que ese grosor también cuenta. */
export const GROSOR=.24;
export function limites({edificios,nivel,paso}){const C=16;let casas=null,cuantas=0,trozos=null;const nada=[];
 const clave=(i,j)=>(i+4096)*8192+j+4096;
 const reparte=()=>{const L=edificios();if(casas&&cuantas===L.length)return;cuantas=L.length;casas=new Map();trozos=new Map();for(const b of L){const P=b.points;if(b.floors===0||!P||P.length<3)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}const q={P,x0,x1,z0,z1};
   for(let i=Math.floor((x0-1.6)/C);i<=Math.floor((x1+1.6)/C);i++)for(let j=Math.floor((z0-1.6)/C);j<=Math.floor((z1+1.6)/C);j++){const k=clave(i,j);(casas.get(k)||casas.set(k,[]).get(k)).push(q)}}};
 const enP=(P,x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],c=P[j];if((a[1]>z)!==(c[1]>z)&&x<(c[0]-a[0])*(z-a[1])/(c[1]-a[1])+a[0])r=!r}return r};
 const de=(x,z)=>casas.get(clave(Math.floor(x/C),Math.floor(z/C)))||nada;
 const casaEn=(x,z,no)=>{for(const q of de(x,z))if(q!==no&&x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1&&enP(q.P,x,z))return q;return null};
 /* paredes que dan a la calle: las medianeras entre dos casas no cuentan. Se calculan por cuadros, la primera vez que alguien pasa cerca */
 const paredes=(x,z)=>{const i=Math.floor(x/C),j=Math.floor(z/C),k=clave(i,j);let T=trozos.get(k);if(T)return T;trozos.set(k,T=[]);const X0=i*C-1.7,X1=X0+C+3.4,Z0=j*C-1.7,Z1=Z0+C+3.4;
  for(const q of casas.get(k)||nada){const P=q.P,n=P.length;let s=0;for(let a=0;a<n;a++){const[p,r]=[P[a],P[(a+1)%n]];s+=p[0]*r[1]-r[0]*p[1]}
   for(let a=0;a<n;a++){let p=P[a],r=P[(a+1)%n];if(s>0)[p,r]=[r,p];const dx=r[0]-p[0],dz=r[1]-p[1],l=Math.hypot(dx,dz);if(l<.05)continue;const ux=dx/l,uz=dz/l,nx=-uz,nz=ux,m=Math.max(1,Math.round(l/1.2));let ini=-1;
    for(let e=0;e<=m;e++){const t=(e+.5)*l/m,fuera=e<m&&!casaEn(p[0]+ux*t+nx*.12,p[1]+uz*t+nz*.12,q);if(fuera&&ini<0)ini=e;if(!fuera&&ini>=0){const a0=ini*l/m,a1=e*l/m,ax=p[0]+ux*a0,az=p[1]+uz*a0,bx=p[0]+ux*a1,bz=p[1]+uz*a1;if(Math.max(ax,bx)>X0&&Math.min(ax,bx)<X1&&Math.max(az,bz)>Z0&&Math.min(az,bz)<Z1)T.push({ax,az,ux,uz,l:a1-a0,nx,nz});ini=-1}}}}return T};
 /* arcos y pasadizos: por el eje de la calle se cruza bajo la casa */
 const pasadizo=(x,z)=>{if(!nivel||!paso)return false;const c=nivel.cerca(x,z);if(c.d>1)return false;for(const k of[0,1.2,-1.2,2.2,-2.2]){const a=x+c.ux*k,b=z+c.uz*k;if(casaEn(a,b)&&paso(a,b))return true}return false};
 const sal=[0,0];
 const api={activo:true,/* metros a la pared más cercana (negativo, dentro de una casa) */
  hueco(x,z){reparte();let d=1e9;for(const t of paredes(x,z)){const e=Math.max(0,Math.min(t.l,(x-t.ax)*t.ux+(z-t.az)*t.uz));d=Math.min(d,Math.hypot(x-t.ax-t.ux*e,z-t.az-t.uz*e))}return casaEn(x,z)?-d:d},
  /* devuelve [x,z] corregido (la misma lista cada vez: hay que leerla al momento) */
  aparta(x,z,r){sal[0]=x;sal[1]=z;if(!api.activo)return sal;reparte();const R=r+GROSOR,x0=x,z0=z;let mirado=false;
   for(let v=0;v<6;v++){const T=paredes(x,z);let m=null,md=1e9;const q=casaEn(x,z);for(const t of T){const e=Math.max(0,Math.min(t.l,(x-t.ax)*t.ux+(z-t.az)*t.uz)),cx=t.ax+t.ux*e,cz=t.az+t.uz*e,d=Math.hypot(x-cx,z-cz);if(d<md){md=d;m=t;m.cx=cx;m.cz=cz}}
    if(!m||!q&&md>=R-.002)break;if(!mirado){mirado=true;if(pasadizo(x0,z0))return sal}
    if(q){x=m.cx+m.nx*(R+.01);z=m.cz+m.nz*(R+.01);continue}
    /* suma de empujes de todas las paredes que aprietan: entre dos, el término medio */let px=0,pz=0,n=0;for(const t of T){const e=Math.max(0,Math.min(t.l,(x-t.ax)*t.ux+(z-t.az)*t.uz)),dx=x-t.ax-t.ux*e,dz=z-t.az-t.uz*e,d=Math.hypot(dx,dz);if(d>=R||d<1e-4||dx*t.nx+dz*t.nz<0)continue;/* dos trozos de la misma pared empujan una vez */px+=dx/d*(R-d);pz+=dz/d*(R-d);n++}
    if(!n){x=m.cx+m.nx*R;z=m.cz+m.nz*R;continue}const k=n>1?.62:1;x+=px*k;z+=pz*k;if(Math.hypot(px,pz)<.004)break}
   if(casaEn(x,z)||Math.hypot(x-x0,z-z0)>4)return sal;sal[0]=x;sal[1]=z;return sal},
  /* coche: morro y cola por separado; devuelve centro y rumbo */
  coche(x,z,ux,uz,medio=.95,largo=1.35){const a=api.aparta(x+ux*largo,z+uz*largo,medio),ax=a[0],az=a[1],b=api.aparta(x-ux*largo,z-uz*largo,medio),bx=b[0],bz=b[1],dx=ax-bx,dz=az-bz,l=Math.hypot(dx,dz);if(l<largo)return null;return{x:(ax+bx)/2,z:(az+bz)/2,ux:dx/l,uz:dz/l}}};return api}
