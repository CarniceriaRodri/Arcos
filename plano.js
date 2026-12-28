/* Casas con plano propio: lee un plano (habitaciones, pasos, ventanas y muebles por piezas) y lo levanta.
   Aquí no hay ningún plano: el que exista va cifrado en cofre.js y solo lo abre su contraseña (cerradura.js). */
const PI=Math.PI;
/* hueco de la vivienda en el mundo, a partir de la puerta: x a lo largo de la fachada, z hacia dentro */
export function huecoPropio(pl,p){const nx=-p.nx,nz=-p.nz,ux=nz,uz=-nx,c=pl.Pu[0].c;return{x0:0,W:pl.W,D:pl.D,L:pl.W,a:[p.x-ux*c,p.z-uz*c],ux,uz,nx,nz}}
export function copia(plan){const p=JSON.parse(JSON.stringify(plan));return{W:p.W,D:p.D,H:p.H,Pu:p.Pu,V:p.V||[],Pa:p.Pa||[],alto:p.alto}}
/* habitaciones unidas por un paso sin puerta: se ven a la vez */
export function unidas(pl){const u=pl.H.map((_,i)=>new Set([i]));let s=true;while(s){s=false;for(const p of[...pl.Pu.filter(p=>p.vano&&p.i>=0),...(pl.Pa||[])])for(const[a,b]of[[p.i,p.j],[p.j,p.i]])for(const k of u[b])if(!u[a].has(k)){u[a].add(k);s=true}}return u}
export function vestirPlano({THREE,T,K,h,poner,plan,canales,r}){
 const est=Object.assign([...(plan.est&&plan.est.c||['#eee','#ddd'])],plan.est||{}),mm=new Map(),nn={};
 const M=(s,i)=>{if(mm.has(s))return mm.get(s);const[k,...a]=s.split(':');let m;
  if(s[0]==='#')m=T.mat(s,{roughness:.6});
  else if(k==='mad')m=T.madera(a[0]);else if(k==='tela')m=T.mat(a[0],{roughness:.97});else if(k==='brillo')m=T.mat(a[0],{roughness:.18});else if(k==='dos')m=T.mat(a[0],{roughness:.9,side:THREE.DoubleSide});
  else if(k==='velo'){m=T.mat(a[0],{roughness:1,transparent:true,opacity:+a[1]||.5,side:THREE.DoubleSide,depthWrite:false})}
  else if(k==='luz'){m=new THREE.MeshStandardMaterial({color:a[0],emissive:a[1]||'#ffcf8a',emissiveIntensity:0,side:THREE.DoubleSide,roughness:.9});h.lamparas.push([i,m]);return m}
  else if(k==='tex')m=T.conMapa(T.tex(a[0],...a.slice(3)),+a[1],+a[2],{roughness:.8});
  else if(k==='tele')m=(h.pantallaMat||(h.pantallaMat=canales(h))).mat;
  else m=T[k]();mm.set(s,m);return m};
 h.lamparas=h.lamparas||[];
 const arg=v=>v==='@est'?est:v==='@r'?r:v;
 const pieza=(G,f,i)=>{const[k,...a]=f;let o;const en=(o,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);G.add(o);return o};
  if(k==='c')T.pon(G,T.caja(a[0],a[1],a[2],a[10]??.006),M(a[3],i),...a.slice(4,10).map(v=>v||0));
  else if(k==='z')T.pon(G,T.cil(a[0],a[1],a[2],a[10]||18),M(a[3],i),...a.slice(4,10).map(v=>v||0));
  else if(k==='tubo')T.pon(G,new THREE.CylinderGeometry(a[0],a[1],a[2],28,1,true),M(a[3],i),...a.slice(4,10).map(v=>v||0));
  else if(k==='e'){o=T.pon(G,new THREE.SphereGeometry(a[0],22,16),M(a[1],i),a[2],a[3],a[4]);if(a[5])o.scale.set(a[5],a[6],a[7])}
  else if(k==='torno')T.pon(G,T.torno(a[0]),M(a[1],i),...a.slice(2,8).map(v=>v||0));
  else if(k==='aro')T.pon(G,new THREE.TorusGeometry(a[0],a[1],8,30),M(a[2],i),...a.slice(3,9).map(v=>v||0));
  else if(k==='pl')T.pon(G,new THREE.PlaneGeometry(a[0],a[1]),M(a[2],i),...a.slice(3,9).map(v=>v||0));
  else if(k==='m')en(T.modelo(a[0],a[1]),...a.slice(2));
  else if(k==='t'){o=T[a[0]](...a[1].map(arg));if(o.isObject3D){en(o,...a.slice(2));if(o.userData.pantalla&&o.userData.pantalla.emissive)h.lamparas.push([i,o.userData.pantalla])}}
  else if(k==='k'){o=(K.cacharros[a[0]]?K.cacharros[a[0]][0]():K[a[0]]());en(o,...a.slice(1))}
  else if(k==='lib')en(T.libros(a[0],r),...a.slice(1));
  else if(k==='cor')en(T.cortina(a[0],a[1],a[2]),...a.slice(3));
  else if(k==='velo'){o=T.cortina(a[0],a[1],'#ffffff');o.material=M('velo:'+a[2]+':'+(a[3]||.5),i);en(o,...a.slice(4))}
  else if(k==='fila'){const[n,dx,dy,dz,l]=a;for(let j=0;j<n;j++){const g=new THREE.Group();for(const q of l)pieza(g,q,i);g.position.set(dx*j,dy*j,dz*j);G.add(g)}}
  else if(k==='gr'){const g=new THREE.Group();for(const q of a[0])pieza(g,q,i);en(g,...a.slice(1))}};
 for(const it of plan.M){const Q=h.cuartos[it.i];let G=it.raiz?T[it.raiz[0]](...(it.raiz[1]||[]).map(arg)):new THREE.Group();for(const f of it.f||[])pieza(G,f,it.i);
  if(!it.raiz||it.junta)T.juntar(G);
  if(it.techo){G.position.set(it.x,it.y||0,it.z);G.rotation.y=it.g||0;Q.techo.add(G);continue}
  const o=poner(h,Q,G,{x:it.x,z:it.z,g:it.g||0,w:it.w,d:it.d,h:it.h||.8,lado:it.lado},{...(it.n?{n:it.n,ac:it.ac}:{}),...(it.y?{y:it.y}:{}),colgado:!!it.col,plano:!!it.plano,sinSombra:!!it.ss,...(it.o||{})});
  if(it.id)nn[it.id]=o;const q=it.o||{};if(q.mesa){o.sillas=[];if(q.comedor)h.mesaC=o}if(q.pc)o.sillas=[];if(it.de)nn[it.de].sillas.push(o);if(q.nevera)h.nevera=o;
  if(q.cama){const s=Math.sin(o.g),c=Math.cos(o.g),k=q.ladoUso||1;o.uso=[o.x+c*(q.ancho/2+.3)*k,o.z-s*(q.ancho/2+.3)*k,o.g-PI/2*k];(h.camas||(h.camas=[])).push(o)}}
 return h}
/* panorama de fuera: seis fotos del propio pueblo hechas una vez, al entrar */
export function cielo({THREE,renderer,escena,hu,ojo}){const rt=new THREE.WebGLCubeRenderTarget(832,{type:THREE.HalfFloatType,generateMipmaps:false}),c=new THREE.CubeCamera(.4,2600,rt);c.position.set(...ojo);c.layers.enable(1);const repite=()=>{const sm=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;escena.add(c);c.update(renderer,escena);escena.remove(c);renderer.shadowMap.autoUpdate=sm};repite();
 const u={foto:{value:rt.texture},luzD:{value:1},ux:{value:new THREE.Vector3(hu.ux,0,hu.uz)},nz:{value:new THREE.Vector3(hu.nx,0,hu.nz)}},sh='uniform samplerCube foto;uniform float luzD;uniform vec3 ux,nz;varying vec3 vD;void main(){vec3 d=normalize(vD),w=ux*d.x+nz*d.z+vec3(0.,d.y,0.);gl_FragColor=vec4(textureCube(foto,w).rgb*luzD,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
 const domo=new THREE.Mesh(new THREE.SphereGeometry(40,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:u,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:sh}));domo.renderOrder=-5;domo.frustumCulled=false;
 /* el mismo panorama visto a través de un cristal */
 const cristal=()=>new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec3 vD;void main(){vec4 p=modelMatrix*vec4(position,1.);vD=p.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:sh});
 return{domo,cristal,repite,luz:u.luzD,fuera(){rt.dispose();domo.geometry.dispose();domo.material.dispose()}}}
