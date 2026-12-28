/* Lo que hacen las manos en casa. Cada gesto dice dónde está cada mano en cada momento (en metros, desde los pies: x a la izquierda, y arriba, z al frente)
   y qué lleva en ella; el cuerpo sigue con su movimiento capturado y los brazos se doblan solos hasta llegar. */
const S=Math.sin,C=Math.cos,PI=Math.PI,suave=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)},mez=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
export const GESTOS={
 /* cortar en la tabla: golpes cortos y, cada poco, junta lo cortado */
 cortar(t){const c=t%4.2,junta=c>3.3,k=Math.abs(S(t*8.5));return{R:junta?[-.1+S(t*6)*.05,.945,.43]:[-.09+((t*.11)%.1),.94+k*.055,.4],L:[.09,.945,.43+S(t*.7)*.01],util:'cuchillo',giro:[junta?0:.3-k*.34,-.25,junta?.4:0]}},
 /* remover la olla: vueltas con la cuchara; de vez en cuando prueba el guiso */
 remover(t,q){const c=t%9,p=c>7?S((c-7)/2*PI):0,a=t*3.1,R=[-.08+S(a)*.055,1.13,.46+C(a)*.05];return{R:p?mez(R,[-.05,q.boca[1]-.03,q.boca[2]+.17],suave(p*1.4)):R,L:[.17,1.0,.4],util:'cuchara',giro:[p?1.3*(1-suave(p*1.4))+.1:1.3,p*2.6,S(a)*.12]}},
 /* saltear: la sartén se mueve por el mango */
 freir(t){const c=t%3.2,s=c<.7?S(c/.7*PI*2)*.05:0;return{R:[-.02+S(t*2.3)*.05,1.03,.44+C(t*2.3)*.03],L:[.12,.97,.36+s],util:'cuchara',giro:[1.05,0,0],sarten:s}},
 fregar(t){const a=t*4.4;return{R:[-.06+S(a)*.06,.93,.42+C(a)*.05],L:[.08+S(a*.5)*.02,.92,.42],util:'estropajo',giro:[0,0,0]}},
 nevera(t){const k=suave(t/.5);return{R:mez([-.2,1.0,.25],[-.22,1.12,.36],k),L:t>1?[.12+S(t*1.7)*.05,1.15+S(t*1.1)*.18,.42]:null}},
 servir(t){return{R:[-.13,1.0,.36],L:[.13,1.0,.36]}},
 /* llevar un plato por la casa: codos doblados, plato a la altura del pecho bajo y la vista al frente */
 llevar(t){const s=S(t*8.4)*.006;return{R:[-.15,1.055+s,.33],L:[.15,1.055+s,.33]}},
 /* comer: baja al plato, pincha y lo lleva a la boca */
 comer(t,q){const c=t%3.1/3.1,k=c<.32?0:c<.5?suave((c-.32)/.18):c<.68?1:c<.86?1-suave((c-.68)/.18):0,pinza=c<.3?Math.abs(S(c/.3*PI*2))*.022:0,pl=[-.07,q.mesa+.095-pinza,.33];return{R:mez(pl,[-.045,q.boca[1]-.055,q.boca[2]+.13],k),L:[.2,q.mesa+.035,.26],util:q.cuchara?'cucharilla':'tenedor',giro:[.95-k*.85,.35+k*2.35,0],bocado:c>.3&&c<.62}},
 beber(t,q){const c=t%4/4,k=c<.2?suave(c/.2):c<.55?1:c<.75?1-suave((c-.55)/.2):0;return{R:mez([-.12,q.sent?q.mesa+.12:1.06,.27],[-.05,q.boca[1]-.035,q.boca[2]+.065],k),L:null,util:q.taza||'taza',giro:[-k*.65,PI*.12,0]}},
 morder(t,q){const c=t%2.8/2.8,k=c<.25?suave(c/.25):c<.5?1:c<.75?1-suave((c-.5)/.25):0;return{R:mez([-.13,1.1,.27],[-.03,q.boca[1]-.04,q.boca[2]+.07],k),L:null,util:'manzana',giro:[0,0,0]}},
 teclear(t,q){const y=q.mesa+.055;return{R:[-.08+S(t*2.1)*.03,y+Math.abs(S(t*9))*.012,.36],L:[.08+S(t*1.7)*.03,y+Math.abs(S(t*10.3+1))*.012,.36]}},
 leer(t,q){const y=q.sent?.93:1.16,p=t%6>5.4?S((t%6-5.4)/.6*PI):0;return{R:[-.1+p*.12,y+p*.05,.33],L:[.1,y,.33],libro:[0,y+.045,.345,-.62]}},
 movil(t,q){const y=q.sent?.98:1.2;return{R:[-.035,y,.3],L:[.06+S(t*3)*.008,y-.01+Math.abs(S(t*5))*.012,.31],util:'movil',giro:[-.55,0,0]}},
 dientes(t,q){return{R:[-.075+S(t*17)*.014,q.boca[1]-.03,q.boca[2]+.075],L:[.12,.97,.3],util:'cepillo',giro:[0,1.35,0]}},
 manos(t){const a=t*7;return{R:[-.02+S(a)*.018,1.0+C(a)*.015,.4],L:[.02-S(a)*.018,1.0-C(a)*.015,.4]}},
 pelo(t){return{R:[-.12,1.72+S(t*3)*.03,.05+C(t*3)*.03],L:[.14,1.0,.2]}},
 jugar(t){return{R:[-.12+S(t*2.2)*.08,.3+Math.abs(S(t*3))*.1,.38],L:[.12+S(t*1.8+1)*.07,.3+Math.abs(S(t*2.6+2))*.08,.38]}},
 merendar(t,q){return GESTOS.beber(t,q)}};
/* bocadillos con dibujo sobre la cabeza: nube al pensar, globo al hablar */
export function bocadillos(THREE,escena){const memo=new Map(),vivos=[],textura=(e,habla)=>{const k=e+habla;if(memo.has(k))return memo.get(k);const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='rgba(255,255,255,.96)';g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=7;g.beginPath();if(habla){g.roundRect(14,10,100,84,34);g.moveTo(40,88);g.lineTo(34,120);g.lineTo(68,90)}else{for(const[x,y,r]of[[42,44,27],[72,34,27],[92,54,25],[66,64,30],[36,62,21]]){g.moveTo(x+r,y);g.arc(x,y,r,0,7)}g.moveTo(46,102);g.arc(38,102,8,0,7);g.moveTo(29,117);g.arc(24,117,5,0,7)}g.fill();g.shadowBlur=0;g.font='54px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(e,65,habla?54:53);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;memo.set(k,t);return t};
 return{decir(q,e,{habla=false,s=2.6}={}){for(const v of vivos)if(v.q===q)v.t=Math.max(v.t,v.s-.15);const o=new THREE.Sprite(new THREE.SpriteMaterial({map:textura(e,habla),transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));o.renderOrder=20;o.center.set(habla?.3:.22,0);escena.add(o);vivos.push({q,o,t:0,s})},
  cuadro(dt,cam){for(let i=vivos.length-1;i>=0;i--){const v=vivos[i];v.t+=dt;const q=v.q,a=Math.min(1,v.t/.18),b=Math.min(1,Math.max(0,(v.s-v.t)/.18)),k=(a<1?1.12*Math.sin(a*PI/2):1)*b;if(v.t>=v.s||!q.caj.parent){escena.remove(v.o);v.o.material.dispose();vivos.splice(i,1);continue}v.o.visible=q.caj.visible;const d=cam.position.distanceTo(v.o.position),e=Math.max(.24,Math.min(.62,d*.062));v.o.scale.setScalar(e*Math.max(.01,k));v.o.position.set(q.x,q.y+(q.tumbado?.55:(q.sent?1.36:1.84)*(q.talla||1)),q.z)}},limpia(){for(const v of vivos)escena.remove(v.o);vivos.length=0}}}
