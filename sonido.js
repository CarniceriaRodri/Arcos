/* Motor: grabaciones libres (ver audio/CREDITOS.txt). El resto de efectos se generan en el móvil. */
export function sonido(){
 let ac=null,master,efectos,motorF,motorG,cocheG,ruidoB,on=true;
 const capas={},suelto={},trafico=[];let dentroG,cabinaG,claxon=null,ultimoPito=-9;
 try{on=localStorage.getItem('sonido')!=='0'}catch(e){}
 const iniciar=()=>{if(ac){if(ac.state==='suspended')ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
  master=ac.createGain();master.gain.value=on?1:0;master.connect(ac.destination);efectos=ac.createGain();efectos.gain.value=.8;efectos.connect(master);
    ruidoB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=ruidoB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  /* motor: tres bucles grabados (ralentí, grave y vueltas) que se mezclan según las revoluciones, y el de la moto */
  motorF=ac.createBiquadFilter();motorF.type='lowpass';motorF.frequency.value=900;motorG=ac.createGain();motorG.gain.value=0;motorF.connect(motorG);motorG.connect(efectos);
  for(const[nombre,f0]of[['motor_ralenti',50],['motor_grave',63],['motor_vueltas',88],['moto',100]])
   fetch('audio/'+nombre+'.ogg').then(r=>r.arrayBuffer()).then(b=>new Promise((si,no)=>ac.decodeAudioData(b,si,no))).then(buf=>{
    const s=ac.createBufferSource(),g=ac.createGain(),L=buf.duration/3;s.buffer=buf;s.loop=true;s.loopStart=L;s.loopEnd=L*2;g.gain.value=0;s.connect(g);g.connect(motorF);s.start(0,L);capas[nombre]={s,g,f0}}).catch(e=>console.warn('sin sonido',nombre,e));
  const traer=n=>fetch('audio/'+n+'.ogg').then(r=>r.arrayBuffer()).then(b=>new Promise((si,no)=>ac.decodeAudioData(b,si,no)));
  /* desde dentro del coche: motor grabado en el habitáculo a tres regímenes, todos igualados a 50 Hz, y el rumor de la cabina */
  dentroG=ac.createGain();dentroG.gain.value=0;dentroG.connect(efectos);cabinaG=ac.createGain();cabinaG.gain.value=0;cabinaG.connect(efectos);
  for(const n of['dentro_bajo','dentro_medio','dentro_alto','cabina'])traer(n).then(b=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.connect(g);g.connect(n==='cabina'?cabinaG:dentroG);g.gain.value=n==='cabina'?1:0;s.start();suelto[n]={s,g}}).catch(e=>console.warn('sin sonido',n,e));
  for(const n of['bocina','puerta_abre','puerta_cierra','arranque','palanca'])traer(n).then(b=>suelto[n]=b).catch(e=>console.warn('sin sonido',n,e));
  /* los dos coches más próximos que pasan por la calle, cada uno por su lado */
  traer('motor_grave').then(b=>{for(let i=0;i<2;i++){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():null,L=b.duration/3;s.buffer=b;s.loop=true;s.loopStart=L;s.loopEnd=L*2;f.type='lowpass';f.frequency.value=700;g.gain.value=0;s.connect(f);f.connect(g);if(p){g.connect(p);p.connect(efectos)}else g.connect(efectos);s.start(0,L+i*.4);trafico.push({s,f,g,p})}}).catch(()=>{});
  const r=ac.createBufferSource();r.buffer=ruidoB;r.loop=true;const g=ac.createBiquadFilter();g.type='lowpass';g.frequency.value=380;cocheG=ac.createGain();cocheG.gain.value=0;r.connect(g);g.connect(cocheG);cocheG.connect(efectos);r.start()};
 const tono=(f0,f1,dur,vol,tipo='sine',cuando=0,salida=efectos)=>{if(!ac)return;const t=ac.currentTime+cuando,o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(salida);o.start(t);o.stop(t+dur+.05)};
 const ruido=(frec,dur,vol,cuando=0)=>{if(!ac)return;const t=ac.currentTime+cuando,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruidoB;f.type='lowpass';f.frequency.value=frec;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(efectos);s.start(t,Math.random()*.5,dur)};
 /* suena una vez, con volumen, tono y lado */
 const toca=(n,vol=1,tono_=1,lado=0,cuando=0)=>{if(!ac||!on||!suelto[n]||vol<.01)return null;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=suelto[n];s.playbackRate.value=tono_;g.gain.value=vol;s.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,lado));g.connect(p);p.connect(efectos)}else g.connect(efectos);s.start(ac.currentTime+cuando);return{s,g}};
 let pajaro=3,marchaM=0,hz=50,antes=0,embrague=0;
 const api={iniciar,
  get encendido(){return on},
  alternar(){on=!on;try{localStorage.setItem('sonido',on?'1':'0')}catch(e){}iniciar();if(master)master.gain.value=on?1:0;return on},
  /* silencio momentáneo, sin cambiar lo que haya elegido cada uno */
  callar(si){if(ac)si?ac.suspend():ac.resume()},
  golpe(f=1){ruido(500,.18,Math.min(1,.35+f*.07));tono(130,40,.2,.5)},
  /* bocina de otro coche: más floja cuanto más lejos, y cada uno con su tono; nunca una detrás de otra */
  pito(q={}){if(!ac||ac.currentTime-ultimoPito<1.2)return;ultimoPito=ac.currentTime;const d=q.d||0,v=.55*Math.max(0,1-d/55)**1.5;toca('bocina',v,q.tono||1,q.lado||0);if(q.doble)toca('bocina',v,q.tono||1,q.lado||0,.42)},
  /* claxon propio: suena mientras se mantiene pulsado; la bici lleva timbre */
  claxon(si,tipo='coche'){if(!si){if(claxon){const t=ac.currentTime,c=claxon;claxon=null;c.g.gain.setTargetAtTime(0,Math.max(t,c.t0+.16),.035);c.s.stop(Math.max(t,c.t0+.16)+.3)}return}iniciar();if(!on||claxon)return;
   if(tipo==='bici'){for(const k of[0,.13]){tono(2350,2300,.5,.13,'sine',k);tono(3520,3480,.35,.06,'sine',k)}return}
   claxon=toca('bocina',.75,tipo==='moto'?1.22:1);if(claxon){claxon.t0=ac.currentTime;claxon.s.loop=true;claxon.s.loopStart=.16;claxon.s.loopEnd=.5}},
  puerta(abre,vol=.8,lado=0,cuando=0){toca(abre?'puerta_abre':'puerta_cierra',vol,1,lado,cuando)},
  arranque(){toca('arranque',.7,1,0,.25)},
  animal(nombre){if(nombre==='el gatito')tono(750,430,.55,.16,'triangle');else for(const k of[0,.22]){tono(420,180,.14,.22,'sawtooth',k);ruido(900,.1,.15,k)}},
  voz(){tono(300,230,.18,.12,'sawtooth');tono(260,200,.2,.1,'sawtooth',.2)},
  salto(){tono(220,440,.18,.08)},
  cuadro(dt,{motor=null,tipo='coche',dentro=false,coches=[],enCalle=false}){if(!ac||!on)return;
   /* motor con marchas: sube de vueltas, suelta gas al cambiar y vuelve a subir (la bici no suena) */
   const hay=motor!==null&&tipo!=='bici',v=hay?Math.abs(motor):0,CAMBIOS=[0,4.5,8.5,13,19,60],acel=dt>0?(v-antes)/dt:0;antes=v;
   let m=0;while(m<CAMBIOS.length-2&&v>=CAMBIOS[m+1]+(m<marchaM?-.8:0))m++;
   if(hay&&m!==marchaM){embrague=m>marchaM?.28:.14;/* golpe de palanca al cambiar */if(tipo==='coche'&&v>1)toca('palanca',dentro?.55:.1,.95+Math.random()*.1)}marchaM=m;embrague=Math.max(0,embrague-dt);
   const tramo=Math.max(0,Math.min(1,(v-CAMBIOS[m])/(CAMBIOS[m+1]-CAMBIOS[m])));
   let meta=v<.3?50:(m?88+m*7:58)+tramo*(m?62:82);if(embrague)meta*=.72;
   hz+=(meta-hz)*Math.min(1,dt*(embrague?14:6));
   const moto=tipo==='moto',ahora=ac.currentTime,pon=(p,x)=>p.setTargetAtTime(x,ahora,.04);
   const PICOS={motor_ralenti:52,motor_grave:72,motor_vueltas:118};
   for(const[n,c]of Object.entries(capas)){const f=moto?hz*1.25:hz;pon(c.s.playbackRate,f/c.f0);
    const peso=moto?(n==='moto'?1:0):n==='moto'?0:Math.max(0,1-Math.abs(Math.log2(hz/PICOS[n]))/.75);pon(c.g.gain,n==='motor_vueltas'&&!moto&&hz>PICOS[n]?1:peso)}
   const gas=embrague?.45:acel<-.8?.6:acel>.3?1.15:.9;
   pon(motorF.frequency,(acel>.3?1800:900)+hz*14);
   const cab=hay&&dentro&&tipo==='coche';
   pon(motorG.gain,hay?(.45+Math.min(.45,v*.03))*gas*(cab?.1:1):0);
   /* dentro del coche manda el motor grabado en la cabina, con su propio régimen */
   if(dentroG){const fi=30+Math.max(0,hz-50)*.4;pon(dentroG.gain,cab?(.34+Math.min(.22,v*.015))*(acel>.3?1.2:.85)*(embrague?.55:1):0);pon(cabinaG.gain,cab?.10+Math.min(.5,v*.035):0);
    for(const[n,c0]of[['dentro_bajo',37],['dentro_medio',46],['dentro_alto',58]])if(suelto[n]&&suelto[n].s){suelto[n].s.playbackRate.setTargetAtTime(fi/50,ahora,.05);pon(suelto[n].g.gain,n==='dentro_bajo'&&fi<37||n==='dentro_alto'&&fi>58?1:Math.max(0,1-Math.abs(fi-c0)/11))}}
   const amb=cab?.35:1,cerca=enCalle&&coches[0]&&coches[0].v>.5?coches[0]:null;pon(cocheG.gain,cerca?Math.max(0,1-cerca.d/30)*.22*Math.min(1,cerca.v/6)*amb:0);
   trafico.forEach((c,i)=>{const q=enCalle&&coches[i];pon(c.g.gain,q?Math.max(0,1-q.d/38)**1.6*(.16+Math.min(.3,q.v*.03))*amb:0);if(q){pon(c.s.playbackRate,(.72+q.v*.035)*(q.tono||1));pon(c.f.frequency,350+1500*Math.max(0,1-q.d/30));if(c.p)pon(c.p.pan,q.lado)}});
   pajaro-=dt;if(enCalle&&pajaro<0){pajaro=4+Math.random()*7;const f=2600+Math.random()*1400;for(let k=0;k<3;k++)tono(f,f*1.25,.09,.04,'sine',k*.13)}}};
 return api}
