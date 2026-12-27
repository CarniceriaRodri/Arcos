/* Barra de progreso de la carga del mapa. paso() deja pintar la pantalla antes de seguir. */
export function paso(p,texto){const c=document.querySelector('#carga');if(!c)return Promise.resolve();
 c.querySelector('i').style.width=p+'%';c.querySelector('b').textContent=p+' %';c.querySelector('span').textContent=texto;
 return new Promise(r=>{const fin=()=>r();requestAnimationFrame(()=>setTimeout(fin,0));setTimeout(fin,300)})}
export function listo(){const c=document.querySelector('#carga');if(c){c.style.opacity=0;setTimeout(()=>c.remove(),600)}}
