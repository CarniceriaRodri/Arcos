/* Personas de verdad: modelos humanos con esqueleto y movimientos capturados de personas reales.
   Modelos y animaciones de Microsoft Rocketbox (licencia MIT, ver gente/LICENCIA.txt), aligerados para el móvil.
   Se cargan después del mapa; mientras llegan se usa el muñeco sencillo de persona.js. */
const memo=new Map();
export async function abrir(f){const r=await fetch('./gente/'+f);if(!r.ok)throw Error(f);const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),T={uint16:Uint16Array,int16:Int16Array,int8:Int8Array,uint8:Uint8Array,float32:Float32Array};
 for(const[k,t,o,c]of j.v)j[k]=new T[t](b,4+n+o,c);return j}
/* clips de movimiento por sexo: quieto, anda, corre y habla; el avance se quita y se guarda aparte su velocidad natural */
const clips=(THREE,s)=>memo.get('a'+s)||memo.set('a'+s,abrir(s+'.bin').then(j=>{const N=23,M={};let f0=0;
 for(const[nombre,dur,n]of j.clips){const t=Float32Array.from({length:n},(_,i)=>dur*i/(n-1)),pistas=[],av=[0,1,2].map(k=>j.p[(f0+n-1)*3+k]-j.p[f0*3+k]);
  for(let h=0;h<N;h++){const q=new Float32Array(n*4);for(let i=0;i<n;i++){let m=0;for(let k=0;k<4;k++){const v=j.q[((f0+i)*N+h)*4+k]/32767;q[i*4+k]=v;m+=v*v}m=Math.sqrt(m)||1;for(let k=0;k<4;k++)q[i*4+k]/=m}pistas.push(new THREE.QuaternionKeyframeTrack(`h${h}.quaternion`,t,q))}
  const p=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)p[i*3+k]=j.p[(f0+i)*3+k]-(k===1?0:j.p[f0*3+k]+av[k]*i/(n-1));
  M[nombre]={clip:pistas,p,t,dur,vel:Math.hypot(av[0],av[2])/dur};f0+=n}
 if(M.quieto)M.base=M.quieto.p[1];return M})).get('a'+s);
const movimientos=(THREE,s)=>clips(THREE,'anim_'+s);
const cuerpo=(THREE,id)=>memo.get(id)||memo.set(id,Promise.all([abrir(id.replace(/^(b\d)b$/,'$1')+'.bin'),new THREE.TextureLoader().loadAsync(`./gente/${id}.webp`)]).then(([j,tx])=>{
 const g=new THREE.BufferGeometry(),n=j.pos.length/3,P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=j.pos[i]/32767*2.5;const uv=new Float32Array(n*2);for(let i=0;i<n*2;i++)uv[i]=j.uv[i]/65535;
 g.setAttribute('position',new THREE.BufferAttribute(P,3));const N=new Float32Array(n*3);for(let i=0;i<n*3;i++)N[i]=j.nor[i]/127;g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
 g.setAttribute('skinIndex',new THREE.BufferAttribute(j.si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(j.sw,4,true));g.setIndex(new THREE.BufferAttribute(j.ix,1));
 g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.5);g.boundingBox=new THREE.Box3(new THREE.Vector3(-1,-.2,-1),new THREE.Vector3(1,2,1));
 tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;tx.generateMipmaps=true;tx.minFilter=THREE.LinearMipmapLinearFilter;
 return{j,g,mat:new THREE.MeshLambertMaterial({map:tx,alphaTest:.45,side:THREE.DoubleSide})}})).get(id);
/* personaje hecho en el editor: el id es el propio objeto con sus datos */
const propio=(THREE,P)=>import('./personaje/figura.js').then(m=>m.hazPersonaje(THREE,P));
/* b1 y b2, con bañador; la b final cambia el color */const mujer=id=>typeof id==='object'?(id.andar||id.base)==='f':/^(mujer|m\d|n2|b2b?)$/.test(id);
function armar(THREE,{j,g,mat,extras}){
 const grupo=new THREE.Group(),dentro=new THREE.Group();grupo.add(dentro);
 const mundo=j.reposo.map(r=>new THREE.Matrix4().compose(new THREE.Vector3(r[0],r[1],r[2]),new THREE.Quaternion(r[3],r[4],r[5],r[6]),new THREE.Vector3(1,1,1)));
 const H=j.huesos.map((_,i)=>{const b=new THREE.Bone();b.name='h'+i;return b}),inv=mundo.map(m=>m.clone().invert());
 H.forEach((b,i)=>{const p=j.padres[i],m=p<0?mundo[i].clone():inv[p].clone().multiply(mundo[i]);m.decompose(b.position,b.quaternion,b.scale);b.scale.set(1,1,1);if(p<0)dentro.add(b);else H[p].add(b)});
 const malla=new THREE.SkinnedMesh(g,mat);malla.receiveShadow=true;malla.frustumCulled=false;dentro.add(malla);malla.bind(new THREE.Skeleton(H,inv),new THREE.Matrix4());
 const pega=e=>{if(e.malla&&e.malla.parent)return;const m=e.malla=new THREE.SkinnedMesh(e.g,e.mat);m.receiveShadow=true;m.frustumCulled=false;dentro.add(m);m.bind(malla.skeleton,malla.bindMatrix)};(extras||[]).forEach(pega);
 return{grupo,dentro,H,malla,inv,pega}}
/* devuelve una promesa con la figura: {grupo, partes, animar(dt, velocidad, salto), charla} */
export async function humano(THREE,id){const mio=typeof id==='object',[C,M0]=await Promise.all([mio?propio(THREE,id):cuerpo(THREE,id),movimientos(THREE,mujer(id)?'f':'m')]),{j,g,mat}=C;let M=M0;
 if(mio&&id.paso&&id.paso!=='normal')try{const A=await clips(THREE,`anda_${mujer(id)?'f':'m'}_${id.paso}`);M={...M0,anda:A.anda}}catch(e){console.warn('paso',e)}
 const{grupo,dentro,H,malla,inv,pega}=armar(THREE,C);
 const N=k=>j.huesos.indexOf('Bip01_'+k),N2=k=>H[N(k)],ref=H[0].position.y/M.base,mezcla=new THREE.AnimationMixer(dentro),A={};
 for(const k of['quieto','anda','corre','habla']){const c=M[k],p=c.p.map(v=>v*ref),clip=new THREE.AnimationClip(k,c.dur,[new THREE.VectorKeyframeTrack('h0.position',c.t,p),...c.clip]);const a=A[k]=mezcla.clipAction(clip);a.play();a.setEffectiveWeight(k==='quieto'?1:0);a.time=Math.random()*c.dur}
 /* articulaciones que otros módulos mueven a mano (agacharse, subirse a un coche…): se suman a la postura */
 const mando=()=>({rotation:new THREE.Euler(),position:new THREE.Vector3()}),partes={cuerpo:dentro,piernas:[mando(),mando()],rodillas:[mando(),mando()],brazos:[mando(),mando()],codos:[mando(),mando()],pies:[mando(),mando()]};
 const LADO=['R','L'],lista=[];for(const i of[0,1])for(const[k,n]of[['piernas','Thigh'],['rodillas','Calf'],['brazos','UpperArm'],['codos','Forearm'],['pies','Foot']])lista.push([partes[k][i],H[N(LADO[i]+'_'+n)]]);
 const qp=new THREE.Quaternion(),qr=new THREE.Quaternion(),qi=new THREE.Quaternion();let peso={quieto:1,anda:0,corre:0,habla:0},base=new Map();
 const torcer=(m,b)=>{const e=m.rotation;if(!e.x&&!e.y&&!e.z)return;qp.identity();for(let p=b.parent;p&&p!==dentro;p=p.parent)qp.premultiply(p.quaternion);qi.copy(qp).invert();b.quaternion.premultiply(qi.multiply(qr.setFromEuler(e)).multiply(qp))};
 /* gestos de casa (sentarse, cocinar, móvil…): se piden por su nombre y se funden con la postura de estar o andar */
 let gesto=null,pedido={};const traer=(cual='casa')=>{if(pedido[cual])return;pedido[cual]=true;clips(THREE,cual+'_'+(mujer(id)?'f':'m')).then(C=>{for(const k in C){const c=C[k],n='casa_'+k,a=mezcla.clipAction(new THREE.AnimationClip(n,c.dur,[new THREE.VectorKeyframeTrack('h0.position',c.t,c.p.map(v=>v*ref)),...c.clip]));a.setLoop(THREE.LoopPingPong,Infinity);a.play();a.setEffectiveWeight(0);A[n]=a;peso[n]=0}}).catch(()=>{pedido[cual]=false})};
 /* manos: se da el punto (en metros, respecto a los pies) y el brazo se dobla hasta alcanzarlo; cabeceo inclina la cabeza para mirar lo que se hace */
 const manos={R:null,L:null},wm={R:0,L:0},ult={R:new THREE.Vector3(),L:new THREE.Vector3()},cab=H[N('Head')],cue=H[N('Neck')],vp=()=>new THREE.Vector3(),pos=b=>vp().setFromMatrixPosition(b.matrixWorld),q1=new THREE.Quaternion(),q2=new THREE.Quaternion();let cabe=0;
 const gira=(b,de,a)=>{b.parent.getWorldQuaternion(q1);q2.setFromUnitVectors(de.normalize(),a.normalize());b.quaternion.premultiply(q1.clone().invert().multiply(q2).multiply(q1));b.updateMatrixWorld(true)};
 const alcanza=l=>{const w=wm[l];if(w<.01)return;const a=N2(l+'_UpperArm'),b=N2(l+'_Forearm'),c=N2(l+'_Hand'),qa=a.quaternion.clone(),qb=b.quaternion.clone(),A0=pos(a),E0=pos(b),W0=pos(c),l1=A0.distanceTo(E0),l2=E0.distanceTo(W0),D=ult[l].clone().applyMatrix4(grupo.matrixWorld).sub(A0),d=Math.min(D.length(),(l1+l2)*.985);if(d<.05)return;D.normalize();
  const s=l==='L'?1:-1,k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k)),P=(f.polo?vp().set(s*f.polo[0],f.polo[1],f.polo[2]):vp().set(s*.75,-.8,-.3)).transformDirection(grupo.matrixWorld);P.addScaledVector(D,-P.dot(D)).normalize();const codo=A0.clone().addScaledVector(D,k).addScaledVector(P,h);
  gira(a,E0.sub(A0),codo.clone().sub(A0));const E1=pos(b);gira(b,pos(c).sub(E1),A0.clone().addScaledVector(D,d).sub(E1));if(w<.99){a.quaternion.slerpQuaternions(qa,a.quaternion.clone(),w);b.quaternion.slerpQuaternions(qb,b.quaternion.clone(),w);a.updateMatrixWorld(true)}};
 /* pies al suelo de verdad: en cuesta o escalón cada pierna se dobla lo suyo y la cadera baja lo que pida el pie más hondo */
 const pie={R:0,L:0},vr=vp();let baja=0,vAnt=0,echa=0,yAnt=null,vuelta=0,pasa=1/60;
 const planta=()=>{const e=grupo.matrixWorld.elements,y0=e[13],w=Math.min(1,pasa*12);let min=0;const ob={};for(const l of['R','L']){const p=pos(N2(l+'_Foot')),g=Math.max(-.3,Math.min(.3,f.suelo(p.x,p.z)-y0));pie[l]+=(g-pie[l])*w;min=Math.min(min,pie[l]);ob[l]=p}if(Math.abs(pie.R)+Math.abs(pie.L)<.012)return;
  H[0].position.y+=min;baja=min;H[0].updateMatrixWorld(true);for(const l of['R','L']){const a=N2(l+'_Thigh'),b=N2(l+'_Calf'),c=N2(l+'_Foot'),qc=c.getWorldQuaternion(new THREE.Quaternion()),A0=pos(a),K0=pos(b),F0=pos(c),l1=A0.distanceTo(K0),l2=K0.distanceTo(F0),D=ob[l].clone();D.y+=pie[l];D.sub(A0);const d=Math.min(D.length(),(l1+l2)*.997);D.normalize();const k=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-k*k)),P=vp().set(0,.1,1).transformDirection(grupo.matrixWorld);P.addScaledVector(D,-P.dot(D)).normalize();
   const rod=A0.clone().addScaledVector(D,k).addScaledVector(P,h);gira(a,K0.sub(A0),rod.sub(A0));const K1=pos(b);gira(b,pos(c).sub(K1),A0.clone().addScaledVector(D,d).sub(K1));b.getWorldQuaternion(q1);c.quaternion.copy(q1.invert().multiply(qc));c.updateMatrixWorld(true)}};
 let quieta=false,guarda=null,abre=0,abria=0;/* el talón llega al suelo cuando las piernas están más abiertas */const talon=()=>{const e=grupo.matrixWorld.elements,a=N2('L_Foot').matrixWorld.elements,b=N2('R_Foot').matrixWorld.elements,d=(a[12]-b[12])*e[8]+(a[14]-b[14])*e[10],v=d-abre;if(Math.abs(d)>.1&&v*abria<0&&abria*d>0)f.alPisar();if(Math.abs(v)>1e-5)abria=v;abre=d};
 const f={propio:mio?C:null,alPisar:null,suelo:null,trapo:null,grupo,partes,malla,traer,manos,polo:null,ladeo:0,encorva:0,cabeceo:0,get gesto(){return gesto},set gesto(n){gesto=n?'casa_'+n:null;traer();if(n&&/^(llora|enfado|sorpresa|aplaude|celebra|loco|fiesta|posa|presume|nervios|encoge|bosteza|piensa)$/.test(n))traer('gesto')},charla:false,alto:j.alto,huesos:H,hueso:N2,fija(){quieta=true;},
  animar(dt,v,salto){for(const[m]of lista)m.rotation.set(0,0,0);dentro.rotation.x=0;dentro.position.y=0;if(baja){H[0].position.y-=baja;baja=0}pasa=dt;
   /* peso del cuerpo: se echa adelante al arrancar y atrás al frenar; en los giros mira antes la cabeza y el tronco se vence hacia dentro */
   if(dt>0){const ac=Math.max(-6,Math.min(6,(v-vAnt)/dt));vAnt=v;echa+=((v>.1||vAnt>.1||ac?ac*.05:0)-echa)*Math.min(1,dt*5);dentro.rotation.x+=Math.max(-.12,Math.min(.16,echa))+Math.max(0,v-2)*.012;const e=grupo.matrixWorld.elements,y=Math.atan2(e[8],e[10]);if(yAnt!==null){const d=Math.atan2(Math.sin(y-yAnt),Math.cos(y-yAnt))/dt;vuelta+=(Math.max(-3,Math.min(3,d))-vuelta)*Math.min(1,dt*6)}yAnt=y}
   const enAire=salto!==null&&salto!==undefined,quiere={quieto:0,anda:0,corre:0,habla:0};
   if(gesto&&A[gesto])quiere[gesto]=1;else if(enAire)quiere.corre=1;else if(v<.15)quiere[f.charla?'habla':'quieto']=1;else{const c=Math.max(0,Math.min(1,(v-2.35)/1.05));quiere.anda=1-c;quiere.corre=c}
   for(const k in A){peso[k]+=((quiere[k]||0)-peso[k])*Math.min(1,dt*(enAire?14:gesto||k[4]==='_'?4.5:7));A[k].setEffectiveWeight(peso[k]<.01?0:peso[k])}
   /* el paso va al ritmo de lo que se avanza; andar y correr llevan el mismo pie a la vez */
   const ka=Math.max(.6,Math.min(1.7,v/M.anda.vel)),kc=enAire?.25:Math.max(.75,Math.min(1.75,v/M.corre.vel));A.anda.setEffectiveTimeScale(ka);A.corre.setEffectiveTimeScale(kc);
   if(peso.anda>.02&&peso.corre>.02&&!enAire){const mas=peso.corre>peso.anda;if(mas)A.anda.time=A.corre.time/M.corre.dur*M.anda.dur;else A.corre.time=A.anda.time/M.anda.dur*M.corre.dur}
   for(const l of['R','L']){if(manos[l])wm[l]<.02?ult[l].copy(manos[l]):ult[l].lerp(manos[l],Math.min(1,dt*16));wm[l]+=((manos[l]?1:0)-wm[l])*Math.min(1,dt*7)}cabe+=(f.cabeceo-cabe)*Math.min(1,dt*5);
   if(guarda){H.forEach((b,i)=>b.quaternion.copy(guarda.q[i]));H[0].position.copy(guarda.p);guarda=null}
   for(const[b,q]of base)b.quaternion.copy(q);mezcla.update(dt);
   if(enAire){const k=Math.sin(Math.PI*salto);partes.piernas[0].rotation.x=-.55*k;partes.rodillas[0].rotation.x=.5*k;partes.brazos.forEach((m,i)=>{m.rotation.x=-.7*k;m.rotation.z=(i?1:-1)*.35*k});dentro.rotation.x=.1*k}
   for(const b of tocados){let q=base.get(b);if(!q)base.set(b,q=b.quaternion.clone());else q.copy(b.quaternion)}sucio=true}};
 const espa=N2('Spine1'),tocados=[...lista.map(l=>l[1]),cab,cue,espa,N2('R_Foot'),N2('L_Foot')].filter(Boolean),inclina={rotation:new THREE.Euler()},gironda={rotation:new THREE.Euler()};
 /* los añadidos a mano se aplican justo antes de dibujar, una vez por cuadro */
 let sucio=true;const normal=grupo.updateMatrixWorld.bind(grupo);grupo.updateMatrixWorld=forzar=>{if(sucio&&!quieta){sucio=false;for(const b of tocados){const q=base.get(b);if(q)b.quaternion.copy(q)}for(const[m,b]of lista)torcer(m,b);if(Math.abs(f.encorva)>.01&&!f.trapo){gironda.rotation.set(f.encorva,0,0);torcer(gironda,espa);gironda.rotation.set(-f.encorva*.55,0,0);torcer(gironda,cue);torcer(gironda,cab)}if(Math.abs(f.ladeo)>.01){gironda.rotation.set(0,0,0);/* girar la cabeza para respirar: alrededor del propio cuello */const e=f.ladeo*.5,eje=vp().set(0,1,0).applyQuaternion(dentro.quaternion);for(const b of[cue,cab]){qp.identity();for(let p=b.parent;p&&p!==grupo;p=p.parent)qp.premultiply(p.quaternion);qi.copy(qp).invert();b.quaternion.premultiply(qi.multiply(qr.setFromAxisAngle(eje,e)).multiply(qp))}}if(Math.abs(cabe)>.01){inclina.rotation.x=cabe*.5;torcer(inclina,cue);torcer(inclina,cab)}if(Math.abs(vuelta)>.05&&!gesto){gironda.rotation.set(0,vuelta*.13,0);torcer(gironda,cue);torcer(gironda,cab);gironda.rotation.set(0,vuelta*.03,-Math.min(1,vAnt/3)*vuelta*.05);torcer(gironda,espa)}normal(true);if(f.alPisar&&!gesto&&!f.trapo)talon();if(f.suelo&&!f.trapo&&!gesto&&Math.abs(dentro.rotation.x)<.5)planta();if(wm.R>.01||wm.L>.01){alcanza('R');alcanza('L')}/* al caer, el cuerpo articulado manda sobre la animación */if(f.trapo){guarda={q:H.map(b=>b.quaternion.clone()),p:H[0].position.clone()};f.trapo()}return}normal(forzar)};
 f.animar(0,0,null);
 if(mio){/* al cambiar la forma se recolocan los huesos sin parar la animación */const r0=H[0].position.y;let kY=1;const y0=C.j.reposo[0][1];C.alMontar=()=>{const mu=C.j.reposo.map(r=>new THREE.Matrix4().compose(new THREE.Vector3(r[0],r[1],r[2]),new THREE.Quaternion(r[3],r[4],r[5],r[6]),new THREE.Vector3(1,1,1)));mu.forEach((m,i)=>{inv[i].copy(m).invert();const p=j.padres[i];if(p>=0)H[i].position.setFromMatrixPosition(inv[p].clone().multiply(m))});kY=C.j.reposo[0][1]/y0;f.alto=C.j.alto;C.extras.forEach(pega)};
  const an=f.animar;f.animar=(dt,v,s)=>{an(dt,v,s);if(kY!==1){H[0].position.multiplyScalar(kY)}dentro.position.y+=C.suela||0;f.encorva=((C.P.cuerpo&&C.P.cuerpo.postura)||0)*.2+(C.D?C.D.viejo*.2:0);C.cuadro(dt,f.charla||f.hablando)};f.animar(0,0,null)}
 return f}
/* envoltorio para el protagonista: enseña el muñeco sencillo hasta que llega el humano, sin que nadie más se entere */
export function figura(THREE,sencillo,tipo){const caja=new THREE.Group();caja.add(sencillo);caja.userData=sencillo.userData;
 humano(THREE,tipo).then(f=>{caja.remove(sencillo);caja.add(f.grupo);caja.userData={partes:f.partes,animar:f.animar,humano:f}}).catch(e=>console.warn('modelo humano',e));return caja}
/* sienta a la figura en una moto o una bici: cadera en la silla, manos en los puños y pies en los estribos. Queda fija en esa postura. */
export function montada(THREE,f,{silla,puno,pies,inclina}){const H=f.huesos,V=()=>new THREE.Vector3(),pos=b=>V().setFromMatrixPosition(b.matrixWorld),N=f.hueso;f.animar=()=>{};f.fija();
 const poner=()=>f.grupo.updateMatrixWorld(true),d=f.partes.cuerpo;d.rotation.x=inclina;d.position.set(0,0,0);poner();const p=pos(N('Pelvis'));d.position.set(0,silla[0]-p.y,silla[1]-p.z);poner();
 const qp=new THREE.Quaternion(),q=new THREE.Quaternion(),girar=(b,de,a)=>{b.parent.getWorldQuaternion(qp);q.setFromUnitVectors(de.normalize(),a.normalize());b.quaternion.premultiply(qp.clone().invert().multiply(q).multiply(qp));poner()};
 const alcanza=(a,b,c,meta,polo)=>{const S=pos(a),E=pos(b),W=pos(c),l1=S.distanceTo(E),l2=E.distanceTo(W),D=meta.clone().sub(S),dist=Math.min(D.length(),(l1+l2)*.995);D.normalize();const k=(l1*l1-l2*l2+dist*dist)/(2*dist),h=Math.sqrt(Math.max(0,l1*l1-k*k)),P=polo.clone().addScaledVector(D,-polo.dot(D)).normalize(),codo=S.clone().addScaledVector(D,k).addScaledVector(P,h);
  girar(a,E.sub(S),codo.clone().sub(S));const E2=pos(b);girar(b,pos(c).sub(E2),S.clone().addScaledVector(D,dist).sub(E2))};
 /* la cabeza mira al frente aunque el cuerpo vaya inclinado */
 {const b=N('Head');b.parent.getWorldQuaternion(qp);q.setFromAxisAngle(new THREE.Vector3(1,0,0),-inclina*.8);b.quaternion.premultiply(qp.clone().invert().multiply(q).multiply(qp));poner()}
 for(const s of[-1,1]){const L=s>0?'L':'R';alcanza(N(L+'_UpperArm'),N(L+'_Forearm'),N(L+'_Hand'),new THREE.Vector3(s*puno[0],puno[1]+.035,puno[2]-.075),new THREE.Vector3(s*.7,-.6,-.35));alcanza(N(L+'_Thigh'),N(L+'_Calf'),N(L+'_Foot'),new THREE.Vector3(...pies[s>0?1:0]),new THREE.Vector3(s*.22,.35,1))}
 return f}
export const SILLAS={moto:{silla:[.95,-.2],puno:[.33,1.04,.34],pies:[[-.2,.43,-.13],[.2,.43,-.13]],inclina:.26},bici:{silla:[1.05,-.24],puno:[.225,1.02,.285],pies:[[-.13,.27,-.14],[.13,.53,.02]],inclina:.4}};
/* jinete completo; la moto lleva casco integral */
export async function jinete(THREE,id,clase,color){const f=montada(THREE,await humano(THREE,id),SILLAS[clase]);
 if(clase==='moto'){const g=new THREE.Group(),m=(geo,c,b)=>{const o=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:c,shininess:b,specular:0x777777}));o.receiveShadow=true;g.add(o);return o};
  m(new THREE.SphereGeometry(.152,20,14),color,120).scale.set(.95,1.05,1.12);const v=m(new THREE.SphereGeometry(.154,20,10,Math.PI*.12,Math.PI*.76,Math.PI*.36,Math.PI*.24),'#10161b',300);v.scale.set(.97,1.05,1.14);const b=m(new THREE.TorusGeometry(.118,.022,6,20),'#17181a',30);b.rotation.x=Math.PI/2;b.position.y=-.115;
  const c=f.hueso('Head');f.grupo.updateMatrixWorld(true);g.position.setFromMatrixPosition(c.matrixWorld).add(new THREE.Vector3(0,.095,.035));f.grupo.add(g);f.grupo.updateMatrixWorld(true);c.attach(g)}
 return f}
/* perro con esqueleto: trote por diagonales, cabeceo y meneo de cola, calculados aquí */
export async function perro(THREE,id){const{j,g,mat}=await cuerpo(THREE,id),{grupo,dentro,H}=armar(THREE,{j,g,mat}),h=k=>H[j.huesos.indexOf(k)],base=H.map(b=>b.quaternion.clone()),qp=new THREE.Quaternion(),qr=new THREE.Quaternion(),X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0);let fase=Math.random()*6,t=Math.random()*9,m=0,colaF=0;
 const gira=(b,eje,a)=>{if(!b)return;qp.identity();for(let p=b.parent;p&&p!==dentro;p=p.parent)qp.premultiply(p.quaternion);b.quaternion.premultiply(qp.clone().invert().multiply(qr.setFromAxisAngle(eje,a)).multiply(qp))};
 const Z=new THREE.Vector3(0,0,1);let sen=0,tum=0,ole=0,mim=0,com=0,ate=0,can=0;return{grupo,alto:j.alto,gesto:null,atento:0,animar(dt,v){t+=dt;const gz=this.gesto,ap=(k,n)=>k+((gz===n?1:0)-k)*Math.min(1,dt*6);sen=ap(sen,'sienta');tum=ap(tum,'rueda');ole=ap(ole,'olfatea');mim=ap(mim,'mimo');com=ap(com,'come');ate+=((this.atento?1:0)-ate)*Math.min(1,dt*5);/* jadea más después de correr */can+=((v>2.2?1:0)-can)*Math.min(1,dt*(v>2.2?.8:.18));m+=((v>.1?1:0)-m)*Math.min(1,dt*6);const gal=Math.max(0,Math.min(1,(v-2.2)/1.4));fase+=dt*(gal>.5?v*3.6:Math.max(5,v*8))*(v>.1?1:.0);H.forEach((b,i)=>b.quaternion.copy(base[i]));
  for(const[l,k]of[['L',0],['R',Math.PI]]){const kg=l==='L'?0:Math.PI*(1-.8*gal),a=fase+kg,b=a+Math.PI*(gal>.5?.9:1),amp=1+.55*gal,sa=Math.sin(a),sb=Math.sin(b);gira(h(l+'_UpperArm'),X,-sa*.42*m*amp+.5*sen);gira(h(l+'_Forearm'),X,-Math.max(0,Math.cos(a))*.75*m);gira(h(l+'_Hand'),X,Math.max(0,Math.cos(a))*.6*m);
   gira(h(l+'_Thigh'),X,-sb*.4*m*amp-1.15*sen);gira(h(l+'_Calf'),X,Math.max(0,Math.cos(b))*.55*m+1.25*sen);gira(h(l+'_Foot'),X,-Math.max(0,Math.cos(b))*.4*m)}
  dentro.position.y=Math.abs(Math.sin(fase))*(.012+.05*gal)*m-.07*sen;dentro.rotation.x=-.5*sen+Math.sin(fase)*.09*gal;{const th=tum>.01?tum*(Math.PI*.5+(gz==='rueda'?Math.sin(t*3.2)*1.5:0)):0,hc=j.alto*.62;dentro.rotation.z=th;dentro.position.x=hc*Math.sin(th);if(th)dentro.position.y+=tum*(.14-hc*Math.cos(th))}gira(h('Neck'),X,Math.sin(fase*2)*.03*m+Math.sin(t*.6)*.05+.6*ole+.4*sen+com*(1.0+.07*Math.sin(t*10))-ate*(1-com)*.3-.12*mim);gira(h('Neck1'),Y,(1-m)*(1-ate)*(1-com)*Math.sin(t*.45)*.35);
  /* ladea la cabeza al mirarte, respira, y el lomo acompaña a las patas */gira(h('Head'),Z,ate*(1-m)*.3*Math.max(0,Math.sin(t*.8))**3+mim*.22*Math.sin(t*1.7));gira(h('Head'),X,com*.35+can*.05*Math.sin(t*15)*(1-m));gira(h('Spine1'),X,(.012+.02*can)*Math.sin(t*(2.4+7*can))*(1-m)+.1*gal*Math.sin(fase)*m);gira(h('Spine1'),Y,.07*Math.sin(fase)*m*(1-gal)+.07*mim*Math.sin(t*15));gira(h('Pelvis'),Z,.045*Math.sin(fase)*m*(1-gal)+.05*mim*Math.sin(t*15+.6));dentro.position.y-=.035*com;
  {/* la cola dice cómo está: alta y deprisa si está contento */const c=Math.max(gz&&gz!=='olfatea'?.6:0,mim,ate*.75),w=9-m*3+c*7,am=.32+.32*c;colaF+=dt*w;gira(h('Tail'),X,-.35*c+.12*gal);['Tail','Tail1','Tail2','Tail3'].forEach((n,i)=>gira(h(n),Y,Math.sin(colaF-i*.55)*am*(i?.5:1)))}}}}
