/* Motor y guitarra: grabaciones libres (ver audio/CREDITOS.txt). El resto de efectos se generan en el móvil. */
export function sonido(){
 let ac=null,master,musica,efectos,motorF,motorG,cocheG,ruidoB,on=true,cancion=false,disco=null;
 const capas={};
 try{on=localStorage.getItem('sonido')!=='0'}catch(e){}
 const iniciar=()=>{if(ac){if(ac.state==='suspended')ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
  master=ac.createGain();master.gain.value=on?1:0;master.connect(ac.destination);efectos=ac.createGain();efectos.gain.value=.8;efectos.connect(master);
    ruidoB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=ruidoB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  /* motor: tres bucles grabados (ralentí, grave y vueltas) que se mezclan según las revoluciones, y el de la moto */
  motorF=ac.createBiquadFilter();motorF.type='lowpass';motorF.frequency.value=900;motorG=ac.createGain();motorG.gain.value=0;motorF.connect(motorG);motorG.connect(efectos);
  for(const[nombre,f0]of[['motor_ralenti',50],['motor_grave',63],['motor_vueltas',88],['moto',100]])
   fetch('audio/'+nombre+'.ogg').then(r=>r.arrayBuffer()).then(b=>new Promise((si,no)=>ac.decodeAudioData(b,si,no))).then(buf=>{
    const s=ac.createBufferSource(),g=ac.createGain(),L=buf.duration/3;s.buffer=buf;s.loop=true;s.loopStart=L;s.loopEnd=L*2;g.gain.value=0;s.connect(g);g.connect(motorF);s.start(0,L);capas[nombre]={s,g,f0}}).catch(e=>console.warn('sin sonido',nombre,e));
  const r=ac.createBufferSource();r.buffer=ruidoB;r.loop=true;const g=ac.createBiquadFilter();g.type='lowpass';g.frequency.value=380;cocheG=ac.createGain();cocheG.gain.value=0;r.connect(g);g.connect(cocheG);cocheG.connect(efectos);r.start()};
 const tono=(f0,f1,dur,vol,tipo='sine',cuando=0,salida=efectos)=>{if(!ac)return;const t=ac.currentTime+cuando,o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(salida);o.start(t);o.stop(t+dur+.05)};
 const ruido=(frec,dur,vol,cuando=0)=>{if(!ac)return;const t=ac.currentTime+cuando,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruidoB;f.type='lowpass';f.frequency.value=frec;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(efectos);s.start(t,Math.random()*.5,dur)};
 let pajaro=3,marchaM=0,hz=50,antes=0,embrague=0;
 const api={iniciar,
  get encendido(){return on},
  alternar(){on=!on;try{localStorage.setItem('sonido',on?'1':'0')}catch(e){}iniciar();if(master)master.gain.value=on?1:0;return on},
  musica(){iniciar();cancion=!cancion;if(!disco){disco=new Audio('audio/guitarra.mp3');disco.loop=true;disco.volume=.45}
   if(cancion)disco.play().catch(()=>{});else disco.pause();return cancion},
  golpe(f=1){ruido(500,.18,Math.min(1,.35+f*.07));tono(130,40,.2,.5)},
  pito(){tono(415,415,.28,.12,'square');tono(330,330,.28,.1,'square')},
  animal(nombre){if(nombre==='el gatito')tono(750,430,.55,.16,'triangle');else for(const k of[0,.22]){tono(420,180,.14,.22,'sawtooth',k);ruido(900,.1,.15,k)}},
  voz(){tono(300,230,.18,.12,'sawtooth');tono(260,200,.2,.1,'sawtooth',.2)},
  salto(){tono(220,440,.18,.08)},
  cuadro(dt,{motor=null,tipo='coche',coche=null,enCalle=false}){if(!ac||!on)return;
   /* motor con marchas: sube de vueltas, suelta gas al cambiar y vuelve a subir (la bici no suena) */
   const hay=motor!==null&&tipo!=='bici',v=hay?Math.abs(motor):0,CAMBIOS=[0,4.5,8.5,13,19,60],acel=dt>0?(v-antes)/dt:0;antes=v;
   let m=0;while(m<CAMBIOS.length-2&&v>=CAMBIOS[m+1]+(m<marchaM?-.8:0))m++;
   if(hay&&m!==marchaM)embrague=m>marchaM?.28:.14;marchaM=m;embrague=Math.max(0,embrague-dt);
   const tramo=Math.max(0,Math.min(1,(v-CAMBIOS[m])/(CAMBIOS[m+1]-CAMBIOS[m])));
   let meta=v<.3?50:(m?88+m*7:58)+tramo*(m?62:82);if(embrague)meta*=.72;
   hz+=(meta-hz)*Math.min(1,dt*(embrague?14:6));
   const moto=tipo==='moto',ahora=ac.currentTime,pon=(p,x)=>p.setTargetAtTime(x,ahora,.04);
   const PICOS={motor_ralenti:52,motor_grave:72,motor_vueltas:118};
   for(const[n,c]of Object.entries(capas)){const f=moto?hz*1.25:hz;pon(c.s.playbackRate,f/c.f0);
    const peso=moto?(n==='moto'?1:0):n==='moto'?0:Math.max(0,1-Math.abs(Math.log2(hz/PICOS[n]))/.75);pon(c.g.gain,n==='motor_vueltas'&&!moto&&hz>PICOS[n]?1:peso)}
   const gas=embrague?.45:acel<-.8?.6:acel>.3?1.15:.9;
   pon(motorF.frequency,(acel>.3?1800:900)+hz*14);
   pon(motorG.gain,hay?(.45+Math.min(.45,v*.03))*gas:0);
   cocheG.gain.value=enCalle&&coche&&coche.v>.5?Math.max(0,1-coche.d/30)*.35:0;
   pajaro-=dt;if(enCalle&&pajaro<0){pajaro=4+Math.random()*7;const f=2600+Math.random()*1400;for(let k=0;k<3;k++)tono(f,f*1.25,.09,.04,'sine',k*.13)}}};
 return api}
