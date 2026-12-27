/* Plantas de vivienda «tipo»: a partir del hueco real de cada edificio (Catastro) se reparte un salón, cocina, baño y dormitorios.
   No son los planos reales de nadie: el reparto y los muebles se inventan con el identificador del edificio, así cada casa sale siempre igual.
   Ejes de la casa: x a lo largo de la fachada, z hacia dentro; la fachada está en z=0. */
export function azar(semilla){let h=2166136261;for(const c of String(semilla)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* mayor rectángulo apoyado en la fachada que cabe dentro del edificio */
export function hueco(P,cara){const n=P.length,a=P[cara],b=P[(cara+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;let nx=-uz,nz=ux;
 const dentro=(x,z)=>{let r=false;for(let i=0,j=n-1;i<n;j=i++){const[p,q]=P[i],[c,d]=P[j];if((q>z)!==(d>z)&&x<(c-p)*(z-q)/(d-q)+p)r=!r}return r};
 if(!dentro(a[0]+ux*L/2+nx*.3,a[1]+uz*L/2+nz*.3)){nx=-nx;nz=-nz}
 const cabe=(x0,x1,D)=>{for(let i=0;i<=4;i++)for(let k=0;k<=5;k++){const x=x0+.15+(x1-x0-.3)*i/4,z=.25+(D-.5)*k/5;if(!dentro(a[0]+ux*x+nx*z,a[1]+uz*x+nz*z))return false}return true};
 let mejor=null;for(let x0=0;x0<Math.max(.1,L-3);x0+=.5)for(let W=Math.min(10,L-x0);W>=4;W-=.5)for(let D=11;D>=5;D-=.5){if(W*D<=(mejor?mejor.W*mejor.D:0))break;if(cabe(x0,x0+W,D)){mejor={x0,W,D};break}}
 return{...(mejor||{x0:0,W:Math.max(5,Math.min(8,L)),D:7}),a,ux,uz,nx,nz,L}}
/* reparto de habitaciones */
export function planta(sem,W,D){const r=azar('p'+sem);W=Math.max(5.2,Math.min(9.6,W));D=Math.max(7.2,Math.min(10.8,D));const espejo=r()<.5,H=[],Pu=[];const cuarto=(t,x0,z0,x1,z1)=>H.push({t,x0,z0,x1,z1})-1;
 /* puerta(i,j,eje,fijo,centro): hueco de paso entre dos cuartos; eje 'x' = pared a lo largo de x */
 const puerta=(i,j,eje,fijo,c,an=.84)=>Pu.push({i,j,eje,fijo,c,an});
 if(W>=7.4){const p=1.25,wl=(W-p)*(.53+r()*.05),x1=wl,x2=wl+p,girada=r()<.35,ds=D*(girada?.42:.56),b=2.15,dd=(D-b)*(.5+r()*.06);
  const pas=cuarto('pasillo',x1,0,x2,D),A=cuarto(girada?'cocina':'salon',0,0,x1,ds),B=cuarto(girada?'salon':'cocina',0,ds,x1,D),C=cuarto('dormitorio',x2,0,W,dd),E=cuarto('bano',x2,dd,W,dd+b),F=cuarto('dormitorio2',x2,dd+b,W,D);
  puerta(-1,pas,'x',0,(x1+x2)/2,.92);puerta(pas,A,'z',x1,ds*.5);puerta(pas,B,'z',x1,(ds+D)/2);puerta(pas,C,'z',x2,dd-.75);puerta(pas,E,'z',x2,dd+b/2);puerta(pas,F,'z',x2,dd+b+.75)}
 else{const ds=D*.5,p=1.1,b=2.05,S=cuarto('salon',0,0,W,ds),pas=cuarto('pasillo',0,ds,p,D-2.95>ds+b?D-2.95:ds+b),zf=H[pas].z1,K=cuarto('bano',p,ds,W*.52+p*.3,zf),C=cuarto('cocina',H[K].x1,ds,W,zf),F=cuarto('dormitorio',0,zf,W,D);
  puerta(-1,S,'x',0,W*.22,.92);puerta(S,pas,'x',ds,p/2);puerta(pas,K,'z',p,(ds+zf)/2);puerta(S,C,'x',ds,(H[C].x0+W)/2);puerta(pas,F,'x',zf,p/2)}
 /* ventanas en la fachada y al fondo (patio); los baños, un ventanuco si dan fuera */
 const V=[];H.forEach((h,i)=>{for(const z of[0,D]){if(h.t==='pasillo')continue;const da=z?h.z1>D-.01:h.z0<.01;if(!da)continue;let x0=h.x0+.35,x1=h.x1-.35;for(const p of Pu)if(p.i===-1&&p.j===i&&!z){const izq=p.c-p.an/2-.25-x0,der=x1-(p.c+p.an/2+.25);if(der>izq)x0=p.c+p.an/2+.25;else x1=p.c-p.an/2-.25}
  const an=Math.min(x1-x0,h.t==='bano'?.6:h.t==='salon'?1.5:1.15);if(an>.45)V.push({i,z,c:(x0+x1)/2,an,y0:h.t==='bano'?1.5:.95,y1:h.t==='bano'?2.05:2.15})}});
 if(espejo){const m=x=>W-x;for(const h of H)[h.x0,h.x1]=[m(h.x1),m(h.x0)];for(const p of Pu)p.eje==='x'?p.c=m(p.c):p.fijo=m(p.fijo);for(const v of V)v.c=m(v.c)}
 return{W,D,H,Pu,V,alto:2.62}}
/* colocación: cada mueble busca sitio pegado a una pared, sin tapar puertas ni ventanas ni pisar a otro */
export function colocador(pl,r){const usados=pl.H.map(()=>[]);const LADOS=['z0','x1','z1','x0'];
 const paso=(i,x0,z0,x1,z1,h)=>{for(const p of pl.Pu){if(p.i!==i&&p.j!==i)continue;const f=.85,m=p.an/2+.1;const[a,b,c,d]=p.eje==='x'?[p.c-m,p.fijo-f,p.c+m,p.fijo+f]:[p.fijo-f,p.c-m,p.fijo+f,p.c+m];if(x0<c&&x1>a&&z0<d&&z1>b)return true}
  if(h>.98)for(const v of pl.V)if(v.i===i&&x0<v.c+v.an/2+.05&&x1>v.c-v.an/2-.05&&(v.z?z1>v.z-.5:z0<.5))return true;
  return usados[i].some(u=>x0<u[2]&&x1>u[0]&&z0<u[3]&&z1>u[1])};
 return{usados,
  /* devuelve {x,z,g,lado}: centro del mueble y giro (el frente, +z del modelo, mira al cuarto) */
  pared(i,w,d,h,{lados,aire=.0,sep=.02,centro=true,lejos}={}){const R=pl.H[i],W=R.x1-R.x0,D=R.z1-R.z0,l=(lados||LADOS.map(k=>[k,k[0]==='z'?W:D]).sort((a,b)=>b[1]-a[1]).map(q=>q[0]));
   for(const k of l){const largo=k[0]==='z'?W:D,libre=largo-w-.06;if(libre<0||(k[0]==='z'?D:W)<d+.55)continue;const op=[];for(let s=0;s<=1.0001;s+=.05)op.push(s);op.sort((a,b)=>centro?Math.abs(a-.5)-Math.abs(b-.5):lejos?b-a:a-b);
    for(const s of op){const t=.03+libre*s+w/2,g={z0:0,x1:-Math.PI/2,z1:Math.PI,x0:Math.PI/2}[k],f=d/2+sep+.012;const x=k==='x0'?R.x0+f:k==='x1'?R.x1-f:R.x0+t,z=k==='z0'?R.z0+f:k==='z1'?R.z1-f:R.z0+t,ax=k[0]==='z'?w/2:d/2,az=k[0]==='z'?d/2:w/2,ex=k==='x0'?aire:0,ex1=k==='x1'?aire:0,ez=k==='z0'?aire:0,ez1=k==='z1'?aire:0;
     if(paso(i,x-ax-ex1,z-az-ez1,x+ax+ex,z+az+ez,h))continue;usados[i].push([x-ax,z-az,x+ax,z+az]);return{x,z,g,lado:k,w,d,h}}}return null},
  /* en mitad del cuarto, con hueco alrededor */
  centro(i,w,d,h,{x,z,m=.55,g=0,evita}={}){const R=pl.H[i],c=Math.abs(Math.sin(g))>.7,ax=(c?d:w)/2,az=(c?w:d)/2;const lista=x!==undefined?[[x,z]]:[];if(x===undefined)for(let a=0;a<=6;a++)for(let b=0;b<=6;b++)lista.push([R.x0+ax+m+(R.x1-R.x0-2*ax-2*m)*a/6,R.z0+az+m+(R.z1-R.z0-2*az-2*m)*b/6]);if(x===undefined&&(R.x1-R.x0<2*ax+2*m||R.z1-R.z0<2*az+2*m))return null;
   let mejor=null,nota=-1;for(const[q,s]of lista){if(paso(i,q-ax-(x===undefined?m*.7:0),s-az-(x===undefined?m*.7:0),q+ax+(x===undefined?m*.7:0),s+az+(x===undefined?m*.7:0),.5))continue;const n=evita?Math.hypot(q-evita[0],s-evita[1]):1/(1+Math.hypot(q-(R.x0+R.x1)/2,s-(R.z0+R.z1)/2));if(n>nota){nota=n;mejor={x:q,z:s,g,w,d,h}}}
   if(mejor)usados[i].push([mejor.x-ax,mejor.z-az,mejor.x+ax,mejor.z+az]);return mejor}}}
/* rejilla para andar y camino más corto (A*) */
export function andar(pl,cajas,desde){const c=.12,nx=Math.ceil(pl.W/c),nz=Math.ceil(pl.D/c),no=new Uint8Array(nx*nz),rad=.19;
 const pinta=(x0,z0,x1,z1,v)=>{for(let j=Math.max(0,Math.floor(z0/c));j<Math.min(nz,Math.ceil(z1/c));j++)for(let i=Math.max(0,Math.floor(x0/c));i<Math.min(nx,Math.ceil(x1/c));i++)no[j*nx+i]=v};no.fill(1);
 for(const h of pl.H)pinta(h.x0+rad+.02,h.z0+rad+.02,h.x1-rad-.02,h.z1-rad-.02,0);for(const p of pl.Pu){const m=p.an/2-rad+.02,f=rad+.16;if(p.i<0)continue;p.eje==='x'?pinta(p.c-m,p.fijo-f,p.c+m,p.fijo+f,0):pinta(p.fijo-f,p.c-m,p.fijo+f,p.c+m,0)}
 for(const[a,b,d,e]of cajas)pinta(a-rad,b-rad,d+rad,e+rad,1);
 /* los rincones cerrados por muebles no cuentan: solo vale lo que se alcanza desde la entrada */
 if(desde){const vis=new Uint8Array(nx*nz),pila=[];const I=Math.floor(desde[0]/c),J=Math.floor(desde[1]/c);for(let r=0;r<12&&!pila.length;r++)for(let j=J-r;j<=J+r&&!pila.length;j++)for(let i=I-r;i<=I+r;i++)if(i>=0&&j>=0&&i<nx&&j<nz&&!no[j*nx+i]){pila.push(j*nx+i);vis[j*nx+i]=1;break}while(pila.length){const q=pila.pop(),x=q%nx,z=q/nx|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const i=x+a,j=z+b,n=j*nx+i;if(i>=0&&j>=0&&i<nx&&j<nz&&!no[n]&&!vis[n]){vis[n]=1;pila.push(n)}}}for(let k=0;k<no.length;k++)if(!vis[k])no[k]=1}
 const libre=(x,z)=>{const i=Math.floor(x/c),j=Math.floor(z/c);return i>=0&&j>=0&&i<nx&&j<nz&&!no[j*nx+i]};
 const cerca=(x,z)=>{if(libre(x,z))return[x,z];let m=null,b=9;const I=Math.floor(x/c),J=Math.floor(z/c);for(let j=J-20;j<=J+20;j++)for(let i=I-20;i<=I+20;i++){if(i<0||j<0||i>=nx||j>=nz||no[j*nx+i])continue;const q=(i+.5)*c,s=(j+.5)*c,d=Math.hypot(q-x,s-z);if(d<b){b=d;m=[q,s]}}return m};
 const recto=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.06);for(let k=1;k<n;k++)if(!libre(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;return true};
 return{libre,cerca,camino(x0,z0,x1,z1){const A=cerca(x0,z0),B=cerca(x1,z1);if(!A||!B)return null;const s=Math.floor(A[1]/c)*nx+Math.floor(A[0]/c),e=Math.floor(B[1]/c)*nx+Math.floor(B[0]/c),g=new Float32Array(nx*nz).fill(1e9),de=new Int32Array(nx*nz).fill(-1),ab=[[0,s]];g[s]=0;const ex=e%nx,ez=e/nx|0;let ok=s===e;
  while(ab.length&&!ok){let k=0;for(let i=1;i<ab.length;i++)if(ab[i][0]<ab[k][0])k=i;const[,q]=ab[k];ab[k]=ab[ab.length-1];ab.pop();if(q===e){ok=true;break}const x=q%nx,z=q/nx|0;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const i=x+dx,j=z+dz;if(i<0||j<0||i>=nx||j>=nz||no[j*nx+i]||(dx&&dz&&(no[z*nx+i]||no[j*nx+x])))continue;const n=j*nx+i,G=g[q]+(dx&&dz?1.414:1);if(G<g[n]-1e-4){g[n]=G;de[n]=q;ab.push([G+Math.hypot(i-ex,j-ez),n])}}}
  if(!ok)return null;let l=[];for(let q=e;q>=0;q=de[q]){l.push([(q%nx+.5)*c,((q/nx|0)+.5)*c]);if(q===s)break}l.reverse();l[l.length-1]=B;const f=[];let a=[x0,z0],i=0;while(i<l.length){let k=l.length-1;while(k>i&&!recto(a,l[k]))k--;f.push(l[k]);a=l[k];i=k+1}return f}}}
