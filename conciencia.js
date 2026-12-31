/* Memoria de personas y animales: recuerdan cómo se les ha tratado y se portan en consecuencia.
   Lo malo (pitidos, empujones, atropellos, deslumbrar) deja un agravio que se cura con el tiempo, con buen trato o pidiendo perdón. Lo bueno hace que se acerquen a saludar.
   Quien lo ve también se acuerda. Todo se guarda en el móvil, por cada personaje con el que se juega. */
const MALO={pita:[9,-3,'le tocaste el claxon'],empujon:[13,-4,'le diste un empujón'],atropello:[46,-16,'le atropellaste'],pedrada:[20,-7,'le tiraste una piedra'],luces:[6,-2,'le deslumbraste con las largas'],visto:[9,-3,'vio cómo tratabas mal a alguien']},BUENO={ayuda:[-30,9],saludo:[-3,1,'le saludaste'],aplauso:[-3,1.5,'le aplaudiste'],charla:[-6,0,'charlasteis'],perdon:[-60,2,'le pediste perdón'],caricia:[-12,5,'le acariciaste'],comida:[-28,7,'le diste de comer'],agua:[-18,5,'le diste agua'],juego:[-9,6,'jugasteis']};
const CL='arcos-animales',lim=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),HORA=36e5;
export function conciencia({rela,gente,yo,velocidad,audio,ayuda}){let A={};try{A=JSON.parse(localStorage.getItem(CL)||'{}')||{}}catch(e){}const guardaA=()=>{try{localStorage.setItem(CL,JSON.stringify(A))}catch(e){}};
 const V=rela.VECINOS,al=l=>l[Math.random()*l.length|0];
 /* el agravio se va pasando: un punto y medio cada hora de reloj */
 const enfria=x=>{const h=Date.now();if(x.agT){x.ag=lim((x.ag||0)-(h-x.agT)/HORA*1.5)}x.agT=h;return x},apunta=(x,k)=>{const M=MALO[k]||BUENO[k],r=x.rec||(x.rec={}),q=r[k]||(r[k]={n:0});q.n++;q.t=Date.now();enfria(x);x.ag=lim((x.ag||0)+M[0]);return M};
 const animal=q=>{if(!q||!q.nombre)return null;if(!q.memo){const L=gente().animales().filter(a=>a.nombre===q.nombre);q.memo=q.nombre+(L.indexOf(q)>0?L.indexOf(q):'')}const m=A[rela.yoId()]||(A[rela.yoId()]={});return m[q.memo]||(m[q.memo]={am:0,ag:0})};
 function persona(a,k,{callado}={}){const id=a&&a.persona;if(!id||!V[id])return;const x=rela.de(id),M=apunta(x,k);if(M[1])rela.suma(id,M[1]);else rela.guarda();a.trato=callado?0:22;return x}
 function bicho(q,k){const x=animal(q);if(!x)return;const M=apunta(x,k);x.am=lim(x.am+M[1]);guardaA();return x}
 /* quien está cerca y lo ve */
 const testigos=(q,x,z)=>{for(const a of gente().personas())if(a!==q&&Math.hypot(a.x-x,a.z-z)<11){persona(a,'visto',{callado:1});if(Math.random()<.6)setTimeout(()=>rela.responde(a,al(['😮','🤨','😠'])),500+Math.random()*1200)}};
 const mal=(q,k)=>{if(!q)return;if(q.nombre){bicho(q,k);huye(q,k==='atropello'?6:3)}else persona(q,k);if(k==='atropello'||(k==='empujon'||k==='pedrada')&&Math.random()<.5)testigos(q,q.x,q.z)};
 const huye=(q,s)=>gente().huir&&gente().huir(q,s);
 const cuando=t=>{const h=(Date.now()-t)/HORA;return h<.05?'hace un momento':h<1?`hace ${Math.max(1,Math.round(h*60))} min`:h<24?`hace ${Math.round(h)} h`:h<48?'ayer':`hace ${Math.round(h/24)} días`};
 const api={mal,bien(q,k){if(!q)return;q.nombre?bicho(q,k):persona(q,k)},
  /* cuánto le dura el enfado, de 0 a 100 */agravio:id=>{const x=rela.de(id,false);return x.agT?enfria(x).ag:0},
  /* con qué cara recibe al empezar a hablar */recibe(id){const x=rela.de(id,false),g=api.agravio(id),r=x.rec||{};if(g<8)return null;const p=['atropello','empujon','pita','luces','visto'].filter(k=>r[k]).sort((a,b)=>r[b].t-r[a].t)[0];if(!p)return null;return{atropello:'😨 «Todavía me duele de cuando me atropellaste»',empujon:'😤 «A ver si miras por dónde vas, que me empujaste»',pita:r.pita&&r.pita.n>2?'😤 «¡Tú eres quien me pita siempre!»':'😒 «¿No eras tú quien me pitaba?»',luces:'😑 «Me dejaste sin ver con esas luces»',visto:'🤨 «Ya vi cómo tratas a la gente»'}[p]},
  charla(id){apunta(rela.de(id),'charla');rela.guarda()},perdona(id,ok){const x=rela.de(id);if(ok)apunta(x,'perdon');else x.ag=lim((x.ag||0)-6);rela.guarda()},
  /* lo que contaría de ti */cuenta(id){const x=rela.de(id,false),r=x.rec||{},l=Object.entries(r).filter(([k])=>MALO[k]||BUENO[k]).sort((a,b)=>b[1].t-a[1].t).slice(0,6).map(([k,q])=>`${MALO[k]?'👎':'👍'} ${(MALO[k]||BUENO[k])[2]}${q.n>1?` (${q.n} veces)`:''}, ${cuando(q.t)}`);const g=api.agravio(id);return[g>45?'Está muy enfadado contigo.':g>15?'Está algo molesto contigo.':g>4?'Casi se le ha pasado el enfado.':l.length?'No te guarda rencor.':'Aún no tiene recuerdos contigo.',...l,g>8?'Puedes pedirle perdón al hablar, en «Amistad».':'']},
  cuadro(dt){t-=dt;for(const a of gente()?gente().personas():[])if(a.trato>0)a.trato-=dt;if(t>0||!gente()||rela.activa)return;t=.6;const y=yo(),v=velocidad();
   for(const a of gente().personas()){if(a.trato>0||!a.figura||a.hablando||a.caida>0)continue;const d=Math.hypot(a.x-y.x,a.z-y.z);if(d>6.5)continue;const id=a.persona,x=rela.de(id,false);if(!x.agT&&!(x.am>30))continue;const g=api.agravio(id);
    if(g>38){a.trato=45;a.prisa=Math.max(a.prisa||0,4);a.lado=-a.lado;rela.responde(a,al(['😨','😠','😤']));return}
    if(g>12){a.trato=50;rela.responde(a,al(['😒','🙄','😤']));return}
    if(x.am>30&&d<5){a.trato=80;if(a.figura){a.figura.gesto='saluda';setTimeout(()=>{if(a.figura&&a.figura.gesto==='saluda')a.figura.gesto=null},2400)}rela.responde(a,'👋');return}}
   for(const q of gente().animales()){if(!q.v||q.fuera||q.juego||q.mimo)continue;const d=Math.hypot(q.x-y.x,q.z-y.z);if(d>7)continue;const m=(A[rela.yoId()]||{})[q.memo||(animal(q),q.memo)];if(!m||!m.agT)continue;enfria(m);q.trato=(q.trato||0)-.6;
    if(m.ag>22){if(d<4.5&&(v>1.5||m.ag>60&&v>.5)&&!(q.trato>0)){q.trato=7;huye(q,3);ayuda(`${q.nombre==='el gatito'?'🐈':'🐕'} Se acuerda de lo que le hiciste y se aparta. Acércate despacio y dale de comer`)}}
    else if(m.am>22&&!(q.trato>0)&&d>1.6){q.trato=70;gente().jugar(q,'sigue',0,null,12);audio.animal(q.nombre);ayuda(`${q.linda?'🐶 Linda':q.nombre==='el gatito'?'🐈 El gatito':'🐕 El perrito'} te reconoce y viene contigo`)}}}};let t=0;return api}
