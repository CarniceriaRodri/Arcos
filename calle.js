/* Vida en las calles: estilos de vía, coches (aparcados y en marcha) y rótulos de comercios y calles.
   Las vías y comercios son de OpenStreetMap; los coches son decorativos. */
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
 vias.forEach((v,n)=>{const p=APARCA[v.kind];if(!p)return;const ancho=VIAS[v.kind][0];let resto=6;
  for(let s=0;s<v.points.length-1;s++){const[x0,z0]=v.points[s],[x1,z1]=v.points[s+1],L=Math.hypot(x1-x0,z1-z0);if(L<.5)continue;const ux=(x1-x0)/L,uz=(z1-z0)/L;
   for(;resto<L-3;resto+=7){const r=azar(n,s*100+resto);if(r>p||resto<3)continue;const lado=azar(resto,n)<.5?1:-1,o=ancho/2-.85,x=x0+ux*resto-uz*o*lado,z=z0+uz*resto+ux*o*lado;
    if([1,-1].some(k=>dentro(x0+ux*resto-uz*(ancho/2+1.3)*k,z0+uz*resto+ux*(ancho/2+1.3)*k)))continue;
    if([[0,0],[2,.9],[2,-.9],[-2,.9],[-2,-.9]].some(([a,b])=>dentro(x+ux*a-uz*b,z+uz*a+ux*b)))continue;
    lista.push({x,z,ux:ux*lado,uz:uz*lado,c:COLORES[Math.floor(azar(x,z)*COLORES.length)]})}
   resto-=L}});
 if(lista.length>1800){const paso=lista.length/1800;const f=[];for(let i=0;i<1800;i++)f.push(lista[Math.floor(i*paso)]);lista.length=0;lista.push(...f)}
 /* coche: carrocería con perfil, cristales, techo, retrovisores, ruedas con llanta y luces (mira hacia +z) */
 const perfil=(pts,ancho)=>{const f=new THREE.Shape();pts.forEach(([z,y],i)=>i?f.lineTo(z,y):f.moveTo(z,y));
  const g=new THREE.ExtrudeGeometry(f,{depth:ancho-.12,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:1});g.rotateY(-Math.PI/2);g.translate((ancho-.12)/2,0,0);return g};
 const bloque=(an,al,la,x,y,z)=>{const g=new THREE.BoxGeometry(an,al,la).toNonIndexed();g.translate(x,y,z);return g};
 const rueda=(r,an,x,z)=>{const g=new THREE.CylinderGeometry(r,r,an,10).toNonIndexed();g.rotateZ(Math.PI/2);g.translate(x,.32,z);return g};
 const ruedas=[[-.8,1.3],[.8,1.3],[-.8,-1.3],[.8,-1.3]];
 const PIEZAS=[
  [mergeGeometries([perfil([[-2,.34],[2,.34],[2.08,.62],[1.95,.8],[.95,.95],[-1.55,1],[-2.05,.92],[-2.08,.55]],1.76),perfil([[-1.3,1.44],[.2,1.45],[.3,1.5],[-1.2,1.52]],1.46),bloque(.18,.12,.22,-.96,1.02,.85),bloque(.18,.12,.22,.96,1.02,.85),bloque(1.6,.5,.09,0,1.2,-.5)].map(g=>g.index?g.toNonIndexed():g)),null],
  [perfil([[-1.6,.96],[.98,.92],[.25,1.46],[-1.28,1.46]],1.56),'#1f2f3a'],
  [mergeGeometries([...ruedas.map(([x,z])=>rueda(.32,.24,x,z)),bloque(1.5,.18,3.6,0,.36,0)]),'#151617'],
  [mergeGeometries(ruedas.map(([x,z])=>rueda(.18,.26,x*1.015,z))),'#c3c7ca'],
  [mergeGeometries([bloque(.36,.13,.06,-.55,.7,2.11),bloque(.36,.13,.06,.55,.7,2.11),bloque(.42,.12,.04,0,.55,2.14)]),'#f6f1d8'],
  [mergeGeometries([bloque(.3,.16,.06,-.62,.78,-2.12),bloque(.3,.16,.06,.62,.78,-2.12)]),'#b3201c']];
 const o=new THREE.Object3D(),col=new THREE.Color();
 const crear=n=>PIEZAS.map(([geo,c])=>{const m=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:c||0xffffff}),n);escena.add(m);return m});
 const poner=(mallas,i,c)=>{const y0=heightAt(c.x,c.z)+.4,ya=heightAt(c.x+c.ux*1.5,c.z+c.uz*1.5),yb=heightAt(c.x-c.ux*1.5,c.z-c.uz*1.5),cab=Math.atan2(ya-yb,3);
  o.position.set(c.x,y0,c.z);o.rotation.set(-cab,Math.atan2(c.ux,c.uz),0,'YXZ');o.updateMatrix();mallas.forEach((m,k)=>{m.setMatrixAt(i,o.matrix);if(!PIEZAS[k][1])m.setColorAt(i,col.set(c.c))})};
 const sectores=new Map();for(const c of lista){const k=Math.floor(c.x/400)+','+Math.floor(c.z/400);(sectores.get(k)||sectores.set(k,[]).get(k)).push(c)}
 for(const t of sectores.values()){const m=crear(t.length);t.forEach((c,i)=>poner(m,i,c));m.forEach(e=>e.computeBoundingSphere())}
 /* en marcha: por las carreteras largas, circulando por la derecha */
 const rutas=vias.filter(v=>v.kind==='secondary'||v.kind==='tertiary').map(v=>{const tr=[];let T=0;for(let s=0;s<v.points.length-1;s++){const[a,b]=v.points[s],[c,d]=v.points[s+1],L=Math.hypot(c-a,d-b);if(L<.5)continue;tr.push({a,b,ux:(c-a)/L,uz:(d-b)/L,ini:T,L});T+=L}return{tr,T}}).filter(r=>r.T>90).sort((a,b)=>b.T-a.T).slice(0,45);
 const moviles=rutas.map((r,i)=>({r,s:azar(i,7)*r.T,v:6+azar(i,3)*5,sentido:i%2?1:-1,c:COLORES[i%COLORES.length]}));
 const mm=crear(moviles.length);mm.forEach(m=>m.frustumCulled=false);
 return dt=>{moviles.forEach((m,i)=>{m.s=(m.s+m.v*m.sentido*dt+m.r.T)%m.r.T;const t=m.r.tr.find(t=>m.s<t.ini+t.L)||m.r.tr[m.r.tr.length-1],d=m.s-t.ini,ux=t.ux*m.sentido,uz=t.uz*m.sentido;
   poner(mm,i,{x:t.a+t.ux*d-uz*1.5,z:t.b+t.uz*d+ux*1.5,ux,uz,c:m.c})});mm.forEach(e=>{e.instanceMatrix.needsUpdate=true;if(e.instanceColor)e.instanceColor.needsUpdate=true})}}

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
