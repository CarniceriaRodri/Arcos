/* Dar de comer, dar agua y acariciar a los perros y gatos: el cuerpo entero hace el gesto. Se agacha con una rodilla atrás, lleva el plato
   con las dos manos, lo deja delante del hocico, lo suelta y se queda mirando; al acariciar pasa la mano del cuello a la grupa.
   Las distancias, el plato y la altura de la mano salen del tamaño de cada animal (figura.plato). */
import {coloca} from './baile.js';import {pluma} from './pluma.js';
const S=Math.sin,C=Math.cos,PI=Math.PI,suave=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)},mez=(a,b,k)=>a+(b-a)*k;
export const medidas=q=>{const f=q.figura,k=q.talla||1,p=f&&f.plato||{z:.4,r:.12,cab:[.45,.25],lomo:[.36,0]};return{z:p.z*k,r:p.r,cab:p.cab.map(v=>v*k),lomo:p.lomo.map(v=>v*k)}};
/* cuánto dura cada cosa: s, el gesto de la persona; pone, cuándo queda el plato en el suelo; dura, lo que sigue el animal */
export const TIEMPOS={comida:{s:4.9,pone:1.5,dura:7.6},agua:{s:4.9,pone:1.5,dura:7.2},caricia:{s:5,pone:.75,dura:5}};
export function cuidar(THREE,X){const pose=coloca(THREE),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),platos=[],mat=(color,brillo)=>new THREE.MeshPhongMaterial({color,shininess:brillo,side:THREE.DoubleSide});
 /* el plato: cuenco torneado con su base, y dentro el agua o las bolitas de pienso, que bajan según come */
 const cuenco=(tipo,r)=>{const g=new THREE.Group(),h=r*.46,pt=(a,b)=>new THREE.Vector2(a*r,b*h),agua=tipo==='agua';g.add(new THREE.Mesh(new THREE.LatheGeometry([pt(0,.04),pt(.86,0),pt(1,.12),pt(.93,.95),pt(.9,1),pt(.85,.95),pt(.76,.22),pt(0,.16)],26),mat(agua?'#3f78b5':'#b4452f',60)));const d=new THREE.Group();g.add(d);
  if(agua){const a=new THREE.Mesh(new THREE.CircleGeometry(r*.83,24),new THREE.MeshPhongMaterial({color:'#9fd2ea',shininess:140,specular:'#ffffff',transparent:true,opacity:.86}));a.rotation.x=-PI/2;d.add(a)}
  else if(X.guiso&&X.guiso(r)){const o=X.guiso(r);o.position.y=0;d.add(o)}
  else{const n=new THREE.SphereGeometry(r*.13,7,5),m=[mat('#8a5a2b',12),mat('#a0692f',12),mat('#6f4521',12)];for(let i=0;i<30;i++){const a=i*2.4,u=Math.sqrt((i+.5)/30)*.72*r,b=new THREE.Mesh(n,m[i%3]);b.position.set(C(a)*u,(1-u/r)*h*.28*(i%2?1:.6),S(a)*u);b.scale.y=.75;d.add(b)}}
  g.userData={d,h,lleno(k){d.position.y=h*mez(.24,.72,k);if(agua)d.scale.setScalar(mez(.9,1,k));else if(d.children.length===1){const L=d.children[0].children;L.forEach((b,i)=>b.visible=i<L.length*(k*1.08))}else d.children.forEach((b,i)=>b.visible=i<4+26*k)}};g.userData.lleno(1);g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g};
 const a_=V(),b_=V(),c_=V(),M=new THREE.Matrix4(),giro={R:new THREE.Quaternion(),L:new THREE.Quaternion()};/* hacia dónde miran dedos y palma */
 const palma=(f,l,U,P)=>{a_.set(...U).normalize();c_.set(...P);c_.addScaledVector(a_,-c_.dot(a_)).normalize();b_.crossVectors(c_,a_);f.giroMano[l]=giro[l].setFromRotationMatrix(M.makeBasis(a_,b_,c_))};
 const suelo=(x,z)=>X.suelo(x,z)+.42,mx=(A,B,k)=>A.map((v,i)=>mez(v,B[i],k));
 const LADO={R:[-.31,.92,.1],L:[.31,.92,.1]};
 /* la persona agachada: k, de 0 de pie a 1 abajo; h, cuánto baja la cadera; i, cuánto se inclina */
 const cuerpo=(k,h,i,t)=>({x:.02*k,y:-h*k+.004*S(t*2),z:-.17*k,c:[i*k,0,0],t:[.22*k,0,0],k:[-.12*k,0,0],d:[-.13,-.1*k,-.3*suave(k*1.4)],i:[.14,0,.17*suave(k*1.4)],pt:[.85*suave(k*1.3),0]});
 /* los últimos centímetros los da mientras empieza a agacharse */const arrima=(x,z)=>{const y=X.yo(),x0=y.x,z0=y.z;return t=>{if(t<.5){const k=suave(t/.42);y.x=mez(x0,x,k);y.z=mez(z0,z,k)}}};
 function plato(q,tipo,x,z){const T=TIEMPOS[tipo],m=medidas(q),y=X.yo(),va=arrima(x,z),Y=Math.atan2(q.x-x,q.z-z),o=cuenco(tipo,m.r),D=Math.hypot(q.x-x,q.z-z),zp=Math.max(.42,D-m.z),fin=[x+S(Y)*zp,-1e3,z+C(Y)*zp];{const r=m.r;for(const[a,b]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])fin[1]=Math.max(fin[1],suelo(fin[0]+a,fin[2]+b));fin[1]+=.008}X.escena.add(o);const P0={o,q,tipo,t:0,puesto:false,fin,dura:T.dura};platos.push(P0);
  const posa=()=>{if(P0.puesto)return;P0.puesto=true;o.position.set(...fin);o.rotation.set(0,0,0);X.audio.nota(tipo==='agua'?430:360,250,.07,.05,'triangle')};let ini=true;
  X.acto_({cuida:tipo,quieto:1,crudo:1,yaw:Y,s:T.s,fin(){posa();if(q.figura)q.figura.aparta=0;X.endereza_()},anima(p,P,f,t,dt){va(t);const baja=suave((t-.35)/.95),sube=suave((T.s-t)/.95),k=Math.min(baja,sube),K=cuerpo(k,.5,.98,t),b=suave((t-.35)/1.1),h=o.userData.h;/* por dónde va el plato: delante del pecho y, de ahí, al suelo */const by=mez(1.0,0,b),bz=mez(.36,zp,suave((t-.45)/.85)),sale=suave(t/.3);
    const e=suave((t-T.pone-.05)/.45),rod=k>.3?1:0,DR=[-.055,.4,.36],DL=[.06,.42,.38];if(q.figura)q.figura.aparta=t>.3&&t<T.pone+.1?1:0;/* descansa: antebrazos en los muslos y manos juntas, colgando */
    const coge=l=>{const s=l==='R'?-1:1;return[s*(m.r+.028+.05*suave((t-T.pone)/.2)),by+h*.75+.012+.09*Math.min(1,e*1.6),bz-.075-.1*e]};
    const des=l=>mx(LADO[l],l==='R'?DR:DL,k);
    const sigue=t<T.pone+.05;for(const l of['R','L']){const ini_=mx(LADO[l],coge(l),suave(t/.32));K[l]=sigue?ini_:mx(coge(l),des(l),e)}
    K.G=t<T.pone+.08?'plato':'suelta';K.k=[mez(.32,-.22,k)*(t<T.s-.9?1:suave((T.s-t)/.9)),0,0];pose(P,f,K,X.manos_,dt,ini);ini=false;f.polo=[.85,-.45,-.3];
    if(e<.6&&sale>.3)for(const l of['R','L'])palma(f,l,[l==='R'?.28:-.28,mez(-.1,-.55,b),.9],[l==='R'?1:-1,-.1,-.1]);else if(k>.35)for(const l of['R','L'])palma(f,l,[l==='R'?.35:-.35,-.6,.7],[l==='R'?.8:-.8,-.3,-.5]);else f.giroMano.R=f.giroMano.L=null;
    const y0=suelo(y.x,y.z);p.position.set(y.x,y0,y.z);p.rotation.set(0,Y,0);
    if(!P0.puesto){if(t>=T.pone)posa();else{o.scale.setScalar(Math.max(.01,sale));o.position.set(y.x+S(Y)*bz,mez(y0,fin[1],b)+by,y.z+C(Y)*bz)}}}})}
 function acaricia(q,x_,z_){const T=TIEMPOS.caricia,m=medidas(q),y=X.yo(),va=arrima(x_,z_),Y=Math.atan2(q.x-x_,q.z-z_),D=Math.hypot(q.x-x_,q.z-z_),bajo=m.lomo[0]<.5,hK=bajo?.5:.36,L=m.cab[1]*.78,G=-Math.max(.12,m.cab[1]*.45);let ini=true;
  X.acto_({cuida:'caricia',quieto:1,crudo:1,yaw:Y,s:T.s,fin(){X.endereza_()},anima(p,P,f,t,dt){va(t);const k=Math.min(suave(t/.9),suave((T.s-t)/.95)),K=cuerpo(k,hK,bajo?.92:.72,t);
    /* del cuello a la grupa, levanta la mano y vuelve a empezar */const u=Math.max(0,t-T.pone)/1.25%1,pasa=u<.68?suave(u/.68):1-suave((u-.68)/.32),aire=u<.68?0:S((u-.68)/.32*PI),x=mez(L,G,pasa),al=mez((m.cab[0]+m.lomo[0])/2+.01,m.lomo[0],Math.min(1,pasa*1.8));
    const toca=Math.min(suave((t-.35)/.5),suave((T.s-.35-t)/.5));K.R=mx(mx(LADO.R,[-.17,.55,.2],k),[x-.02,al+.045+.07*aire,D-.085],toca);K.L=mx(LADO.L,bajo?[.13,.55,.27]:[.14,.66,.33],k);K.k=[mez(0,-.16,k),-.0+.25*x*k,0];K.G='abierta';pose(P,f,K,X.manos_,dt,ini);ini=false;f.agarre.L='suelta';f.polo=[.85,-.35,-.35];
    if(toca>.3)palma(f,'R',[.28,-.12,.95],[0,-1,-.12]);else f.giroMano.R=null;if(k>.35)palma(f,'L',[-.15,-.45,.9],[0,-1,-.45]);else f.giroMano.L=null;
    p.position.set(y.x,suelo(y.x,y.z),y.z);p.rotation.set(0,Y,0)}})}
 /* una orden con la mano: «sienta», bajando la palma; «croqueta», dibujando la vuelta con el dedo */
 function orden(q,tipo,x_,z_){const y=X.yo(),va=arrima(x_,z_),Y=Math.atan2(q.x-x_,q.z-z_),T=tipo==='panza'?7:tipo==='pata'?5.6:tipo==='rueda'?3.8:3.2;let ini=true;X.acto_({cuida:tipo,quieto:1,crudo:1,yaw:Y,s:T,fin(){X.endereza_()},anima(p,P,f,t,dt){va(t);const k=Math.min(suave(t/.55),suave((T-t)/.6)),K=tipo==='panza'?cuerpo(k,.52,.98,t):tipo==='pata'?cuerpo(k,.47,.8,t):cuerpo(k,.1,.3,t);let m;if(tipo==='pata')m=[-.05,.2*(q.figura?q.figura.alto/.475:1)+.02+.012*S(t*6),.44];else if(tipo==='panza'){/* le rasca la barriga cuando ya está boca arriba */const D=Math.hypot(q.x-y.x,q.z-y.z),e=suave((t-1.5)/.6)*suave((T-.7-t)/.5);m=mx([-.13,.55,.32],[.01+.035*C(t*5.5),(q.figura&&q.figura.alto||.45)*.46+.012*S(t*11),D-.08+.05*S(t*5.5)],e)}else if(tipo==='rueda'){const a=t*4.2;m=[-.12+.12*S(a),1.02+.12*C(a),.46]}else{const b=suave((t-.5)/.7)*(1-.35*suave((t-1.7)/.4)+.35*suave((t-2.1)/.4));m=[-.13,mez(1.32,.86,b),mez(.4,.47,b)]}
   K.R=mx(LADO.R,m,k);K.L=mx(LADO.L,[.17,.8,.24],k*.8);K.k=[-.04+.16*k,0,0];K.G='abierta';pose(P,f,K,X.manos_,dt,ini);ini=false;f.agarre.L='suelta';f.polo=[.85,-.5,-.3];if(k>.3)palma(f,'R',tipo==='panza'?[.15,-.25,.95]:tipo==='rueda'?[.1,-.35,.93]:[.05,-.1,1],tipo==='pata'?[0,1,-.1]:tipo==='rueda'?[1,-.1,0]:[0,-1,-.1]);else f.giroMano.R=null;p.position.set(y.x,suelo(y.x,y.z),y.z);p.rotation.set(0,Y,0)}})}
 const conPluma=pluma(THREE,X,{cuerpo,palma,pose,arrima,suelo,mx,LADO});
 return{util:{cuerpo,palma,pose,mx,LADO},/* se arrima a su distancia, y empieza */cuida(q,tipo,empieza){const m=medidas(q),y=X.yo(),l=Math.hypot(q.x-y.x,q.z-y.z)||1,dx=(q.x-y.x)/l,dz=(q.z-y.z)/l,D=tipo==='pluma'?1.24:/sienta|rueda|pata|panza/.test(tipo)?tipo==='panza'?.62:m.z+(tipo==='pata'?.42:.75):tipo==='caricia'?(m.lomo[0]>.5?.58:.5):m.z+.53,x=q.x-dx*D,z=q.z-dz*D;
   const ya=(x,z)=>{X.gira(Math.atan2(q.x-x,q.z-z));X.quieta();if(tipo==='pluma'){const mueve=conPluma(q,x,z);empieza&&empieza(mueve);return}empieza&&empieza();/sienta|rueda|pata|panza/.test(tipo)?orden(q,tipo,x,z):tipo==='caricia'?acaricia(q,x,z):plato(q,tipo,x,z)};
   if(X.pasa&&!X.pasa(y.x,y.z,x,z)){/* no hay sitio para arrimarse: se arrima el animal */q.x=y.x+dx*D;q.z=y.z+dz*D;ya(y.x,y.z);return}
   X.ve(x,z,()=>ya(x,z),.25)},
  cuadro(dt){for(let i=platos.length-1;i>=0;i--){const c=platos[i];c.t+=dt;const T=TIEMPOS[c.tipo];if(c.puesto)c.o.userData.lleno(1-.92*Math.max(0,Math.min(1,(c.t-T.pone)/(T.dura-T.pone))));if(c.t>T.dura+6){c.o.scale.multiplyScalar(Math.exp(-dt*9));if(c.t>T.dura+6.6){c.o.removeFromParent();c.o.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});platos.splice(i,1)}}}}}}
