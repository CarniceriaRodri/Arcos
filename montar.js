/* Subirse a un coche, una moto o una bicicleta y conducirlo, con vista desde atrás o desde dentro. */
import {modelo} from './coche.js';
const CLASES={coche:{max:[9,16],atras:-3,radio:.85,lejos:7.5,alto:3,ojo:[.38,1.28,.05]},moto:{max:[9,16],atras:-2,radio:.45,lejos:5,alto:2.4,ojo:[0,1.62,.02]},bici:{max:[4.5,7],atras:-1.5,radio:.4,lejos:4.5,alto:2.3,ojo:[0,1.66,.05]}};
const NOMBRE={coche:'🚗 Subir al coche',moto:'🏍 Coger la moto',bici:'🚲 Coger la bici'};
export function montar(THREE,mergeGeometries,{escena,camara,heightAt,coches,calle,libreCoche,libreMoto,yo,tipo,alSubir,alBajar,activoPaseo,alGolpe}){
 const boton=document.createElement('button');boton.id='montar';const vista=document.createElement('button');vista.id='vista';vista.textContent='👁 Dentro';document.body.append(boton,vista);
 const aparcados=[];let m=null,dentro=false,vel=0,ultimo='';
 const mate=(c,brillo=20)=>new THREE.MeshPhongMaterial({color:c,shininess:brillo});
 const crearCoche=(t,color)=>{const g=new THREE.Group();for(const[geo,c,brillo]of modelo(THREE,mergeGeometries,t))g.add(new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:c||color,shininess:brillo||4})));return g};
 /* interior visto por el conductor: salpicadero, volante, montantes y techo */
 const cabina=()=>{const g=new THREE.Group(),p=(geo,c,x,y,z)=>{const o=new THREE.Mesh(geo,mate(c));o.position.set(x,y,z);g.add(o);return o},caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
  p(caja(1.7,.2,.4),'#24262a',0,.93,.78);p(caja(1.66,.04,.5),'#33363c',0,1.04,.78);p(caja(1.5,.04,1),'#8f9296',0,.9,1.55);p(caja(.3,.13,.05),'#0b2b3a',.02,.99,.57);
  const v=new THREE.Group();v.position.set(.38,1,.52);v.rotation.x=-.35;v.add(new THREE.Mesh(new THREE.TorusGeometry(.17,.022,8,28),mate('#17181a')));for(const a of[0,Math.PI/2,Math.PI]){const r=new THREE.Mesh(caja(.17,.028,.02),mate('#222428'));r.position.set(Math.cos(a)*.085,-Math.sin(a)*.085,0);r.rotation.z=-a;v.add(r)}g.add(v);
  for(const s of[-1,1]){const a=p(caja(.06,.66,.07),'#1c1d20',s*.8,1.36,.6);a.rotation.x=-.65;p(caja(.05,.09,1.3),'#2a2c30',s*.83,.97,0)}
  p(caja(1.7,.05,.2),'#1c1d20',0,1.64,.34);p(caja(.22,.06,.03),'#0d0e10',0,1.56,.42);g.userData.volante=v;return g};
 let veh;
 const crear=x=>{const g=new THREE.Group(),fuera=new THREE.Group();g.add(fuera);g.rotation.order='YXZ';
  if(x.clase==='coche'){fuera.add(crearCoche(x.tipo,x.color));const c=cabina();c.visible=false;g.add(c);return{g,fuera,cab:c,...x}}
  const piel=new THREE.MeshLambertMaterial({vertexColors:true});const con=new THREE.Mesh(veh[x.clase](x.color,tipo(),true),piel),sin=new THREE.Mesh(veh[x.clase](x.color,tipo(),false),piel);sin.visible=false;fuera.add(con,sin);return{g,fuera,con,sin,...x}};
 const colocar=(v,x,z,yaw)=>{v.x=x;v.z=z;v.yaw=yaw;const sx=Math.sin(yaw),sz=Math.cos(yaw),a=heightAt(x+sx*1.3,z+sz*1.3),b=heightAt(x-sx*1.3,z-sz*1.3);v.g.position.set(x,heightAt(x,z)+.42,z);v.g.rotation.set(-Math.atan2(a-b,2.6),yaw,0)};
 /* lo más cercano a lo que se puede subir */
 const hallar=()=>{const{x,z}=yo;let mejor=null,d=3.6;
  for(const v of aparcados){const e=Math.hypot(v.x-x,v.z-z);if(e<d){d=e;mejor={clase:v.clase,usar:()=>{aparcados.splice(aparcados.indexOf(v),1);return v}}}}
  const c=calle&&calle.cercano(x,z,d);if(c){d=c.d;mejor={clase:'coche',usar:()=>{c.tomar();const v=crear({clase:'coche',tipo:c.tipo,color:c.color});escena.add(v.g);colocar(v,c.x,c.z,c.yaw);return v}}}
  const q=coches&&coches.cercano(x,z,d);if(q){veh=coches;mejor={clase:q.clase,usar:()=>{q.tomar();const v=crear({clase:q.clase,color:q.color});escena.add(v.g);colocar(v,q.x,q.z,q.yaw);return v}}}
  return mejor};
 const vistas=()=>{if(!m)return;const d=dentro;vista.textContent=d?'🎥 Fuera':'👁 Dentro';if(m.clase==='coche'){m.fuera.visible=!d;m.cab.visible=d}else{m.con.visible=!d;m.sin.visible=d}camara.fov=d?72:65;camara.updateProjectionMatrix()};
 const api={get velocidad(){return m?vel:0},get activo(){return !!m},get clase(){return m&&m.clase},
  /* vehículos que se han dejado aparcados */
  ocupa(x,z,r){return aparcados.some(v=>Math.hypot(v.x-x,v.z-z)<CLASES[v.clase].radio+r)},
  subir(){const h=hallar();if(!h)return false;veh=coches;m=h.usar();vel=0;yo.x=m.x;yo.z=m.z;if(m.con){m.con.visible=true;m.sin.visible=false}vistas();document.body.classList.add('montado');alSubir(m.yaw);return true},
  bajar(){if(!m)return;const v=m;m=null;vel=0;dentro=false;document.body.classList.remove('montado');camara.fov=65;camara.updateProjectionMatrix();
   if(v.clase==='coche'){v.fuera.visible=true;v.cab.visible=false}else{v.con.visible=false;v.sin.visible=true}
   aparcados.push(v);const l=Math.cos(v.yaw),s=-Math.sin(v.yaw),paso=v.clase==='coche'?1.5:.8;
   for(const k of[1,-1]){const x=v.x+l*paso*k,z=v.z+s*paso*k;if(!libreMoto||libreMoto(v.x,v.z,x,z)){yo.x=x;yo.z=z;break}}alBajar(v.yaw)},
  /* marcha: -1 atrás, 0 freno, 1 adelante, 2 rápido; giro: -1..1. Devuelve el rumbo nuevo. */
  mover(dt,marcha,giro,yaw){const C=CLASES[m.clase],meta=marcha>0?C.max[Math.min(2,marcha)-1]*(marcha>2?1.3:1):marcha<0?C.atras:0,frena=Math.abs(meta)<Math.abs(vel)||meta*vel<0;
   vel+=Math.max(-(frena?11:4.5)*dt,Math.min((frena?11:4.5)*dt,meta-vel));
   yaw-=giro*1.9*dt*Math.max(-1,Math.min(1,vel/3));
   const libre=m.clase==='coche'?libreCoche:libreMoto,paso=vel*dt;
   if(paso){let ido=false;for(const g of[0,.25,-.25,.55,-.55]){const a=yaw+g,vx=Math.sin(a),vz=Math.cos(a),x=yo.x+vx*paso,z=yo.z+vz*paso,s=Math.sign(vel);
      const largo=m.clase==='coche'?2.2:1,medio=m.clase==='coche'?.75:.3;
      if(calle&&calle.choca(yo.x,yo.z,vx*s,vz*s,largo,medio))continue;
      const px=yo.x+vx*s*largo,pz=yo.z+vz*s*largo;if((coches&&coches.ocupa(px,pz,medio))||api.ocupa(px,pz,medio))continue;if(libre&&!libre(yo.x,yo.z,x,z))continue;yo.x=x;yo.z=z;if(g)yaw+=g*Math.min(1,dt*4);ido=true;break}
    if(!ido){/* choque: rebota según la velocidad */if(Math.abs(vel)>1.5&&alGolpe)alGolpe(Math.abs(vel));vel*=-.25}}
   colocar(m,yo.x,yo.z,yaw);if(m.cab)m.cab.userData.volante.rotation.z=giro*1.6;return yaw},
  camara(yaw,pitch,mira){const C=CLASES[m.clase],y0=m.g.position.y,a=yaw+mira;
   if(dentro){const[ox,oy,oz]=C.ojo,sx=Math.sin(yaw),sz=Math.cos(yaw),cx=yo.x+sz*ox+sx*oz,cz=yo.z-sx*ox+sz*oz;camara.position.set(cx,y0+oy,cz);camara.lookAt(cx+Math.sin(a)*10,y0+oy-.9+pitch*8,cz+Math.cos(a)*10);return}
   const sx=Math.sin(a),sz=Math.cos(a),cx=yo.x-sx*C.lejos,cz=yo.z-sz*C.lejos;camara.position.set(cx,Math.max(heightAt(cx,cz)+.8,y0+C.alto-pitch*5),cz);camara.lookAt(yo.x+sx*2,y0+1.2+pitch*4.5,yo.z+sz*2)},
  /* muestra u oculta el botón según haya algo cerca */
  cuadro(){const t=!activoPaseo()?'':m?'⏏ Bajar':(h=>h?NOMBRE[h.clase]:'')(hallar());if(t!==ultimo){ultimo=t;boton.textContent=t;boton.style.display=t?'block':'none'}}};
 boton.onclick=()=>m?api.bajar():api.subir();vista.onclick=()=>{dentro=!dentro;vistas()};
 return api}
