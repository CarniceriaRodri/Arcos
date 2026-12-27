/* Pantalla de carga: Arcos se construye pieza a pieza sobre su peña mientras el perrito se asea.
   Solo usa animaciones CSS de posición y opacidad, que siguen fluidas aunque el mapa esté ocupando el procesador. */
(()=>{const caja=document.querySelector('#carga .pueblo');if(!caja)return;let html='',n=0;
 const pieza=(x,y,w,h,dibujo,d,clase='cae')=>{html+=`<svg class="${clase}" style="left:${x}px;top:${y}px;animation-delay:${d.toFixed(2)}s" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${dibujo}</svg>`;n++};
 const r=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`,p=(d,c)=>`<path d="${d}" fill="${c}"/>`;
 pieza(8,8,44,44,'<circle cx="22" cy="22" r="13" fill="#ffd45c"/><circle cx="22" cy="22" r="20" fill="#ffd45c33"/>',.1,'sube');
 /* la peña, en tres bloques, con sus grietas */
 pieza(0,122,116,68,p('M0 60L18 44L40 36L62 16L88 6L116 0V68H0Z','#b98f55')+p('M40 36L62 16L58 68H34Z','#a67c45')+p('M88 6L100 3L96 40L84 68H74Z','#cda56a'),.0,'sube');
 pieza(115,118,96,72,p('M0 4L30 0L70 0L96 4V72H0Z','#c49a5e')+p('M20 1L34 0L28 40L34 72H16Z','#a67c45')+p('M66 0L80 2L72 30L78 72H62Z','#d6b076'),.25,'sube');
 pieza(210,122,110,68,p('M0 0L40 4L58 12L66 34L74 58L110 62V68H0Z','#b98f55')+p('M40 4L58 12L66 34L72 68H46Z','#97703c')+p('M12 1L22 2L18 68H8Z','#a67c45'),.5,'sube');
 pieza(0,180,320,14,p('M0 6Q40 0 80 6T160 6T240 6T320 6V14H0Z','#3f83a6')+p('M30 9h26M120 10h30M226 9h24','none')+'<path d="M30 9h26M120 10h30M226 9h24" stroke="#bfe3f0" stroke-width="1.4" stroke-linecap="round"/>',.8,'sube');
 /* casas encaladas: [x, y de la base, ancho, alto, tejado, segundo] */
 const casa=([x,b,w,h,t,d])=>{const T=t?7:2,v=[];for(let i=0;i<Math.floor((w-4)/9);i++)for(let j=0;j<Math.floor((h-9)/10);j++)v.push(r(5+i*9,T+4+j*10,4,5,'#33505f'));
  pieza(x,b-h-T,w,h+T,(t?p(`M0 ${T}L4 0H${w-4}L${w} ${T}Z`,'#b5613a'):r(0,0,w,2,'#dcd6c8'))+r(0,T,w,h,x%3?'#fbf9f3':'#f1ede2')+r(0,T+h-3,w,3,x%2?'#c9a35f':'#9fb0b8')+v.join('')+r(w/2-2.5,T+h-8,5,8,'#7a4a2a'),d)};
 [[62,140,24,20,1,1.0],[88,130,22,26,0,1.25],[36,160,24,18,1,1.5],[110,124,20,20,1,1.75],[206,124,24,24,0,2.0],[232,128,22,20,1,2.25],[14,172,22,16,0,2.5],[158,120,18,18,1,2.75]].forEach(casa);
 /* Santa María: cuerpo, campanario y remate; y San Pedro, más esbelta, al borde del tajo */
 const PI='#d8b77c',PO='#b8935a',arco=(x,y,w,h)=>p(`M${x} ${y+h}V${y+w/2}A${w/2} ${w/2} 0 0 1 ${x+w} ${y+w/2}V${y+h}Z`,'#4a3a28');
 pieza(126,84,34,38,r(0,0,34,38,PI)+r(0,0,34,3,PO)+r(0,35,34,3,PO)+arco(12,17,10,18),3.1);pieza(130,56,26,28,r(0,0,26,28,PI)+r(0,0,26,3,PO)+arco(4,9,7,14)+arco(15,9,7,14),3.5);pieza(134,42,18,14,p('M0 14V6L9 0L18 6V14Z',PO)+r(7,7,4,7,'#4a3a28'),3.9);
 pieza(182,92,22,30,r(0,0,22,30,PI)+r(0,0,22,2.5,PO)+arco(7,12,8,16),4.3);pieza(184,66,18,26,r(0,0,18,26,PI)+r(0,0,18,2.5,PO)+arco(5.5,8,7,13),4.6);pieza(187,48,12,18,p('M0 18V9Q6 -1 12 9V18Z',PO)+r(5.5,0,1.2,6,'#33302b'),4.9);
 /* castillo con su bandera */
 pieza(92,86,30,22,p('M0 22V4H4V0H8V4H12V0H16V4H20V0H24V4H30V22Z','#c9a66b')+r(12,11,6,11,'#4a3a28'),5.3);pieza(105,68,18,18,'<path d="M2 0V18" stroke="#3b2d1d" stroke-width="1.6"/>'+p('M3 1Q8 -1 12 2T17 2V9Q13 11 9 8T3 9Z','#2f8f57'),5.7);
 /* delante: más casas, dos árboles y las luces de las ventanas */
 [[48,166,26,20,0,6.0],[76,152,26,20,1,6.3],[104,142,24,18,0,6.6],[132,138,26,16,1,6.9],[214,142,26,18,1,7.2],[242,146,18,14,0,7.5],[162,138,24,17,0,7.8],[188,140,24,16,1,8.1]].forEach(casa);
 for(const[x,y,d]of[[10,150,8.5],[258,140,8.7]])pieza(x,y,14,22,r(6,13,2.4,9,'#5b4027')+'<ellipse cx="7" cy="8" rx="6.4" ry="7.6" fill="#35502f"/>',d);
 /* la grúa que lo va subiendo todo */
 html+=`<div class="grua"><svg width="150" height="150" viewBox="0 0 150 150"><path d="M118 22V150M126 22V150M118 34l8 12l-8 12l8 12l-8 12l8 12l-8 12l8 12l-8 12" stroke="#e8a72c" stroke-width="1.8" fill="none"/></svg><svg class="pluma" width="150" height="150" viewBox="0 0 150 150"><path d="M10 22H148M10 22L122 6L148 22M30 22l8-5l8 5l8-7l8 7l8-9l8 9l8-10l8 10l8-12" stroke="#e8a72c" stroke-width="1.8" fill="none"/><path d="M34 22V58" stroke="#dfe6ea" stroke-width="1"/><path d="M31 58h6v5q-3 4-6 0z" fill="#dfe6ea"/><rect x="138" y="21" width="9" height="10" fill="#8b949a"/><rect x="115" y="22" width="13" height="11" rx="2" fill="#f4c45a"/></svg></div>`;
 caja.innerHTML=html})();
