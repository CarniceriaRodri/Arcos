/* Sol, cielo, sombras y hora del día.
   Las sombras se calculan solo alrededor de quien mira y solo cuando se ha movido: el resto del tiempo no cuestan nada. */
import {ENTORNO} from './reflejos.js';
import {NIEBLA,nieblaPorAltura} from './niebla.js';
import {lucesEnMateriales} from './noche.js';
const HORAS={
 tarde:{boton:'🌇 Tarde',rumbo:248,alto:14,sol:0xffc98f,fuerza:4.4,cielo:0xc2cfe6,suelo:0xb9936c,relleno:2.7,zenit:0x3f6ea8,medio:0x9db9d6,horizonte:0xf1cfa3,halo:0xffb566,brillo:1,foto:0xf2ddc6,niebla:0xe3cdb0,expo:.92,lampara:0,aire:[.0013,75,.75,1],rayos:.42},
 noche:{boton:'🌙 Noche',rumbo:140,alto:42,sol:0x9db8ff,fuerza:1.5,cielo:0x7288bd,suelo:0x4c4f68,relleno:2.35,zenit:0x070d20,medio:0x101b38,horizonte:0x27324f,halo:0xbfd0ff,brillo:.35,foto:0x4a5474,niebla:0x1b2540,expo:.92,lampara:1,aire:[.009,20,.8,.35],rayos:.16},
 amanecer:{boton:'🌅 Amanecer',rumbo:112,alto:12,sol:0xffbfa0,fuerza:3.8,cielo:0xc4cee6,suelo:0xa48a80,relleno:2.6,zenit:0x5b84b8,medio:0xb9c6dc,horizonte:0xf6c9b4,halo:0xffa98c,brillo:1,foto:0xe8d6cf,niebla:0xe6cfc6,expo:.92,lampara:0,aire:[.034,17,.95,.8],rayos:.4},
 mediodia:{boton:'☀ Mediodía',rumbo:196,alto:56,sol:0xfff3df,fuerza:3.9,cielo:0xcfe0fa,suelo:0xb5a286,relleno:2.1,zenit:0x2f69b0,medio:0x7fabd8,horizonte:0xd9e4ea,halo:0xfff4dc,brillo:.7,foto:0xffffff,niebla:0xd0dce2,expo:.88,lampara:0,aire:[.00022,150,.5,.4],rayos:.12},
 lluvia:{boton:'🌧 Lluvia',rumbo:236,alto:44,sol:0xdfe6ee,fuerza:.85,cielo:0xb4c0ce,suelo:0x7c7a74,relleno:2.55,zenit:0x5b6772,medio:0x808c97,horizonte:0xa6afb6,halo:0xb9c2ca,brillo:0,foto:0xb8bdc1,niebla:0x9da6ad,expo:.88,lampara:0,aire:[.02,42,.95,.15],rayos:0,mojado:1}};
const ORDEN=['tarde','noche','amanecer','mediodia','lluvia'];
/* sombras de borde suave con 6 lecturas (las de serie usan más de 17 y pesan en el móvil) */
export function sombrasLigeras(THREE){const C=THREE.ShaderChunk,k='shadowmap_pars_fragment';let s=C[k];
 const i=s.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'),j=s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',i);if(i<0||j<0)return false;
 C[k]=s.slice(0,i)+`#if defined( SHADOWMAP_TYPE_PCF )
 vec2 paso=vec2(1.)/shadowMapSize*shadowRadius;float giro=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));shadow=0.;
 for(int n=0;n<6;n++){float a=giro+float(n)*2.399963,r=sqrt((float(n)+.5)/6.);shadow+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(a),sin(a))*r*paso,shadowCoord.z);}
 shadow/=6.;
 `+s.slice(j);
 /* los móviles leen las texturas con media precisión si no se les pide otra cosa, y el mapa de sombras salía a franjas sobre las paredes */
 C[k]='precision highp sampler2D;\n'+C[k]+'\nprecision lowp sampler2D;\n';
 /* margen según lo de lado que da el sol: las paredes casi paralelas a la luz necesitan mucho más */
 const q='lights_fragment_begin',v='directionalLightShadow.shadowBias,';if(C[q].includes(v))C[q]=C[q].replace(v,'directionalLightShadow.shadowBias*(1.5+3.2*min(sqrt(1.-min(1.,pow(max(dot(geometryNormal,directLight.direction),.02),2.)))/max(dot(geometryNormal,directLight.direction),.02),11.)),');return true}
export function cielo(THREE,escena){
 const v=()=>({value:new THREE.Vector3()}),u={zenit:v(),medio:v(),horizonte:v(),halo:v(),haciaSol:v(),brillo:{value:1},noche:{value:0},cubo:{value:0},rayo:{value:0}};
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,toneMapped:false,
  vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform vec3 zenit,medio,horizonte,halo,haciaSol;uniform float brillo,noche,cubo,rayo;
  float azar(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
  void main(){vec3 r=normalize(d);float h=max(r.y,0.),s=max(dot(r,haciaSol),0.);
  vec3 c=mix(horizonte,medio,smoothstep(0.,.22,h));c=mix(c,zenit,smoothstep(.12,.85,h));
  c=mix(c,halo,brillo*(pow(s,6.)*.35*(1.-h)+pow(s,60.)*.45));c+=vec3(1.,.95,.85)*smoothstep(.99955,.99985,s)*(noche>.5?.9:1.)*min(1.,brillo*4.);
  if(noche>.5){vec3 q=floor(r*330.);float e=azar(q);c+=step(.9982,e)*(.35+.65*azar(q+3.))*smoothstep(.05,.3,h);}
  c+=rayo*vec3(.42,.46,.58)*(1.-.5*h);c+=(azar(vec3(gl_FragCoord.xy,1.))-.5)/255.;/* para los reflejos, en luz lineal como el resto */if(cubo>.5)c=pow(c,vec3(2.2))*1.7;gl_FragColor=vec4(c,1.);}`}));
 m.frustumCulled=false;m.renderOrder=-1000;m.userData.cielo=true;m.layers.set(1);m.layers.enable(2);escena.add(m);return u}
export function iluminar(THREE,{escena,renderer,camara,boton,vista,alCambiar}){nieblaPorAltura(THREE);lucesEnMateriales(THREE);
 const ligeras=sombrasLigeras(THREE);renderer.shadowMap.enabled=true;renderer.shadowMap.type=ligeras?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;camara.layers.enable(1);
 const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,1),sol=new THREE.DirectionalLight(0xffffff,1),u=cielo(THREE,escena);
 sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.radius=2.2;escena.add(hemi,sol,sol.target);escena.background=null;escena.fog=new THREE.Fog(0xffffff,1400,4200);
 const hacia=new THREE.Vector3(),foco=new THREE.Vector3(1e9,0,0),q=new THREE.Vector3(),antes=new THREE.Vector3(),rgb=(v,h)=>v.set((h>>16&255)/255,(h>>8&255)/255,(h&255)/255);
 let hora='tarde',radio=0,quieta=0,sucia=true,ultima=0;
 const fotos=()=>escena.traverse(o=>{const m=o.material;if(!m||Array.isArray(m))return;
  if(m.userData.foto){m.color.set(HORAS[hora].foto)}if(m.userData.faros){/* faros y pilotos encendidos de noche */m.emissive.setRGB(1,1,1).multiplyScalar(HORAS[hora].lampara?.55:.05)}if(m.userData.lampara){m.emissive.set(0xffc873).multiplyScalar(HORAS[hora].lampara*1.6)}});
 function poner(h){hora=h;const H=HORAS[h],r=H.rumbo*Math.PI/180,a=H.alto*Math.PI/180;hacia.set(Math.sin(r)*Math.cos(a),Math.sin(a),-Math.cos(r)*Math.cos(a));
  sol.color.set(H.sol);sol.intensity=H.fuerza;hemi.color.set(H.cielo);hemi.groundColor.set(H.suelo);hemi.intensity=H.relleno;renderer.toneMappingExposure=H.expo;escena.fog.color.set(H.niebla);NIEBLA[0]=H.aire[0];NIEBLA[1]=H.aire[1];NIEBLA[3]=H.aire[2];NIEBLA[4]=hacia.x;NIEBLA[5]=hacia.y;NIEBLA[6]=hacia.z;NIEBLA[7]=H.aire[3];for(let k=0;k<3;k++)NIEBLA[8+k]=(H.halo>>(16-8*k)&255)/255;
  for(const k of['zenit','medio','horizonte','halo'])rgb(u[k].value,H[k]);u.haciaSol.value.copy(hacia);u.brillo.value=H.brillo;u.noche.value=H.lampara;ENTORNO.uMojado.value=H.mojado||0;fotos();alCambiar&&alCambiar(H);if(boton)boton.textContent=H.boton;sucia=true}
 if(boton)boton.onclick=()=>poner(ORDEN[(ORDEN.indexOf(hora)+1)%ORDEN.length]);
 /* recuadro de sombras: 90 m alrededor al pasear; desde el aire, según la altura, y cuando la vista se para */
 function cuadro(t){const v=vista(),lejos=v.paseando?0:camara.position.distanceTo(v.centro),R=v.paseando?78:Math.min(750,Math.max(110,lejos*.95));
  quieta=camara.position.distanceToSquared(antes)<.0004?quieta+1:0;antes.copy(camara.position);
  const cambia=sucia||Math.abs(R-radio)>radio*.2||foco.distanceTo(v.centro)>R*.18;if(!cambia||(!v.paseando&&!sucia&&(quieta<6||t-ultima<350)))return;
  radio=R;foco.copy(v.centro);sucia=false;ultima=t;const c=sol.shadow.camera;c.left=c.bottom=-R;c.right=c.top=R;/* fondo ajustado a lo que hace falta: cuanto más corto, más fina es la profundidad */const D=v.paseando?330:Math.max(420,R*1.5);c.near=5;c.far=D*2;c.updateProjectionMatrix();
  const texel=2*R/2048;sol.shadow.bias=-texel*.62/(D*2-5);sol.shadow.normalBias=texel*.8;
  /* se ajusta a la rejilla del mapa para que los bordes no tiemblen al andar */
  const der=q.set(-hacia.z,0,hacia.x).normalize().clone(),arr=new THREE.Vector3().crossVectors(der,hacia),x=foco.dot(der),y=foco.dot(arr);
  sol.target.position.copy(foco).addScaledVector(der,Math.round(x/texel)*texel-x).addScaledVector(arr,Math.round(y/texel)*texel-y);sol.position.copy(sol.target.position).addScaledVector(hacia,D);
  sol.target.updateMatrixWorld();sol.updateMatrixWorld();renderer.shadowMap.needsUpdate=true}
 /* sombra de contacto del personaje: se mueve en cada cuadro, así que no va en el mapa de sombras */
 const lz=document.createElement('canvas');lz.width=lz.height=64;{const g=lz.getContext('2d'),d=g.createRadialGradient(32,32,2,32,32,31);d.addColorStop(0,'rgba(0,0,0,.75)');d.addColorStop(.45,'rgba(0,0,0,.42)');d.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=d;g.fillRect(0,0,64,64)}
 const mancha=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.15).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(lz),transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-14,polygonOffsetUnits:-60}));mancha.layers.set(1);mancha.visible=false;mancha.userData.pies=true;mancha.renderOrder=3;escena.add(mancha);
 function pies(yo,heightAt){mancha.visible=!!yo;if(!yo)return;const s=heightAt(yo.x,yo.z),x=(heightAt(yo.x+.5,yo.z)-heightAt(yo.x-.5,yo.z)),z=(heightAt(yo.x,yo.z+.5)-heightAt(yo.x,yo.z-.5));mancha.position.set(yo.x,s+.47,yo.z);mancha.rotation.set(-Math.atan(z),0,Math.atan(x))}
 poner(hora);return{cielo:u,sol,get rayos(){return HORAS[hora].rayos},get halo(){return HORAS[hora].halo},hacia,cuadro,pies,destello(k){hemi.intensity=HORAS[hora].relleno*(1+k*1.5);u.rayo.value=k},ensuciar(){sucia=true},poner,repasar(){fotos();sucia=true},estado:()=>({hacia,sol,hemi,hora,noche:!!HORAS[hora].lampara}),get hora(){return hora},get horas(){return ORDEN.map(k=>[k,HORAS[k].boton])},get noche(){return !!HORAS[hora].lampara}}}
