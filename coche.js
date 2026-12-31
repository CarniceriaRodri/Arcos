/* Vehículos: turismos, furgonetas, autobús y camión. Miran hacia +z y apoyan en y=0.
   Cada modelo son cuatro piezas (pintura, detalles con color propio, cristales y luces) más las ruedas aparte, que giran y se orientan. */
import {ENTORNO,GLSL_ENTORNO} from './reflejos.js';
/* los seis primeros se montan al cargar; el resto, después, sin hacer esperar. Formas corrientes de aquí (las que se ven aparcadas en el vídeo de Bulería), sin marcas ni emblemas */
export const TIPOS=['compacto','berlina','todoterreno','furgoneta','autobus','camion','todocamino','familiar','utilitario','monovolumen','combi','clasico'],DE_INICIO=6;
export const MEDIDAS={
 compacto:{L:3.95,A:1.74,capo:.93,cintura:.95,techo:1.49,u0:.78,u1:.2,t1:-1.38,t0:-1.8,maletero:.99,r:.31},
 berlina:{L:4.6,A:1.8,capo:.9,cintura:.94,techo:1.44,u0:.82,u1:.12,t1:-1.02,t0:-1.68,maletero:1.0,r:.33},
 todoterreno:{L:4.4,A:1.87,capo:1.08,cintura:1.13,techo:1.7,u0:.82,u1:.34,t1:-1.72,t0:-2.06,maletero:1.15,r:.37},
 furgoneta:{L:4.75,A:1.88,capo:1.1,cintura:1.2,techo:2.0,u0:1.55,u1:.98,t1:-2.24,t0:-2.31,maletero:1.22,r:.34},
 todocamino:{L:4.36,A:1.84,capo:1.02,cintura:1.07,techo:1.6,u0:.86,u1:.24,t1:-1.5,t0:-2.0,maletero:1.12,r:.36,plastico:1,barras:1,piloto:'banda',frente:.75,morro:2,aleron:1},
 familiar:{L:4.72,A:1.83,capo:.91,cintura:.95,techo:1.47,u0:.86,u1:.1,t1:-1.98,t0:-2.27,maletero:1,r:.335,barras:1,piloto:'ancho',morro:1},
 utilitario:{L:3.98,A:1.7,capo:.93,cintura:.96,techo:1.48,u0:.86,u1:.28,t1:-1.6,t0:-1.9,maletero:1,r:.31,piloto:'alto',morro:0,aleron:1},
 monovolumen:{L:4.42,A:1.83,capo:1.03,cintura:1.05,techo:1.66,u0:1.2,u1:.44,t1:-1.84,t0:-2.13,maletero:1.06,r:.33,barras:1,piloto:'alto',frente:.35,morro:1},
 combi:{L:4.42,A:1.82,capo:1.07,cintura:1.11,techo:1.83,u0:1.22,u1:.72,t1:-2.1,t0:-2.17,maletero:1.13,r:.33,plastico:.5,barras:1,piloto:'alto',frente:.6,morro:0,porton:1},
 clasico:{L:3.86,A:1.65,capo:.88,cintura:.91,techo:1.41,u0:.74,u1:.16,t1:-1.26,t0:-1.72,maletero:.96,r:.285,piloto:'ancho',frente:.6,morro:3,tres:1},
 autobus:{L:8.6,A:2.36,r:.46,ejes:[2.12,-2.45]},camion:{L:6.2,A:2.1,r:.4,ejes:[2.15,-1.75]}};
/* medio largo y medio ancho, para los choques */
export const talla=t=>{const d=MEDIDAS[TIPOS[t]];return[d.L/2-.05,d.A/2]};
export const LARGOS=t=>t===4||t===5;
let RUEDA=null;
/* una sola rueda para todos (se escala): neumático con dibujo, llanta de cinco radios dobles, disco y tuercas */
export function rueda(THREE,merge){if(RUEDA)return RUEDA;const P=[],pon=(g,c)=>P.push(pinta(THREE,g,c)),x=g=>{g.rotateZ(Math.PI/2);return g};
 pon(x(new THREE.LatheGeometry([[.262,-.098],[.318,-.084],[.333,-.03],[.333,.03],[.318,.084],[.262,.1],[.215,.088]].map(p=>new THREE.Vector2(...p)),22)),'#141416');
 {const f=new THREE.TorusGeometry(.285,.004,3,22);f.rotateY(Math.PI/2);f.translate(.094,0,0);pon(f,'#2a2a2c')}
 pon(x(new THREE.CylinderGeometry(.262,.216,.12,16)),'#26282b');const k=x(new THREE.CylinderGeometry(.15,.15,.012,14));k.translate(.062,0,0);pon(k,'#7d8287');
 const aro=new THREE.TorusGeometry(.212,.013,4,22);aro.rotateY(Math.PI/2);aro.translate(.086,0,0);pon(aro,'#d9dde1');
 for(let i=0;i<5;i++)for(const q of[-.16,.16]){const r=new THREE.BoxGeometry(.02,.165,.026);r.translate(.08,.125,0);r.rotateX(i*Math.PI*.4+q);pon(r,'#c9ced3')}
 const b=x(new THREE.CylinderGeometry(.05,.056,.03,10));b.translate(.085,0,0);pon(b,'#c9ced3');for(let i=0;i<5;i++){const t=x(new THREE.CylinderGeometry(.008,.008,.012,3,1));const a=(i+.5)*Math.PI*.4;t.translate(.1,Math.cos(a)*.034,Math.sin(a)*.034);pon(t,'#55595d')}
 return RUEDA=merge(P)}
function pinta(THREE,g,c){if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');const k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=k.r;a[i*3+1]=k.g;a[i*3+2]=k.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
/* matrícula de fantasía: el formato español no usa vocales, así que «ARC» no puede ser de nadie */
let PLACA=null;function placa(THREE){if(PLACA)return PLACA;const c=document.createElement('canvas');c.width=256;c.height=56;const x=c.getContext('2d');x.fillStyle='#f3f3ee';x.fillRect(0,0,256,56);x.strokeStyle='#222';x.lineWidth=3;x.strokeRect(2,2,252,52);x.fillStyle='#1d4fa0';x.fillRect(3,3,26,50);x.fillStyle='#111';x.font='bold 42px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('2027 ARC',142,30);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return PLACA=t}
/* barniz: la pintura y los cristales reflejan el cielo, el horizonte y las casas blancas que pasan */
const REFLEJO=(base,cristal)=>`{vec3 V_=normalize(vViewPosition),R=inverseTransformDirection(reflect(-V_,normal),viewMatrix);float nv_=clamp(dot(normal,V_),0.,1.),fr=${base}+(1.-${base})*pow(1.-nv_,5.);
 vec3 ci=vec3(.6),su=vec3(.1);
 #if NUM_HEMI_LIGHTS>0
 ci=hemisphereLights[0].skyColor*.42;su=hemisphereLights[0].groundColor*.10;
 #endif
 float az=atan(R.z,R.x)*2.6+(vMundo.x+vMundo.z)*.09,casas=.10+.10*sin(az)+.07*sin(az*2.7+1.3);
 vec3 e=mix(su,ci*.55,smoothstep(-.06,.02,R.y));e=mix(e,ci*vec3(1.05,1.,.92),smoothstep(casas-.03,casas+.03,R.y));e=mix(e,ci*vec3(.62,.78,1.08),smoothstep(.25,.95,R.y));
 /* al pasear, lo que de verdad hay alrededor */
 if(uHay>.5)e=entorno(vMundo,R,${cristal?'.6':'1.4'});
 outgoingLight=mix(outgoingLight,e,fr);${cristal?'diffuseColor.a=mix(diffuseColor.a,1.,min(1.,fr*1.5));':''}}`;
function barniz(mat,base,cristal){mat.onBeforeCompile=s=>{s.vertexShader='varying vec3 vMundo;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 vMundo=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 #else
 vMundo=(modelMatrix*vec4(transformed,1.)).xyz;
 #endif`);Object.assign(s.uniforms,ENTORNO);s.fragmentShader='varying vec3 vMundo;\n'+GLSL_ENTORNO+s.fragmentShader.replace('#include <envmap_fragment>',REFLEJO(base,cristal))};mat.customProgramCacheKey=()=>'barniz'+base+cristal;return mat}
let MATS=null;
export function materiales(THREE){if(MATS)return MATS;const P=o=>new THREE.MeshPhongMaterial(o);MATS={
  pintura:barniz(P({color:0xffffff,shininess:240,specular:0x666666}),'.075',false),
  detalle:P({vertexColors:true,shininess:40,specular:0x333333}),
  cristal:barniz(P({color:0x16222a,shininess:900,specular:0x888888,transparent:true,opacity:.62,depthWrite:false}),'.09',true),
  luces:Object.assign(P({vertexColors:true,shininess:300,specular:0x888888,emissive:0x000000}),{onBeforeCompile:s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=vColor*2.;')},customProgramCacheKey:()=>'luces'}),
  placa:new THREE.MeshLambertMaterial({map:placa(THREE)}),rueda:P({vertexColors:true,shininess:60,specular:0x444444})};
 MATS.luces.userData.faros=true;return MATS}

const CACHE=new Map();
/* devuelve {piezas:[[geometría, nombre de material]], ruedas:[[x,z,delantera]], r} */
export function modelo(THREE,merge,tipo){if(CACHE.has(tipo))return CACHE.get(tipo);
 const d=MEDIDAS[tipo],f=d.L/2,A=d.A,a=A/2,R=d.r,det=[],luz=[],cri=[],pin=[],pla=[];
 const caja=(an,al,la,x,y,z)=>{const g=new THREE.BoxGeometry(an,al,la);g.translate(x,y,z);return g},D=(g,c)=>det.push(pinta(THREE,g,c)),Lz=(g,c)=>luz.push(pinta(THREE,g,c)),limpia=g=>{if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');return g};
 const NEGRO='#17181a',CROMO='#c4c9ce',OSCURO='#0c0d0f';
 const cil=(r,h,x,y,z,n=16)=>{const g=new THREE.CylinderGeometry(r,r,h,n);g.rotateX(Math.PI/2);g.translate(x,y,z);return g};
 const barra=(p,q,g)=>{const v=new THREE.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]),b=new THREE.BoxGeometry(g,v.length(),g);b.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));b.translate((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);return b};
 /* polígono plano mirando adelante (s=1) o atrás (s=-1) */
 const chapa=(pts,z,s=1)=>{const p=[];for(let i=1;i<pts.length-1;i++){const t=[pts[0],pts[i],pts[i+1]];if((t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[1][1]-t[0][1])*(t[2][0]-t[0][0])>0!==s>0)t.reverse();for(const[x,y]of t)p.push(x,y,z)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
 const tender=(zs,sec,tapas)=>{const S=zs.map(z=>sec(z).map(([x,y])=>[x,y,z])),n=S[0].length,pos=[],idx=[];for(const s of S)for(const p of s)pos.push(...p);
  for(let i=0;i<S.length-1;i++)for(let k=0;k<n-1;k++){const q=i*n+k;idx.push(q,q+1,q+n,q+1,q+n+1,q+n)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const o=[g];
  if(tapas)for(const[i,s]of[[0,-1],[S.length-1,1]])o.push(chapa(S[i].map(p=>[p[0],p[1]]),S[i][0][2],s));return o};
 const matri=(y,z,s)=>{const g=new THREE.PlaneGeometry(.52,.114);if(s<0)g.rotateY(Math.PI);g.translate(0,y,z);pla.push(g.toNonIndexed())};
 const asiento=(x,z,y0,y1,c)=>{const g=caja(.46,y1-y0,.13,x,(y0+y1)/2,z);g.translate(0,0,0);D(g,c);D(caja(.24,.17,.09,x,y1+.1,z-.01),c)};
 let ejes=d.ejes;
 if(tipo==='autobus'||tipo==='camion'){grande()}else turismo();
 function turismo(){ejes=[f-.8,-f+.82];const furgo=tipo==='furgoneta',tt=tipo==='todoterreno'||d.plastico===1,arco=R+.055;
  const tramo=(pts,z)=>{if(z<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(z<=pts[i][0]){const[z0,y0]=pts[i-1],[z1,y1]=pts[i];let t=(z-z0)/(z1-z0||1);return y0+(y1-y0)*t}return pts[pts.length-1][1]};
  const zonas=(z0,z1,extra,paso=.22)=>{const l=[...extra,z0,z1],n=Math.ceil((z1-z0)/paso);for(let i=1;i<n;i++)l.push(z0+(z1-z0)*i/n);return[...new Set(l.filter(z=>z>=z0-1e-6&&z<=z1+1e-6).map(z=>+z.toFixed(3)))].sort((p,q)=>p-q)};
  const fr=d.frente||0,alto=[[-f,d.maletero-.2],[-f+.05,d.maletero-.07],[-f+.18,d.maletero-.005],[d.t0,d.maletero+.01],[d.u0,d.cintura+.01],[f-.75,d.capo+.01],[f-.38+.12*fr,d.capo-.045*(1-fr)],[f-.16+.06*fr,d.capo-.12*(1-fr*.8)],[f-.05,d.capo-.2*(1-fr*.7)],[f,d.capo-.29*(1-fr*.55)]];
  const ancho=z=>{const q=z>0?.6:.42,e=Math.max(0,(Math.abs(z)-(f-q))/q);return a*(1-(z>0?.2:.12)*Math.pow(e,2.4))};
  const bajo=z=>{let y=.23;for(const c of ejes){const u=Math.abs(z-c);if(u<arco)y=Math.max(y,R+Math.sqrt(arco*arco-u*u))}const e=Math.abs(z)-(f-.22);return e>0?Math.max(y,.23+e*.35):y};
  /* mitad derecha de la sección, de abajo al centro del capó: faldón, hombro marcado y capó abombado */
  const media=z=>{const w=ancho(z),t=tramo(alto,z),b=Math.min(bajo(z),t-.1),h=t-b;return[[w*.93,b],[w*.985,b+h*.12],[w,b+h*.42],[w*.985,b+h*.68],[w*.972,t-Math.min(.1,h*.18)],[w*.93,t-.025],[w*.8,t+.004],[w*.45,t+.022],[0,t+.03]]};
  const arcos=[];for(const c of ejes)for(let k=0;k<=12;k++)arcos.push(c-Math.cos(k*Math.PI/12)*arco);const zs=zonas(-f,f,[...arcos,...alto.map(p=>p[0]),f-.27,f-.1,-f+.1]);
  const espejo=l=>[...l,...l.slice(0,-1).reverse().map(([x,y])=>[-x,y])];pin.push(...tender(zs,z=>espejo(media(z)),true));
  /* parche pegado a la carrocería: entre dos z y dos alturas de la sección, separado e milímetros */
  const pegado=(z0,z1,s0,s1,e,lado)=>{const sec=z=>{const m=media(z),en=q=>{const i=Math.min(m.length-2,Math.floor(q)),t=q-i;return[m[i][0]+(m[i+1][0]-m[i][0])*t,m[i][1]+(m[i+1][1]-m[i][1])*t]},l=[];for(let k=0;k<=4;k++){const[x,y]=en(s0(z)+(s1(z)-s0(z))*k/4);l.push([lado*(x+e),y+e*.4])}return lado>0?l:l.reverse()};return tender(zonas(z0,z1,[],.05),sec,false)[0]};
  /* cabina */
  const y0=Math.min(d.cintura,d.maletero)-.02,cub=[[d.t0,d.maletero+.02],[d.t0+(d.t1-d.t0)*.55,d.maletero+(d.techo-d.maletero)*.68],[d.t1,d.techo-.055],[(d.t1*2+d.u1)/3,d.techo-.008],[(d.t1+d.u1*2)/3,d.techo],[d.u1,d.techo-.05],[d.u1+(d.u0-d.u1)*.5,d.cintura+(d.techo-d.cintura)*.56],[d.u0,d.cintura+.02]];
  const perfil=(z,g=0)=>{const t=tramo(cub,z),h=Math.max(.015,t-y0),k=Math.min(1,h/(d.techo-y0)),ab=a*.925+g,ar=ab-(furgo?.12:.2)*k;return[[ab,y0],[ab-(ab-ar)*.55,y0+h*.5],[ar+.03,y0+h*.83],[ar-.035,y0+h*.955+g],[ar*.62,t+.008+g],[0,t+.02+g]]};
  const lado=(z0,z1,g,p,q)=>[1,-1].map(s=>tender(zonas(z0,z1,cub.map(c=>c[0])),z=>{const l=perfil(z,g).slice(p,q).map(([x,y])=>[s*x,y]);return s>0?l:l.reverse()},false)[0]);
  const todo=(z0,z1,g)=>tender(zonas(z0,z1,cub.map(c=>c[0])),z=>espejo(perfil(z,g)),false)[0];
  cri.push(todo(d.u1,d.u0,0),...lado(d.t1,d.u1,0,0,4));if(!furgo)cri.push(todo(d.t0,d.t1,0));
  pin.push(tender(zonas(d.t1-.05,d.u1+.05,cub.map(c=>c[0])),z=>espejo(perfil(z,.02).slice(3)),false)[0]);
  const medio=(d.u0+d.t0)/2+(furgo?.35:.02),mont=(z0,z1,g=.01)=>lado(z0,z1,g,0,4);
  /* montantes: parabrisas, central (negro) y trasero */
  for(const s of[-1,1]){const m=(z0,z1,p,q)=>tender(zonas(z0,z1,cub.map(c=>c[0])),z=>{const l=perfil(z,.02).slice(p,q).map(([x,y])=>[s*x,y]);return s>0?l:l.reverse()},false)[0];
   pin.push(m(d.u1-.05,d.u0,2,4),m(d.t0,d.t1+.05,2,4),m(d.t1-(furgo?0:.02),d.t1+(tt?.12:.2),0,4),m(d.t0,d.t1,0,3));if(furgo)pin.push(m(d.t1,d.t1+1.75,0,4));D(m(medio-.032,medio+.032,0,4),NEGRO)}
  if(furgo)pin.push(todo(d.t0,d.t1,.02));
  /* marco inferior de ventanillas y tirador cromado */
  for(const s of[-1,1]){D(caja(.012,.022,d.u0-d.t0-.35,s*(a*.93+.012),y0+.03,(d.u0+d.t0)/2+.02),NEGRO);
   const juntas=[d.u0-.02,...(d.tres?[medio-.28]:[medio]),...(furgo?[-.95]:[Math.max(d.t0+.18,ejes[1]+arco+.02)])];
   for(const z of juntas){const m=media(z),p=m.slice(0,6);for(let i=0;i<p.length-1;i++)D(barra([s*(p[i][0]-.0005),p[i][1],z],[s*(p[i+1][0]-.0005),p[i+1][1],z],.006),'#1f2124')}
   D(caja(.01,.009,d.u0-Math.max(d.t0+.18,ejes[1]+arco),s*(a*.985+.002),.3,(d.u0+Math.max(d.t0+.18,ejes[1]+arco))/2),OSCURO);
   for(const z of furgo?[medio+.2,medio-.2]:d.tres?[medio-.08]:[medio+.2,juntas[2]+.2]){D(caja(.028,.03,.17,s*(a*.985+.012),d.cintura-.13,z),tt?NEGRO:CROMO)}
   /* faldón y pasos de rueda */
   D(caja(.05,.09,ejes[0]-ejes[1]-arco*2,s*(a*.955),.235,(ejes[0]+ejes[1])/2),NEGRO);if(d.plastico){D(caja(.035,.15*d.plastico+.03,ejes[0]-ejes[1]-arco*2+.06,s*(a*.99),.34,(ejes[0]+ejes[1])/2),'#212326');if(tipo==='combi')D(caja(.02,.07,d.L*.62,s*(a*.995),.72,-.2),'#26282b')}if(d.morro===3)D(caja(.02,.045,ejes[0]-ejes[1]-arco*2,s*(a*.995),.6,(ejes[0]+ejes[1])/2),'#2a2c2f');
   for(const c of ejes){const p=new THREE.TorusGeometry(arco,tt?.032:.014,5,18,Math.PI);p.rotateY(Math.PI/2);p.translate(s*(a*.992-.004),R,c);D(p,NEGRO);const t=new THREE.CylinderGeometry(arco-.005,arco-.005,.2,16,1,true,-Math.PI/2,Math.PI);t.rotateZ(Math.PI/2);t.translate(s*(a-.14),R,c);t.index&&t.setIndex([...t.index.array].reverse());D(t,OSCURO)}
   /* retrovisor con su luna */
   const e=new THREE.SphereGeometry(.1,12,9);e.scale(1.05,.72,.62);e.translate(s*(a+.1),y0+.13,d.u0-.26);pin.push(e);D(caja(.12,.03,.05,s*(a-.01),y0+.07,d.u0-.24),NEGRO);D(chapa([[s*(a+.03),y0+.08],[s*(a+.17),y0+.08],[s*(a+.17),y0+.18],[s*(a+.03),y0+.18]],d.u0-.318,-1),'#9fb4c4');
   /* faros envolventes: hueco oscuro, óptica y tira diurna */
   const F0=f-.46,F1=f-.006;D(pegado(F0,F1,z=>4.6-(z-F0)/(F1-F0)*1.5,z=>5.5-(z-F0)/(F1-F0)*.55,.012,s),'#1b1e22');Lz(pegado(F0+.27,F1,z=>4.35-(z-F0)/(F1-F0)*1.0,z=>5.2-(z-F0)/(F1-F0)*.5,.02,s),'#eef3f6');
   const T0=-f+.006,T1=-f+(furgo?.12:.3);Lz(pegado(T0,T1,z=>3.1+(z-T0)/(T1-T0)*.7,z=>4.95,.006,s),'#a3110f')}
  const mo=d.morro;/* frente: calandra, tomas de aire, faros de frente, antinieblas y matrícula */
  const w=ancho(f),t=d.capo-.29*(1-fr*.55);D(chapa([[-w*.5,t-.13],[w*.5,t-.13],[w*.56,t-.015],[-w*.56,t-.015]],f+.004),OSCURO);for(let k=0;k<3;k++)D(caja(w*1.04,.01,.012,0,t-.105+k*.036,f+.008),CROMO);
  D(caja(w*1.12,.013,.014,0,t-.006,f+.008),CROMO);D(chapa([[-w*.74,.27],[w*.74,.27],[w*.66,.4],[-w*.66,.4]],f+.004),OSCURO);D(caja(w*1.5,.02,.03,0,.262,f-.01),NEGRO);
  for(const s of[-1,1]){const h=[[s*w*.6,t-.12],[s*w*.97,t-.1],[s*w*.95,t-.02],[s*w*.63,t-.015]];D(chapa(h,f+.003),'#1b1e22');Lz(cil(.036,.012,s*w*.72,t-.068,f+.004),'#ffffff');Lz(cil(.03,.012,s*w*.86,t-.062,f+.004),'#ffffff');Lz(caja(w*.33,.009,.008,s*w*.79,t-.113,f+.006),'#ffffff');Lz(cil(.03,.012,s*w*.82,.335,f+.002,12),'#e8e4d2')}
  if(mo===1){D(chapa([[-w*.62,t-.12],[w*.62,t-.12],[w*.6,t-.03],[-w*.6,t-.03]],f+.005),'#141518');D(caja(.09,.05,.012,0,t-.072,f+.012),CROMO)}else if(mo===2){D(chapa([[-w*.42,.44],[w*.42,.44],[w*.52,t-.2],[w*.46,t-.03],[-w*.46,t-.03],[-w*.52,t-.2]],f+.006),'#121316');for(let k=0;k<5;k++)D(caja(w*.86,.009,.01,0,.47+k*(t-.53)/5,f+.012),'#3b3e42');D(caja(w*1.7,.1,.03,0,.31,f-.004),'#212326');D(caja(w*.7,.05,.02,0,.27,f+.012),'#9da2a6')}else if(mo===3){D(caja(w*1.86,.11,.07,0,.47,f),'#2a2c2f');D(caja(w*1.1,.05,.012,0,t-.07,f+.012),'#1d1f22')}
  matri(.46,f+.045*(mo===3)+.016,1);
  /* trasera */
  const wt=ancho(-f),m=d.maletero;if(!furgo)D(chapa([[-wt*.4,m-.42],[wt*.4,m-.42],[wt*.4,m-.27],[-wt*.4,m-.27]],-f-.003,-1),OSCURO);matri(furgo?.6:m-.345,-f-.009,-1);D(caja(wt*.9,.02,.02,0,m-.255,-f-.004),CROMO);
  D(chapa([[-wt*.8,.27],[wt*.8,.27],[wt*.74,.4],[-wt*.74,.4]],-f-.003,-1),NEGRO);for(const s of[-1,1]){{const P=d.piloto==='alto'?[[.78,m-.46],[.985,m-.44],[.95,m-.02],[.8,m-.02]]:d.piloto==='ancho'?[[.5,m-.33],[.98,m-.31],[.96,m-.17],[.5,m-.2]]:d.piloto==='banda'?[[.56,m-.3],[.98,m-.33],[.96,m-.17],[.56,m-.2]]:[[.62,m-.36],[.97,m-.34],[.95,m-.21],[.62,m-.225]];Lz(chapa(P.map(([x,y])=>[s*wt*x,y]),-f-.004,-1),'#a3110f');if(d.piloto==='alto'){Lz(caja(wt*.15,.07,.006,s*wt*.875,m-.31,-f-.007),'#ffd9cf');Lz(caja(wt*.15,.06,.006,s*wt*.875,m-.2,-f-.007),'#d9731c')}else Lz(caja(wt*.3,.016,.006,s*wt*.79,m-.285,-f-.007),'#ffd9cf')}Lz(caja(.13,.02,.008,s*wt*.7,.34,-f-.005),'#7d0c0a')}
  if(d.piloto==='banda')Lz(caja(wt*1.1,.022,.008,0,m-.225,-f-.007),'#c01613');if(d.plastico===1){D(caja(wt*1.72,.17,.04,0,.36,-f+.004),'#212326');D(caja(wt*.9,.05,.02,0,.29,-f-.02),'#9da2a6')}if(mo===3)D(caja(wt*1.86,.12,.07,0,.47,-f),'#2a2c2f');if(d.porton)D(caja(.012,.3,.012,0,1.02,-f-.006),OSCURO);
  if(d.aleron){const q=caja(a*1.18,.03,.2,0,d.techo-.045,d.t1-.05);pin.push(q);D(caja(a*.5,.012,.02,0,d.techo-.066,d.t1-.14),'#5a1210')}/* limpialuneta */if(d.piloto&&!d.porton){const zq=d.t0+(d.t1-d.t0)*.32,yq=d.maletero+.02+(d.techo-d.maletero)*.36;D(barra([0,d.maletero+.05,d.t0-.012],[.3,yq-.06,zq-.04],.014),OSCURO)}
  const es=new THREE.CylinderGeometry(.026,.026,.1,10);es.rotateX(Math.PI/2);es.translate(-wt*.5,.25,-f+.05);D(es,CROMO);
  if(furgo){D(caja(.012,1.3,.012,0,1.05,-f-.006),OSCURO);for(const s of[-1,1])D(chapa([[s*.12,1.32],[s*.72,1.32],[s*.68,1.78],[s*.12,1.78]],-f-.012+(.0),-1),'#1a252d')}
  /* limpiaparabrisas, antena, barras de techo */
  const pz=(k)=>[d.u0+(d.u1-d.u0)*k,d.cintura+.02+(d.techo-.05-d.cintura-.02)*k];for(const[x0,x1]of[[-.08,-.62],[.56,.02]]){const[z0,y]=pz(.05),[z1,Y]=pz(.2);D(barra([x0,y+.03,z0+.02],[x1,Y+.03,z1+.02],.014),OSCURO)}
  D(barra([0,d.techo+.01,d.t1+.22],[0,d.techo+.16,d.t1+.06],.012),NEGRO);if(tt||d.barras)for(const s of[-1,1]){D(barra([s*(a*.62),d.techo+(tipo==='todoterreno'?.07:.045),d.u1-.15],[s*(a*.62),d.techo+(tipo==='todoterreno'?.07:.045),d.t1+.15],.03),'#8d9297');for(const z of[d.u1-.15,d.t1+.15])D(barra([s*a*.62,d.techo-.01,z],[s*a*.62,d.techo+(tipo==='todoterreno'?.07:.045),z],.03),'#8d9297')}
  /* interior que se ve por los cristales */
  const y1=d.cintura,ta='#2d2f33';D(caja(A*.8,.06,.34,0,y1+.035,d.u0-.24),'#1e2023');D(caja(.2,.1,.03,0,y1+.1,d.u0-.34),'#0b1a24');const v=new THREE.TorusGeometry(.17,.016,6,20);v.rotateX(-.35);v.translate(.38,y1+.07,d.u0-.52);D(v,OSCURO);
  for(const s of[-1,1])asiento(s*.38,d.u0-1.12,y1-.02,y1+.16,ta);if(!furgo)for(const x of[-.42,0,.42])asiento(x,d.t0+.62,y1-.02,y1+.1,ta);D(caja(.2,.06,.03,0,d.techo-.13,d.u1+.02),OSCURO)}
 /* autobús urbano y camión de reparto */
 function grande(){const bus=tipo==='autobus',al=bus?2.95:2.35,cola=bus?-f:f-1.75,red=(z)=>{const e=Math.max(0,(z-(f-.35))/.35);return[a*(1-.09*e*e),al-(bus?.16:.3)*e*e]};
  const sec=(z,y0)=>{const[w,h]=red(z);const r=bus?.16:.12;return[[w,y0],[w,h*.45],[w*.995,h-r*1.6],[w*.97,h-r*.6],[w*.9,h-.02],[w*.5,h],[0,h+.01]]};
  const esp=l=>[...l,...l.slice(0,-1).reverse().map(([x,y])=>[-x,y])],arco=R+.09,b0=.34;
  const bajo=z=>{let y=b0;for(const c of d.ejes){const u=Math.abs(z-c);if(u<arco)y=Math.max(y,R+Math.sqrt(arco*arco-u*u))}return y},Z=[cola,f,f-.35,f-.25,f-.15,f-.07];for(const c of d.ejes)for(let k=0;k<=12;k++)Z.push(c-Math.cos(k*Math.PI/12)*arco);for(let z=cola;z<f;z+=.6)Z.push(z);
  const zs=[...new Set(Z.filter(z=>z>=cola&&z<=f).map(z=>+z.toFixed(3)))].sort((p,q)=>p-q);pin.push(...tender(zs,z=>esp(sec(z,bajo(z))),true));
  const cu='#141d23',ven=(s,z0,z1,y0,y1,e=.006)=>{const x=s*(a+e),p=[[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]],t=s>0?[0,3,2,0,2,1]:[0,1,2,0,2,3],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(t.flatMap(i=>p[i]),3));g.computeVertexNormals();return g};
  const wf=red(f)[0],hf=red(f)[1];
  if(bus){for(const s of[-1,1]){/* cinta de ventanas, puertas y franja de color */
    D(ven(s,-f+.25,f-.42,1.28,2.42),OSCURO);const puertas=s<0?[[f-1.55,f-.5],[-.5,.75]]:[];for(let k=0;k<6;k++){const z0=-f+.32+k*1.29,z1=z0+1.22;if(z1<f-.4&&!puertas.some(p=>z1>p[0]&&z0<p[1]))cri.push(ven(s,z0,z1,1.33,2.37,.014))}
    for(const[z0,z1]of puertas){D(ven(s,z0,z1,.4,2.5,.01),OSCURO);const m=(z0+z1)/2;for(const[p,q]of[[z0+.05,m-.03],[m+.03,z1-.05]]){cri.push(ven(s,p,q,.55,2.42,.02))}}
    D(ven(s,-f+.02,f-.36,.95,1.12,.008),'#1f6f8b');D(ven(s,-f+.02,f-.36,.84,.9,.008),'#7fb7c6');D(caja(.03,.05,.05,s*(a+.01),2.55,f-.5),NEGRO);D(caja(.06,.34,.18,s*(a+.17),2.05,f+.12),NEGRO);D(barra([s*(a-.05),2.4,f-.1],[s*(a+.17),2.2,f+.12],.03),NEGRO)}
   cri.push(chapa([[-wf*.94,1.05],[wf*.94,1.05],[wf*.94,2.34],[-wf*.94,2.34]],f+.012));D(chapa([[-wf*.96,1],[wf*.96,1],[wf*.96,2.72],[-wf*.96,2.72]],f+.004),OSCURO);
   Lz(caja(1.2,.2,.01,0,2.53,f+.012),'#ffb347');D(caja(1.5,.03,.02,0,.95,f+.01),CROMO);D(caja(wf*1.86,.24,.05,0,.46,f+.005),NEGRO);matri(.47,f+.036,1);
   for(const s of[-1,1]){D(chapa([[s*.62,.64],[s*1.08,.66],[s*1.06,.85],[s*.62,.83]],f+.006),'#1b1e22');for(const x of[.72,.92])Lz(cil(.07,.02,s*x,.745,f+.01),'#ffffff');Lz(caja(.12,.42,.02,s*(a-.16),1.2,-f-.008),'#a3110f');Lz(caja(.12,.12,.02,s*(a-.16),.9,-f-.008),'#e08a1e')}
   D(chapa([[-.85,1.5],[.85,1.5],[.85,2.35],[-.85,2.35]],-f-.006,-1),cu);D(caja(1.5,.5,.02,0,.95,-f-.006),'#5a5f63');for(let k=0;k<5;k++)D(caja(1.4,.02,.012,0,.78+k*.085,-f-.018),OSCURO);D(caja(A-.1,.2,.06,0,.45,-f),NEGRO);matri(.62,-f-.02,-1);
   D(caja(1.7,.2,2.2,0,al+.08,-1),'#dfe1df');D(caja(.8,.12,.8,0,al+.04,2),'#dfe1df')}
  else{const cz=(cola-f)/2,lc=cola+f-.12;/* caja de carga */const g=caja(A,2.0,lc,0,1.86,-f+lc/2);D(g,'#eceae3');for(const x of[-1,1]){for(const z of[-f+.02,-f+lc-.02])D(caja(.05,2.02,.05,x*(a-.01),1.86,z),'#a9adb0');for(const y of[.87,2.85])D(caja(.05,.05,lc,x*(a-.01),y,-f+lc/2),'#a9adb0')}
   D(caja(.02,1.9,.02,0,1.86,-f-.008),'#8f9396');for(const s of[-1,1])D(caja(.03,1.8,.03,s*.25,1.86,-f-.02),'#8f9396');D(caja(.9,.16,d.L-.6,0,.62,-.1),'#2a2c2f');D(caja(A-.1,.1,.08,0,.46,-f+.05),NEGRO);
   for(const s of[-1,1]){D(caja(.04,.34,1.9,s*(a-.08),.58,.2),'#6c7175');cri.push(ven(s,f-1.35,f-.5,1.3,1.95,.01));D(ven(s,f-1.4,f-.46,1.26,1.99,.004),OSCURO);D(caja(.02,.03,.16,s*(a+.01),1.12,f-1.3),NEGRO);D(caja(.06,.32,.16,s*(a+.17),1.65,f-.35),NEGRO);D(barra([s*(a-.04),1.9,f-.42],[s*(a+.17),1.75,f-.35],.028),NEGRO);Lz(caja(.22,.09,.02,s*(a-.2),.62,-f-.002),'#a3110f');
    D(chapa([[s*.55,.62],[s*.92,.64],[s*.9,.82],[s*.55,.8]],f+.006),'#1b1e22');Lz(cil(.062,.02,s*.74,.72,f+.01),'#ffffff')}
   D(chapa([[-wf*.93,1.18],[wf*.93,1.18],[wf*.9,1.98],[-wf*.9,1.98]],f+.004),OSCURO);cri.push(chapa([[-wf*.9,1.21],[wf*.9,1.21],[wf*.87,1.95],[-wf*.87,1.95]],f+.012));D(caja(1,.2,.02,0,.95,f+.005),OSCURO);for(let k=0;k<3;k++)D(caja(1,.015,.02,0,.88+k*.07,f+.014),CROMO);D(caja(wf*1.9,.24,.06,0,.46,f),NEGRO);matri(.47,f+.036,1);matri(.62,-f-.04,-1)}}
 const une=l=>merge(l.map(limpia)),g={tipo,r:R,ruedas:[],piezas:[[une(pin),'pintura'],[merge(det),'detalle'],[une(cri),'cristal'],[merge(luz),'luces'],[merge(pla),'placa']]};
 ejes.forEach((z,i)=>{for(const s of[-1,1])g.ruedas.push([s*(a-(d.ejes?.17:.13)),z,i===0])});CACHE.set(tipo,g);return g}
/* sombra de contacto bajo el vehículo: lo asienta en el suelo */
let SOMBRA=null;export function sombra(THREE){if(SOMBRA)return SOMBRA;const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d'),d=x.createImageData(64,128);for(let j=0;j<128;j++)for(let i=0;i<64;i++){const u=Math.max(0,Math.abs(i-31.5)/32-.52)/.48,v=Math.max(0,Math.abs(j-63.5)/64-.76)/.24,k=Math.max(0,1-Math.hypot(u,v));d.data[(j*64+i)*4+3]=190*k*k*(3-2*k)}x.putImageData(d,0,0);
 return SOMBRA={geo:new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat:new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-14,polygonOffsetUnits:-60})}}
/* medidas de la sombra: algo mayor que el vehículo */
export const huella=t=>{const d=MEDIDAS[TIPOS[t]];return[d.A+.7,d.L+.6]};
/* vehículo suelto (el que conduce el jugador): grupo con las ruedas articuladas en userData.ruedas */
export function vehiculo(THREE,merge,tipo,color){const m=modelo(THREE,merge,tipo),M=materiales(THREE),g=new THREE.Group();
 for(const[geo,mat]of m.piezas){let k=M[mat];if(mat==='pintura'){k=barniz(new THREE.MeshPhongMaterial({color,shininess:240,specular:0x666666}),'.075',false)}const o=new THREE.Mesh(geo,k);o.receiveShadow=true;if(mat==='cristal')o.renderOrder=2;g.add(o)}
 {const S=sombra(THREE),o=new THREE.Mesh(S.geo,S.mat),h=huella(TIPOS.indexOf(tipo));o.scale.set(h[0],1,h[1]);o.position.y=.05;o.layers.set(1);o.renderOrder=1;g.add(o)}
 const geo=rueda(THREE,merge),k=m.r/.333;g.userData.ruedas=m.ruedas.map(([x,z,del])=>{const eje=new THREE.Group(),o=new THREE.Mesh(geo,M.rueda);eje.position.set(x,m.r,z);eje.rotation.order='YXZ';eje.scale.setScalar(k);o.rotation.y=x<0?Math.PI:0;eje.add(o);g.add(eje);return{eje,o,del,s:x<0?-1:1}});g.userData.radio=m.r;return g}
