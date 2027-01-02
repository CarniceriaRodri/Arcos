/* Vida en las calles: estilos de vía, coches (aparcados y en marcha) y rótulos de comercios y calles.
   Las vías y comercios son de OpenStreetMap; los coches son decorativos. */
import {modelo,TIPOS,MEDIDAS,talla,rueda,materiales,LARGOS,sombra,huella,DE_INICIO} from './coche.js';
import {clave as casilla,enPoligono} from './motor.js';import {aligerar} from './ligero.js';import {APARCADOS} from './calle_buleria.js';
export const VIAS={secondary:[7,'#55585d',true],secondary_link:[5,'#55585d'],tertiary:[6,'#64676b',true],tertiary_link:[4.5,'#64676b'],primary:[8,'#4c4f54',true],
 unclassified:[4.5,'#85878a'],residential:[4.5,'#8e8f91'],service:[3.2,'#9d9c99'],living_street:[4,'#cfc3a6'],pedestrian:[4,'#ded3ba'],footway:[1.8,'#d6ccb6'],
 steps:[2,'#b9ab8e'],track:[3,'#b08a5c'],path:[1.4,'#a98557'],busway:[4,'#77797d'],construction:[4,'#c4a56a']};
const azar=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
const COLORES=['#e9e9e6','#e9e9e6','#b9bcc0','#8b9096','#2e3135','#a8302b','#274c7a','#5d6b58','#1f2226','#f1f1ee','#565b61','#c9ccce'];

export function coches(THREE,mergeGeometries,escena,vias,edificios,heightAt){
 const celda=new Map();
 for(const b of edificios){const P=b.points;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  for(let i=Math.floor(x0/40);i<=Math.floor(x1/40);i++)for(let j=Math.floor(z0/40);j<=Math.floor(z1/40);j++){const k=casilla(i,j);(celda.get(k)||celda.set(k,[]).get(k)).push(P)}}
 const dentro=(x,z)=>{const l=celda.get(casilla(Math.floor(x/40),Math.floor(z/40)));if(l)for(let i=0;i<l.length;i++)if(enPoligono(l[i],x,z))return true;return false};
 /* la mitad de coches que antes, y ninguno aparcado en las callejas del casco */
 const APARCA={residential:.15,tertiary:.1,service:.12,secondary:.05,unclassified:.1};
 const calleja=v=>/^(residential|living_street|service)$/.test(v.kind)&&Math.hypot(v.points[0][0]-300,v.points[0][1]-500)<700;
 const lista=[];
 vias.forEach((v,n)=>{const p=APARCA[v.kind];if(!p||v.ruta||v.propia||v.name==='Calle Cuesta de Belén'||calleja(v))return;const ancho=VIAS[v.kind][0];let resto=6;
  for(let s=0;s<v.points.length-1;s++){const[x0,z0]=v.points[s],[x1,z1]=v.points[s+1],L=Math.hypot(x1-x0,z1-z0);if(L<.5)continue;const ux=(x1-x0)/L,uz=(z1-z0)/L;
   for(;resto<L-3;resto+=7){const r=azar(n,s*100+resto);if(r>p||resto<3)continue;const lado=azar(resto,n)<.5?1:-1,o=ancho/2-.85,x=x0+ux*resto-uz*o*lado,z=z0+uz*resto+ux*o*lado;
    if([1,-1].some(k=>dentro(x0+ux*resto-uz*(ancho/2+1.3)*k,z0+uz*resto+ux*(ancho/2+1.3)*k)))continue;
    if([[0,0],[2,.9],[2,-.9],[-2,.9],[-2,-.9]].some(([a,b])=>dentro(x+ux*a-uz*b,z+uz*a+ux*b)))continue;
    lista.push({x,z,ux:ux*lado,uz:uz*lado,c:COLORES[Math.floor(azar(x,z)*COLORES.length)]})}
   resto-=L}});
 if(lista.length>450){const paso=lista.length/450;const f=[];for(let i=0;i<450;i++)f.push(lista[Math.floor(i*paso)]);lista.length=0;lista.push(...f)}
 lista.push(...APARCADOS);
 /* coches: detalle completo solo de cerca; de lejos, una caja de dos piezas. Se recalcula qué se dibuja según dónde se mira. */
 const MAT=materiales(THREE),MOLDES=TIPOS.slice(0,DE_INICIO).map(t=>modelo(THREE,mergeGeometries,t)),MODELOS=MOLDES.map(m=>m.piezas.map(([geo,n])=>[geo,n==='pintura'?null:n,MAT[n]]));
 const cajaG=(a,h,l,y,z)=>{const g=new THREE.BoxGeometry(a,h,l);g.translate(0,y,z);return g};
 const BAJO=[[cajaG(1.75,.62,4.1,.62,0),null,new THREE.MeshLambertMaterial({color:0xffffff})],[cajaG(1.55,.5,2.1,1.17,-.25),'#1d252d',new THREE.MeshLambertMaterial({color:0x1d252d})]];
 const o=new THREE.Object3D(),col=new THREE.Color();
 const crear=(piezas,n)=>({n:0,max:n,piezas,mallas:piezas.map(([geo,,mat])=>{const m=new THREE.InstancedMesh(geo,mat,n);m.count=0;m.visible=false;m.receiveShadow=true;m.frustumCulled=false;if(mat===MAT.cristal){m.renderOrder=2;m.layers.set(0)}escena.add(m);return m})});
 /* las ruedas de todos los coches cercanos, en una sola malla: giran con la velocidad y las de delante se orientan */
 const RUEDA=rueda(THREE,mergeGeometries);let ruedaL=RUEDA;try{ruedaL=aligerar(THREE,RUEDA,.3,.03)}catch(e){}
 const juegoRuedas=(n,G=RUEDA)=>{const m=new THREE.InstancedMesh(G,MAT.rueda,n);m.count=0;m.frustumCulled=false;m.receiveShadow=true;escena.add(m);return m};
 const ejeM=new THREE.Matrix4(),ruM=new THREE.Matrix4(),qE=new THREE.Quaternion(),eE=new THREE.Euler(0,0,0,'YXZ'),pE=new THREE.Vector3(),sE=new THREE.Vector3();
 const ruedasDe=(M,t,base,c)=>{const d=MOLDES[t];for(const[x,z,del]of d.ruedas){if(M.count>=M.instanceMatrix.count)return;const k=d.r/.333;eE.set((c.rueda||0)*(x<0?-1:1),(del?c.volante||0:0)+(x<0?Math.PI:0),0);ejeM.compose(pE.set(x,d.r,z),qE.setFromEuler(eE),sE.setScalar(k));M.setMatrixAt(M.count++,ruM.multiplyMatrices(base,ejeM))}};
 const S=sombra(THREE),sombras=n=>{const m=new THREE.InstancedMesh(S.geo,S.mat,n);m.count=0;m.frustumCulled=false;m.layers.set(1);m.renderOrder=1;escena.add(m);return m},smM=new THREE.Matrix4();
 const vaciar=l=>l.n=0;
 const poner=(l,c)=>{if(l.n>=l.max)return;const i=l.n++,y0=(c.y??heightAt(c.x,c.z))+.42,e=LARGOS(c.t)?2.5:1.4,ya=heightAt(c.x+c.ux*e,c.z+c.uz*e),yb=heightAt(c.x-c.ux*e,c.z-c.uz*e),cab=Math.atan2(ya-yb,e*2);let lad=0,sube=0;
  /* de cerca, las cuatro ruedas tocan el suelo: se inclina también de lado */
  if(l.ruedas){const w=.75,yi=heightAt(c.x+c.uz*w,c.z-c.ux*w),yd=heightAt(c.x-c.uz*w,c.z+c.ux*w);lad=Math.atan2(yi-yd,w*2);if(c.y===undefined)sube=(Math.max((ya+yb)/2,(yi+yd)/2)-heightAt(c.x,c.z))/2}
  o.position.set(c.x,y0+sube-(l.ruedas?.04:0),c.z);o.rotation.set(-cab,c.yaw===undefined?Math.atan2(c.ux,c.uz):c.yaw,lad,'YXZ');if(l.ruedas)o.scale.setScalar(1);else{const D=MEDIDAS[TIPOS[c.t||0]];o.scale.set(D.A/1.75,c.t===4?2.05:c.t===5?1.95:(D.techo||1.5)/1.45,D.L/4.1)}o.updateMatrix();if(l.ruedas){ruedasDe(l.ruedas,c.t,o.matrix,c);const m=l.sombras,h=huella(c.t);if(m.count<m.instanceMatrix.count)m.setMatrixAt(m.count++,smM.makeScale(h[0],1,h[1]).setPosition(0,.05,0).premultiply(o.matrix))}l.mallas.forEach((m,k)=>{m.setMatrixAt(i,o.matrix);if(!l.piezas[k][1])m.setColorAt(i,col.set(c.c))})};
 const cerrar=l=>l.mallas.forEach(e=>{e.count=l.n;e.visible=l.n>0;e.instanceMatrix.needsUpdate=true;if(e.instanceColor)e.instanceColor.needsUpdate=true});
 const tipoDe=i=>[0,1,0,2,1,0,3,2][i%8];
 /* el modelo definitivo de cada uno: los nuevos se van montando después de cargar y el cambio se hace sin que se vea */const NUEVO=[8,7,6,null,9,11,10,6,8,null,7,6,11,9,8,10],nuevoDe=i=>NUEVO[(i*7+3)%16];
 lista.forEach((c,i)=>{c.t=tipoDe(i);c.t2=nuevoDe(i)});
 const malla=new Map();for(const c of lista){const k=casilla(Math.floor(c.x/20),Math.floor(c.z/20));(malla.get(k)||malla.set(k,[]).get(k)).push(c)}
 /* a más de 20 m basta con un tercio de los triángulos (meshoptimizer): no se nota */const ALIGERADOS=MODELOS.map(p=>p.map(([g,n,m])=>{try{return[aligerar(THREE,g,.32,.012),n,m]}catch(e){return[g,n,m]}}));
 const medios=(n,M,B)=>MOLDES.map((_,t)=>Object.assign(crear(ALIGERADOS[t],LARGOS(t)?4:n),{ruedas:M,sombras:B})),conRuedas=(n,M,B)=>MOLDES.map((_,t)=>Object.assign(crear(MODELOS[t],LARGOS(t)?4:n),{ruedas:M,sombras:B}));
 const ruedasQ=juegoRuedas(360),ruedasA=juegoRuedas(320),ruedasQm=juegoRuedas(360,ruedaL),ruedasAm=juegoRuedas(320,ruedaL),sombrasQ=sombras(90),sombrasA=sombras(80),quietos={cerca:conRuedas(40,ruedasQ,sombrasQ),medio:medios(40,ruedasQm,sombrasQ),lejos:crear(BAJO,900)};
 /* en marcha: circulan por la derecha, respetan el sentido único y el límite de cada vía, frenan en las curvas
    y ceden en los cruces al que ya está dentro o llega por la derecha. */
 const VEL={secondary:11,tertiary:8.3,residential:5.5,unclassified:5.5,living_street:2.8,service:3};
 const ruta=pts=>{const tr=[];let T=0;for(let s=0;s<pts.length-1;s++){const[a,b]=pts[s],[c,d]=pts[s+1],L=Math.hypot(c-a,d-b);if(L<.5)continue;tr.push({a,b,ux:(c-a)/L,uz:(d-b)/L,ini:T,L});T+=L}return{tr,T}};
 const lado=k=>Math.min(1.5,Math.max(1.1,(VIAS[k]||[4])[0]/2-1.2));
  /* en las callejas los coches solo bajan; si el sentido legal de una es de subida, se queda sin tráfico */
 const sentidoDe=v=>{if(v.ruta||!calleja(v))return v.oneway||0;const a=v.points[0],b=v.points[v.points.length-1],d=heightAt(a[0],a[1])-heightAt(b[0],b[1]);if(Math.abs(d)<.5)return v.oneway||1;const baja=d>0?1:-1;return v.oneway&&v.oneway!==baja?null:baja};
 /* vías cuyo eje atraviesa casas: fuera, así ningún coche tiene que esconderse de golpe */
 const despejado=v=>{if(v.ruta)return true;let mal=0,n=0;for(let s=0;s<v.points.length-1;s++){const[a,b]=v.points[s],[c,d]=v.points[s+1],L=Math.hypot(c-a,d-b);for(let t=1;t<L;t+=3){n++;if(dentro(a+(c-a)*t/L,b+(d-b)*t/L))mal++}}return mal<=n*.05};
 const red=vias.filter(v=>VEL[v.kind]&&sentidoDe(v)!==null&&despejado(v)).map(v=>({...ruta(v.points),lado:lado(v.kind),vmax:VEL[v.kind],ow:sentidoDe(v),kind:v.kind,fija:v.ruta,...(v.ruta?{lado:0}:{})})).filter(r=>r.T>1);
 /* cruces: puntos donde se juntan tres o más ramales */
 const clave=(x,z)=>Math.round(x)+','+Math.round(z),nudos=new Map();
 for(const r of red){const P=[...r.tr.map(t=>[t.a,t.b,t.ini]),(t=>[t.a+t.ux*t.L,t.b+t.uz*t.L,r.T])(r.tr[r.tr.length-1])];
  P.forEach(([x,z,s],i)=>{const k=clave(x,z),n=nudos.get(k)||nudos.set(k,{x,z,grado:0,salidas:[]}).get(k);n.grado+=i===0||i===P.length-1?1:2;n.salidas.push({r,s})})}
 for(const n of nudos.values())for(const{r,s}of n.salidas)if(n.grado>2)(r.cruces||(r.cruces=[])).push({s,n});
 const moviles=[];red.filter(r=>r.T>60&&r.kind!=='service'&&!r.fija).sort((a,b)=>b.vmax-a.vmax||b.T-a.T).slice(0,45).forEach((r,i)=>{for(const sentido of r.ow?[r.ow]:[1,-1])moviles.push({r,s:azar(i,7+sentido)*r.T,v:.75+azar(i,3+sentido)*.25,sentido,c:COLORES[moviles.length%COLORES.length]})});
 /* siempre algunos coches haciendo el recorrido de sentido único del casco */
 for(const casco of red.filter(r=>r.fija))for(let i=0;i<2;i++)moviles.push({r:casco,s:casco.T*(i+.3)/2,v:.8+i*.03,sentido:1,c:COLORES[(i*5+1)%COLORES.length]});
const todos=[...moviles];todos.forEach((m,i)=>{m.t=tipoDe(i);m.t2=nuevoDe(i+5);m.turno=azar(i,99);m.vel=0;m.parado=0;m.ceda=0});
 /* patrullas: tres coches que solo salen cuando toca (los mueve policia.js) */
 const patrullas=[];{const l=todos.filter(m=>m.t<3&&!m.r.fija&&/secondary|tertiary|residential/.test(m.r.kind));[['local',0],['civil',2],['nacional',1]].forEach(([k,t],i)=>{const m=l[Math.floor(l.length*(i+1)/4)];if(m){m.pol=k;m.t2=null;m.t=t;m.c='#f4f5f6';m.quitado=true;patrullas.push(m)}})}
 /* un autobús y un camión de reparto, en lugar de dos coches, por las vías anchas */
 {const anchos=todos.filter(m=>/secondary|tertiary/.test(m.r.kind)&&!m.r.fija);if(anchos.length>6){anchos[1].t2=anchos[5].t2=null;anchos[1].t=4;anchos[1].c='#eeeeea';anchos[5].t=5;anchos[5].c='#e9e9e6'}}
 const andando={cerca:conRuedas(30,ruedasA,sombrasA),medio:medios(30,ruedasAm,sombrasA),lejos:crear(BAJO,todos.length)};
 const tramoDe=(r,s)=>r.tr.find(t=>s<t.ini+t.L)||r.tr[r.tr.length-1];
 const situar=m=>{const t=tramoDe(m.r,m.s),d=m.s-t.ini,ux=t.ux*m.sentido,uz=t.uz*m.sentido,o=m.r.lado;/* que no se metan en las casas: si el carril toca una, van por el centro; si aun así, no se dibujan */
  const en=k=>({x:t.a+t.ux*d-uz*k,z:t.b+t.uz*d+ux*k}),[ml,ma]=talla(m.t),mal=p=>[[0,0],[ml,ma],[ml,-ma],[-ml,ma],[-ml,-ma],[0,ma],[0,-ma]].some(([l,w])=>dentro(p.x+ux*l-uz*w,p.z+uz*l+ux*w));
  let p=en(o);if(mal(p))p=en(0);const Y=Math.atan2(ux,uz);if(m.yaw===undefined)m.yaw=Y;m.pos={x:p.x,z:p.z,ux,uz,c:m.c,t:m.t,yaw:m.yaw,rueda:m.rueda||0,volante:m.volante||0};/* de cerca, el coche se separa de las fachadas lo que haga falta */if(actualizar.limites&&foco&&paseo&&Math.hypot(p.x-foco.x,p.z-foco.z)<140){const[ml2,ma2]=talla(m.t),q=actualizar.limites.coche(p.x,p.z,ux,uz,ma2+.05,Math.max(.6,ml2-ma2*.8));if(q){m.pos.x=q.x;m.pos.z=q.z;m.pos.ux=q.ux;m.pos.uz=q.uz}}};
 /* el morro gira poco a poco, y con él las ruedas de delante */
 const rodar=(m,dt)=>{const Y=Math.atan2(m.pos.ux,m.pos.uz),d=Math.atan2(Math.sin(Y-m.yaw),Math.cos(Y-m.yaw));if(Math.abs(d)>2.4)m.yaw=Y;else m.yaw+=d*(1-Math.exp(-dt*(LARGOS(m.t)?2.2:4.5)*Math.min(1.6,m.vel/3)));m.volante=(m.volante||0)+(Math.max(-.55,Math.min(.55,d*1.1))-(m.volante||0))*Math.min(1,dt*8);m.rueda=((m.rueda||0)+m.vel*dt/MOLDES[m.t].r)%6.28318;m.pos.yaw=m.yaw;m.pos.rueda=m.rueda;m.pos.volante=m.volante};
 /* al final de la vía: se toma otra permitida; sin salida, se da la vuelta solo si es de doble sentido */
 const seguir=m=>{if(m.fin)return;if(m.r.fija){m.s=m.sentido>0?0:m.r.T;return}const t=m.r.tr[m.sentido>0?m.r.tr.length-1:0],x=t.a+(m.sentido>0?t.ux*t.L:0),z=t.b+(m.sentido>0?t.uz*t.L:0),hx=t.ux*m.sentido,hz=t.uz*m.sentido,op=[];
  for(const{r,s}of(nudos.get(clave(x,z))||{salidas:[]}).salidas)if(r!==m.r)for(const k of r.ow?[r.ow]:[1,-1]){if(k>0?s>r.T-2:s<2)continue;const u=tramoDe(r,s+k*.6),giro=(u.ux*k)*hx+(u.uz*k)*hz;if(giro>-.6)op.push({r,s,k,p:giro+Math.random()-(LARGOS(m.t)&&!/secondary|tertiary/.test(r.kind)?3:0)})}
  if(op.length){const o=op.sort((a,b)=>b.p-a.p)[0];m.r=o.r;m.s=o.s;m.sentido=o.k}else if(!m.r.ow){m.sentido*=-1;m.s=Math.max(0,Math.min(m.r.T,m.s))}else{/* fin de un sentido único sin salida: aparca ahí y se queda */m.s=m.sentido>0?m.r.T:0;m.vel=0;m.fin=true}};
 /* ruta más corta por las calles, por el sentido bueno siempre que se pueda: la usan las patrullas cuando las llaman */
 const nudosDe=r=>{if(r.nd)return r.nd;const l=[];for(const n of nudos.values())for(const q of n.salidas)if(q.r===r)l.push({s:q.s,n});return r.nd=l.sort((a,b)=>a.s-b.s)};
 const campo=(x,z,tope)=>{const N=[...nudos.values()].map(n=>({n,e:Math.hypot(n.x-x,n.z-z)})).filter(q=>q.e<90).sort((a,b)=>a.e-b.e);let mejor=null;/* tiempo que se tarda desde cada cruce hasta el más próximo al sitio, y por dónde seguir */
  for(let u=0,p=0;u<N.length&&p<4;u+=1+u,p++){const D=new Map([[N[u].n,{d:0,w:null}]]),cola=[{n:N[u].n,d:0}],he=new Set();while(cola.length){let i=0;for(let j=1;j<cola.length;j++)if(cola[j].d<cola[i].d)i=j;const{n,d}=cola.splice(i,1)[0];if(he.has(n))continue;he.add(n);if(d>tope)break;for(const{r:c,s:o}of n.salidas)for(const q of nudosDe(c)){const k=Math.sign(o-q.s);if(!k||q.n===n||he.has(q.n))continue;/* una urgencia puede ir a contramano si no hay otra, pero lo evita */const t=d+Math.abs(q.s-o)/c.vmax*(c.ow&&c.ow!==k?1.6:1),a=D.get(q.n);if(a&&a.d<=t)continue;D.set(q.n,{d:t,w:{r:c,de:q.s,a:o,k,n}});cola.push({n:q.n,d:t})}}if(!mejor||D.size>mejor.size*3)mejor=D;if(mejor.size>60)break}return mejor};
 const sigue=(D,n)=>{const L=[];for(let w=D.get(n)&&D.get(n).w;w&&L.length<200;w=D.get(w.n).w)L.push(w);return L};
 /* ¿hay que ceder el paso en el próximo cruce? */
 const ceder=(m,yo)=>{for(const{s,n}of m.r.cruces||[]){const d=(s-m.s)*m.sentido;if(d<2.5||d>8)continue;const{ux,uz}=m.pos;
   for(const q of todos){if(q===m||!q.pos||q.quitado)continue;const dx=q.pos.x-n.x,dz=q.pos.z-n.z,l=Math.hypot(dx,dz),igual=q.pos.ux*ux+q.pos.uz*uz;
    if(l<3.5&&igual<.7)return true;
    /* llega por mi derecha: va hacia el cruce desde ese lado */
    if(l<9&&q.vel>.5&&-dx*q.pos.ux-dz*q.pos.uz>0&&(-uz*q.pos.ux+ux*q.pos.uz)<-.7)return true}
   if(yo&&yo.grande&&Math.hypot(yo.x-n.x,yo.z-n.z)<4)return true}return false};
 /* ¿el punto cae dentro de un coche (con un margen r)? Devuelve ese coche. */
 const pisa=(c,x,z,r)=>{const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz>100)return false;const[l,a]=talla(c.t||0);return Math.abs(dx*c.ux+dz*c.uz)<l+r&&Math.abs(dx*c.uz-dz*c.ux)<a+r};
 const ocupa=(x,z,r,salvo)=>{const i=Math.floor(x/20),j=Math.floor(z/20);for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const l=malla.get(casilla(a,b));if(l)for(let n=0;n<l.length;n++)if(!l[n].quitado&&pisa(l[n],x,z,r))return true}
  for(let n=0;n<todos.length;n++){const m=todos[n];if(m!==salvo&&m.pos&&!m.quitado&&m.pos.y!==-500&&pisa(m.pos,x,z,r))return true}return false};
 let foco=null,paseo=false,hecho=null;
 {const G=TIPOS.slice(DE_INICIO),mas=()=>{const k=G.shift();if(!k)return;const t=MOLDES.length,M=modelo(THREE,mergeGeometries,k),P=M.piezas.map(([g,n])=>[g,n==='pintura'?null:n,MAT[n]]);let L=P;setTimeout(()=>{L=P.map(([g,n,m])=>{try{return[aligerar(THREE,g,.32,.012),n,m]}catch(e){return[g,n,m]}});MODELOS.push(P);ALIGERADOS.push(L);const de=(p,n,q)=>Object.assign(crear(p,n),{ruedas:q.cerca[0].ruedas,sombras:q.cerca[0].sombras}),dm=(p,n,q)=>Object.assign(crear(p,n),{ruedas:q.medio[0].ruedas,sombras:q.medio[0].sombras});quietos.cerca[t]=de(P,24,quietos);quietos.medio[t]=dm(L,24,quietos);andando.cerca[t]=de(P,16,andando);andando.medio[t]=dm(L,16,andando);MOLDES[t]=M;hecho=null;setTimeout(mas,90)},60)};setTimeout(mas,1800)}
 /* a pie, los coches que quedan a la espalda de quien mira no se dibujan: c es la cámara y holgura lo que se abre de más a cada lado, en radianes */let dx_=0,dz_=1,ab_=-1,gi_=0;const apunta=()=>{const c=actualizar.camara;if(!c||!paseo){ab_=-1;return}const e=c.matrixWorld.elements,l=Math.hypot(e[8],e[10]);if(l<.35){ab_=-1;return}dx_=-e[8]/l;dz_=-e[10]/l;gi_=Math.atan2(dx_,dz_);ab_=Math.atan(Math.tan(c.fov*Math.PI/360)*Math.max(c.aspect,.6))},seVe=(x,z,holgura)=>{if(ab_<0)return true;const c=actualizar.camara.position,a=x-c.x,b=z-c.z,d=Math.hypot(a,b);return d<9||(a*dx_+b*dz_)/d>Math.cos(Math.min(3.1,ab_+holgura+4/d))};
 const estrena=(c,x,z)=>{if(c.t2!=null&&MOLDES[c.t2]&&(!paseo||!c.visto||Math.hypot(x-foco.x,z-foco.z)>58)){c.t=c.t2;c.t2=null}};
 const repartirQuietos=()=>{hecho={x:foco.x,z:foco.z,paseo,g:gi_,ab:ab_};quietos.cerca.forEach(vaciar);quietos.medio.forEach(vaciar);vaciar(quietos.lejos);ruedasQ.count=ruedasQm.count=0;sombrasQ.count=0;
  for(const c of lista){if(c.quitado)continue;estrena(c,c.x,c.z);if(paseo&&Math.hypot(c.x-foco.x,c.z-foco.z)<52)c.visto=1;if(!seVe(c.x,c.z,.42))continue;const d=Math.hypot(c.x-foco.x,paseo?0:foco.y*1.2,c.z-foco.z);if(paseo&&d<52&&quietos.cerca[c.t].n<40)poner(quietos[d<20?'cerca':'medio'][c.t],c);else if(d<(paseo?300:800))poner(quietos.lejos,c)}
  quietos.cerca.forEach(cerrar);quietos.medio.forEach(cerrar);cerrar(quietos.lejos);ruedasQ.instanceMatrix.needsUpdate=ruedasQm.instanceMatrix.needsUpdate=sombrasQ.instanceMatrix.needsUpdate=true};
 let reloj=0,calma=8,rumboOido=0;const pita=(m,d,doble)=>{if(!actualizar.pito)return;const dx=m.pos.x-foco.x,dz=m.pos.z-foco.z;actualizar.pito({d,doble,tono:LARGOS(m.t)?.78:m.tono||(m.tono=.92+Math.random()*.18),lado:-(dx*Math.cos(rumboOido)-dz*Math.sin(rumboOido))/Math.max(4,d)})};
 const actualizar=(dt0,yo,otros)=>{if(!foco)return;reloj+=dt0;
  apunta();if(!hecho||hecho.paseo!==paseo||(ab_<0)!==(hecho.ab<0)||ab_>hecho.ab+.05||Math.abs(Math.atan2(Math.sin(gi_-hecho.g),Math.cos(gi_-hecho.g)))>.3||Math.hypot(foco.x-hecho.x,foco.z-hecho.z)>(paseo?8:80))repartirQuietos();
  andando.cerca.forEach(vaciar);andando.medio.forEach(vaciar);vaciar(andando.lejos);ruedasA.count=ruedasAm.count=0;sombrasA.count=0;
  for(const m of todos){let dt=dt0;if(!m.r||m.quitado)continue;if(!m.pos)situar(m);if(m.t2!=null&&!m.pol){m.visto=1;estrena(m,m.pos.x,m.pos.z)}
   /* aparcado al final de su calle: solo vuelve a circular cuando ni él ni su salida están a la vista */
   if(m.fin&&!m.pol){const lejosDe=p=>Math.hypot(p.x-foco.x,p.z-foco.z)>(paseo?120:800);if(lejosDe(m.pos)){const antes=m.pos,s=m.s;m.s=m.sentido>0?0:m.r.T;situar(m);if(lejosDe(m.pos))m.fin=false;else{m.pos=antes;m.s=s}}if(m.fin){poner(paseo&&Math.hypot(m.pos.x-foco.x,m.pos.z-foco.z)<58?andando.medio[m.t]:andando.lejos,m.pos);continue}}
   const d=Math.hypot(m.pos.x-foco.x,paseo?0:foco.y*1.2,m.pos.z-foco.z);
   /* a la espalda de quien mira, o lejísimos, se mueven igual de deprisa pero se calculan una de cada tres veces */if(paseo&&!m.pol&&!m.ruta&&(d>300||d>60&&!seVe(m.pos.x,m.pos.z,.3))){m.atras=(m.atras||0)+dt;if((m.ronda=(m.ronda??(m.turno*3|0))+1)%3)continue;dt=m.atras}m.atras=0;
   /* lejos siguen circulando, sin comprobar nada, para que el centro no se quede vacío */
   if(d>(paseo?300:800)){m.vel=m.r.vmax*m.v;m.s+=m.vel*m.sentido*dt;if(m.s>m.r.T||m.s<0){m.s=Math.max(0,Math.min(m.r.T,m.s));seguir(m)}situar(m);continue}
   const{x,z,ux,uz}=m.pos;let libre=true,porMi=false;
   if(yo){const dx=yo.x-x,dz=yo.z-z,f=dx*ux+dz*uz;if(!yo.aire&&f>0&&f<(yo.grande?8:6)+talla(m.t)[0]-2&&Math.abs(dx*uz-dz*ux)<1.5){libre=false;porMi=true}}
   if(libre&&d<120)for(const k0 of[3,4.5]){const k=k0+talla(m.t)[0]-2;const px=x+ux*k,pz=z+uz*k;if(ocupa(px,pz,.1,m)||(otros&&otros(px,pz,.5))){libre=false;break}}
   if(libre&&d<120&&m.ceda<4&&ceder(m,yo)){libre=false;m.ceda+=dt}else if(libre&&m.vel>2)m.ceda=0;
   /* en los recorridos del casco no se quedan trabados entre ellos: tras unos segundos, pasan */
   /* a la patrulla con la sirena puesta se le abre paso */if(m.ruta&&m.parado>2.5&&!porMi)m.paso=2.5;if(m.ruta&&m.paso>0){m.paso-=dt;libre=!porMi}
   if(m.r.fija){if(m.parado>6&&!porMi)m.paso=4;if(m.paso>0&&!porMi){m.paso-=dt;libre=true}}
   let meta=m.alto?0:libre?m.r.vmax*(m.prisa||m.v):0;
   if(meta){const u=tramoDe(m.r,Math.max(0,Math.min(m.r.T,m.s+7*m.sentido)));if((u.ux*m.sentido)*ux+(u.uz*m.sentido)*uz<.85)meta=Math.min(meta,m.ruta?4.5:3)}
   m.vel+=Math.max(-12*dt,Math.min(2.5*dt,meta-m.vel));
   /* pita si le cortan el paso; y si lleva mucho atascado en vía de doble sentido, da la vuelta */
   m.parado=libre?0:m.parado+dt;if(porMi&&m.parado>.6&&!m.pitado&&d<14){m.pitado=true;pita(m,d)}
   /* parado un buen rato detrás de algo: de vez en cuando alguno se impacienta */
   if(!porMi&&m.parado>4.5&&d<45&&!m.harto&&Math.random()<dt*.12&&reloj>calma){m.harto=true;calma=reloj+14;pita(m,d,Math.random()<.4)}if(m.vel>3)m.harto=false;if(m.replica>0&&(m.replica-=dt)<=0&&d<45)pita(m,d);if(libre)m.pitado=false;
   if(m.parado>8&&!m.r.ow&&!m.ruta){m.sentido*=-1;m.parado=0;situar(m)}
   if(m.ruta){const w=m.ruta[0];if(!w){m.ruta=null;m.alto=true}else{m.r=w.r;m.sentido=w.k;m.s+=m.vel*w.k*dt;if((m.s-w.a)*w.k>=0){m.ruta.shift();const q=m.ruta[0];if(q){m.r=q.r;m.s=q.de;m.sentido=q.k}else m.s=w.a}situar(m)}}
   else if(m.vel>0){m.s+=m.vel*m.sentido*dt;if(m.s>m.r.T||m.s<0){m.s=Math.max(0,Math.min(m.r.T,m.s));seguir(m)}situar(m)}
   if(paseo&&d<90)rodar(m,dt);else{m.yaw=undefined;m.pos.yaw=undefined}
   if(m.pos.y!==-500&&!m.pol&&seVe(m.pos.x,m.pos.z,.12))poner(paseo&&d<58?andando[d<20?'cerca':'medio'][m.t]:andando.lejos,m.pos)}
  andando.cerca.forEach(cerrar);andando.medio.forEach(cerrar);cerrar(andando.lejos);ruedasA.instanceMatrix.needsUpdate=ruedasAm.instanceMatrix.needsUpdate=sombrasA.instanceMatrix.needsUpdate=true};
 /* coche en marcha que alcanza al punto (atropello) y el coche más cercano, para el ruido del motor */
 actualizar.golpe=(x,z)=>{for(const m of todos)if(m.pos&&!m.quitado&&m.vel>1&&m.pos.y!==-500&&pisa(m.pos,x,z,.15))return{ux:m.pos.ux,uz:m.pos.uz,cx:m.pos.x,cz:m.pos.z,v:m.vel,frenar:()=>m.vel=0};return null};
 actualizar.ruidos=(x,z,rumbo)=>{const l=[];for(const m of todos)if(m.pos&&!m.quitado&&m.vel>.3&&m.pos.y!==-500){const dx=m.pos.x-x,dz=m.pos.z-z,d=Math.hypot(dx,dz);if(d<38)l.push({d,v:m.vel,lado:-(dx*Math.cos(rumbo)-dz*Math.sin(rumbo))/Math.max(4,d),tono:LARGOS(m.t)?.72:m.tono||(m.tono=.92+Math.random()*.18)})}return l.sort((a,b)=>a.d-b.d).slice(0,2)};
 /* claxon del protagonista: los de delante dejan de ceder y se ponen en marcha; alguno contesta */
 actualizar.delante=(x,z,ux,uz,l=15)=>todos.filter(m=>{if(!m.pos||m.quitado||m.pos.y===-500)return false;const dx=m.pos.x-x,dz=m.pos.z-z,f=dx*ux+dz*uz;return f>1&&f<l&&Math.abs(dx*uz-dz*ux)<2.6});
 actualizar.apurar=(x,z,ux,uz)=>{for(const m of actualizar.delante(x,z,ux,uz,18)){if(m.vel<1){m.ceda=4;if(m.r.fija)m.paso=3}if(Math.random()<.3)m.replica=.7+Math.random()}};
 /* coches fijos de una plaza */
 actualizar.aparca=L=>{for(const n of L){lista.push(n);const k=casilla(Math.floor(n.x/20),Math.floor(n.z/20));(malla.get(k)||malla.set(k,[]).get(k)).push(n)}hecho=null};
 /* un coche aparcado al azar entre dos distancias */
 actualizar.aparcado=(x,z,a,b)=>{const l=lista.filter(c=>{const d=Math.hypot(c.x-x,c.z-z);return!c.quitado&&d>a&&d<b});return l[Math.floor(Math.random()*l.length)]};
 actualizar.ruido=(x,z)=>{let d=30,v=0;for(const m of todos)if(m.pos&&!m.quitado){const e=Math.hypot(m.pos.x-x,m.pos.z-z);if(e<d){d=e;v=m.vel}}return{d,v}};
 /* de noche circulan menos: se retiran y vuelven solo lejos de donde se pasea */
 actualizar.aforo=(k,ya)=>{for(const m of todos){if(m.pol)continue;const lejos=ya||!m.pos||!foco||Math.hypot(m.pos.x-foco.x,m.pos.z-foco.z)>140;if(!lejos)continue;if(m.turno>k){if(!m.quitado){m.quitado=true;m.duerme=true}}else if(m.duerme){m.duerme=false;m.quitado=false}}};
 actualizar.patrullas=patrullas;
 /* saca una patrulla cerca de un punto, donde no se la ve aparecer, y yendo hacia él */
 actualizar.saca=(k,x,z,a=65,b=130,ve=()=>false)=>{const m=patrullas.find(m=>m.pol===k);if(!m)return null;let mejor=null;for(const r of red){if(r.fija||r.kind==='service'||r.T<25)continue;for(let s=4;s<r.T-4;s+=9){const t=tramoDe(r,s),px=t.a+t.ux*(s-t.ini),pz=t.b+t.uz*(s-t.ini),d=Math.hypot(px-x,pz-z);if(d<a||d>b||ve(px,pz))continue;const v=((x-px)*t.ux+(z-pz)*t.uz)/d;for(const sen of r.ow?[r.ow]:[1,-1]){const n=v*sen+Math.random()*.4-d/400;if(v*sen>.2&&(!mejor||n>mejor.n))mejor={n,r,s,sen}}}}if(!mejor)return null;m.ruta=null;m.r=mejor.r;m.s=mejor.s;m.sentido=mejor.sen;m.vel=4;m.fin=false;m.alto=false;m.prisa=0;m.parado=0;m.yaw=undefined;situar(m);if(ocupa(m.pos.x,m.pos.z,1.5,m))return null;m.quitado=false;return m};
 /* la misma patrulla, pero que venga de lejos por el camino más corto hasta un sitio y tarde un rato en llegar */
 actualizar.manda=(k,x,z,a,b,ve)=>{const m=patrullas.find(m=>m.pol===k),D=m&&campo(x,z,b+6);if(!D)return null;const C=[...D].filter(([n,q])=>q.d>a&&q.d<b&&Math.hypot(n.x-x,n.z-z)>55&&!ve(n.x,n.z));for(let i=0;i<14&&C.length;i++){const[n,q]=C.splice(Math.random()*C.length|0,1)[0],L=sigue(D,n),w=L[0];if(!w)continue;m.r=w.r;m.s=w.de;m.sentido=w.k;m.vel=6;m.fin=false;m.alto=false;m.prisa=0;m.parado=0;m.yaw=undefined;situar(m);if(ocupa(m.pos.x,m.pos.z,1.5,m))continue;m.ruta=L;m.quitado=false;return m}return null};
 actualizar.lleva=(m,x,z)=>{if(!m.pos)return false;const D=campo(x,z,60);if(!D)return false;let q=null;for(const v of nudosDe(m.r)){const e=(v.s-m.s)*m.sentido,o=D.get(v.n);if(e<1||!o)continue;const t=o.d+e/m.r.vmax;if(!q||t<q.t)q={t,v}}if(!q)return false;m.ruta=[{r:m.r,de:m.s,a:q.v.s,k:m.sentido},...sigue(D,q.v.n)];m.alto=false;return true};
 actualizar.ocupa=ocupa;
 actualizar.ver=(p,andar,rumbo=0)=>{rumboOido=rumbo;foco={x:p.x,y:andar?0:p.y,z:p.z};paseo=!!andar};
 /* ya no se traen coches a la calle por la que se pasea: aparecían de golpe */
 actualizar.calle=()=>{};
 /* ¿se chocaría al avanzar? "largo" y "medio" son el tamaño de quien se mueve; si ya está encima, se le deja salir */
 actualizar.choca=(x,z,ux,uz,largo=.45,medio=.2)=>ocupa(x+ux*largo,z+uz*largo,medio)&&!ocupa(x,z,medio);
 /* coche (aparcado o en marcha) junto al punto, para subirse a él */
 actualizar.cercano=(x,z,r)=>{let d=r,q=null;for(const c of lista){if(c.quitado)continue;const e=Math.hypot(c.x-x,c.z-z);if(e<d){d=e;q={c,pos:c,t:c.t}}}
  for(const m of todos){if(!m.pos||m.quitado||m.pos.y===-500||LARGOS(m.t))continue;const e=Math.hypot(m.pos.x-x,m.pos.z-z);if(e<d){d=e;q={m,pos:m.pos,t:m.t}}}
  return q&&{d,/* dónde está ahora, aunque siga andando */ref:()=>q.m?q.m.quitado?null:q.m.pos:q.c.quitado?null:q.c,tipo:TIPOS[q.t],color:q.pos.c,x:q.pos.x,z:q.pos.z,yaw:Math.atan2(q.pos.ux,q.pos.uz),tomar(){if(q.m)q.m.quitado=true;else{q.c.quitado=true;hecho=null}},/* como si no hubiera pasado nada */repone(){if(q.m)q.m.quitado=false;else{q.c.quitado=false;hecho=null}},/* vuelve a quedar aparcado donde se deje */devuelve(x,z,yaw){const n=q.c||{t:q.t,c:q.pos.c};n.x=x;n.z=z;n.ux=Math.sin(yaw);n.uz=Math.cos(yaw);n.y=undefined;n.quitado=false;if(!q.c)lista.push(n);const k=Math.floor(x/20)+','+Math.floor(z/20);(malla.get(k)||malla.set(k,[]).get(k)).push(n);hecho=null}}};
 /* faros encendidos de los coches cercanos en marcha */
 actualizar.faros=()=>{const l=[];for(const m of todos){if(!m.pos||m.quitado||m.pos.y===-500||m.pos.yaw===undefined||Math.hypot(m.pos.x-foco.x,m.pos.z-foco.z)>75)continue;l.push({id:m,x:m.pos.x,y:heightAt(m.pos.x,m.pos.z)+.42,z:m.pos.z,ux:Math.sin(m.pos.yaw),uz:Math.cos(m.pos.yaw),largo:talla(m.t)[0],alto:(MEDIDAS[TIPOS[m.t]].capo||1.12)-.37,ancho:MEDIDAS[TIPOS[m.t]].A*.36});if(l.length>=30)break}return l};
 actualizar.moviles=[...andando.cerca,...andando.medio,andando.lejos].flatMap(l=>l.mallas).concat(ruedasA,ruedasAm);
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

/* quita los árboles de la calzada, la acera y su borde (el LiDAR también ve coches, cables o toldos) */
export function fueraDeCalzada(arboles,vias){
 const celda=new Map();
 for(const v of vias){if(/footway|path|track|steps/.test(v.kind))continue;const r=(VIAS[v.kind]||[4])[0]/2+4.5;
  for(let s=0;s<v.points.length-1;s++){const a=v.points[s],b=v.points[s+1],sg=[a,b,r];
   for(let i=Math.floor((Math.min(a[0],b[0])-r)/40);i<=Math.floor((Math.max(a[0],b[0])+r)/40);i++)for(let j=Math.floor((Math.min(a[1],b[1])-r)/40);j<=Math.floor((Math.max(a[1],b[1])+r)/40);j++){const k=i+','+j;(celda.get(k)||celda.set(k,[]).get(k)).push(sg)}}}
 return arboles.filter(([x,z])=>!(celda.get(Math.floor(x/40)+','+Math.floor(z/40))||[]).some(([a,b,r])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<r}))}
