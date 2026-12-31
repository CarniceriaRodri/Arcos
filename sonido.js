/* Motor: grabaciones libres (ver audio/CREDITOS.txt). El resto de efectos se generan en el móvil. */
export function sonido(){
 let ac=null,master,efectos,musicaG,banda=null,motorF,motorG,cocheG,ruidoB,on=true;
 const capas={},suelto={},trafico=[],motos=[];let arr=null,mezcla=0,mezclaT=10;let dentroG,cabinaG,claxon=null,ultimoPito=-9;
 try{on=localStorage.getItem('sonido')!=='0'}catch(e){}
 const iniciar=()=>{if(ac){if(ac.state==='suspended')ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
  master=ac.createGain();master.gain.value=on?1:0;master.connect(ac.destination);efectos=ac.createGain();efectos.gain.value=.8;efectos.connect(master);musicaG=ac.createGain();musicaG.connect(master);
    ruidoB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=ruidoB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  traer=n=>fetch('audio/'+n+'.ogg').then(r=>r.arrayBuffer()).then(b=>new Promise((si,no)=>ac.decodeAudioData(b,si,no)));
  /* motor desde fuera: tres regímenes del coche y tres de la moto, que se funden según las revoluciones. El número es el tono original de cada bucle */
  motorF=ac.createBiquadFilter();motorF.type='lowpass';motorF.frequency.value=2500;motorG=ac.createGain();motorG.gain.value=0;motorF.connect(motorG);motorG.connect(efectos);
  for(const[n,f0]of[['fuera_bajo',29],['fuera_medio',50],['fuera_alto',70],['moto_ralenti',1],['moto_medio',1],['moto_alto',1]])traer(n).then(b=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g);g.connect(motorF);s.start();capas[n]={s,g,f0};if(n==='fuera_medio')for(let i=0;i<2;i++)voz(b,i*1.7);if(n==='moto_medio')voz(b,0)}).catch(e=>console.warn('sin sonido',n,e));
  /* desde dentro del coche: motor grabado en el habitáculo a tres regímenes, todos igualados a 50 Hz, y el rumor de la cabina */
  dentroG=ac.createGain();dentroG.gain.value=0;dentroG.connect(efectos);cabinaG=ac.createGain();cabinaG.gain.value=0;cabinaG.connect(efectos);
  for(const n of['dentro_bajo','dentro_medio','dentro_alto','cabina'])traer(n).then(b=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.connect(g);g.connect(n==='cabina'?cabinaG:dentroG);g.gain.value=n==='cabina'?1:0;s.start();suelto[n]={s,g}}).catch(e=>console.warn('sin sonido',n,e));
  for(const n of['bocina','puerta_abre','puerta_cierra','arranque','palanca','palanca2','arranque_moto','claxon_moto','pasos','nadar','casa_abre','casa_cierra'])traer(n).then(b=>suelto[n]=b).catch(e=>console.warn('sin sonido',n,e));
  const r=ac.createBufferSource();r.buffer=ruidoB;r.loop=true;const g=ac.createBiquadFilter();g.type='lowpass';g.frequency.value=380;cocheG=ac.createGain();cocheG.gain.value=0;r.connect(g);g.connect(cocheG);cocheG.connect(efectos);r.start()};
 /* voz de un vehículo que pasa por la calle: dos coches y la moto, cada uno por su lado */
 const voz=(b,en)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():null;s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=900;g.gain.value=0;s.connect(f);f.connect(g);if(p){g.connect(p);p.connect(efectos)}else g.connect(efectos);s.start(0,en);const v={s,f,g,p};(b.duration<3?motos:trafico).push(v)};
 const tono=(f0,f1,dur,vol,tipo='sine',cuando=0,salida=efectos)=>{if(!ac)return;const t=ac.currentTime+cuando,o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(salida);o.start(t);o.stop(t+dur+.05)};
 const ruido=(frec,dur,vol,cuando=0)=>{if(!ac)return;const t=ac.currentTime+cuando,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruidoB;f.type='lowpass';f.frequency.value=frec;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(efectos);s.start(t,Math.random()*.5,dur)};
 /* suena una vez, con volumen, tono y lado */
 const toca=(n,vol=1,tono_=1,lado=0,cuando=0,sordo=0)=>{if(!ac||!on||!suelto[n]||vol<.01)return null;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=suelto[n];s.playbackRate.value=tono_;g.gain.value=vol;if(sordo){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=sordo;s.connect(f);f.connect(g)}else s.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,lado));g.connect(p);p.connect(efectos)}else g.connect(efectos);s.start(ac.currentTime+cuando);return{s,g}};
 /* Ambiente: tres grabaciones largas que se oyen por ratos. En el pueblo se turnan la calle y los pájaros; en el campo, la del campo. Entre rato y rato, silencio.
    Se leen sobre la marcha (no se guardan enteras en memoria) y solo se piden cuando hacen falta. */
 const FONDO={calle:['ambiente',.34],pajaros:['pajaros_campo',.62],campo:['campo',.42],lago:['lago',.5],nochePueblo:['noche_pueblo',.58],nocheCampo:['noche_campo',.18]},pistas={};let rato=null,ratoT=2.5,turno=0,enCampo=false,cambio=0;
 const pista=n=>{if(pistas[n])return pistas[n];const a=new Audio('audio/'+FONDO[n][0]+'.ogg');a.loop=true;a.preload='auto';const g=ac.createGain();g.gain.value=0;ac.createMediaElementSource(a).connect(g);g.connect(efectos);a.addEventListener('loadedmetadata',()=>{a.currentTime=Math.random()*Math.max(0,a.duration-40)},{once:true});return pistas[n]={a,g,fin:0}};
 /* sonidos que no se turnan: suenan más o menos según dónde se esté. La orilla del lago crece al acercarse; de noche se funden el pueblo y el campo según las casas que haya alrededor */
 /* los grillos callan de vez en cuando: cada grabación lleva sus propios ratos, para que nunca paren a la vez que la otra por costumbre */
 const canto={nocheCampo:{si:true,t:30,v:1},nochePueblo:{si:true,t:48,v:1}},grillos=(n,dt)=>{const c=canto[n];if((c.t-=dt)<0){c.si=!c.si;c.t=c.si?22+Math.random()*34:7+Math.random()*13}c.v+=((c.si?1:n==='nochePueblo'?.12:0)-c.v)*Math.min(1,dt*(c.si?.7:1.6));return c.v};
 const fijo={};const constante=(dt,n,v)=>{fijo[n]=(fijo[n]||0)+(v-(fijo[n]||0))*Math.min(1,dt*.9);const x=fijo[n];if(x<.004&&!pistas[n])return;const p=pista(n);if(x>.004){p.fin=0;if(p.a.paused){const r=p.a.play();if(r)r.catch(()=>{})}p.g.gain.setTargetAtTime(on?FONDO[n][1]*x*(banda?banda.aparta:1):0,ac.currentTime,.25)}else{p.g.gain.setTargetAtTime(0,ac.currentTime,.4);if(!p.a.paused&&(p.fin+=dt)>5)p.a.pause()}};
 function ambiente(dt,{enCalle,lluvia,verde,noche,alba,coche,casas,lago}){const t=ac.currentTime;
  {const fuera=enCalle?coche*(lluvia?.35:1):0,p=Math.max(0,Math.min(1,casas));constante(dt,'lago',fuera*lago*(noche?.62:1));constante(dt,'nochePueblo',noche&&!lluvia?fuera*Math.sin(p*Math.PI/2)*grillos('nochePueblo',dt):0);constante(dt,'nocheCampo',noche&&!lluvia?fuera*Math.cos(p*Math.PI/2)*(1-.45*lago)*grillos('nocheCampo',dt):0)}
  /* de noche callan las grabaciones de día; junto al agua, los ratos de campo bajan */if(noche&&enCalle){rato=null;ratoT=4;enCampo=verde>.5}else{/* hace falta estar un momento en el campo, o fuera de él, para cambiar */const c=verde>(enCampo?.4:.62);if(c!==enCampo){if((cambio+=dt)>2){cambio=0;enCampo=c;rato=null;ratoT=Math.min(ratoT,1.2)}}else cambio=0}
  if(noche&&enCalle);else if(!enCalle||lluvia){rato=null;ratoT=Math.max(ratoT,2.5)}else if((ratoT-=dt)<0){if(rato){rato=null;ratoT=9+Math.random()*16}else{rato=enCampo?'campo':turno++%2||noche?(noche?'calle':'pajaros'):'calle';ratoT=(enCampo?40:24)+Math.random()*28;const p=pista(rato),r=p.a.play();if(r)r.catch(()=>{})}}
  for(const n in pistas){if(n in fijo)continue;const p=pistas[n],si=n===rato&&on;p.g.gain.setTargetAtTime(si?FONDO[n][1]*(banda?banda.aparta:1)*(1-.6*lago)*coche*(n==='pajaros'?(.6+.4*verde)*(alba?1.25:1):noche?.7:1):0,t,si?1.6:1.1);if(si)p.fin=0;else if(!p.a.paused&&(p.fin+=dt)>7)p.a.pause()}}
 let ultPaso=-1,ultBrazo=-1;const lluv={t:[],ult:-1};let traer=null;let marchaM=0,hz=50,antes=0,embrague=0;
 /* sonidos con sitio en el mundo: más flojos, más sordos y más tarde cuanto más lejos, por el lado que toca y con su cambio de tono si se acercan o se alejan. Se piden la primera vez que hacen falta */
 let oido=null;const pedidos={},pide=n=>{if(suelto[n]||pedidos[n]||!traer)return;pedidos[n]=1;traer(n).then(b=>suelto[n]=b).catch(e=>console.warn('sin sonido',n,e))};
 const situa=(p,cerca,lejos)=>{if(!oido||!p)return{d:0,v:1,lado:0,f:20000};const m=oido.matrixWorld.elements,dx=p.x-m[12],dy=p.y-m[13],dz=p.z-m[14],d=Math.hypot(dx,dy,dz)||.01,k=Math.max(0,1-d/lejos);return{d,v:cerca/(cerca+Math.max(0,d-cerca))*Math.min(1,k*2.5),lado:(dx*m[0]+dy*m[1]+dz*m[2])/Math.max(3,d)*.85,f:900+19000*Math.max(0,1-d/lejos)**2.2}};
 const api={iniciar,hay:n=>!!suelto[n],oye(c){oido=c},pide(l){for(const n of l)pide(n)},
  /* una vez */suena(n,p,{vol=1,tono=1,cerca=6,lejos=160,espera=0}={}){if(!ac||!on)return null;pide(n);const s=situa(p,cerca,lejos);if(s.v<.004)return null;if(suelto[n])return toca(n,vol*s.v,tono,s.lado,espera+Math.min(.5,s.d/340),s.f>15000?0:s.f);const t0=ac.currentTime;pedidos[n+'?']=pedidos[n+'?']||setTimeout(()=>{pedidos[n+'?']=0;if(suelto[n]&&ac.currentTime-t0<1.2)toca(n,vol*s.v,tono,s.lado,0,s.f)},450);return null},
  /* seguido: se le dice dónde está en cada cuadro */bucle(n,{cerca=6,lejos=160,vol=1}={}){let q=null,da=null,va=0,calla=0;return{pon(p,k=1,ritmo=1,dt=.016){if(!ac)return;const s=situa(p,cerca,lejos),v=on?vol*k*s.v:0,t=ac.currentTime;if(!q){if(v<.004)return;pide(n);if(!suelto[n])return;const b=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createStereoPanner?ac.createStereoPanner():null;b.buffer=suelto[n];b.loop=true;f.type='lowpass';f.frequency.value=s.f;g.gain.value=0;b.connect(f);f.connect(g);if(l){g.connect(l);l.connect(efectos)}else g.connect(efectos);b.start(0,Math.random()*suelto[n].duration*.8);q={b,f,g,l};da=null}
    const vr=da===null?0:Math.max(-60,Math.min(60,(s.d-da)/Math.max(.004,dt)));da=s.d;va+=(vr-va)*.12;q.b.playbackRate.setTargetAtTime(ritmo*343/(343+va),t,.08);q.g.gain.setTargetAtTime(v,t,.09);q.f.frequency.setTargetAtTime(s.f,t,.1);if(q.l)q.l.pan.setTargetAtTime(Math.max(-1,Math.min(1,s.lado)),t,.08);calla=v<.003?calla+dt:0;if(calla>3)this.quita()},
   quita(){if(!q)return;const t=ac.currentTime,b=q.b;q.g.gain.setTargetAtTime(0,t,.15);try{b.stop(t+1)}catch(e){}q=null;calla=0}}},
  get encendido(){return on},get ctx(){return ac},get salida(){return efectos},/* la banda sonora va por su propio camino */get musica(){return musicaG},set banda(b){banda=b},get banda(){return banda},get fondos(){return{...fijo,rato}},
  tapa(k){iniciar();if(efectos)efectos.gain.setTargetAtTime(.8*k,ac.currentTime,.25)},
  alternar(){on=!on;try{localStorage.setItem('sonido',on?'1':'0')}catch(e){}iniciar();if(master)master.gain.value=on?1:0;return on},
  /* silencio momentáneo, sin cambiar lo que haya elegido cada uno */
  callar(si){if(ac)si?ac.suspend():ac.resume()},
  golpe(f=1){ruido(500,.18,Math.min(1,.35+f*.07));tono(130,40,.2,.5)},
  /* bocina de otro coche: más floja cuanto más lejos, y cada uno con su tono; nunca una detrás de otra */
  pito(q={}){if(!ac||!q.ya&&ac.currentTime-ultimoPito<1.2)return;ultimoPito=ac.currentTime;const d=q.d||0,v=.55*Math.max(0,1-d/55)**1.5;const n=q.moto?'claxon_moto':'bocina';toca(n,v,q.tono||1,q.lado||0);if(q.doble)toca(n,v,q.tono||1,q.lado||0,.42)},
  /* claxon propio: suena mientras se mantiene pulsado; la bici lleva timbre */
  claxon(si,tipo='coche'){if(!si){if(claxon){const t=ac.currentTime,c=claxon;claxon=null;c.g.gain.setTargetAtTime(0,Math.max(t,c.t0+.16),.035);c.s.stop(Math.max(t,c.t0+.16)+.3)}return}iniciar();if(!on||claxon)return;
   if(tipo==='bici'){for(const k of[0,.13]){tono(2350,2300,.5,.13,'sine',k);tono(3520,3480,.35,.06,'sine',k)}return}
   const mo=tipo==='moto';claxon=toca(mo?'claxon_moto':'bocina',.75);if(claxon){claxon.t0=ac.currentTime;claxon.s.loop=true;claxon.s.loopStart=mo?.16:.16;claxon.s.loopEnd=mo?.31:.5}},
  /* un trueno al azar, nunca el mismo dos veces seguidas; lejos llega más flojo y más sordo */
  trueno(lejos=.3){if(!ac||!on||!lluv.t.length)return;let i;do i=Math.random()*lluv.t.length|0;while(lluv.t.length>1&&i===lluv.ult);lluv.ult=i;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+lejos*2.6;s.buffer=lluv.t[i];s.playbackRate.value=.9+Math.random()*.16;f.type='lowpass';f.frequency.value=(lluv.casa?700:lluv.coche?1500:9000)*(1-lejos*.75);g.gain.value=(1-lejos*.62)*(lluv.casa?.5:lluv.coche?.62:.8);s.connect(f);f.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.random()*1.4-.7;g.connect(p);p.connect(efectos)}else g.connect(efectos);s.start(t)},
  /* sonidos de casa: tonos sueltos y ruidos seguidos (ducha, sartén, tele) que se paran con la función que devuelven */
  nota(f0,f1,dur,vol,tipo,cuando){if(on)tono(f0,f1,dur,vol,tipo,cuando)},
  seguido(frec,q,vol,tipo='bandpass',temblor=0){if(!ac||!on)return()=>{};const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=ruidoB;s.loop=true;f.type=tipo;f.frequency.value=frec;f.Q.value=q;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.4);let l=null;if(temblor){l=ac.createOscillator();const k=ac.createGain();l.type='sawtooth';l.frequency.value=temblor;k.gain.value=vol*.5;l.connect(k);k.connect(g.gain);l.start()}s.connect(f);f.connect(g);g.connect(efectos);s.start();return()=>{const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.12);s.stop(t+.8);if(l)l.stop(t+.8)}},
  puerta(abre,vol=.8,lado=0,cuando=0){toca(abre?'puerta_abre':'puerta_cierra',vol,1,lado,cuando)},
  /* al arrancar, el motor entra cuando la grabación ya está al ralentí; si se acelera antes, entra enseguida */
  arranque(tipo='coche'){iniciar();if(!ac||tipo==='bici')return;const mo=tipo==='moto',q=toca(mo?'arranque_moto':'arranque',.8,1,0,.15);arr={q,t0:ac.currentTime,listo:mo?1.7:4.1}},
  /* cristal que se rompe y chapa golpeada */cristal(p){if(!ac||!on)return;const v=situa(p,6,70).v;ruido(9000,.12,.5*v);for(let k=0;k<16;k++){const f=2400+Math.random()*5200;tono(f,f*.93,.07+Math.random()*.22,.07*v*(1-k/20),'triangle',k*.028+Math.random()*.05)}},chapa(p){if(!ac||!on)return;const v=situa(p,6,70).v;ruido(2600,.09,.6*v);for(const[f,g]of[[212,.3],[347,.22],[561,.16],[890,.1]])tono(f,f*.97,.28,g*v,'triangle')},
  /* ladrido: dos sierras desafinadas que caen, filtradas como una garganta, y un golpe de aire. Maullido: sube, se abre y cae */
  ladra(p,{agudo=1,gato=false}={}){if(!ac||!on)return;const q=situa(p,5,60);if(q.v<.01)return;const t=ac.currentTime+.01,g=ac.createGain(),F=[ac.createBiquadFilter(),ac.createBiquadFilter()],pa=ac.createStereoPanner?ac.createStereoPanner():null,T=gato?.62:.17,v=(gato?.16:.42)*q.v,r=.94+Math.random()*.12;F.forEach((f,k)=>{f.type='bandpass';f.Q.value=gato?3:1.6;const a=(gato?[900,2300]:[560,1500])[k]*agudo;f.frequency.setValueAtTime(a*(gato?.7:1.25),t);f.frequency.linearRampToValueAtTime(a*(gato?1.35:1),t+T*.45);f.frequency.linearRampToValueAtTime(a*.75,t+T);f.connect(g)});g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(gato?.09:.014));g.gain.setValueAtTime(v,t+T*(gato?.5:.35));g.gain.exponentialRampToValueAtTime(.001,t+T);for(const d of[1,1.012]){const o=ac.createOscillator();o.type='sawtooth';const f0=(gato?560:330)*agudo*r*d;o.frequency.setValueAtTime(f0*(gato?.8:1),t);o.frequency.linearRampToValueAtTime(f0*(gato?1.22:1.32),t+T*.28);o.frequency.exponentialRampToValueAtTime(f0*(gato?.72:.55),t+T);F.forEach(f=>o.connect(f));o.start(t);o.stop(t+T+.02)}if(pa){pa.pan.value=q.lado||0;g.connect(pa);pa.connect(efectos)}else g.connect(efectos);if(!gato)ruido(1500,.07,.16*q.v)},
  animal(nombre){const n=nombre==='el gatito'?'maullido'+(2+(Math.random()*4|0)):'ladrido'+(1+(Math.random()*4|0));if(suelto[n]){toca(n,.42,.97+Math.random()*.06);return}pide(n);if(nombre==='el gatito')tono(750,430,.55,.16,'triangle');else for(const k of[0,.22]){tono(420,180,.14,.22,'sawtooth',k);ruido(900,.1,.15,k)}},
  voz(){tono(300,230,.18,.12,'sawtooth');tono(260,200,.2,.1,'sawtooth',.2)},
  /* un paso, justo cuando el talón toca el suelo. ritmo: 1 andar, 2 más deprisa, 3 muy deprisa; blando: tierra, hierba o arena */
  paso(ritmo=1,blando=false,mojado=false){if(!ac||!on||!suelto.pasos)return;let i;do i=Math.random()*8|0;while(i===ultPaso);ultPaso=i;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=suelto.pasos;s.playbackRate.value=(blando?.86:.97)+Math.random()*.08;f.type='lowpass';f.frequency.value=blando?1100:mojado?6500:4200;g.gain.value=[0,.17,.21,.27][ritmo]*(blando?.62:1)*(.82+Math.random()*.3);s.connect(f);f.connect(g);g.connect(efectos);s.start(t,(ritmo>2?8+i:i)*.5,ritmo>2?.3:.45);if(mojado&&!blando)ruido(3200,.07,.018)},
  /* la puerta de una casa */
  portal(abre,cuando=0){toca(abre?'casa_abre':'casa_cierra',abre?.7:.6,1,0,cuando)},
  /* puerta de una habitación: la misma grabación, más suave que la de la calle; si está en otro cuarto llega apagada */
  hoja(abre,vol=1,lado=0,otroCuarto=false){toca(abre?'casa_abre':'casa_cierra',vol*(abre?.62:.3),(abre?1.04:1.08)+Math.random()*.08,lado,0,otroCuarto?750:abre?0:3200)},
  salto(){tono(220,440,.18,.08)},
  /* una brazada al nadar: ocho grabaciones, nunca la misma dos veces seguidas */
  brazo(vol=.6,lado=0){if(!ac||!on||!suelto.nadar)return;let i;do i=Math.random()*8|0;while(i===ultBrazo);ultBrazo=i;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=suelto.nadar;s.playbackRate.value=.94+Math.random()*.12;g.gain.value=vol*(.85+Math.random()*.3);s.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=lado;g.connect(p);p.connect(efectos)}else g.connect(efectos);s.start(ac.currentTime,i,.98)},
  /* chapoteo: golpe sordo del agua y gotas que caen después */
  agua(vol=.2){if(!on)return;ruido(700+Math.random()*500,.22,vol);ruido(2600,.34,vol*.35,.05);for(let k=0;k<2;k++)tono(700+Math.random()*700,1500,.05,vol*.12,'sine',.12+Math.random()*.25)},
  cuadro(dt,{motor=null,tipo='coche',dentro=false,coches=[],motoCerca=null,noche=false,alba=false,verde=.5,casas=.5,lago=0,enCalle=false,lluvia=0}){if(!ac||!on)return;
   /* motor con marchas: sube de vueltas, suelta gas al cambiar y vuelve a subir (la bici no suena) */
   const hay=motor!==null&&tipo!=='bici',v=hay?Math.abs(motor):0,CAMBIOS=[0,4.5,8.5,13,19,60],acel=dt>0?(v-antes)/dt:0;antes=v;
   let m=0;while(m<CAMBIOS.length-2&&v>=CAMBIOS[m+1]+(m<marchaM?-.8:0))m++;
   if(hay&&m!==marchaM){embrague=m>marchaM?.28:.14;/* golpe de palanca al cambiar */if(tipo==='coche'&&v>1)toca(Math.random()<.5?'palanca':'palanca2',dentro?.55:mezcla?.32:.12,.95+Math.random()*.1)}marchaM=m;embrague=Math.max(0,embrague-dt);
   const tramo=Math.max(0,Math.min(1,(v-CAMBIOS[m])/(CAMBIOS[m+1]-CAMBIOS[m])));
   let meta=v<.3?50:(m?88+m*7:58)+tramo*(m?62:82);if(embrague)meta*=.72;
   hz+=(meta-hz)*Math.min(1,dt*(embrague?14:6));
   const moto=tipo==='moto',ahora=ac.currentTime,pon=(p,x,t=.04)=>p.setTargetAtTime(x,ahora,t);
   /* arranque en curso */
   let entra=1;if(arr){const t=ahora-arr.t0;if(!hay||v>1.2||t>arr.listo+2){if(arr.q&&t<arr.listo+1.9)arr.q.g.gain.setTargetAtTime(0,ahora,hay?.25:.08);arr=null}else entra=Math.max(0,Math.min(1,(t-arr.listo)/1.4))}
   /* tono del motor: en el coche, frecuencia real; en la moto, de 0 (ralentí) a 1 (a fondo) */
   const fe=29+Math.max(0,hz-50)*.6,rm=Math.max(0,Math.min(1,(hz-50)/95)),monte_=(x,a,b,c,d)=>x<=a||x>=d?0:x<b?(x-a)/(b-a):x>c?(d-x)/(d-c):1;
   const pesos={fuera_bajo:moto?0:monte_(fe,-1,0,34,45),fuera_medio:moto?0:monte_(fe,34,45,56,68),fuera_alto:moto?0:monte_(fe,56,68,999,1e3),moto_ralenti:moto?monte_(rm,-1,-.5,.08,.3):0,moto_medio:moto?monte_(rm,.08,.3,2,3):0,/* el bucle más agudo solo al dar gas: a velocidad constante se notaría repetido */moto_alto:moto&&acel>.3?monte_(rm,.35,.7,2,3)*.35:0};
   const ritmo={moto_ralenti:.95+rm*2.2,moto_medio:.72+rm*.95,moto_alto:.62+rm*.55};
   for(const[n,c]of Object.entries(capas)){pon(c.s.playbackRate,ritmo[n]||fe/c.f0);pon(c.g.gain,Math.sqrt(pesos[n]),n==='moto_alto'?.18:.05)}
   const gas=embrague?.45:acel<-.8?.6:acel>.3?1.15:.9;
   pon(motorF.frequency,(acel>.3?2600:1500)+hz*22);
   const cab=hay&&dentro&&tipo==='coche';
   /* por fuera, de vez en cuando se cuela la grabación de conducción con sus cambios de marcha */
   mezclaT-=dt;if(mezclaT<0){const activa=mezcla<.5&&v>3;mezcla=activa?1:0;mezclaT=activa?6+Math.random()*7:12+Math.random()*18}const mz=hay&&!cab&&!moto?mezcla:0;
   pon(motorG.gain,hay?(.42+Math.min(.4,v*.028))*gas*entra*(cab?.1:mz?.62:1):0,cab===undefined?.04:.08);
   /* dentro del coche manda el motor grabado en la cabina, con su propio régimen */
   if(dentroG){const fi=30+Math.max(0,hz-50)*.4;pon(dentroG.gain,mz?.26*(embrague?.5:1):cab?entra*(.34+Math.min(.22,v*.015))*(acel>.3?1.2:.85)*(embrague?.55:1):0);pon(cabinaG.gain,cab?.10+Math.min(.5,v*.035):0);
    for(const[n,c0]of[['dentro_bajo',37],['dentro_medio',46],['dentro_alto',58]])if(suelto[n]&&suelto[n].s){suelto[n].s.playbackRate.setTargetAtTime(fi/50,ahora,.05);pon(suelto[n].g.gain,n==='dentro_bajo'&&fi<37||n==='dentro_alto'&&fi>58?1:Math.max(0,1-Math.abs(fi-c0)/11))}}
   const amb=cab?.35:1,cerca=enCalle&&coches[0]&&coches[0].v>.5?coches[0]:null;pon(cocheG.gain,cerca?Math.max(0,1-cerca.d/30)*.22*Math.min(1,cerca.v/6)*amb:0);
   trafico.forEach((c,i)=>{const q=enCalle&&coches[i];pon(c.g.gain,q?Math.max(0,1-q.d/38)**1.6*(.16+Math.min(.3,q.v*.03))*amb:0);if(q){pon(c.s.playbackRate,(.66+q.v*.04)*(q.tono||1));pon(c.f.frequency,450+2200*Math.max(0,1-q.d/30));if(c.p)pon(c.p.pan,q.lado)}});
   {const c=motos[0],q=enCalle&&motoCerca;if(c){pon(c.g.gain,q&&q.d<42?Math.max(0,1-q.d/42)**1.5*(q.v>.3?.4:.14)*amb:0);if(q){pon(c.s.playbackRate,.6+q.v*.05);pon(c.f.frequency,600+2600*Math.max(0,1-q.d/32));if(c.p)pon(c.p.pan,q.lado)}}}
   /* lluvia: una grabación en la calle y otra dentro del coche; en casa se oye apagada tras los cristales. Los truenos van por libre */
   if(lluvia&&!lluv.pedida){lluv.pedida=true;for(const[k,n]of[['f','lluvia_fuera'],['c','lluvia_coche']])traer(n).then(b=>{const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=18000;s.buffer=b;s.loop=true;g.gain.value=0;s.connect(f);f.connect(g);g.connect(efectos);s.start(0,Math.random()*20);lluv[k]={g,f}}).catch(e=>console.warn('sin sonido',n,e));for(let i=1;i<7;i++)traer('trueno'+i).then(b=>lluv.t.push(b)).catch(()=>{})}
   lluv.casa=lluvia===2;lluv.coche=cab;if(lluv.f){pon(lluv.f.g.gain,lluvia===2?.3:lluvia&&!cab?1.3:0,.5);pon(lluv.f.f.frequency,lluvia===2?900:18000,.3)}if(lluv.c)pon(lluv.c.g.gain,lluvia===1&&cab?.95:0,.4);
   ambiente(dt,{enCalle,lluvia,verde,noche,alba,casas,lago,coche:hay?(cab?.22:.5):1})}};
 return api}
