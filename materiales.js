/* Ruido, relieve y rugosidad procedurales en los materiales fijos del pueblo (cal, piedra, teja, asfalto, aceras y tierra).
   Se calcula sobre la posición en el mundo y en varias escalas, así que no se ven mosaicos ni juntas entre casas.
   Todo sale de una única textura de 256×256 generada aquí: R y G manchas suaves, B grano fino. */
import {ENTORNO,GLSL_ENTORNO} from './reflejos.js';
function texturaRuido(THREE){
 const N=256,d=new Uint8Array(N*N*4);let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const campo=octavas=>{const f=new Float32Array(N*N);let amp=1;
  for(const n of octavas){const g=Float32Array.from({length:n*n},r),k=n/N;
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x*k,v=y*k,i=Math.floor(u),j=Math.floor(v);let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
    const q=(p,t)=>g[(t%n)*n+p%n];f[y*N+x]+=amp*((q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b)}
   amp*=.55}
  let m=1e9,M=-1e9;for(const v of f){m=Math.min(m,v);M=Math.max(M,v)}return f.map(v=>(v-m)/(M-m))};
 const A=campo([4,8,16,32]),B=campo([6,12,24,48]),C=campo([128,256]);
 for(let i=0;i<N*N;i++){d[i*4]=A[i]*255;d[i*4+1]=B[i]*255;d[i*4+2]=C[i]*255;d[i*4+3]=255}
 const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
const COMUN=`
varying vec3 vMundo;varying vec3 vCara;uniform sampler2D tRuido;
/* cada material deja aquí su altura (metros), su rugosidad (1 mate, 0 espejo) y cuánto cielo refleja */
float gAlto=0.,gRug=.9,gEspejo=0.,gAgua=0.,gCharco=0.;vec3 gLuz=vec3(0.);
${GLSL_ENTORNO}
/* n = 0 en la media: la luminosidad general no cambia */
/* capa de detalle, girada para que su repetición no se alinee con las casas */
vec3 detalle(vec2 p,float t){return texture2D(tRuido,vec2(p.x*.829+p.y*.559,p.y*.829-p.x*.559)/t).rgb-.5;}
float ruido(vec2 p,int c){vec3 t=texture2D(tRuido,p).rgb;return (c==0?t.r:c==1?t.g:t.b)-.5;}
`;
const CUERPO={
 /* casas y monumentos: según hacia dónde mire la cara es pared, tejado inclinado o azotea */
 casa:`{
 vec3 cara=vCara;vec3 base=diffuseColor.rgb;if(dot(cara,cara)<.2)cara=cross(dFdx(vMundo),dFdy(vMundo));cara=normalize(cara);/* lo que mira hacia abajo (intradós de arcos, aleros) no es tejado */float alza=dot(vCara,vCara)<.2?abs(cara.y):max(cara.y,0.);
 vec2 h=abs(cara.x)>abs(cara.z)?vMundo.zy:vMundo.xy;vec2 p=alza>.35?vMundo.xz:h;
 float grande=ruido(p/71.,0),media=ruido(p/17.3+.37,1);vec3 q=detalle(p,2.3);float fina=q.g,grano=q.b;
 float tono=dot(diffuseColor.rgb,vec3(.33));
 if(alza<.35){/* cal: paños desiguales, churretes bajo la cubierta y grano */
  float churrete=smoothstep(.08,.34,ruido(vec2(h.x/11.3,h.y/75.),1))*smoothstep(-.25,.25,grande);
  diffuseColor.rgb*=1.+grande*.22+media*.22+fina*.13+grano*.16;
  diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.83,.77),churrete*smoothstep(.25,.6,tono)*.8);
  diffuseColor.rgb*=1.+vec3(.035,.0,-.05)*media*2.;
  gAlto=fina*.014+grano*.0032;gRug=.92+fina*.1;
  /* sillares: solo en los tonos de piedra (dorada, ni cal ni albero ni madera) */
  float az=base.b/max(base.r,.001),piedra=step(.2,base.r)*step(base.r,.62)*smoothstep(.12,.2,az)*(1.-smoothstep(.62,.68,az));
  if(piedra>.01){vec2 lado=normalize(vec2(-cara.z,cara.x)+1e-5);float y=vMundo.y/.42,fila=floor(y),x=dot(vMundo.xz,lado)/.82;
   float cerca=1.-smoothstep(.12,.5,max(fwidth(x)*.82,fwidth(y)*.42)*3.);x+=fract(fila*.5)+fract(sin(mod(fila,97.)*12.9)*437.)*.3;vec2 e=abs(fract(vec2(x,y))-.5);float junta=smoothstep(.455,.495,e.x)+smoothstep(.42,.49,e.y);junta=min(junta,1.);
   float suerte=fract(sin(dot(mod(vec2(floor(x),fila),289.),vec2(12.9898,78.233)))*43758.5453)-.5;
   diffuseColor.rgb*=1.+piedra*cerca*(suerte*.22-junta*.34);
   /* piedra vieja: pátina gris arriba y en los churretes, ocre donde está a resguardo */{float lz=dot(diffuseColor.rgb,vec3(.3,.59,.11)),pat=clamp(.46+grande*1.1+media*.8,0.,.85)*piedra;diffuseColor.rgb=mix(diffuseColor.rgb,lz*vec3(1.05,.98,.86)*(.94-smoothstep(.1,.4,media+ruido(vec2(h.x/7.,h.y/60.),0))*.3),pat);}gAlto+=piedra*(-junta*.02*cerca*cerca*cerca+fina*.02);gRug=mix(gRug,.75+suerte*.12,piedra);}
  /* cristal: tonos azulados oscuros */
  float vidrio=step(base.r*1.25,base.b)*step(tono,.32);gAlto*=1.-vidrio;gRug=mix(gRug,.12+media*.1,vidrio);gEspejo=vidrio;
  /* ventanas con la luz dada */if(uLuces[12].y>.5&&vidrio>.5&&base.r>base.g*.96)gLuz=mix(vec3(1.,.56,.22),vec3(1.,.74,.46),clamp(.5+grande*1.4,0.,1.))*(.85+media*1.1);
 }else if(alza<.985){/* teja: hiladas por altura y tejas de tono distinto, que se funden con la distancia */
  vec2 lado=normalize(vec2(-cara.z,cara.x));float x=dot(vMundo.xz,lado)/.24,y=vMundo.y/(.34*sqrt(1.-alza*alza));
  float cerca=1.-smoothstep(.25,.9,max(fwidth(x),fwidth(y)));
  vec2 celda=floor(vec2(x,y));float suerte=fract(sin(dot(mod(celda,289.),vec2(12.9898,78.233)))*43758.5453)-.5;
  float canal=abs(fract(x)-.5)*2.,borde=smoothstep(.0,.22,fract(y));
  diffuseColor.rgb*=1.+cerca*(suerte*.30-canal*canal*.34+.11+(borde-1.)*.28);
  diffuseColor.rgb*=1.+grande*.30+media*.26+fina*.10;{float lz=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,lz*vec3(1.16,.97,.74),.42)*.86;}/* teja envejecida, como en las fotos aéreas */
  gAlto=cerca*(-canal*canal*.055+borde*.022+fina*.008);gRug=.72+suerte*.2+media*.2;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.19,.13),smoothstep(.12,.42,media+grande*.5)*.28);/* verdín */
 }else{/* azotea: manchas de humedad */
  {/* almagra de las azoteas: rojo hondo, no rosa */float lz=dot(diffuseColor.rgb,vec3(.3,.59,.11)),rojo=smoothstep(1.25,1.9,diffuseColor.r/max(diffuseColor.g,.001));diffuseColor.rgb=max(vec3(0.),mix(vec3(lz),diffuseColor.rgb,1.+rojo*.3))*mix(.86,.5,rojo);}diffuseColor.rgb*=1.+grande*.24+media*.24+fina*.12+grano*.10;gAlto=fina*.01+grano*.005;gRug=.85+media*.25;}
 }`,
 /* calzadas y aceras: remiendos y desgaste amplios sobre su textura */
 suelo:`{vec2 p=vMundo.xz;float grande=ruido(p/83.,0),media=ruido(p/21.7,1);vec3 q=detalle(p,2.9);float fina=q.r,grano=q.b;
 diffuseColor.rgb*=1.+grande*.34+media*.34+fina*.26+grano*.42;diffuseColor.rgb*=1.+vec3(.04,.01,-.04)*grande;
 /* el asfalto gastado brilla algo más que el nuevo */
 gRug=.85+media*.22+fina*.1;gAlto=grano*.007+fina*.004;float hundido=grande*.55+media*.75+fina*.10;
 #ifdef USE_MAP
 gAlto+=dot(sampledDiffuseColor.rgb,vec3(.33))*.014;
 #endif
 #ifdef USE_COLOR
 /* asfalto: árido suelto y parcheado de tonos */
 if(vColor.r>.10&&vColor.r<.27&&vColor.b>vColor.r*1.02){float cerca=1.-smoothstep(12.,46.,length(vViewPosition));vec3 a1=detalle(p,.43),a2=detalle(p,7.3);diffuseColor.rgb*=1.+(smoothstep(.10,.32,a1.b)*.42-smoothstep(.08,.30,-a1.b)*.30)*cerca+a2.g*.22+a2.r*.16;gAlto+=a1.b*.006*cerca;}
 /* adoquín pardo de las aceras de Bulería: piezas de 10 × 20 a rompejunta */
 if(vColor.r>.24&&vColor.r<.31&&vColor.r>vColor.b*1.5){vec2 l=vec2(p.x*.997+p.y*.08,p.y*.997-p.x*.08)/vec2(.11,.21);l.y+=fract(floor(l.x)*.5);float cerca=1.-smoothstep(.12,.5,max(fwidth(l.x),fwidth(l.y)));vec2 e=abs(fract(l)-.5);float junta=max(smoothstep(.40,.48,e.x),smoothstep(.44,.49,e.y))*cerca,su=fract(sin(dot(mod(floor(l),289.),vec2(12.9898,78.233)))*43758.5453)-.5;float lz=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,lz*vec3(1.07,.99,.91)*.86,.8)*(1.+su*.34*cerca-junta*.42);gAlto-=junta*.012;}
 /* losas de 40 cm en las aceras de fuera del casco */
 if(vColor.r>.40&&vColor.r<.50){vec2 l=p/.4;float cerca=1.-smoothstep(.1,.45,max(fwidth(l.x),fwidth(l.y)));vec2 e=abs(fract(l)-.5);float junta=max(smoothstep(.455,.49,e.x),smoothstep(.455,.49,e.y))*cerca;diffuseColor.rgb*=1.-junta*.30;gAlto-=junta*.012;gRug=.8;hundido-=.09;}
 #endif
 /* recién llovido: el suelo se oscurece y en lo hundido y llano queda agua */
 if(uMojado>0.){float llano=smoothstep(.9925,.9992,abs(normalize(vCara).y));gCharco=smoothstep(.05,.115,hundido-(1.-llano)*.4)*uMojado;gAgua=uMojado*(.55+media*.5);
  diffuseColor.rgb*=mix(1.,mix(.60,.32,gCharco),uMojado);gAlto*=1.-gCharco;gRug=mix(gRug,mix(.42,.09,gCharco),uMojado);}
 }`,
 /* terreno: la foto aérea se ve borrosa de cerca; se le añade tierra, grava y matas */
 tierra:`{vec3 foto=diffuseColor.rgb;vec2 p=vMundo.xz;float dist=length(vMundo-cameraPosition),cerca=1.-smoothstep(25.,140.,dist);
 float media=ruido(p/19.,1);vec3 q=detalle(p,5.3),g=detalle(p.yx,1.7);float fina=q.r,mata=q.g,grano=g.b;
 /* estación: se tiñe lo que en la foto aérea es campo (tiene color); lo gris, calles y tejados claros, se queda como está */
 {vec3 b=diffuseColor.rgb;float mx=max(b.r,max(b.g,b.b)),mn=min(b.r,min(b.g,b.b)),lum=dot(b,vec3(.3,.59,.11)),campo=smoothstep(.12,.34,(mx-mn)/(mx+.001))*uEstacion.w;
 float lote=ruido(p/140.,1)+ruido(p/53.,0)*.6;vec3 tinte=lum*uEstacion.rgb*1.75*(1.+lote*.35);diffuseColor.rgb=mix(b,tinte,clamp(campo*(1.+lote*.7),0.,1.));
 if(uFlores>0.){float corro=smoothstep(.10,.34,ruido(p/67.,1)+ruido(p/17.,0)*.5)*campo;vec3 f=detalle(p,3.1);float pinta=mix(.35,smoothstep(.16,.3,f.g+f.b*.6),cerca);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.72,.55,.06),vec3(.55,.05,.03),smoothstep(-.05,.12,ruido(p/91.,0))),corro*pinta*.55);}}
 diffuseColor.rgb*=1.+cerca*(media*.30+fina*.30+mata*.22+g.g*.16+grano*.34);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.80,.52),cerca*smoothstep(.0,.45,media+fina*.5)*.45);
 gAlto=cerca*(fina*.07+mata*.03+grano*.012);gRug=.95;diffuseColor.rgb*=1.-.28*uMojado;
 ROCA}`,
};
/* tajos de arenisca: donde la ladera es muy empinada, el terreno pasa poco a poco de la foto aérea (que ahí sale estirada) a roca */
CUERPO.tierra=CUERPO.tierra.replace('ROCA',`
 float alza=abs(normalize(vCara).y)+media*.16+fina*.08,pena=1.-smoothstep(.66,.80,alza);
 vec2 h=vMundo.xz;float t=h.x*.7+h.y*.7,y=vMundo.y;vec3 o=texture2D(tRuido,h/210.).rgb-.5;float curva=o.r*14.+o.g*4.;
 vec3 e=texture2D(tRuido,vec2(t/310.,(y+curva)/31.)).rgb-.5;float grieta=ruido(vec2(t/47.,y/131.),1);vec3 w=detalle(vec2(t,y),6.1);
 /* arenisca en capas: lechos finos y gruesos que ondulan juntos, con sus labios en sombra */
 float cota=y+curva*.55,lecho=ruido(vec2(t/420.,cota/9.),0),fino=ruido(vec2(t/160.,cota/2.6),1),lejos2=smoothstep(150.,700.,dist);
 vec3 roca=vec3(.315,.225,.112)*(1.+e.r*.5+lecho*1.1+fino*.75*(1.-lejos2*.5)+w.r*.35+w.b*.3);
 roca*=1.-.42*smoothstep(.10,.24,fino)*(1.-lejos2*.6);roca*=mix(vec3(1.),vec3(.55,.52,.48),smoothstep(.12,.36,grieta)*.7);
 roca=mix(roca,vec3(.25,.22,.17),smoothstep(.05,.4,o.g+e.g*.6)*.45);/* costra gris donde escurre el agua */
 /* matorral: cuelga del borde, llena las repisas y las laderas que no llegan a cortado */
 float repisa=smoothstep(.50,.70,abs(normalize(vCara).y)),corro=ruido(vec2(h.x/61.,h.y/61.),0)+ruido(h/23.,1)*.8+ruido(vec2(t/29.,y/17.),0)*.7;
 float verde=smoothstep(-.02,.10,corro+repisa*.42-.12);vec3 mat=mix(vec3(.022,.030,.013),vec3(.070,.074,.032),clamp(.5+w.g*1.6+w.b,0.,1.))*(1.+ruido(h/5.,1)*.9);
 float cuesta2=1.-smoothstep(.80,.93,abs(normalize(vCara).y)+media*.1);
 roca=mix(roca,mat,verde*.92);
 diffuseColor.rgb=mix(diffuseColor.rgb,roca,pena);
 /* laderas empinadas que no son cortado: tierra parda con matas, en vez de la foto aérea borrosa */
 {float matas=smoothstep(.0,.2,ruido(h/13.,1)+ruido(h/5.7,0)*.7+corro*.35);vec3 lad=mix(vec3(.20,.155,.085)*(1.+w.r*.5+w.b*.4),mat*1.15,matas);diffuseColor.rgb=mix(diffuseColor.rgb,lad,cuesta2*(1.-pena)*.8);}
 /* campo: más hondo y menos pastel */{/* donde la foto aérea es copa de árbol, abajo hay hierba y no suelo negro */float hierba=smoothstep(-.004,.012,foto.g-foto.r)*(1.-smoothstep(.09,.2,foto.g)),lz=max(dot(diffuseColor.rgb,vec3(.3,.59,.11)),hierba*(.115+fina*.05+mata*.04)*(1.-smoothstep(120.,700.,dist)*.45));diffuseColor.rgb=mix(mix(lz*mix(vec3(1.15,.97,.66),vec3(.92,1.06,.44),hierba),diffuseColor.rgb,.58*(1.-hierba*.8))*mix(.40,.60,hierba),diffuseColor.rgb,pena);
  /* carrascas y lentiscos sueltos, que en las fotos salpican los cerros */if(pena<.5){vec2 c=p/9.;vec2 i=floor(c),f=fract(c)-.5;float a=fract(sin(dot(mod(i,289.),vec2(12.9898,78.233)))*43758.5453),b=fract(a*57.3),r=.10+.17*b;float d=length(f-vec2(a-.5,b-.5)*.5);float cerro=smoothstep(.985,.955,abs(normalize(vCara).y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.045,.020),smoothstep(r,r*.6,d)*step(.42,fract(b*13.7))*cerro*smoothstep(40.,130.,dist)*(1.-smoothstep(1500.,2600.,dist))*.85);}}
 gAlto=mix(gAlto,e.g*1.3+e.r*.8-smoothstep(.1,.4,grieta)*.5+w.r*.22+w.b*.03,pena);gRug=mix(gRug,.8+w.r*.2,pena);`);
/* relieve: inclina la normal según cómo cambia la altura entre píxeles vecinos (no cuesta lecturas de textura) */
const RELIEVE=`{float lejos=1.-smoothstep(45.,160.,length(vViewPosition));vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
 vec3 g=sign(det)*(clamp(dFdx(gAlto),-.2,.2)*r1+clamp(dFdy(gAlto),-.2,.2)*r2)*lejos;normal=normalize(abs(det)*normal+g);}`;
/* brillo del sol según la rugosidad (GGX) y reflejo del cielo en los cristales */
const BRILLO=`{totalEmissiveRadiance+=gLuz;vec3 V=normalize(vViewPosition);float nv=max(dot(normal,V),.05);
 #if NUM_DIR_LIGHTS>0
 vec3 L=directionalLights[0].direction,H=normalize(L+V);float nl=max(dot(normal,L),0.),nh=max(dot(normal,H),0.),vh=max(dot(V,H),0.),a=gRug*gRug,a2=a*a,q=nh*nh*(a2-1.)+1.,k=a*.5;
 float D=a2/(3.1416*q*q),G=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k)),F=.04+.96*pow(1.-vh,5.);
 /* el sol que llega ya viene con la sombra descontada en la luz difusa */
 totalEmissiveRadiance+=reflectedLight.directDiffuse*3.1416/max(diffuseColor.rgb,vec3(.02))*min(D*G*F,6.);
 #endif
 float dia=1.;
 #if NUM_HEMI_LIGHTS>0
 dia=min(1.,dot(hemisphereLights[0].skyColor,vec3(.33))*.75);dia*=dia;
 #endif
 /* agua sobre el suelo: espejo en los charcos, brillo borroso en lo mojado */
 if(gAgua>.01&&uHay>.5){vec3 N=normalize(mix(normal,normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),gCharco));if(dot(N,V)<0.)N=-N;vec3 R=inverseTransformDirection(reflect(-V,N),viewMatrix);R.y=abs(R.y);float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.);
  totalEmissiveRadiance+=entorno(vMundo,R,mix(4.6,.3,gCharco))*fr*mix(gAgua*.45,1.,gCharco);}
 if(gEspejo>.01&&uHay>.5){/* cristales de las casas: reflejan la calle */vec3 R=inverseTransformDirection(reflect(-V,normal),viewMatrix);float fr=.05+.95*pow(1.-nv,5.);totalEmissiveRadiance+=gEspejo*entorno(vMundo,R,1.)*(fr+.10);}
 else if(gEspejo>.01){vec3 R=inverseTransformDirection(reflect(-V,normal),viewMatrix);float cielo=smoothstep(-.1,.6,R.y),fr=.06+.94*pow(1.-nv,5.);
  totalEmissiveRadiance+=gEspejo*(fr+.10)*mix(vec3(.62,.60,.54),vec3(.24,.42,.68),cielo)*smoothstep(-.35,.12,R.y)*dia;}}`;
let tex=null;
export function rugoso(THREE,mat,tipo){
 if(!mat||mat.userData.ruido||!mat.isMeshLambertMaterial)return mat;mat.userData.ruido=tipo;tex=tex||texturaRuido(THREE);
 const rz=mat.userData.raiz,uvm=mat.userData.uvMundo;mat.onBeforeCompile=s=>{s.uniforms.tRuido={value:tex};Object.assign(s.uniforms,ENTORNO);
  /* color guardado en raíz y textura colocada según el sitio, sin gastar memoria en coordenadas */if(rz)s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vColor.rgb*=vColor.rgb;');if(uvm)s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv=(mapTransform*vec3(position.xz/2.4,1.)).xy;');
  s.vertexShader='varying vec3 vMundo;varying vec3 vCara;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vMundo=(modelMatrix*vec4(transformed,1.)).xyz;vCara=mat3(modelMatrix)*normal;');
  s.fragmentShader=COMUN+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+CUERPO[tipo]).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+RELIEVE).replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+BRILLO)};
 mat.customProgramCacheKey=()=>'ruido-'+tipo+(rz?'r':'')+(uvm?'m':'');mat.needsUpdate=true;return mat}
/* aplica el ruido a lo que esté fijo: ni personas, ni vehículos, ni fotos, ni rótulos */
export function envejecer(THREE,raiz,tipo,hondo=true){
 const ver=o=>{if(o.isMesh&&!o.isInstancedMesh&&o.material&&!Array.isArray(o.material)&&!o.material.transparent&&!o.material.alphaTest&&o.geometry.type!=='PlaneGeometry'){rugoso(THREE,o.material,o.userData.isleta?'suelo':tipo);o.receiveShadow=true;if(tipo==='casa'&&!o.userData.isleta&&o.userData.capa===undefined&&!o.userData.terreno)o.castShadow=true}if(hondo)for(const h of o.children)ver(h)};
 if(hondo)ver(raiz);else for(const h of raiz.children)ver(h)}
