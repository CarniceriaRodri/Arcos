/* La cámara de una fotografía: dónde estaba, hacia dónde miraba y con qué objetivo. Lo usan el comparador del juego (cotejo.js) y las medidas del laboratorio.
   Cámara: {x,y,z, g: rumbo (0 = +z, como el paseo), p: inclinación, r: ladeo, k: distancia focal medida en alturas de foto}.
   Punto de la foto: [u,v] desde el centro, en alturas de foto, u a la derecha y v hacia arriba. */
export const ejes=c=>{const cg=Math.cos(c.g),sg=Math.sin(c.g),cp=Math.cos(c.p),sp=Math.sin(c.p),cr=Math.cos(c.r||0),sr=Math.sin(c.r||0),f=[sg*cp,sp,cg*cp],d=[-cg,0,sg],a=[-sg*sp,cp,-cg*sp];
 return{f,d:d.map((v,i)=>v*cr+a[i]*sr),a:a.map((v,i)=>v*cr-d[i]*sr)}};
const por=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export function ve(c,P,e=ejes(c)){const q=[P[0]-c.x,P[1]-c.y,P[2]-c.z],h=por(q,e.f);return h<.05?null:[c.k*por(q,e.d)/h,c.k*por(q,e.a)/h,h]}
export function mira(c,u,v,e=ejes(c)){const q=[0,1,2].map(i=>e.f[i]*c.k+e.d[i]*u+e.a[i]*v),l=Math.hypot(...q);return q.map(x=>x/l)}
export const abre=c=>2*Math.atan(.5/c.k)*180/Math.PI;
const NOM=['x','y','z','g','p','r','k'],PASO=[.01,.01,.01,1e-4,1e-4,1e-4,1e-4];
/* sistema lineal pequeño, por eliminación con pivote */
const sistema=(A,b)=>{const n=b.length,M=A.map((f,i)=>[...f,b[i]]);for(let i=0;i<n;i++){let m=i;for(let j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[m][i]))m=j;[M[i],M[m]]=[M[m],M[i]];if(Math.abs(M[i][i])<1e-14)return null;for(let j=0;j<n;j++)if(j!==i){const k=M[j][i]/M[i][i];for(let c=i;c<=n;c++)M[j][c]-=k*M[i][c]}}return M.map((f,i)=>f[n]/f[i])};
/* encaja la cámara a parejas {P:[x,y,z], q:[u,v]}: mínimos cuadrados amortiguados. `duda` = cuánto se fía de cada valor de partida (metros, radianes, alturas de foto) */
export function encaja(pares,c0,duda={}){const D={x:12,y:4,z:12,g:1.2,p:.5,r:.04,k:.5,...duda},px=.004,
 falla=c=>{const e=ejes(c),R=[];for(const{P,q,peso=1}of pares){const s=ve(c,P,e);if(s)R.push((s[0]-q[0])/px*peso,(s[1]-q[1])/px*peso);else R.push(400,400)}for(const n of NOM)R.push(((c[n]||0)-(c0[n]||0))/D[n]);return R},suma=R=>R.reduce((a,v)=>a+v*v,0);
 let mejor=null;for(const giro of[0,.35,-.35,.8,-.8]){let c={r:0,...c0,g:c0.g+giro},R=falla(c),s=suma(R),l=1;
  for(let it=0;it<90;it++){const J=NOM.map((n,i)=>{const e={...c,[n]:(c[n]||0)+PASO[i]};return falla(e).map((v,k)=>(v-R[k])/PASO[i])}),A=J.map(a=>J.map(b=>a.reduce((t,v,k)=>t+v*b[k],0))),b=J.map(a=>-a.reduce((t,v,k)=>t+v*R[k],0));
   let va=false;for(let k=0;k<8;k++){const M=A.map((f,i)=>f.map((v,j)=>i===j?v*(1+l)+1e-9:v)),d=sistema(M,b);if(d){const e={...c};NOM.forEach((n,i)=>e[n]=(e[n]||0)+d[i]);if(e.k>.2&&e.k<9){const Q=falla(e),t=suma(Q);if(t<s){va=s-t>1e-7*s;c=e;R=Q;s=t;l=Math.max(1e-7,l/6);break}}}l*=5}if(!va)break}
  if(!mejor||s<mejor.s)mejor={s,c}}
 const e=ejes(mejor.c),d=pares.map(({P,q})=>{const s=ve(mejor.c,P,e);return s?{du:s[0]-q[0],dv:s[1]-q[1],m:Math.hypot(s[0]-q[0],s[1]-q[1])/mejor.c.k*s[2],lejos:s[2]}:{du:9,dv:9,m:99,lejos:0}});
 return{c:mejor.c,desvios:d,media:Math.sqrt(d.reduce((a,v)=>a+v.du*v.du+v.dv*v.dv,0)/d.length),metros:d.reduce((a,v)=>a+v.m,0)/d.length}}
