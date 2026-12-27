/* Motor: grabaciones libres (ver audio/CREDITOS.txt). El resto de efectos se generan en el móvil. */
export function sonido(){
 let ac=null,master,efectos,motorF,motorG,cocheG,ruidoB,on=true;
 const capas={},suelto={},trafico=[],motos=[];let arr=null,mezcla=0,mezclaT=10;let dentroG,cabinaG,claxon=null,ultimoPito=-9;
 try{on=localStorage.getItem('sonido')!=='0'}catch(e){}
 const iniciar=()=>{if(ac){if(ac.state==='suspended')ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
  master=ac.createGain();master.gain.value=on?1:0;master.connect(ac.destination);efectos=ac.createGain();efectos.gain.value=.8;efectos.connect(master);
    ruidoB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=ruidoB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  traer=n=>fetch('audio/'+n+'.ogg').then(r=>r.arrayBuffer()).then(b=>new Promise((si,no)=>ac.decodeAudioData(b,si,no)));
  /* motor desde fuera: tres regímenes del coche y tres de la moto, que se funden según las revoluciones. El número es el tono original de cada bucle */
  motorF=ac.createBiquadFilter();motorF.type='lowpass';motorF.frequency.value=2500;motorG=ac.createGain();motorG.gain.value=0;motorF.connect(motorG);motorG.connect(efectos);
  for(const[n,f0]of[['fuera_bajo',29],['fuera_medio',50],['fuera_alto',70],['moto_ralenti',1],['moto_medio',1],['moto_alto',1]])traer(n).then(b=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g);g.connect(motorF);s.start();capas[n]={s,g,f0};if(n==='fuera_medio')for(let i=0;i<2;i++)voz(b,i*1.7);if(n==='moto_medio')voz(b,0)}).catch(e=>console.warn('sin sonido',n,e));
  /* desde dentro del coche: motor grabado en el habitáculo a tres regímenes, todos igualados a 50 Hz, y el rumor de la cabina */
  dentroG=ac.createGain();dentroG.gain.value=0;dentroG.connect(efectos);cabinaG=ac.createGain();cabinaG.gain.value=0;cabinaG.connect(efectos);
  for(const n of['dentro_bajo','dentro_medio','dentro_alto','cabina'])traer(n).then(b=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.connect(g);g.connect(n==='cabina'?cabinaG:dentroG);g.gain.value=n==='cabina'?1:0;s.start();suelto[n]={s,g}}).catch(e=>console.warn('sin sonido',n,e));
  for(const n of['bocina','puerta_abre','puerta_cierra','arranque','palanca','palanca2','arranque_moto','claxon_moto'])traer(n).then(b=>suelto[n]=b).catch(e=>console.warn('sin sonido',n,e));
  const r=ac.createBufferSource();r.buffer=ruidoB;r.loop=true;const g=ac.createBiquadFilter();g.type='lowpass';g.frequency.value=380;cocheG=ac.createGain();cocheG.gain.value=0;r.connect(g);g.connect(cocheG);cocheG.connect(efectos);r.start()};
 /* voz de un vehículo que pasa por la calle: dos coches y la moto, cada uno por su lado */
 const voz=(b,en)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():null;s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=900;g.gain.value=0;s.connect(f);f.connect(g);if(p){g.connect(p);p.connect(efectos)}else g.connect(efectos);s.start(0,en);const v={s,f,g,p};(b.duration<3?motos:trafico).push(v)};
 const tono=(f0,f1,dur,vol,tipo='sine',cuando=0,salida=efectos)=>{if(!ac)return;const t=ac.currentTime+cuando,o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(salida);o.start(t);o.stop(t+dur+.05)};
 const ruido=(frec,dur,vol,cuando=0)=>{if(!ac)return;const t=ac.currentTime+cuando,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruidoB;f.type='lowpass';f.frequency.value=frec;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(efectos);s.start(t,Math.random()*.5,dur)};
 /* suena una vez, con volumen, tono y lado */
 const toca=(n,vol=1,tono_=1,lado=0,cuando=0)=>{if(!ac||!on||!suelto[n]||vol<.01)return null;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=suelto[n];s.playbackRate.value=tono_;g.gain.value=vol;s.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,lado));g.connect(p);p.connect(efectos)}else g.connect(efectos);s.start(ac.currentTime+cuando);return{s,g}};
 const lluv={t:[],ult:-1};const PAJAROS=.2;const aves=[];let canto=true,cantoT=45;let pidiendo=false,traer=null;let marchaM=0,hz=50,antes=0,embrague=0;
 const api={iniciar,
  get encendido(){return on},
  alternar(){on=!on;try{localStorage.setItem('sonido',on?'1':'0')}catch(e){}iniciar();if(master)master.gain.value=on?1:0;return on},
  /* silencio momentáneo, sin cambiar lo que haya elegido cada uno */
  callar(si){if(ac)si?ac.suspend():ac.resume()},
  golpe(f=1){ruido(500,.18,Math.min(1,.35+f*.07));tono(130,40,.2,.5)},
  /* bocina de otro coche: más floja cuanto más lejos, y cada uno con su tono; nunca una detrás de otra */
  pito(q={}){if(!ac||ac.currentTime-ultimoPito<1.2)return;ultimoPito=ac.currentTime;const d=q.d||0,v=.55*Math.max(0,1-d/55)**1.5;const n=q.moto?'claxon_moto':'bocina';toca(n,v,q.tono||1,q.lado||0);if(q.doble)toca(n,v,q.tono||1,q.lado||0,.42)},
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
  animal(nombre){if(nombre==='el gatito')tono(750,430,.55,.16,'triangle');else for(const k of[0,.22]){tono(420,180,.14,.22,'sawtooth',k);ruido(900,.1,.15,k)}},
  voz(){tono(300,230,.18,.12,'sawtooth');tono(260,200,.2,.1,'sawtooth',.2)},
  salto(){tono(220,440,.18,.08)},
  cuadro(dt,{motor=null,tipo='coche',dentro=false,coches=[],motoCerca=null,noche=false,alba=false,verde=.5,enCalle=false,lluvia=0}){if(!ac||!on)return;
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
   /* pájaros de fondo: la misma grabación por los dos lados, a destiempo y con ritmo algo distinto, así no se nota que se repite */
   /* lluvia: una grabación en la calle y otra dentro del coche; en casa se oye apagada tras los cristales. Los truenos van por libre */
   if(lluvia&&!lluv.pedida){lluv.pedida=true;for(const[k,n]of[['f','lluvia_fuera'],['c','lluvia_coche']])traer(n).then(b=>{const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=18000;s.buffer=b;s.loop=true;g.gain.value=0;s.connect(f);f.connect(g);g.connect(efectos);s.start(0,Math.random()*20);lluv[k]={g,f}}).catch(e=>console.warn('sin sonido',n,e));for(let i=1;i<7;i++)traer('trueno'+i).then(b=>lluv.t.push(b)).catch(()=>{})}
   lluv.casa=lluvia===2;lluv.coche=cab;if(lluv.f){pon(lluv.f.g.gain,lluvia===2?.3:lluvia&&!cab?1.3:0,.5);pon(lluv.f.f.frequency,lluvia===2?900:18000,.3)}if(lluv.c)pon(lluv.c.g.gain,lluvia===1&&cab?.95:0,.4);
   if(enCalle&&!lluvia&&verde>.05&&!aves.length&&!pidiendo){pidiendo=true;traer('pajaros').then(b=>{[-.55,.6].forEach((lado,i)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.playbackRate.value=i?.965:1;g.gain.value=0;s.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=lado;g.connect(p);p.connect(efectos)}else g.connect(efectos);s.start(0,i*b.duration*.47);aves.push(g)})}).catch(e=>console.warn('sin sonido pajaros',e))}
   /* solo cerca del campo (verde = lo cerca que está): cantan un rato y callan otro; con lluvia, ni uno */
   if(enCalle&&(cantoT-=dt)<0){canto=!canto;cantoT=canto?22+Math.random()*30:8+Math.random()*18}
   for(const g of aves)pon(g.gain,enCalle&&canto&&!lluvia?PAJAROS*1.35*verde*(noche?.06:alba?1.35:1)*(hay?(cab?.25:.5):1):0,1.8)}};
 return api}
