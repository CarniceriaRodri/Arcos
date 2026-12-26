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
 vias.forEach((v,n)=>{const p=APARCA[v.kind];if(!p||v.ruta||v.name==='Calle Cuesta de Belén')return;const ancho=VIAS[v.kind][0];let resto=6;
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
 /* en marcha: circulan por la derecha, respetan el sentido único y el límite de cada vía, frenan en las curvas
    y ceden en los cruces al que ya está dentro o llega por la derecha. */
 const VEL={secondary:11,tertiary:8.3,residential:5.5,unclassified:5.5,living_street:2.8,service:3};
 const ruta=pts=>{const tr=[];let T=0;for(let s=0;s<pts.length-1;s++){const[a,b]=pts[s],[c,d]=pts[s+1],L=Math.hypot(c-a,d-b);if(L<.5)continue;tr.push({a,b,ux:(c-a)/L,uz:(d-b)/L,ini:T,L});T+=L}return{tr,T}};
 const lado=k=>Math.min(1.5,Math.max(1.1,(VIAS[k]||[4])[0]/2-1.2));
 const red=vias.filter(v=>VEL[v.kind]).map(v=>({...ruta(v.points),lado:lado(v.kind),vmax:VEL[v.kind],ow:v.oneway||0,kind:v.kind,fija:v.ruta,...(v.ruta?{lado:0}:{})})).filter(r=>r.T>1);
 /* cruces: puntos donde se juntan tres o más ramales */
 const clave=(x,z)=>Math.round(x)+','+Math.round(z),nudos=new Map();
 for(const r of red){const P=[...r.tr.map(t=>[t.a,t.b,t.ini]),(t=>[t.a+t.ux*t.L,t.b+t.uz*t.L,r.T])(r.tr[r.tr.length-1])];
  P.forEach(([x,z,s],i)=>{const k=clave(x,z),n=nudos.get(k)||nudos.set(k,{x,z,grado:0,salidas:[]}).get(k);n.grado+=i===0||i===P.length-1?1:2;n.salidas.push({r,s})})}
 for(const n of nudos.values())for(const{r,s}of n.salidas)if(n.grado>2)(r.cruces||(r.cruces=[])).push({s,n});
 const moviles=[];red.filter(r=>r.T>60&&r.kind!=='service'&&!r.fija).sort((a,b)=>b.vmax-a.vmax||b.T-a.T).slice(0,90).forEach((r,i)=>{for(const sentido of r.ow?[r.ow]:[1,-1])moviles.push({r,s:azar(i,7+sentido)*r.T,v:.75+azar(i,3+sentido)*.25,sentido,c:COLORES[moviles.length%COLORES.length]})});
 /* siempre algunos coches haciendo el recorrido de sentido único del casco */
 for(const casco of red.filter(r=>r.fija))for(let i=0;i<4;i++)moviles.push({r:casco,s:casco.T*(i+.3)/4,v:.8+i*.03,sentido:1,c:COLORES[(i*5+1)%COLORES.length]});
 /* cuatro coches más en la calle por la que se pasea */
 const locales=[0,1,2,3].map(i=>({r:null,s:0,v:.7+i*.08,sentido:i%2?1:-1,c:COLORES[(i*3+2)%COLORES.length]}));
 const todos=[...moviles,...locales];todos.forEach((m,i)=>{m.t=tipoDe(i);m.vel=0;m.parado=0;m.ceda=0});
 const andando={cerca:TIPOS.map((_,t)=>crear(MODELOS[t],30)),lejos:crear(BAJO,todos.length)};
 const tramoDe=(r,s)=>r.tr.find(t=>s<t.ini+t.L)||r.tr[r.tr.length-1];
 const situar=m=>{const t=tramoDe(m.r,m.s),d=m.s-t.ini,ux=t.ux*m.sentido,uz=t.uz*m.sentido,o=m.r.lado;/* que no se metan en las casas: si el carril toca una, van por el centro; si aun así, no se dibujan */
  const en=k=>({x:t.a+t.ux*d-uz*k,z:t.b+t.uz*d+ux*k}),mal=p=>[[0,0],[2.1,.85],[2.1,-.85],[-2.1,.85],[-2.1,-.85],[0,.85],[0,-.85]].some(([l,w])=>dentro(p.x+ux*l-uz*w,p.z+uz*l+ux*w));
  let p=en(o);if(mal(p))p=en(0);m.pos={x:p.x,z:p.z,ux,uz,c:m.c,y:mal(p)?-500:undefined}};
 /* al final de la vía: se toma otra permitida; sin salida, se da la vuelta solo si es de doble sentido */
 const seguir=m=>{if(m.r.fija){m.s=m.sentido>0?0:m.r.T;return}const t=m.r.tr[m.sentido>0?m.r.tr.length-1:0],x=t.a+(m.sentido>0?t.ux*t.L:0),z=t.b+(m.sentido>0?t.uz*t.L:0),hx=t.ux*m.sentido,hz=t.uz*m.sentido,op=[];
  for(const{r,s}of(nudos.get(clave(x,z))||{salidas:[]}).salidas)if(r!==m.r)for(const k of r.ow?[r.ow]:[1,-1]){if(k>0?s>r.T-2:s<2)continue;const u=tramoDe(r,s+k*.6),giro=(u.ux*k)*hx+(u.uz*k)*hz;if(giro>-.6)op.push({r,s,k,p:giro+Math.random()})}
  if(op.length){const o=op.sort((a,b)=>b.p-a.p)[0];m.r=o.r;m.s=o.s;m.sentido=o.k}else if(!m.r.ow){m.sentido*=-1;m.s=Math.max(0,Math.min(m.r.T,m.s))}else{/* fin de un sentido único sin salida: vuelve a empezar */m.s=m.sentido>0?0:m.r.T;m.vel=0}};
 /* ¿hay que ceder el paso en el próximo cruce? */
 const ceder=(m,yo)=>{for(const{s,n}of m.r.cruces||[]){const d=(s-m.s)*m.sentido;if(d<2.5||d>8)continue;const{ux,uz}=m.pos;
   for(const q of todos){if(q===m||!q.pos||q.quitado)continue;const dx=q.pos.x-n.x,dz=q.pos.z-n.z,l=Math.hypot(dx,dz),igual=q.pos.ux*ux+q.pos.uz*uz;
    if(l<3.5&&igual<.7)return true;
    /* llega por mi derecha: va hacia el cruce desde ese lado */
    if(l<9&&q.vel>.5&&-dx*q.pos.ux-dz*q.pos.uz>0&&(-uz*q.pos.ux+ux*q.pos.uz)<-.7)return true}
   if(yo&&yo.grande&&Math.hypot(yo.x-n.x,yo.z-n.z)<4)return true}return false};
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
   const d=Math.hypot(m.pos.x-foco.x,paseo?0:foco.y*1.2,m.pos.z-foco.z);
   /* lejos siguen circulando, sin comprobar nada, para que el centro no se quede vacío */
   if(d>(paseo?300:800)){m.vel=m.r.vmax*m.v;m.s+=m.vel*m.sentido*dt;if(m.s>m.r.T||m.s<0){m.s=Math.max(0,Math.min(m.r.T,m.s));seguir(m)}situar(m);continue}
   const{x,z,ux,uz}=m.pos;let libre=true,porMi=false;
   if(yo){const dx=yo.x-x,dz=yo.z-z,f=dx*ux+dz*uz;if(!yo.aire&&f>0&&f<(yo.grande?8:6)&&Math.abs(dx*uz-dz*ux)<1.5){libre=false;porMi=true}}
   if(libre&&d<120)for(const k of[3,4.5]){const px=x+ux*k,pz=z+uz*k;if(ocupa(px,pz,.1,m)||(otros&&otros(px,pz,.5))){libre=false;break}}
   if(libre&&d<120&&m.ceda<4&&ceder(m,yo)){libre=false;m.ceda+=dt}else if(libre&&m.vel>2)m.ceda=0;
   /* en los recorridos del casco no se quedan trabados entre ellos: tras unos segundos, pasan */
   if(m.r.fija){if(m.parado>6&&!porMi)m.paso=4;if(m.paso>0&&!porMi){m.paso-=dt;libre=true}}
   let meta=libre?m.r.vmax*m.v:0;
   if(meta){const u=tramoDe(m.r,Math.max(0,Math.min(m.r.T,m.s+7*m.sentido)));if((u.ux*m.sentido)*ux+(u.uz*m.sentido)*uz<.85)meta=Math.min(meta,3)}
   m.vel+=Math.max(-12*dt,Math.min(2.5*dt,meta-m.vel));
   /* pita si le cortan el paso; y si lleva mucho atascado en vía de doble sentido, da la vuelta */
   m.parado=libre?0:m.parado+dt;if(porMi&&m.parado>.6&&!m.pitado&&d<14){m.pitado=true;actualizar.pito&&actualizar.pito()}if(libre)m.pitado=false;
   if(m.parado>8&&!m.r.ow){m.sentido*=-1;m.parado=0;situar(m)}
   if(m.vel>0){m.s+=m.vel*m.sentido*dt;if(m.s>m.r.T||m.s<0){m.s=Math.max(0,Math.min(m.r.T,m.s));seguir(m)}situar(m)}
   if(m.pos.y!==-500)poner(paseo&&d<70?andando.cerca[m.t]:andando.lejos,m.pos)}
  andando.cerca.forEach(cerrar);cerrar(andando.lejos)};
 /* coche en marcha que alcanza al punto (atropello) y el coche más cercano, para el ruido del motor */
 actualizar.golpe=(x,z)=>{for(const m of todos)if(m.pos&&!m.quitado&&m.vel>1&&m.pos.y!==-500&&pisa(m.pos,x,z,.15))return{ux:m.pos.ux,uz:m.pos.uz,cx:m.pos.x,cz:m.pos.z,v:m.vel,frenar:()=>m.vel=0};return null};
 actualizar.ruido=(x,z)=>{let d=30,v=0;for(const m of todos)if(m.pos&&!m.quitado){const e=Math.hypot(m.pos.x-x,m.pos.z-z);if(e<d){d=e;v=m.vel}}return{d,v}};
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
  const via=vias.find(v=>v.name===nombre),r={...ruta(linea),lado:lado(via.kind),vmax:VEL[via.kind]||3,ow:via.oneway||0};
  if(r.ow){/* la línea unida debe ir en el mismo orden que la vía */const p=via.points,k=linea.findIndex(q=>igual(q,p[0]));if(k>=0&&!(linea[k+1]&&igual(linea[k+1],p[1])))r.ow*=-1}if(r.T<15){locales.forEach(m=>{m.r=null;m.pos=null});return}
  let s0=0,mejor=1e9;for(const t of r.tr){const d=Math.hypot(t.a-x,t.b-z);if(d<mejor){mejor=d;s0=t.ini}}
  locales.forEach((m,i)=>{m.r=r;m.pos=null;m.sentido=r.ow||(i%2?1:-1);m.s=(s0+[22,-18,48,-44][i]+r.T*4)%r.T;situar(m)})};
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
