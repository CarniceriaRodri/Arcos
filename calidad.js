/* Fluidez ante todo: se mide lo que tarda cada imagen y se sube o baja un escalón. En el móvil se empieza por el medio y se recuerda el que fue bien. */
export function calidad({aplicar,movil}){let modo='auto',nivel=movil?1:2,techo=2;try{modo=localStorage.getItem('calidad')||modo;const n=parseInt(localStorage.getItem('calidadNivel'));if(n>=0&&n<=2)nivel=Math.max(0,n)}catch(e){}
 let l=[],desde=0,bien=0;const poner=n=>{nivel=n;l=[];aplicar(n);try{localStorage.setItem('calidadNivel',n)}catch(e){}};if(modo==='fluida')nivel=0;if(modo==='bonita')nivel=2;aplicar(nivel);
 return{get modo(){return modo},get nivel(){return nivel},
  elegir(m){modo=m;techo=2;bien=0;try{localStorage.setItem('calidad',m)}catch(e){}poner(m==='fluida'?0:m==='bonita'?2:nivel)},
  /* al entrar en el paseo se cargan cosas: los primeros segundos no cuentan */
  gracia(t,s=5){desde=t+s*1000;l=[]},
  cuadro(t,ms){if(modo!=='auto'||t<desde||ms>400)return;l.push(ms);if(l.length<45)return;const o=l.slice().sort((a,b)=>a-b),media=o[o.length>>1];l=[];
   if(media>31&&nivel>0){techo=nivel-1;bien=0;poner(nivel-1);desde=t+1500}else if(media<20&&nivel<techo){if(++bien>7){bien=0;poner(nivel+1);desde=t+1500}}else bien=0}}}
