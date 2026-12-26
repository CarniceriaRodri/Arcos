/* Paseo en tercera persona: muñeco a elegir, cámara detrás y salto para pasar por encima de los coches. */
import {persona} from './persona.js';
/* salto normal (como el de una persona) y salto grande, solo para pasar por encima de un coche */
const DUR=.95,ALTO=2.0,LARGO=7.5,DUR_C=.66,ALTO_C=.55;
export function paseo(THREE,{escena,camara,heightAt,edificios,boton}){
 const yo=new THREE.Vector3();let tipo='hombre';try{tipo=localStorage.getItem('muneco')||tipo}catch(e){}
 const muñecos={},activo=()=>muñecos[tipo]||(muñecos[tipo]=(()=>{const p=persona(THREE,tipo);escena.add(p);return p})());
 let salto=null,grande=false,agachado=0,rumbo=0,dist=4.4,antes={x:0,z:0},dentro=null,celdas=null;
 const elegir=document.createElement('div');elegir.id='elegir';
 const botones=['hombre','mujer'].map(t=>{const b=document.createElement('button');b.textContent=t==='hombre'?'👨 Hombre':'👩 Mujer';
  b.onclick=()=>{activo().visible=false;tipo=t;try{localStorage.setItem('muneco',t)}catch(e){}marcar()};elegir.append(b);return[t,b]});
 const marcar=()=>botones.forEach(([t,b])=>b.style.outline=t===tipo?'3px solid #ffd45c':'none');marcar();
 const saltar=document.createElement('button');saltar.id='saltar';saltar.textContent='⤴ Saltar';document.body.append(elegir,saltar);
 /* huellas en rejilla, para que la cámara no se meta dentro de las casas */
 const rejilla=()=>{const m=new Map();for(const b of edificios()){const X=b.points.map(p=>p[0]),Z=b.points.map(p=>p[1]);
   for(let i=Math.floor(Math.min(...X)/30);i<=Math.floor(Math.max(...X)/30);i++)for(let j=Math.floor(Math.min(...Z)/30);j<=Math.floor(Math.max(...Z)/30);j++){const k=i+','+j;(m.get(k)||m.set(k,[]).get(k)).push(b.points)}}return m};
 const ocupado=(x,z)=>(celdas.get(Math.floor(x/30)+','+Math.floor(z/30))||[]).some(P=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r}return r});
 const api={yo,LARGO,DUR,
  agachar(t){agachado=t;antes={x:yo.x,z:yo.z}},
  get tipo(){return tipo},
  actor:()=>activo(),
  figura:()=>persona(THREE,tipo),
  dentro:(x,z)=>!!celdas&&ocupado(x,z),
  get enAire(){return salto!==null},
  empezar(x,z,yaw){yo.set(x,heightAt(x,z),z);antes={x,z};rumbo=yaw;salto=null;dist=4.4;const p=activo();p.visible=true;p.position.copy(yo);p.rotation.y=yaw;if(!celdas&&edificios().length)celdas=rejilla()},
  terminar(){for(const p of Object.values(muñecos))p.visible=false},
  saltar(alto){if(salto!==null)return false;salto=0;grande=!!alto;return true},
  get saltoGrande(){return salto!==null&&grande},
  /* coloca el muñeco y la cámara; devuelve el rumbo de la cámara, que sigue las curvas al avanzar */
  cuadro(dt,yaw,pitch,fijo,frente){const dx=yo.x-antes.x,dz=yo.z-antes.z,v=dt?Math.hypot(dx,dz)/dt:0;antes={x:yo.x,z:yo.z};
   const cara=frente===undefined?yaw:frente;
   if(fijo||frente!==undefined)rumbo+=Math.atan2(Math.sin(cara-rumbo),Math.cos(cara-rumbo))*Math.min(1,dt*10);else if(v>.3){rumbo=Math.atan2(dx,dz);const d=Math.atan2(Math.sin(rumbo-yaw),Math.cos(rumbo-yaw));if(Math.abs(d)<1.9)yaw+=d*Math.min(1,dt*2.5)}else rumbo+=Math.atan2(Math.sin(yaw-rumbo),Math.cos(yaw-rumbo))*Math.min(1,dt*8);
   if(salto!==null){salto+=dt/(grande?DUR:DUR_C);if(salto>=1)salto=null}
   const sube=salto===null?0:4*(grande?ALTO:ALTO_C)*salto*(1-salto);yo.y=heightAt(yo.x,yo.z);
   const p=activo();p.visible=true;p.position.set(yo.x,yo.y+.42+sube,yo.z);p.rotation.y=rumbo;p.userData.animar(dt,v,salto);if(v>8)p.userData.partes.cuerpo.rotation.x=.25;else if(salto===null)p.userData.partes.cuerpo.rotation.x=0;
   if(agachado>0){agachado-=dt;if(v>.3)agachado=0;else{const u=p.userData.partes,k=Math.min(1,agachado*3);u.piernas.forEach((e,i)=>{e.rotation.x=(i?-1.5:-.5)*k;u.rodillas[i].rotation.x=(i?1.6:2.1)*k});u.brazos[1].rotation.x=-(1+Math.sin(agachado*9)*.18)*k;u.codos[1].rotation.x=-.3*k;u.cuerpo.rotation.x=.38*k;u.cuerpo.position.y=-.42*k}}
   const sx=Math.sin(yaw),sz=Math.cos(yaw),atras=4.4*Math.cos(Math.min(.9,Math.abs(pitch)));let libre=atras;
   if(celdas&&!ocupado(yo.x,yo.z))for(let d=.6;d<=atras;d+=.3)if(ocupado(yo.x-sx*d,yo.z-sz*d)){libre=Math.max(1.2,d-.4);break}
   dist+=(libre-dist)*Math.min(1,dt*(libre<dist?20:3));
   const cx=yo.x-sx*dist,cz=yo.z-sz*dist,cy=Math.max(heightAt(cx,cz)+.6,yo.y+2.9+sube*.35+(4.4-dist)*.35-pitch*5);
   camara.position.set(cx,cy,cz);camara.lookAt(yo.x+sx*2.5,yo.y+1.75+sube*.5+pitch*4.5,yo.z+sz*2.5);return yaw}};
 saltar.onclick=()=>boton();
 return api}
