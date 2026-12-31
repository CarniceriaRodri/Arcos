/* La voz de los perros y gatos: grabaciones del autor (audio/CREDITOS.txt) elegidas según el animal, su tamaño y lo que esté pasando.
   El perro grande suena más grave y más largo que el pequeño; comer y beber son los mismos para todos, a su ritmo. */
const al=l=>l[Math.random()*l.length|0],gatuno=q=>q.nombre==='el gatito';
/* tono de la voz, y ritmo y fuerza al comer, según el tamaño */
const TAM=q=>{const f=q.figura;return gatuno(q)?{voz:1,come:1.26,bebe:1.25,v:.55}:f&&f.alto<.7?{voz:1.04,come:1.1,bebe:1.1,jad:1.22,v:.75}:{voz:.64,come:.82,bebe:.8,jad:.9,v:1}};
const VOZ={perro:{saludo:['ladrido1','ladrido3'],pide:['ladrido2','ladrido4'],juego:['ladrido3','ladrido1','ladrido4'],aviso:['ladrido5']},gato:{saludo:['maullido4','maullido1'],pide:['maullido2','maullido5','maullido3'],juego:['maullido1','maullido4'],contento:['maullido_bajo','maullido1']}};
const PERRO=['ladrido1','ladrido2','ladrido3','ladrido4','ladrido5','ganido','jadeo'],GATO=['maullido1','maullido2','maullido3','maullido4','maullido5','maullido_bajo','bufido1','bufido2','ronroneo'],TODOS=['comer','beber'];
export function fauna(audio,{suelo}){const est=new Map(),de=q=>est.get(q)||est.set(q,{b:{},t:0}).get(q),en=(q,h)=>({x:q.x,y:suelo(q.x,q.z)+.42+h,z:q.z});let ult='';
 const dice=(q,n,vol,tono,espera=0)=>{const T=TAM(q);de(q).calla=.5;if(audio.hay(n)){audio.suena(n,en(q,.4),{vol,tono:T.voz*tono*(.97+Math.random()*.06),cerca:4,lejos:75,espera});return}audio.pide([n]);audio.ladra(en(q,.4),{gato:gatuno(q),agudo:gatuno(q)?1:q.figura&&q.figura.alto<.7?1.45:.95})};
 const motivo=q=>{const m=q.juego&&q.juego.modo;return m==='sigue'?'pide':/^(pelota|alegre|rueda|zarpa)$/.test(m||'')?'juego':'saludo'};
 const api={/* un ladrido o un maullido, el que toque ahora */habla(q,m=motivo(q),espera=0){const L=VOZ[gatuno(q)?'gato':'perro'],l=L[m]||L.saludo;let n=al(l);if(l.length>1)while(n===ult)n=al(l);ult=n;dice(q,n,gatuno(q)?(n==='maullido_bajo'?.3:.42):.55+.2*TAM(q).v,m==='juego'?1.06:m==='pide'?.97:1,espera)},
  /* un susto o un golpe: el gato bufa y el perro gañe */asusta(q){const e=de(q);if(e.sus>performance.now())return;e.sus=performance.now()+2500;dice(q,gatuno(q)?al(['bufido1','bufido2']):'ganido',.6,1)},
  cuadro(dt,lista,yo){for(const q of lista){const d=Math.hypot(q.x-yo.x,q.z-yo.z);if(d>30&&!est.has(q))continue;const e=de(q),ga=gatuno(q),f=q.figura,T=TAM(q),J=q.juego&&q.juego.modo,g=f&&f.gesto;if(!e.pide&&d<30){e.pide=1;audio.pide(ga?GATO:PERRO);audio.pide(TODOS)}
    if(J!==e.J){e.J=J;if(J==='huye')api.asusta(q)}e.calla=Math.max(0,(e.calla||0)-dt);
    const come=g==='come';/* a gusto: ronronea mientras se le mima y un ratito más */e.gus=ga&&/^(mimo|frota|amasa|panza)$/.test(g||'')?3:Math.max(0,(e.gus||0)-dt);/* jadea al correr, y un rato después */const v=q.quieto?0:q.vel||0;e.can=v>2.2?7:Math.max(0,(e.can||0)-dt);
    const quiere={comer:come&&!f.bebe?1:0,beber:come&&f.bebe?1:0,ronroneo:ga&&!come?Math.min(1,e.gus/2)*(e.calla?.4:1):0,jadeo:!ga&&!come&&!e.calla&&d<12?(e.can?.9:g==='mimo'||g==='panza'||J==='sigue'&&!v?.55:0):0};
    for(const n in quiere){const k=quiere[n];if(!k&&!e.b[n])continue;const b=e.b[n]||(e.b[n]=audio.bucle(n,{cerca:2.2,lejos:20,vol:{comer:1.5,beber:1.7,ronroneo:.9,jadeo:.75}[n]}));b.pon(en(q,.2),k*(n==='ronroneo'?1:T.v),n==='comer'?T.come:n==='beber'?T.bebe:n==='jadeo'?T.jad||1:.98,dt)}}}};
 return api}
