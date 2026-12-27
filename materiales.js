/* Ruido procedural en los materiales fijos del pueblo (cal, piedra, teja, asfalto, aceras y tierra).
   Se calcula sobre la posición en el mundo y en varias escalas, así que no se ven mosaicos ni juntas entre casas.
   Todo sale de una única textura de 256×256 generada aquí: R y G manchas suaves, B grano fino. */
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
/* n = 0 en la media: la luminosidad general no cambia */
/* capa de detalle, girada para que su repetición no se alinee con las casas */
vec3 detalle(vec2 p,float t){return texture2D(tRuido,vec2(p.x*.829+p.y*.559,p.y*.829-p.x*.559)/t).rgb-.5;}
float ruido(vec2 p,int c){vec3 t=texture2D(tRuido,p).rgb;return (c==0?t.r:c==1?t.g:t.b)-.5;}
`;
const CUERPO={
 /* casas y monumentos: según hacia dónde mire la cara es pared, tejado inclinado o azotea */
 casa:`{
 vec3 cara=vCara;if(dot(cara,cara)<.2)cara=cross(dFdx(vMundo),dFdy(vMundo));cara=normalize(cara);float alza=abs(cara.y);
 vec2 h=abs(cara.x)>abs(cara.z)?vMundo.zy:vMundo.xy;vec2 p=alza>.35?vMundo.xz:h;
 float grande=ruido(p/71.,0),media=ruido(p/17.3+.37,1);vec3 q=detalle(p,2.3);float fina=q.g,grano=q.b;
 float tono=dot(diffuseColor.rgb,vec3(.33));
 if(alza<.35){/* cal: paños desiguales, churretes bajo la cubierta y grano */
  float churrete=smoothstep(.08,.34,ruido(vec2(h.x/11.3,h.y/75.),1))*smoothstep(-.25,.25,grande);
  diffuseColor.rgb*=1.+grande*.22+media*.22+fina*.13+grano*.16;
  diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.83,.77),churrete*smoothstep(.25,.6,tono)*.8);
  diffuseColor.rgb*=1.+vec3(.035,.0,-.05)*media*2.;
 }else if(alza<.985){/* teja: hiladas por altura y tejas de tono distinto, que se funden con la distancia */
  vec2 lado=normalize(vec2(-cara.z,cara.x));float x=dot(vMundo.xz,lado)/.24,y=vMundo.y/(.34*sqrt(1.-alza*alza));
  float cerca=1.-smoothstep(.25,.9,max(fwidth(x),fwidth(y)));
  vec2 celda=floor(vec2(x,y));float suerte=fract(sin(dot(mod(celda,289.),vec2(12.9898,78.233)))*43758.5453)-.5;
  float canal=abs(fract(x)-.5)*2.,borde=smoothstep(.0,.22,fract(y));
  diffuseColor.rgb*=1.+cerca*(suerte*.30-canal*canal*.34+.11+(borde-1.)*.28);
  diffuseColor.rgb*=1.+grande*.30+media*.26+fina*.10;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.19,.13),smoothstep(.12,.42,media+grande*.5)*.28);/* verdín */
 }else{/* azotea: manchas de humedad */
  diffuseColor.rgb*=1.+grande*.24+media*.24+fina*.12+grano*.10;}
 }`,
 /* calzadas y aceras: remiendos y desgaste amplios sobre su textura */
 suelo:`{vec2 p=vMundo.xz;float grande=ruido(p/83.,0),media=ruido(p/21.7,1);vec3 q=detalle(p,2.9);float fina=q.r,grano=q.b;
 diffuseColor.rgb*=1.+grande*.34+media*.34+fina*.26+grano*.42;diffuseColor.rgb*=1.+vec3(.04,.01,-.04)*grande;}`,
 /* terreno: la foto aérea se ve borrosa de cerca; se le añade tierra, grava y matas */
 tierra:`{vec2 p=vMundo.xz;float dist=length(vMundo-cameraPosition),cerca=1.-smoothstep(25.,140.,dist);
 float media=ruido(p/19.,1);vec3 q=detalle(p,5.3),g=detalle(p.yx,1.7);float fina=q.r,mata=q.g,grano=g.b;
 diffuseColor.rgb*=1.+cerca*(media*.30+fina*.30+mata*.22+g.g*.16+grano*.34);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.80,.52),cerca*smoothstep(.0,.45,media+fina*.5)*.45);}`,
 /* tajos de arenisca: estratos irregulares y vetas */
 roca:`{vec2 h=vMundo.xz;float t=h.x*.7+h.y*.7,y=vMundo.y;float curva=ruido(h/210.,0)*14.+ruido(vec2(t/67.,y/150.),1)*4.;
 float estrato=ruido(vec2(t/610.,(y+curva)/37.),0),veta=ruido(vec2(t/173.,(y+curva)/19.),1),grieta=ruido(vec2(t/47.,y/131.),1);vec3 q=detalle(vec2(t,y),9.7),w=detalle(vec2(t,y),2.1);float fina=q.r,grano=w.b+w.g*.6;
 diffuseColor.rgb*=1.+estrato*.70+veta*.55+fina*.34+grano*.40;
 diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.54,.50),smoothstep(.12,.36,grieta)*.75);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.19,.10),smoothstep(.22,.55,fina*.6+veta)*.35);}`};
let tex=null;
export function rugoso(THREE,mat,tipo){
 if(!mat||mat.userData.ruido||!mat.isMeshLambertMaterial)return mat;mat.userData.ruido=tipo;tex=tex||texturaRuido(THREE);
 mat.onBeforeCompile=s=>{s.uniforms.tRuido={value:tex};
  s.vertexShader='varying vec3 vMundo;varying vec3 vCara;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vMundo=(modelMatrix*vec4(transformed,1.)).xyz;vCara=mat3(modelMatrix)*normal;');
  s.fragmentShader=COMUN+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+CUERPO[tipo])};
 mat.customProgramCacheKey=()=>'ruido-'+tipo;mat.needsUpdate=true;return mat}
/* aplica el ruido a lo que esté fijo: ni personas, ni vehículos, ni fotos, ni rótulos */
export function envejecer(THREE,raiz,tipo,hondo=true){
 const ver=o=>{if(o.isMesh&&!o.isInstancedMesh&&o.material&&!Array.isArray(o.material)&&!o.material.transparent&&!o.material.alphaTest&&o.geometry.type!=='PlaneGeometry')rugoso(THREE,o.material,tipo);if(hondo)for(const h of o.children)ver(h)};
 if(hondo)ver(raiz);else for(const h of raiz.children)ver(h)}
