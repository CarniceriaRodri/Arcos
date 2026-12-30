/* Pase de invitado: abre la versión jugable durante 24 horas, contadas desde la primera vez que cada persona abre su enlace.
   La cuenta se guarda en su navegador: es una cortesía, no una cerradura (la web del juego es pública). Con #crear se preparan los enlaces. */
(() => {
const DIA = 864e5, $ = i => document.getElementById(i), Q = new URLSearchParams(location.search);
const limpio = t => (t || '').replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);
const muestra = i => { for (const s of ['vale', 'fin', 'crear']) $(s).hidden = s !== i; };

if (location.hash === '#crear') {
  muestra('crear');
  $('manda').onclick = async () => {
    const n = limpio($('nombre').value), u = new URL(location.href.split(/[?#]/)[0]);
    if (n) u.searchParams.set('para', n);
    const url = u.href, text = `${n ? n + ', tienes' : 'Tienes'} 24 horas para pasear por Arcos en 3D:`;
    $('sale').textContent = url;
    if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(`${text} ${url}`); $('sale').textContent = `Enlace copiado: ${url}`; } catch (e) { /* se queda a la vista para copiarlo a mano */ }
  };
  addEventListener('hashchange', () => location.reload());
  return;
}

const nombre = limpio(Q.get('para')), CLAVE = 'arcos-pase:' + nombre.toLowerCase();
/* d: cuándo lo abrió; u: la última hora vista, para que atrasar el reloj del móvil no dé más tiempo */
let P = null;
try { P = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) {}
if (!P || !Number.isFinite(P.d) || !Number.isFinite(P.u)) P = { d: Date.now(), u: Date.now() };
const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(P)); } catch (e) {} };
const falta = () => { P.u = Math.max(P.u, Date.now()); return P.d + DIA - P.u; };
guarda();

const dos = n => String(n).padStart(2, '0');
let marco = null, fin = false, vez = 0;
const acaba = () => { fin = true; if (marco) { marco.remove(); marco = null; } $('queda').hidden = true; $('hoja').hidden = false; muestra('fin'); guarda(); };
const pinta = () => {
  if (fin) return;
  const ms = falta(); if (ms <= 0) return acaba();
  const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
  $('reloj').textContent = `${dos(h)}:${dos(m)}:${dos(s % 60)}`;
  $('queda').textContent = h ? `⏳ ${h} h ${dos(m)} min` : m ? `⏳ ${m} min` : `⏳ ${s} s`;
  $('queda').classList.toggle('poco', s <= 600);
  if (vez++ % 20 === 0) guarda();
};
if (nombre) $('saludo').textContent = `${nombre}, tienes 24 horas en Arcos`;
{ const f = new Date(P.d + DIA), hora = f.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }); $('hasta').textContent = `Hasta ${f.toDateString() === new Date().toDateString() ? 'hoy' : 'mañana'} a las ${hora}`; }
muestra('vale'); pinta(); setInterval(pinta, 1000);
document.addEventListener('visibilitychange', () => { pinta(); guarda(); });

$('entrar').onclick = () => {
  if (falta() <= 0) return acaba();
  marco = document.createElement('iframe'); marco.title = 'Arcos 3D'; marco.src = '../';
  marco.allow = 'fullscreen; autoplay; geolocation; microphone; camera; gyroscope; accelerometer; clipboard-write; web-share; screen-wake-lock';
  document.body.append(marco); $('hoja').hidden = true; $('queda').hidden = false; marco.focus();
};
})();
