/* Acariciar, dar de comer, dar agua y jugar con los perros y gatos que se cruzan en el paseo.
   Si hay varios cerca salen todos arriba y se elige con cuál; el elegido lleva un aro en el suelo y espera. Tocar a cualquiera de ellos también lo elige. */
import {TIEMPOS} from './cuidar.js';import {DURA} from './pluma.js';
const CSS=`#mimos{align-items:flex-start}#mimos>button{min-width:148px}#mimos .quien{display:flex;flex-wrap:wrap;gap:6px;max-width:min(74vw,330px)}#mimos .quien:empty{display:none}#mimos .quien button{background:#14212ee6;border:2px solid #ffffff30;padding:7px 11px;font-size:14px}#mimos .quien button.on{border-color:#f0a63a;background:#3a2a12f2}#mimos .quien button.nuevo{animation:llega 1s ease-in-out 3}@keyframes llega{50%{transform:scale(1.1);border-color:#fff}}`;
export function mimos(THREE,{escena,gente,heightAt,yo,activo,alMimar,alPluma,alOrden,decir,rumbo,alJugar,alDecirAdios,alEmpezar,deLado=()=>false,haciendo=()=>false,andando=()=>false}){
 const D=document,st=D.createElement('style');st.textContent=CSS;D.head.append(st);const panel=D.createElement('div');panel.id='mimos';D.body.append(panel);const quien=D.createElement('div');quien.className='quien';panel.append(quien);
 const ACCIONES=[['caricia','❤️ Acariciar','❤️','está encantado'],['comida','🍖 Dar de comer','🍖','está comiendo'],['agua','💧 Dar agua','💧','está bebiendo']];
 const JUEGOS={'el perrito':[['pelota','🎾 Tirarle la pelota'],['sienta','🐾 ¡Sienta!'],['rueda','🔄 Croqueta'],['sigue','🚶 Que me siga']],'el gatito':[['pluma','🪶 Jugar con la pluma'],['ovillo','🧶 Ovillo'],['sigue','🚶 Que me siga']]};
 const DICE={pelota:' va a por ella',ovillo:' acecha el ovillo',sienta:' se sienta',rueda:' da vueltas en el suelo',sigue:' se viene contigo un rato'};
 const nom=q=>{const n=q.nombre;return n[0].toUpperCase()+n.slice(1)};
 let cerca=null,lista=[],ocupado=0,dejado=null,dejaT=0,efectos=[],abiertos=false,extra=[],nada=0,va=null,firma='';
 const juega=D.createElement('button');juega.onclick=()=>{abiertos=!abiertos;monta()};
 function jugar(k){const q=cerca;abiertos=false;monta();if(!q)return;
  if(k==='pluma'){ocupado=DURA+3;gente.espera(q,DURA+6);decir('🪶 Mueve la pluma y '+q.nombre+' la persigue');alPluma(q,m=>{ocupado=DURA+.3;gente.jugar(q,'pluma',0,null,DURA,m);alJugar&&alJugar(k,q)});return}
  if(k==='sienta'||k==='rueda'){ocupado=9;gente.espera(q,10);alOrden(q,k,()=>{ocupado=k==='rueda'?5.4:6.2;setTimeout(()=>{gente.jugar(q,k,0,alJugar);alJugar&&alJugar(k,q)},700)})}
  else{gente.jugar(q,k,rumbo?rumbo():0,alJugar);alJugar&&alJugar(k,q);if(k!=='sigue')alEmpezar&&alEmpezar(q)}decir((k==='sigue'?'🐾 ':'🎾 ')+nom(q)+DICE[k])}
 const monta=()=>{for(const b of extra)b.remove();extra=[];const v=!!cerca;botones.forEach(b=>b.style.display=abiertos||!v?'none':'');adios.style.display=abiertos||!v?'none':'';juega.style.display=v?'':'none';juega.textContent=abiertos?'‹ Volver':'🎾 Jugar';if(!abiertos||!cerca)return;for(const[k,t]of JUEGOS[cerca.nombre]||[]){const b=D.createElement('button');b.textContent=t;b.onclick=()=>jugar(k);extra.push(b);panel.append(b)}};
 const icono=t=>{const c=D.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.font='48px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,32,36);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));s.scale.setScalar(.2);s.renderOrder=30;return s};
 /* aro del elegido y, más finos, los de los demás que están a mano */const aros=[];const aro=i=>aros[i]||(aros[i]=(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,44).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-40}));m.renderOrder=7;m.visible=false;escena.add(m);return m})());
 /* el cuerpo, el plato y las distancias los lleva cuidar.js; aquí, los iconos y el aviso */
 function mimar([tipo,,dibujo,frase]){const q=cerca;if(!q||ocupado>0)return;const T=TIEMPOS[tipo];ocupado=T.dura+.2;gente.espera(q,T.dura+4);
  alMimar(q,tipo,()=>{ocupado=T.dura;gente.mimar(q,tipo,T.dura,tipo==='caricia'?0:T.pone);const y=heightAt(q.x,q.z)+.42;
   for(let k=0;k<5;k++){const s=icono(dibujo);s.visible=false;escena.add(s);efectos.push({o:s,t:-T.pone-.3-k*.6,dura:1.8,x:q.x+(k%2?.18:-.18),y:y+(q.figura?q.figura.alto:.5)+.15,z:q.z,sube:.55})}
   decir(dibujo+' '+nom(q)+' '+frase+' y se queda contigo un ratito')})}
 const adios=D.createElement('button');adios.textContent='👋 Adiós';adios.onclick=()=>{const q=cerca;if(!q)return;abiertos=false;gente.despide(q);dejado=q;dejaT=9;cerca=null;monta();alDecirAdios&&alDecirAdios();decir('👋 '+nom(q)+' se va tan contento')};gente.alIrse=q=>{dejado=q;dejaT=9;if(cerca===q){cerca=null;monta()}decir('🐾 '+nom(q)+' vuelve a lo suyo')};
 const botones=ACCIONES.map(a=>{const b=D.createElement('button');b.textContent=a[1];b.onclick=()=>mimar(a);panel.append(b);return b});panel.append(juega,adios);monta();
 const mote=q=>q.mote||(q.nombre==='el gatito'?['🐱','Gato']:['🐶','Perro']);
 /* elegir a uno: se para, te mira y salen sus opciones */
 const elige=q=>{if(!q)return;if(q===dejado){dejado=null;dejaT=0}if(cerca!==q){cerca=q;abiertos=false}const m=q.juego&&q.juego.modo;if(!q.mimo&&(!m||/^(sigue|espera|vete|alegre)$/.test(m))&&m!=='sigue')gente.espera(q,30);monta();firma='';decir(mote(q)[0]+' '+mote(q)[1]+': ¿qué hacéis?')};
 return{elige(q,lejos){if(!lejos)va=null;else{va=q;cerca=null;monta();decir('🐾 Vas hacia '+q.nombre);return}if(ocupado>0&&cerca)return;elige(q)},get elegido(){return cerca},get cerca(){return lista},
  cuadro(dt,t=performance.now()/1e3){
  efectos=efectos.filter(e=>{e.t+=dt;if(e.t>e.dura){escena.remove(e.o);return false}if(e.sube){e.o.visible=e.t>0;e.o.position.set(e.x,e.y+Math.max(0,e.t)*e.sube,e.z)}return true});
  if((dejaT-=dt)<0)dejado=null;const si=activo();if(ocupado>0){ocupado-=dt;/* si se deja a medias, las opciones vuelven enseguida */const m=cerca&&cerca.juego&&cerca.juego.modo;nada=haciendo()||cerca&&cerca.mimo||/^(pelota|sienta|rueda|pluma|espera)$/.test(m||'')&&!(m==='espera'&&!andando())?0:nada+dt;if(ocupado<=0||!cerca||nada>.9)ocupado=0}else nada=0
  /* quién hay a mano: entra a 3,4 m y no se pierde hasta 4,6, para que la lista no baile */
  const antes=lista;lista=si?gente.animales().filter(q=>!q.fuera&&q.figura&&q.figura.grupo.visible&&Math.hypot(q.x-yo.x,q.z-yo.z)<(antes.includes(q)?4.6:3.4)).sort((a,b)=>(antes.indexOf(a)+99)%99-(antes.indexOf(b)+99)%99):[];
  if(cerca&&!ocupado&&!lista.includes(cerca)){cerca=null;abiertos=false;monta()}
  if(!cerca&&!va&&lista.length){let m=null,d=3;for(const q of lista){const l=Math.hypot(q.x-yo.x,q.z-yo.z);if(q!==dejado&&l<d){d=l;m=q}}if(m){cerca=m;abiertos=false;monta()}}if(va&&(!si||Math.hypot(va.x-yo.x,va.z-yo.z)>40))va=null;
  const f=lista.map(q=>mote(q)[1]).join()+'|'+(cerca?lista.indexOf(cerca):-1);if(f!==firma){firma=f;quien.textContent='';if(lista.length>1||lista.length&&!cerca)for(const q of lista){const b=D.createElement('button');b.textContent=mote(q).join(' ');b.className=(q===cerca?'on':'')+(antes.length&&!antes.includes(q)?' nuevo':'');b.onclick=()=>{va=null;elige(q)};quien.append(b)}}
  const ver=si&&!ocupado&&lista.length>0;panel.style.display=ver?'flex':'none';
  let n=0;if((ver||va)&&!deLado())for(const q of va&&!lista.includes(va)?[va,...lista]:lista){const a=aro(n++),on=q===cerca||q===va,al=(q.figura.alto||.5)*(q.talla||1);a.visible=true;a.material.color.set(on?'#f0a63a':'#ffffff');a.material.opacity=on?.9:.42;a.scale.setScalar((.26+al*.42)*(on?1+.05*Math.sin(t*4):.9));a.position.set(q.x,heightAt(q.x,q.z)+.42+.02,q.z)}for(;n<aros.length;n++)aros[n].visible=false}}}
