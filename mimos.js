/* Acariciar, dar de comer y dar agua a los perritos y gatitos que se cruzan en el paseo. */
import {TIEMPOS} from './cuidar.js';
export function mimos(THREE,{escena,gente,heightAt,libre,yo,activo,alMimar,decir,rumbo,alJugar,alDecirAdios}){
 const panel=document.createElement('div');panel.id='mimos';document.body.append(panel);
 const ACCIONES=[['caricia','❤️ Acariciar','❤️','está encantado'],['comida','🍖 Dar de comer','🍖','está comiendo'],['agua','💧 Dar agua','💧','está bebiendo']];
 const JUEGOS={'el perrito':[['pelota','🎾 Tirarle la pelota'],['sienta','🐾 ¡Sienta!'],['rueda','🔄 Croqueta'],['sigue','🚶 Que me siga']],'el gatito':[['ovillo','🧶 Ovillo'],['zarpa','🪶 Jugar con la pluma'],['sigue','🚶 Que me siga']]};
 const juega=document.createElement('button');juega.textContent='🎾 Jugar';let abiertos=false,extra=[];juega.onclick=()=>{abiertos=!abiertos;monta()};
 const monta=()=>{for(const b of extra)b.remove();extra=[];botones.forEach(b=>b.style.display=abiertos?'none':'');adios.style.display=abiertos?'none':'';juega.textContent=abiertos?'‹ Volver':'🎾 Jugar';if(!abiertos||!cerca)return;for(const[k,t]of JUEGOS[cerca.nombre]||[]){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{const q=cerca;abiertos=false;monta();if(!q)return;gente.jugar(q,k,rumbo?rumbo():0,alJugar);alJugar&&alJugar(k,q);decir((k==='sigue'?'🐾 ':'🎾 ')+q.nombre[0].toUpperCase()+q.nombre.slice(1)+({pelota:' va a por ella',ovillo:' acecha el ovillo',sienta:' se sienta',rueda:' da vueltas en el suelo',zarpa:' da zarpazos a la pluma',sigue:' se viene contigo un rato'})[k])};extra.push(b);panel.append(b)}};
 let cerca=null,ocupado=0,dejado=null,dejaT=0,efectos=[];
 const M=c=>new THREE.MeshLambertMaterial({color:c});
 const icono=t=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.font='48px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,32,36);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));s.scale.setScalar(.2);s.renderOrder=30;return s};
 /* el cuerpo, el plato y las distancias los lleva cuidar.js; aquí, los iconos y el aviso */
 function mimar([tipo,,dibujo,frase]){const q=cerca;if(!q||ocupado>0)return;const T=TIEMPOS[tipo];ocupado=T.dura+.2;panel.style.display='none';gente.espera(q,T.dura+4);
  alMimar(q,tipo,()=>{ocupado=T.dura;gente.mimar(q,tipo,T.dura,tipo==='caricia'?0:T.pone);const y=heightAt(q.x,q.z)+.42;
   for(let k=0;k<5;k++){const s=icono(dibujo);s.visible=false;escena.add(s);efectos.push({o:s,t:-T.pone-.3-k*.6,dura:1.8,x:q.x+(k%2?.18:-.18),y:y+(q.figura?q.figura.alto:.5)+.15,z:q.z,sube:.55})}
   decir(dibujo+' '+q.nombre[0].toUpperCase()+q.nombre.slice(1)+' '+frase+' y se queda contigo un ratito')})}
 const libreQ=c=>!c.juego||/^(sigue|espera)$/.test(c.juego.modo),adios=document.createElement('button');adios.textContent='👋 Adiós';adios.onclick=()=>{const q=cerca;if(!q)return;abiertos=false;monta();gente.despide(q);dejado=q;dejaT=9;alDecirAdios&&alDecirAdios();decir('👋 '+q.nombre[0].toUpperCase()+q.nombre.slice(1)+' se va tan contento')};gente.alIrse=q=>{dejado=q;dejaT=9;decir('🐾 '+q.nombre[0].toUpperCase()+q.nombre.slice(1)+' vuelve a lo suyo')};
 const botones=ACCIONES.map(a=>{const b=document.createElement('button');b.textContent=a[1];b.onclick=()=>mimar(a);panel.append(b);return b});panel.append(juega,adios);
 return{cuadro(dt){
  efectos=efectos.filter(e=>{e.t+=dt;if(e.t>e.dura){escena.remove(e.o);return false}if(e.sube){e.o.visible=e.t>0;e.o.position.set(e.x,e.y+Math.max(0,e.t)*e.sube,e.z)}return true});
  if(ocupado>0){ocupado-=dt;return}
  if((dejaT-=dt)<0)dejado=null;{const c=activo()?gente.mascota(yo.x,yo.z,3):null,m=!c||!libreQ(c)||c===dejado?null:c;if(m!==cerca){cerca=m;if(abiertos){abiertos=false;monta()}}}panel.style.display=cerca?'flex':'none'}}}
