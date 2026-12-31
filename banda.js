/* Banda sonora: suena por momentos, no de fondo todo el rato. Este fichero mira dónde está el personaje, qué tiene delante y qué luz hay, y decide si toca
   música, cuál y a qué volumen. Entre una pieza y otra vuelve el sonido del pueblo; y mientras suena, música y ambiente se van turnando el primer plano.
   No se baja nada hasta que hace falta. Las piezas salen de seis temas del autor y de tres composiciones propias (ver audio/CREDITOS.txt). */
const PIEZAS={atardecer:155,atardecer2:76,mirador:164,mirador2:153,recorrido:186,vuelo:90,noche:154,noche2:156,calma:120,lluvia:92,intriga:97};
/* cada momento: piezas entre las que va cambiando, lo que manda, lo que hay que aguantar para que entre, entrada, salida, aguante al dejar de cumplirse y volumen */
const MOMENTOS={
 intriga:{p:['intriga'],n:6,t:1.5,en:1.2,sal:3.5,ag:5,v:.8,pausa:0,otra:20},
 vuelo:{p:['vuelo','atardecer2'],n:5,t:3,en:2.5,sal:4,ag:9,v:1,pausa:20,otra:240},
 atardecer:{p:['atardecer','atardecer2','mirador2'],n:4,t:2.5,en:4,sal:7,ag:22,v:1,pausa:12,otra:200},
 sitio:{p:['mirador','mirador2','calma','atardecer2'],n:3,t:3,en:5,sal:7,ag:40,v:.85,pausa:45,otra:300},
 recorrido:{p:['recorrido','mirador','calma','mirador2'],n:2,t:2,en:6,sal:6,ag:60,v:.72,pausa:90,otra:420},
 lluvia:{p:['lluvia','noche2'],n:2,t:14,en:6,sal:6,ag:20,v:1,pausa:70,otra:300},
 noche:{p:['noche','noche2','lluvia'],n:1,t:30,en:7,sal:7,ag:30,v:.7,pausa:110,otra:420},
 casa:{p:['calma','noche2','noche'],n:1,t:45,en:7,sal:3,ag:2,v:.42,pausa:150,otra:480},
 mapa:{p:['mirador2','recorrido','mirador'],n:1,t:12,en:6,sal:4,ag:3,v:.6,pausa:80,otra:420}};
/* sitios con nombre: [x, z, radio] */
export const EMBLEMAS=[['Cabildo',318,560,42],['Castillo',246,532,34],['Boticas',405,566,20],['Mayorazgo',507,640,24],['San Pedro',513,672,24],['Abades',596,774,30],['Belén',196,446,24],['Puente de San Miguel',1007,1308,70],['Presa',1283,181,75],['La Playita',2288,-1432,90]];
const NIVEL=.5;
export function banda(audio,{estado}){
 let modo=1;try{const v=localStorage.getItem('arcos-musica');if(v!==null)modo=+v}catch(e){}
 let M={u:[],s:{}};try{M={...M,...JSON.parse(localStorage.getItem('arcos-banda')||'{}')}}catch(e){}const guarda=()=>{try{localStorage.setItem('arcos-banda',JSON.stringify(M))}catch(e){}};
 let frente=.6,visto=null;
 const pistas={},cumple={},ult={};let ya=null,callado=25,T=0,tic=0,ola=Math.random()*6,baja=1,quien=null,fallo=0;const ruta=[];
 const pista=n=>{if(pistas[n])return pistas[n];const ac=audio.ctx,a=new Audio('audio/banda/'+n+'.ogg');a.preload='auto';const g=ac.createGain();g.gain.value=0;ac.createMediaElementSource(a).connect(g);g.connect(audio.musica);const q=pistas[n]={n,a,g,fin:0,sale:0};a.addEventListener('ended',()=>{if(ya&&ya.q===q)acaba(0)});a.addEventListener('error',()=>{fallo=T+120;if(ya&&ya.q===q)acaba(0);delete pistas[n]});return q};
 /* la que lleva más tiempo sin sonar entre las del momento; nunca una de las dos últimas si hay otra */
 const elige=k=>{const P=MOMENTOS[k].p,o=n=>M.u.lastIndexOf(n);return[...P].sort((a,b)=>o(a)-o(b)||P.indexOf(a)-P.indexOf(b))[0]};
 const acaba=seg=>{if(!ya)return;const{q,k}=ya,t=audio.ctx.currentTime;q.g.gain.cancelScheduledValues(t);if(seg){q.g.gain.setTargetAtTime(0,t,seg/3.2);q.sale=T+seg*1.25}else{q.a.pause();q.g.gain.value=0}
  /* si se corta a medias, dentro de un rato puede seguir por donde iba */q.deja=seg&&q.a.duration-q.a.currentTime>30?{t:T,k}:null;ult[k]=T;callado=MOMENTOS[k].pausa*(.8+Math.random()*.5);ya=null};
 const empieza=k=>{const m=MOMENTOS[k];let n=null;for(const x in pistas){const d=pistas[x].deja;if(d&&d.k===k&&T-d.t<150)n=x}const sigue=!!n;n=n||elige(k);if(ya)acaba(3);const q=pista(n);if(!sigue)try{q.a.currentTime=0}catch(e){}q.sale=0;q.deja=null;M.u=M.u.filter(x=>x!==n).concat(n);guarda();
  const g=q.g.gain,t=audio.ctx.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(Math.max(.0001,g.value),t);ya={q,k,t0:T,fuera:0,en:m.en};const r=q.a.play();if(r)r.catch(()=>{if(ya&&ya.q===q){ya=null;callado=8}})};
 /* ¿qué se cumple ahora? */
 function mira(s,dt){const c={};if(!s.ocupado){
   if(s.peligro)c.intriga=1;if(s.vuela>18)c.vuelo=1;
   if(s.anda&&!s.lluvia){if(s.solBajo&&s.alSol>.86&&s.despejado)c.atardecer=1;
    const e=EMBLEMAS.find(e=>Math.hypot(e[1]-s.x,e[2]-s.z)<e[3]);if(e&&!ruta.some(r=>r.n===e[0]&&T-r.t<240))ruta.push({n:e[0],t:T});while(ruta.length&&T-ruta[0].t>600)ruta.shift();
    /* en cada sitio, una vez; y también donde se abre una buena vista aunque no tenga nombre */if(e&&!s.coche&&T-(ult['@'+e[0]]??-1e9)>900){c.sitio=1;quien='@'+e[0]}else if(s.vista>.55&&!s.coche&&T-(ult['@vista']??-1e9)>700){c.sitio=1;quien='@vista'}else if(ya&&ya.k==='sitio'&&(e||s.vista>.35))c.sitio=1;
    if(new Set(ruta.map(r=>r.n)).size>1||s.coche&&s.vel>7&&s.verde>.55)c.recorrido=1}
   if(s.lluvia&&(s.anda||s.casa))c.lluvia=1;if(s.noche&&s.anda&&!s.lluvia)c.noche=1;if(s.casa&&!s.lluvia)c.casa=1;if(s.mapa)c.mapa=1}
  for(const k in MOMENTOS)cumple[k]=c[k]?(cumple[k]||0)+dt:0;return c}
 const api={get modo(){return modo},set modo(v){modo=v;try{localStorage.setItem('arcos-musica',v)}catch(e){}if(!v&&ya)acaba(1.2);if(v)callado=Math.min(callado,6)},
  /* para el ambiente: cuánto se aparta mientras suena la música */get aparta(){return ya?1-.42*Math.min(1,(T-ya.t0)/ya.en)*(.5+.5*frente):1},
  get suena(){return ya&&{pieza:ya.q.n,momento:ya.k,va:ya.q.a.currentTime,vol:ya.q.g.gain.value,parada:ya.q.a.paused}},get cumple(){return{...cumple}},get callado(){return callado},get visto(){return visto},ya:k=>empieza(k),calla:()=>acaba(1),get recuerdo(){return M},
  /* frase corta: suena encima, una vez */frase(n){if(!modo||!audio.encendido||!audio.ctx)return;const q=pista(n);q.g.gain.cancelScheduledValues(audio.ctx.currentTime);q.g.gain.value=NIVEL*(modo===1?1:.5);q.sale=0;try{q.a.currentTime=0}catch(e){}const r=q.a.play();if(r)r.catch(()=>{})},
  cuadro(dt){if(!audio.ctx||audio.ctx.state!=='running')return;T+=dt;if(!modo||!audio.encendido){if(ya)acaba(1);for(const n in pistas){const q=pistas[n];if(q.sale&&T>q.sale){q.a.pause();q.sale=0}}return}
   if((tic+=dt)>.4){const d=tic;tic=0;const s=visto=estado(),c=mira(s,d);callado-=d;baja=s.hablan?.38:1;
    if(ya){const m=MOMENTOS[ya.k];ya.fuera=c[ya.k]?0:ya.fuera+d;if(s.ocupado)acaba(1.6);else if(ya.fuera>m.ag)acaba(m.sal);else{/* algo más importante la releva */const o=Object.keys(MOMENTOS).filter(k=>c[k]&&cumple[k]>MOMENTOS[k].t&&MOMENTOS[k].n>m.n+(ya.k==='recorrido'?0:1)&&T-(ult[k]??-1e9)>MOMENTOS[k].otra).sort((a,b)=>MOMENTOS[b].n-MOMENTOS[a].n)[0];if(o){empieza(o);if(o==='sitio'&&quien)ult[quien]=T}}}
    else if(T>fallo){const o=Object.keys(MOMENTOS).filter(k=>c[k]&&cumple[k]>MOMENTOS[k].t&&(callado<0||MOMENTOS[k].n>3&&callado<60&&T>8)&&T-(ult[k]??-1e9)>MOMENTOS[k].otra).sort((a,b)=>MOMENTOS[b].n-MOMENTOS[a].n)[0];if(o){empieza(o);if(o==='sitio'&&quien)ult[quien]=T}}}
   /* la ola: casi un minuto de ida y vuelta entre la música delante y el pueblo delante */
   ola+=dt*2*Math.PI/54;frente=.5+.5*Math.sin(ola);
   if(ya){const m=MOMENTOS[ya.k],e=Math.min(1,(T-ya.t0)/ya.en),v=NIVEL*m.v*(modo===1?1:.5)*baja*(ya.k==='intriga'||ya.k==='vuelo'?1:.58+.42*frente)*e*e*(3-2*e);ya.q.g.gain.setTargetAtTime(v,audio.ctx.currentTime,.35)}
   for(const n in pistas){const q=pistas[n];if(q.sale&&T>q.sale){q.a.pause();q.sale=0}}}};
 return api}
