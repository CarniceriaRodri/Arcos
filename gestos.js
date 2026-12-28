/* Lo que hacen las manos en casa. Cada gesto dice dónde está cada mano en cada momento (en metros, desde los pies: x a la izquierda, y arriba, z al frente)
   y qué lleva en ella; el cuerpo sigue con su movimiento capturado y los brazos se doblan solos hasta llegar. */
const S=Math.sin,C=Math.cos,PI=Math.PI,suave=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)},mez=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
export const GESTOS={
 /* R y L: dónde está cada mano (la muñeca o, si punta:1, la punta de lo que lleva); mR y mL: hacia dónde van los dedos y mira la palma;
    gR y gL: cómo se cierran; dir y arr: hacia dónde apunta y qué cara lleva arriba el objeto de la mano */
 /* cortar en la tabla: golpes cortos de cuchillo; la otra mano sujeta con los dedos recogidos y se va apartando */
 cortar(t){const c=t%4.2,junta=c>3.3,k=Math.abs(S(t*7)),x=-.02-((t*.05)%.05);return{R:junta?[x+S(t*6)*.04,.925,.5]:[x,.925+k*.035,.5],L:[.115+S(t*.7)*.006,1.0,.4],mL:[[-.5,-.45,.6],[-.3,-1,-.2]],gL:'pellizco',util:'cuchillo',punta:1,dir:junta?[.5,-.12,.8]:[.18,-.12+k*.3,1],arr:junta?[.4,1,0]:[0,1,0],cab:.5}},
 /* remover la olla: vueltas con la cuchara; de vez en cuando prueba el guiso */
 remover(t,q){const c=t%9,p=c>7?suave(S((c-7)/2*PI)*1.5):0,a=t*2.6,R=[S(a)*.05,.98,.46+C(a)*.045],b=q.boca;return{R:mez(R,[b[0]-.01,b[1]-.01,b[2]+.03],p),L:[.2,1.0,.38],mL:[[-.5,-.3,.8],[-.2,-1,-.1]],gL:'suelta',util:'cuchara',punta:1,dir:mez([.12+S(a)*.12,-1,.25+C(a)*.1],[.55,.02,-.85],p),arr:mez([0,.3,1],[0,1,0],p),cab:.42-p*.4}},
 /* saltear: la izquierda mueve la sartén por el mango */
 freir(t){const c=t%3.2,s=c<.7?S(c/.7*PI*2)*.05:0;return{R:[-.02+S(t*2.3)*.05,.95,.47+C(t*2.3)*.035],L:[.13,1.0,.3+s],mL:[[-.15,-.1,1],[-.85,-.5,0]],gL:'puno',util:'cuchara',punta:1,dir:[.2,-.85,.5],arr:[0,.5,.85],sarten:s,cab:.45}},
 fregar(t){const a=t*4.4;return{R:[-.05+S(a)*.06,.955,.36+C(a)*.05],L:[.13+S(a*.5)*.02,.96,.36],mL:[[-.5,-.25,.8],[-.75,-.5,-.3]],gL:'plato',util:'estropajo',dir:[.45,-.3,.85],arr:[-.3,1,.15],cab:.5}},
 nevera(t){const k=suave(t/.5);return{R:mez([-.2,1.0,.25],[-.24,1.1,.34],k),mR:[[.25,.1,1],[1,0,-.25]],gR:'puno',L:t>1?[.13+S(t*1.7)*.05,1.13+S(t*1.1)*.16,.4]:null,mL:[[-.1,.1,1],[-1,-.2,0]],gL:'vaso',cab:.1}},
 servir(t){return PLATO(.985,.3,.1)},
 /* llevar un plato por la casa: codos doblados, plato a la altura del pecho bajo y la vista al frente */
 llevar(t){return PLATO(1.035+S(t*8.4)*.006,.27,-.04)},
 /* comer: baja al plato, pincha y lo lleva a la boca */
 comer(t,q){const c=t%3.6/3.6,k=c<.34?0:c<.52?suave((c-.34)/.18):c<.66?1:c<.86?1-suave((c-.66)/.2):0,pin=c<.3?Math.abs(S(c/.3*PI*2)):0,b=q.boca,hondo=q.cuchara?.035:.02,pl=[S(t*.9)*.02,q.mesa+hondo+.045*pin,.35];const R=mez(pl,[b[0],b[1],b[2]+.012],k);R[1]+=S(k*PI)*.03;R[2]+=S(k*PI)*.05;return{R,L:[.2,q.mesa+.055,.2],mL:[[-.75,-.12,.6],[-.05,-1,0]],util:q.cuchara?'cucharilla':'tenedor',punta:1,dir:mez([.18,q.cuchara?-.5:-.85,.6],[.62,.02,-.8],k),arr:mez([0,.6,.8],[0,1,0],k),bocado:c>.3&&c<.6,polo:[.75,-.7,-.1],cab:.3-k*.18}},
 beber(t,q){const c=t%4/4,k=c<.2?suave(c/.2):c<.55?1:c<.75?1-suave((c-.55)/.2):0,b=q.boca,v=k*(c<.55?suave((c-.18)/.2):1);return{R:mez([-.07,(q.sent?q.mesa+.13:1.1),.3],[b[0],b[1]-.004,b[2]+.012+.018*v],k),L:null,util:q.taza||'taza',punta:1,dir:[.93,0,.36],arr:mez([0,1,0],[-.25,.72,-.7],v),polo:[.8,-.6,0],cab:.05-v*.12}},
 morder(t,q){const c=t%2.8/2.8,k=c<.25?suave(c/.25):c<.5?1:c<.75?1-suave((c-.5)/.25):0,b=q.boca;return{R:mez([-.08,1.12,.28],[b[0]-.01,b[1]-.01,b[2]+.0],k),L:null,util:q.gm&&q.gm.pieza||'manzana',punta:1,dir:mez([.9,.2,.1],[.45,.1,-.9],k),arr:[0,1,0],polo:[.8,-.6,0],cab:.1}},
 teclear(t,q){const y=q.mesa+.075,p=(f,d)=>Math.max(0,S(t*f+d))*.01;return{R:[-.1+S(t*2.1)*.025,y+p(9,0),.25],mR:[[.2,-.18,1],[.1,-1,-.15]],gR:'pellizco',L:[.1+S(t*1.7)*.025,y+p(10.3,1),.25],mL:[[-.2,-.18,1],[-.1,-1,-.15]],gL:'pellizco',cab:.25}},
 /* leer: el libro se sujeta por los bordes, dedos por detrás y pulgares por delante; cada poco la derecha pasa la hoja */
 leer(t,q){const y=q.sent?.98:1.2,T=7,n=Math.floor(t/T),c=t%T,a=-.62,z=.33,X=.146;/* 0 a 1: suelta, coge la esquina, la lleva al otro lado y vuelve */const k=Math.max(0,(c-4.4)/2.4),A=ac=>[0,-S(a),C(a)],n0=[0,S(-a),-C(a)],v=[0,C(a),-S(a)],pt=(x,u,d)=>[x,y+v[1]*u+n0[1]*d,z+v[2]*u+n0[2]*d];
  const agarra=s=>[pt(s*(X+.045),-.075,-.018),[[-s*.62,v[1]*.72,v[2]*.72],[-s*.25,n0[1],n0[2]]],'libro'];const iz=agarra(1),de=agarra(-1);let R=de[0],mR=de[1],gR=de[2],h=0;
  if(k>0){const q1=suave(k/.24),q2=suave((k-.24)/.44),q3=suave((k-.72)/.28),an=PI*q2,px=-C(an)*.125,pd=S(an)*.1+.03,mano=pt(px-.075+q2*.0,-.1,pd+.035);h=q2;const w=q1*(1-q3);R=mez(de[0],mano,w);mR=[mez(de[1][0],[.62,v[1]*.75,v[2]*.75],w),mez(de[1][1],[.45+.4*q2,-n0[1],-n0[2]],w)];if(w>.35)gR='pellizco'}
  return{R,mR,gR,L:iz[0],mL:iz[1],gL:'libro',libro:[0,y,z],cara:[n0,v],hoja:h,pag:n,fijo:q.sent?1:0,polo:[.9,-.75,-.15],cab:.42}},
 movil(t,q){const y=q.sent?1.0:1.2,g=Math.max(0,S(t*5))*.012;return{R:[-.045,y+.03,.3],util:'movil',punta:1,dir:[.06,-.52,.85],arr:[0,.85,.52],L:[.115+S(t*1.3)*.008,y-.03+S(t*2.1)*.012,.235+g*.6],mL:[[-.72,.42,.45],[-.45,-.3,.85]],gL:'toca',cab:.45}},
 dientes(t,q){const b=q.boca;return{R:[b[0]+.02+S(t*17)*.014,b[1]+.002,b[2]+.006],L:[.16,.99,.28],mL:[[-.3,-.2,1],[-.1,-1,-.2]],util:'cepillo',punta:1,dir:[.93,.12,-.2],arr:[.1,.1,-1],polo:[.85,-.5,0],cab:.08}},
 manos(t){const a=t*7;return{R:[-.075+S(a)*.012,1.02+C(a)*.012,.31],mR:[[.45,-.25,.85],[.85,0,-.4]],gR:'plato',L:[.075-S(a)*.012,1.02-C(a)*.012,.31],mL:[[-.45,-.25,.85],[-.85,0,-.4]],gL:'plato',cab:.45}},
 pelo(t){return{R:[-.15,1.7+S(t*3)*.03,.05+C(t*3)*.03],mR:[[.7,.55,-.3],[.7,-.6,0]],gR:'libro',L:[.16,1.02,.2],cab:0}},
 jugar(t){return{R:[-.12+S(t*2.2)*.08,.3+Math.abs(S(t*3))*.1,.38],gR:'pellizco',L:[.12+S(t*1.8+1)*.07,.3+Math.abs(S(t*2.6+2))*.08,.38],gL:'pellizco'}},
 /* abrir y buscar: cajón a media altura, cajón bajo, armario de arriba y ropero */
 cajon(t){const k=suave(t/.45);return{R:mez([-.16,.9,.25],[-.1,.84,.5-.12*suave((t-.4)/.3)],k),mR:[[.25,-.35,1],[.15,-1,0]],gR:'pellizco',L:t>.8?[.12+S(t*7)*.03,.86,.42]:[.18,.95,.2],mL:[[-.2,-.5,1],[-.2,-1,0]],gL:'pellizco',cab:.5}},
 cajonB(t){return{R:[-.1,.5+S(t*6)*.01,.44],mR:[[.2,-.6,.9],[.1,-1,0]],gR:'pellizco',L:t>.7?[.1+S(t*7)*.03,.5,.42]:[.16,.62,.3],mL:[[-.2,-.6,.9],[-.1,-1,0]],gL:'pellizco',cab:.6,dobla:.62}},
 alto(t){const k=suave(t/.5);return{R:mez([-.18,1.2,.25],[-.12+S(t*3)*.03,1.62,.42],k),mR:[[.15,.45,1],[.2,-.8,.5]],gR:'vaso',L:null,cab:-.5*k}},
 armario(t){const k=suave(t/.5);return{R:mez([-.2,1.05,.25],[-.2+S(t*2)*.05,1.25+S(t*1.4)*.12,.44],k),mR:[[.2,.1,1],[.9,0,-.2]],gR:'vaso',L:mez([.2,1.05,.25],[.2,1.15+S(t*1.7)*.15,.42],k),mL:[[-.2,.1,1],[-.9,0,-.2]],gL:'vaso',cab:.05}},
 coge(t){const k=S(Math.min(1,t/.9)*PI);return{R:[-.13,.95-.12*k,.2+.26*k],mR:[[.2,-.35,1],[.5,-.8,0]],gR:t>.45?'vaso':'suelta',L:null,cab:.4*k}},
 agacha(t){return{R:[-.12+S(t*4)*.03,.36,.46],mR:[[.2,-.6,.8],[.3,-1,0]],gR:'pellizco',L:[.13+S(t*3.4)*.03,.38,.44],mL:[[-.2,-.6,.8],[-.3,-1,0]],gL:'pellizco',cab:.55,agacha:1}},
 lanza(t){const k=Math.min(1,t/.5),a=k<.45?suave(k/.45):1,b=k<.45?0:suave((k-.45)/.4);return{R:mez(mez([-.2,1.0,.15],[-.3,1.62,-.18],a),[-.12,1.5,.5],b),mR:[[.1,.7-b,.6],[.2,.2,1]],gR:b>.6?'abierta':'vaso',L:[.2,1.1,.3],cab:-.05}},
 /* jugar a la consola, a las cartas o al puzle; escribir, mirar con lupa y regar */
 mandoJuego(t,q){const y=q.sent?.86:1.08,v=()=>S(t*11)*.004;return{R:[-.085,y+v(),.3],mR:[[.35,.15,1],[.75,.35,-.3]],gR:'movil',L:[.085,y-v(),.3],mL:[[-.35,.15,1],[-.75,.35,-.3]],gL:'movil',cab:.12}},
 cartas(t,q){const y=q.sent?.88:1.1,c=t%3/3,k=c>.6?S((c-.6)/.4*PI):0;return{R:[-.12+k*.03,y+k*.05,.27+k*.12],mR:[[.5,.3,.8],[.6,-.3,-.6]],gR:'pellizco',L:[.1,y+.02,.27],mL:[[-.5,.5,.7],[-.6,.2,-.7]],gL:'libro',cab:.4}},
 escribe(t){return{R:[-.08+S(t*.8)*.05,.86+Math.abs(S(t*9))*.006,.34+S(t*9)*.006],mR:[[.35,-.45,.8],[.7,-.7,-.1]],gR:'lapiz',L:[.12,.85,.32],mL:[[-.6,-.1,.7],[0,-1,0]],gL:'abierta',cab:.5}},
 lupa(t,q){const b=q.boca;return{R:[-.13+S(t)*.05,b[1]-.2+S(t*1.4)*.05,.34],mR:[[.4,.7,.5],[.4,.2,-.9]],gR:'vaso',L:null,cab:.3}},
 riega(t){return{R:[-.12+S(t*1.5)*.08,1.12,.36],mR:[[.1,-.35,1],[1,.1,0]],gR:'puno',L:null,cab:.35}},
 merendar(t,q){return GESTOS.beber(t,q)}};
/* plato en las dos manos: dedos por debajo y pulgares en el borde */function PLATO(y,z,cab){const m=s=>[[-s*.42,.0,.9],[-s*.55,.85,.12]];return{R:[-.165,y,z],mR:m(-1),gR:'plato',L:[.165,y,z],mL:m(1),gL:'plato',cab}}
/* bocadillos con dibujo sobre la cabeza: nube al pensar, globo al hablar */
export function bocadillos(THREE,escena){const memo=new Map(),vivos=[],textura=(e,habla)=>{const k=e+habla;if(memo.has(k))return memo.get(k);const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='rgba(255,255,255,.96)';g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=7;g.beginPath();if(habla){g.roundRect(14,10,100,84,34);g.moveTo(40,88);g.lineTo(34,120);g.lineTo(68,90)}else{for(const[x,y,r]of[[42,44,27],[72,34,27],[92,54,25],[66,64,30],[36,62,21]]){g.moveTo(x+r,y);g.arc(x,y,r,0,7)}g.moveTo(46,102);g.arc(38,102,8,0,7);g.moveTo(29,117);g.arc(24,117,5,0,7)}g.fill();g.shadowBlur=0;g.font='54px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(e,65,habla?54:53);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;memo.set(k,t);return t};
 return{decir(q,e,{habla=false,s=2.6}={}){for(const v of vivos)if(v.q===q)v.t=Math.max(v.t,v.s-.15);const o=new THREE.Sprite(new THREE.SpriteMaterial({map:textura(e,habla),transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));o.renderOrder=20;o.center.set(habla?.3:.22,0);escena.add(o);vivos.push({q,o,t:0,s})},
  cuadro(dt,cam){for(let i=vivos.length-1;i>=0;i--){const v=vivos[i];v.t+=dt;const q=v.q,a=Math.min(1,v.t/.18),b=Math.min(1,Math.max(0,(v.s-v.t)/.18)),k=(a<1?1.12*Math.sin(a*PI/2):1)*b;if(v.t>=v.s||!q.caj.parent){escena.remove(v.o);v.o.material.dispose();vivos.splice(i,1);continue}v.o.visible=q.caj.visible;const d=cam.position.distanceTo(v.o.position),e=Math.max(.24,Math.min(.62,d*.062));v.o.scale.setScalar(e*Math.max(.01,k));v.o.position.set(q.x,q.y+(q.tumbado?.55:(q.sent?1.36:1.84)*(q.talla||1)),q.z)}},limpia(){for(const v of vivos)escena.remove(v.o);vivos.length=0}}}
