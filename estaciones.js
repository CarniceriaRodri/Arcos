/* Estaciones del año: el campo cambia de color en el propio sombreador del terreno (uEstacion), los árboles de hoja caduca se tiñen
   y, al pasear, en primavera vuelan pétalos y en otoño hojas. En Arcos lo verde es el invierno y lo seco, el verano.
   Cambiar de estación no carga nada nuevo. */
import {ENTORNO} from './reflejos.js';
/* tinte del campo, cuánto se aplica, flores; copas de los perennes y de los caducos (proporción en «cad») */
export const ESTACIONES={
 primavera:{b:'🌸 Primavera',campo:[.60,.86,.34],k:.72,flores:1,perenne:[0x3a5429,0x466331,0x33492a,0x4f6a35],caduco:[0x5d7f37,0x6b8a3c,0xd9b3c0,0xe6d3d4],cad:.42,vuela:[0xf6dbe2,0xffffff],n:70},
 verano:{b:'☀️ Verano',campo:[1.2,.88,.38],k:.75,flores:0,perenne:[0x37482a,0x2f3f24,0x45502f,0x4a5230],caduco:[0x4d5f30,0x58662f],cad:.3,n:0},
 otono:{b:'🍂 Otoño',campo:[.95,.64,.29],k:.58,flores:0,perenne:[0x34492c,0x2a3d24,0x3d5232,0x45532f],caduco:[0xb0661f,0xc48a2a,0x8e4a1f,0xa9782c],cad:.5,vuela:[0xc07a26,0x9c4f1e],n:90},
 invierno:{b:'❄️ Invierno',campo:[.50,.66,.32],k:.62,flores:0,perenne:[0x2c3f27,0x263620,0x354630,0x3c4a30],caduco:[0x6d6152,0x5d5448],cad:.36,n:0}};
/* la del calendario, para empezar */
export const deHoy=(d=new Date())=>{const k=(d.getMonth()+1)*100+d.getDate();return k<320||k>=1221?'invierno':k<621?'primavera':k<922?'verano':'otono'};
export function estaciones(THREE,{escena,copas}){let cual=null;const c=new THREE.Color(),N=90,p=new Float32Array(N*4*3),q=new Float32Array(N*4*2),ix=[];
 for(let i=0;i<N;i++){const x=Math.random(),y=Math.random(),z=Math.random();for(let k=0;k<4;k++){p.set([x,y,z],(i*4+k)*3);q.set([k&1?1:-1,k&2?1:-1],(i*4+k)*2)}ix.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('punta',new THREE.BufferAttribute(q,2));g.setIndex(ix);
 const u={t:{value:0},ojo:{value:new THREE.Vector3()},ca:{value:new THREE.Color()},cb:{value:new THREE.Color()},luzD:{value:1}};
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,transparent:true,depthWrite:false,fog:false,toneMapped:false,
  vertexShader:`attribute vec2 punta;uniform float t;uniform vec3 ojo;varying vec2 q;varying float s,a,l;void main(){s=fract(position.x*91.7);vec3 S=vec3(18.,7.,18.),w=position*S;float f=t*(.45+.4*s);w.y-=f;w.x+=t*.55+sin(f*2.1+s*40.)*.35;w.z+=cos(f*1.7+s*70.)*.35;w=mod(w-ojo,S)-S*vec3(.5,.4,.5);float d=length(w);a=smoothstep(9.,6.,d)*smoothstep(.7,1.6,d);
   float r=t*(1.3+s*2.)+s*40.,i=t*1.1+s*90.;vec3 e1=vec3(cos(r),sin(r)*cos(i),sin(r)*sin(i)),e2=vec3(-sin(r)*cos(i),cos(r),sin(i)*.8);q=punta;l=.72+.28*abs(e1.x);gl_Position=projectionMatrix*viewMatrix*vec4(ojo+w+(e1*punta.x*.6+e2*punta.y)*(.035+.02*s),1.);}`,
  fragmentShader:`varying vec2 q;varying float s,a,l;uniform vec3 ca,cb;uniform float luzD;void main(){if(abs(q.x)>1.-q.y*q.y||a<.02)discard;vec3 c=mix(ca,cb,fract(s*7.))*(1.-.25*step(abs(q.x),.09));gl_FragColor=vec4(c*l*luzD,a);}`}));
 m.frustumCulled=false;m.renderOrder=5;m.layers.set(1);m.visible=false;escena.add(m);
 function poner(k,guardar){const E=ESTACIONES[k];if(!E)return;cual=k;ENTORNO.uEstacion.value.set(E.campo[0],E.campo[1],E.campo[2],E.k);ENTORNO.uFlores.value=E.flores;
  for(const o of copas()){const n=o.userData.arboles;n.forEach((fijo,i)=>{/* los de tono propio (setos, jardineras) solo cambian un poco */const h=Math.abs(Math.sin(i*127.1+n.length*3.7)*43758.5)%1,h2=(h*97)%1,L=h<E.cad?E.caduco:E.perenne;c.set(L[h2*L.length|0]);if(fijo){const f=new THREE.Color(fijo).multiplyScalar(.6);c.lerp(f,h<E.cad?.35:.75)}o.setColorAt(i,c)});o.instanceColor.needsUpdate=true}
  if(E.vuela){u.ca.value.set(E.vuela[0]).convertLinearToSRGB();u.cb.value.set(E.vuela[1]).convertLinearToSRGB();g.setDrawRange(0,E.n*6)}if(guardar)try{localStorage.setItem('estacion',k)}catch(e){}}
 let ini=null;try{ini=localStorage.getItem('estacion')}catch(e){}poner(ESTACIONES[ini]?ini:deHoy());
 return{poner:k=>poner(k,true),get actual(){return cual},lista:Object.entries(ESTACIONES).map(([k,e])=>[k,e.b]),
  /* fuera: paseando o en coche a cielo abierto; de noche se ven menos */cuadro(dt,camara,fuera,claro=1){m.visible=!!(fuera&&ESTACIONES[cual].vuela);if(!m.visible)return;u.t.value=(u.t.value+dt)%3000;u.ojo.value.copy(camara.position);u.luzD.value=claro}}}
