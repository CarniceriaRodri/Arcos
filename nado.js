/* Posturas de playa y de agua: se suman a la animación de la figura justo después de animarla.
   El eje gira en los pies, así que al tumbarse el cuerpo se centra moviéndolo hacia atrás. */
const TAU=Math.PI*2,s=Math.sin;
/* recorridos de la mano por tramos [momento, valor], suavizados. En metros desde los pies de la figura: +z hacia donde nada */
const curva=(a,K)=>{let i=0;while(i<K.length-2&&a>K[i+1][0])i++;const[p,x]=K[i],[q,y]=K[i+1],t=Math.max(0,Math.min(1,(a-p)/(q-p||1))),A=K[i-1]||K[K.length-2],B=K[i+2]||K[1],m0=(y-(i?A[1]:x))/2,m1=((i+2<K.length?B[1]:y)-x)/2,t2=t*t,t3=t2*t;return x*(2*t3-3*t2+1)+y*(3*t2-2*t3)+m0*(t3-2*t2+t)+m1*(t3-t2)};
const DX=[[0,.08],[.25,.42],[.5,.3],[.62,.18],[.85,.2],[1,.08]],DY=[[0,.12],[.25,.1],[.5,.06],[.62,.1],[.85,.02],[1,.12]],DZ=[[0,1],[.25,.78],[.5,.25],[.62,-.02],[.85,.45],[1,1]];
const FUERA=[.9,.25,-.1];
/* pide a la figura que lleve la mano a un punto: el brazo se dobla solo */
const nueva=(f,l)=>f.manos[l]=(f.guardaManos||(f.guardaManos={}))[l]||(f.guardaManos[l]=f.grupo.position.clone());
export const POSTURAS={
 /* a perrito: el cuerpo va inclinado con la barbilla fuera; las manos reman por turnos bajo el pecho, sin salir del agua, y las piernas pedalean */
 perrito(P,c,f){const w=c*TAU;P.cuerpo.rotation.x=1.14+.02*s(w*2);P.cuerpo.rotation.y=.09*s(w);P.cuerpo.position.z=-.78;P.cuerpo.position.y=-.67+.018*s(w*2);f.polo=[.5,-.75,-.55];for(const[l,sg,o]of[['L',1,0],['R',-1,Math.PI]]){const m=f.manos[l]||nueva(f,l),a=w+o,at=.5-.5*Math.cos(a);/* alarga por arriba y vuelve tirando por debajo */m.set(sg*(.17+.05*s(a)),-.4+.13*s(a),.74-.3*at);f.agarre[l]='abierta'}
  P.piernas.forEach((e,i)=>{const a=w*1.5+i*Math.PI;e.rotation.x=-.38+.42*s(a);e.rotation.z=(i?1:-1)*.06;P.rodillas[i].rotation.x=.62+.42*s(a+1.2);if(P.pies)P.pies[i].rotation.x=.55+.2*s(a)});f.cabeceo=-.95},
 /* mantenerse a flote: de pie en el agua, las manos reman planas y las piernas pedalean */
 flota(P,t,f){const w=t*2.5;P.cuerpo.rotation.x=.1+.03*s(w);P.cuerpo.position.z=0;P.cuerpo.position.y=.025*s(w*2);if(f){f.polo=null;for(const[l,sg]of[['L',1],['R',-1]]){const m=f.manos[l]||nueva(f,l);m.set(sg*(.46+.16*s(w)),1.12+.05*Math.cos(w),.26+.06*s(w+.8))}}P.piernas.forEach((e,i)=>{const a=w*1.15+i*Math.PI;e.rotation.x=-.62+.42*s(a);e.rotation.z=(i?1:-1)*(.16+.12*Math.cos(a));P.rodillas[i].rotation.x=.85+.5*s(a+1.1);if(P.pies)P.pies[i].rotation.x=.35+.25*s(a)})},
 /* por debajo del agua: brazada larga hasta los muslos y patada de delfín */
 bucea(P,t,f){P.cuerpo.rotation.x=1.66+.05*s(t*4.2);P.cuerpo.position.z=-.95;if(f){f.polo=FUERA;const a=(t*.42)%1;for(const[l,sg]of[['L',1],['R',-1]]){const m=f.manos[l]||nueva(f,l);m.set(sg*curva(a,DX),curva(a,DY),curva(a,DZ))}f.cabeceo=-.25}P.piernas.forEach((e,i)=>{const a=t*4.2+i*.25;e.rotation.x=.24*s(a);P.rodillas[i].rotation.x=.24+.22*s(a-1.2);if(P.pies)P.pies[i].rotation.x=.8})},
 /* boca arriba en el agua */
 muerto(P,t){P.cuerpo.rotation.x=-1.5;P.cuerpo.position.z=.95;P.brazos.forEach((e,i)=>e.rotation.z=(i?1:-1)*(1.15+.06*s(t*1.3)));P.piernas.forEach((e,i)=>e.rotation.z=(i?1:-1)*.12)},
 bocarriba(P,t,k=0){P.cuerpo.rotation.x=-1.555;P.cuerpo.position.z=.92;P.cuerpo.position.y=.13;P.brazos.forEach((e,i)=>{e.rotation.z=(i?1:-1)*(i===k%2&&k>1?0:.16);if(k>1&&i===k%2){e.rotation.x=-2.7;P.codos[i].rotation.x=-1.9}});P.piernas.forEach((e,i)=>{if(i===(k&1)&&k){e.rotation.x=-.75;P.rodillas[i].rotation.x=1.4}else e.rotation.z=(i?1:-1)*.06})},
 bocabajo(P,t,k=0){P.cuerpo.rotation.x=1.56;P.cuerpo.position.z=-.92;P.cuerpo.position.y=.12;P.brazos.forEach((e,i)=>{e.rotation.x=-2.5;e.rotation.z=(i?1:-1)*.55;P.codos[i].rotation.x=-1.5});if(k)P.rodillas[k&1].rotation.x=1+.25*s(t*.9)},
 /* sentado en la toalla, apoyado en las manos */
 sentado(P,t,k=0){P.cuerpo.position.y=-.84;P.cuerpo.rotation.x=-.12;P.cuerpo.position.z=-.1;P.piernas.forEach((e,i)=>{e.rotation.x=k&1?-2.05:-1.42;e.rotation.z=(i?1:-1)*.1;P.rodillas[i].rotation.x=k&1?1.75:.06});P.brazos.forEach((e,i)=>{if(k&1){e.rotation.x=-1.05;P.codos[i].rotation.x=-.35;e.rotation.z=(i?-1:1)*.18}else{e.rotation.x=.62;e.rotation.z=(i?1:-1)*.22}})},
 /* paladas en el kayak: el tronco gira con el remo */
 rema(P,t,k=1){const f=s(t*3.1)*k;P.cuerpo.position.y=-.84;P.cuerpo.rotation.x=.06;P.cuerpo.rotation.y=.22*f;P.piernas.forEach((e,i)=>{e.rotation.x=-1.72;e.rotation.z=(i?1:-1)*.05;P.rodillas[i].rotation.x=.28});P.brazos.forEach((e,i)=>{const l=i?1:-1;e.rotation.x=-1.05-.35*l*f;e.rotation.z=l*.25;P.codos[i].rotation.x=-.65+.25*l*f})},
 /* de pie en la tabla, remo largo a un lado */
 pala(P,t){const f=s(t*2.2);P.cuerpo.rotation.x=.12+.1*Math.max(0,f);P.piernas.forEach((e,i)=>{e.rotation.x=-.28;e.rotation.z=(i?1:-1)*.1;P.rodillas[i].rotation.x=.42});P.brazos.forEach((e,i)=>{e.rotation.x=(i?-1.7:-1.0)-.3*f;e.rotation.z=i?-.35:.1;P.codos[i].rotation.x=i?-.7:-.35})},
 /* vóley: k = 0 espera con rodillas flexionadas, 1 golpea arriba */
 voley(P,t,k=0){P.piernas.forEach((e,i)=>{e.rotation.x-=.42*(1-k);e.rotation.z=(i?1:-1)*.12;P.rodillas[i].rotation.x+=.75*(1-k)});P.cuerpo.position.y-=.075*(1-k);P.cuerpo.rotation.x=.2*(1-k);P.brazos.forEach((e,i)=>{e.rotation.x=-.75-1.95*k;e.rotation.z=(i?1:-1)*(.12+.12*k);P.codos[i].rotation.x=-.75*(1-k)-.5*k*(1-k)*4})},
 ducha(P,t){P.cuerpo.rotation.x=-.06;P.brazos.forEach((e,i)=>{e.rotation.x=-2.5+.18*s(t*5+i*2);e.rotation.z=(i?-1:1)*.35;P.codos[i].rotation.x=-1.9})}};
/* Estilos con movimiento capturado de nadadores de verdad (CMU Graphics Lab, mocap.cs.cmu.edu): [velocidad natural en m/s, lo que baja la cadera, brazadas que se oyen por ciclo] */
export const ESTILOS={crol:[1.35,.07,2],espalda:[1.05,-.02,2],braza:[.95,.05,1],mariposa:[1.3,.08,1]};
/* deja puesta la brazada; el ritmo sigue a la velocidad. Devuelve cuánto hay que hundir la figura */
export function brazada(P,f,k,v){const E=ESTILOS[k];f.gesto=k;f.ritmo=Math.max(.72,Math.min(1.6,.35+.65*v/E[0]));f.manos.R=f.manos.L=null;f.polo=null;f.ladeo=0;f.cabeceo=0;P.cuerpo.position.x=P.cuerpo.position.z=0;P.cuerpo.rotation.y=P.cuerpo.rotation.z=0;
 /* en el crol se respira hacia el brazo que sale, un ciclo sí y otro no; en braza y mariposa, al sacar los hombros se mira al frente */
 const a=f.fase;if(a<(f.faseA??0)-.5)f.vueltas=(f.vueltas||0)+1;f.faseA=a;const pico=(c,w)=>{let d=Math.abs(a-c);d=Math.min(d,1-d);const b=Math.max(0,1-d/w);return b*b*(3-2*b)};if(k==='crol'&&(f.vueltas||0)%2)f.ladeo=pico(.12,.17)*.95;if(k==='braza')f.cabeceo=-.55*pico(.05,.24);if(k==='mariposa')f.cabeceo=-.4*pico(.42,.18);return E[1]}
/* deja la figura como estaba para volver a andar */
export function suelta(P,f){if(f){if(/^casa_(crol|espalda|braza|mariposa)$/.test(f.gesto||''))f.gesto=null;f.agarre.R=f.agarre.L='suelta';f.manos.R=f.manos.L=null;f.polo=null;f.ladeo=0;f.cabeceo=0}P.cuerpo.position.set(0,0,0);P.cuerpo.rotation.set(0,0,0)}
