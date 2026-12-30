/* Todo lo que tiene cuerpo y no es casa: farolas, troncos, bancos, fuentes, estatuas, surtidores, columnas, señales… Cada cosa es un círculo o una caja girada.
   Quien choca se desliza por el borde; nadie lo atraviesa. Las vallas y los setos van aparte (objetos.js): se pueden saltar. */
const CE=8,R=new Map(),todos=[];const clave=(i,j)=>(i+8192)*16384+j+8192;
const mete=(o,r)=>{todos.push(o);for(let i=Math.floor((o.x-r)/CE);i<=Math.floor((o.x+r)/CE);i++)for(let j=Math.floor((o.z-r)/CE);j<=Math.floor((o.z+r)/CE);j++){const k=clave(i,j);(R.get(k)||R.set(k,[]).get(k)).push(o)}return o};
export const redondo=(x,z,r,alto=3)=>Number.isFinite(x+z)&&mete({x,z,r,alto},r+1);
export const cajon=(x,z,yaw,ancho,fondo,alto=1)=>Number.isFinite(x+z)&&mete({x,z,c:Math.cos(yaw),s:Math.sin(yaw),a:ancho/2,f:fondo/2,alto},Math.hypot(ancho,fondo)/2+1);
/* cuánto se mete un círculo en el objeto y hacia dónde sale */const N=[0,0,0];const dentro=(o,x,z,r)=>{const dx=x-o.x,dz=z-o.z;if(o.r!==undefined){const d=Math.hypot(dx,dz),e=o.r+r-d;if(e<=0)return 0;N[0]=d>1e-4?dx/d:1;N[1]=d>1e-4?dz/d:0;return e}
 const u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,cu=Math.max(-o.a,Math.min(o.a,u)),cv=Math.max(-o.f,Math.min(o.f,v));let nu=u-cu,nv=v-cv,d=Math.hypot(nu,nv),e;if(d>1e-5){e=r-d;if(e<=0)return 0;nu/=d;nv/=d}else{const pu=o.a-Math.abs(u),pv=o.f-Math.abs(v);if(pu<pv){nu=Math.sign(u)||1;nv=0;e=pu+r}else{nu=0;nv=Math.sign(v)||1;e=pv+r}}N[0]=nu*o.c+nv*o.s;N[1]=-nu*o.s+nv*o.c;return e};
const de=(x,z)=>R.get(clave(Math.floor(x/CE),Math.floor(z/CE)));const S=[0,0];
export const solidos={get total(){return todos.length},
 /* devuelve [x,z] corregido; siempre la misma lista */aparta(x,z,r){S[0]=x;S[1]=z;for(let v=0;v<3;v++){const L=de(S[0],S[1]);if(!L)break;let m=false;for(const o of L){const e=dentro(o,S[0],S[1],r);if(e>0){S[0]+=N[0]*(e+.002);S[1]+=N[1]*(e+.002);m=true}}if(!m)break}return S},
 /* ¿hay algo ahí? a la altura h sobre el suelo */choca(x,z,r,h=0){const L=de(x,z);if(L)for(const o of L)if(o.alto>h&&dentro(o,x,z,r)>0)return o;return null}};
