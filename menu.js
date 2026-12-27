/* Menú principal: una botonera limpia abajo, un panel con todo lo demás y una salida clara.
   Los botones antiguos siguen existiendo por dentro; el panel los acciona. */
const CSS=`
#hud h1{font-size:16px;letter-spacing:.3px;margin:6px 0 0}#hud small,#hud .pill,#tools,#elegir,#audio,body.walking #hud h1{display:none!important}
.vidrio,#menu,#buscar,#walk,#coger,#walkExit{background:rgba(16,30,42,.62)!important;backdrop-filter:blur(14px) saturate(1.3);-webkit-backdrop-filter:blur(14px) saturate(1.3);border:1px solid rgba(255,255,255,.18)!important;box-shadow:0 4px 18px rgba(0,0,0,.28)}
/* a mano del pulgar: ☰ en la esquina de abajo a la derecha y el muñeco justo encima */
#menu{position:absolute;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:8;width:56px;height:56px;padding:0;border-radius:28px;font-size:23px;line-height:1}
#barra{position:absolute;left:12px;right:78px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:6;display:flex;gap:10px;justify-content:center;pointer-events:none}#barra>*{position:static!important;margin:0}
#walk{flex:0 1 230px;white-space:nowrap;height:56px;font-size:17px;font-weight:650;border-radius:28px;background:linear-gradient(180deg,#f0a63a,#d9822b)!important;color:#1d1206;border-color:#ffffff66!important}
#barra #buscar,#coger{width:56px;height:56px;padding:0;border-radius:28px;font-size:23px;flex:none;color:#fff}#coger{right:12px!important;top:auto!important;bottom:calc(82px + env(safe-area-inset-bottom));z-index:6!important}body.walking #barra{display:none}
body.walking #recupera{top:auto;right:17px;bottom:calc(178px + env(safe-area-inset-bottom))}body.walking #saltar{right:12px;bottom:calc(92px + env(safe-area-inset-bottom))}
body:not(.walking) #bottom{bottom:calc(84px + env(safe-area-inset-bottom));right:78px;justify-content:center}body:not(.walking) #status{display:none}#help{background:rgba(16,30,42,.55);border-radius:16px;transition:opacity .8s;text-align:center}#help.visto{opacity:0}
body.walking #bottom{bottom:auto;top:calc(12px + env(safe-area-inset-top));left:70px;right:70px;flex-direction:column;align-items:center;gap:8px}body.walking #status{order:-1;font-size:13px;font-weight:600;background:#f4f1e8;color:#1f3f7a;border:2px solid #2f5aa8;border-radius:8px;padding:6px 12px;text-shadow:none;max-width:100%;text-align:center}body.walking #help{max-width:100%}
#walkExit{left:12px!important;top:calc(10px + env(safe-area-inset-top))!important;width:46px;height:46px;padding:0;border-radius:23px;font-size:19px}
#panel{position:fixed;inset:0;z-index:12;display:none;align-items:flex-end;justify-content:center;background:rgba(6,12,18,.45)}#panel.abierto{display:flex}
#panel .hoja{width:min(460px,100%);max-height:88vh;overflow:auto;padding:10px 18px calc(20px + env(safe-area-inset-bottom));border-radius:26px 26px 0 0;background:rgba(17,30,42,.94);color:#fff;animation:sube-hoja .26s ease-out;box-shadow:0 -10px 40px #0008}@keyframes sube-hoja{from{transform:translateY(60px);opacity:0}}
#panel .asa{width:42px;height:5px;border-radius:3px;background:#ffffff44;margin:2px auto 12px}#panel h2{font-size:12px;font-weight:600;letter-spacing:.6px;text-transform:uppercase;color:#ffffff99;margin:16px 2px 8px}#panel .fila{display:grid;gap:8px}
#panel button{border-radius:16px;padding:12px 6px;background:#ffffff14;border:1px solid #ffffff1f;color:#fff;font-size:13px;line-height:1.25}#panel button b{display:block;font-size:23px;font-weight:400;margin-bottom:4px}#panel button.puesto{background:#f0a63a;color:#1d1206;border-color:#f0a63a;font-weight:650}
#panel .salir{width:100%;margin-top:18px;padding:15px;font-size:16px;font-weight:650;background:#b3372d;border-color:#ffffff33}#panel .pie{font-size:11px;color:#ffffff88;margin-top:14px;line-height:1.5}#panel .pie a{color:inherit}
#adios{position:fixed;inset:0;z-index:30;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;padding:28px;color:#fff;background:linear-gradient(#22384c,#b5673a 78%,#e6a45c)}body.fuera #adios{display:flex}#adios h2{font-size:28px;margin:0}#adios p{margin:0;opacity:.9;max-width:300px;line-height:1.5}#adios button{padding:15px 26px;border-radius:28px;font-size:16px;font-weight:650;background:#fff;color:#33200f;border:0}
body.walking #buscar{display:none}`;
export function menu({calidad,recuperar,luz,horas,audio,personaje,elegir,paseando,salirPaseo,estado}){
 const D=document,$=q=>D.querySelector(q),st=D.createElement('style');st.textContent=CSS;D.head.append(st);
 const barra=D.createElement('div');barra.id='barra';$('#walk').textContent='🚶 Pasear por Arcos';$('#buscar').textContent='🔎';$('#buscar').title='Buscar calle';barra.append($('#buscar'),$('#walk'));D.body.append(barra,$('#coger'));
 $('#walkExit').textContent='✕';$('#walkExit').title='Salir del paseo';
 const b=D.createElement('button');b.id='menu';b.textContent='☰';b.title='Menú';D.body.append(b);
 const panel=D.createElement('div');panel.id='panel';panel.innerHTML='<div class="hoja"><div class="asa"></div></div>';D.body.append(panel);const hoja=panel.firstChild;
 const grupo=(t,n)=>{const h=D.createElement('h2');h.textContent=t;const f=D.createElement('div');f.className='fila';f.style.gridTemplateColumns=`repeat(${n},1fr)`;hoja.append(h,f);return f},boton=(f,i,t,al)=>{const q=D.createElement('button');q.innerHTML=`<b>${i}</b>${t}`;q.onclick=()=>al(q);f.append(q);return q};
 const marcas=[],marcar=()=>marcas.forEach(m=>m());
 const fh=grupo('Hora del día',horas.length);for(const[k,t]of horas){const[i,...r]=t.split(' '),q=boton(fh,i,r.join(' '),()=>{luz.poner(k);marcar()});marcas.push(()=>q.classList.toggle('puesto',luz.hora===k))}
 const fp=grupo('Paseo',3);for(const[k,i,t]of[['hombre','👨','Hombre'],['mujer','👩','Mujer']]){const q=boton(fp,i,t,()=>{elegir(k);marcar()});marcas.push(()=>q.classList.toggle('puesto',personaje()===k))}
 {const q=boton(fp,'🔊','Sonido',()=>{audio.alternar();marcar()});marcas.push(()=>{q.firstChild.textContent=audio.encendido?'🔊':'🔇';q.classList.toggle('puesto',audio.encendido)})}
 const fq=grupo('Imagen',4);for(const[k,i,t]of[['auto','✨','Automática'],['fluida','⚡','Más fluida'],['bonita','💎','Más bonita']]){const q=boton(fq,i,t,()=>{calidad.elegir(k);marcar()});marcas.push(()=>q.classList.toggle('puesto',calidad.modo===k))}
 {const q=boton(fq,'🎯','Recuperar vista',()=>{cerrar();recuperar()});marcas.push(()=>q.style.opacity=paseando()?1:.4)}
 const fi=grupo('Ir a',4),fuera=f=>()=>{cerrar();if(paseando())salirPaseo();f()};boton(fi,'🔎','Buscar calle',()=>{cerrar();if(paseando())salirPaseo();$('#buscar').click()});boton(fi,'🏛','Torre',fuera(()=>$('#towerView').click()));boton(fi,'🛩','Vista aérea',fuera(()=>$('#map').click()));boton(fi,'📷','Fotos',fuera(()=>$('#photos').click()));
 const s=D.createElement('button');s.className='salir';hoja.append(s);const pie=D.createElement('div');pie.className='pie';hoja.append(pie);
 marcas.push(()=>{s.textContent=paseando()?'✕  Salir del paseo':'⏻  Salir de Arcos 3D';pie.innerHTML=`${estado()}<br>LiDAR PNOA © IGN/CNIG · Catastro © DG del Catastro · © OpenStreetMap · <a href="audio/CREDITOS.txt" target="_blank">Sonidos: Wikimedia Commons</a> · <a href="gente/LICENCIA.txt" target="_blank">Personas: Microsoft Rocketbox (MIT)</a>`});
 const adios=D.createElement('div');adios.id='adios';adios.innerHTML='<h2>Hasta pronto 👋</h2><p>Arcos te espera. Ya puedes cerrar esta pestaña; el mapa ha dejado de gastar batería.</p><button>Volver a entrar</button>';D.body.append(adios);
 const salirDelTodo=()=>{cerrar();audio.callar(true);D.body.classList.add('fuera');setTimeout(()=>{try{window.close()}catch(e){}},50)};adios.querySelector('button').onclick=()=>{D.body.classList.remove('fuera');audio.callar(false)};
 s.onclick=()=>{if(paseando()){cerrar();salirPaseo()}else salirDelTodo()};
 /* el botón «atrás» del móvil: cierra el panel, sale del paseo y, en el mapa, sale de la página como siempre */
 let marca=false;const apuntar=()=>{if(!marca){marca=true;try{history.pushState({arcos:1},'')}catch(e){}}},abierto=()=>panel.classList.contains('abierto');
 addEventListener('popstate',()=>{marca=false;if(abierto()){panel.classList.remove('abierto');if(paseando())apuntar()}else if(paseando())salirPaseo()});
 function cerrar(){panel.classList.remove('abierto')}
 b.onclick=()=>{marcar();panel.classList.add('abierto');apuntar()};panel.onclick=e=>{if(e.target===panel)cerrar()};{let y0=null;hoja.addEventListener('touchstart',e=>{y0=hoja.scrollTop<=0?e.touches[0].clientY:null},{passive:true});hoja.addEventListener('touchend',e=>{if(y0!==null&&e.changedTouches[0].clientY-y0>90)cerrar()},{passive:true})}
 addEventListener('keydown',e=>{if(e.key==='Escape'){if(abierto())cerrar();else if(paseando())salirPaseo()}});
 /* al dejar la página en segundo plano, silencio */
 D.addEventListener('visibilitychange',()=>audio.callar(D.hidden||D.body.classList.contains('fuera')));
 /* la ayuda se lee una vez y se retira; vuelve cuando cambia el texto */
 const ay=$('#help');let tm=0;const enseña=()=>{ay.classList.remove('visto');clearTimeout(tm);tm=setTimeout(()=>ay.classList.add('visto'),6500)};new MutationObserver(enseña).observe(ay,{childList:true,characterData:true,subtree:true});enseña();
 new MutationObserver(()=>{if(paseando())apuntar()}).observe(D.body,{attributes:true,attributeFilter:['class']})}
