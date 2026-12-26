/* Sonidos y música generados en el propio móvil (sin archivos). */
export function sonido(){
 let ac=null,master,musica,efectos,motorO,motorG,cocheG,ruidoB,on=true,cancion=false;
 try{on=localStorage.getItem('sonido')!=='0'}catch(e){}
 const iniciar=()=>{if(ac){if(ac.state==='suspended')ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
  master=ac.createGain();master.gain.value=on?1:0;master.connect(ac.destination);efectos=ac.createGain();efectos.gain.value=.8;efectos.connect(master);
  musica=ac.createGain();musica.gain.value=.35;musica.connect(ac.destination);
  ruidoB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=ruidoB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  /* motor propio y rumor del coche que pasa */
  const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=600;motorG=ac.createGain();motorG.gain.value=0;motorO=ac.createOscillator();motorO.type='sawtooth';motorO.frequency.value=50;motorO.connect(f);f.connect(motorG);motorG.connect(efectos);motorO.start();
  const r=ac.createBufferSource();r.buffer=ruidoB;r.loop=true;const g=ac.createBiquadFilter();g.type='lowpass';g.frequency.value=380;cocheG=ac.createGain();cocheG.gain.value=0;r.connect(g);g.connect(cocheG);cocheG.connect(efectos);r.start();
  setInterval(tocar,200)};
 const tono=(f0,f1,dur,vol,tipo='sine',cuando=0,salida=efectos)=>{if(!ac)return;const t=ac.currentTime+cuando,o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(salida);o.start(t);o.stop(t+dur+.05)};
 const ruido=(frec,dur,vol,cuando=0)=>{if(!ac)return;const t=ac.currentTime+cuando,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruidoB;f.type='lowpass';f.frequency.value=frec;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(efectos);s.start(t,Math.random()*.5,dur)};
 /* música: cadencia andaluza punteada, como una guitarra (composición propia) */
 const ACORDES=[[220,261.6,329.6,440],[196,246.9,293.7,392],[174.6,220,261.6,349.2],[164.8,207.7,246.9,329.6]],FIGURA=[0,1,2,3,2,1,3,2];
 let paso=0,sig=0;
 const tocar=()=>{if(!ac||!cancion)return;if(sig<ac.currentTime)sig=ac.currentTime+.05;while(sig<ac.currentTime+.5){const a=ACORDES[Math.floor(paso/16)%4],n=paso%8;
   tono(a[FIGURA[n]]*(Math.floor(paso/64)%2&&n===3?2:1),a[FIGURA[n]]*.996,.9,.16,'triangle',sig-ac.currentTime,musica);if(!n)tono(a[0]/2,a[0]/2,1.6,.2,'sine',sig-ac.currentTime,musica);sig+=.27;paso++}};
 let pajaro=3,pisada=0;
 const api={iniciar,
  get encendido(){return on},
  alternar(){on=!on;try{localStorage.setItem('sonido',on?'1':'0')}catch(e){}iniciar();if(master)master.gain.value=on?1:0;return on},
  musica(){iniciar();cancion=!cancion;if(!cancion&&musica){musica.gain.value=0}else if(musica)musica.gain.value=.35;return cancion},
  golpe(f=1){ruido(500,.18,Math.min(1,.35+f*.07));tono(130,40,.2,.5)},
  pito(){tono(415,415,.28,.12,'square');tono(330,330,.28,.1,'square')},
  animal(nombre){if(nombre==='el gatito')tono(750,430,.55,.16,'triangle');else for(const k of[0,.22]){tono(420,180,.14,.22,'sawtooth',k);ruido(900,.1,.15,k)}},
  voz(){tono(300,230,.18,.12,'sawtooth');tono(260,200,.2,.1,'sawtooth',.2)},
  salto(){tono(220,440,.18,.08)},
  cuadro(dt,{v=0,motor=null,coche=null,enCalle=false}){if(!ac||!on)return;
   motorG.gain.value+=((motor===null?0:.05+Math.min(.1,Math.abs(motor)*.008))-motorG.gain.value)*Math.min(1,dt*8);if(motor!==null)motorO.frequency.value=45+Math.abs(motor)%5.5*14+Math.abs(motor)*4;
   cocheG.gain.value=enCalle&&coche&&coche.v>.5?Math.max(0,1-coche.d/30)*.35:0;
   if(enCalle&&motor===null&&v>.3){pisada-=dt*Math.min(v,7);if(pisada<0){pisada=1.5;ruido(1100,.06,.22)}}
   pajaro-=dt;if(enCalle&&pajaro<0){pajaro=4+Math.random()*7;const f=2600+Math.random()*1400;for(let k=0;k<3;k++)tono(f,f*1.25,.09,.04,'sine',k*.13)}}};
 return api}
