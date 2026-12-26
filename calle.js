/* Vida en las calles: estilos de vía, coches (aparcados y en marcha) y rótulos de comercios y calles.
   Las vías y comercios son de OpenStreetMap; los coches son decorativos. */
import {modelo,TIPOS} from './coche.js';
export const VIAS={secondary:[7,'#55585d',true],secondary_link:[5,'#55585d'],tertiary:[6,'#64676b',true],tertiary_link:[4.5,'#64676b'],primary:[8,'#4c4f54',true],
 unclassified:[4.5,'#85878a'],residential:[4.5,'#8e8f91'],service:[3.2,'#9d9c99'],living_street:[4,'#cfc3a6'],pedestrian:[4,'#ded3ba'],footway:[1.8,'#d6ccb6'],
 steps:[2,'#b9ab8e'],track:[3,'#b08a5c'],path:[1.4,'#a98557'],busway:[4,'#77797d'],construction:[4,'#c4a56a']};
const azar=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
const COLORES=['#e9e9e6','#e9e9e6','#b9bcc0','#8b9096','#2e3135','#a8302b','#274c7a','#5d6b58'];

export function coches(THREE,mergeGeometries,escena,vias,edificios,heightAt){
 const celda=new Map();
 for(const b of edificios){const P=b.points;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  for(let i=Math.floor(x0/40);i<=Math.floor(x1/40);i++)for(let j=Math.floor(z0/40);j<=Math.floor(z1/40);j++){const k=i+','+j;(celda.get(k)||celda.set(k,[]).get(k)).push(P)}}
 const dentro=(x,z)=>(celda.get(Math.floor(x/40)+','+Math.floor(z/40))||[]).some(P=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r}return r});
 const APARCA={residential:.3,tertiary:.2,service:.25,secondary:.1,unclassified:.2};
 const lista=[];
 vias.forEach((v,n)=>{const p=APARCA[v.kind];if(!p||v.name==='Calle Cuesta de Belén')return;const ancho=VIAS[v.kind][0];let resto=6;
  for(let s=0;s<v.points.length-1;s++){const[x0,z0]=v.points[s],[x1,z1]=v.points[s+1],L=Math.hypot(x1-x0,z1-z0);if(L<.5)continue;const ux=(x1-x0)/L,uz=(z1-z0)/L;
   for(;resto<L-3;resto+=7){const r=azar(n,s*100+resto);if(r>p||resto<3)continue;const lado=azar(resto,n)<.5?1:-1,o=ancho/2-.85,x=x0+ux*resto-uz*o*lado,z=z0+uz*resto+ux*o*lado;
    if([1,-1].some(k=>dentro(x0+ux*resto-uz*(ancho/2+1.3)*k,z0+uz*resto+ux*(ancho/2+1.3)*k)))continue;
    if([[0,0],[2,.9],[2,-.9],[-2,.9],[-2,-.9]].some(([a,b])=>dentro(x+ux*a-uz*b,z+uz*a+ux*b)))continue;
    lista.push({x,z,ux:ux*lado,uz:uz*lado,c:COLORES[Math.floor(azar(x,z)*COLORES.length)]})}
   resto-=L}});
 if(lista.length>900){const paso=lista.length/900;const f=[];for(let i=0;i<900;i++)f.push(lista[Math.floor(i*paso)]);lista.length=0;lista.push(...f)}
 /* coches: cuatro modelos, instanciados por sectores de 400 m */
 const MODELOS=TIPOS.map(t=>modelo(THREE,mergeGeometries,t).map(([geo,c,brillo])=>[geo,c,new THREE.MeshPhongMaterial({color:c||0xffffff,shininess:brillo||4,specular:brillo?0x555555:0x0a0a0a})]));
 const o=new THREE.Object3D(),col=new THREE.Color();
 const crear=(t,n)=>MODELOS[t].map(([geo,,mat])=>{const m=new THREE.InstancedMesh(geo,mat,n);m.userData.tipo=t;escena.add(m);return m});
 const poner=(mallas,i,c)=>{const y0=(c.y??heightAt(c.x,c.z))+.55,ya=heightAt(c.x+c.ux*1.5,c.z+c.uz*1.5),yb=heightAt(c.x-c.ux*1.5,c.z-c.uz*1.5),cab=Math.atan2(ya-yb,3);
  o.position.set(c.x,y0,c.z);o.rotation.set(-cab,Math.atan2(c.ux,c.uz),0,'YXZ');o.updateMatrix();mallas.forEach((m,k)=>{m.setMatrixAt(i,o.matrix);if(!MODELOS[m.userData.tipo][k][1])m.setColorAt(i,col.set(c.c))})};
 const tipoDe=i=>[0,1,0,2,1,0,3,2][i%8];
 const sectores=new Map();lista.forEach((c,i)=>{const t=tipoDe(i),k=Math.floor(c.x/400)+','+Math.floor(c.z/400)+','+t;(sectores.get(k)||sectores.set(k,{t,l:[]}).get(k)).l.push(c)});
 const aparcados=[];for(const{t,l}of sectores.values()){const m=crear(t,l.length);l.forEach((c,i)=>{poner(m,i,c);c.mallas=m;c.i=i;c.t=t});m.forEach(e=>e.computeBoundingSphere());aparcados.push({x:l[0].x,z:l[0].z,m})}
 /* en marcha: coches subiendo y bajando, cada uno por su lado; se paran si tienen delante al muñeco */
 const ruta=pts=>{const tr=[];let T=0;for(let s=0;s<pts.length-1;s++){const[a,b]=pts[s],[c,d]=pts[s+1],L=Math.hypot(c-a,d-b);if(L<.5)continue;tr.push({a,b,ux:(c-a)/L,uz:(d-b)/L,ini:T,L});T+=L}return{tr,T}};
 const lado=k=>Math.min(1.5,Math.max(1.1,(VIAS[k]||[4])[0]/2-1.2));
 const rutas=vias.filter(v=>/^(secondary|tertiary|residential|unclassified|living_street)$/.test(v.kind)).map(v=>({...ruta(v.points),lado:lado(v.kind),n:v.kind[0]==='s'||v.kind[0]==='t'?1:0})).filter(r=>r.T>60).sort((a,b)=>b.n-a.n||b.T-a.T).slice(0,90);
 const moviles=[];rutas.forEach((r,i)=>{for(const sentido of[1,-1])moviles.push({r,s:azar(i,7+sentido)*r.T,v:4+azar(i,3+sentido)*4,sentido,c:COLORES[moviles.length%COLORES.length]})});
 /* cuatro coches más en la calle por la que se pasea */
 const locales=[0,1,2,3].map(i=>({r:null,s:0,v:3.5+i*.5,sentido:i%2?1:-1,c:COLORES[(i*3+2)%COLORES.length]}));
 const todos=[...moviles,...locales];
 const flota=TIPOS.map((_,t)=>{const l=todos.filter((m,i)=>{const es=tipoDe(i)===t;if(es)m.hueco=[t,0];return es});l.forEach((m,i)=>m.hueco[1]=i);const mallas=crear(t,Math.max(1,l.length));mallas.forEach(e=>e.frustumCulled=false);return mallas});
 const situar=m=>{const t=m.r.tr.find(t=>m.s<t.ini+t.L)||m.r.tr[m.r.tr.length-1],d=m.s-t.ini,ux=t.ux*m.sentido,uz=t.uz*m.sentido,o=m.r.lado;/* que no se metan en las casas: si el carril toca una, van por el centro; si aun así, no se dibujan */
  const en=k=>({x:t.a+t.ux*d-uz*k,z:t.b+t.uz*d+ux*k}),mal=p=>dentro(p.x,p.z)||dentro(p.x-uz*.8,p.z+ux*.8)||dentro(p.x+uz*.8,p.z-ux*.8);
  let p=en(o);if(mal(p))p=en(0);m.pos={x:p.x,z:p.z,ux,uz,c:m.c,y:dentro(p.x,p.z)?-500:undefined}};
 const oculto={x:0,z:0,ux:0,uz:1,c:'#000000',y:-500};
 const actualizar=(dt,yo)=>{todos.forEach(m=>{const[t,i]=m.hueco,mm=flota[t];if(!m.r||m.quitado){poner(mm,i,oculto);return}
   let avanza=true;if(yo&&m.pos){const dx=yo.x-m.pos.x,dz=yo.z-m.pos.z,f=dx*m.pos.ux+dz*m.pos.uz;if(!yo.aire&&f>0&&f<(yo.grande?8:5)&&Math.abs(dx*m.pos.uz-dz*m.pos.ux)<1.5)avanza=false}
   if(avanza||!m.pos){m.s=(m.s+m.v*m.sentido*dt+m.r.T)%m.r.T;situar(m)}poner(mm,i,m.pos)});
  flota.forEach(mm=>mm.forEach(e=>{e.instanceMatrix.needsUpdate=true;if(e.instanceColor)e.instanceColor.needsUpdate=true}))};
 /* une los trozos de una misma calle y reparte los cuatro coches lejos del muñeco */
 let actual=null;
 actualizar.calle=(nombre,x,z,kind)=>{if(nombre===actual)return;actual=nombre;const trozos=vias.filter(v=>v.name===nombre&&nombre).map(v=>v.points.slice());
  if(!trozos.length){locales.forEach(m=>{m.r=null;m.pos=null});return}
  const cerca=p=>Math.min(...p.map(q=>Math.hypot(q[0]-x,q[1]-z)));trozos.sort((a,b)=>cerca(a)-cerca(b));
  const linea=trozos.shift(),igual=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1;
  for(let hay=true;hay;){hay=false;for(let k=0;k<trozos.length;k++){const t=trozos[k],A=linea[0],Z=linea[linea.length-1],a=t[0],b=t[t.length-1];
     if(igual(Z,a))linea.push(...t.slice(1));else if(igual(Z,b))linea.push(...t.reverse().slice(1));else if(igual(A,b))linea.unshift(...t.slice(0,-1));else if(igual(A,a))linea.unshift(...t.reverse().slice(0,-1));else continue;trozos.splice(k,1);hay=true;break}}
  const via=vias.find(v=>v.name===nombre),r={...ruta(linea),lado:lado(via.kind)};if(r.T<15){locales.forEach(m=>{m.r=null;m.pos=null});return}
  let s0=0,mejor=1e9;for(const t of r.tr){const d=Math.hypot(t.a-x,t.b-z);if(d<mejor){mejor=d;s0=t.ini}}
  locales.forEach((m,i)=>{m.r=r;m.pos=null;m.s=(s0+[22,-18,48,-44][i]+r.T*4)%r.T;situar(m)})};
 /* ¿hay un coche justo delante? (aparcado o en marcha) */
 actualizar.choca=(x,z,ux,uz)=>{const mira=c=>{const dx=c.x-x,dz=c.z-z,f=dx*ux+dz*uz;return f>0&&f<3.4&&Math.abs(dx*uz-dz*ux)<1.25};return lista.some(c=>!c.quitado&&mira(c))||todos.some(m=>m.pos&&!m.quitado&&mira(m.pos))};
 /* coche (aparcado o en marcha) junto al punto, para subirse a él */
 actualizar.cercano=(x,z,r)=>{let d=r,q=null;for(const c of lista){if(c.quitado)continue;const e=Math.hypot(c.x-x,c.z-z);if(e<d){d=e;q={c,pos:c,t:c.t}}}
  for(const m of todos){if(!m.pos||m.quitado||m.pos.y===-500)continue;const e=Math.hypot(m.pos.x-x,m.pos.z-z);if(e<d){d=e;q={m,pos:m.pos,t:m.hueco[0]}}}
  return q&&{d,tipo:TIPOS[q.t],color:q.pos.c,x:q.pos.x,z:q.pos.z,yaw:Math.atan2(q.pos.ux,q.pos.uz),tomar(){if(q.m)q.m.quitado=true;else{q.c.quitado=true;const nada=new THREE.Matrix4().makeScale(0,0,0);q.c.mallas.forEach(e=>{e.setMatrixAt(q.c.i,nada);e.instanceMatrix.needsUpdate=true})}}}};
 /* los aparcados lejanos no se dibujan, para no cargar el móvil */
 actualizar.ver=p=>{for(const a of aparcados){const v=Math.hypot(a.x-p.x,p.y*1.2,a.z-p.z)<900;for(const e of a.m)e.visible=v}};
 return actualizar}

const ICONOS={restaurant:'🍴',bar:'🍺',cafe:'☕',fast_food:'🍔',pharmacy:'💊',bank:'🏦',atm:'🏧',fuel:'⛽',supermarket:'🛒',convenience:'🛒',butcher:'🥩',bakery:'🥖',hotel:'🛏',guest_house:'🛏',hostel:'🛏',museum:'🏛',viewpoint:'👀',information:'ℹ',townhall:'🏛',police:'👮',school:'🏫',clinic:'🏥',hospital:'🏥',hairdresser:'✂',clothes:'👕',post_office:'✉'};
export function rotulos(THREE,escena,pois,heightAt){
 const lista=(pois||[]).map(p=>({x:p.x,z:p.z,t:(ICONOS[p.kind]||'🛍')+' '+p.name,alto:6}));
 const crear=r=>{const c=document.createElement('canvas'),g=c.getContext('2d'),f='600 34px system-ui,sans-serif';g.font=f;const t=r.t.length>30?r.t.slice(0,29)+'…':r.t;
  c.width=Math.ceil(g.measureText(t).width)+28;c.height=52;g.fillStyle='#fffdf5ee';g.fillRect(0,0,c.width,c.height);g.font=f;g.fillStyle='#2a2118';g.textBaseline='middle';g.fillText(t,14,28);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true}));s.userData.ratio=c.width/c.height;s.position.set(r.x,heightAt(r.x,r.z)+r.alto,r.z);s.renderOrder=5;escena.add(s);return s};
 let espera=0;const puestos=new Set(),p=new THREE.Vector3();
 return(dt,camara,foco)=>{espera-=dt;if(espera>0)return;espera=.4;
  const lejos=camara.position.distanceTo(foco)>500,cerca=[];
  if(!lejos)for(const r of lista){const d=Math.hypot(r.x-foco.x,r.z-foco.z);if(d<170)cerca.push([d,r])}
  cerca.sort((a,b)=>a[0]-b[0]);const elegidos=new Set(cerca.slice(0,35).map(e=>e[1]));
  for(const r of puestos)if(!elegidos.has(r)){r.s.visible=false;puestos.delete(r)}
  for(const r of elegidos){r.s||(r.s=crear(r));r.s.visible=true;puestos.add(r);p.copy(r.s.position);const h=Math.min(5,Math.max(.45,camara.position.distanceTo(p)*.022));r.s.scale.set(h*r.s.userData.ratio,h,1)}}}

/* quita los árboles que caen en la calzada (el LiDAR también ve coches, cables o toldos) */
export function fueraDeCalzada(arboles,vias){
 const celda=new Map();
 for(const v of vias){if(/footway|path|track|steps/.test(v.kind))continue;const r=(VIAS[v.kind]||[4])[0]/2+.8;
  for(let s=0;s<v.points.length-1;s++){const a=v.points[s],b=v.points[s+1],sg=[a,b,r];
   for(let i=Math.floor((Math.min(a[0],b[0])-r)/40);i<=Math.floor((Math.max(a[0],b[0])+r)/40);i++)for(let j=Math.floor((Math.min(a[1],b[1])-r)/40);j<=Math.floor((Math.max(a[1],b[1])+r)/40);j++){const k=i+','+j;(celda.get(k)||celda.set(k,[]).get(k)).push(sg)}}}
 return arboles.filter(([x,z])=>!(celda.get(Math.floor(x/40)+','+Math.floor(z/40))||[]).some(([a,b,r])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<r}))}
