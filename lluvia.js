/* Lluvia: hilos de agua alrededor de la cámara, relámpagos que iluminan la calle y truenos que llegan después.
   Los truenos no tienen horario: pueden caer seguidos o tardar minutos, pero siempre con más de diez segundos entre uno y otro. */
export function lluvia(THREE,{escena,luz,audio,destello}){const N=2600,p=new Float32Array(N*6),e=new Float32Array(N*2);for(let i=0;i<N;i++){const x=Math.random(),y=Math.random(),z=Math.random();p.set([x,y,z,x,y,z],i*6);e[i*2+1]=.55+Math.random()*.45}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('cola',new THREE.BufferAttribute(e,1));
 const u={t:{value:0},ojo:{value:new THREE.Vector3()},hueco:{value:0},luzD:{value:1}},m=new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,fog:false,toneMapped:false,
  vertexShader:'attribute float cola;uniform float t,hueco;uniform vec3 ojo;varying float a;void main(){vec3 S=vec3(20.,13.,20.),q=position*S;q.y-=t*(13.+5.*fract(position.x*37.));q.x+=t*1.3;q=mod(q-ojo,S)-S*vec3(.5,.42,.5);vec3 w=ojo+q;w.y+=cola*.75;w.x-=cola*.075;float d=length(q.xz);a=(cola>0.?0.:1.)*smoothstep(10.,4.5,d)*smoothstep(hueco,hueco+.5,d);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:'varying float a;uniform float luzD;void main(){if(a<.01)discard;gl_FragColor=vec4(vec3(.86,.91,.96)*luzD,a*.62);}'}));m.frustumCulled=false;m.renderOrder=6;m.layers.set(1);m.visible=false;escena.add(m);
 let espera=14,f=0,luces=[];
 return{/* sitio: 0 = desde el aire, 1 = en la calle, 2 = dentro del coche, 3 = en casa */
  cuadro(dt,camara,sitio,nivel){const si=luz.llueve>0;m.visible=si&&sitio!==3;if(!si){if(f){f=0;destello(0)}return}
   if(m.visible){u.t.value=(u.t.value+dt)%2000;u.ojo.value.copy(camara.position);u.hueco.value=sitio===2?2.1:.25;g.setDrawRange(0,((nivel?N:N*.45)*(.35+.65*luz.llueve)|0)*2)}
   if(luz.tormenta)espera-=dt;if(espera<0){/* reparto muy desigual: casi siempre medio minuto, a veces mucho más */espera=11+Math.min(150,-Math.log(1-Math.random())*30);const lejos=Math.random();audio.trueno(lejos);if(lejos<.8){const k=1-lejos*.75;luces=[[0,k],[.09,k*.25],[.16,k*.9]];if(Math.random()<.5)luces.push([.42,k*.55])}}
   const antes=f;f=Math.max(0,f-dt*5.5);for(const l of luces)if((l[0]-=dt)<=0){f=Math.max(f,l[1]);l[1]=0}luces=luces.filter(l=>l[1]);if(f||antes)destello(f);u.luzD.value=1+f*1.5}}}
