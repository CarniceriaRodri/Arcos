/* Paseo en tercera persona: muñeco a elegir, cámara detrás y salto para pasar por encima de los coches. */
import {persona} from './persona.js';
import {figura} from './humano.js';
/* salto normal (como el de una persona) y salto grande, solo para pasar por encima de un coche */
import {clave,enPoligono} from './motor.js';
const DUR=.95,ALTO=2.0,LARGO=7.5,DUR_C=.66,ALTO_C=.55;
export function paseo(THREE,{escena,camara,heightAt,edificios,boton}){
 const yo=new THREE.Vector3();let tipo='hombre';try{tipo=localStorage.getItem('muneco')||tipo}catch(e){}
 /* «mio» es el personaje hecho en el editor; «bmio», el mismo en bañador */
 /* se pregunta en cada cuadro: solo se vuelve a leer si lo guardado ha cambiado */let fTexto,fDato=null;const ficha=()=>{try{const s=localStorage.getItem('arcos-personajes');if(s!==fTexto){fTexto=s;const m=JSON.parse(s);fDato=m&&m.lista.find(p=>p.id===m.actual)||null}return fDato}catch(e){return fDato=null}},quien=(t=tipo)=>{if(api.heroe&&/^(hombre|mujer|mio)$/.test(t)){const h=api.heroe(t==='mio'?ficha():ficha());if(h)return h}if(t!=='mio'&&t!=='bmio')return t;const p=ficha();return!p?'hombre':t==='mio'?(api.traje?{...p,ropa:api.traje(p)}:p):{...p,ropa:{abajo:{t:'baño'},...(p.ropa&&p.ropa.gafas?{gafas:p.ropa.gafas}:{})}}},base=t=>{const q=quien(t);return typeof q==='object'?(q.base==='f'?'mujer':'hombre'):q};if(tipo==='mio'&&!ficha())tipo='hombre';
 const muñecos={},activo=()=>muñecos[tipo]||(muñecos[tipo]=(()=>{const p=figura(THREE,persona(THREE,base(tipo)),quien());escena.add(p);return p})());
 let salto=null,grande=false,agachado=0,rumbo=0,dist=4.4,antes={x:0,z:0},dentro=null,celdas=null;
 const elegir=document.createElement('div');elegir.id='elegir';
 const botones=['hombre','mujer'].map(t=>{const b=document.createElement('button');b.textContent=t==='hombre'?'👨 Hombre':'👩 Mujer';
  b.onclick=()=>{activo().visible=false;tipo=t;try{localStorage.setItem('muneco',t)}catch(e){}marcar()};elegir.append(b);return[t,b]});
 const marcar=()=>botones.forEach(([t,b])=>b.style.outline=t===tipo?'3px solid #ffd45c':'none');marcar();
 const saltar=document.createElement('button');saltar.id='saltar';saltar.textContent='⤴ Saltar';document.body.append(elegir,saltar);
 /* huellas en rejilla, para que la cámara no se meta dentro de las casas */
 const rejilla=()=>{const m=new Map();for(const b of edificios()){const X=b.points.map(p=>p[0]),Z=b.points.map(p=>p[1]);
   for(let i=Math.floor(Math.min(...X)/30);i<=Math.floor(Math.max(...X)/30);i++)for(let j=Math.floor(Math.min(...Z)/30);j<=Math.floor(Math.max(...Z)/30);j++){const k=clave(i,j);(m.get(k)||m.set(k,[]).get(k)).push(b.points);b.points.alto=b.height||8}}return m};
 const huella=(x,z)=>{if(!celdas){if(!edificios().length)return null;celdas=rejilla()}const l=celdas.get(clave(Math.floor(x/30),Math.floor(z/30)));if(l)for(let i=0;i<l.length;i++)if(enPoligono(l[i],x,z))return l[i];return null};
 const ocupado=(x,z)=>!!huella(x,z);
 /* hasta dónde puede alejarse la cámara desde (ox,oz) hacia (tx,tz) sin meterse en un edificio: 0..1 */
 const libreHasta=(ox,oz,tx,tz)=>{const l=Math.hypot(tx-ox,tz-oz);if(!l||ocupado(ox,oz))return 1;let bien=0;
  for(let d=.2;;d+=.2){const k=Math.min(1,d/l),x=ox+(tx-ox)*k,z=oz+(tz-oz)*k;const r=d<.8?.15:.6;if(ocupado(x,z)||ocupado(x+r,z)||ocupado(x-r,z)||ocupado(x,z+r)||ocupado(x,z-r))return bien;bien=k;if(k===1)return 1}};
 const api={yo,LARGO,DUR,traje:null,heroe:null,talla:1,
  agachar(t){agachado=t;antes={x:yo.x,z:yo.z}},
  get tipo(){return tipo},
  elegir(t,prestado){activo().visible=false;tipo=t;if(!prestado)try{localStorage.setItem('muneco',t)}catch(e){}marcar()},renovar(){celdas=null},
  actor:()=>activo(),
  figura:()=>figura(THREE,persona(THREE,base(tipo)),quien()),
  quien,ficha,
  /* tras editar el personaje, se vuelve a montar */renueva(todos){for(const t of todos?Object.keys(muñecos):['mio','bmio']){const p=muñecos[t];if(!p)continue;p.removeFromParent();const h=p.userData.humano;if(h&&h.propio&&h.propio.tira)h.propio.tira();delete muñecos[t]}},
  dentro:(x,z)=>ocupado(x,z),
  limitar:libreHasta,
  /* altura del tejado si el punto cae sobre un edificio */
  techo(x,z){const P=huella(x,z);return P?heightAt(P[0][0],P[0][1])+P.alto:null},
  get enAire(){return salto!==null},
  empezar(x,z,yaw){yo.set(x,heightAt(x,z),z);antes={x,z};rumbo=yaw;salto=null;dist=4.4;const p=activo();p.visible=true;p.position.copy(yo);p.rotation.y=yaw},
  terminar(){for(const p of Object.values(muñecos))p.visible=false},
  saltar(alto){if(salto!==null)return false;salto=0;grande=!!alto;return true},
  get saltoGrande(){return salto!==null&&grande},
  /* coloca el muñeco y la cámara; devuelve el rumbo de la cámara, que sigue las curvas al avanzar */
  cuadro(dt,yaw,pitch,fijo,frente){const dx=yo.x-antes.x,dz=yo.z-antes.z,v=dt?Math.hypot(dx,dz)/dt:0;antes={x:yo.x,z:yo.z};
   const cara=frente===undefined?yaw:frente;
   if(fijo||frente!==undefined)rumbo+=Math.atan2(Math.sin(cara-rumbo),Math.cos(cara-rumbo))*Math.min(1,dt*10);else if(v>.3){rumbo=Math.atan2(dx,dz);const d=Math.atan2(Math.sin(rumbo-yaw),Math.cos(rumbo-yaw));if(Math.abs(d)<1.9)yaw+=d*Math.min(1,dt*Math.max(2.5,Math.min(5.5,v*.85)))}else rumbo+=Math.atan2(Math.sin(yaw-rumbo),Math.cos(yaw-rumbo))*Math.min(1,dt*8);
   if(salto!==null){salto+=dt/(grande?DUR:DUR_C);if(salto>=1)salto=null}
   const sube=salto===null?0:4*(grande?ALTO:ALTO_C)*salto*(1-salto);yo.y=heightAt(yo.x,yo.z);const enAgua=!!api.sinPaso&&api.sinPaso();
   const p=activo();p.visible=true;p.position.set(yo.x,yo.y+.42+sube,yo.z);p.rotation.y=rumbo;p.userData.animar(dt,enAgua||api.desliza?0:v,enAgua?null:salto);/* al correr se inclina, salvo con una pared delante: metería el pecho en ella */if(v>8&&![.5,.9].some(k=>ocupado(yo.x+Math.sin(rumbo)*k,yo.z+Math.cos(rumbo)*k)))p.userData.partes.cuerpo.rotation.x=.25;else if(salto===null&&!p.userData.humano)p.userData.partes.cuerpo.rotation.x=0;
   if(agachado>0){agachado-=dt;if(v>.3)agachado=0;else{const u=p.userData.partes,k=Math.min(1,agachado*3);u.piernas.forEach((e,i)=>{e.rotation.x=(i?-1.5:-.5)*k;u.rodillas[i].rotation.x=(i?1.6:2.1)*k});u.brazos[1].rotation.x=-(1+Math.sin(agachado*9)*.18)*k;u.codos[1].rotation.x=-.3*k;u.cuerpo.rotation.x=.38*k;u.cuerpo.position.y=-.42*k}}
   /* en la playa: nadar, remar, tumbarse… la figura va a otra altura */if(api.postura){const y=api.postura(p,dt,v);if(typeof y==='number')yo.y=y}
   const sx=Math.sin(yaw),sz=Math.cos(yaw),TT=Math.max(.55,api.talla),atras=4.4*TT*Math.cos(Math.min(.9,Math.abs(pitch))),libre=atras*libreHasta(yo.x,yo.z,yo.x-sx*atras,yo.z-sz*atras);
   /* trepando o en un tejado, la cámara la lleva quien trepa */if(api.alta){api.alta(camara,yaw,pitch,dt);return yaw}
   if(api.orbita){/* alrededor del personaje: siempre a la misma distancia; con una pared detrás, la cámara sube */const o=api.orbita,ox=Math.sin(o.a),oz=Math.cos(o.a),al=yo.y+.42+(o.d<3?.98+(3-o.d)*.28:.98),h=o.d*Math.cos(o.e),q=h*libreHasta(yo.x,yo.z,yo.x+ox*h,yo.z+oz*h);o.h=o.h===undefined||q<o.h?q:o.h+(q-o.h)*Math.min(1,dt*4);const x=yo.x+ox*o.h,z=yo.z+oz*o.h,y=o.h<h-.05?Math.sqrt(Math.max(0,o.d*o.d-o.h*o.h)):o.d*Math.sin(o.e);camara.position.set(x,Math.max(heightAt(x,z)+.55,al+y),z);camara.lookAt(yo.x,al,yo.z);return yaw}
   dist=libre<dist?libre:dist+(libre-dist)*Math.min(1,dt*3);
   const cx=yo.x-sx*dist,cz=yo.z-sz*dist,cy=Math.max(heightAt(cx,cz)+.6,yo.y+.42+2.48*TT+sube*.35+(4.4*TT-dist)*.35-pitch*5,dist<1.6?yo.y+4.2-dist*.4:-1e9);
   camara.position.set(cx,cy,cz);camara.lookAt(yo.x+sx*2.5,yo.y+.42+1.33*TT+sube*.5+pitch*4.5,yo.z+sz*2.5);return yaw}};
 saltar.onclick=()=>boton();
 return api}
