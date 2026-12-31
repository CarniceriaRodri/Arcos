/* Árboles con tronco, ramas y ramitas con hojas. Tres distancias:
   cerca, el modelo entero (unos 900 triángulos); a media distancia, uno ligero (unos 200); lejos, una lámina de 2 triángulos
   que siempre mira a la cámara y cambia de dibujo según se vea de lado o desde arriba. Entre una y otra se funden punto a punto.
   Los troncos y ramas salen de EZ-Tree (MIT), preparados fuera del juego; las hojas son dibujos propios.
   La posición y la altura son las del LiDAR; la especie es una estimación por tamaño y sitio, no un dato comprobado. */
const N={olivo:0,naranjo:1,pino:2,acacia:3,encina:4,chopo:5,cipres:6,palmera:7,arbusto:8};
const NOMBRES=['Olivo','Naranjo','Pino','Acacia','Encina','Chopo','Ciprés','Palmera','Arbusto'];
/* color de la hoja por estación: primavera, verano, otoño, invierno (null: sin hojas) */
const HOJA=[[0x747d68,0x6b745c,0x6b7460,0x646d58],[0x486834,0x3f5e2c,0x415f36,0x3d5a30],[0x55704a,0x516a46,0x516a47,0x4a6240],[0x5c7a3c,0x4f6c34,0x97703a,null],[0x566a3e,0x4c5e3a,0x4e5d3c,0x465a38],[0x66833f,0x567236,0xa5823c,null],[0x466040,0x415a3b,0x415939,0x3b5235],[0x566e40,0x51673b,0x51663b,0x4c6236],[0x64764a,0x6b6b46,0x65683f,0x576a40]];
const CORTEZA=[0x7b7466,0x6d6353,0x84604a,0x6f6252,0x5b5247,0x9b9585,0x6e5c4c,0x7d6b57,0x6a5f4c],ANIO={primavera:0,verano:1,otono:2,invierno:3};
/* cuántos modelos caben cerca y a media distancia, y hasta dónde llegan, por nivel de calidad */
const NIVEL=[{n:[8,40],r:[13,46]},{n:[22,95],r:[24,82]},{n:[46,190],r:[38,130]}];
const azar=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
const RUIDO=`float puntea(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;
import {redondo} from './solidos.js';
export function arboles(THREE,{escena,heightAt,edificios}){
 const uni={uT:{value:0},uViento:{value:.5},uOjo:{value:new THREE.Vector3(0,1e5,0)},uR:{value:new THREE.Vector4(0,0,1,1)}},todos=[],rejilla=new Map(),C=40,grupo=new THREE.Group();grupo.name='arboles';escena.add(grupo);
 let cab=null,datos=null,texH=null,texL=null,estacion=3,nivel=1,modelos=null,laminas=[],listo=false;
 /* zonas con casas, para saber si un árbol es de calle o de campo */
 const urb=new Map(),censo=()=>{if(urb.size)return;for(const b of edificios()||[]){const p=b.points&&b.points[0];if(p){const k=Math.floor(p[0]/60)+','+Math.floor(p[1]/60);urb.set(k,(urb.get(k)||0)+1)}}};
 const casas=(x,z)=>{let n=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)n+=urb.get(Math.floor(x/60)+i+','+(Math.floor(z/60)+j))||0;return n};
 function especie(x,z,h){const a=azar(x,z),z1=azar(Math.floor(x/90),Math.floor(z/90)+7);if(h<2.4)return N.arbusto;
  if(casas(x,z)>14){if(h>8.5)return a<.34?N.pino:a<.52?N.cipres:a<.7?N.palmera:N.acacia;if(h>5.2)return a<.5?N.acacia:a<.62?N.palmera:a<.72?N.cipres:a<.86?N.encina:N.naranjo;return a<.6?N.naranjo:a<.82?N.olivo:N.acacia}
  /* en el campo, cada finca tiene lo suyo */
  if(h>10)return z1<.45?N.chopo:a<.6?N.pino:N.encina;if(h>6)return z1<.3?N.chopo:a<.45?N.encina:a<.75?N.pino:a<.85?N.cipres:N.olivo;return z1<.62?(a<.9?N.olivo:N.encina):z1<.85?(a<.6?N.encina:N.arbusto):(a<.5?N.acacia:N.olivo)}
 const comun=s=>{Object.assign(s.uniforms,uni)};
 const TINTE=`
#if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)
 vec3 tinteHoja=vColor.rgb;
#else
 vec3 tinteHoja=vec3(.1,.16,.06);
#endif
 float esHoja=smoothstep(.3,.62,dibujo.g);vec3 cort=uCorteza*(.55+.75*dibujo.r);vec3 hojita=tinteHoja*(.36+1.05*dibujo.r*dibujo.r);
 diffuseColor.rgb=mix(cort,hojita,esHoja);if(dibujo.b>.45)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.22,.02)*(.4+.8*dibujo.r),smoothstep(.45,.7,dibujo.b));`;
 function materialCerca(e,fase){const m=new THREE.MeshLambertMaterial({map:texH,alphaTest:.38,side:THREE.DoubleSide,color:0xffffff});m.userData.arbol=true;const uC={value:new THREE.Color(CORTEZA[e])},uS={value:0};m.userData.sin=uS;
  m.onBeforeCompile=s=>{comun(s);s.uniforms.uCorteza=uC;s.uniforms.uSin=uS;
   s.vertexShader='attribute float peso;uniform float uT,uViento,uSin;uniform vec3 uOjo;varying float vPeso,vLejos;varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vPeso=peso;vP=position;
#ifdef USE_INSTANCING
 vec3 pie=instanceMatrix[3].xyz;vLejos=distance(pie,uOjo);float fz=uT*1.15+pie.x*.21+pie.z*.17,alt=position.y*position.y;
 transformed.xz+=vec2(sin(fz)+.4*sin(fz*2.3+1.),cos(fz*.83)*.7)*alt*.017*uViento;
 if(peso>.01){float q=uT*4.2+position.x*31.+position.z*27.+pie.x;transformed+=vec3(sin(q),cos(q*1.3)*.6,sin(q*.8+2.))*.0055*uViento*peso;if(uSin>.5)transformed*=0.;}
#endif`);
   s.fragmentShader=RUIDO+'uniform vec3 uCorteza;uniform vec4 uR;varying float vPeso,vLejos;varying vec3 vP;\n'+s.fragmentShader.replace('#include <map_fragment>',`float grano=puntea(gl_FragCoord.xy);${fase?'if(grano>smoothstep(uR.x-uR.z,uR.x,vLejos)||grano<smoothstep(uR.y-uR.w,uR.y,vLejos))discard;':'if(grano<smoothstep(uR.x-uR.z,uR.x,vLejos))discard;'}
 vec4 dibujo=vec4(.55,0.,0.,1.);if(vPeso>.01){dibujo=texture2D(map,vMapUv);dibujo.r*=vPeso;}else{float v=sin(vP.y*90.+sin(vP.x*160.)*2.)*.5+.5,h=sin(atan(vP.z,vP.x)*9.+vP.y*22.)*.5+.5;dibujo.r=.38+.34*h*v+.2*h;}diffuseColor.a*=dibujo.a;`)
    .replace('#include <color_fragment>',TINTE).replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
    /* la luz atraviesa un poco las hojas */.replace('#include <aomap_fragment>','#include <aomap_fragment>\n reflectedLight.indirectDiffuse+=diffuseColor.rgb*esHoja*.09;')};
  m.customProgramCacheKey=()=>'arbol'+fase;return m}
 const FRENTE=`vec3 cen=instanceMatrix[3].xyz+vec3(0.,.5*length(instanceMatrix[1].xyz),0.);vec2 talla=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz))*celda.z;vec4 mvPosition=viewMatrix*vec4(cen,1.);mvPosition.xy+=position.xy*talla;`;
 function materialLejos(){const m=new THREE.MeshLambertMaterial({map:texL,alphaTest:.4,color:0xffffff});m.userData.arbol=true;const cab_=cab;
  m.onBeforeCompile=s=>{comun(s);s.uniforms.uCorteza={value:new THREE.Color(0x71685a)};
   s.vertexShader='attribute vec3 celda;uniform vec3 uOjo;varying float vLejos,vMez;varying vec2 vA,vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 cenM=instanceMatrix[3].xyz+vec3(0.,.5*length(instanceMatrix[1].xyz),0.);vec3 mira=cameraPosition-cenM;vLejos=distance(instanceMatrix[3].xyz,uOjo);')
    .replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalize(vec3(position.xy*1.5,.62)+(viewMatrix*vec4(0.,1.,0.,0.)).xyz*.55);')
    .replace('#include <project_vertex>',FRENTE+`gl_Position=projectionMatrix*mvPosition;
 float pic=degrees(asin(clamp(normalize(mira).y,-1.,1.))),p=pic<38.?clamp((pic-8.)/30.,0.,1.):1.+clamp((pic-38.)/34.,0.,1.),p0=min(floor(p),1.);vMez=smoothstep(.25,.75,p-p0);
 float k=celda.x+p0,cols=${cab_.col}.,fil=${cab_.filas}.;vec2 q=vec2(position.x+.5,position.y+.5);q=clamp(q,.01,.99);
 vA=vec2((mod(k,cols)+q.x)/cols,1.-(floor(k/cols)+1.-q.y)/fil);k+=1.;vB=vec2((mod(k,cols)+q.x)/cols,1.-(floor(k/cols)+1.-q.y)/fil);`);
   s.fragmentShader=RUIDO+'uniform vec3 uCorteza;uniform vec4 uR;varying float vLejos,vMez;varying vec2 vA,vB;\n'+s.fragmentShader.replace('#include <map_fragment>',`float grano=puntea(gl_FragCoord.xy);if(grano>smoothstep(uR.y-uR.w,uR.y,vLejos))discard;vec4 dibujo=mix(texture2D(map,vA),texture2D(map,vB),vMez);dibujo.r=min(1.,dibujo.r*1.12);diffuseColor.a*=dibujo.a;`)
    .replace('#include <color_fragment>',TINTE)};
  m.customProgramCacheKey=()=>'arbolejos';return m}
 /* sombra de los lejanos: la misma lámina, de cara al sol */
 function sombraLejos(){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:texL,alphaTest:.45});const c=cab;
  m.onBeforeCompile=s=>{comun(s);s.vertexShader='attribute vec3 celda;uniform vec3 uOjo;varying float vLejos;varying vec2 vA;\n'+s.vertexShader.replace('#include <project_vertex>',FRENTE+`gl_Position=projectionMatrix*mvPosition;vLejos=distance(instanceMatrix[3].xyz,uOjo);float k=celda.x+1.,cols=${c.col}.,fil=${c.filas}.;vec2 q=clamp(position.xy+.5,.01,.99);vA=vec2((mod(k,cols)+q.x)/cols,1.-(floor(k/cols)+1.-q.y)/fil);`);
   s.fragmentShader='uniform vec4 uR;varying float vLejos;varying vec2 vA;\n'+s.fragmentShader.replace('#include <map_fragment>','if(vLejos<uR.y-uR.w*.5)discard;diffuseColor*=texture2D(map,vA);')};m.customProgramCacheKey=()=>'arbolsombra';return m}
 const lee=(T,[o,n])=>new T(datos.buf,datos.o+o,n);
 function geometria(q){const[tp,tn,ti]=q.t,[hp,hn,hu,ha]=q.h,P1=lee(Int16Array,tp),N1=lee(Int8Array,tn),I1=lee(Uint16Array,ti),P2=lee(Int16Array,hp),N2=lee(Int8Array,hn),U2=lee(Uint16Array,hu),A2=lee(Uint8Array,ha),n1=P1.length/3,n2=P2.length/3;
  const P=new Float32Array((n1+n2)*3),Nn=new Int8Array((n1+n2)*4),U=new Uint16Array((n1+n2)*2),A=new Uint8Array((n1+n2)*4),I=new Uint16Array(I1.length+n2/4*6);
  for(let i=0;i<P1.length;i++)P[i]=P1[i]/32767*1.6;for(let i=0;i<P2.length;i++)P[n1*3+i]=P2[i]/32767*1.6;for(let i=0;i<n1;i++)for(let k=0;k<3;k++)Nn[i*4+k]=N1[i*3+k];for(let i=0;i<n2;i++){for(let k=0;k<3;k++)Nn[(n1+i)*4+k]=N2[i*3+k];A[(n1+i)*4]=A2[i]}
  U.set(U2,n1*2);I.set(I1);let k=I1.length;for(let i=0;i<n2;i+=4)for(const j of[0,1,2,0,2,3])I[k++]=n1+i+j;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,4,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2,true));g.setAttribute('peso',new THREE.BufferAttribute(A,4,true));g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.5,0),1.1);return g}
 const o=new THREE.Object3D(),c=new THREE.Color(),c2=new THREE.Color();
 const matriz=t=>{o.position.set(t.x,t.y,t.z);o.rotation.set(0,t.g,0);o.scale.set(t.w,t.h,t.w);o.updateMatrix();return o.matrix};
 const color=t=>{const q=HOJA[t.e][estacion]??0x4a4a30;c.set(q);if(t.tono){c2.set(t.tono).multiplyScalar(.75);c.lerp(c2,estacion===2&&(t.e===3||t.e===5)?0:.18)}return c.multiplyScalar(t.b)};
 const apuntados=[];
 function plantar(lista){censo();for(const[x,z,h,tono,r,cual]of lista){const e=cual?N[cual]:especie(x,z,h),v=azar(z,x)<.5?0:1,t={x,z,y:heightAt(x,z)-.06,h:Math.max(1.1,h),e,v,tono,g:azar(x+3,z)*6.283,b:.82+.36*azar(x,z+5),r:r||h*.35};todos.push(t);if(h>1.4)redondo(x,z,Math.min(.34,.07+.022*h),h)}if(cab)montar()}
 function montar(){
  for(const m of laminas){grupo.remove(m);m.dispose()}laminas=[];rejilla.clear();const mat=materialLejos(),som=sombraLejos(),plano=new THREE.PlaneGeometry(1,1),sect=new Map();
  todos.forEach(t=>{const V=cab.especies[t.e].v[t.v],anc=t.h*V.an;/* la copa medida manda, sin deformar demasiado */t.w=t.h*Math.min(1.3,Math.max(.72,t.r/anc));if(t.e===N.arbusto)t.w=t.h*1.05;
   const k=Math.floor(t.x/C)+','+Math.floor(t.z/C);(rejilla.get(k)||rejilla.set(k,[]).get(k)).push(t);const s=Math.floor(t.x/400)+','+Math.floor(t.z/400);(sect.get(s)||sect.set(s,[]).get(s)).push(t)});
  for(const l of sect.values()){const g=plano.clone();g.setAttribute('celda',new THREE.InstancedBufferAttribute(new Float32Array(l.length*3),3));const m=new THREE.InstancedMesh(g,mat,l.length);m.userData.l=l;m.customDepthMaterial=som;m.castShadow=true;l.forEach((t,i)=>m.setMatrixAt(i,matriz(t)));m.computeBoundingSphere();m.boundingSphere.radius+=6;grupo.add(m);laminas.push(m)}
  if(!modelos){modelos=[];cab.especies.forEach((E,e)=>{const mt=[materialCerca(e,0),materialCerca(e,1)];E.v.forEach((V,v)=>V.niv.forEach((q,f)=>{const m=new THREE.InstancedMesh(geometria(q),mt[f],NIVEL[2].n[f]);m.count=0;m.visible=false;m.frustumCulled=false;m.castShadow=f===0||undefined;m.castShadow=true;m.setColorAt(0,c.set(0xffffff));m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);grupo.add(m);modelos[e*4+v*2+f]=m}))})}
  listo=true;pintar();antes.set(1e9,0,0)}
 function pintar(){if(!listo)return;cab.especies.forEach((E,e)=>{for(const f of[0,1])modelos[e*4+f].material.userData.sin.value=HOJA[e][estacion]===null?1:0});for(const m of laminas){const a=m.geometry.attributes.celda;m.userData.l.forEach((t,i)=>{const V=cab.especies[t.e].v[t.v],sin=HOJA[t.e][estacion]===null;a.setXYZ(i,sin?V.b:V.c,0,V.lado);m.setColorAt(i,color(t))});a.needsUpdate=true;m.instanceColor.needsUpdate=true}antes.set(1e9,0,0)}
 const antes=new THREE.Vector3(1e9,0,0),r={n:0,m:0};let espera=0;
 function elegir(p){const L=NIVEL[nivel],R=L.r[1],cerca=[];const alto=p.y;for(let i=Math.floor((p.x-R)/C);i<=Math.floor((p.x+R)/C);i++)for(let j=Math.floor((p.z-R)/C);j<=Math.floor((p.z+R)/C);j++)for(const t of rejilla.get(i+','+j)||[]){const d=Math.hypot(t.x-p.x,t.y-alto,t.z-p.z);if(d<R)cerca.push([d,t])}
  cerca.sort((a,b)=>a[0]-b[0]);
  r.n=cerca.length>L.n[0]?Math.min(L.r[0],cerca[L.n[0]][0]):L.r[0];const tope=L.n[1]+L.n[0]*.5|0;r.m=cerca.length>tope?Math.min(R,cerca[tope][0]):R;r.n=Math.min(r.n,r.m*.7);const f0=Math.max(1,r.n*.22),f1=Math.max(2,r.m*.16);
  uni.uR.value.set(r.n,r.m,f0,f1);uni.uOjo.value.copy(p);for(const m of modelos)m.count=0;
  for(const[d,t]of cerca){if(d>r.m+1)break;for(const f of[0,1]){if(f===0?d>r.n+1:d<r.n-f0-1.5)continue;const m=modelos[t.e*4+t.v*2+f];if(m.count>=m.instanceMatrix.count)continue;m.setMatrixAt(m.count,matriz(t));m.setColorAt(m.count,color(t));m.count++}}
  for(const m of modelos){m.visible=m.count>0;if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}}
 /* se cargan aparte, cuando el pueblo ya se ve */
 const cargar=()=>Promise.all([fetch('./arboles/arboles.bin').then(q=>q.arrayBuffer()),...['hojas','lejos'].map(n=>new THREE.TextureLoader().loadAsync(`./arboles/${n}.webp`))]).then(([b,h,l])=>{const n=new DataView(b).getUint32(0,true);cab=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));datos={buf:b,o:4+n};texH=h;texL=l;for(const t of[h,l]){t.colorSpace=THREE.NoColorSpace;t.anisotropy=4}if(todos.length)montar()}).catch(e=>console.warn('Árboles',e));
 /* una fila con todas las especies, para pruebas y fotos */
 const muestra=(x,z)=>{for(let e=0;e<9;e++)for(let v=0;v<2;v++){const h=[4.5,4.2,10,7.5,7,13,10,9,2.2][e],X=x+e*6,Z=z-v*9;todos.push({x:X,z:Z,y:heightAt(X,Z)-.06,h,e,v,tono:0,g:e+v,b:1,r:h*.4})}montar()};
 return{plantar,/* árboles dibujados en otro sitio, pero que también se trepan */anota(l){for(const[x,z,h,,r]of l)apuntados.push({x,z,y:heightAt(x,z),h,r,e:N.naranjo})},cargar,muestra,/* los que quedan cerca de una mirada */enMira(o,d,max){const l=Math.hypot(d.x,d.z)||1,ux=d.x/l,uz=d.z/l;return todos.concat(apuntados).filter(t=>{const x=t.x-o.x,z=t.z-o.z,a=x*ux+z*uz;return a>0&&a<max&&Math.abs(x*uz-z*ux)<t.h*.6+1}).map(t=>({x:t.x,z:t.z,y:t.y,h:t.h,nombre:NOMBRES[t.e]}))},get total(){return todos.length},get datos(){return r},
  estacion(k){const n=ANIO[k]??3;if(n!==estacion||!listo){estacion=n;pintar()}},calidad(n){nivel=n;antes.set(1e9,0,0)},viento(v){uni.uViento.value=v},
  cuadro(dt,cam){if(!listo)return;uni.uT.value=(uni.uT.value+dt)%6000;espera-=dt;if(espera<=0&&antes.distanceToSquared(cam.position)>1.5){espera=.12;antes.copy(cam.position);elegir(cam.position)}}}}
