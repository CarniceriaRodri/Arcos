/* Calles sin inclinación de lado: cada vía tiene un perfil suave a lo largo y es plana de borde a borde.
   El terreno se ajusta a ese perfil y la transición con la ladera se hace fuera de la calzada. */
const LLANAS=/^(primary|secondary|secondary_link|tertiary|tertiary_link|unclassified|residential|service|living_street|pedestrian|busway|construction|steps)$/;
const ANCHO={primary:8,secondary:7,secondary_link:5,tertiary:6,tertiary_link:4.5,unclassified:4.5,residential:4.5,service:3.2,living_street:4,pedestrian:4,busway:4,construction:4,steps:2};
export function nivelVias(vias,crudo){
 const nodos=[],ids=new Map(),tramos=[];
 const nodo=(x,z)=>{const k=x.toFixed(1)+','+z.toFixed(1);let i=ids.get(k);if(i===undefined){i=nodos.length;ids.set(k,i);nodos.push({x,z,h:crudo(x,z),n:[]})}return i};
 for(const v of vias){if(!LLANAS.test(v.kind))continue;
  for(let s=0;s<v.points.length-1;s++){const[x0,z0]=v.points[s],[x1,z1]=v.points[s+1],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,z1-z0)/4));let a=nodo(x0,z0);
   for(let m=1;m<=n;m++){const b=m===n?nodo(x1,z1):nodo(x0+(x1-x0)*m/n,z0+(z1-z0)*m/n);if(a!==b){nodos[a].n.push(b);nodos[b].n.push(a);tramos.push([a,b,ANCHO[v.kind]/2])}a=b}}}
 /* suavizado a lo largo de la red: los cruces comparten altura */
 for(let k=0;k<12;k++){const h=nodos.map(p=>p.n.length<2?p.h:p.h*.4+.6*p.n.reduce((s,i)=>s+nodos[i].h,0)/p.n.length);nodos.forEach((p,i)=>p.h=h[i])}
 /* distancia de un punto a un tramo; deja en "paso" por dónde va (sin crear listas: se llama millones de veces) */
 let paso=0;const medir=(s,x,z)=>{let t=((x-s[0])*s[2]+(z-s[1])*s[3])/(s[2]*s[2]+s[3]*s[3]||1);t=t<0?0:t>1?1:t;paso=t;const a=x-s[0]-s[2]*t,b=z-s[1]-s[3]*t;return Math.sqrt(a*a+b*b)};
 const C=8,celdas=new Map();
 for(const[i,j,m]of tramos){const a=nodos[i],b=nodos[j],r=Math.max(m+10,13),s=[a.x,a.z,b.x-a.x,b.z-a.z,a.h,b.h-a.h,m];
  for(let p=Math.floor((Math.min(a.x,b.x)-r)/C);p<=Math.floor((Math.max(a.x,b.x)+r)/C);p++)for(let q=Math.floor((Math.min(a.z,b.z)-r)/C);q<=Math.floor((Math.max(a.z,b.z)+r)/C);q++){/* solo las celdas que de verdad quedan a esa distancia del tramo */if(medir(s,(p+.5)*C,(q+.5)*C)>r+C*.71)continue;const k=p*100000+q;(celdas.get(k)||celdas.set(k,[]).get(k)).push(s)}}
 const nada=[],lista=(x,z)=>celdas.get(Math.floor(x/C)*100000+Math.floor(z/C))||nada;
 return{
  altura(x,z){let suma=0,peso=0,fuerza=0;
   for(const s of lista(x,z)){const d=medir(s,x,z);let f=(s[6]+9-d)/5.5;if(f<=0)continue;if(f>1)f=1;const h=s[4]+s[5]*paso,w=f/(d*d*d*d+.05);suma+=h*w;peso+=w;if(f>fuerza)fuerza=f}
   const y=crudo(x,z);return peso?y+(suma/peso-y)*fuerza:y},
  /* distancia a la calle más cercana y su dirección */
  cerca(x,z){let d=1e9,ux=0,uz=1;for(const s of lista(x,z)){const e=medir(s,x,z);if(e<d){const L=Math.hypot(s[2],s[3])||1;d=e;ux=s[2]/L;uz=s[3]/L}}return{d,ux,uz}}}}
/* Sustituye las celdas del terreno junto a las calles por otras más finas (más aún en el casco antiguo) */
export function afinarTerreno(THREE,escena,malla,nivel,heightAt){
 const g=malla.geometry,{widthSegments:nx,heightSegments:nz}=g.parameters,P=g.attributes.position,U=g.attributes.uv,I=g.index.array;
 const quedan=[],pos=[],uv=[],idx=[];
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const n=(j*nx+i)*6,a=j*(nx+1)+i,v=[a,a+1,a+nx+1,a+nx+2];
  const x0=P.getX(v[0]),x1=P.getX(v[3]),z0=P.getZ(v[0]),z1=P.getZ(v[3]),mx=(x0+x1)/2,mz=(z0+z1)/2;
  let toca=false;for(const s of[0,.5,1])for(const t of[0,.5,1])if(!toca&&nivel.cerca(x0+(x1-x0)*s,z0+(z1-z0)*t).d<13)toca=true;
  if(!toca){for(let k=0;k<6;k++)quedan.push(I[n+k]);continue}
  const N=Math.hypot(mx-300,mz-500)<800?6:4,base=pos.length/3;
  for(let q=0;q<=N;q++)for(let p=0;p<=N;p++){const s=p/N,t=q/N,mezcla=f=>(f(v[0])*(1-s)+f(v[1])*s)*(1-t)+(f(v[2])*(1-s)+f(v[3])*s)*t;
   const x=mezcla(k=>P.getX(k)),z=mezcla(k=>P.getZ(k));/* junto a las calles el terreno queda algo por debajo de la calzada, para que no se trague los pies */const d=nivel.cerca(x,z).d;pos.push(x,heightAt(x,z)-.35*Math.max(0,Math.min(1,(8-d)/3)),z);uv.push(mezcla(k=>U.getX(k)),mezcla(k=>U.getY(k)))}
  for(let q=0;q<N;q++)for(let p=0;p<N;p++){const o=base+q*(N+1)+p;idx.push(o,o+N+1,o+1,o+N+1,o+N+2,o+1)}}
 if(!idx.length)return;
 g.setIndex(quedan);
 const fino=new THREE.BufferGeometry();fino.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));fino.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));fino.setIndex(idx);fino.computeVertexNormals();
 const m=new THREE.Mesh(fino,malla.material);m.receiveShadow=true;escena.add(m)}
/* Cuánto sube el suelo que se pisa sobre el nivel del terreno: 42 cm en calles y aceras (así están dibujadas) y a ras de tierra fuera.
   Sin esto, al salir de la calle se andaba por el aire. */
export function alturaPiso(vias,anchos,nivel){const C=10,g=new Map(),acera=/^(residential|tertiary|secondary|unclassified|living_street)/;
 for(const v of vias){if(/motorway|trunk/.test(v.kind))continue;const m=(anchos[v.kind]||[4])[0]/2+(acera.test(v.kind)?1.3:0),r=m+1;
  for(let s=0;s<v.points.length-1;s++){const[a,b]=v.points[s],[c,d]=v.points[s+1],q=[a,b,c-a,d-b,m];
   for(let i=Math.floor((Math.min(a,c)-r)/C);i<=Math.floor((Math.max(a,c)+r)/C);i++)for(let j=Math.floor((Math.min(b,d)-r)/C);j<=Math.floor((Math.max(b,d)+r)/C);j++){const k=i*100000+j;(g.get(k)||g.set(k,[]).get(k)).push(q)}}}
 return(x,z)=>{let e=9;for(const[a,b,u,w,m]of g.get(Math.floor(x/C)*100000+Math.floor(z/C))||[]){let t=((x-a)*u+(z-b)*w)/(u*u+w*w||1);t=t<0?0:t>1?1:t;e=Math.min(e,Math.hypot(x-a-u*t,z-b-w*t)-m)}
  if(e<=.1)return .42;const tierra=.03-.35*Math.max(0,Math.min(1,(8-nivel.cerca(x,z).d)/3));if(e>=.7)return tierra;const t=(e-.1)/.6;return .42+(tierra-.42)*t*t*(3-2*t)}}
