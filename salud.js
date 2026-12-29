/* Para que el juego aguante: descargas con reintentos, caché entre visitas y vuelta al mismo sitio si el móvil se queda sin memoria para la pantalla. */
/* tres intentos, esperando cada vez un poco más; un 404 no se reintenta */
export async function trae(url,veces=3){for(let i=1;;i++){try{const r=await fetch(url);if(r.ok||r.status===404||i>=veces)return r}catch(e){if(i>=veces)throw e}await new Promise(r=>setTimeout(r,500*2**i))}}
const K='arcos-vuelve';
/* de dónde se venía si la pantalla se perdió hace menos de dos minutos */
export function vuelta(){try{const v=JSON.parse(sessionStorage.getItem(K));sessionStorage.removeItem(K);return v&&Date.now()-v.t<120000?v:null}catch(e){return null}}
export function vigilaPantalla({lienzo,donde}){let veces=0;try{veces=+sessionStorage.getItem(K+'-n')||0}catch(e){}
 lienzo.addEventListener('webglcontextlost',e=>{e.preventDefault();const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;padding:26px;background:#14202c;color:#fff;font:600 16px/1.45 system-ui';
  d.textContent='El móvil se ha quedado sin memoria para la imagen. Vuelvo a cargar Arcos en el mismo sitio…';document.body.append(d);
  try{sessionStorage.setItem(K,JSON.stringify({...donde(),t:Date.now()}));sessionStorage.setItem(K+'-n',veces+1)}catch(x){}
  if(veces<3)setTimeout(()=>location.reload(),1400);else{d.textContent='El móvil se queda sin memoria una y otra vez. Cierra otras aplicaciones y pulsa el botón.';const b=document.createElement('button');b.textContent='Volver a entrar';b.style.cssText='padding:14px 24px;border:0;border-radius:24px;background:#f0a63a;font:700 16px system-ui';b.onclick=()=>{try{sessionStorage.removeItem(K+'-n')}catch(x){}location.reload()};d.append(b)}})}
/* lo ya descargado se queda en el móvil; al publicar una versión nueva solo se baja lo que ha cambiado (sw.js) */
export function guardaDescargas(){const v=window.VERSION;if(!('serviceWorker'in navigator)||location.protocol!=='https:'||!v||v.n==='local')return;navigator.serviceWorker.register('./sw.js').catch(()=>{})}
