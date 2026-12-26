/* Sonidos y música generados en el propio móvil (sin archivos). */
export function sonido(){
 let ac=null,master,musica,efectos,motorS,motorF,motorG,aireG,cocheG,sala,ruidoB,on=true,cancion=false;
 try{on=localStorage.getItem('sonido')!=='0'}catch(e){}
 const iniciar=()=>{if(ac){if(ac.state==='suspended')ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
  master=ac.createGain();master.gain.value=on?1:0;master.connect(ac.destination);efectos=ac.createGain();efectos.gain.value=.8;efectos.connect(master);
  musica=ac.createGain();musica.gain.value=.35;musica.connect(ac.destination);
  ruidoB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=ruidoB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  /* motor propio y rumor del coche que pasa */
  /* motor: un segundo de explosiones (4 cilindros al ralentí), cada una un poco distinta; se acelera con las revoluciones */
  const sr=ac.sampleRate,mb=ac.createBuffer(1,sr,sr),m=mb.getChannelData(0),FUERZA=[1,.72,.9,.64];let g0=0;
  for(let k=0;k<30;k++){const ini=Math.floor(k*sr/30+(Math.random()-.5)*sr*.0015),a=FUERZA[k%4]*(.9+Math.random()*.2);
   for(let n=0;n<sr*.06;n++){const t=n/sr;g0+=((Math.random()*2-1)-g0)*.18;m[(ini+n+sr)%sr]+=a*Math.exp(-t*75)*(.7*Math.sin(2*Math.PI*62*t)+.45*Math.sin(2*Math.PI*126*t+1)+.2*Math.sin(2*Math.PI*243*t)+g0*.9)*Math.min(1,n/40)}}
  let pico=0;for(const v of m)pico=Math.max(pico,Math.abs(v));for(let n=0;n<sr;n++)m[n]/=pico;
  motorS=ac.createBufferSource();motorS.buffer=mb;motorS.loop=true;motorF=ac.createBiquadFilter();motorF.type='lowpass';motorF.frequency.value=500;motorF.Q.value=1.2;motorG=ac.createGain();motorG.gain.value=0;motorS.connect(motorF);motorF.connect(motorG);motorG.connect(efectos);motorS.start();
  /* aire de la admisión al acelerar */
  const as=ac.createBufferSource();as.buffer=ruidoB;as.loop=true;const af=ac.createBiquadFilter();af.type='bandpass';af.frequency.value=900;af.Q.value=.7;aireG=ac.createGain();aireG.gain.value=0;as.connect(af);af.connect(aireG);aireG.connect(efectos);as.start();
  /* eco de sala para la guitarra */
  const ir=ac.createBuffer(2,sr*1.6,sr);for(let c=0;c<2;c++){const d2=ir.getChannelData(c);for(let n=0;n<d2.length;n++)d2[n]=(Math.random()*2-1)*Math.pow(1-n/d2.length,3)}
  sala=ac.createConvolver();sala.buffer=ir;const sg=ac.createGain();sg.gain.value=.28;sala.connect(sg);sg.connect(musica);
  const r=ac.createBufferSource();r.buffer=ruidoB;r.loop=true;const g=ac.createBiquadFilter();g.type='lowpass';g.frequency.value=380;cocheG=ac.createGain();cocheG.gain.value=0;r.connect(g);g.connect(cocheG);cocheG.connect(efectos);r.start();
  setInterval(tocar,200)};
 const tono=(f0,f1,dur,vol,tipo='sine',cuando=0,salida=efectos)=>{if(!ac)return;const t=ac.currentTime+cuando,o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(salida);o.start(t);o.stop(t+dur+.05)};
 const ruido=(frec,dur,vol,cuando=0)=>{if(!ac)return;const t=ac.currentTime+cuando,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ruidoB;f.type='lowpass';f.frequency.value=frec;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(efectos);s.start(t,Math.random()*.5,dur)};
 /* música propia: guitarra española (cuerda pulsada simulada) sobre la cadencia andaluza, con bajo, rasgueos y melodía */
 const cuerdas=new Map();
 const cuerda=nota=>{let b=cuerdas.get(nota);if(b)return b;const sr=ac.sampleRate,f=440*Math.pow(2,(nota-69)/12),N=Math.round(sr/f),n=Math.floor(sr*2.2);b=ac.createBuffer(1,n,sr);const d=b.getChannelData(0),l=new Float32Array(N);
  let p=0;for(let i=0;i<N;i++){p+=((Math.random()*2-1)-p)*.55;l[i]=p}
  const perdida=Math.pow(.001,1/(f*(nota<52?3.2:2.4)));for(let i=0;i<n;i++){const k=i%N,v=l[k];d[i]=v;l[k]=(v+l[(k+1)%N])*.5*perdida}
  let pico=0;for(const v of d)pico=Math.max(pico,Math.abs(v));for(let i=0;i<n;i++)d[i]*=Math.min(1,(n-i)/(sr*.1))/pico;cuerdas.set(nota,b);return b};
 const pulsar=(nota,t,vol)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=cuerda(nota);g.gain.value=vol;s.connect(g);g.connect(musica);g.connect(sala);s.start(t)};
 /* La menor – Sol – Fa – Mi (notas MIDI: bajo y acorde) */
 const COMPASES=[[45,[57,60,64,69]],[43,[55,59,62,67]],[41,[53,57,60,65]],[40,[52,56,59,64]]],ARPEGIO=[0,1,2,3,2,3,1,2];
 const MELODIAS=[[76,0,74,72,0,71,72,0],[74,0,72,71,0,69,71,0],[72,0,71,69,0,68,69,72],[71,0,0,68,69,68,65,64]];
 let paso=0,sig=0;
 const tocar=()=>{if(!ac||!cancion||ac.state!=='running')return;if(sig<ac.currentTime)sig=ac.currentTime+.08;while(sig<ac.currentTime+.6){const c=Math.floor(paso/8)%4,n=paso%8,parte=Math.floor(paso/32)%3,[bajo,ac4]=COMPASES[c],t=sig+Math.random()*.008;
   if(n===0||n===4)pulsar(n?bajo+7:bajo,t,.5);
   if(parte===2&&(n===0||n===3||n===6))ac4.forEach((x,i)=>pulsar(x,t+i*.018,n?.16:.24));/* rasgueo */
   else pulsar(ac4[ARPEGIO[n]],t,.24);
   if(parte===1&&MELODIAS[c][n])pulsar(MELODIAS[c][n],t,.42);
   sig+=n%2?.27:.3;paso++}};
 let pajaro=3,marchaM=0;
 const api={iniciar,
  get encendido(){return on},
  alternar(){on=!on;try{localStorage.setItem('sonido',on?'1':'0')}catch(e){}iniciar();if(master)master.gain.value=on?1:0;return on},
  musica(){iniciar();cancion=!cancion;if(!cancion&&musica){musica.gain.value=0}else if(musica)musica.gain.value=.35;return cancion},
  golpe(f=1){ruido(500,.18,Math.min(1,.35+f*.07));tono(130,40,.2,.5)},
  pito(){tono(415,415,.28,.12,'square');tono(330,330,.28,.1,'square')},
  animal(nombre){if(nombre==='el gatito')tono(750,430,.55,.16,'triangle');else for(const k of[0,.22]){tono(420,180,.14,.22,'sawtooth',k);ruido(900,.1,.15,k)}},
  voz(){tono(300,230,.18,.12,'sawtooth');tono(260,200,.2,.1,'sawtooth',.2)},
  salto(){tono(220,440,.18,.08)},
  cuadro(dt,{motor=null,tipo='coche',coche=null,enCalle=false}){if(!ac||!on)return;
   /* motor con marchas: sube de vueltas, cambia y vuelve a subir (la bici no suena) */
   const hay=motor!==null&&tipo!=='bici',v=hay?Math.abs(motor):0,suave=Math.min(1,dt*9),CAMBIOS=[0,4.5,9,13.5,30];
   marchaM=CAMBIOS.findIndex((x,i)=>v>=x&&v<CAMBIOS[i+1]);const vueltas=hay?1+(v-CAMBIOS[marchaM])/4.5*1.7+(marchaM?.45:0):1;
   motorS.playbackRate.value+=(vueltas*(tipo==='moto'?1.55:1)-motorS.playbackRate.value)*suave;
   motorF.frequency.value=(tipo==='moto'?900:450)+vueltas*380;
   motorG.gain.value+=((hay?.28+Math.min(.22,v*.018):0)-motorG.gain.value)*suave;
   aireG.gain.value+=((hay&&v>.3?(vueltas-1)*.025:0)-aireG.gain.value)*suave;
   cocheG.gain.value=enCalle&&coche&&coche.v>.5?Math.max(0,1-coche.d/30)*.35:0;
   pajaro-=dt;if(enCalle&&pajaro<0){pajaro=4+Math.random()*7;const f=2600+Math.random()*1400;for(let k=0;k<3;k++)tono(f,f*1.25,.09,.04,'sine',k*.13)}}};
 return api}
