/* El pijama se pone encima: nunca se quita nada antes, así que no hay un solo momento sin ropa.
   La gente de casa lo lleva pintado sobre lo que ya viste (cuello, puños y tobillos salen de los huesos); el personaje propio estrena conjunto de su armario. */
const ESTILOS=[['#7fa6d6','#eef4fb',0],['#d98aa8','#fff3f6',1],['#4f6f9f','#dfe8f5',2],['#8f7fc4','#f3effb',1],['#6aa68c','#eef8f2',0],['#c96a5a','#fff1e6',2]];
const memo=new WeakMap();
/* 1: pijama · 2: zapatillas de casa · 0: cabeza, manos y pelo */
function zonas(THREE,f){const g=f.malla.geometry;if(g.attributes.pij)return;const H=f.huesos,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,p=g.attributes.position,n=p.count,a=new Float32Array(n),k=(...l)=>new Set(l.map(q=>H.indexOf(f.hueso(q))).filter(i=>i>=0)),piel=k('Head','L_Hand','R_Hand'),pie=k('L_Foot','R_Foot','L_Toe0','R_Toe0'),cab=k('Head');
 const con=(b,s)=>{for(let q=b;q&&q.isBone;q=q.parent)if(s.has(H.indexOf(q)))return true;return false},cuello=f.hueso('Neck'),piel2=H.map(b=>b===cuello||con(b,piel)),pie2=H.map(b=>con(b,pie)),cab2=H.map(b=>con(b,cab));
 for(let i=0;i<n;i++){let m=0,z=0,c=0,s=0;for(let j=0;j<4;j++){const w=sw.getComponent(i,j),h=si.getComponent(i,j);s+=w;if(piel2[h])m+=w;if(pie2[h])z+=w;if(cab2[h])c+=w}s=s||1;a[i]=c/s>.12||m/s>.5?0:z/s>.5?2:1}
 g.setAttribute('pij',new THREE.BufferAttribute(a,1))}
function pintado(THREE,f,n){const m0=f.malla.material;zonas(THREE,f);const m=m0.clone();m.emissiveMap=m0.emissiveMap;const u={uPij:{value:0},uA:{value:new THREE.Color(ESTILOS[n][0])},uB:{value:new THREE.Color(ESTILOS[n][1])},uT:{value:ESTILOS[n][2]},uAl:{value:f.alto||1.72},uOjo:{value:new THREE.Vector3()},uPiel:{value:new THREE.Vector2()},uCie:{value:0}};
 {/* los párpados: dónde están los ojos y un trozo de mejilla del que tomar el color */const nino=f.alto<1.55,[x,y]=nino?(f.mujer?[.0234,1.3262]:[.0248,1.332]):f.mujer?[.0308,1.6125]:[.0323,1.6862];u.uOjo.value.set(x,y,nino?.9:1);const g=f.malla.geometry,p=g.attributes.position,t=g.attributes.uv;let m=9,j=0;for(let i=0;i<p.count;i++){const d=Math.hypot(p.getX(i)-x,p.getY(i)-(y-.03))+(p.getZ(i)<0?1:0);if(d<m&&g.attributes.pij.array[i]===0){m=d;j=i}}u.uPiel.value.set(t.getX(j),t.getY(j))}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float pij;varying float vPij;varying vec3 vRe;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPij=pij;vRe=position;if(pij>.5)transformed+=normal*.007;');
  s.fragmentShader=s.fragmentShader.replace('#include <map_pars_fragment>',`#include <map_pars_fragment>
uniform float uPij,uT,uAl;uniform vec3 uA,uB,uOjo;uniform vec2 uPiel;uniform float uCie;varying float vPij;varying vec3 vRe;
vec3 pijama(vec3 b){
 if(uCie>.01&&vPij<.5&&vRe.z>0.){vec2 o=vec2(abs(vRe.x)-uOjo.x,vRe.y-uOjo.y)/uOjo.z;float l=length(o/vec2(.0185,.0118)),bajo=-.0052+o.x*o.x*16.;if(l<1.&&o.y>mix(.011,bajo-.0008,uCie)){vec3 pl=textureLod(map,uPiel,2.).rgb*(.9+.1*smoothstep(.0,.012,o.y));float r=abs(o.y-mix(.011,bajo,uCie));pl=mix(pl*.22,pl,smoothstep(.0006,.0017,r));return b.r<0.?pl:mix(pl,b,smoothstep(.8,1.,l));}}float ent=step(.5,vPij)*step((1.-uPij)*uAl,vRe.y+.001);if(ent<.5)return b;if(vPij>1.5)return uA*.62;vec2 p=vec2(abs(vRe.x)>.19&&vRe.y>.8*uAl*.58?vRe.y*.6+vRe.z:vRe.x+vRe.z*.35,vRe.y);float d;
 if(uT<.5)d=smoothstep(.40,.5,abs(fract(p.x*22.)-.5)*1.)*.9;else if(uT<1.5){vec2 q=p*17.;q.x+=step(1.,mod(q.y,2.))*.5;d=1.-smoothstep(.16,.24,length(fract(q)-.5));}else d=.45*(step(.5,fract(p.x*9.))+step(.5,fract(p.y*9.)));
 vec3 c=mix(uB,uA,uT<1.5&&uT>.5?1.-d:d);/* tapeta y botones por delante */if(abs(vRe.x)<.016&&vRe.z>0.&&vRe.y>.56*uAl){c=uB;vec2 b2=vec2(vRe.x,mod(vRe.y,.085)-.042);if(dot(b2,b2)<.00005)c=uA*.45;}return c;}`)
  .replace('#include <map_fragment>','#include <map_fragment>\nvec3 antes=diffuseColor.rgb;diffuseColor.rgb=pijama(diffuseColor.rgb);if(diffuseColor.rgb!=antes)diffuseColor.a=1.;')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec3 e=pijama(vec3(-1.));if(e.r>=0.)totalEmissiveRadiance=e*emissive;}')};
 m.customProgramCacheKey=()=>'pijama';return{m,m0,u}}
/* pone o quita el pijama; k va de 0 a 1 mientras baja desde el cuello */
export function pijama(THREE,f,n=0){if(memo.has(f))return memo.get(f);let P;n=n%ESTILOS.length;
 if(f.propio){const C=f.propio;let dia=null;const viste=(r)=>{C.P={...C.P,ropa:r};C.forma();C.piezas('ropa');C.piel();for(const e of C.extras)if(e.grupo==='ropa'&&e.mat.color)e.mat.color.setScalar(1.22)},q=(t,c,m={})=>({t,c,...m}),[a,b,t]=ESTILOS[n],tela={e:['rayasV','lunares','cuadros'][t],c2:t===1?b:a},base=t===1?a:b;
  P={ojos(k){C.dormido=k},pon(k){const si=k>.5;if(si===!!dia)return;if(si){dia=C.P.ropa||{};viste({arriba:q('camisa',base,tela),abajo:q('chandal',base,tela),calzado:q('mocasin',a)})}else{const r=dia;dia=null;viste(r)}}}}
 else{const X=pintado(THREE,f,n);P={ojos(k){X.u.uCie.value=k},pon(k){if(k>0){if(f.malla.material!==X.m){X.m0=f.malla.material;X.m.emissive.copy(X.m0.emissive);X.m.emissiveMap=X.m0.emissiveMap;f.malla.material=X.m}X.u.uPij.value=k}else if(X.u.uCie.value=0,f.malla.material===X.m)f.malla.material=X.m0}}}
 memo.set(f,P);return P}
