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
 /* coches: detalle completo solo de cerca; de lejos, una caja de dos piezas. Se recalcula qué se dibuja según dónde se mira. */
 const MODELOS=TIPOS.map(t=>modelo(THREE,mergeGeometries,t).map(([geo,c,brillo])=>[geo,c,new THREE.MeshPhongMaterial({color:c||0xffffff,shininess:brillo||4,specular:brillo?0x555555:0x0a0a0a})]));
 const cajaG=(a,h,l,y,z)=>{const g=new THREE.BoxGeometry(a,h,l);g.translate(0,y,z);return g};
 const BAJO=[[cajaG(1.75,.62,4.1,.62,0),null,new THREE.MeshLambertMaterial({color:0xffffff})],[cajaG(1.55,.5,2.1,1.17,-.25),'#1d252d',new THREE.MeshLambertMaterial({color:0x1d252d})]];
 const o=new THREE.Object3D(),col=new THREE.Color();
 const crear=(piezas,n)=>({n:0,max:n,piezas,mallas:piezas.map(([geo,,mat])=>{const m=new THREE.InstancedMesh(geo,mat,n);m.count=0;m.visible=false;m.frustumCulled=false;escena.add(m);return m})});
 const vaciar=l=>l.n=0;
 const poner=(l,c)=>{if(l.n>=l.max)return;const i=l.n++,y0=(c.y??heightAt(c.x,c.z))+.42,ya=heightAt(c.x+c.ux*1.5,c.z+c.uz*1.5),yb=heightAt(c.x-c.ux*1.5,c.z-c.uz*1.5),cab=Math.atan2(ya-yb,3);
  o.position.set(c.x,y0,c.z);o.rotation.set(-cab,Math.atan2(c.ux,c.uz),0,'YXZ');o.updateMatrix();l.mallas.forEach((m,k)=>{m.setMatrixAt(i,o.matrix);if(!l.piezas[k][1])m.setColorAt(i,col.set(c.c))})};
 const cerrar=l=>l.mallas.forEach(e=>{e.count=l.n;e.visible=l.n>0;e.instanceMatrix.needsUpdate=true;if(e.instanceColor)e.instanceColor.needsUpdate=true});
 const tipoDe=i=>[0,1,0,2,1,0,3,2][i%8];
 lista.forEach((c,i)=>c.t=tipoDe(i));
 const malla=new Map();for(const c of lista){const k=Math.floor(c.x/20)+','+Math.floor(c.z/20);(malla.get(k)||malla.set(k,[]).get(k)).push(c)}
 const quietos={cerca:TIPOS.map((_,t)=>crear(MODELOS[t],40)),lejos:crear(BAJO,900)};
 /* en marcha: coches subiendo y bajando, cada uno por su lado */
 const ruta=pts=>{const tr=[];let T=0;for(let s=0;s<pts.length-1;s++){const[a,b]=pts[s],[c,d]=pts[s+1],L=Math.hypot(c-a,d-b);if(L<.5)continue;tr.push({a,b,ux:(c-a)/L,uz:(d-b)/L,ini:T,L});T+=L}return{tr,T}};
 const lado=k=>Math.min(1.5,Math.max(1.1,(VIAS[k]||[4])[0]/2-1.2));
 const rutas=vias.filter(v=>/^(secondary|tertiary|residential|unclassified|living_street)$/.test(v.kind)).map(v=>({...ruta(v.points),lado:lado(v.kind),n:v.kind[0]==='s'||v.kind[0]==='t'?1:0})).filter(r=>r.T>60).sort((a,b)=>b.n-a.n||b.T-a.T).slice(0,90);
 const moviles=[];rutas.forEach((r,i)=>{for(const sentido of[1,-1])moviles.push({r,s:azar(i,7+sentido)*r.T,v:4+azar(i,3+sentido)*4,sentido,c:COLORES[moviles.length%COLORES.length]})});
 /* cuatro coches más en la calle por la que se pasea */
 const locales=[0,1,2,3].map(i=>({r:null,s:0,v:3.5+i*.5,sentido:i%2?1:-1,c:COLORES[(i*3+2)%COLORES.length]}));
 const todos=[...moviles,...locales];todos.forEach((m,i)=>{m.t=tipoDe(i);m.vel=0;m.parado=0});
 const andando={cerca:TIPOS.map((_,t)=>crear(MODELOS[t],30)),lejos:crear(BAJO,todos.length)};
 const situar=m=>{const t=m.r.tr.find(t=>m.s<t.ini+t.L)||m.r.tr[m.r.tr.length-1],d=m.s-t.ini,ux=t.ux*m.sentido,uz=t.uz*m.sentido,o=m.r.lado;/* que no se metan en las casas: si el carril toca una, van por el centro; si aun así, no se dibujan */
  const en=k=>({x:t.a+t.ux*d-uz*k,z:t.b+t.uz*d+ux*k}),mal=p=>dentro(p.x,p.z)||dentro(p.x-uz*.8,p.z+ux*.8)||dentro(p.x+uz*.8,p.z-ux*.8);
  let p=en(o);if(mal(p))p=en(0);m.pos={x:p.x,z:p.z,ux,uz,c:m.c,y:dentro(p.x,p.z)?-500:undefined}};
 /* ¿el punto cae dentro de un coche (con un margen r)? Devuelve ese coche. */
 const pisa=(c,x,z,r)=>{const dx=x-c.x,dz=z-c.z;return Math.abs(dx*c.ux+dz*c.uz)<2.1+r&&Math.abs(dx*c.uz-dz*c.ux)<.9+r};
 const ocupa=(x,z,r,salvo)=>{const i=Math.floor(x/20),j=Math.floor(z/20);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const c of malla.get(a+','+b)||[])if(!c.quitado&&pisa(c,x,z,r))return true;
  return todos.some(m=>m!==salvo&&m.pos&&!m.quitado&&m.pos.y!==-500&&pisa(m.pos,x,z,r))};
 let foco=null,paseo=false,hecho=null;
 const repartirQuietos=()=>{hecho={x:foco.x,z:foco.z,paseo};quietos.cerca.forEach(vaciar);vaciar(quietos.lejos);
  for(const c of lista){if(c.quitado)continue;const d=Math.hypot(c.x-foco.x,paseo?0:foco.y*1.2,c.z-foco.z);if(paseo&&d<60&&quietos.cerca[c.t].n<40)poner(quietos.cerca[c.t],c);else if(d<(paseo?300:800))poner(quietos.lejos,c)}
  quietos.cerca.forEach(cerrar);cerrar(quietos.lejos)};
 const actualizar=(dt,yo,otros)=>{if(!foco)return;
  if(!hecho||hecho.paseo!==paseo||Math.hypot(foco.x-hecho.x,foco.z-hecho.z)>(paseo?8:80))repartirQuietos();
  andando.cerca.forEach(vaciar);vaciar(andando.lejos);
  for(const m of todos){if(!m.r||m.quitado)continue;if(!m.pos)situar(m);
   const d=Math.hypot(m.pos.x-foco.x,paseo?0:foco.y*1.2,m.pos.z-foco.z);if(d>(paseo?300:800))continue;
   /* frena si delante hay el muñeco, alguien andando u otro coche */
   const{x,z,ux,uz}=m.pos;let libre=true;
   if(yo){const dx=yo.x-x,dz=yo.z-z,f=dx*ux+dz*uz;if(!yo.aire&&f>0&&f<(yo.grande?8:6)&&Math.abs(dx*uz-dz*ux)<1.5)libre=false}
   if(libre&&d<120)for(const k of[3,4.5]){const px=x+ux*k,pz=z+uz*k;if(ocupa(px,pz,.1,m)||(otros&&otros(px,pz,.5))){libre=false;break}}
   const meta=libre?m.v:0;m.vel+=Math.max(-14*dt,Math.min(2.5*dt,meta-m.vel));
   /* si lleva un rato sin poder pasar, da la vuelta */
   m.parado=libre?0:m.parado+dt;if(m.parado>4){m.sentido*=-1;m.parado=0;situar(m)}
   if(m.vel>0){m.s+=m.vel*m.sentido*dt;/* al final de la calle gira y vuelve, sin saltar de un extremo a otro */
    if(m.s>m.r.T){m.s=2*m.r.T-m.s;m.sentido=-1}else if(m.s<0){m.s=-m.s;m.sentido=1}situar(m)}
   if(m.pos.y!==-500)poner(paseo&&d<70?andando.cerca[m.t]:andando.lejos,m.pos)}
  andando.cerca.forEach(cerrar);cerrar(andando.lejos)};
 actualizar.ocupa=ocupa;
 actualizar.ver=(p,andar)=>{foco={x:p.x,y:andar?0:p.y,z:p.z};paseo=!!andar};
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
 /* ¿se chocaría al avanzar? "largo" y "medio" son el tamaño de quien se mueve; si ya está encima, se le deja salir */
 actualizar.choca=(x,z,ux,uz,largo=.45,medio=.2)=>ocupa(x+ux*largo,z+uz*largo,medio)&&!ocupa(x,z,medio);
 /* coche (aparcado o en marcha) junto al punto, para subirse a él */
 actualizar.cercano=(x,z,r)=>{let d=r,q=null;for(const c of lista){if(c.quitado)continue;const e=Math.hypot(c.x-x,c.z-z);if(e<d){d=e;q={c,pos:c,t:c.t}}}
  for(const m of todos){if(!m.pos||m.quitado||m.pos.y===-500)continue;const e=Math.hypot(m.pos.x-x,m.pos.z-z);if(e<d){d=e;q={m,pos:m.pos,t:m.t}}}
  return q&&{d,tipo:TIPOS[q.t],color:q.pos.c,x:q.pos.x,z:q.pos.z,yaw:Math.atan2(q.pos.ux,q.pos.uz),tomar(){if(q.m)q.m.quitado=true;else{q.c.quitado=true;hecho=null}}}};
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
