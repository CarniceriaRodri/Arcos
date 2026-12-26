/* Iglesia de San Pedro: torre-fachada barroca, nave, ábside, contrafuertes y sacristía.
   Modelada por código a partir de las fotos del proyecto (sin usarlas como textura) sobre las huellas del Catastro.
   Las medidas son aproximadas. */
export const SANPEDRO='9706401TF4790N';
export const esSanPedro=b=>String(b.id).includes(SANPEDRO);
export function sanPedro(buildings,heightAt){
 const partes={};for(const b of buildings)if(esSanPedro(b))partes[+String(b.id).split('_part')[1]]=b;
 if(!partes[14]||!partes[11])return null;
 const capas={},tri=(c,...p)=>{const o=capas[c]||(capas[c]=[]);for(const v of p)o.push(v[0],v[1],v[2])};
 const quad=(c,a,b,d,e)=>{tri(c,a,b,d);tri(c,a,d,e)};
 const SILLAR='#b59a6c',SILLAR2='#a58d66',OSCURA='#8f7d5e',CLARA='#cdb583',LABRADA='#d9c08c',HUECO='#1d1916',LOSA='#a39b8b',TEJA='#a5694a',TEJA2='#8a563d',PUERTA='#4a4038';
 const suelo=heightAt(513,658),Y=h=>suelo+h;
 /* muros: cara de un polígono con su normal hacia fuera */
 const muro=(a,c,area)=>{const len=Math.hypot(c[0]-a[0],c[1]-a[1])||1,ux=(c[0]-a[0])/len,uz=(c[1]-a[1])/len,s=area>0?1:-1;return{a,len,ux,uz,nx:uz*s,nz:-ux*s}};
 const en=(w,x,f,y)=>[w.a[0]+w.ux*x+w.nx*f,y,w.a[1]+w.uz*x+w.nz*f];
 const caja=(w,x,y,an,al,f0,f1,c)=>{const p=(dx,f,h)=>en(w,x+dx,f,y+h),s=an/2;
  quad(c,p(-s,f1,0),p(s,f1,0),p(s,f1,al),p(-s,f1,al));quad(c,p(-s,f0,al),p(s,f0,al),p(s,f1,al),p(-s,f1,al));
  quad(c,p(-s,f0,0),p(-s,f1,0),p(-s,f1,al),p(-s,f0,al));quad(c,p(s,f1,0),p(s,f0,0),p(s,f0,al),p(s,f1,al));quad(c,p(-s,f0,0),p(s,f0,0),p(s,f1,0),p(-s,f1,0))};
 const disco=(w,x,y,r,f,c,a0=0,a1=Math.PI*2,n=16)=>{for(let k=0;k<n;k++){const a=a0+(a1-a0)*k/n,b=a0+(a1-a0)*(k+1)/n;tri(c,en(w,x,f,y),en(w,x+Math.cos(a)*r,f,y+Math.sin(a)*r),en(w,x+Math.cos(b)*r,f,y+Math.sin(b)*r))}};
 /* hueco en arco de medio punto con su rosca */
 const arco=(w,x,y,an,al,f,marco=CLARA)=>{const r=an/2,h=al-r;caja(w,x,y,an+.36,h,f-.1,f+.04,marco);disco(w,x,y+h,r+.18,f+.04,marco,0,Math.PI,12);caja(w,x,y,an,h,f-.1,f+.07,HUECO);disco(w,x,y+h,r,f+.07,HUECO,0,Math.PI,12)};
 const redondo=(w,x,y,r,f)=>{disco(w,x,y,r+.16,f+.04,CLARA);disco(w,x,y,r,f+.07,HUECO)};
 /* columna o pináculo de ocho caras */
 const torneado=(cx,cz,perfil,c,n=8)=>{for(let j=0;j<perfil.length-1;j++){const[r0,y0]=perfil[j],[r1,y1]=perfil[j+1];for(let k=0;k<n;k++){const a=k/n*Math.PI*2,b=(k+1)/n*Math.PI*2,p=(r,t,y)=>[cx+Math.cos(t)*r,y,cz+Math.sin(t)*r];quad(c,p(r0,a,y0),p(r0,b,y0),p(r1,b,y1),p(r1,a,y1))}}};
 const en2=(w,x,f)=>[w.a[0]+w.ux*x+w.nx*f,w.a[1]+w.uz*x+w.nz*f];
 const columna=(w,x,f,y,al,r,c)=>{const[cx,cz]=en2(w,x,f);torneado(cx,cz,[[r*1.5,y],[r*1.5,y+.3],[r*1.05,y+.45],[r*.88,y+al-.45],[r*1.45,y+al-.15],[r*1.5,y+al]],c,10)};
 const remate=(w,x,f,y,s,c)=>{const[cx,cz]=en2(w,x,f);torneado(cx,cz,[[.2*s,y],[.08*s,y+.25*s],[.3*s,y+.6*s],[.22*s,y+.8*s],[.05*s,y+1.05*s],[.09*s,y+1.2*s],[0,y+1.35*s]],c)};
 const estatua=(w,x,f,y,s)=>{const[cx,cz]=en2(w,x,f);torneado(cx,cz,[[.3*s,y],[.22*s,y+.6*s],[.17*s,y+1.05*s],[.07*s,y+1.15*s],[.14*s,y+1.3*s],[0,y+1.48*s]],LABRADA)};
 const balaustrada=(w,y,f,x0,x1)=>{for(let x=x0+.2;x<x1;x+=.42)caja(w,x,y+.12,.14,.75,f-.14,f,CLARA);caja(w,(x0+x1)/2,y,x1-x0,.14,f-.22,f+.06,SILLAR);caja(w,(x0+x1)/2,y+.87,x1-x0,.16,f-.22,f+.06,CLARA);for(const x of[x0+.1,(x0+x1)/2,x1-.1])caja(w,x,y,.3,1.05,f-.26,f+.08,SILLAR)};

 /* cuerpo de la iglesia sobre las huellas */
 const prisma=(P,alto,color,techo,contra)=>{let area=0;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length];area+=a[0]*c[1]-c[0]*a[1]}
  const bajo=Math.min(suelo,...P.map(p=>heightAt(p[0],p[1])))-.6,top=Y(alto);
  for(let i=0;i<P.length;i++){const w=muro(P[i],P[(i+1)%P.length],area);if(w.len<.2)continue;
   quad(color,en(w,0,0,bajo),en(w,w.len,0,bajo),en(w,w.len,0,top),en(w,0,0,top));
   caja(w,w.len/2,top-.1,w.len,.28,-.15,.3,OSCURA);caja(w,w.len/2,top+.18,w.len,.6,-.35,.02,color);
   /* hiladas y manchas de la piedra */
   for(let y=Y(1.2);y<top-1;y+=2.1)caja(w,w.len/2,y,w.len,.06,-.02,.02,SILLAR2);
   for(let k=0;k<w.len*.5;k++){const s=Math.abs(Math.sin((k+i*7)*12.9898)*43758.5)%1,t=Math.abs(Math.sin((k+i*3)*78.233)*12345.6)%1;caja(w,s*w.len,Y(.6)+t*(alto-2),.5+s,.3+t*.7,-.02,.025,k%2?OSCURA:'#c0a775')}
   if(contra)contra(w,top)}
  if(techo){const Q=P.slice();if(area<0)Q.reverse();const cr=(a,c,d)=>(c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0]);let g=600;
   while(Q.length>2&&g--){let ok=false;for(let i=0;i<Q.length;i++){const a=Q[(i+Q.length-1)%Q.length],p=Q[i],d=Q[(i+1)%Q.length];if(cr(a,p,d)<=0||Q.some(q=>q!==a&&q!==p&&q!==d&&cr(a,p,q)>=0&&cr(p,d,q)>=0&&cr(d,a,q)>=0))continue;
      tri(techo,[a[0],top,a[1]],[d[0],top,d[1]],[p[0],top,p[1]]);Q.splice(i,1);ok=true;break}if(!ok)Q.splice(0,1)}}
  return area};
 /* nave: contrafuertes con remate inclinado, ventanas altas y óculos */
 prisma(partes[11].points,13,SILLAR,LOSA,(w,top)=>{if(w.len<6)return;const n=Math.floor(w.len/5);for(let k=0;k<=n;k++){const x=.6+k*(w.len-1.2)/Math.max(1,n);
     caja(w,x,Y(-.5),.95,10.6,0,1.15,SILLAR2);quad(LOSA,en(w,x-.55,1.2,Y(10.1)),en(w,x+.55,1.2,Y(10.1)),en(w,x+.55,0,Y(12.4)),en(w,x-.55,0,Y(12.4)));
     for(const s of[-.55,.55])tri(SILLAR2,en(w,x+s,0,Y(10.1)),en(w,x+s,1.2,Y(10.1)),en(w,x+s,0,Y(12.4)));remate(w,x,-.15,top+.75,.7,SILLAR)}
   for(let k=0;k<n;k++){const x=.6+(k+.5)*(w.len-1.2)/n;arco(w,x,Y(8.2),1.3,3,.02);if(k%2)redondo(w,x,Y(5.2),.42,.02)}});
 /* cubierta abovedada baja de la nave */
 {const P=partes[11].points,cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length,w={a:[cx,cz],ux:.983,uz:-.182,nx:.182,nz:.983};
  for(let k=0;k<5;k++)caja(w,0,Y(13)+k*.28,19-k*1.6,.3,-5+k*.8,5-k*.8,k%2?'#aaa292':LOSA)}
 if(partes[9])prisma(partes[9].points,11,SILLAR,LOSA,(w,top)=>{caja(w,.25,Y(-.5),.7,11,0,.7,SILLAR2);remate(w,.25,.1,top+.75,.65,SILLAR);if(w.len>3)arco(w,w.len/2,Y(6.4),1,2.4,.02)});
 for(const[k,h]of[[1,6.5],[2,7],[3,7.5],[4,6],[6,7.5],[7,7.5],[8,5.5],[12,5],[13,6]])if(partes[k])prisma(partes[k].points,h,k%3?SILLAR2:SILLAR,LOSA,(w,top)=>{if(w.len>4){redondo(w,w.len*.5,Y(h*.55),.35,.02);caja(w,w.len*.22,Y(1),.8,1.3,-.05,.04,HUECO)}});
 /* sacristía cuadrada con tejado a cuatro aguas */
 if(partes[10]){const P=partes[10].points;prisma(P,10.5,SILLAR2,null,(w)=>{if(w.len>5){caja(w,w.len*.65,Y(4),.75,1.5,-.05,.05,HUECO);caja(w,w.len*.3,Y(7.6),.6,.6,-.05,.05,HUECO)}});
  const cx=P.reduce((a,p)=>a+p[0],0)/4,cz=P.reduce((a,p)=>a+p[1],0)/4,cima=[cx,Y(14.3),cz];
  for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],o=p=>[cx+(p[0]-cx)*1.08,Y(10.6),cz+(p[1]-cz)*1.08];tri(i%2?TEJA:TEJA2,o(a),o(b),cima);
   for(let k=1;k<9;k++){const t=k/9,u=o(a),v=o(b),m=[u[0]+(v[0]-u[0])*t,u[1],u[2]+(v[2]-u[2])*t];tri('#bd7f5a',[m[0]-.08,m[1]+.05,m[2]],[m[0]+.08,m[1]+.05,m[2]],[cima[0],cima[1]+.05,cima[2]])}}}

 /* torre-fachada: cuatro caras de 8,8 × 8,4 m; la portada mira al norte */
 const C=[513.3,665.2],t=[.987,-.16],n=[-.16,-.987],W=8.8,D=8.4;
 const cara=(tx,tz,nx,nz,ancho,fondo)=>({a:[C[0]+nx*fondo/2-tx*ancho/2,C[1]+nz*fondo/2-tz*ancho/2],ux:tx,uz:tz,nx,nz,len:ancho});
 const caras=[cara(t[0],t[1],n[0],n[1],W,D),cara(-n[0],-n[1],t[0],t[1],D,W),cara(-t[0],-t[1],-n[0],-n[1],W,D),cara(n[0],n[1],-t[0],-t[1],D,W)];
 for(const w of caras){const L=w.len,m=L/2;
  quad(SILLAR,en(w,0,0,Y(-1)),en(w,L,0,Y(-1)),en(w,L,0,Y(23)),en(w,0,0,Y(23)));
  for(let y=1.4;y<22;y+=1.9)caja(w,m,Y(y),L,.05,-.02,.015,SILLAR2);
  for(const x of[.35,L-.35])caja(w,x,Y(-.5),.7,23.3,-.05,.16,SILLAR2);
  caja(w,m,Y(13.9),L+.5,.35,0,.35,OSCURA);
  balaustrada(w,Y(15.3),.55,-.4,L+.4);caja(w,m,Y(15),L+1,.3,0,.65,OSCURA);
  /* cuerpo de campanas: dos arcos, pilastras y antepecho */
  for(const s of[-1,1]){arco(w,m+s*1.55,Y(17.6),1.35,3.5,.05);caja(w,m+s*1.55,Y(19.4),.55,.75,.1,.3,'#5c5142');caja(w,m+s*1.55,Y(21.5),1.9,.25,.02,.3,LABRADA);remate(w,m+s*1.55,.2,Y(21.7),.5,CLARA)}
  for(const x of[.9,m,L-.9]){caja(w,x,Y(16.4),.42,6,0,.26,CLARA);caja(w,x,Y(22.1),.66,.25,0,.36,LABRADA)}
  balaustrada(w,Y(16.5),.3,m-2.5,m+2.5);
  caja(w,m,Y(22.4),L+.5,.45,0,.45,OSCURA);caja(w,m,Y(22.85),L+.2,.2,0,.3,CLARA);
  /* frontón curvo sobre cada cara y pináculos en las esquinas */
  for(let k=-6;k<=6;k++){const h=Math.cos(k/6*Math.PI/2)*1.35;caja(w,m+k*.42,Y(23),.43,h+.15,-.4,.12,SILLAR);caja(w,m+k*.42,Y(23.15)+h,.46,.16,-.45,.22,CLARA)}
  disco(w,m,Y(23.6),.4,.16,OSCURA);remate(w,.3,-.3,Y(23.05),1.3,SILLAR2);
  quad(LOSA,en(w,0,0,Y(23.05)),en(w,L,0,Y(23.05)),[C[0],Y(23.9),C[1]],[C[0],Y(23.9),C[1]])}
 /* espadaña: dos arcos abajo, uno arriba y cruz */
 {const w=cara(t[0],t[1],n[0],n[1],4.6,.8),m=2.3;
  for(const x of[.3,m,4.3]){caja(w,x,Y(23.4),.6,3.4,-.8,0,SILLAR)}
  for(const s of[-1,1]){const x=m+s*1;disco(w,x,Y(25.9),.72,0,SILLAR,0,Math.PI,10);disco(w,x,Y(25.9),.72,-.8,SILLAR,0,Math.PI,10);caja(w,x,Y(26.45),1.45,.45,-.8,0,SILLAR);caja(w,x,Y(24.9),.5,.65,-.55,-.25,'#4d4438')}
  caja(w,m,Y(26.85),4.9,.3,-.95,.15,CLARA);for(const x of[m-.75,m+.75])caja(w,x,Y(27.1),.45,1.7,-.7,-.1,SILLAR);caja(w,m,Y(28.75),2.3,.28,-.85,.05,CLARA);caja(w,m,Y(27.8),.4,.55,-.5,-.3,'#4d4438');
  for(let k=-2;k<=2;k++)caja(w,m+k*.4,Y(29),.42,.55-Math.abs(k)*.22,-.7,-.1,SILLAR);
  for(const x of[.15,4.45])remate(w,x,-.4,Y(27.1),.9,SILLAR2);caja(w,m,Y(29.5),.09,1.5,-.45,-.36,'#222222');caja(w,m,Y(30.45),.7,.09,-.45,-.36,'#222222')}

 /* portada-retablo barroca */
 {const w=caras[0],m=w.len/2;
  for(let k=0;k<4;k++)caja(w,m,Y(-.4)+k*.18,6.6-k*.5,.2,0,1.9-k*.42,LOSA);
  const s=.4;caja(w,m,Y(s),2.9,5.3,0,.08,LABRADA);caja(w,m,Y(s),2.5,4.95,0,.12,PUERTA);caja(w,m,Y(s),.06,4.95,.12,.15,'#241e19');
  for(let y=.5;y<4.8;y+=.55)for(let x=-1.05;x<1.1;x+=.35)caja(w,m+x,Y(s+y),.07,.07,.12,.17,'#1c1815');
  for(const k of[-1,1]){columna(w,m+k*1.82,.42,Y(s),6.3,.23,CLARA);columna(w,m+k*3.5,.42,Y(s),6.3,.23,CLARA);
   for(const y of[1,3.9]){caja(w,m+k*2.66,Y(y),.95,2.3,0,.05,SILLAR2);disco(w,m+k*2.66,Y(y+2.3),.47,.05,SILLAR2,0,Math.PI,8);disco(w,m+k*2.66,Y(y+2.3),.36,.09,LABRADA,0,Math.PI,8);caja(w,m+k*2.66,Y(y+.1),.8,.25,0,.45,LABRADA);estatua(w,m+k*2.66,.28,Y(y+.35),1.25)}
   caja(w,m+k*2.66,Y(6.3),2.3,.4,0,.3,LABRADA)}
  for(let k=-3;k<=3;k++)caja(w,m+k*.42,Y(5.85+(3-Math.abs(k))*.12),.3,.55,.05,.2,k%2?CLARA:LABRADA);
  caja(w,m,Y(6.7),8,.3,0,.45,LABRADA);caja(w,m,Y(7),7.7,.45,0,.22,CLARA);for(let x=-3.6;x<=3.6;x+=.6)disco(w,m+x,Y(7.22),.14,.24,LABRADA);caja(w,m,Y(7.45),8.3,.28,0,.6,SILLAR);
  /* segundo cuerpo con hornacina */
  caja(w,m,Y(7.75),5.2,4.2,0,.07,LABRADA);caja(w,m,Y(8.7),1.5,2,0,.1,'#6d5c42');disco(w,m,Y(10.7),.75,.11,CLARA,0,Math.PI,10);caja(w,m,Y(8.4),1.9,.3,0,.6,CLARA);estatua(w,m,.4,Y(8.7),1.3);
  for(const k of[-1,1]){columna(w,m+k*1.35,.3,Y(7.75),3.6,.13,CLARA);columna(w,m+k*2.25,.35,Y(8.5),3.2,.17,CLARA);for(let j=0;j<7;j++){const[x,z]=en2(w,m+k*2.25,.35);torneado(x,z,[[.19,Y(8.8+j*.38)],[.27,Y(8.95+j*.38)],[.19,Y(9.1+j*.38)]],LABRADA)}
   caja(w,m+k*2.25,Y(7.75),.6,.75,0,.6,CLARA);caja(w,m+k*3.45,Y(7.75),.75,.8,0,.55,CLARA);remate(w,m+k*3.45,.35,Y(8.55),1.35,SILLAR);
   for(let j=0;j<5;j++)caja(w,m+k*(2.75+Math.sin(j*1.7)*.15),Y(8.6+j*.55),.35,.4,0,.16,j%2?CLARA:LABRADA)}
  caja(w,m,Y(11.3),5.4,.3,0,.5,LABRADA);
  for(let k=-6;k<=6;k++){if(!k)continue;caja(w,m+k*.4,Y(11.6),.41,.2+Math.cos(k/6*Math.PI/2)*.9,0,.2,SILLAR);caja(w,m+k*.4,Y(11.8)+Math.cos(k/6*Math.PI/2)*.9,.44,.14,0,.45,CLARA)}
  caja(w,m,Y(11.6),1.5,.8,0,.2,'#6d5c42');balaustrada(w,Y(11.55),.5,m-.9,m+.9);caja(w,m,Y(12.5),.8,.45,0,.35,LABRADA);
  disco(w,m,Y(13.25),.6,.2,CLARA);disco(w,m,Y(13.25),.43,.23,OSCURA);disco(w,m,Y(13.25),.2,.26,LABRADA)}
 /* columna romana suelta junto a la portada */
 {const x=522,z=657.5,y=heightAt(x,z);torneado(x,z,[[.55,y],[.55,y+.5],[.38,y+.7],[.3,y+4.6],[.34,y+4.75],[0,y+4.75]],'#8f8a7e',12)}
 return{capas,edificios:Object.values(partes),base:suelo}}
