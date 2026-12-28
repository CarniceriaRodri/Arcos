/* Dos versiones en la misma web: la jugable (raíz) y la de pruebas (/pruebas/). La de pruebas guarda la partida aparte: nada de lo que se haga
   en ella toca los personajes, la casa ni las amistades de la jugable. La primera vez empieza con una copia de lo que hubiera. */
(function(){var P=/\/pruebas\//.test(location.pathname);window.VERSION={pruebas:P,n:'__VERSION__'.indexOf('__')===0?'local':'__VERSION__'};if(!P)return;
 var S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem,K='pruebas:',L;try{L=window.localStorage}catch(e){return}
 try{if(!g.call(L,K+'copiado')){for(var i=0,k,l=[];i<L.length;i++){k=L.key(i);if(k.indexOf(K)!==0)l.push(k)}l.forEach(function(k){s.call(L,K+k,g.call(L,k))});s.call(L,K+'copiado','1')}}catch(e){}
 S.getItem=function(k){return g.call(this,this===L?K+k:k)};S.setItem=function(k,v){return s.call(this,this===L?K+k:k,v)};S.removeItem=function(k){return r.call(this,this===L?K+k:k)};
 var m=document.createElement('meta');m.name='robots';m.content='noindex';document.head.appendChild(m);document.title='PRUEBAS · '+document.title;
 addEventListener('DOMContentLoaded',function(){var b=document.createElement('div');b.textContent='🛠 PRUEBAS';b.title='Versión de pruebas '+window.VERSION.n;b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:env(safe-area-inset-top,0);z-index:60;padding:2px 12px 3px;border-radius:0 0 10px 10px;background:#c0398a;color:#fff;font:700 11px system-ui;letter-spacing:.4px;pointer-events:none;opacity:.92';document.body.appendChild(b)})})();
