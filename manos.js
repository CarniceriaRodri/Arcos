/* Coger las cosas de verdad: cada objeto dice por dónde se agarra y la mano se coloca según hacia dónde debe apuntar el objeto.
   El objeto va enganchado a la mano, así que nunca se separa de ella. */
import {GESTOS} from './gestos.js';
/* g: cómo se cierran los dedos; p: dónde queda el origen del objeto en la mano (hacia dedos, hacia pulgar, hacia palma, en metros);
   z e y: hacia dónde miran el largo y la cara de arriba del objeto; punta: extremo que trabaja */
export const TOMA={tenedor:{g:'lapiz',p:[.106,.012,.05],z:[.5,-.3,.8],y:[.5,.75,-.1],punta:[0,0,.135]},cucharilla:{g:'lapiz',p:[.106,.012,.05],z:[.5,-.3,.8],y:[.5,.75,-.1],punta:[0,0,.105]},
 cuchara:{g:'lapiz',p:[.106,.012,.05],z:[.5,-.3,.8],y:[.5,.75,-.1],punta:[0,0,.19]},cepillo:{g:'lapiz',p:[.106,.012,.05],z:[.5,-.3,.8],y:[.5,.75,-.1],punta:[0,0,.115]},
 cuchillo:{g:'puno',p:[.09,.004,.022],z:[.55,.8,.1],y:[-.7,.5,0],punta:[0,-.02,.12]},
 taza:{g:'vaso',p:[.098,.004,.002],z:[.12,0,1],y:[0,1,0],punta:[0,.045,.045]},vaso:{g:'vaso',p:[.098,.004,.008],z:[.12,0,1],y:[0,1,0],punta:[0,.05,.035]},
 manzana:{g:'vaso',p:[.092,.01,.004],z:[.1,0,1],y:[0,1,0],punta:[0,.008,.07]},movil:{g:'movil',p:[.082,-.012,.018],z:[0,0,-1],y:[.86,.5,0],punta:[0,.03,0]},
 estropajo:{g:'plato',p:[.05,0,.0],z:[1,0,0],y:[0,0,-1],punta:[0,-.04,.05]}};
/* deja las manos libres */export const suelta=q=>{const f=q.f;if(q.util){q.util.removeFromParent();q.util=null}if(q.libro){q.libro.removeFromParent();q.libro=null}if(f){f.manos.R=f.manos.L=f.giroMano.R=f.giroMano.L=null;f.agarre.R=f.agarre.L='suelta';f.cabeceo=0;f.polo=null}};
export function manitas(THREE,K){const V=()=>new THREE.Vector3(),a=V(),b=V(),c=V(),m=new THREE.Matrix4(),W=V(),qo=new THREE.Quaternion();
 /* giro cuyo eje z es dir y cuyo eje y se acerca a arr */const giro=(dir,arr,q=new THREE.Quaternion())=>{c.set(...dir).normalize();b.set(...arr);b.addScaledVector(c,-b.dot(c)).normalize();a.crossVectors(b,c);return q.setFromRotationMatrix(m.makeBasis(a,b,c))};
 /* giro de la mano a partir de dedos y palma */const palma=(U,P,q)=>{a.set(...U).normalize();c.set(...P);c.addScaledVector(a,-c.dot(a)).normalize();b.crossVectors(c,a);return q.setFromRotationMatrix(m.makeBasis(a,b,c))};
 const lado=(l,v)=>l==='R'?[v[0],-v[1],v[2]]:v,tomas={},toma=(k,l)=>{const id=k+l;if(!tomas[id]){const T=TOMA[k];tomas[id]={q:giro(lado(l,T.z),lado(l,T.y)),p:V().set(...lado(l,T.p)),w:V().set(...T.punta),g:T.g}}return tomas[id]};
 /* un cuadro del gesto que hace q; devuelve lo que pide el gesto */
 const mueve=(q,dt)=>{const g=q.gm,f=q.f,h=f.hueso('Head');if(!g)return;/* la boca, para comer y beber */if(h){f.enCabeza('boca',W);q.caj.worldToLocal(W);q.boca=[W.x,W.y,W.z]}
  g.t+=dt;const o=GESTOS[g.n](g.t,q),e=q.sent?1:q.talla;f.cabeceo=o.cab??.5;f.polo=o.polo||null;
  if(o.util&&(!q.util||q.util.userData.k!==o.util)){if(q.util)q.util.removeFromParent();q.util=K.util(o.util);q.util.userData.k=o.util}
  if(o.util&&f.palma){const M=f.palma[o.mano||'R'],T=toma(o.util,o.mano||'R');if(q.util.parent!==M){M.add(q.util);q.util.quaternion.copy(T.q);q.util.position.copy(T.p).multiplyScalar(f.tamMano)}q.util.visible=g.t>.35;const k=q.util.userData.bocado;if(k)k.visible=!!o.bocado}
  for(const l of['R','L']){const p=o[l];if(!p){f.manos[l]=null;f.giroMano[l]=null;f.agarre[l]='suelta';continue}const G=q['g'+l]||(q['g'+l]=new THREE.Quaternion()),X=q['m'+l]||(q['m'+l]=V()),mio=o.util&&l===(o.mano||'R');let gira=null;X.set(p[0],p[1]*(o.fijo?1:e),p[2]);
   if(mio&&o.dir){const T=toma(o.util,l);giro(o.dir,o.arr||[0,1,0],qo);gira=G.copy(qo).multiply(c0.copy(T.q).invert());/* lo que manda es dónde está la punta */if(o.punta){W.copy(T.w).applyQuaternion(T.q).addScaledVector(T.p,f.tamMano).applyQuaternion(G);X.sub(W)}}
   else if(o['m'+l]){gira=palma(...o['m'+l],G)}
   f.manos[l]=X;f.giroMano[l]=gira;f.agarre[l]=mio?TOMA[o.util].g:o['g'+l]||'suelta'}
  if(o.libro){if(!q.libro){q.libro=K.util('libro');q.caj.add(q.libro)}q.libro.position.set(o.libro[0],o.libro[1]*e,o.libro[2]);giro(o.cara[0],o.cara[1],q.libro.quaternion);q.libro.userData.pasa(o.hoja||0,o.pag||0)}
  g.sale=o;return o};const c0=new THREE.Quaternion();
 return{mueve,suelta,toma,giro,TOMA}}
