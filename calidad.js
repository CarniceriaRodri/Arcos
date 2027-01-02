/* Fluidez ante todo: se mide lo que tarda cada imagen y se ajusta solo.
   Primero se baja un poco la resolución (casi no se nota), después el escalón de calidad y, si el móvil sigue apurado o se calienta, se fija a 30 imágenes por segundo.
   Antes de tocar la resolución se mira quién frena: si es el procesador, bajarla solo quita nitidez, así que se deja (y si se había bajado, se devuelve).
   Tres perfiles a mano: económico (30 imágenes, poca batería), equilibrado y alto. */
export const PERFILES=[['auto','✨','Automática'],['economico','🔋','Económica'],['equilibrado','⚖️','Equilibrada'],['alto','💎','Alta']];
const FIJO={economico:0,equilibrado:1,alto:2},VIEJO={fluida:'economico',bonita:'alto'},RES=[1,.87,.75,.65];
export function calidad({aplicar,movil}){let modo='auto',nivel=movil?1:2,techo=2,res=0,treinta=false;try{modo=localStorage.getItem('calidad')||modo;modo=VIEJO[modo]||modo;const n=parseInt(localStorage.getItem('calidadNivel'));if(n>=0&&n<=2)nivel=n}catch(e){}if(!PERFILES.some(p=>p[0]===modo))modo='auto';
 let l=[],sc=0,limite='—',desde=0,bien=0,mal=0;const poner=n=>{nivel=n;l=[];aplicar(n,RES[res]);try{localStorage.setItem('calidadNivel',n)}catch(e){}};if(modo in FIJO)nivel=FIJO[modo];treinta=modo==='economico';aplicar(nivel,1);
 return{get modo(){return modo},get nivel(){return nivel},get escala(){return RES[res]},get treinta(){return treinta},/* quién manda ahora mismo en la velocidad */get limite(){return limite},
  elegir(m){modo=m;techo=2;bien=mal=res=0;treinta=m==='economico';try{localStorage.setItem('calidad',m)}catch(e){}poner(m in FIJO?FIJO[m]:nivel)},
  /* vuelve a la nitidez completa del nivel en que está */entera(){bien=mal=res=0;poner(nivel)},
  /* tras perder la pantalla por falta de memoria se vuelve en lo más ligero */
  aprieta(){techo=0;res=1;poner(0)},
  /* ¿se salta este cuadro? Las pantallas de 120 Hz no gastan el doble; el perfil económico va a 30 */
  salta:ms=>ms<(treinta?29:11),
  /* al entrar en el paseo se cargan cosas: los primeros segundos no cuentan */
  gracia(t,s=5){desde=t+s*1000;l=[];sc=0},
  cuadro(t,ms,cpu=0){if(t<desde||ms>400){sc=0;l=[];return}l.push(ms);sc+=cpu;if(l.length<45)return;const o=l.slice().sort((a,b)=>a-b),media=o[o.length>>1],pro=sc/l.length,grafica=pro<media*.62;l=[];sc=0;limite=media<20?'va sobrado':grafica?'gráfica':'procesador';
   if(modo!=='auto'){/* en equilibrada y alta no se toca la calidad elegida, solo la nitidez y solo si sirve */if(modo==='economico')return;if(media>33&&grafica&&res<2){res++;bien=0;poner(nivel);desde=t+3000}else if(res>0&&(!grafica&&media>24||media<23&&++bien>5)){res--;bien=0;poner(nivel);desde=t+3000}return}
   if(treinta){/* con holgura un buen rato, se prueba otra vez a ir libre */if(media<34&&++bien>40){bien=0;treinta=false;desde=t+1500}else if(media>40&&res<RES.length-1){res++;poner(nivel)}return}
   if(media>31){bien=0;if(grafica&&res<2&&(res<1||nivel===0)){res++;poner(nivel)}else if(nivel>0){techo=nivel-1;res=1;poner(nivel-1)}else if(grafica&&res<RES.length-1){res++;poner(nivel)}else if(++mal>3){mal=0;treinta=true}desde=t+1500}
   else if(media<20){if(++bien>7){bien=0;if(res>0){res--;poner(nivel)}else if(nivel<techo)poner(nivel+1);desde=t+1500}}else bien=0}}}
