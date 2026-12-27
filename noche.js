/* Luces de noche.
   Las farolas más próximas a quien pasea alumbran de verdad suelo, paredes, coches y personas: van en una lista que leen todos los materiales.
   Las demás se ven con un halo y un charco de luz pintado en el suelo, que apenas cuestan. De día nada de esto se calcula. */
const N=12;
/* N farolas [x, y, z, fuerza] y al final [cuántas, noche 0/1, desde qué distancia se pinta el charco, -] */
export const LUCES=new Float32Array((N+1)*4);
export function lucesEnMateriales(THREE){const C=THREE.ShaderChunk;
 C.lights_pars_begin=`uniform vec4 uLuces[${N+1}];
`+C.lights_pars_begin;
 C.lights_fragment_end+=`
 if(uLuces[${N}].x>.5){mat3 giroV=mat3(viewMatrix);vec3 Pm=cameraPosition-vViewPosition*giroV,Nm=normal*giroV,suma=vec3(0.);
 for(int i=0;i<${N};i++){if(float(i)>=uLuces[${N}].x)break;vec3 L=uLuces[i].xyz-Pm;float d2=dot(L,L);if(d2>400.)continue;float d=sqrt(d2),f=abs(uLuces[i].w);L/=d;
  /* fuerza negativa = farola de báculo: alumbra solo hacia abajo */
  if(uLuces[i].w<0.)f*=smoothstep(.05,.55,L.y);float v=1.-d2/400.;suma+=vec3(1.,.66,.34)*f*v*v/(1.+d2*.09)*(.12+.88*max(dot(Nm,L),0.));}
 reflectedLight.indirectDiffuse+=suma*diffuseColor.rgb;}
`;
 for(const s of Object.values(THREE.ShaderLib))if(s.uniforms&&s.uniforms.ambientLightColor)s.uniforms.uLuces={value:LUCES}}
export function luzDeNoche(THREE,{escena,heightAt}){
 /* cada luz: [x, y, z, clase] — clase 1 = farola de avenida, 0 = farol de pared */
 const todas=[],rejilla=new Map(),C=40;let halos=null,charcos=null,sucio=false,activa=false,orden=[],quando=0;
 const punto=(tam,pasos)=>{const c=document.createElement('canvas');c.width=c.height=tam;const g=c.getContext('2d'),d=g.createRadialGradient(tam/2,tam/2,0,tam/2,tam/2,tam/2);for(const[p,k]of pasos)d.addColorStop(p,k);g.fillStyle='#000';g.fillRect(0,0,tam,tam);g.fillStyle=d;g.fillRect(0,0,tam,tam);return new THREE.CanvasTexture(c)};
 const suma={transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false};
 const tHalo=punto(64,[[0,'#fff3d6'],[.06,'#ffd08a'],[.13,'#6b4720'],[.26,'#2b1c0d'],[.45,'#100a05'],[.7,'#050302'],[1,'#000']]),tCharco=punto(64,[[0,'#6b4a26'],[.35,'#45301a'],[.7,'#170f07'],[1,'#000']]);
 const mHalo=new THREE.PointsMaterial({map:tHalo,size:3.4,sizeAttenuation:true,...suma}),mCharco=new THREE.MeshBasicMaterial({map:tCharco,...suma,polygonOffset:true,polygonOffsetFactor:-14,polygonOffsetUnits:-60}),uDesde={value:0};
 mCharco.onBeforeCompile=s=>{s.uniforms.uDesde=uDesde;s.vertexShader='varying vec3 vLejos;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vLejos=mvPosition.xyz;');
  s.fragmentShader='varying vec3 vLejos;uniform float uDesde;\n'+s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\n gl_FragColor.rgb*=uDesde>0.?smoothstep(uDesde*.8,uDesde,length(vLejos)):1.;')};
 function montarTodo(){sucio=false;for(const o of[halos,charcos])if(o){escena.remove(o);o.geometry.dispose()}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(todas.flatMap(l=>[l[0],l[1],l[2]]),3));halos=new THREE.Points(g,mHalo);
  const suelo=todas.filter(l=>l[3]===1),o=new THREE.Object3D();charcos=new THREE.InstancedMesh(new THREE.PlaneGeometry(17,17).rotateX(-Math.PI/2),mCharco,Math.max(1,suelo.length));charcos.count=suelo.length;
  suelo.forEach(([x,,z],i)=>{const e=3;o.position.set(x,heightAt(x,z)+.5,z);o.rotation.set(-Math.atan2(heightAt(x,z+e)-heightAt(x,z-e),e*2),0,Math.atan2(heightAt(x+e,z)-heightAt(x-e,z),e*2),'XZY');o.updateMatrix();charcos.setMatrixAt(i,o.matrix)});
  for(const m of[halos,charcos]){m.frustumCulled=false;m.layers.set(1);m.renderOrder=4;m.visible=activa;escena.add(m)}}
 /* faros: un halo en cada foco y el haz pintado en el suelo por delante */
 const haz=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d'),d=x.createImageData(64,128);for(let j=0;j<128;j++)for(let i=0;i<64;i++){const u=(i-31.5)/32,t=1-j/127,an=.22+t*.72,k=Math.max(0,1-(u/an)**2)**1.5*Math.min(1,t*9)*(1-t)**1.25;d.data.set([210*k,190*k,145*k,255],(j*64+i)*4)}x.putImageData(d,0,0);return new THREE.CanvasTexture(c)})();
 const MAX=40,haces=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:haz,color:0x5c5c5c,...suma,polygonOffset:true,polygonOffsetFactor:-14,polygonOffsetUnits:-3000,side:THREE.DoubleSide}),MAX);
 const gF=new THREE.BufferGeometry();gF.setAttribute('position',new THREE.BufferAttribute(new Float32Array(MAX*6),3));const focos=new THREE.Points(gF,new THREE.PointsMaterial({map:tHalo,size:1.15,sizeAttenuation:true,color:0xeaf0ff,...suma}));
 for(const m of[haces,focos]){m.frustumCulled=false;m.layers.set(1);m.renderOrder=4;m.visible=false;escena.add(m)}const oH=new THREE.Object3D();
 return{get cuantas(){return todas.length},
  poner(lista,clase){for(const[x,y,z]of lista){const l=[x,y,z,clase],k=Math.floor(x/C)+','+Math.floor(z/C);todas.push(l);(rejilla.get(k)||rejilla.set(k,[]).get(k)).push(l)}sucio=true},
  noche(si){activa=si;LUCES[N*4+1]=si?1:0;for(const m of[halos,charcos])if(m)m.visible=si;if(!si){LUCES[N*4]=0;haces.visible=focos.visible=false}},
  /* yo: posición de quien pasea (null desde el aire); coches: [{x,y,z,ux,uz,largo,moto}] con los faros encendidos; propio: el que conduce */
  cuadro(t,yo,coches,propio){if(!activa)return;if(sucio)montarTodo();
   if(!yo){LUCES[N*4]=0;uDesde.value=0;haces.visible=focos.visible=false;return}
   if(t-quando>120||t<quando){quando=t;orden=[];const i=Math.floor(yo.x/C),j=Math.floor(yo.z/C);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(const l of rejilla.get((i+a)+','+(j+b))||[])orden.push([Math.hypot(l[0]-yo.x,l[2]-yo.z),l]);orden.sort((p,q)=>p[0]-q[0])}
   /* la última de la lista llega a cero, así ninguna se enciende de golpe */
   let n=0;if(propio){const s=propio;LUCES.set([s.x+s.ux*(s.largo+4.5),s.y+1.1,s.z+s.uz*(s.largo+4.5),1.5],0);n=1}
   const cab=N-n,fin=orden.length>cab?Math.min(80,Math.hypot(orden[cab][1][0]-yo.x,orden[cab][1][2]-yo.z)):80;
   for(let k=0;k<orden.length&&n<N;k++){const l=orden[k][1],d=Math.hypot(l[0]-yo.x,l[2]-yo.z),f=Math.max(0,Math.min(1,(fin-d)/(fin*.25)));LUCES.set([l[0],l[1],l[2],(l[3]?-6.5:3.2)*f],n*4);n++}
   LUCES[N*4]=n;uDesde.value=fin;
   let c=0;const P=gF.attributes.position.array;for(const s of propio?[propio,...coches]:coches){if(c>=MAX)break;const L=11,x=s.x+s.ux*(s.largo+L/2),z=s.z+s.uz*(s.largo+L/2),e=L/2,ya=heightAt(x+s.ux*e,z+s.uz*e),yb=heightAt(x-s.ux*e,z-s.uz*e);
    oH.position.set(x,Math.max((ya+yb)/2,heightAt(x,z))+.52,z);oH.rotation.set(-Math.atan2(ya-yb,L),Math.atan2(s.ux,s.uz)+Math.PI,0,'YXZ');oH.scale.set(s.moto?4:6.5,1,L);oH.updateMatrix();haces.setMatrixAt(c,oH.matrix);
    const w=s.moto?0:s.ancho||.62;for(const q of[-1,1]){const o=(c*2+(q>0?1:0))*3;P[o]=s.x+s.ux*(s.largo+.08)+s.uz*w*q;P[o+1]=s.y+(s.alto||.68);P[o+2]=s.z+s.uz*(s.largo+.08)-s.ux*w*q}c++}
   haces.count=c;haces.visible=focos.visible=c>0;haces.instanceMatrix.needsUpdate=true;gF.setDrawRange(0,c*2);gF.attributes.position.needsUpdate=true}}}
