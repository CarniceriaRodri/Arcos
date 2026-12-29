/* Sol, cielo, sombras y hora del día.
   Las sombras se calculan solo alrededor de quien mira y solo cuando se ha movido: el resto del tiempo no cuestan nada. */
import {ENTORNO} from './reflejos.js';
import {NIEBLA,nieblaPorAltura} from './niebla.js';
import {lucesEnMateriales} from './noche.js';
import {paleta,direccion,tiempo as AHORA,consulta} from './ahora.js';
const HORAS={
 tarde:{boton:'🌇 Tarde',rumbo:248,alto:14,sol:0xffc98f,fuerza:4.4,cielo:0xc2cfe6,suelo:0xb9936c,relleno:2.7,zenit:0x3f6ea8,medio:0x9db9d6,horizonte:0xf1cfa3,halo:0xffb566,brillo:1,foto:0xf2ddc6,niebla:0xe3cdb0,expo:.92,lampara:0,aire:[.0008,75,.62,1],rayos:.42},
 noche:{boton:'🌙 Noche',rumbo:140,alto:42,sol:0x9db8ff,fuerza:1.5,cielo:0x7288bd,suelo:0x4c4f68,relleno:2.35,zenit:0x070d20,medio:0x101b38,horizonte:0x27324f,halo:0xbfd0ff,brillo:.35,foto:0x4a5474,niebla:0x1b2540,expo:.92,lampara:1,aire:[.009,20,.8,.35],rayos:.16},
 amanecer:{boton:'🌅 Amanecer',rumbo:112,alto:12,sol:0xffbfa0,fuerza:3.8,cielo:0xc4cee6,suelo:0xa48a80,relleno:2.6,zenit:0x5b84b8,medio:0xb9c6dc,horizonte:0xf6c9b4,halo:0xffa98c,brillo:1,foto:0xe8d6cf,niebla:0xe6cfc6,expo:.92,lampara:0,aire:[.034,17,.95,.8],rayos:.4},
 mediodia:{boton:'☀ Mediodía',rumbo:196,alto:56,sol:0xfff3df,fuerza:3.9,cielo:0xcfe0fa,suelo:0xb5a286,relleno:2.1,zenit:0x2f69b0,medio:0x7fabd8,horizonte:0xd9e4ea,halo:0xfff4dc,brillo:.7,foto:0xffffff,niebla:0xd0dce2,expo:.88,lampara:0,aire:[.00011,150,.42,.4],rayos:.12},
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
/* ruido suave que se repite, para las nubes */
function nubesT(THREE){const N=256,d=new Uint8Array(N*N*4),az=(x,y,p)=>{const n=Math.sin((x%p+p)%p*127.1+(y%p+p)%p*311.7+p*7.3)*43758.5453;return n-Math.floor(n)},v=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),w=b*b*(3-2*b);return(az(i,j,p)*(1-u)+az(i+1,j,p)*u)*(1-w)+(az(i,j+1,p)*(1-u)+az(i+1,j+1,p)*u)*w};let mn=9,mx=-9;const F=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){let s=0,a=.5,p=4;for(let o=0;o<6;o++){s+=a*v(i/N*p,j/N*p,p);a*=.52;p*=2}F[j*N+i]=s;mn=Math.min(mn,s);mx=Math.max(mx,s)}for(let i=0;i<N*N;i++){const k=255*(F[i]-mn)/(mx-mn);d[i*4]=d[i*4+1]=d[i*4+2]=k;d[i*4+3]=255}const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
export function cielo(THREE,escena){
 const v=()=>({value:new THREE.Vector3()}),u={zenit:v(),medio:v(),horizonte:v(),halo:v(),haciaSol:v(),brillo:{value:1},noche:{value:0},cubo:{value:0},rayo:{value:0},nubes:{value:.2},tNube:{value:0},vNube:{value:new THREE.Vector2(.004,.001)},haciaLuna:v(),haciaAstro:v(),fase:{value:0},mapaN:{value:nubesT(THREE)}};
 const m=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,
  vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform vec3 zenit,medio,horizonte,halo,haciaSol;uniform float brillo,noche,cubo,rayo,nubes,tNube,fase;uniform vec3 haciaLuna,haciaAstro;uniform vec2 vNube;uniform sampler2D mapaN;
  float azar(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
  void main(){vec3 r=normalize(d);float h=max(r.y,0.),s=max(dot(r,haciaSol),0.);
  vec3 c=mix(horizonte,medio,smoothstep(0.,.22,h));c=mix(c,zenit,smoothstep(.12,.85,h));
  c=mix(c,halo,brillo*(pow(s,6.)*.35*(1.-h)+pow(s,60.)*.45));float den=0.;if(r.y>.015&&nubes>.01){vec2 q=r.xz/(r.y+.16);float a=texture2D(mapaN,q*.085+vNube*tNube).r*.62+texture2D(mapaN,q*.23+vNube*tNube*1.7+.31).r*.38;float um=mix(.74,.16,nubes);den=smoothstep(um,um+.24,a)*smoothstep(.015,.13,r.y)*(.55+.45*min(1.,nubes*1.4));}
  c+=vec3(1.,.95,.85)*smoothstep(.99955,.99985,s)*(1.-den)*step(fase,.0001)*(noche>.5?.9:1.)*min(1.,brillo*4.);
  /* con la hora real: el sol donde está y la luna con su fase */if(fase>0.){float so=dot(r,haciaAstro);c+=vec3(1.,.95,.85)*smoothstep(.99955,.99985,so)*(1.-noche)*(1.-den)*smoothstep(-.012,.002,r.y);float lu=dot(r,haciaLuna);if(lu>.99966&&r.y>-.004){vec3 U=normalize(cross(haciaLuna,vec3(0.,1.,.001))),W=cross(U,haciaLuna);vec2 p=vec2(dot(r,U),dot(r,W))/.026;float z=1.-dot(p,p);if(z>0.){vec3 n=U*p.x+W*p.y-haciaLuna*sqrt(z);float il=smoothstep(-.06,.14,dot(n,haciaAstro));float cr=.86+.14*sin(p.x*7.+2.)*sin(p.y*6.-1.);c=mix(c,vec3(.98,.96,.88)*cr,smoothstep(0.,.12,z)*(.03+.97*il)*(.45+.55*noche)*(1.-den*.9));}}c+=vec3(.55,.6,.72)*pow(max(lu,0.),900.)*.22*noche*fase*(1.-den);}
  if(noche>.5){vec3 q=floor(r*330.);float e=azar(q);c+=step(.9982,e)*(.35+.65*azar(q+3.))*smoothstep(.05,.3,h)*(1.-den)*smoothstep(.5,1.,noche);}
  if(den>0.){float lz=pow(s,5.)*brillo;vec3 nu=mix(mix(horizonte,vec3(1.),.55*(1.-noche)*(1.-.45*nubes)),halo,.35*lz)*mix(1.,.82,nubes*(1.-noche));nu=mix(nu,horizonte*1.12,noche);c=mix(c,nu,den*.86);}
  c+=rayo*vec3(.42,.46,.58)*(1.-.5*h);c+=(azar(vec3(gl_FragCoord.xy,1.))-.5)/255.;/* para los reflejos, en luz lineal como el resto */if(cubo>.5)c=pow(c,vec3(2.2))*1.7;gl_FragColor=vec4(c,1.);}`}));
 m.frustumCulled=false;/* el cielo, al final de lo opaco: así solo se calcula donde de verdad se ve */m.renderOrder=850;m.userData.cielo=true;m.layers.set(1);m.layers.enable(2);escena.add(m);return u}
export function iluminar(THREE,{escena,renderer,camara,boton,vista,alCambiar}){nieblaPorAltura(THREE);lucesEnMateriales(THREE);
 const ligeras=sombrasLigeras(THREE);renderer.shadowMap.enabled=true;renderer.shadowMap.type=ligeras?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;camara.layers.enable(1);
 const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,1),sol=new THREE.DirectionalLight(0xffffff,1),u=cielo(THREE,escena);
 sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.radius=2.2;escena.add(hemi,sol,sol.target);escena.background=null;escena.fog=new THREE.Fog(0xffffff,1900,6500);
 const hacia=new THREE.Vector3(),foco=new THREE.Vector3(1e9,0,0),q=new THREE.Vector3(),antes=new THREE.Vector3(),rgb=(v,h)=>v.set((h>>16&255)/255,(h>>8&255)/255,(h&255)/255);
 let hora='tarde',HA=HORAS.tarde,real=null,revisa=0,fotoAnt='',radio=0,quieta=0,sucia=true,ultima=0;
 const fotos=()=>escena.traverse(o=>{const m=o.material;if(!m||Array.isArray(m))return;
  if(m.userData.foto){m.color.set(HA.foto)}if(m.userData.faros){/* faros y pilotos encendidos de noche */m.emissive.setRGB(1,1,1).multiplyScalar(HA.lampara?.55:.05)}if(m.userData.lampara){m.emissive.set(0xffc873).multiplyScalar(HA.lampara*1.6)}});
 const CLAROS={tarde:.28,noche:.12,amanecer:.34,mediodia:.2,lluvia:1};
 /* «real»: la hora y el tiempo que hace ahora en Arcos. Cualquier otra se queda fija hasta que se cambie */
 function poner(h){let H;if(h==='real'){real=paleta(HORAS);hora=real.nombre;H=real.H;u.nubes.value=real.nubes;u.fase.value=Math.max(.001,real.luna.luz);u.haciaLuna.value.set(...direccion(real.luna));u.haciaAstro.value.set(...direccion(real.sol));const vv=.0006+AHORA.viento*.00028,a=(AHORA.rumboV+180)*Math.PI/180;u.vNube.value.set(-Math.sin(a)*vv,Math.cos(a)*vv);consulta().then(ok=>{if(ok&&real)poner('real')})}else{real=null;hora=h;H=HORAS[h];u.nubes.value=CLAROS[h]??.2;u.fase.value=0;u.vNube.value.set(.003,.0008)}HA=H;const r=H.rumbo*Math.PI/180,a=H.alto*Math.PI/180;hacia.set(Math.sin(r)*Math.cos(a),Math.sin(a),-Math.cos(r)*Math.cos(a));
  sol.color.set(H.sol);sol.intensity=H.fuerza;hemi.color.set(H.cielo);hemi.groundColor.set(H.suelo);hemi.intensity=H.relleno;renderer.toneMappingExposure=H.expo;escena.fog.color.set(H.niebla);NIEBLA[0]=H.aire[0];NIEBLA[1]=H.aire[1];NIEBLA[3]=H.aire[2];NIEBLA[4]=hacia.x;NIEBLA[5]=hacia.y;NIEBLA[6]=hacia.z;NIEBLA[7]=H.aire[3];for(let k=0;k<3;k++)NIEBLA[8+k]=(H.halo>>(16-8*k)&255)/255;
  for(const k of['zenit','medio','horizonte','halo'])rgb(u[k].value,H[k]);u.haciaSol.value.copy(hacia);u.brillo.value=H.brillo;u.noche.value=real?real.noche:H.lampara;ENTORNO.uMojado.value=H.mojado||0;{const k=H.lampara+'|'+(H.foto&0xf0f0f0);if(k!==fotoAnt||!real){fotoAnt=k;fotos()}}alCambiar&&alCambiar(H);if(boton)boton.textContent=real?'🕒 Ahora':H.boton;sucia=true}
 if(boton)boton.onclick=()=>poner(real?ORDEN[0]:ORDEN[ORDEN.indexOf(hora)+1]||'real');
 /* recuadro de sombras: 90 m alrededor al pasear; desde el aire, según la altura, y cuando la vista se para */
 function cuadro(t){u.tNube.value=t/1000%20000;if(real&&t-revisa>30000){revisa=t;if(!document.hidden)poner('real')}const v=vista(),lejos=v.paseando?0:camara.position.distanceTo(v.centro),R=v.paseando?78:Math.min(750,Math.max(110,lejos*.95));
  quieta=camara.position.distanceToSquared(antes)<.0004?quieta+1:0;antes.copy(camara.position);
  const cambia=sucia||Math.abs(R-radio)>radio*.2||foco.distanceTo(v.centro)>R*.18;if(!cambia||(!v.paseando&&!sucia&&(quieta<6||t-ultima<350)))return;
  radio=R;foco.copy(v.centro);sucia=false;ultima=t;const c=sol.shadow.camera;c.left=c.bottom=-R;c.right=c.top=R;/* fondo ajustado a lo que hace falta: cuanto más corto, más fina es la profundidad */const D=v.paseando?330:Math.max(420,R*1.5);c.near=5;c.far=D*2;c.updateProjectionMatrix();
  const texel=2*R/sol.shadow.mapSize.x;sol.shadow.bias=-texel*.62/(D*2-5);sol.shadow.normalBias=texel*.8;
  /* se ajusta a la rejilla del mapa para que los bordes no tiemblen al andar */
  const der=q.set(-hacia.z,0,hacia.x).normalize().clone(),arr=new THREE.Vector3().crossVectors(der,hacia),x=foco.dot(der),y=foco.dot(arr);
  sol.target.position.copy(foco).addScaledVector(der,Math.round(x/texel)*texel-x).addScaledVector(arr,Math.round(y/texel)*texel-y);sol.position.copy(sol.target.position).addScaledVector(hacia,D);
  sol.target.updateMatrixWorld();sol.updateMatrixWorld();renderer.shadowMap.needsUpdate=true}
 /* sombra de contacto del personaje: se mueve en cada cuadro, así que no va en el mapa de sombras */
 const lz=document.createElement('canvas');lz.width=lz.height=64;{const g=lz.getContext('2d'),d=g.createRadialGradient(32,32,2,32,32,31);d.addColorStop(0,'rgba(0,0,0,.75)');d.addColorStop(.45,'rgba(0,0,0,.42)');d.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=d;g.fillRect(0,0,64,64)}
 const mancha=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.15).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(lz),transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-14,polygonOffsetUnits:-60}));mancha.layers.set(1);mancha.visible=false;mancha.userData.pies=true;mancha.renderOrder=3;escena.add(mancha);
 function pies(yo,heightAt){mancha.visible=!!yo;if(!yo)return;const s=heightAt(yo.x,yo.z),x=(heightAt(yo.x+.5,yo.z)-heightAt(yo.x-.5,yo.z)),z=(heightAt(yo.x,yo.z+.5)-heightAt(yo.x,yo.z-.5));mancha.position.set(yo.x,s+.47,yo.z);mancha.rotation.set(-Math.atan(z),0,Math.atan(x))}
 poner('real');return{cielo:u,sol,/* ¿va con la hora real? */get real(){return !!real},get ahora(){return real},/* cambia cuando se nota desde una ventana */get clave(){return real?`real${hora}${Math.round(real.sol.alto/3)}${Math.round(real.nubes*4)}`:hora},get oscuro(){return real?real.oscuro:null},get llueve(){return real?AHORA.lluvia:hora==='lluvia'?1:0},get tormenta(){return real?AHORA.tormenta:hora==='lluvia'},get rayos(){return HA.rayos},get halo(){return HA.halo},hacia,cuadro,pies,destello(k){hemi.intensity=HA.relleno*(1+k*1.5);u.rayo.value=k},ensuciar(){sucia=true},/* mapa de sombras de 2048 o, en el perfil económico, de 1024 */fina(v){const n=v?2048:1024;if(sol.shadow.mapSize.x===n)return;sol.shadow.mapSize.set(n,n);if(sol.shadow.map){sol.shadow.map.dispose();sol.shadow.map=null}sucia=true},poner,repasar(){fotos();sucia=true},estado:()=>({hacia,sol,hemi,hora,noche:!!HA.lampara}),get hora(){return hora},get horas(){return[['real','🕒 Ahora'],...ORDEN.map(k=>[k,HORAS[k].boton])]},get puesta(){return real?'real':hora},get noche(){return !!HA.lampara}}}
