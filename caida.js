/* Caídas con cuerpo articulado. Al recibir el golpe, la persona deja de estar animada y pasa a ser 15 puntos (cadera, pecho, cabeza, codos, manos,
   rodillas, pies…) unidos por huesos que no estiran y articulaciones con tope. Pesan, chocan con el suelo real —también en cuesta—,
   no atraviesan paredes y ponen las manos por delante. Cuando se paran, se incorporan pasando por posturas de verdad:
   boca abajo, a gatas y rodilla en tierra; boca arriba, sentarse y rodilla en tierra. */
const HUESO=['Pelvis','Neck','Head','L_UpperArm','L_Forearm','L_Hand','R_UpperArm','R_Forearm','R_Hand','L_Thigh','L_Calf','L_Foot','R_Thigh','R_Calf','R_Foot'];
const R=[.12,.11,.11,.075,.05,.045,.075,.05,.045,.1,.065,.075,.1,.065,.075],MOV=[.55,.55,1,.8,1.3,1.7,.8,1.3,1.7,.6,1,1.4,.6,1,1.4];
const FIJA=[[0,9],[0,12],[9,12],[1,3],[1,6],[3,6],[0,1],[1,2],[3,4],[4,5],[6,7],[7,8],[9,10],[10,11],[12,13],[13,14]];
/* pareja, mínimo y máximo respecto a la postura de pie */
const HOLGURA=[[9,3,.8,1.05],[12,6,.8,1.05],[9,6,.82,1.06],[12,3,.82,1.06],[2,3,.82,1.12],[2,6,.82,1.12],[2,0,.8,1.02]];
/* posturas para levantarse: metros, x a su izquierda, y arriba, z al frente (para 1,75 m) */
const simetrica=a=>{const s=q=>[-q[0],q[1],q[2]],[p,c,h,sh,el,ha,hi,kn,ft]=a;return[p,c,h,sh,el,ha,s(sh),s(el),s(ha),hi,kn,ft,s(hi),s(kn),s(ft)]};
const GATAS=simetrica([[0,.5,-.3],[0,.62,.2],[0,.74,.43],[.17,.57,.17],[.21,.31,.17],[.19,.06,.24],[.09,.48,-.3],[.12,.08,-.24],[.12,.09,-.66]]),
 SENTADO=simetrica([[0,.13,0],[0,.62,-.2],[0,.83,-.17],[.18,.56,-.2],[.31,.34,-.33],[.29,.05,-.4],[.09,.13,.02],[.15,.44,.38],[.14,.08,.62]]),
 RODILLA=[[0,.52,-.1],[0,1.0,.07],[0,1.22,.13],[.17,.94,.06],[.27,.68,-.02],[.2,.55,.2],[-.17,.94,.06],[-.28,.72,.1],[-.15,.6,.3],[.09,.5,-.1],[.1,.08,-.13],[.1,.1,-.55],[-.09,.5,-.09],[-.13,.53,.31],[-.13,.09,.27]];
const suave=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
export function caida(THREE,f,{suelo,libre}){const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion();
 const H=f.huesos,B=HUESO.map(n=>f.hueso(n)),P=HUESO.map(V),A=HUESO.map(V),P0=HUESO.map(V),W0=new Map(),D=[],G=[],a=V(),b=V(),c=V(),d=V(),m4=new THREE.Matrix4(),QP=Q(),QC=Q(),iP=Q(),iC=Q(),q1=Q(),q2=Q();
 let fase=null,t=0,quieto=0,desde=null,L=1,raiz0=V(),pel0=V(),dir={x:0,z:1},ulti={x:0,z:0},resto=0;const C={activa:false,x:0,z:0,yaw:0,get fase(){return fase}};
 const larga=(i,j)=>P0[i].distanceTo(P0[j]);
 /* sistema de tres ejes: izquierda, arriba y frente */
 const marco=(izq,der,abajo,arriba,q)=>{a.subVectors(izq,der).normalize();b.subVectors(arriba,abajo);b.addScaledVector(a,-b.dot(a)).normalize();c.crossVectors(a,b);return q.setFromRotationMatrix(m4.makeBasis(a,b,c))};
 const cadera=q=>marco(P[9],P[12],P[0],P[1],q),pecho=q=>marco(P[3],P[6],P[0],P[1],q);
 function tirar({vx=0,vz=0,ux=0,uz=0,fuerza=3,alto=.5,arriba=1}){f.grupo.updateMatrixWorld(true);B.forEach((h,i)=>P0[i].setFromMatrixPosition(h.matrixWorld));{/* la cabeza, hasta la coronilla */a.subVectors(P0[2],P0[1]).normalize();P0[2].addScaledVector(a,.13)}
  P.forEach((p,i)=>p.copy(P0[i]));W0.clear();for(const h of H){const q=Q();h.getWorldQuaternion(q);W0.set(h,q)}raiz0.setFromMatrixPosition(H[0].matrixWorld);pel0.copy(P0[0]);cadera(iP).invert();pecho(iC).invert();
  D.length=G.length=0;for(const[i,j]of FIJA)D.push([i,j,larga(i,j)]);for(const[i,j,n,x]of HOLGURA)G.push([i,j,larga(i,j)*n,larga(i,j)*x]);
  /* codo y rodilla no se cierran del todo; las rodillas y los pies no se cruzan */
  for(const[i,j,k]of[[3,4,5],[6,7,8]])G.push([i,k,(larga(i,j)+larga(j,k))*.34,1e9]);for(const[i,j,k]of[[9,10,11],[12,13,14]])G.push([i,k,(larga(i,j)+larga(j,k))*.36,1e9]);G.push([10,13,.13,1e9],[11,14,.13,1e9],[5,0,.17,1e9],[8,0,.17,1e9],[10,1,.33,1e9],[13,1,.33,1e9],[2,10,.25,1e9],[2,13,.25,1e9]);
  L=(P0[1].y-Math.min(P0[11].y,P0[14].y))/1.4;const h0=suelo(P[0].x,P[0].z),alt=P0[2].y-h0;
  /* el golpe empuja más a lo que está a su altura: bajo, barre las piernas; alto, tumba hacia atrás */
  P.forEach((p,i)=>{const h=(p.y-h0)/alt,k=Math.exp(-(((h-alto)/.42)**2)),g=(i*37%7-3)*.05;A[i].set(vx+ux*fuerza*(.35+.85*k)+uz*g*fuerza,arriba*(.5+.7*k),vz+uz*fuerza*(.35+.85*k)-ux*g*fuerza)});
  A.forEach((v,i)=>v.multiplyScalar(-1/120).add(P[i]));const l=Math.hypot(ux,uz)||1;dir={x:ux/l,z:uz/l};ulti={x:P[0].x,z:P[0].z};fase='cae';t=quieto=resto=0;C.activa=true;C.x=P[0].x;C.z=P[0].z;f.trapo=aplicar;return C}
 const une=(i,j,l)=>{a.subVectors(P[j],P[i]);const d=a.length()||1e-6,k=(d-l)/d/(MOV[i]+MOV[j]);P[i].addScaledVector(a,k*MOV[i]);P[j].addScaledVector(a,-k*MOV[j])};
 function topes(){for(let n=0;n<5;n++){for(const[i,j,l]of D)une(i,j,l);for(const[i,j,n0,x]of G){const d=P[i].distanceTo(P[j]);if(d<n0)une(i,j,n0);else if(d>x)une(i,j,x)}}
  /* la rodilla dobla hacia delante y el codo hacia atrás */
  a.subVectors(P[9],P[12]).normalize();b.subVectors(P[1],P[0]).normalize();c.crossVectors(a,b);for(const[i,j,k]of[[9,10,11],[12,13,14]]){d.addVectors(P[i],P[k]).multiplyScalar(.5).sub(P[j]).negate();const s=d.dot(c);if(s<.015)P[j].addScaledVector(c,(.015-s)*.6)}
  a.subVectors(P[3],P[6]).normalize();c.crossVectors(a,b);for(const[i,j,k]of[[3,4,5],[6,7,8]]){d.addVectors(P[i],P[k]).multiplyScalar(.5).sub(P[j]).negate();const s=d.dot(c);if(s>.02)P[j].addScaledVector(c,(.02-s)*.5)}}
 const tierra=(p,r)=>{const g=suelo(p.x,p.z)+r;if(p.y<g){p.y=g;return true}return false};
 function paso(h){t+=h;let toca=0;const x0=P[0].x,z0=P[0].z,e=.8,gx=(suelo(x0+e,z0)-suelo(x0-e,z0))/(2*e),gz=(suelo(x0,z0+e)-suelo(x0,z0-e))/(2*e),cuesta=Math.hypot(gx,gz);
  const manosFuera=t<1.1?1:0;for(let i=0;i<15;i++){const p=P[i],o=A[i],vx=(p.x-o.x)*.9985,vy=(p.y-o.y)*.9985,vz=(p.z-o.z)*.9985;o.copy(p);p.x+=vx;p.y+=vy-9.81*h*h;p.z+=vz}
  /* reflejo: las manos van hacia donde se cae y la barbilla se guarda */
  if(manosFuera&&P[1].y-suelo(P[1].x,P[1].z)<1.35*L){for(const i of[5,8]){a.set(P[1].x+dir.x*.42*L+(i===5?1:-1)*dir.z*.18,suelo(P[1].x,P[1].z)+.1,P[1].z+dir.z*.42*L-(i===5?1:-1)*dir.x*.18).sub(P[i]);P[i].addScaledVector(a.normalize(),26*h*h)}P[2].y+=5*h*h}
  topes();for(let i=0;i<15;i++){const p=P[i],o=A[i];if(tierra(p,R[i]*L)){toca++;/* rozamiento: en llano frena pronto; en una cuesta fuerte se rueda */const k=cuesta>.3?.035:i===11||i===14?.09:.16;o.x+=(p.x-o.x)*k;o.z+=(p.z-o.z)*k;const vy=p.y-o.y;if(vy<0)o.y=p.y+vy*.12;else o.y+=vy*.7}
   if(libre&&!libre(ulti.x,ulti.z,p.x,p.z)){const vx=p.x-o.x,vz=p.z-o.z;p.x=o.x;p.z=o.z;o.x+=vx*.25;o.z+=vz*.25}}
  if(!libre||libre(ulti.x,ulti.z,P[0].x,P[0].z))ulti={x:P[0].x,z:P[0].z};
  let v=0;for(let i=0;i<15;i++)v+=P[i].distanceTo(A[i]);v/=15*h;if(toca>4&&v<.32)quieto+=h;else quieto=Math.max(0,quieto-h);
  if((quieto>.3&&t>.7)||t>4.5){fase='posa';t=0;desde=P.map(p=>p.clone());pecho(q1);const boca=c.set(0,0,1).applyQuaternion(q1).y>0;/* rumbo con el que se levantará */a.subVectors(P[1],P[0]);if(boca)a.negate();C.yaw=Math.atan2(a.x,a.z);C.boca=boca?'arriba':'abajo';ancla.set(P[0].x,0,P[0].z)}}
 const ancla=V();
 /* lleva los puntos a una postura, respetando el largo de los huesos y el suelo */
 function posar(pose,de,k){const s=Math.sin(C.yaw),co=Math.cos(C.yaw);pose.forEach(([x,y,z],i)=>{x*=L;y*=L;z*=L;const X=ancla.x+x*co+z*s,Z=ancla.z-x*s+z*co;a.set(X,suelo(X,Z)+y,Z);P[i].lerpVectors(de[i],a,k)});for(let n=0;n<4;n++){for(const[i,j,l]of D)une(i,j,l);for(let i=0;i<15;i++)tierra(P[i],R[i]*L*.8)}}
 let mezcla=0;const plan=()=>C.boca==='arriba'?[[SENTADO,.75],[RODILLA,.7]]:[[GATAS,.8],[RODILLA,.65]];
 function cuadro(dt){if(!C.activa)return true;if(fase==='cae'){resto=Math.min(.05,resto+dt);while(resto>=1/120&&fase==='cae'){paso(1/120);resto-=1/120}C.x=ulti.x;C.z=ulti.z;C.y=P[0].y;return false}
  t+=dt;const pl=plan();if(fase==='posa'){/* un respiro en el suelo antes de moverse */if(t<.45)return false;const k=(t-.45)/pl[0][1];posar(pl[0][0],desde,suave(k));if(k>=1){fase='sube';t=0;desde=P.map(p=>p.clone())}}
  else if(fase==='sube'){const k=(t-.12)/pl[1][1];posar(pl[1][0],desde,suave(k));if(k>=1){fase='pie';t=0;mezcla=0}}
  else if(fase==='pie'){mezcla=suave(t/.75);if(t>=.75){fase=null;C.activa=false;f.trapo=null;mezcla=0;C.x=ancla.x;C.z=ancla.z;return true}}
  C.x=ancla.x;C.z=ancla.z;return false}
 /* pasa los 15 puntos al esqueleto: tronco por su orientación, brazos y piernas por la dirección de cada hueso */
 const W=new Map(),TOT=new Map();
 const LIMB=[['L_UpperArm',3,4],['L_Forearm',4,5],['L_Hand',4,5],['R_UpperArm',6,7],['R_Forearm',7,8],['R_Hand',7,8],['L_Thigh',9,10],['L_Calf',10,11],['L_Foot',10,11],['R_Thigh',12,13],['R_Calf',13,14],['R_Foot',13,14]],lim=new Map(LIMB.map(([n,i,j])=>[f.hueso(n),[i,j]]));const pec=new Set(['Spine2','Neck','Head','L_Clavicle','R_Clavicle'].map(n=>f.hueso(n)).filter(Boolean)),medio=f.hueso('Spine1');
 function aplicar(){const antesQ=H.map(h=>h.quaternion.clone()),antesP=H[0].position.clone();cadera(QP).multiply(iP);pecho(QC).multiply(iC);
  for(const h of H){const p=h.parent;let tot;const l=lim.get(h);if(l){const base=lim.has(p)?TOT.get(p):l[0]>8?QP:QC;a.subVectors(P0[l[1]],P0[l[0]]).normalize().applyQuaternion(base);b.subVectors(P[l[1]],P[l[0]]).normalize();tot=q1.setFromUnitVectors(a,b).multiply(base).clone()}else if(pec.has(h))tot=QC.clone();else if(h===medio)tot=QP.clone().slerp(QC,.5);else if(lim.has(p))tot=TOT.get(p).clone();else tot=QP.clone();
   TOT.set(h,tot);const w=tot.clone().multiply(W0.get(h));let wp=W.get(p);if(!wp){wp=Q();p.getWorldQuaternion(wp)}h.quaternion.copy(wp).invert().multiply(w);W.set(h,w)}
  W.clear();TOT.clear();
  a.subVectors(raiz0,pel0).applyQuaternion(QP).add(P[0]);H[0].parent.updateWorldMatrix(true,false);H[0].position.copy(H[0].parent.worldToLocal(a));
  if(mezcla>0){H.forEach((h,i)=>h.quaternion.slerp(antesQ[i],mezcla));H[0].position.lerp(antesP,mezcla)}H[0].updateMatrixWorld(true)}
 return Object.assign(C,{tirar,cuadro,parar(){C.activa=false;fase=null;f.trapo=null}})}
const SUMA=new WeakMap();
/* traspié: un golpe flojo no tira a nadie; se va un paso, abre los brazos y recupera el equilibrio. k va de 0 a 1 */
export function traspie(partes,k,ux,uz,yaw,i=0){const s=Math.sin(Math.PI*k)*(1-k*.25),al=ux*Math.sin(yaw)+uz*Math.cos(yaw),la=ux*Math.cos(yaw)-uz*Math.sin(yaw),z=Math.sin(k*Math.PI*3);
 /* suma el gesto a la animación; si nadie la ha repuesto desde el cuadro anterior, quita antes lo que se sumó */
 const suma=(e,x,z)=>{const r=e.rotation,m=SUMA.get(e)||{};if(m.x===r.x)r.x-=m.dx;if(m.z===r.z)r.z-=m.dz;r.x+=x;r.z+=z;m.x=r.x;m.z=r.z;m.dx=x;m.dz=z;SUMA.set(e,m)};
 suma(partes.cuerpo,.34*s*al,-.26*s*la);partes.brazos.forEach((e,n)=>{const l=n?1:-1;suma(e,-.35*s*al,l*(.75+.25*z*l)*s)});partes.codos.forEach(e=>suma(e,-.5*s,0));
 partes.piernas.forEach((e,n)=>{const p=(n^i&1)?1:-1;suma(e,-.55*s*al*Math.max(0,p*z+.35)*Math.sign(p*z+.35||1)-.2*s*al,(n?1:-1)*.16*s)});partes.rodillas.forEach((e,n)=>suma(e,.45*s*(n?.6:1),0))}
/* cosas que caen y ruedan enteras (motos, bicis): ocho esquinas unidas entre sí */
export function bulto({medio,x,y,z,yaw,ux,uz,fuerza=3,suelo,libre}){const[hx,hy,hz]=medio,s=Math.sin(yaw),c=Math.cos(yaw),P=[],A=[],E=[];
 for(const i of[-1,1])for(const j of[0,2])for(const k of[-1,1]){const u=i*hx,w=k*hz,p=[x+u*c+w*s,y+j*hy+.02,z-u*s+w*c];P.push(p);const f=fuerza*(j?1.1:.45);A.push([p[0]-ux*f/120,p[1]-1.1/120,p[2]-uz*f/120])}
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)E.push([i,j,Math.hypot(...[0,1,2].map(q=>P[i][q]-P[j][q]))]);
 const o={x,y:y+hy,z,hy,q:{x:0,y:s?Math.sin(yaw/2):0,z:0,w:Math.cos(yaw/2)},quieto:0};let ax=x,az=z,resto=0;
 const u=(a,b)=>{const v=[0,1,2].map(q=>b[q]-a[q]),l=Math.hypot(...v)||1;return v.map(e=>e/l)},med=l=>[0,1,2].map(q=>l.reduce((s,i)=>s+P[i][q],0)/l.length);
 o.paso=dt=>{resto=Math.min(.05,resto+dt);while(resto>1/120){resto-=1/120;if(o.quieto>.6)break;let v=0;for(let i=0;i<8;i++){const p=P[i],a=A[i],d=[0,1,2].map(q=>(p[q]-a[q])*.998);A[i]=p.slice();for(let q=0;q<3;q++)p[q]+=d[q];p[1]-=9.81/14400;v+=Math.hypot(...d)*120/8}
   for(let n=0;n<5;n++)for(const[i,j,l]of E){const p=P[i],q=P[j],e=[0,1,2].map(k=>q[k]-p[k]),d=Math.hypot(...e)||1,k=(d-l)/d/2;for(let r=0;r<3;r++){p[r]+=e[r]*k;q[r]-=e[r]*k}}
   for(let i=0;i<8;i++){const p=P[i],a=A[i],g=suelo(p[0],p[2]);if(p[1]<g){p[1]=g;a[0]+=(p[0]-a[0])*.07;a[2]+=(p[2]-a[2])*.07;a[1]=p[1]+Math.min(0,p[1]-a[1])*.15}if(libre&&!libre(ax,az,p[0],p[2])){p[0]=a[0];p[2]=a[2]}}
   const m=med([0,1,2,3,4,5,6,7]);o.x=m[0];o.y=m[1];o.z=m[2];if(!libre||libre(ax,az,m[0],m[2])){ax=m[0];az=m[2]}o.quieto=v<.12?o.quieto+1/120:0}
  const X=u(med([0,1,2,3]),med([4,5,6,7])),Y0=u(med([0,1,4,5]),med([2,3,6,7])),k=X[0]*Y0[0]+X[1]*Y0[1]+X[2]*Y0[2],Y=u([0,0,0],Y0.map((e,i)=>e-X[i]*k)),Z=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]];
  const t=X[0]+Y[1]+Z[2],q=o.q;if(t>0){const r=Math.sqrt(t+1)*2;q.w=r/4;q.x=(Y[2]-Z[1])/r;q.y=(Z[0]-X[2])/r;q.z=(X[1]-Y[0])/r}else if(X[0]>Y[1]&&X[0]>Z[2]){const r=Math.sqrt(1+X[0]-Y[1]-Z[2])*2;q.w=(Y[2]-Z[1])/r;q.x=r/4;q.y=(Y[0]+X[1])/r;q.z=(Z[0]+X[2])/r}else if(Y[1]>Z[2]){const r=Math.sqrt(1+Y[1]-X[0]-Z[2])*2;q.w=(Z[0]-X[2])/r;q.x=(Y[0]+X[1])/r;q.y=r/4;q.z=(Z[1]+Y[2])/r}else{const r=Math.sqrt(1+Z[2]-X[0]-Y[1])*2;q.w=(X[1]-Y[0])/r;q.x=(Z[0]+X[2])/r;q.y=(Z[1]+Y[2])/r;q.z=r/4}};
 return o}
