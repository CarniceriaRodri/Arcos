/* Buscador de calles. Al elegir una, un muñeco vuela hasta allí y empieza el paseo a pie. */
export function buscador(THREE,{escena,camara,controles,heightAt,figura,vias,comercios,pasear,paseando,mirar}){
 const limpio=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const boton=document.createElement('button');boton.id='buscar';boton.textContent='🔎 Buscar';boton.style.cssText='position:absolute;left:12px;top:76px;z-index:6';
 const panel=document.createElement('div');panel.style.cssText='position:absolute;left:12px;top:172px;width:min(320px,calc(100vw - 24px));max-height:45vh;display:none;flex-direction:column;gap:6px;z-index:7;background:#102635f2;border:1px solid #ffffff44;border-radius:12px;padding:8px';
 const campo=document.createElement('input');campo.type='search';campo.placeholder='Calle, comercio o sitio';campo.style.cssText='font-size:16px;padding:9px;border-radius:8px;border:0;width:100%';
 const lista=document.createElement('div');lista.style.cssText='overflow:auto;display:flex;flex-direction:column;gap:4px';
 const cabecera=document.createElement('div');cabecera.style.cssText='display:flex;gap:6px';const cerrar=document.createElement('button');cerrar.textContent='✕';cerrar.title='Cerrar';cerrar.onclick=()=>{panel.style.display='none';campo.blur()};cabecera.append(campo,cerrar);
 panel.append(cabecera,lista);document.body.append(boton,panel);
 /* la misma lupa, abajo a la izquierda, mientras se pasea */
 const lupa=document.createElement('button');lupa.id='lupa';lupa.textContent='🔎';lupa.title='Ir a una calle o un sitio';lupa.setAttribute('aria-label',lupa.title);lupa.className='vidrio';lupa.onclick=()=>boton.onclick();document.body.append(lupa);panel.id='buscaP';const est=document.createElement('style');est.textContent='#lupa{display:none;position:fixed;left:14px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:6;width:56px;height:56px;padding:0;border-radius:28px;font-size:23px}body.walking #lupa{display:block}body.hablando #lupa,body.encasa #lupa,body.creando #lupa,body.enmovil #lupa{display:none}body.walking #buscaP{top:auto!important;bottom:calc(86px + env(safe-area-inset-bottom));max-height:52vh!important;flex-direction:column-reverse!important}body.encasa #buscaP,body.hablando #buscaP{display:none!important}';document.head.append(est);
 let calles=null,vuelo=null;
 /* de cada nombre, el punto medio de su tramo más largo */
 const indice=()=>{const m=new Map();for(const v of vias()){if(!v.name||/motorway|trunk/.test(v.kind))continue;
   const L=v.points.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-v.points[i][0],p[1]-v.points[i][1]),0),q=m.get(v.name);if(q&&q.L>=L)continue;
   let resto=L/2,x=v.points[0][0],z=v.points[0][1],yaw=0;for(let i=1;i<v.points.length;i++){const a=v.points[i-1],b=v.points[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(l>=resto&&l>0){x=a[0]+(b[0]-a[0])*resto/l;z=a[1]+(b[1]-a[1])*resto/l;yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);break}resto-=l}
   m.set(v.name,{nombre:v.name,L,x,z,yaw})}
  const orden=(a,b)=>a.nombre.localeCompare(b.nombre,'es');const C=comercios?comercios():[];return[...C.filter(c=>c.icono).sort((a,b)=>(b.icono==='🏖')-(a.icono==='🏖')||(a.icono==='🛣')-(b.icono==='🛣')||orden(a,b)),...[...m.values()].sort(orden),...C.filter(c=>!c.icono).sort(orden)]};
 const filtrar=()=>{if(!calles||!calles.length)calles=indice();const t=limpio(campo.value.trim());lista.textContent='';
  const hay=calles.filter(c=>{const n=limpio(c.nombre+' '+(c.mas||'')+' '+(c.clave||''));return n.includes(t)||t.split(/\s+/).filter(w=>w.length>2&&!/^(del|las|los|una)$/.test(w)).every(w=>n.includes(w))&&/\w{3}/.test(t)}).slice(0,40);
  if(!hay.length){lista.textContent=calles.length?'No encuentro ninguna calle ni comercio con ese nombre':'El mapa aún se está cargando';lista.style.color='#fff';return}
  for(const c of hay){const b=document.createElement('button');b.textContent=c.mas?(c.icono||'🛍')+' '+c.nombre+(c.mas==='sitio'?'':' · '+c.mas):c.nombre;b.style.textAlign='left';b.onclick=()=>despegar(c);lista.append(b)}};
 boton.onclick=()=>{const abrir=panel.style.display==='none';panel.style.display=abrir?'flex':'none';if(abrir){calles=null;filtrar();if(!paseando())campo.focus()}};
 campo.addEventListener('input',filtrar);
 campo.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&lista.firstChild&&lista.firstChild.click)lista.firstChild.click()});
 /* vuela el mismo muñeco (hombre o mujer) con el que se pasea */
 const muneco=new THREE.Group();muneco.rotation.order='YXZ';muneco.visible=false;escena.add(muneco);let cuerpo=null;
 async function despegar(c){panel.style.display='none';campo.blur();if(c.antes){document.querySelector('#help').textContent='Preparando '+c.nombre+'…';Object.assign(c,await c.antes())}
  const desde=paseando()?camara.position.clone():controles.target.clone();if(paseando())pasear(false);
  const hasta=new THREE.Vector3(c.x,heightAt(c.x,c.z),c.z),d=desde.distanceTo(hasta),dir=hasta.clone().sub(desde).setY(0);if(dir.lengthSq()<1)dir.set(0,0,1);dir.normalize();
  controles.enabled=false;muneco.clear();cuerpo=figura();cuerpo.position.y=-.9;muneco.add(cuerpo);muneco.visible=true;vuelo={t:0,dur:Math.min(5,2+d/400),desde,hasta,dir,alto:Math.min(220,40+d*.2),cam:camara.position.clone(),c};
  document.querySelector('#help').textContent='Volando a '+c.nombre+'…'}
 /* para preguntar por un sitio hablando: el que mejor encaja y, a igualdad, el más cercano */
 const vaya=dt=>paso(dt);vaya.ir=despegar;vaya.busca=(t,x,z)=>{t=limpio(t.trim());if(t.length<3)return null;const I=indice(),P=t.split(/\s+/).filter(w=>w.length>2&&!/^(del|las|los|una|the|mas|cerca|cercan[oa])$/.test(w));if(!P.length)return null;let m=null,b=1e9;for(const c of I){const n=limpio(c.nombre+' '+(c.mas&&c.mas!=='sitio'?c.mas:''));if(!P.every(w=>n.includes(w)))continue;const v=Math.abs(limpio(c.nombre).length-t.length)*25+Math.hypot(c.x-x,c.z-z)*.35-(c.icono||c.mas==='sitio'?250:0);if(v<b){b=v;m=c}}return m};
 const paso=dt=>{if(!vuelo)return false;const v=vuelo;v.t=Math.min(1,v.t+dt/v.dur);const s=v.t*v.t*(3-2*v.t);
  muneco.position.lerpVectors(v.desde,v.hasta,s);muneco.position.y+=Math.sin(Math.PI*s)*v.alto;muneco.rotation.set(Math.sin(Math.PI*s)*1.2,Math.atan2(v.dir.x,v.dir.z),0);cuerpo.userData.animar(dt,0,.5);muneco.scale.setScalar(1+Math.sin(Math.PI*s)*5);
  const atras=16+Math.sin(Math.PI*s)*60,meta=muneco.position.clone().addScaledVector(v.dir,-atras);meta.y+=8+Math.sin(Math.PI*s)*25;
  camara.position.lerpVectors(v.cam,meta,Math.min(1,v.t*4));camara.lookAt(muneco.position);
  if(v.t>=1){vuelo=null;muneco.visible=false;controles.enabled=true;controles.target.copy(v.hasta);camara.position.copy(v.hasta).addScaledVector(v.dir,-45);camara.position.y+=35;controles.update();pasear(true);mirar(v.c.yaw);if(v.c.exacto)v.c.exacto()}
  return true};return vaya}
