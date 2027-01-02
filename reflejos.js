/* Reflejos de verdad: un cubo con lo que rodea a quien pasea (casas, cielo, suelo) que usan la pintura de los coches,
   los cristales y el suelo mojado. Se dibuja una cara cada pocos fotogramas y solo cuando se ha avanzado unos metros:
   parado no cuesta nada. Hay dos cubos y se pasa de uno a otro con un fundido, para que no se note el cambio. */
import {PASE} from './motor.js';
export const ENTORNO={uCuboA:{value:null},uCuboB:{value:null},uCentroA:{value:null},uCentroB:{value:null},uMezcla:{value:0},uHay:{value:0},uMojado:{value:0},uEstacion:{value:{x:1,y:1,z:1,w:0,set(x,y,z,w){Object.assign(this,{x,y,z,w})}}},uFlores:{value:0}};
/* el rayo se corta con una esfera del tamaño de la calle: así el reflejo se desplaza al moverse uno, como en un espejo */
export const GLSL_ENTORNO=`
uniform samplerCube uCuboA,uCuboB;uniform vec3 uCentroA,uCentroB;uniform float uMezcla,uHay,uMojado,uFlores;uniform vec4 uEstacion;
vec3 enCubo(samplerCube t,vec3 c,vec3 P,vec3 R,float lod){vec3 o=P-c;float d=length(o),r=max(13.,d*1.2+3.),b=dot(o,R);vec3 q=o+R*(-b+sqrt(max(0.,b*b-d*d+r*r)));return min(textureLod(t,q,lod).rgb,vec3(6.));}
vec3 entorno(vec3 P,vec3 R,float lod){if(uMezcla>=1.)return enCubo(uCuboB,uCentroB,P,R,lod);vec3 a=enCubo(uCuboA,uCentroA,P,R,lod);return uMezcla<=0.?a:mix(a,enCubo(uCuboB,uCentroB,P,R,lod),uMezcla);}
`;
export function reflejos(THREE,{renderer,escena,cielo,ocultar}){
 const E=ENTORNO,nuevo=()=>new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true});
 const T=[nuevo(),nuevo()],C=[new THREE.Vector3(),new THREE.Vector3()],camaras=new THREE.CubeCamera(.25,130,T[0]);camaras.coordinateSystem=renderer.coordinateSystem;camaras.updateCoordinateSystem();
 for(const c of camaras.children){c.layers.set(0);c.layers.enable(2)}
 /* a = el cubo que se está viendo; el otro es el que se dibuja */
 let a=0,cara=-1,fundido=1,n=0,sucio=true,ultimo=-1e9,lenta=false,repite=0;const vacio=new THREE.CubeTexture();
 const enlazar=()=>{E.uCuboA.value=T[a].texture;E.uCentroA.value=C[a];E.uCuboB.value=T[1-a].texture;E.uCentroB.value=C[1-a]};
 E.uCuboA.value=E.uCuboB.value=vacio;E.uCentroA.value=C[0];E.uCentroB.value=C[1];
 function dibujar(k){const t=T[1-a],tapados=ocultar().filter(o=>o&&o.visible),mm=t.texture.generateMipmaps,auto=renderer.autoClear;
  /* el cubo en el que se dibuja no puede estar a la vez en uso por los materiales */
  E.uCuboB.value=E.uCuboA.value;t.texture.generateMipmaps=k===5;for(const o of tapados)o.visible=false;cielo.cubo.value=1;renderer.autoClear=true;
  renderer.setRenderTarget(t,k);PASE.reflejo=true;try{renderer.render(escena,camaras.children[k])}finally{PASE.reflejo=false}renderer.setRenderTarget(null);
  cielo.cubo.value=0;for(const o of tapados)o.visible=true;t.texture.generateMipmaps=mm;renderer.autoClear=auto}
 const cam=y=>{C[1-a].copy(y);camaras.position.copy(y);camaras.updateMatrixWorld(true)};
 return{ensuciar(){sucio=true},ahorrar(v){lenta=v},get listo(){return E.uHay.value>0},
  apagar(){E.uHay.value=0;cara=-1;fundido=1;E.uMezcla.value=0;sucio=true},
  /* ojo = punto a la altura de la cabeza de quien pasea */
  cuadro(t,dt,ojo){n++;/* lo primero que se refleja al aparecer en una calle se coge antes de que sus casas estén montadas: se repite al poco */if(repite&&t>repite){repite=0;sucio=true}
   if(cara<0&&fundido<1){fundido=Math.min(1,fundido+dt*2.5);E.uMezcla.value=fundido;if(fundido===1){a=1-a;enlazar();E.uMezcla.value=0}return}
   if(cara<0){const lejos=C[a].distanceTo(ojo);if(!sucio&&(lejos<4||t-ultimo<(lenta?2500:350)))return;/* la primera vez, o tras un salto lejos, de una vez */
    const deGolpe=!E.uHay.value||lejos>60;sucio=false;ultimo=t;cam(ojo);if(deGolpe){repite=t+1500;for(let k=0;k<6;k++)dibujar(k);a=1-a;enlazar();E.uMezcla.value=0;E.uHay.value=1;return}cara=0}
   if(n%(lenta?4:2))return;dibujar(cara++);if(cara===6){cara=-1;fundido=0;enlazar()}}}}
