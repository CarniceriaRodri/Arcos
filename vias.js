/* Calles sin inclinación de lado: cada vía tiene un perfil suave a lo largo y es plana de borde a borde.
   El terreno se ajusta a ese perfil y la transición con la ladera se hace fuera de la calzada. */
const LLANAS=/^(primary|secondary|secondary_link|tertiary|tertiary_link|unclassified|residential|service|living_street|pedestrian|busway|construction|steps)$/;
const ANCHO={primary:8,secondary:7,secondary_link:5,tertiary:6,tertiary_link:4.5,unclassified:4.5,residential:4.5,service:3.2,living_street:4,pedestrian:4,busway:4,construction:4,steps:2};
export function nivelVias(vias,crudo,puente=null){
 const nodos=[],ids=new Map(),tramos=[];
 const nodo=(x,z)=>{const k=x.toFixed(1)+','+z.toFixed(1);let i=ids.get(k);if(i===undefined){i=nodos.length;ids.set(k,i);const y=puente&&puente(x,z);nodos.push({x,z,h:y??crudo(x,z),n:[],f:y!=null})}return i};
 for(const v of vias){if(!LLANAS.test(v.kind))continue;
  for(let s=0;s<v.points.length-1;s++){const[x0,z0]=v.points[s],[x1,z1]=v.points[s+1],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,z1-z0)/4));let a=nodo(x0,z0);
   for(let m=1;m<=n;m++){const b=m===n?nodo(x1,z1):nodo(x0+(x1-x0)*m/n,z0+(z1-z0)*m/n);if(a!==b){nodos[a].n.push(b);nodos[b].n.push(a);tramos.push([a,b,ANCHO[v.kind]/2])}a=b}}}
 /* suavizado a lo largo de la red: los cruces comparten altura */
 for(let k=0;k<12;k++){const h=nodos.map(p=>p.f||p.n.length<2?p.h:p.h*.4+.6*p.n.reduce((s,i)=>s+nodos[i].h,0)/p.n.length);nodos.forEach((p,i)=>p.h=h[i])}
 /* dos calzadas de la misma calle que van juntas comparten rasante: si no, quedaba un escalón entre ellas */{const G=new Map(),kk=(x,z)=>Math.floor(x/12)*10000+Math.floor(z/12),dir=nodos.map(p=>{const a=nodos[p.n[0]??0],b=nodos[p.n[1]??p.n[0]??0],q=p.n.length>1?[b.x-a.x,b.z-a.z]:[a.x-p.x,a.z-p.z],l=Math.hypot(...q)||1;return[q[0]/l,q[1]/l]});nodos.forEach((p,i)=>{const k=kk(p.x,p.z);(G.get(k)||G.set(k,[]).get(k)).push(i)});const par=nodos.map((p,i)=>{if(p.f)return null;const L=[],I=Math.floor(p.x/12),J=Math.floor(p.z/12);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const j of G.get((I+a)*10000+J+b)||[]){if(j===i)continue;const q=nodos[j],dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d>11.5||Math.abs(q.h-p.h)>2.6)continue;const c=Math.abs(dir[i][0]*dir[j][0]+dir[i][1]*dir[j][1]),s=Math.abs(dx*dir[i][0]+dz*dir[i][1]);if(c<.9||s>2.6||d<1.2)continue;L.push(j)}return L.length?L:null});if(par.some(Boolean))for(let k=0;k<14;k++){const h=nodos.map((p,i)=>{let v=p.h;if(p.f)return v;const L=par[i];if(L)v=v*.5+.5*L.reduce((s,j)=>s+nodos[j].h,0)/L.length;if(p.n.length>1&&L)v=v*.6+.4*p.n.reduce((s,j)=>s+nodos[j].h,0)/p.n.length;return v});nodos.forEach((p,i)=>p.h=h[i])}}
 /* distancia de un punto a un tramo; deja en "paso" por dónde va (sin crear listas: se llama millones de veces) */
 let paso=0;const medir=(s,x,z)=>{let t=((x-s[0])*s[2]+(z-s[1])*s[3])/(s[2]*s[2]+s[3]*s[3]||1);t=t<0?0:t>1?1:t;paso=t;const a=x-s[0]-s[2]*t,b=z-s[1]-s[3]*t;return Math.sqrt(a*a+b*b)};
 const C=8,celdas=new Map();
 for(const[i,j,m]of tramos){const a=nodos[i],b=nodos[j],r=Math.max(m+10,13),s=[a.x,a.z,b.x-a.x,b.z-a.z,a.h,b.h-a.h,m,/* sobre un puente la calle no levanta el terreno de abajo */a.f&&b.f];
  for(let p=Math.floor((Math.min(a.x,b.x)-r)/C);p<=Math.floor((Math.max(a.x,b.x)+r)/C);p++)for(let q=Math.floor((Math.min(a.z,b.z)-r)/C);q<=Math.floor((Math.max(a.z,b.z)+r)/C);q++){/* solo las celdas que de verdad quedan a esa distancia del tramo */if(medir(s,(p+.5)*C,(q+.5)*C)>r+C*.71)continue;const k=p*100000+q;(celdas.get(k)||celdas.set(k,[]).get(k)).push(s)}}
 const nada=[],lista=(x,z)=>celdas.get(Math.floor(x/C)*100000+Math.floor(z/C))||nada;
 const planas=new Map();let uk=NaN,ul=null;const planos=(x,z)=>{const k=Math.floor(x/C)*100000+Math.floor(z/C);if(k===uk)return ul;let L=planas.get(k);if(L===undefined){const l=celdas.get(k);L=null;if(l){const v=l.filter(s=>!s[7]);if(v.length){L=new Float64Array(v.length*8);v.forEach((s,i)=>L.set([s[0],s[1],s[2],s[3],1/(s[2]*s[2]+s[3]*s[3]||1),s[4],s[5],s[6]+9],i*8))}}planas.set(k,L)}uk=k;return ul=L};
 return{
  /* se pregunta millones de veces al construir el pueblo: los tramos de cada celda van seguidos en una lista de números y la raíz solo se saca si hace falta */
  altura(x,z){let suma=0,peso=0,fuerza=0;const L=planos(x,z);
   if(L)for(let i=0,n=L.length;i<n;i+=8){const ux=L[i+2],uz=L[i+3],px=x-L[i],pz=z-L[i+1];let t=(px*ux+pz*uz)*L[i+4];t=t<0?0:t>1?1:t;const a=px-ux*t,b=pz-uz*t,d2=a*a+b*b,m=L[i+7];if(d2>=m*m)continue;let f=(m-Math.sqrt(d2))/5.5;if(f>1)f=1;const w=f/(d2*d2+.05);suma+=(L[i+5]+L[i+6]*t)*w;peso+=w;if(f>fuerza)fuerza=f}
   const y=crudo(x,z);return peso?y+(suma/peso-y)*fuerza:y},
  /* distancia a la calle más cercana y su dirección */
  cerca(x,z){let d=1e9,ux=0,uz=1;for(const s of lista(x,z)){const e=medir(s,x,z);if(e<d){const L=Math.hypot(s[2],s[3])||1;d=e;ux=s[2]/L;uz=s[3]/L}}return{d,ux,uz}}}}
/* Terreno por sectores: junto a las calles las celdas se afinan (más aún en el casco). Cada sector tiene dos versiones, de cerca y de lejos,
   que comparten vértices; solo se dibujan los que caen en la vista y con el detalle que pide la distancia. Devuelve la lista de sectores. */
export function afinarTerreno(THREE,escena,malla,nivel,heightAt,borde,orilla=()=>99,LADO=210){
 const g=malla.geometry,{widthSegments:nx,heightSegments:nz}=g.parameters,P=g.attributes.position,U=g.attributes.uv,Q=g.attributes.normal,I=g.index.array,S=new Map();
 const sector=(x,z)=>{const k=Math.floor(x/LADO)+','+Math.floor(z/LADO);return S.get(k)||S.set(k,{pos:[],uv:[],nor:[],cerca:[],lejos:[]}).get(k)};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const n=(j*nx+i)*6,a=j*(nx+1)+i,v=[a,a+1,a+nx+1,a+nx+2];
  const x0=P.getX(v[0]),x1=P.getX(v[3]),z0=P.getZ(v[0]),z1=P.getZ(v[3]),mx=(x0+x1)/2,mz=(z0+z1)/2,s0=sector(mx,mz),base=s0.pos.length/3;
  let toca=false;for(const s of[0,.5,1])for(const t of[0,.5,1])if(!toca&&(nivel.cerca(x0+(x1-x0)*s,z0+(z1-z0)*t).d<13||orilla(x0+(x1-x0)*s,z0+(z1-z0)*t)<18))toca=true;
  if(!toca){for(const k of v){s0.pos.push(P.getX(k),P.getY(k),P.getZ(k));s0.uv.push(U.getX(k),U.getY(k));s0.nor.push(Q.getX(k),Q.getY(k),Q.getZ(k))}for(let k=0;k<6;k++){const o=base+v.indexOf(I[n+k]);s0.cerca.push(o);s0.lejos.push(o)}continue}
  const N=Math.hypot(mx-300,mz-500)<800?6:4,W=N+1,dx=(x1-x0)/N,dz=(z1-z0)/N,Y=[];
  for(let q=0;q<=N;q++)for(let p=0;p<=N;p++){const s=p/N,t=q/N,mezcla=f=>(f(v[0])*(1-s)+f(v[1])*s)*(1-t)+(f(v[2])*(1-s)+f(v[3])*s)*t;
   const x=mezcla(k=>P.getX(k)),z=mezcla(k=>P.getZ(k));const y=heightAt(x,z)+relleno(borde(x,z));Y.push(y);s0.pos.push(x,y,z);s0.uv.push(mezcla(k=>U.getX(k)),mezcla(k=>U.getY(k)))}
  for(let q=0;q<=N;q++)for(let p=0;p<=N;p++){const p0=Math.max(0,p-1),p1=Math.min(N,p+1),q0=Math.max(0,q-1),q1=Math.min(N,q+1),hx=(Y[q*W+p1]-Y[q*W+p0])/((p1-p0)*dx),hz=(Y[q1*W+p]-Y[q0*W+p])/((q1-q0)*dz),L=Math.hypot(hx,1,hz);s0.nor.push(-hx/L,1/L,-hz/L)}
  const teja=(l,e)=>{for(let q=0;q<N;q+=e)for(let p=0;p<N;p+=e){const o=base+q*W+p;l.push(o,o+W*e,o+e,o+W*e,o+W*e+e,o+e)}};teja(s0.cerca,1);teja(s0.lejos,N/2)}
 const lista=[];for(const s of S.values()){const at=[['position',s.pos,3],['normal',s.nor,3],['uv',s.uv,2]].map(([k,l,d])=>[k,new THREE.BufferAttribute(new Float32Array(l),d)]),hacer=ix=>{const h=new THREE.BufferGeometry();for(const[k,a]of at)h.setAttribute(k,a);h.setIndex(new THREE.BufferAttribute(s.pos.length/3>65535?new Uint32Array(ix):new Uint16Array(ix),1));h.computeBoundingSphere();const m=new THREE.Mesh(h,malla.material);m.receiveShadow=true;m.matrixAutoUpdate=false;m.userData.terreno=true;escena.add(m);return m};
  const cerca=hacer(s.cerca),lejos=hacer(s.lejos);cerca.visible=false;lista.push({cerca,lejos,e:cerca.geometry.boundingSphere})}
 /* la malla original solo servía de molde; se queda como dueña del material */
 malla.removeFromParent();return lista}
/* Distancia al borde de la calle o de su acera (negativa si se está encima). Sirve al terreno y a lo que se pisa, para que casen. */
export function bordeVias(vias,anchos){const C=10,g=new Map(),acera=/^(residential|tertiary|secondary|unclassified|living_street)/;
 for(const v of vias){if(/motorway|trunk/.test(v.kind))continue;const m=(anchos[v.kind]||[4])[0]/2+(acera.test(v.kind)?1.3:0),r=m+8;
  for(let s=0;s<v.points.length-1;s++){const[a,b]=v.points[s],[c,d]=v.points[s+1],q=[a,b,c-a,d-b,m];
   for(let i=Math.floor((Math.min(a,c)-r)/C);i<=Math.floor((Math.max(a,c)+r)/C);i++)for(let j=Math.floor((Math.min(b,d)-r)/C);j<=Math.floor((Math.max(b,d)+r)/C);j++){const k=i*100000+j;(g.get(k)||g.set(k,[]).get(k)).push(q)}}}
 return(x,z)=>{let e=9;const l=g.get(Math.floor(x/C)*100000+Math.floor(z/C));if(l)for(let i=0;i<l.length;i++){const s=l[i],a=s[0],b=s[1],u=s[2],w=s[3],m=s[4];let t=((x-a)*u+(z-b)*w)/(u*u+w*w||1);t=t<0?0:t>1?1:t;const p=x-a-u*t,q=z-b-w*t;e=Math.min(e,Math.sqrt(p*p+q*q)-m)}return e}}
/* El terreno llega casi a ras de la acera y baja poco a poco al alejarse: así nadie anda hundido al salirse de la calle. Debajo del firme se aparta un poco. */
export const relleno=e=>e<-.3?-.25:e<.9?-.25+.45*(e+.3)/1.2:e<1.8?.2:e<7?.2*(7-e)/5.2:0;
/* Cuánto sube el suelo que se pisa sobre el nivel del terreno: 42 cm en calles y aceras (así están dibujadas) y a ras de tierra fuera. */
export function alturaPiso(borde){return(x,z)=>{const e=borde(x,z);if(e<=.1)return .42;const tierra=relleno(e)+.03;if(e>=.7)return tierra;const t=(e-.1)/.6;return .42+(tierra-.42)*t*t*(3-2*t)}}
/* Isletas de las glorietas: un cerco de bordillo y césped algo alomado. Devuelve cuánto sube el suelo en cada punto (o nada fuera de ellas) */
export function glorietas(THREE,escena,vias,anchos,heightAt){const L=[];for(const v of vias){const P=v.points;if(!/^(primary|secondary|tertiary|residential|unclassified)$/.test(v.kind)||v.name||P.length<6||Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])>1)continue;let l=0;for(let i=1;i<P.length;i++)l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(l>95)continue;const n=P.length-1,x=P.slice(0,n).reduce((a,p)=>a+p[0],0)/n,z=P.slice(0,n).reduce((a,p)=>a+p[1],0)/n,r=Math.min(...P.map(p=>Math.hypot(p[0]-x,p[1]-z)))-(anchos[v.kind]||[4])[0]/2-.1;if(r>1.2)L.push({x,z,r})}
 const sube=(g,d)=>.5+Math.min(.45,g.r*.07)*(1-(d/g.r)**2);const cesped=new THREE.MeshLambertMaterial({color:0x4c5a33}),bord=new THREE.MeshLambertMaterial({color:0xc9c3b4});
 for(const g of L){const NA=36,NR=5,P=[],I=[];for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){const a=i/NA*Math.PI*2,d=(g.r-.22)*j/NR,x=g.x+Math.sin(a)*d,z=g.z+Math.cos(a)*d;P.push(x,heightAt(x,z)+sube(g,d)+.02,z)}for(let j=0;j<NR;j++)for(let i=0;i<NA;i++){const o=j*(NA+1)+i;I.push(o,o+NA+1,o+1,o+1,o+NA+1,o+NA+2)}const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(P,3));h.setIndex(I);h.computeVertexNormals();const m=new THREE.Mesh(h,cesped);m.userData.isleta=1;m.receiveShadow=true;escena.add(m);
  const Q=[],K=[];for(let i=0;i<=NA;i++){const a=i/NA*Math.PI*2,s=Math.sin(a),c=Math.cos(a);for(const[d,y]of[[g.r-.24,.56],[g.r,.56],[g.r,.3]]){const x=g.x+s*d,z=g.z+c*d;Q.push(x,heightAt(x,z)+y,z)}}for(let i=0;i<NA;i++)for(let k=0;k<2;k++){const o=i*3+k;K.push(o,o+1,o+3,o+3,o+1,o+4)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));q.setIndex(K);q.computeVertexNormals();const b=new THREE.Mesh(q,bord);bord.side=THREE.DoubleSide;b.userData.isleta=1;b.receiveShadow=true;escena.add(b)}
 return(x,z)=>{for(const g of L){const a=x-g.x,b=z-g.z;if(Math.abs(a)>g.r||Math.abs(b)>g.r)continue;const d=Math.hypot(a,b);if(d<g.r)return sube(g,d)}return null}}
