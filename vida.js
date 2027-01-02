/* Gente, perros, gatos, motos y bicicletas por las calles cercanas al muñeco.
   Cada figura se "cocina" en pocas piezas y se dibuja instanciada, para que el móvil vaya ligero. */
import {aforo,ninos} from './horario.js';
import {persona} from './persona.js';
import {aligerar} from './ligero.js';
import {sombra} from './coche.js';
import {humano,jinete as jineteReal} from './humano.js';import {perro} from './perro.js';import {linda} from './linda.js';
import {caida,bulto,traspie} from './caida.js';
import {rutas} from './rutas.js';
import {gato} from './gato.js';
const CAIDA=3.2;
export function vida(THREE,mergeGeometries,{escena,vias,heightAt,libre,coche,anchos={},aparta,parques=[],edificios=[],vista,hora}){
 /* vías grandes y despejadas (más carretera que casas): ni gente, ni motos, ni bicis */
 const casas=new Map();for(const b of edificios){const P=b.points,x=P.reduce((a,p)=>a+p[0],0)/P.length,z=P.reduce((a,p)=>a+p[1],0)/P.length,k=Math.floor(x/40)+','+Math.floor(z/40);(casas.get(k)||casas.set(k,[]).get(k)).push([x,z])}
 const cuantas=(x,z)=>{let n=0;const i=Math.floor(x/40),j=Math.floor(z/40);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(const c of casas.get(a+','+b)||[])if(Math.hypot(c[0]-x,c[1]-z)<38)n++;return n};
 const marcas=new Map();
 const despejada=(v,s)=>{if(!edificios.length)return false;let m=marcas.get(v);if(!m)marcas.set(v,m=[]);if(m[s]===undefined){const a=v.points[s],b=v.points[s+1],n=cuantas((a[0]+b[0])/2,(a[1]+b[1])/2);m[s]=/^(primary|secondary)/.test(v.kind)?n<14:/^(tertiary|unclassified)/.test(v.kind)?n<9:n<2&&!/footway|steps|pedestrian/.test(v.kind)}return m[s]};
 /* callejas del casco: motos y bicis solo bajan */
 const bajada=v=>{const a=v.points[0],b=v.points[v.points.length-1];if(Math.hypot(a[0]-300,a[1]-500)>700||!/^(residential|living_street|service)$/.test(v.kind))return 0;const d=heightAt(a[0],a[1])-heightAt(b[0],b[1]);return Math.abs(d)<.5?0:d>0?1:-1};
 /* ¿se vería aparecer ahí? Cerca y delante de la cámara, sí */
 const seVe=(x,z,px,pz)=>{const dx=px-x,dz=pz-z,d=Math.hypot(dx,dz),r=vista?vista():0;return d<16||(d<55&&(dx*Math.sin(r)+dz*Math.cos(r))/(d||1)>.25)};
 const brillante=new THREE.MeshPhongMaterial({vertexColors:true,shininess:70,specular:0x4a4a4a}),material=new THREE.MeshLambertMaterial({vertexColors:true}),suelo=(x,z)=>heightAt(x,z)+.42,recast=rutas(THREE);
 /* une las mallas de un grupo (sin las de "fuera") en una sola geometría con color por vértice, respecto a "origen" */
 const cocer=(raiz,fuera=[],origen=null,parte=.5)=>{raiz.updateMatrixWorld(true);const inv=new THREE.Matrix4();if(origen)inv.makeTranslation(-origen.x,-origen.y,-origen.z);const l=[];
  const ver=o=>{if(fuera.includes(o))return;if(o.isMesh){let g=o.geometry.clone();if(g.index)g=g.toNonIndexed();g.applyMatrix4(o.matrixWorld);g.applyMatrix4(inv);
     const n=g.attributes.position.count,c=new Float32Array(n*3),k=o.material.color;for(let i=0;i<n;i++){c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}
     const h=new THREE.BufferGeometry();h.setAttribute('position',g.attributes.position);h.setAttribute('normal',g.attributes.normal);h.setAttribute('color',new THREE.BufferAttribute(c,3));l.push(h)}
    for(const h of o.children)ver(h)};
  ver(raiz);const u=mergeGeometries(l);return parte<1?aligerar(THREE,u,parte):u};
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
 /* lleva una extremidad de dos tramos hasta un punto (x, y, z del vehículo): el codo o la rodilla se doblan lo justo */
 const alcanzar=(raiz,cuerpo,a,b,l1,l2,meta,lado,dobla)=>{raiz.updateMatrixWorld(true);const t=cuerpo.worldToLocal(raiz.localToWorld(new THREE.Vector3(...meta))).sub(a.position),d=Math.min(t.length(),(l1+l2)*.999),c=Math.acos(Math.max(-1,Math.min(1,(d*d-l1*l1-l2*l2)/(2*l1*l2))))*dobla;
  t.normalize();b.rotation.set(c,0,0);const h=new THREE.Vector3(0,-l1-l2*Math.cos(c),-l2*Math.sin(c)).normalize(),x=lado.clone().addScaledVector(t,-lado.dot(t)).normalize(),X=new THREE.Vector3(1,0,0);
  const de=new THREE.Matrix4().makeBasis(X,h,X.clone().cross(h)),a2=new THREE.Matrix4().makeBasis(x,t,x.clone().cross(t));a.quaternion.setFromRotationMatrix(a2.multiply(de.transpose()))};
 /* persona montada, con las manos en los puños y los pies en su sitio; "silla" es donde apoya la cadera */
 const jinete=(tipo,g,silla,puno,pies,inclina,arriba)=>{const p=persona(THREE,tipo,{ligera:true,montada:true,arriba}),u=p.userData.partes;u.cuerpo.rotation.x=inclina;
  p.position.set(0,silla[0]-.92*Math.cos(inclina),silla[1]-.92*Math.sin(inclina));g.add(p);g.updateMatrixWorld(true);
  for(const i of[0,1]){const s=i?1:-1;alcanzar(g,u.cuerpo,u.brazos[i],u.codos[i],.29,.31,[s*puno[0],puno[1],puno[2]],new THREE.Vector3(1,s*.45,0),-1);alcanzar(g,u.cuerpo,u.piernas[i],u.rodillas[i],.42,.42,pies[i],new THREE.Vector3(1,0,s*-.12),1)}
  p.updateMatrixWorld(true);return g.worldToLocal(u.cuerpo.localToWorld(new THREE.Vector3(0,1.72,0)))};
 /* rueda suelta, centrada en su eje, para que gire: radios cruzados en la bici, cinco palos y discos en la moto */
 const rueda=(r,gr,deMoto)=>{const g=new THREE.Group(),toro=(R,a,c,n=24,x=0,s=6)=>{const t=new THREE.TorusGeometry(R,a,s,n);t.rotateY(Math.PI/2);pon(g,t,c,x,0,0)};toro(r-gr,gr,'#161617',26,0,8);
  if(deMoto){toro(r-gr*2.05,.02,'#33363a');for(let k=0;k<5;k++){const q=new THREE.Group();q.rotation.x=k*Math.PI*.4;pon(q,caja(.035,r-gr*2,.032),'#3a3d42',0,(r-gr*2)/2,0);g.add(q)}for(const x of[-.06,.06]){const d=pon(g,new THREE.CylinderGeometry(.13,.13,.006,20),'#a9afb4',x,0,0);d.rotation.z=Math.PI/2}pon(g,cil(.045,.045,.15),'#8d9298',0,0,0).rotation.z=Math.PI/2}
  else{toro(r-gr*2.2,.012,'#c3c8cd',26,0,4);for(let k=0;k<9;k++){const q=pon(g,caja(.004,(r-gr*2)*2,.004),'#b9bec4',(k%2?1:-1)*.012,0,0);q.rotation.x=k*Math.PI/9}pon(g,cil(.018,.018,.09),'#9aa0a5',0,0,0).rotation.z=Math.PI/2}
  return cocer(g,[],null,1)};
 const conRuedas=(g,r,z,ru)=>[{g:cocer(g,[],null,1),eje:null},...z.map(k=>({g:ru,eje:new THREE.Vector3(0,r,k),gira:r}))];
 const suave=(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b);
 const moto=(color,tipo,piloto)=>{const g=new THREE.Group(),AC='#c9ced3',NE='#19191b',GR='#2b2d31';
  /* chasis, basculante y motor con aletas */
  for(const s of[-1,1]){tubo(g,[s*.1,.8,.4],[s*.13,.46,-.18],.022,GR);tubo(g,[s*.13,.46,-.18],[s*.09,.33,-.68],.024,'#8d9298');tubo(g,[s*.11,.52,-.1],[s*.1,.8,-.5],.016,GR);tubo(g,[s*.09,.31,.7],[s*.09,.62,.57],.034,GR);tubo(g,[s*.09,.6,.58],[s*.09,.98,.43],.024,AC);
   tubo(g,[s*.12,.34,-.12],[s*.25,.34,-.12],.014,'#55595e');}
  pon(g,caja(.26,.24,.36),'#3a3d42',0,.42,.02);for(const s of[-1,1]){const t=pon(g,new THREE.CylinderGeometry(.09,.09,.05,16),'#7f858b',s*.15,.4,-.04);t.rotation.z=Math.PI/2}
  for(let k=0;k<5;k++)pon(g,caja(.21,.014,.2),'#6d7378',0,.56+k*.026,.13);pon(g,caja(.3,.2,.035),'#111214',0,.55,.36);for(let k=0;k<4;k++)pon(g,caja(.28,.008,.01),'#5b6066',0,.49+k*.04,.38);
  tubo(g,[0,.46,-.3],[0,.72,-.42],.03,'#c11a12');
  /* depósito, asiento de dos alturas y colín */
  pon(g,suave(.2),color,0,.84,.17,.82,.7,1.45);pon(g,suave(.16),color,0,.8,.0,.7,.7,1.2);pon(g,new THREE.CylinderGeometry(.03,.03,.012,12),AC,0,.975,.2);for(const s of[-1,1])pon(g,suave(.1),GR,s*.13,.72,.26,.5,1,1.5);
  const as=pon(g,suave(.16),NE,0,.79,-.22,.85,.38,1.7);as.rotation.x=.05;pon(g,suave(.14),NE,0,.86,-.52,.75,.34,1.3);const co=pon(g,suave(.13),color,0,.8,-.62,.8,.5,1.9);co.rotation.x=.16;pon(g,caja(.13,.05,.03),'#c11a12',0,.84,-.86);
  /* escape */
  tubo(g,[.09,.5,.2],[.11,.27,.1],.022,'#8d9298');tubo(g,[.11,.27,.1],[.13,.27,-.3],.024,'#8d9298');tubo(g,[.15,.29,-.3],[.18,.46,-.8],.052,'#3b3e42');tubo(g,[.177,.445,-.76],[.183,.475,-.83],.056,AC);
  /* guardabarros, matrícula y portamatrícula */
  const gb=new THREE.TorusGeometry(.35,.05,5,12,Math.PI*.62);gb.rotateY(-Math.PI/2);gb.scale(1.3,1,1);const m1=pon(g,gb,color,0,.31,.68);m1.rotation.x=-.45;tubo(g,[0,.78,-.8],[0,.56,-.98],.014,NE);const pl=pon(g,caja(.2,.15,.008),'#f3f3ee',0,.58,-.99);pl.rotation.x=.3;
  /* faro redondo con aro, cuadro, manillar, puños, manetas, espejos e intermitentes */
  const fa=pon(g,new THREE.CylinderGeometry(.095,.07,.12,18),NE,0,.88,.55);fa.rotation.x=Math.PI/2;const lu=pon(g,new THREE.CylinderGeometry(.082,.082,.02,18),'#fff7df',0,.88,.612);lu.rotation.x=Math.PI/2;pon(g,new THREE.TorusGeometry(.088,.01,6,20),AC,0,.88,.612);pon(g,caja(.13,.07,.02),'#0d1418',0,1.0,.5).rotation.x=-.7;
  tubo(g,[-.13,.99,.43],[.13,.99,.43],.018,GR);for(const s of[-1,1]){tubo(g,[s*.13,.99,.43],[s*.37,1.03,.33],.016,GR);tubo(g,[s*.26,1.012,.375],[s*.39,1.034,.32],.023,'#0f0f10');tubo(g,[s*.24,1.0,.42],[s*.37,1.01,.4],.007,AC);tubo(g,[s*.22,1.0,.39],[s*.3,1.17,.38],.007,GR);pon(g,suave(.05,10,7),GR,s*.31,1.19,.38,1.35,.85,.4);pon(g,suave(.024,8,6),'#e0851a',s*.15,.86,.53);pon(g,suave(.022,8,6),'#e0851a',s*.12,.8,-.82)}
  if(piloto){const h=jinete(tipo,g,[.93,-.2],[.33,1.05,.33],[[-.2,.43,-.1],[.2,.43,-.1]],.28,'#2f3b47');/* casco integral con visera */pon(g,suave(.175),color,h.x,h.y+.02,h.z,1,1,1.1);pon(g,suave(.125),'#15202a',h.x,h.y+.01,h.z+.1,1.2,.6,.85);pon(g,new THREE.TorusGeometry(.14,.025,5,14),'#1b1b1d',h.x,h.y-.1,h.z).rotation.x=Math.PI/2}
  return conRuedas(g,.31,[.7,-.68],rueda(.31,.06,true))};
 const bici=(color,tipo,piloto)=>{const g=new THREE.Group();
  const A=[0,.34,-.52],B=[0,.29,-.06],C=[0,.8,-.21],D=[0,.82,.36],E=[0,.34,.55],F=[0,.7,.41];
  for(const s of[-1,1]){const l=(p,x)=>[s*x,p[1],p[2]];tubo(g,l(A,.05),l(B,.03),.011,color);tubo(g,l(A,.05),l(C,.015),.009,color);tubo(g,l(F,.035),l(E,.05),.013,color)}
  for(const[a,b,r]of[[B,C,.017],[B,F,.021],[C,D,.017],[F,D,.022]])tubo(g,a,b,r,color);tubo(g,D,[0,.98,.32],.013,'#33363a');tubo(g,[-.06,.98,.34],[.06,.98,.34],.014,'#222222');
  for(const s of[-1,1]){tubo(g,[s*.06,.98,.34],[s*.27,1.01,.27],.012,'#222222');tubo(g,[s*.17,1.0,.3],[s*.28,1.012,.265],.018,'#101010');tubo(g,[s*.15,.98,.34],[s*.25,.975,.33],.005,'#c9ced3');pon(g,caja(.09,.02,.07),'#222222',s*.14,.29+s*.13,-.06+s*.08);tubo(g,[s*.075,.29,-.06],[s*.085,.29+s*.13,-.06+s*.08],.01,'#8b9095')}
  const pl=new THREE.TorusGeometry(.085,.008,4,22);pl.rotateY(Math.PI/2);pon(g,pl,'#7d8287',.05,.29,-.06);tubo(g,[.05,.37,-.06],[.05,.375,-.52],.005,'#33363a');tubo(g,[.05,.21,-.06],[.05,.3,-.52],.005,'#33363a');pon(g,cil(.04,.04,.03),'#6c7176',.05,.34,-.52).rotation.z=Math.PI/2;
  tubo(g,C,[0,.92,-.24],.013,'#aab0b5');const si=pon(g,suave(.09,12,8),'#19191b',0,.94,-.25,.8,.3,1.3);si.rotation.x=.04;pon(g,suave(.03,8,6),'#fff7df',0,.9,.42);pon(g,suave(.024,8,6),'#c11a12',0,.76,-.27);
  if(piloto)jinete(tipo,g,[1.03,-.22],[.225,1.03,.275],[[-.13,.24,-.12],[.13,.5,.04]],.42,'#3b7d4f');
  return conRuedas(g,.34,[.55,-.52],rueda(.34,.02,false))};

 const VARIOS=[['hombre','#2d6a9f','#34425c'],['mujer','#c22f4a','#c22f4a'],['hombre','#5d7a44','#6b5a45'],['mujer','#e0c04a','#3d4a6b'],['hombre','#d9d5cc','#2b2b2f'],['mujer','#4f8f8a','#2f2f38']];
 const grupos=[];
 const grupo=(piezas,n,clase)=>{const mallas=piezas.map(p=>{const m=new THREE.InstancedMesh(p.g,clase==='moto'||clase==='bici'?brillante:material,n);m.frustumCulled=false;m.visible=false;m.receiveShadow=true;escena.add(m);return m});const g={piezas,mallas,clase,lista:[]};grupos.push(g);return g};
 const nuevo=(g,extra)=>{const a={g,i:g.lista.length,v:null,fase:Math.random()*6,...extra};g.lista.push(a);return a};
 const agentes=[];
 VARIOS.slice(0,3).forEach(([t,a,b],i)=>{const g=grupo(gente(t,a,b),3,'gente');
  agentes.push(nuevo(g,{vel:.9+i*.08,esc:1,lado:1.25,radio:.3}));
  /* parejas y niños: van junto a otro */
  const lider=nuevo(g,{vel:1,esc:1,lado:-1.25,radio:.3});agentes.push(lider);
  agentes.push(nuevo(g,{vel:1,esc:i%2?.62:.95,lado:-1.25,radio:.3,junto:lider,sep:i%2?.6:.75}))});
 [['#b58252','#6b4526'],['#e8e2d6','#8a7a66']].forEach(([a,b],i)=>{const an=animal(1,a,b,false),g=grupo(an.piezas,1,'animal');agentes.push(nuevo(g,{nombre:'el perrito',vel:1,esc:.95+i*.12,lado:i%2?1:-1,radio:.3}))});
 [['#d88a32','#a35f1a']].forEach(([a,b])=>{const an=animal(1,a,b,true),g=grupo(an.piezas,1,'animal');agentes.push(nuevo(g,{nombre:'el gatito',vel:.5,esc:.7,lado:-1.6,radio:.2}))});
 /* Linda: la única que se puede adoptar; de dónde está y qué hace se ocupa adopta.js */
 const laLinda=(()=>{const an=animal(1,'#d6b183','#6d5644',false),g=grupo(an.piezas,1,'animal'),q=nuevo(g,{nombre:'Linda',linda:true,fija:true,vel:.95,esc:.8,lado:1,radio:.25,mote:['🐶','Linda']});agentes.push(q);return q})();
 /* una sola moto y una sola bici; la moto a veces aparca y su piloto se da un paseo */
 const gMoto=grupo(moto('#b3261e','hombre',true),1,'moto'),gSola=grupo(moto('#b3261e','hombre',false),1,'moto'),gPie=grupo(gente('hombre','#2f3b47','#2b2b2f'),1,'gente');
 const piloto={g:gPie,i:0,fase:0,esc:1,v:true,fuera:true},laMoto=nuevo(gMoto,{vel:5,esc:1,lado:1,radio:.4,color:'#b3261e',rodado:true,marcha:30});agentes.push(laMoto);gSola.lista.push({});gPie.lista.push(piloto);
 let laBici=null;{const g=grupo(bici('#2e7d5b','mujer',true),1,'bici');laBici=nuevo(g,{vel:3,esc:1,lado:1,radio:.3,color:'#2e7d5b',rodado:true});agentes.push(laBici)}

 /* personas de verdad: llegan de una en una después de empezar y sustituyen a los muñecos sencillos */
 const cambiarMalla=(g,otra)=>g.mallas.forEach((m,k)=>{m.geometry=otra[k].g});
 linda(THREE).then(f=>{f.grupo.visible=false;escena.add(f.grupo);laLinda.figura=f;laLinda.talla=1}).catch(e=>console.warn('linda',e));
 (async()=>{const peatones=agentes.filter(a=>a.g.clase==='gente'),ids=['h1','h3','m2','m3','m1','n1','h2','h4','n2'];
  const traer=async(q,id)=>{try{const f=await humano(THREE,id);f.grupo.visible=false;escena.add(f.grupo);q.figura=f;q.persona=id;q.talla=1}catch(e){console.warn('persona',id,e)}await new Promise(r=>setTimeout(r,120))};
  for(const[i,q]of peatones.entries())await traer(q,ids[i%ids.length]);await traer(piloto,'h5');
  for(const[i,q]of agentes.filter(a=>a.nombre==='el perrito').entries())try{const f=await perro(THREE,'p'+(i+1));f.grupo.visible=false;escena.add(f.grupo);q.figura=f;q.talla=1;q.mote=f.alto<.7?['🐶','Perrito']:['🐕','Perro']}catch(e){console.warn('perro',e)}
  for(const[i,q]of agentes.filter(a=>a.nombre==='el gatito').entries()){const f=gato(THREE,i?{pelo:'#8d8d92',oscuro:'#55555c',claro:'#e9e9ea'}:{});f.grupo.visible=false;escena.add(f.grupo);q.figura=f;q.talla=1.05;q.mote=i?['🐈','Gato gris']:['🐱','Gato rubio']}
  for(const[q,id,clase,sola]of[[laMoto,'h5','moto',gSola.piezas],[laBici,'m4','bici',bici('#2e7d5b','mujer',false)]])try{const f=await jineteReal(THREE,id,clase,q.color);f.grupo.visible=false;escena.add(f.grupo);cambiarMalla(q.g,sola);q.jinete=f}catch(e){console.warn('jinete',e)}
 })();
 /* turnos: a cada uno le toca salir o quedarse en casa según la hora */
 const orden=[.02,.55,0,.3,.75,0,.42,.9,0];let turnoT=0;const turnos=ya=>{if(!ya&&turnoT>0)return;turnoT=2;const h=hora?hora():12,k=aforo(h);let i=0;for(const q of agentes){if(q.g.clase==='gente'){const n=i++;q.duerme=q.junto?/^n/.test(q.persona||(n===5||n===8?'n1':'')) &&!ninos(h):orden[n%9]>=k}else if(q.nombre==='el perrito')q.duerme=(q.lado>0?.25:.6)>=k;else if(q.rodado)q.duerme=(q.jinete&&q===laMoto?.35:.5)>=k}};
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
  while(q.d>L||q.d<0){const sig=q.s+q.dir;if(sig<0||sig>p.length-2||!q.fija&&despejada(q.v,sig)){if(q.rodado&&(q.v.oneway||q.baja)){q.parar=true;return false}q.dir=-q.dir;q.d=Math.max(0,Math.min(L,q.d));break}const resto=q.d>L?q.d-L:-q.d;q.s=sig;a=p[sig];b=p[sig+1];L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;q.d=q.dir>0?resto:L-resto}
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
 const soltar=q=>{if(q.cuerpo){q.x=q.cuerpo.x;q.z=q.cuerpo.z;q.cuerpo=null}};
/* sombra de contacto de cada figura, inclinada como el suelo */
 const S=sombra(THREE),som=new THREE.InstancedMesh(S.geo,S.mat,24),oS=new THREE.Object3D();som.count=0;som.frustumCulled=false;som.layers.set(1);som.renderOrder=1;escena.add(som);
 const asentar=q=>{if(q.sm===undefined){if(som.count>=24)return;q.sm=som.count++}if(q.fuera||!q.v){som.setMatrixAt(q.sm,cero);return}if(q.linda&&q.figura){/* la suya se inclina con la cuesta */som.setMatrixAt(q.sm,cero);const y=q.yv??q.yaw??0,s=Math.sin(y)*.2,c=Math.cos(y)*.2,h=(x,z)=>heightAt(q.x+x,q.z+z);q.figura.sombra.rotation.set(-Math.atan2(h(s,c)-h(-s,-c),.4),0,Math.atan2(h(c,-s)-h(-c,s),.4));return}
  const A=q.rodado?.75:q.nombre?.5:.72,L=q.rodado?2.1:q.nombre?1.05:.62,e=.4,cx=q.cuerpo?q.cuerpo.x:q.x,cz=q.cuerpo?q.cuerpo.z:q.z,h=heightAt(cx,cz);oS.position.set(cx,h+.45,cz);oS.rotation.set(-Math.atan2(heightAt(q.x,q.z+e)-heightAt(q.x,q.z-e),e*2),0,Math.atan2(heightAt(q.x+e,q.z)-heightAt(q.x-e,q.z),e*2),'XZY');oS.rotateY(q.yaw||0);oS.scale.set(A*q.esc,1,L*q.esc);oS.updateMatrix();som.setMatrixAt(q.sm,oS.matrix)};
 const ojo={x:0,z:0},Vr=[];let paso=0,cicloVisual=0;
 const pintar=q=>{/* nadie se mete en las fachadas */if(aparta&&q.v&&!q.fuera&&Number.isFinite(q.x)){const p=aparta(q.x,q.z,q.rodado?.42:q.nombre?.2:.27);q.x=p[0];q.z=p[1]}/* sin sitio válido todavía: se queda oculto y se le busca otro */q.pieza=false;if(q.v&&!q.fuera&&!(Number.isFinite(q.x)&&Number.isFinite(q.z))){if(q===piloto)q.fuera=true;else q.v=null}/* mientras no llega su figura no se dibuja nada: nada de muñecos antiguos */const g=q.g,fig=q.figura||q.jinete;if(!fig&&g.clase!=='sola'){g.mallas.forEach(m=>m.setMatrixAt(q.i,cero));if(q.sm!==undefined)som.setMatrixAt(q.sm,cero);return}asentar(q);if(q.fuera||!q.v){if(fig)fig.grupo.visible=false;g.mallas.forEach(m=>m.setMatrixAt(q.i,cero));return}
  /* Los agentes lejanos siguen su lógica de movimiento y colisiones, pero su pose visual se cocina cada cuatro cuadros. Al acercarse, recuperan la actualización completa inmediatamente. */
  if(cicloVisual%4!==0&&Math.hypot(q.x-ojo.x,q.z-ojo.z)>30)return;
  const T_=!!(q.trapo&&q.trapo.activa);if(T_)q.golpe=0;const come=q.mimo&&q.mimo!=='caricia'&&!q.figura,salta=q.mimo==='caricia'&&!q.figura?Math.abs(Math.sin(q.t*7))*.07:0;
  const cae=q.golpe>0?Math.sin(q.golpe*9)*q.golpe*.6:0;/* 0 = de pie, 1 = tumbado: cae deprisa (acelerando) y se levanta más despacio */
  let tumbado=0;if(q.caida>0&&!T_){const t=CAIDA-q.caida;tumbado=t<.45?(t/.45)**2:q.caida<1?(q.caida)**1.5:1}
  o.position.set(q.x,heightAt(q.x,q.z)+.42+salta+tumbado*.16,q.z);if(q.nombre){const d=Math.atan2(Math.sin((q.yaw||0)-(q.yv??q.yaw??0)),Math.cos((q.yaw||0)-(q.yv??q.yaw??0)));q.yv=(q.yv??q.yaw??0)+d*Math.min(1,paso*7)}o.rotation.set(come?.22+Math.sin(q.t*9)*.06:cae,q.nombre?q.yv:q.yaw,cae*.5+tumbado*1.5*(q.lado_caida||1),'YXZ');o.scale.setScalar(q.talla||q.esc);
  if(q.rodado&&!tumbado){const sx=Math.sin(q.yaw)*.6,sz=Math.cos(q.yaw)*.6;o.rotation.x-=Math.atan2(heightAt(q.x+sx,q.z+sz)-heightAt(q.x-sx,q.z-sz),1.2)}
  const c=q.cuerpo;if(c){/* la figura sigue al cuerpo rígido y al final se incorpora */
   qf.set(c.q.x,c.q.y,c.q.z,c.q.w);v.set(0,-c.hy,0).applyQuaternion(qf).add(v2.set(c.x,c.y,c.z));
   const k=q.caida<1?1-Math.max(0,q.caida):0;o.quaternion.setFromEuler(eu.set(0,q.yaw,0,'YXZ'));o.quaternion.slerpQuaternions(qf,qe.copy(o.quaternion),k);o.position.lerpVectors(v,v2.set(c.x,c.y-c.hy,c.z),k)}
  o.updateMatrix();
  if(fig){const G=fig.grupo,lejos=centro?Math.hypot(q.x-ojo.x,q.z-ojo.z):0;G.visible=lejos<95&&!(q.jinete&&q.aparcada!==undefined);G.position.copy(o.position);G.quaternion.copy(o.quaternion);
   /* de lejos se mueven menos veces por segundo, y detrás de la cámara nada */
   if(q.figura){q.dtf=(q.dtf||0)+paso;fig.suelo=lejos<16&&!q.nombre?suelo:null;fig.charla=q.hablando?!!q.hablando.voz:!!q.quieto&&(!!q.junto||agentes.some(a=>a.junto===q));if(G.visible&&(lejos<22||T_||(q.vez=(q.vez||0)+1)%3===0)){fig.animar(Math.min(.12,q.dtf),q.quieto||q.caida>0?0:q===piloto?1.3:q.vel*1.15,null);q.dtf=0}
    /* al caer: brazos por delante y piernas encogidas; al levantarse, apoya las manos y se incorpora */
    if(q.jugando&&q.jugando.pose&&fig.partes)q.jugando.pose(q,fig,paso);if(q.pedrada){/* se toca donde le ha dado, se vuelve hacia quien fue y le amenaza con el puño en alto */const G=q.pedrada,M=fig.manos,E=fig.alto/1.75,T=G.t+=paso,s=G.s[1],k=Math.min(1,T/.25)*Math.min(1,Math.max(0,(2.3-T)/.3)),vl=q.vl||(q.vl=new THREE.Vector3()),vm=q.vm||(q.vm=new THREE.Vector3());M.L=k>.02?vl.set((s[0]+.02*Math.sin(T*9))*E,(s[1]+.03*Math.sin(T*11))*E,s[2]*E):null;fig.encorva=(s[1]<1.15?.35:.12)*k;if(T>1.7){M.R=vm.set((-.27+.07*Math.sin(T*13))*E,(1.83+.08*Math.cos(T*13))*E,.2*E);fig.agarre.R='puno';fig.cabeceo=-.06+.05*Math.sin(T*13)}else fig.cabeceo=.3*k;if(T>4.8){M.R=M.L=null;fig.agarre.R='suelta';fig.cabeceo=0;fig.encorva=0;q.pedrada=null}}if(q.tapa>0){q.tapa-=paso;const M=fig.manos;M.R=(q.vm||(q.vm=new THREE.Vector3())).set(-.03,1.6*(fig.alto/1.75),.24);fig.cabeceo=.35;if(q.tapa<=0){M.R=null;fig.cabeceo=0}}if(q.paso_>0&&fig.partes)traspie(fig.partes,1-Math.max(0,q.paso_),q.ex,q.ez,q.yaw,q.i);if(q.caida>0&&!T_&&fig.partes){const M=fig.partes,sube=Math.max(0,1-Math.abs(q.caida-.5)*2),k=Math.max(0,tumbado*(1-sube)),l=q.i%2?1:-1;M.brazos.forEach((e,i)=>{e.rotation.x=-1.3*k-.7*sube;e.rotation.z=(i?1:-1)*(.75*k)});M.codos.forEach(e=>e.rotation.x=-.7*k-.3*sube);M.piernas.forEach((e,i)=>e.rotation.x=-(i?.75:.3)*k-(i?1.35:.5)*sube);M.rodillas.forEach((e,i)=>e.rotation.x=(i?1.0:.45)*k+(i?1.5:1.7)*sube);M.cuerpo.rotation.x=.5*sube;M.cuerpo.position.y=-.38*sube}
    g.mallas.forEach(m=>m.setMatrixAt(q.i,cero));return}}
  q.pieza=true;g.piezas.forEach((p,k)=>{if(!p.eje){g.mallas[k].setMatrixAt(q.i,o.matrix);return}
   P.copy(o.matrix).multiply(T.makeTranslation(p.eje.x,p.eje.y,p.eje.z)).multiply(R.makeRotationX(p.gira?(q.andado||0)/p.gira%6.28318:Math.sin(q.fase+p.fase)*p.amp*(q.quieto?0:1)));g.mallas[k].setMatrixAt(q.i,P)})};
 /* juegos: la pelota (la trae), sentarse y dar la pata, rodar, seguirte, y para los gatos el ovillo y la pluma */
 let bolaJ=null;const pelotaJ=c=>{if(!bolaJ){bolaJ=new THREE.Mesh(new THREE.SphereGeometry(.05,14,10),new THREE.MeshLambertMaterial({color:0xd8e04a}));bolaJ.castShadow=true;escena.add(bolaJ)}bolaJ.material.color.set(c);bolaJ.visible=true;return bolaJ};
 const corre=(q,x,z,v,dt)=>{const ex=x-q.x,ez=z-q.z,l=Math.hypot(ex,ez);if(l<.12)return true;const k=Math.min(l,v*dt)/l,nx=q.x+ex*k,nz=q.z+ez*k;q.yaw=Math.atan2(ex,ez);if(libre&&!libre(q.x,q.z,nx,nz))return true;q.x=nx;q.z=nz;q.quieto=false;q.vel=v;return l<.3};
 /* contento: lo que hace un animal después de comer, beber, dejarse querer o jugar. Cada paso, su gesto y lo que dura */
 const ALEGRE={/* Linda, más cariñosa: más lametones y más barriga */linda:{comida:[['lame',4],['salta',1.9],['panza',3],['ladra',1.2]],agua:[['sacude',1.1],['lame',4],['pata',2.4]],caricia:[['lame',4],['panza',4],['mimo',2.6],['salta',1.9]],juego:[['salta',1.9],['lame',4],['panza',3],['gira',1.5]]},perro:{comida:[['lame',3.4],['gira',1.5],['ladra',1.3],['salta',1.9]],agua:[['sacude',1.1],['lame',3.2],['reverencia',1.3],['ladra',1.2]],caricia:[['panza',3],['lame',3],['salta',1.9]],juego:[['salta',1.9],['lame',3],['gira',1.5]]},gato:{comida:[['aseo',3],['frota',3.2],['ladra',1.6]],agua:[['lame',3],['frota',3],['amasa',2]],caricia:[['frota',3],['panza',3],['amasa',2.4]],juego:[['salta',1.6],['lame',3],['frota',3]]}},RATO={perro:['ladra','salta','gira','reverencia','sacude','pata','panza'],gato:['ladra','frota','amasa','aseo','panza','salta']};let alRuido=null,alLamer=null;
 const alegre=(q,k)=>{q.calma??=q.vel;q.mimo=null;q.pausa=null;const ga=q.nombre==='el gatito',L=ALEGRE[ga?'gato':q.linda?'linda':'perro'];q.juego={modo:'alegre',gato:ga,fase:0,t:0,i:0,veces:1,dur:20,pasos:Array.isArray(k)?k:L[k]||L.juego}};
 /* un gesto alegre junto al jugador */const gestoAlegre=(q,g,t,dt,dx,dz,d,x,z,s)=>{const f=q.figura,J=q.juego;q.quieto=true;if(f)f.gesto=g;if(g==='gira'){q.yaw+=dt*(J.gato?5:6.4);q.quieto=false;q.vel=J.gato?.5:.9;return}
  if(g==='frota'){/* da vueltas rozándose con las piernas */const a=J.a0??=Math.atan2(q.x-x,q.z-z),b=a+t*1.15,R=.36,nx=x+Math.sin(b)*R,nz=z+Math.cos(b)*R;if(d>.75&&t<1.2){corre(q,x-dx/d*.4,z-dz/d*.4,1.3,dt);J.a0=Math.atan2(q.x-x,q.z-z)-t*1.15;return}q.x=nx;q.z=nz;q.yaw=b+Math.PI/2;q.quieto=false;q.vel=.42;return}
  if(g==='lame'){const p1=f&&f.alto<.7,D=J.gato?.62:(p1?.44:.73);if(f&&!J.gato)f.sube=p1?.9:.55;if(!J.lam){J.lam=1;if(alLamer)alLamer(q,s)}if(d>D+.12&&t<1){corre(q,x-dx/d*D,z-dz/d*D,2,dt);if(f)f.gesto=null;return}const l=d||1;q.x+=(x-dx/l*D-q.x)*Math.min(1,dt*5);q.z+=(z-dz/l*D-q.z)*Math.min(1,dt*5)}else{J.lam=0;if(g==='panza'&&q.linda&&d<.86){/* se aparta un poco antes de tumbarse, para no quedar debajo de los pies */const l=d||1,nx=q.x-dx/l*dt*1.2,nz=q.z-dz/l*dt*1.2;if(!libre||libre(q.x,q.z,nx,nz)){q.x=nx;q.z=nz}}}q.yaw=Math.atan2(dx,dz)};
 let alIrse=null;const conmigo=(q,s=q.linda?60:26)=>{q.calma??=q.vel;q.mimo=null;q.pausa=null;const p=q.propio&&q.propio();if(p){q.juego=p;return}q.juego={modo:'sigue',gato:q.nombre==='el gatito',fase:0,t:0,veces:1,dur:s}};
 const jugando=(q,dt,x,z)=>{const J=q.juego,f=q.figura;q.calma??=q.vel;J.t+=dt;const dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz),mira=()=>{q.quieto=true;q.yaw=Math.atan2(dx,dz)};
  if(J.modo==='pelota'){const b=pelotaJ(J.gato?'#c8456a':'#d8e04a');if(J.fase===0){mira();if(f)f.gesto=J.gato?'acecha':null;b.position.set(x+Math.sin(J.r)*.3,suelo(x,z)+1.15,z+Math.cos(J.r)*.3);if(J.t>.7){let L=J.gato?3.4:6.5;while(L>1&&libre&&!libre(x,z,x+Math.sin(J.r)*L,z+Math.cos(J.r)*L))L-=.5;J.de=[x,z];J.a=[x+Math.sin(J.r)*L,z+Math.cos(J.r)*L];J.fase=1;J.t=0;J.dur=.45+L*.09;if(J.pii)J.pii('lanza')}}
   else if(J.fase===1){const k=Math.min(1,J.t/J.dur),bx=J.de[0]+(J.a[0]-J.de[0])*k,bz=J.de[1]+(J.a[1]-J.de[1])*k,rb=k<.7?0:Math.abs(Math.sin((k-.7)*21))*.16*(1-k);b.position.set(bx,suelo(bx,bz)+.05+(1-k)*1.1*(k<.7?1:.0)+Math.sin(Math.min(1,k/.7)*Math.PI)*.8+rb,bz);b.rotation.x+=dt*9;if(f)f.gesto=null;if(corre(q,J.a[0],J.a[1],J.gato?3.4:4.6,dt)&&k>=1){J.fase=J.gato?3:2;J.t=0;if(J.pii)J.pii('coge')}}
   else if(J.fase===2){const s=Math.sin(q.yaw),c=Math.cos(q.yaw);b.position.set(q.x+s*.42*(q.esc||1),suelo(q.x,q.z)+.36,q.z+c*.42*(q.esc||1));if(corre(q,x-Math.sin(J.r)*-.9,z+Math.cos(J.r)*.9,3.4,dt)||d<1.1){J.fase=4;J.t=0}}
   else if(J.fase===3){/* el gato la zarandea */q.quieto=true;if(f)f.gesto='zarpa';const s=Math.sin(q.yaw),c=Math.cos(q.yaw),g=Math.sin(J.t*8)*.09;b.position.set(q.x+s*.3+c*g,suelo(q.x,q.z)+.05,q.z+c*.3-s*g);if(J.t>2.6){J.fase=4;J.t=0;J.r+=Math.random()*1.6-.8}}
   else{mira();if(f)f.gesto=J.gato?'sienta':null;b.position.set(q.x+Math.sin(q.yaw)*.45,suelo(q.x,q.z)+.05,q.z+Math.cos(q.yaw)*.45);if(J.t>1.1){if(--J.veces<=0)fin(q);else{J.fase=0;J.t=0}}}}
  else if(J.modo==='suya'){/* lo que hace Linda por su cuenta (adopta.js) */q.quieto=true;J.mueve(q,J,dt,{x,z,dx,dz,d,corre,mira,gesto:g=>g==='sienta'||g==='echada'||g==='pata'||g==='mimo'||g==='panza'?(mira(),f&&(f.gesto=g)):gestoAlegre(q,g,J.t-(J.r0||0),dt,dx,dz,d,x,z,2)})}
  else if(/^(sienta|rueda|zarpa|pata|panza)$/.test(J.modo)){mira();if(f)f.gesto=J.modo;if(J.t>J.dur)fin(q)}
  else if(J.modo==='pluma'){/* lo lleva pluma.js */q.quieto=true;q.vel=0;if(J.mueve)J.mueve(q,J.t,dt);if(J.t>J.dur){if(f)f.ojea=null;fin(q)}}
  else if(J.modo==='huye'){if(f)f.gesto=null;const l=d||1;let hecho=false;for(const g of[0,.7,-.7,1.4,-1.4]){const a=Math.atan2(-dx/l,-dz/l)+g,ox=q.x,oz=q.z;corre(q,q.x+Math.sin(a)*2,q.z+Math.cos(a)*2,3.8,dt);if(Math.hypot(q.x-ox,q.z-oz)>.01){hecho=true;break}}if(J.t>J.dur||d>12||!hecho)fin(q)}
  else if(J.modo==='espera'){/* te ha visto venir: se para y te mira */mira();if(f)f.gesto=J.t>1.8&&J.t%11>1.8?'sienta':null;if(J.t>J.dur||d>30)fin(q)}
  else if(J.modo==='vete'){/* se despide y vuelve a lo suyo */if(J.t<1.1){mira();if(f)f.gesto='mimo'}else{if(f)f.gesto=null;const a=J.rumbo??=Math.atan2(-dx,-dz)+Math.random()*1.2-.6;if(corre(q,q.x+Math.sin(a)*2,q.z+Math.cos(a)*2,J.gato?1.1:1.5,dt)&&!((J.gira=(J.gira||0)+1)>8))J.rumbo+=1.1;if(J.t>J.dur||J.gira>8)fin(q)}}
  else if(J.modo==='alegre'){const p=J.pasos[J.i];gestoAlegre(q,p[0],J.t,dt,dx,dz,d,x,z,p[1]);if(J.t>p[1]){J.t=0;J.a0=undefined;if(++J.i>=J.pasos.length||d>8){if(f)f.gesto=null;q.vel=q.calma;conmigo(q)}}}
  else if(J.modo==='sigue'){if(f)f.gesto=null;if(d>(J.va?1.35:1.9)){J.va=d>1.5;corre(q,x-dx/d*1.1,z-dz/d*1.1,Math.min(5,.9+d*.9),dt)}else{J.va=false;/* mientras espera no está quieto: ladra, brinca, pide la pata, se revuelca */J.rt=(J.rt??2)-dt;if(J.rt<0){const L=RATO[J.gato?'gato':'perro'];J.rg=J.rg?null:L[Math.random()*L.length|0];J.r0=J.t;J.a0=undefined;J.rt=J.rg?1.5+Math.random()*1.6:2.5+Math.random()*3}if(J.rg)gestoAlegre(q,J.rg,J.t-J.r0,dt,dx,dz,d,x,z,2);else{mira();if(f)f.gesto=J.t%9>5?'sienta':null}}if(J.t>J.dur||d>30)fin(q)}
  q.v=q.v||{points:[[q.x,q.z],[q.x+1,q.z]],kind:'footway'}};
 const fin=(q,corta)=>{const J=q.juego;if(!corta&&J&&/^(pelota|sienta|rueda|zarpa|pata|panza|pluma|espera)$/.test(J.modo)){/* después de jugar se queda contigo un ratito */if(bolaJ)bolaJ.visible=false;if(q.figura)q.figura.gesto=null;if(J.modo!=='espera')return alegre(q,'juego');if(q.propio&&(q.juego=q.propio())){q.vel=q.calma;return}}if(!corta&&J&&J.modo==='sigue'){if(alIrse)alIrse(q);q.juego={modo:'vete',gato:J.gato,fase:0,t:0,dur:7};return}if(q.figura){q.figura.gesto=null;q.figura.ojea=null}q.vel=q.calma;q.juego=null;if(bolaJ)bolaJ.visible=false;q.quieto=true;/* vuelve a su camino desde donde está */q.vuelve=[q.x,q.z]};
 return{
  /* jugar con un perro o un gato */jugar(q,modo,r,pii,cuanto,mueve){if(q.juego)fin(q,1);q.mimo=null;q.pausa=null;q.juego={modo:modo==='ovillo'?'pelota':modo,gato:q.nombre==='el gatito',fase:0,t:0,veces:3,dur:cuanto||(modo==='sigue'?75:modo==='rueda'?5:modo==='panza'?7:6),r,pii,mueve}},
  moto,bici,jinete:jineteReal,
  /* la moto que circula: distancia, velocidad y lado, para oírla */
  motoCerca(x,z,rumbo){const q=laMoto;if(!q.v||q.fuera||q.aparcada!==undefined||q.x===undefined)return null;const dx=q.x-x,dz=q.z-z,d=Math.hypot(dx,dz);return{d,x:q.x,z:q.z,v:q.quieto?0:q.vel,lado:-(dx*Math.cos(rumbo)-dz*Math.sin(rumbo))/Math.max(4,d)}},
  ocultar(){agentes.forEach(soltar);for(const q of[...agentes,piloto])for(const f of[q.figura,q.jinete])if(f)f.grupo.visible=false;grupos.forEach(g=>g.mallas.forEach(m=>m.visible=false));som.visible=false;centro=null},
  cuadro(dt,x,z){paso=dt;cicloVisual++;ojo.x=x;ojo.z=z;
   /* parada de la moto: queda aparcada, el piloto va andando y vuelve */
   {const q=laMoto;if(q.v&&!q.fuera){
     if(q.aparcada===undefined){q.marcha-=dt;if((q.marcha<=0||q.parar)&&!(q.caida>0)){q.aparcada=0;q.parar=false}}
     else{q.aparcada+=dt;const t=q.aparcada,ida=Math.min(1,t/6),vuelta=Math.max(0,(t-10)/6),k=Math.max(0,ida-vuelta),dx=Math.sin(q.yaw),dz=Math.cos(q.yaw);
       const px=q.x+dz*.8+dx*k*5,pz=q.z-dx*.8+dz*k*5,ok=!libre||libre(q.x,q.z,px,pz);if(ok){piloto.x=px;piloto.z=pz}else{piloto.x=q.x;piloto.z=q.z}
       piloto.yaw=q.yaw+(t>10?Math.PI:0);piloto.quieto=t>6&&t<10;piloto.fase+=piloto.quieto?0:dt*4.5;piloto.fuera=false;
       if(t>16){q.aparcada=undefined;q.marcha=25+Math.random()*25;piloto.fuera=true;if(q.baja||q.v.oneway){const s=q.v.points,fin=q.dir>0?s.length-2:0;if(q.s===fin)q.marcha=0}else if(Math.random()<.3)q.dir=-q.dir}}}
    else piloto.fuera=true;
    const sola=q.aparcada!==undefined&&!q.fuera;gSola.lista[0]=q;gMoto.mallas.forEach(m=>m.visible=!sola);gSola.mallas.forEach(m=>m.visible=sola);
    if(sola){o.position.set(q.x,heightAt(q.x,q.z)+.42,q.z);o.rotation.set(0,q.yaw,.12,'YXZ');o.scale.setScalar(1);o.updateMatrix();gSola.piezas.forEach((p,k)=>gSola.mallas[k].setMatrixAt(0,p.eje?P.copy(o.matrix).multiply(T.makeTranslation(p.eje.x,p.eje.y,p.eje.z)):o.matrix))}
    pintar(piloto)}
if(!centro||Math.hypot(x-centro.x,z-centro.z)>15){const primera=!centro;buscar(x,z);if(primera){turnos(true);agentes.forEach(q=>{if(q.fija)return;q.fuera=false;if(!q.junto&&!q.duerme)colocar(q,x,z,true)});grupos.forEach(g=>g.mallas.forEach(m=>m.visible=true))}}
   turnoT-=dt;turnos();for(const q of agentes){
     /* caído: manda el cuerpo articulado hasta que se pone de pie; luego se sacude y vuelve poco a poco a su camino */
     if(q.trapo&&q.trapo.activa){if(q.fuera||!q.figura){q.trapo.parar();q.caida=0}else{const fin=q.trapo.cuadro(dt);q.x=q.trapo.x;q.z=q.trapo.z;q.quieto=true;if(q.trapo.fase!=='cae')q.yaw=q.trapo.yaw;if(fin){q.caida=0;q.sacude=1.7;q.vuelve=[q.x,q.z]}pintar(q);continue}}
     if(q.sacude>0){q.sacude-=dt;const M=q.figura.manos,s=Math.sin(q.sacude*17)*.07;M.R=(Vr[0]||=new THREE.Vector3()).set(-.17,.78+s,.17);M.L=(Vr[1]||=new THREE.Vector3()).set(.17,.78-s,.17);q.figura.cabeceo=.5;if(q.sacude<=0){M.R=M.L=null;q.figura.cabeceo=0}q.quieto=true;q.x=q.vuelve[0];q.z=q.vuelve[1];pintar(q);continue}
     /* parado hablando: mira a quien tiene delante */
     if(q.jugando&&q.v&&!(q.caida>0)){q.jugando.mueve(q,dt);pintar(q);continue}
     if(q.pedrada&&q.v&&!(q.caida>0)){q.quieto=true;const e=Math.atan2(q.pedrada.x-q.x,q.pedrada.z-q.z)-(q.yaw||0),w=Math.atan2(Math.sin(e),Math.cos(e));if(q.pedrada.t>.7)q.yaw=(q.yaw||0)+w*Math.min(1,dt*6);if(q.pedrada.t>4.6)q.prisa=2;pintar(q);continue}
     if(q.hablando&&q.v&&!(q.caida>0)&&!(q.prisa>0)&&!(q.paso_>0)&&!(q.golpe>0)){if(q.lejos_){q.x+=q.lejos_[0];q.z+=q.lejos_[1];q.lejos_=null;q.movio=true}const ir=q.hablando.ir;if(ir){q.movio=true;const ex=ir[0]-q.x,ez=ir[1]-q.z,l=Math.hypot(ex,ez),k=Math.min(l,dt*1.45),nx=q.x+ex/(l||1)*k,nz=q.z+ez/(l||1)*k;if(l<.2||(ir[2]=(ir[2]||0)+dt)>14||libre&&!libre(q.x,q.z,nx,nz)){q.hablando.ir=null}else{q.x=nx;q.z=nz;const d=Math.atan2(ex,ez)-(q.yaw||0);q.yaw=(q.yaw||0)+Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*6);const v0=q.vel;q.vel=1.45;q.quieto=false;q.espera=0;q.fase+=dt*1.45*4.5;pintar(q);q.vel=v0;continue}}const c=q.hablando.con,ox=c==='yo'?x:c.x,oz=c==='yo'?z:c.z,d=Math.atan2(ox-q.x,oz-q.z)-(q.yaw||0);q.yaw=(q.yaw||0)+Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*5);q.quieto=true;q.espera=0;pintar(q);continue}
     /* al terminar de hablar vuelve andando a su camino, sin saltos */if(q.movio&&!q.hablando){q.movio=false;q.vuelve=[q.x,q.z]}
     if(q.junto){/* los acompañantes siguen a su pareja; si están en el suelo, se quedan donde cayeron (sin recorrido propio) */const l=q.junto;if(q.caida>0){}else if(!l.v){q.v=null}else if(q.duerme&&(!q.v||Math.hypot(q.x-x,q.z-z)>28&&!seVe(x,z,q.x,q.z))){q.v=null}else{q.v=l.v;q.yaw=l.yaw;const px=l.x+Math.cos(l.yaw)*q.sep,pz=l.z-Math.sin(l.yaw)*q.sep,ok=!libre||libre(l.x,l.z,px,pz);q.x=ok?px:l.x-Math.sin(l.yaw)*q.sep;q.z=ok?pz:l.z-Math.cos(l.yaw)*q.sep;q.quieto=l.quieto}}
     else{/* a dormir: se retira cuando nadie le ve */if(q.duerme&&!q.hablando&&!q.juego&&(!q.v||Math.hypot(q.x-x,q.z-z)>28&&!seVe(x,z,q.x,q.z))){if(q===laMoto){piloto.fuera=true;pintar(piloto)}q.v=null;q.aparcada=undefined;pintar(q);continue}
      if(q.prisa>0){q.calma??=q.vel;q.vel=q.calma*2.1;q.prisa-=dt;if(q.prisa<=0)q.vel=q.calma}
      if(q.fija){if(!q.v||q.fuera){pintar(q);continue}if(q.x===undefined)avanzar(q,0)}else if(!q.v||(Math.hypot(q.x-x,q.z-z)>90&&!seVe(x,z,q.x,q.z))){if(!q.fuera||!q.rodado){if(colocar(q,x,z)){q.parar=false;q.aparcada=undefined;if(!q.zona)avanzar(q,0)}}else if(colocar(q,x,z))q.fuera=false;if(!q.v){pintar(q);continue}}
      if(q.aparcada!==undefined||q.parar){q.quieto=true;pintar(q);continue}
      /* se paran si se van a chocar con el muñeco */
      const dx=x-q.x,dz=z-q.z;
      if(q.nombre&&q.figura){const f=q.figura;f.atento=q.juego&&/^(sigue|espera|sienta|pata|suya|vete|alegre)$/.test(q.juego.modo)?1:0;f.feliz=q.mimo||q.juego&&/^(sigue|pelota|sienta|rueda|zarpa|pata|panza|pluma|alegre)$/.test(q.juego.modo)?1:0;if(!f.alLadrar)f.alLadrar=()=>alRuido&&alRuido(q)}if(q.nombre&&q.juego){jugando(q,dt,x,z);pintar(q);continue}
      /* a su aire: se sienta, olfatea, se para a mirar y echa una carrerita */
      if(q.nombre&&!q.mimo&&!(q.prisa>0)){q.humor=(q.humor??3+Math.random()*6)-dt;if(q.humor<0){const r=Math.random(),ga=q.nombre==='el gatito';if(q.pausa){q.pausa=null;q.humor=5+Math.random()*9;if(r<.35){q.calma??=q.vel;q.vel=q.calma*(ga?4.2:2.6);q.brio=1.6+Math.random()*1.6}}else{q.pausa=ga?(r<.5?'sienta':r<.75?'tumba':'nada'):q.linda?(r<.3?'olfatea':r<.55?'sienta':r<.88?'echada':'nada'):(r<.45?'olfatea':r<.8?'sienta':'nada');q.humor=2.5+Math.random()*5}}if(q.brio>0&&(q.brio-=dt)<=0)q.vel=q.calma;if(q.figura)q.figura.gesto=q.pausa&&q.pausa!=='nada'?q.pausa:null;if(q.pausa&&Math.hypot(dx,dz)>2.8){q.quieto=true;pintar(q);continue}}
      /* un animal se queda quieto y mira a quien se le acerca */
      if(q.nombre&&!(q.prisa>0)&&(q.mimo||Math.hypot(dx,dz)<2.8)){q.quieto=true;if(q.figura){q.figura.gesto=q.mimo&&q.t>=(q.tarda||0)?q.mimo==='caricia'?'mimo':'come':null;q.figura.atento=1}/* para que lo acaricien se pone de costado */{const m=Math.atan2(dx,dz)-(q.mimo==='caricia'?Math.PI/2:0),g=Math.atan2(Math.sin(m-q.yaw),Math.cos(m-q.yaw));q.yaw=isFinite(g)?q.yaw+g*Math.min(1,dt*6):m}if(q.mimo){q.t+=dt;if(q.t>q.dura)alegre(q,q.mimo)}pintar(q);continue}
      const sy=Math.sin(q.yaw||0),cy=Math.cos(q.yaw||0),largo=q.rodado?1.8:.55;
      /* no se meten dentro de nadie: ni del muñeco ni de otro que tengan delante */
      const delante=(ox,oz,r)=>{const ex=ox-q.x,ez=oz-q.z,f=ex*sy+ez*cy;return f>0&&f<largo+r&&Math.abs(ex*cy-ez*sy)<q.radio+r};
      q.quieto=!(q.prisa>0)&&delante(x,z,q.rodado?.8:.3)||agentes.some(a=>a!==q&&a.v&&!a.fuera&&a!==q.junto&&a.junto!==q&&delante(a.x,a.z,a.radio))||!!(coche&&coche(q.x+sy*largo,q.z+cy*largo,q.radio*.5)&&!coche(q.x,q.z,q.radio*.5));
      /* si está mucho rato bloqueado, se da la vuelta */
      q.espera=q.quieto?(q.espera||0)+dt:0;/* la moto pita si le cortan el paso */if(q===laMoto&&q.espera>.9&&!q.pitado&&this.pito){q.pitado=true;const m=this.motoCerca(x,z,0);if(m&&m.d<40)this.pito({d:m.d,moto:true})}if(!q.quieto)q.pitado=false;if(q.espera>3){q.dir=-q.dir;q.espera=0;q.quieto=false}
      if(!q.quieto){if(q.zona)pasear(q,dt);else{const s0=q.s,d0=q.d;if(!avanzar(q,dt)&&q.v){q.s=s0;q.d=d0;if(!q.rodado)q.dir=-q.dir;q.quieto=true}}}}
    /* en el suelo: un empujón al principio, quieto y después se levanta */
    if(q.caida>0){q.caida-=dt;q.quieto=true;if(q.cuerpo)q.cuerpo.paso(dt);if(q.caida<=0||q.fuera)soltar(q);if(!q.cuerpo&&q.caida>CAIDA-.35){const nx=q.x+q.ex*dt*2.2,nz=q.z+q.ez*dt*2.2;if(!libre||libre(q.x,q.z,nx,nz)){q.x=nx;q.z=nz}}pintar(q);continue}
    if(q.paso_>0){q.paso_-=dt*1.5;const k=dt*1.1*Math.max(0,q.paso_),nx=q.x+q.ex*k,nz=q.z+q.ez*k;if(!libre||libre(q.x,q.z,nx,nz)){q.x=nx;q.z=nz}q.quieto=true;q.vuelve=[q.x,q.z];pintar(q);continue}
    if(q.vuelve){q.lejos_=[q.vuelve[0]-q.x,q.vuelve[1]-q.z];q.vuelve=null;if(Math.hypot(...q.lejos_)>(q.nombre?45:12))q.lejos_=null}
    if(q.lejos_){const l=Math.hypot(...q.lejos_),k=Math.max(0,l-dt*1.1)/(l||1);q.lejos_=q.lejos_.map(e=>e*k);if(l<.05)q.lejos_=null;else{const[ox,oz]=q.lejos_;q.x+=ox;q.z+=oz;q.fase+=dt*q.vel*4.5;pintar(q);q.x-=ox;q.z-=oz;continue}}
    /* tambaleo después de un golpe */
    if(q.golpe>0){q.golpe-=dt;const nx=q.x+q.ex*dt*2,nz=q.z+q.ez*dt*2;if(!libre||libre(q.x,q.z,nx,nz)){q.x=nx;q.z=nz}}
    if(q.rodado&&!q.quieto)q.andado=(q.andado||0)+dt*q.vel;q.fase+=q.quieto?0:dt*q.vel*(q.g.clase==='animal'?9:4.5)/Math.max(.6,q.esc);pintar(q)}
   /* las figuras por piezas solo se pintan si alguna se usa: casi siempre las sustituye la figura buena y quedaban pintándose a tamaño cero */grupos.forEach(g=>{const n=g===gSola||g.lista.some(q=>q.pieza)?g.mallas[0].instanceMatrix.count:0;for(const m of g.mallas){m.count=n;if(n)m.instanceMatrix.needsUpdate=true}});som.visible=true;som.instanceMatrix.needsUpdate=true},
  ocupa(x,z,r){return agentes.some(a=>a.v&&!a.fuera&&!(a.caida>0)&&Math.hypot(a.x-x,a.z-z)<a.radio+r)},
 /* golpe: personas, motos y bicis caen al suelo y se levantan; los animales se apartan. Devuelve qué era. */
 /* un niño a pie en ese punto */nino(x,z,r=.5){return agentes.some(a=>a.v&&!a.fuera&&!a.rodado&&/^n/.test(a.persona||'')&&Math.hypot(a.x-x,a.z-z)<r+.5)},
 empujar(x,z,ux,uz,v=4,alto=.5){for(const a of agentes){if(!a.v||a.fuera||a.golpe>0||a.caida>0||Math.hypot(a.x-x,a.z-z)>a.radio+.35)continue;/* a los niños no se les empuja ni se les tira: se apartan */if(/^n/.test(a.persona||'')){a.lado=Math.abs(a.lado||1)*(((a.x-x)*uz-(a.z-z)*ux)<0?-1:1);a.prisa=2;continue}if(this.alMal)this.alMal(a,alto<.5?'atropello':'empujon');a.ex=ux;a.ez=uz;if(a.nombre)a.golpe=.6;else if(!a.rodado&&v<3.5&&a.figura){a.paso_=1}else if(!a.rodado&&a.figura){pintar(a);a.caida=99;(a.trapo||(a.trapo=caida(THREE,a.figura,{suelo,libre:(...p)=>!libre||libre(...p)}))).tirar({ux,uz,fuerza:Math.min(8,1.4+v*.5),alto,arriba:v>5?1.4:.35,vx:a.quieto?0:Math.sin(a.yaw)*a.vel,vz:a.quieto?0:Math.cos(a.yaw)*a.vel});if(this.alHerir)this.alHerir(a,alto<.5?2+v*.5:1.1+v*.25)}else{a.caida=CAIDA;a.lado_caida=((ux*Math.cos(a.yaw)-uz*Math.sin(a.yaw))<0?1:-1);
   a.cuerpo=bulto({medio:a.rodado?[.22,.6,.85]:[.24*a.esc,.85*a.esc,.18*a.esc],x:a.x,y:suelo(a.x,a.z),z:a.z,yaw:a.yaw,ux,uz,fuerza:Math.min(7,1.5+v*.45),suelo,libre})}return a.nombre||(a.rodado?'vehiculo':'persona')}return null},
 /* quién está delante de un vehículo, y qué hace al oír el claxon: apartarse hacia su lado y aligerar */
  delante(x,z,ux,uz,l=14){return agentes.filter(q=>{if(!q.v||q.fuera||q.caida>0)return false;const dx=q.x-x,dz=q.z-z,f=dx*ux+dz*uz;return f>.5&&f<l&&Math.abs(dx*uz-dz*ux)<2.4})},
  apartar(x,z,ux,uz){let n=0;for(const q of this.delante(x,z,ux,uz,17)){if(q.aparcada!==undefined)continue;const lat=(q.x-x)*uz-(q.z-z)*ux||.1,s=Math.sign(lat*(-Math.cos(q.yaw||0)*uz-Math.sin(q.yaw||0)*ux))||1;for(const p of[q,q.junto]){if(!p)continue;if(!p.rodado)p.lado=Math.abs(p.lado)*s;p.prisa=3;p.mimo=null;if(this.alMal&&!(p.oyo>performance.now())){p.oyo=performance.now()+2500;this.alMal(p,'pita')}}n++}return n},
  /* luces largas o ráfagas: quien viene de frente se tapa los ojos; quien va de espaldas se vuelve a mirar */
  deslumbrar(x,z,ux,uz){let n=0;for(const q of this.delante(x,z,ux,uz,20)){if(!q.figura||q.nombre||q.rodado||q.tapa>0)continue;if(Math.sin(q.yaw)*ux+Math.cos(q.yaw)*uz<.35){q.tapa=1.8;n++;if(this.alMal&&!(q.oyo>performance.now())){q.oyo=performance.now()+9000;this.alMal(q,'luces')}}}return n},
  /* vecinos a pie con nombre propio */personas(){return agentes.filter(q=>q.persona&&q.v&&!q.fuera&&!q.rodado)},
  /* ¿hay alguien a pie cerca de ese punto? */
  hayCerca(x,z,r){return agentes.some(q=>q.v&&!q.fuera&&!q.nombre&&!q.rodado&&Math.hypot(q.x-x,q.z-z)<r)},
 /* perro o gato al alcance */
  get linda(){return laLinda},alegra(q,pasos){alegre(q,pasos)},animales(){return agentes.filter(q=>q.nombre&&q.v)},/* sale corriendo en dirección contraria */huir(q,s=3){if(q.juego)fin(q,1);q.mimo=null;q.pausa=null;q.juego={modo:'huye',fase:0,t:0,veces:1,dur:s}},
  mascota(x,z,r){let m=null,d=r;for(const q of agentes){if(!q.nombre||!q.v)continue;const e=Math.hypot(q.x-x,q.z-z);if(e<d){d=e;m=q}}return m},
  /* que se pare y mire a quien viene */espera(q,s=14){if(q.juego)fin(q,1);q.calma??=q.vel;q.mimo=null;q.pausa=null;q.prisa=0;q.juego={modo:'espera',gato:q.nombre==='el gatito',fase:0,t:0,veces:1,dur:s}},despide(q){if(q.juego)fin(q,1);q.calma??=q.vel;q.mimo=null;q.juego={modo:'vete',gato:q.nombre==='el gatito',fase:0,t:0,dur:8}},set alIrse(f){alIrse=f},set alRuido(f){alRuido=f},set alLamer(f){alLamer=f},
  mimar(q,tipo,dura,tarda=0){if(q.juego)fin(q,1);q.mimo=tipo;q.t=0;q.dura=dura;q.tarda=tarda;if(q.figura)q.figura.bebe=tipo==='agua'},
  /* moto o bici que circula junto al punto: se la puede coger */
  cercano(x,z,r){let m=null,d=r;for(const q of agentes){if(!q.rodado||q.fuera||!q.v)continue;const e=Math.hypot(q.x-x,q.z-z);if(e<d){d=e;m=q}}
   return m&&{clase:m.g.clase,color:m.color,d,x:m.x,z:m.z,yaw:m.yaw,tomar:()=>{soltar(m);m.fuera=true;pintar(m);m.g.mallas.forEach(e=>e.instanceMatrix.needsUpdate=true)}}}}}
