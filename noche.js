/* Luces de noche.
   Las farolas más próximas a quien pasea alumbran de verdad suelo, paredes, coches y personas: van en una lista que leen todos los materiales.
   Las demás se ven con un halo y un charco de luz pintado en el suelo, que apenas cuestan. De día nada de esto se calcula. */
const N=12,F=6;/* F: faros de verdad a la vez (el propio, los tres coches más cercanos y dos pilotos rojos) */
/* N farolas [x, y, z, fuerza] y al final [cuántas, noche 0/1, desde qué distancia se pinta el charco, -] */
export const LUCES=new Float32Array((N+1)*4);
/* cada faro: [x, y, z, fuerza] y [dirección, clase 0 blanco / 1 rojo]; al final [cuántos] */
export const FAROS=new Float32Array((F*2+1)*4);
export function lucesEnMateriales(THREE){const C=THREE.ShaderChunk;
 C.lights_pars_begin=`uniform vec4 uLuces[${N+1}];uniform vec4 uFaros[${F*2+1}];
`+C.lights_pars_begin;
 C.lights_fragment_end+=`
 if(uLuces[${N}].x>.5){mat3 giroV=mat3(viewMatrix);vec3 Pm=cameraPosition-vViewPosition*giroV,Nm=normal*giroV,suma=vec3(0.);
 for(int i=0;i<${N};i++){if(float(i)>=uLuces[${N}].x)break;vec3 L=uLuces[i].xyz-Pm;float d2=dot(L,L);if(d2>400.)continue;float d=sqrt(d2),f=abs(uLuces[i].w);L/=d;
  /* fuerza negativa = farola de báculo: alumbra solo hacia abajo */
  if(uLuces[i].w<0.)f*=smoothstep(.05,.55,L.y);float v=1.-d2/400.;suma+=vec3(1.,.66,.34)*f*v*v/(1.+d2*.09)*(.12+.88*max(dot(Nm,L),0.));}
 reflectedLight.indirectDiffuse+=suma*diffuseColor.rgb;}
 if(uFaros[${F*2}].x>.5){mat3 gV=mat3(viewMatrix);vec3 Pf=cameraPosition-vViewPosition*gV,Nf=normal*gV,su=vec3(0.);
 for(int i=0;i<${F};i++){if(float(i)>=uFaros[${F*2}].x)break;vec4 A=uFaros[i*2],D=uFaros[i*2+1];vec3 L=A.xyz-Pf;float d2=dot(L,L),al=A.w>3.?3600.:900.;if(D.w>.5)al=64.;if(d2>al)continue;float d=sqrt(d2);L/=d;float c=-dot(L,D.xyz),q=1.-d2/al;
  /* haz: abierto a lo ancho y cortado por arriba con las luces cortas; ilumina a personas, paredes, suelo y otros coches */
  if(D.w<.5){float k=smoothstep(.74,.97,c),cor=A.w>3.?1.:1.-.86*smoothstep(-.012,.045,-L.y);su+=vec3(1.,.95,.83)*A.w*k*cor*q*q/(1.+d2*.012)*(.16+.84*max(dot(Nf,L),0.));}
  else su+=vec3(1.,.07,.03)*A.w*smoothstep(-.25,.5,c)*q*q/(1.+d2*.7)*(.15+.85*max(dot(Nf,L),0.));}
 reflectedLight.indirectDiffuse+=su*diffuseColor.rgb;}
`;
 for(const s of Object.values(THREE.ShaderLib))if(s.uniforms&&s.uniforms.ambientLightColor){s.uniforms.uLuces={value:LUCES};s.uniforms.uFaros={value:FAROS}}}
export function luzDeNoche(THREE,{escena,heightAt}){
 /* cada luz: [x, y, z, clase] — clase 1 = farola de avenida, 0 = farol de pared */
 let mojada=false;const todas=[],rejilla=new Map(),C=40;let halos=null,charcos=null,sucio=false,activa=false,orden=[],quando=0;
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
 const gF=new THREE.BufferGeometry();gF.setAttribute('position',new THREE.BufferAttribute(new Float32Array(MAX*12),3));gF.setAttribute('color',new THREE.BufferAttribute(new Float32Array(MAX*12),3));const antes=new WeakMap();const focos=new THREE.Points(gF,new THREE.PointsMaterial({map:tHalo,size:1.15,sizeAttenuation:true,vertexColors:true,...suma}));
 for(const m of[haces,focos]){m.frustumCulled=false;m.layers.set(1);m.renderOrder=4;m.visible=false;escena.add(m)}const oH=new THREE.Object3D();
 return{get cuantas(){return todas.length},
  poner(lista,clase){for(const[x,y,z]of lista){const l=[x,y,z,clase],k=Math.floor(x/C)+','+Math.floor(z/C);todas.push(l);(rejilla.get(k)||rejilla.set(k,[]).get(k)).push(l)}sucio=true},
  /* con lluvia van encendidos los faros de los coches, no las farolas */noche(si,llueve){mojada=!!llueve;activa=si;LUCES[N*4+1]=si?1:0;for(const m of[halos,charcos])if(m)m.visible=si;if(!si){LUCES[N*4]=0;FAROS[F*8]=0;haces.visible=focos.visible=false}},
  /* yo: posición de quien pasea (null desde el aire); coches: [{x,y,z,ux,uz,largo,moto}] con los faros encendidos; propio: el que conduce */
  cuadro(t,yo,coches,propio){if(!activa&&!mojada){if(FAROS[F*8])FAROS[F*8]=0;return}if(activa&&sucio)montarTodo();
   if(!yo){LUCES[N*4]=0;FAROS[F*8]=0;uDesde.value=0;haces.visible=focos.visible=false;return}
   if(activa&&(t-quando>120||t<quando)){quando=t;orden=[];const i=Math.floor(yo.x/C),j=Math.floor(yo.z/C);for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(const l of rejilla.get((i+a)+','+(j+b))||[])orden.push([Math.hypot(l[0]-yo.x,l[2]-yo.z),l]);orden.sort((p,q)=>p[0]-q[0])}
   /* la última de la lista llega a cero, así ninguna se enciende de golpe */
   let n=0;if(!activa)orden=[];/* una luz suave que va con quien juega, desde el lado de la cámara: nadie se queda en silueta */else if(this.ojo){const o=this.ojo,k=Math.min(1,2.6/(Math.hypot(o.x-yo.x,o.z-yo.z)||1));LUCES.set([yo.x+(o.x-yo.x)*k,heightAt(yo.x,yo.z)+2.7,yo.z+(o.z-yo.z)*k,1.15],0);n=1}
   const cab=N-n,fin=orden.length>cab?Math.min(80,Math.hypot(orden[cab][1][0]-yo.x,orden[cab][1][2]-yo.z)):80;
   for(let k=0;k<orden.length&&n<N;k++){const l=orden[k][1],d=Math.hypot(l[0]-yo.x,l[2]-yo.z),f=Math.max(0,Math.min(1,(fin-d)/(fin*.25)));LUCES.set([l[0],l[1],l[2],(l[3]?-6.5:3.2)*f],n*4);n++}
   LUCES[N*4]=n;uDesde.value=fin;
   /* velocidad, freno e intermitentes de cada coche, por lo que se ha movido desde el cuadro anterior */
   for(const s of coches){if(!s.id)continue;let a=antes.get(s.id);if(!a)antes.set(s.id,a={x:s.x,z:s.z,t,v:4,yaw:0,g:0,fr:0});const dt=(t-a.t)/1000;if(dt>.03){const v=Math.min(20,Math.hypot(s.x-a.x,s.z-a.z)/dt),y=Math.atan2(s.ux,s.uz),d=Math.atan2(Math.sin(y-a.yaw),Math.cos(y-a.yaw))/dt;a.fr=v<a.v-.5*dt||v<.35?1:Math.max(0,a.fr-dt*3);a.v+=(v-a.v)*Math.min(1,dt*5);a.g+=((Math.abs(d)<4?d:0)-a.g)*Math.min(1,dt*4);a.x=s.x;a.z=s.z;a.yaw=y;a.t=t}s.freno=a.fr>.3;s.giro=Math.abs(a.g)>.22?Math.sign(a.g):0}
   const k0=activa?1:.42;let f=0,rojos=0;const pone=(x,y,z,w,dx,dy,dz,cl)=>{if(f<F){FAROS.set([x,y,z,w,dx,dy,dz,cl],f*8);f++}},cerca=coches.map(s=>[Math.hypot(s.x-yo.x,s.z-yo.z),s]).sort((a,b)=>a[0]-b[0]);
   const blanco=s=>{const l=s.largas?4:s.bici?.6:2.1,dy=s.largas?-.035:-.085;pone(s.x+s.ux*(s.largo-.1),s.y+(s.alto||.68),s.z+s.uz*(s.largo-.1),l*(s.bici?1:k0),s.ux,dy,s.uz,0);s.real=true},rojo=s=>{if(rojos<2){rojos++;pone(s.x-s.ux*(s.largo+.12),s.y+(s.alto||.68),s.z-s.uz*(s.largo+.12),(s.freno?2:.6)*k0,-s.ux,-.12,-s.uz,1)}};
   if(this.linterna){const l=this.linterna;pone(l.x,l.y,l.z,3.4*k0,l.dx,l.dy,l.dz,0)}if(propio&&!propio.apagadas){blanco(propio);rojo(propio)}for(const[d,s]of cerca)if(d<55&&f<F-2)blanco(s);for(const[d,s]of cerca)if(d<16)rojo(s);FAROS[F*8]=f;
   const blink=t%760<390,Co=gF.attributes.color.array;let c=0;const P=gF.attributes.position.array;for(const s of propio?propio.apagadas?coches:[propio,...coches]:coches){if(c>=MAX)break;const L=11,x=s.x+s.ux*(s.largo+L/2),z=s.z+s.uz*(s.largo+L/2),e=L/2,ya=heightAt(x+s.ux*e,z+s.uz*e),yb=heightAt(x-s.ux*e,z-s.uz*e);
    oH.position.set(x,Math.max((ya+yb)/2,heightAt(x,z))+.52,z);oH.rotation.set(-Math.atan2(ya-yb,L),Math.atan2(s.ux,s.uz)+Math.PI,0,'YXZ');oH.scale.set(s.moto?4:6.5,1,L*(s.real?.001:1));oH.updateMatrix();haces.setMatrixAt(c,oH.matrix);
    const w=s.moto?0:s.ancho||.62;for(const q of[-1,1])for(const at of[0,1]){const o=(c*4+(q>0?1:0)+at*2)*3,l=at?-(s.largo+.06):s.largo+.08,am=s.giro&&blink&&q===-s.giro,b=s.largas?1.25:1;P[o]=s.x+s.ux*l+s.uz*w*q;P[o+1]=s.y+(s.alto||.68);P[o+2]=s.z+s.uz*l-s.ux*w*q;/* delante blanco, detrás rojo (fuerte al frenar) y ámbar al girar */Co.set(am?[1,.5,.05]:at?s.freno?[1,.1,.05]:[.42,.035,.02]:[.92*b,.94*b,b],o)}c++}
   haces.count=c;haces.visible=focos.visible=c>0;haces.instanceMatrix.needsUpdate=true;gF.setDrawRange(0,c*4);gF.attributes.position.needsUpdate=gF.attributes.color.needsUpdate=true}}}
