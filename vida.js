/* Gente, perros, gatos, motos y bicicletas por las calles cercanas al muñeco.
   Cada figura se "cocina" en pocas piezas y se dibuja instanciada, para que el móvil vaya ligero. */
import {persona} from './persona.js';
import {aligerar} from './ligero.js';
import {fisica} from './fisica.js';
import {rutas} from './rutas.js';
const CAIDA=3.2;
export function vida(THREE,mergeGeometries,{escena,vias,heightAt,libre,coche,anchos={},parques=[],edificios=[],vista}){
 /* vías grandes y despejadas (más carretera que casas): ni gente, ni motos, ni bicis */
 const casas=new Map();for(const b of edificios){const P=b.points,x=P.reduce((a,p)=>a+p[0],0)/P.length,z=P.reduce((a,p)=>a+p[1],0)/P.length,k=Math.floor(x/40)+','+Math.floor(z/40);(casas.get(k)||casas.set(k,[]).get(k)).push([x,z])}
 const cuantas=(x,z)=>{let n=0;const i=Math.floor(x/40),j=Math.floor(z/40);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const c of casas.get(a+','+b)||[])if(Math.hypot(c[0]-x,c[1]-z)<38)n++;return n};
 const marcas=new Map();
 const despejada=(v,s)=>{if(!edificios.length)return false;let m=marcas.get(v);if(!m)marcas.set(v,m=[]);if(m[s]===undefined){const a=v.points[s],b=v.points[s+1],n=cuantas((a[0]+b[0])/2,(a[1]+b[1])/2);m[s]=/^(primary|secondary)/.test(v.kind)?n<14:/^(tertiary|unclassified)/.test(v.kind)?n<9:n<2&&!/footway|steps|pedestrian/.test(v.kind)}return m[s]};
 /* callejas del casco: motos y bicis solo bajan */
 const bajada=v=>{const a=v.points[0],b=v.points[v.points.length-1];if(Math.hypot(a[0]-300,a[1]-500)>700||!/^(residential|living_street|service)$/.test(v.kind))return 0;const d=heightAt(a[0],a[1])-heightAt(b[0],b[1]);return Math.abs(d)<.5?0:d>0?1:-1};
 /* ¿se vería aparecer ahí? Cerca y delante de la cámara, sí */
 const seVe=(x,z,px,pz)=>{const dx=px-x,dz=pz-z,d=Math.hypot(dx,dz),r=vista?vista():0;return d<16||(d<55&&(dx*Math.sin(r)+dz*Math.cos(r))/(d||1)>.25)};
 const material=new THREE.MeshLambertMaterial({vertexColors:true}),jolt=fisica(),recast=rutas(THREE);
 /* une las mallas de un grupo (sin las de "fuera") en una sola geometría con color por vértice, respecto a "origen" */
 const cocer=(raiz,fuera=[],origen=null)=>{raiz.updateMatrixWorld(true);const inv=new THREE.Matrix4();if(origen)inv.makeTranslation(-origen.x,-origen.y,-origen.z);const l=[];
  const ver=o=>{if(fuera.includes(o))return;if(o.isMesh){let g=o.geometry.clone();if(g.index)g=g.toNonIndexed();g.applyMatrix4(o.matrixWorld);g.applyMatrix4(inv);
     const n=g.attributes.position.count,c=new Float32Array(n*3),k=o.material.color;for(let i=0;i<n;i++){c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}
     const h=new THREE.BufferGeometry();h.setAttribute('position',g.attributes.position);h.setAttribute('normal',g.attributes.normal);h.setAttribute('color',new THREE.BufferAttribute(c,3));l.push(h)}
    for(const h of o.children)ver(h)};
  ver(raiz);return aligerar(THREE,mergeGeometries(l),.5)};
 /* formas sueltas para animales y vehículos */
 const mat={},M=c=>mat[c]||(mat[c]=new THREE.MeshLambertMaterial({color:c}));
 const pon=(g,geo,c,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,M(c));o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o};
 const bola=r=>new THREE.SphereGeometry(r,9,7),cil=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,8),caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
 const tubo=(g,a,b,r,c)=>{const d=new THREE.Vector3().subVectors(new THREE.Vector3(...b),new THREE.Vector3(...a)),o=pon(g,cil(r,r,d.length()),c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};

 /* figuras con piezas móviles: [geometría, pivote, fase] */
 const gente=(tipo,arriba,abajo)=>{const p=persona(THREE,tipo,{ligera:true,arriba,abajo}),u=p.userData.partes;p.updateMatrixWorld(true);
  const piezas=[{g:cocer(p,[...u.piernas,...u.brazos]),eje:null}];
  u.piernas.forEach((a,i)=>{const o=new THREE.Vector3().setFromMatrixPosition(a.matrixWorld);piezas.push({g:cocer(a,[],o),eje:o,fase:i*Math.PI,amp:.6})});
  u.brazos.forEach((a,i)=>{const o=new THREE.Vector3().setFromMatrixPosition(a.matrixWorld);piezas.push({g:cocer(a,[],o),eje:o,fase:(1-i)*Math.PI,amp:.45})});return piezas};
 const animal=(tam,pelo,oscuro,gato)=>{const g=new THREE.Group();
  pon(g,bola(.2),pelo,0,.42,0,.8,.85,1.55);pon(g,bola(.13),pelo,0,.57,.33);pon(g,bola(.07),gato?pelo:oscuro,0,.53,.45,1,.8,gato?.7:1.4);pon(g,bola(.022),'#111111',0,.55,gato?.5:.55);
  for(const s of[-1,1]){pon(g,bola(.018),'#111111',s*.055,.61,.44);const o=pon(g,new THREE.ConeGeometry(.05,gato?.11:.14,5),oscuro,s*.085,.69,.3);o.rotation.z=s*-(gato?.25:.6)}
  tubo(g,[0,.47,-.28],[0,gato?.82:.66,-.46],.03,pelo);
  const patas=[[-1,.18],[1,.18],[-1,-.18],[1,-.18]].map(([s,z],i)=>{const q=new THREE.Group();tubo(q,[s*.09,.36,z],[s*.09,.03,z],.038,pelo);pon(q,bola(.045),oscuro,s*.09,.03,z+.02);
    return{g:cocer(q,[],new THREE.Vector3(s*.09,.38,z)),eje:new THREE.Vector3(s*.09,.38,z),fase:(i===1||i===2)?Math.PI:0,amp:.55}});
  g.scale.setScalar(1);return{piezas:[{g:cocer(g),eje:null},...patas],tam}};
 /* persona sentada o montada, cocida en una pieza */
 const jinete=(tipo,g,x,y,z,pierna,rodilla,brazo,inclina,arriba)=>{const p=persona(THREE,tipo,{ligera:true,arriba}),u=p.userData.partes;
  u.piernas.forEach((a,i)=>{a.rotation.x=-pierna;a.rotation.z=(i?1:-1)*.12;u.rodillas[i].rotation.x=rodilla});u.brazos.forEach(a=>{a.rotation.x=-brazo;u.codos[brazo?0:1].rotation.x=-.35});u.cuerpo.rotation.x=inclina;p.position.set(x,y,z);g.add(p);p.updateMatrixWorld(true);return u.cuerpo.localToWorld(new THREE.Vector3(0,1.72,0))};
 const rueda=(g,z,r,gr,llanta)=>{const t=new THREE.TorusGeometry(r-gr,gr,6,16);t.rotateY(Math.PI/2);pon(g,t,'#141414',0,r,z);const a=new THREE.TorusGeometry(r-gr*2.1,.015,3,16);a.rotateY(Math.PI/2);pon(g,a,llanta,0,r,z);
  for(let k=0;k<4;k++){const q=pon(g,caja(.012,(r-gr)*2,.012),llanta,0,r,z);q.rotation.x=k*Math.PI/4}pon(g,cil(.04,.04,.14),llanta,0,r,z).rotation.z=Math.PI/2};
 const moto=(color,tipo,piloto)=>{const g=new THREE.Group();rueda(g,.68,.31,.075,'#c9ced3');rueda(g,-.66,.31,.09,'#c9ced3');
  pon(g,bola(.2),color,0,.72,.14,.95,.8,1.7);pon(g,caja(.25,.09,.62),'#19191b',0,.78,-.32);pon(g,bola(.17),color,0,.66,-.62,.85,.7,1.4);pon(g,caja(.3,.26,.42),'#2b2d31',0,.45,.05);pon(g,cil(.12,.12,.3),'#8d9298',0,.4,.02).rotation.z=Math.PI/2;
  for(const s of[-1,1])tubo(g,[s*.09,.31,.68],[s*.09,.95,.42],.028,'#c9ced3');tubo(g,[-.33,.98,.4],[.33,.98,.4],.022,'#222222');for(const s of[-1,1])pon(g,caja(.09,.05,.04),'#111111',s*.35,.98,.4);
  pon(g,bola(.1),color,0,.88,.5,1.1,.9,.8);pon(g,bola(.055),'#fff7cf',0,.88,.58);pon(g,caja(.1,.07,.04),'#c11a12',0,.72,-.88);tubo(g,[.14,.34,0],[.16,.36,-.85],.045,'#9aa0a6');
  pon(g,bola(.14),color,0,.62,.68,.8,.25,1.9);
  if(piloto){const h=jinete(tipo,g,0,-.1,-.24,1.35,1.3,1.05,.3,'#2f3b47');/* casco integral con visera */pon(g,bola(.175),color,h.x,h.y+.02,h.z,1,1,1.1);pon(g,bola(.12),'#15202a',h.x,h.y+.01,h.z+.11,1.2,.6,.8);pon(g,new THREE.TorusGeometry(.14,.025,5,14),'#1b1b1d',h.x,h.y-.1,h.z).rotation.x=Math.PI/2}
  return cocer(g)};
 const bici=(color,tipo,piloto)=>{const g=new THREE.Group();rueda(g,.55,.34,.028,'#b9bec4');rueda(g,-.55,.34,.028,'#b9bec4');
  const A=[0,.34,-.55],B=[0,.3,-.05],C=[0,.82,-.2],D=[0,.82,.38],E=[0,.34,.55];
  for(const[a,b]of[[A,B],[A,C],[B,C],[B,D],[C,D],[D,E]])tubo(g,a,b,.02,color);tubo(g,D,[0,1,.34],.018,color);tubo(g,[-.24,1,.34],[.24,1,.34],.016,'#222222');tubo(g,C,[0,.92,-.23],.015,'#999999');pon(g,caja(.1,.05,.24),'#19191b',0,.94,-.22);
  for(const s of[-1,1])pon(g,caja(.1,.025,.07),'#222222',s*.14,.3+s*.12,-.05);tubo(g,[-.1,.42,-.05],[.1,.18,-.05],.014,'#777777');
  if(piloto)jinete(tipo,g,0,.07,-.22,1.1,1.25,1.1,.38,'#3b7d4f');
  return cocer(g)};

 const VARIOS=[['hombre','#2d6a9f','#34425c'],['mujer','#c22f4a','#c22f4a'],['hombre','#5d7a44','#6b5a45'],['mujer','#e0c04a','#3d4a6b'],['hombre','#d9d5cc','#2b2b2f'],['mujer','#4f8f8a','#2f2f38']];
 const grupos=[];
 const grupo=(piezas,n,clase)=>{const mallas=piezas.map(p=>{const m=new THREE.InstancedMesh(p.g,material,n);m.frustumCulled=false;m.visible=false;m.receiveShadow=true;escena.add(m);return m});const g={piezas,mallas,clase,lista:[]};grupos.push(g);return g};
 const nuevo=(g,extra)=>{const a={g,i:g.lista.length,v:null,fase:Math.random()*6,...extra};g.lista.push(a);return a};
 const agentes=[];
 VARIOS.slice(0,3).forEach(([t,a,b],i)=>{const g=grupo(gente(t,a,b),3,'gente');
  agentes.push(nuevo(g,{vel:.9+i*.08,esc:1,lado:1.25,radio:.3}));
  /* parejas y niños: van junto a otro */
  const lider=nuevo(g,{vel:1,esc:1,lado:-1.25,radio:.3});agentes.push(lider);
  agentes.push(nuevo(g,{vel:1,esc:i%2?.62:.95,lado:-1.25,radio:.3,junto:lider,sep:i%2?.6:.75}))});
 [['#b58252','#6b4526'],['#e8e2d6','#8a7a66']].forEach(([a,b],i)=>{const an=animal(1,a,b,false),g=grupo(an.piezas,1,'animal');agentes.push(nuevo(g,{nombre:'el perrito',vel:1,esc:.95+i*.12,lado:i%2?1:-1,radio:.3}))});
 [['#d88a32','#a35f1a'],['#8d8d92','#4c4c52']].forEach(([a,b],i)=>{const an=animal(1,a,b,true),g=grupo(an.piezas,1,'animal');agentes.push(nuevo(g,{nombre:'el gatito',vel:.5,esc:.7,lado:i?1.6:-1.6,radio:.2}))});
 /* una sola moto y una sola bici; la moto a veces aparca y su piloto se da un paseo */
 const gMoto=grupo([{g:moto('#b3261e','hombre',true),eje:null}],1,'moto'),gSola=grupo([{g:moto('#b3261e','hombre',false),eje:null}],1,'moto'),gPie=grupo(gente('hombre','#2f3b47','#2b2b2f'),1,'gente');
 const piloto={g:gPie,i:0,fase:0,esc:1,v:true,fuera:true},laMoto=nuevo(gMoto,{vel:5,esc:1,lado:1,radio:.4,color:'#b3261e',rodado:true,marcha:30});agentes.push(laMoto);gSola.lista.push({});gPie.lista.push(piloto);
 {const g=grupo([{g:bici('#2e7d5b','mujer',true),eje:null}],1,'bici');agentes.push(nuevo(g,{vel:3,esc:1,lado:1,radio:.3,color:'#2e7d5b',rodado:true}))}

 /* calles cercanas al muñeco */
 const validas=vias.filter(v=>/^(residential|living_street|pedestrian|tertiary|secondary|unclassified|service|footway|steps)$/.test(v.kind)&&v.points.length>1);
 let cerca=[],centro=null;
 const buscar=(x,z)=>{centro={x,z};cerca=[];for(const v of validas)for(let s=0;s<v.points.length-1;s++){const a=v.points[s],b=v.points[s+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L>.5&&Math.hypot((a[0]+b[0])/2-x,(a[1]+b[1])/2-z)<75+L/2&&!despejada(v,s))cerca.push({v,s,L})}};
 /* parques y jardines cercanos: parte de la gente y los animales pasean por dentro */
 const enPoli=(P,x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r}return r};
 const sitio=P=>{const X=P.map(p=>p[0]),Z=P.map(p=>p[1]);for(let k=0;k<30;k++){const x=Math.min(...X)+Math.random()*(Math.max(...X)-Math.min(...X)),z=Math.min(...Z)+Math.random()*(Math.max(...Z)-Math.min(...Z));if(enPoli(P,x,z)&&(!libre||libre(x,z,x,z)))return[x,z]}return null};
 const alParque=(q,x,z)=>{q.zona=null;if(q.rodado||agentes.indexOf(q)%2)return false;const P=parques.find(P=>P.some(p=>Math.hypot(p[0]-x,p[1]-z)<60));const a=P&&sitio(P),b=a&&sitio(P);if(!b)return false;
  q.zona=P;q.ruta=null;q.x=a[0];q.z=a[1];q.meta=b;q.v=q.v||{kind:'footway',points:[a,b]};return true};
 const otra=q=>{q.meta=sitio(q.zona)||q.meta;q.ruta=null};
 const pasear=(q,dt)=>{if(!q.ruta&&recast.lista)q.ruta=recast.camino(q.zona,[q.x,q.z],q.meta,libre)||[q.meta];
  const m=q.ruta?q.ruta[0]:q.meta,dx=m[0]-q.x,dz=m[1]-q.z,l=Math.hypot(dx,dz);if(l<.6){if(q.ruta&&q.ruta.length>1)q.ruta.shift();else otra(q);return true}const k=Math.min(l,q.vel*.8*dt)/l,x=q.x+dx*k,z=q.z+dz*k;q.yaw=Math.atan2(dx,dz);
  if((libre&&!libre(q.x,q.z,x,z))||(coche&&coche(x,z,q.radio))){otra(q);return false}q.x=x;q.z=z;return true};
 /* sitio nuevo, siempre donde no se le vea aparecer; si no lo hay, se queda como estaba */
 const colocar=(q,x,z,primera)=>{if(primera&&alParque(q,x,z))return true;for(let k=0;k<30;k++){const t=cerca[Math.floor(Math.random()*cerca.length)];if(!t)return;if(q.rodado&&/footway|steps|pedestrian/.test(t.v.kind))continue;
   const baja=q.rodado?bajada(t.v):0;if(baja&&t.v.oneway&&t.v.oneway!==baja)continue;const d=Math.random()*t.L,dir=(q.rodado&&(baja||t.v.oneway))||(Math.random()<.5?1:-1);const a=t.v.points[t.s],b=t.v.points[t.s+1];
   const px=a[0]+(b[0]-a[0])*d/t.L,pz=a[1]+(b[1]-a[1])*d/t.L,lejos=Math.hypot(px-x,pz-z);if((coche&&coche(px,pz,q.radio))||(libre&&!libre(px,pz,px,pz)))continue;if(primera?lejos<10:seVe(x,z,px,pz))continue;
   q.zona=null;q.v=t.v;q.s=t.s;q.d=d;q.dir=dir;q.baja=baja;q.x=undefined;return true}return false};
 const avanzar=(q,dt)=>{const antes={s:q.s,d:q.d};let p=q.v.points,a=p[q.s],b=p[q.s+1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;q.d+=q.vel*q.dir*dt;
  while(q.d>L||q.d<0){const sig=q.s+q.dir;if(sig<0||sig>p.length-2||despejada(q.v,sig)){if(q.rodado&&(q.v.oneway||q.baja)){q.parar=true;return false}q.dir=-q.dir;q.d=Math.max(0,Math.min(L,q.d));break}const resto=q.d>L?q.d-L:-q.d;q.s=sig;a=p[sig];b=p[sig+1];L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;q.d=q.dir>0?resto:L-resto}
  const ux=(b[0]-a[0])/L*q.dir,uz=(b[1]-a[1])/L*q.dir,t=q.d/L,cx=a[0]+(b[0]-a[0])*t,cz=a[1]+(b[1]-a[1])*t,w=(anchos[q.v.kind]||[4])[0],s=Math.sign(q.lado);
  /* a pie: por la acera (o el borde si no cabe); en vehículo: por la derecha */
  const carriles=q.rodado?[Math.max(.7,Math.min(1.5,w/2-1.1)),0]:/^(residential|tertiary|secondary|unclassified|living_street)/.test(q.v.kind)?[s*(w/2+.65),-s*(w/2+.65),s*(w/2-.3),-s*(w/2-.3),0]:[q.lado*Math.min(1,w/4),0,-q.lado*Math.min(1,w/4)];
  /* por un lado de la calle; si ahí hay pared, por el centro */
  /* carril libre de paredes y de coches: su lado, el centro o el otro lado */
  const sitios=carriles.map(k=>[cx-uz*k,cz+ux*k]).filter(([x,z])=>!libre||libre(cx,cz,x,z)),hueco=sitios.find(([x,z])=>!coche||!coche(x,z,q.radio));
  q.yaw=Math.atan2(ux,uz);if(!hueco)return false;
  /* cambia de carril poco a poco, sin saltos */
  const[x,z]=hueco;if(q.x!==undefined&&Math.hypot(x-q.x,z-q.z)<4){const k=Math.min(1,(q.vel*dt*1.6)/(Math.hypot(x-q.x,z-q.z)||1));q.x+=(x-q.x)*k;q.z+=(z-q.z)*k}else{q.x=x;q.z=z}return true};
 const o=new THREE.Object3D(),R=new THREE.Matrix4(),T=new THREE.Matrix4(),P=new THREE.Matrix4(),cero=new THREE.Matrix4().makeScale(0,0,0);
 const qf=new THREE.Quaternion(),qe=new THREE.Quaternion(),eu=new THREE.Euler(),v=new THREE.Vector3(),v2=new THREE.Vector3();
 const soltar=q=>{if(q.cuerpo){q.x=q.cuerpo.x;q.z=q.cuerpo.z;jolt.soltar(q.cuerpo);q.cuerpo=null}};
 const pintar=q=>{const g=q.g;if(q.fuera||!q.v){g.mallas.forEach(m=>m.setMatrixAt(q.i,cero));return}
  const come=q.mimo&&q.mimo!=='caricia',salta=q.mimo==='caricia'?Math.abs(Math.sin(q.t*7))*.07:0;
  const cae=q.golpe>0?Math.sin(q.golpe*9)*q.golpe*.6:0;/* 0 = de pie, 1 = tumbado: cae deprisa (acelerando) y se levanta más despacio */
  let tumbado=0;if(q.caida>0){const t=CAIDA-q.caida;tumbado=t<.45?(t/.45)**2:q.caida<1?(q.caida)**1.5:1}
  o.position.set(q.x,heightAt(q.x,q.z)+.42+salta+tumbado*.16,q.z);o.rotation.set(come?.22+Math.sin(q.t*9)*.06:cae,q.yaw,cae*.5+tumbado*1.5*(q.lado_caida||1),'YXZ');o.scale.setScalar(q.esc);
  const c=q.cuerpo;if(c){/* la figura sigue al cuerpo rígido y al final se incorpora */
   qf.set(c.q.x,c.q.y,c.q.z,c.q.w);v.set(0,-c.hy,0).applyQuaternion(qf).add(v2.set(c.x,c.y,c.z));
   const k=q.caida<1?1-Math.max(0,q.caida):0;o.quaternion.setFromEuler(eu.set(0,q.yaw,0,'YXZ'));o.quaternion.slerpQuaternions(qf,qe.copy(o.quaternion),k);o.position.lerpVectors(v,v2.set(c.x,c.y-c.hy,c.z),k)}
  o.updateMatrix();
  g.piezas.forEach((p,k)=>{if(!p.eje){g.mallas[k].setMatrixAt(q.i,o.matrix);return}
   P.copy(o.matrix).multiply(T.makeTranslation(p.eje.x,p.eje.y,p.eje.z)).multiply(R.makeRotationX(Math.sin(q.fase+p.fase)*p.amp*(q.quieto?0:1)));g.mallas[k].setMatrixAt(q.i,P)})};
 return{
  moto,bici,
  ocultar(){agentes.forEach(soltar);grupos.forEach(g=>g.mallas.forEach(m=>m.visible=false));centro=null},
  cuadro(dt,x,z){jolt.paso(dt,libre);
   /* parada de la moto: queda aparcada, el piloto va andando y vuelve */
   {const q=laMoto;if(q.v&&!q.fuera){
     if(q.aparcada===undefined){q.marcha-=dt;if((q.marcha<=0||q.parar)&&!(q.caida>0)){q.aparcada=0;q.parar=false}}
     else{q.aparcada+=dt;const t=q.aparcada,ida=Math.min(1,t/6),vuelta=Math.max(0,(t-10)/6),k=Math.max(0,ida-vuelta),dx=Math.sin(q.yaw),dz=Math.cos(q.yaw);
       const px=q.x+dz*.8+dx*k*5,pz=q.z-dx*.8+dz*k*5,ok=!libre||libre(q.x,q.z,px,pz);if(ok){piloto.x=px;piloto.z=pz}else{piloto.x=q.x;piloto.z=q.z}
       piloto.yaw=q.yaw+(t>10?Math.PI:0);piloto.quieto=t>6&&t<10;piloto.fase+=piloto.quieto?0:dt*4.5;piloto.fuera=false;
       if(t>16){q.aparcada=undefined;q.marcha=25+Math.random()*25;piloto.fuera=true;if(q.baja||q.v.oneway){const s=q.v.points,fin=q.dir>0?s.length-2:0;if(q.s===fin)q.marcha=0}else if(Math.random()<.3)q.dir=-q.dir}}}
    else piloto.fuera=true;
    const sola=q.aparcada!==undefined&&!q.fuera;gSola.lista[0]=q;gMoto.mallas[0].visible=!sola;gSola.mallas[0].visible=sola;
    if(sola){o.position.set(q.x,heightAt(q.x,q.z)+.42,q.z);o.rotation.set(0,q.yaw,.12,'YXZ');o.scale.setScalar(1);o.updateMatrix();gSola.mallas[0].setMatrixAt(0,o.matrix)}
    pintar(piloto)}
if(!centro||Math.hypot(x-centro.x,z-centro.z)>15){const primera=!centro;buscar(x,z);if(primera){agentes.forEach(q=>{q.fuera=false;if(!q.junto)colocar(q,x,z,true)});grupos.forEach(g=>g.mallas.forEach(m=>m.visible=true))}}
   for(const q of agentes){if(q.junto){/* los acompañantes siguen a su pareja; si están en el suelo, se quedan donde cayeron (sin recorrido propio) */const l=q.junto;if(q.caida>0){}else if(!l.v){q.v=null}else{q.v=l.v;q.yaw=l.yaw;const px=l.x+Math.cos(l.yaw)*q.sep,pz=l.z-Math.sin(l.yaw)*q.sep,ok=!libre||libre(l.x,l.z,px,pz);q.x=ok?px:l.x-Math.sin(l.yaw)*q.sep;q.z=ok?pz:l.z-Math.cos(l.yaw)*q.sep;q.quieto=l.quieto}}
     else{if(!q.v||(Math.hypot(q.x-x,q.z-z)>90&&!seVe(x,z,q.x,q.z))){if(!q.fuera||!q.rodado){if(colocar(q,x,z)){q.parar=false;q.aparcada=undefined;if(!q.zona)avanzar(q,0)}}else if(colocar(q,x,z))q.fuera=false;if(!q.v){pintar(q);continue}}
      if(q.aparcada!==undefined||q.parar){q.quieto=true;pintar(q);continue}
      /* se paran si se van a chocar con el muñeco */
      const dx=x-q.x,dz=z-q.z;
      /* un animal se queda quieto y mira a quien se le acerca */
      if(q.nombre&&(q.mimo||Math.hypot(dx,dz)<2.8)){q.quieto=true;q.yaw=Math.atan2(dx,dz);if(q.mimo){q.t+=dt;if(q.t>q.dura)q.mimo=null}pintar(q);continue}
      const sy=Math.sin(q.yaw||0),cy=Math.cos(q.yaw||0),largo=q.rodado?1.8:.55;
      /* no se meten dentro de nadie: ni del muñeco ni de otro que tengan delante */
      const delante=(ox,oz,r)=>{const ex=ox-q.x,ez=oz-q.z,f=ex*sy+ez*cy;return f>0&&f<largo+r&&Math.abs(ex*cy-ez*sy)<q.radio+r};
      q.quieto=delante(x,z,q.rodado?.8:.3)||agentes.some(a=>a!==q&&a.v&&!a.fuera&&a!==q.junto&&a.junto!==q&&delante(a.x,a.z,a.radio))||!!(coche&&coche(q.x+sy*largo,q.z+cy*largo,q.radio*.5)&&!coche(q.x,q.z,q.radio*.5));
      /* si está mucho rato bloqueado, se da la vuelta */
      q.espera=q.quieto?(q.espera||0)+dt:0;if(q.espera>3){q.dir=-q.dir;q.espera=0;q.quieto=false}
      if(!q.quieto){if(q.zona)pasear(q,dt);else{const s0=q.s,d0=q.d;if(!avanzar(q,dt)&&q.v){q.s=s0;q.d=d0;if(!q.rodado)q.dir=-q.dir;q.quieto=true}}}}
    /* en el suelo: un empujón al principio, quieto y después se levanta */
    if(q.caida>0){q.caida-=dt;q.quieto=true;if(q.caida<=0||q.fuera)soltar(q);if(!q.cuerpo&&q.caida>CAIDA-.35){const nx=q.x+q.ex*dt*2.2,nz=q.z+q.ez*dt*2.2;if(!libre||libre(q.x,q.z,nx,nz)){q.x=nx;q.z=nz}}pintar(q);continue}
    /* tambaleo después de un golpe */
    if(q.golpe>0){q.golpe-=dt;const nx=q.x+q.ex*dt*2,nz=q.z+q.ez*dt*2;if(!libre||libre(q.x,q.z,nx,nz)){q.x=nx;q.z=nz}}
    q.fase+=q.quieto?0:dt*q.vel*(q.g.clase==='animal'?9:4.5)/Math.max(.6,q.esc);pintar(q)}
   grupos.forEach(g=>g.mallas.forEach(m=>m.instanceMatrix.needsUpdate=true))},
  ocupa(x,z,r){return agentes.some(a=>a.v&&!a.fuera&&!(a.caida>0)&&Math.hypot(a.x-x,a.z-z)<a.radio+r)},
 /* golpe: personas, motos y bicis caen al suelo y se levantan; los animales se apartan. Devuelve qué era. */
 empujar(x,z,ux,uz){for(const a of agentes){if(!a.v||a.fuera||a.golpe>0||a.caida>0||Math.hypot(a.x-x,a.z-z)>a.radio+.35)continue;a.ex=ux;a.ez=uz;if(a.nombre)a.golpe=.6;else{a.caida=CAIDA;a.lado_caida=((ux*Math.cos(a.yaw)-uz*Math.sin(a.yaw))<0?1:-1);
   a.cuerpo=jolt.lanzar({medio:a.rodado?[.22,.6,.85]:[.24*a.esc,.85*a.esc,.18*a.esc],x:a.x,y:heightAt(a.x,a.z)+.42,z:a.z,q:qf.setFromEuler(eu.set(0,a.yaw,0,'YXZ')),ux,uz})}return a.nombre||(a.rodado?'vehiculo':'persona')}return null},
 /* perro o gato al alcance */
  mascota(x,z,r){let m=null,d=r;for(const q of agentes){if(!q.nombre||!q.v)continue;const e=Math.hypot(q.x-x,q.z-z);if(e<d){d=e;m=q}}return m},
  mimar(q,tipo,dura){q.mimo=tipo;q.t=0;q.dura=dura},
  /* moto o bici que circula junto al punto: se la puede coger */
  cercano(x,z,r){let m=null,d=r;for(const q of agentes){if(!q.rodado||q.fuera||!q.v)continue;const e=Math.hypot(q.x-x,q.z-z);if(e<d){d=e;m=q}}
   return m&&{clase:m.g.clase,color:m.color,d,x:m.x,z:m.z,yaw:m.yaw,tomar:()=>{soltar(m);m.fuera=true;pintar(m);m.g.mallas.forEach(e=>e.instanceMatrix.needsUpdate=true)}}}}}
