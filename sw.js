/* Caché entre visitas. Cada fichero se guarda con la huella de su contenido (huellas.json, que se genera al publicar): mientras no cambie, no se vuelve a bajar;
   si cambia, se baja solo ese. Las páginas se piden siempre a la red, así que nunca se queda nadie en una versión vieja. */
const CAJA='arcos-'+new URL(self.registration.scope).pathname,RAIZ=self.registration.scope;let H=null;
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function huellas(nuevas){const c=await caches.open(CAJA);if(nuevas){try{const r=await fetch(RAIZ+'huellas.json',{cache:'no-cache'});if(r.ok){await c.put(RAIZ+'huellas.json',r.clone());H=await r.json();limpia(c)}}catch(e){}}if(!H){const r=await c.match(RAIZ+'huellas.json');H=r?await r.json():{}}return H}
/* fuera lo que ya no se usa */
async function limpia(c){for(const q of await c.keys()){const u=new URL(q.url),h=u.searchParams.get('huella');if(h&&H[decodeURI(u.href.split('?')[0].slice(RAIZ.length))]!==h)c.delete(q)}}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||q.headers.has('range')||!u.href.startsWith(RAIZ))return;const r=decodeURI(u.href.split(/[?#]/)[0].slice(RAIZ.length));if(r.startsWith('pruebas/')||r==='huellas.json'||r==='sw.js')return;
 if(q.mode==='navigate'){e.respondWith((async()=>{const l=huellas(true);try{const p=await fetch(q);const c=await caches.open(CAJA);if(p.ok&&(r===''||r==='index.html'))c.put(RAIZ+'index.html',p.clone());await l;return p}catch(x){const p=await(await caches.open(CAJA)).match(RAIZ+'index.html');if(p)return p;throw x}})());return}
 e.respondWith((async()=>{const h=(await huellas(false))[r];if(!h)return fetch(q);const c=await caches.open(CAJA),k=RAIZ+encodeURI(r)+'?huella='+h,ya=await c.match(k);if(ya)return ya;const p=await fetch(q.url,{cache:'no-cache'});if(p.ok&&p.status===200)e.waitUntil(c.put(k,p.clone()).catch(()=>{}));return p})())});
