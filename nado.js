/* Posturas de playa y de agua: se suman a la animación de la figura justo después de animarla.
   El eje gira en los pies, así que al tumbarse el cuerpo se centra moviéndolo hacia atrás. */
const TAU=Math.PI*2,s=Math.sin;
export const POSTURAS={
 /* crol: brazos alternos, piernas que baten y cuerpo que rueda un poco */
 crol(P,t,k=1){const f=t*4.4;P.cuerpo.rotation.x=1.46;P.cuerpo.position.z=-.95;P.cuerpo.position.y=-.02;P.cuerpo.rotation.z=.16*s(f);
  P.brazos.forEach((e,i)=>{const a=f+i*Math.PI;e.rotation.x=-1.55-a%TAU;e.rotation.z=(i?1:-1)*.12;P.codos[i].rotation.x=-.75*Math.max(0,s(a+.6))*k});P.piernas.forEach((e,i)=>{e.rotation.x=.12+.2*s(t*11+i*Math.PI);P.rodillas[i].rotation.x=.12+.1*s(t*11+i*Math.PI-1)})},
 /* mantenerse a flote: de pie en el agua, remando suave con las manos */
 flota(P,t){P.cuerpo.rotation.x=.12;P.cuerpo.position.z=0;P.brazos.forEach((e,i)=>{const l=i?1:-1;e.rotation.z=l*(.75+.12*s(t*2.6));e.rotation.x=-.55+.3*s(t*2.6+1);P.codos[i].rotation.x=-.55});P.piernas.forEach((e,i)=>{e.rotation.x=-.45+.35*s(t*3.2+i*Math.PI);P.rodillas[i].rotation.x=.8+.35*s(t*3.2+i*Math.PI+.9)})},
 /* por debajo del agua: brazos atrás y patada */
 bucea(P,t){P.cuerpo.rotation.x=1.7;P.cuerpo.position.z=-.95;P.brazos.forEach((e,i)=>{const a=(1-Math.cos(t*2.4))*.5;e.rotation.x=-3+2.6*a;e.rotation.z=(i?1:-1)*(.15+.9*s(a*Math.PI))});P.piernas.forEach((e,i)=>{e.rotation.x=.28*s(t*7+i*Math.PI);P.rodillas[i].rotation.x=.2})},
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
/* deja la figura como estaba para volver a andar */
export function suelta(P){P.cuerpo.position.set(0,0,0);P.cuerpo.rotation.set(0,0,0)}
