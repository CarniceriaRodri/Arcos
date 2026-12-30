/* Puentes del Guadalete en Arcos.
   El de San Miguel (el «puente de hierro») se inauguró en 1920 y se desmontó el 7 de septiembre de 2026: aquí se levanta entero, como estuvo.
   Medidas publicadas: 62–63 m de luz, 10 m de altura máxima, calzada de 4,50 m con dos andenes por dentro, tablero de hormigón sobre viguetas, estribos de cantería del puente de 1868.
   Contado en las fotos (docs/FOTOGRAFIAS.md): 12 paños por viga, montantes y aspas calados, cordón de arriba en parábola quebrada, siete pórticos con cartelas en curva, farol colgado, barandilla de barras, pintura gris clara.
   Supuestos: escuadría de cada pieza y separación exacta de las vigas. De los demás puentes solo se conocen el sitio y la longitud; su dibujo es genérico. */
import {obra,cinta} from './taller.js';
const GRIS='#c3c7c3',GRIS2='#aeb3ae',SILLAR='#a8946f',SILLAR2='#94815d',CEMENTO='#98968c',ZINC='#a9aeb0';
export function puentes(THREE,{rio,suelo,texturas}){
 const {cara,M,monta}=obra(THREE),solidos=[],K='hierro';
 for(const p of rio.puentes){const u=[p.ux,p.uz],n=[-p.uz,p.ux],en=(s,y,t)=>[p.a[0]+u[0]*s+n[0]*t,y,p.a[1]+u[1]*s+n[1]*t],Y=s=>p.y0+(p.y1-p.y0)*Math.max(0,Math.min(1,s/p.L));
  /* prisma de seis caras entre ocho esquinas */
  const caja=(k,c,s0,s1,y0,y1,t0,t1,incl=1)=>{const f=(s,y,t)=>en(s,y+(incl?Y(s):0),t),a=[[s0,y0,t0],[s1,y0,t0],[s1,y0,t1],[s0,y0,t1],[s0,y1,t0],[s1,y1,t0],[s1,y1,t1],[s0,y1,t1]].map(q=>f(...q));cara(k,c,a[4],a[7],a[6],a[5]);cara(k,c,a[0],a[1],a[2],a[3]);cara(k,c,a[0],a[4],a[5],a[1]);cara(k,c,a[2],a[6],a[7],a[3]);cara(k,c,a[1],a[5],a[6],a[2]);cara(k,c,a[3],a[7],a[4],a[0])};
  /* barra recta entre dos puntos (s,y,t), de canto h y grueso g (a lo ancho del puente) */
  const barra=(c,q,r,h,g,k=K)=>{const A=en(q[0],q[1]+Y(q[0]),q[2]),B=en(r[0],r[1]+Y(r[0]),r[2]),d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...d);if(l<.01)return;for(let i=0;i<3;i++)d[i]/=l;let e=[n[0],0,n[1]];const pe=e[0]*d[0]+e[2]*d[2];e=[e[0]-pe*d[0],-pe*d[1],e[2]-pe*d[2]];let le=Math.hypot(...e);if(le<.05){e=[u[0],0,u[1]];const pf=e[0]*d[0]+e[2]*d[2];e=[e[0]-pf*d[0],-pf*d[1],e[2]-pf*d[2]];le=Math.hypot(...e)}for(let i=0;i<3;i++)e[i]/=le;const f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],v=(P,a,b)=>[P[0]+e[0]*g/2*a+f[0]*h/2*b,P[1]+e[1]*g/2*a+f[1]*h/2*b,P[2]+e[2]*g/2*a+f[2]*h/2*b];
   const W=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const a=W[i],b=W[(i+1)%4];cara(k,c,v(A,...a),v(A,...b),v(B,...b),v(B,...a))}};
  const placa=(c,...q)=>{const v=q.map(a=>en(a[0],a[1]+Y(a[0]),a[2]));cara('losa',c,...v);cara('losa',c,v[3],v[2],v[1],v[0])};if(p.hierro)sanMiguel(p,{en,caja,barra,Y});else if(p.presa)presa(p,{caja,barra,placa,en});else if(p.viaducto)viaducto(p,{en,caja,barra});else corriente(p,{en,caja,barra,Y})}
 function sanMiguel(p,{en,caja,barra}){const V=63,N=12,d=V/N,T=3.86,alto=i=>10*(1-((i-N/2)/(N/2))**2),B=-.18;/* eje del cordón de abajo, algo por debajo del tablero */
  /* pieza calada: dos angulares y, entre ellos, la zeta de pletinas que se ve al cruzar el puente */
  const celosia=(a,b,t,e,paso)=>{for(const k of[-e,e])barra(GRIS,[a[0],a[1],t+k],[b[0],b[1],t+k],.12,.05);const n=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/paso));for(let i=0;i<n;i++){const f=i/n,g=(i+1)/n,k=i%2?1:-1;barra(GRIS2,[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,t+e*k],[a[0]+(b[0]-a[0])*g,a[1]+(b[1]-a[1])*g,t-e*k],.05,.02)}};
  /* tablero de hormigón, largueros y viguetas */
  caja('losa',CEMENTO,-.3,V+.6,-.02,.27,-3.62,3.62);for(let i=0;i<=N;i++)caja(K,GRIS2,i*d-.11,i*d+.11,-.62,-.03,-T,T);for(const t of[-1.9,-.65,.65,1.9])caja(K,GRIS2,0,V,-.4,-.02,t-.07,t+.07);
  for(const s of[-1,1]){const t=s*T;
   caja(K,GRIS,-.25,V+.25,B-.27,B+.27,t-.17,t+.17);/* cordón de abajo */
   for(let i=0;i<N;i++){/* cordón de arriba: cajón ancho, recto de nudo a nudo */barra(GRIS,[i*d,alto(i)+B,t],[(i+1)*d,alto(i+1)+B,t],.42,.46);
    if(i>0&&i<N-1){/* aspas */celosia([i*d,B],[(i+1)*d,alto(i+1)+B],t,.11,.62);celosia([i*d,alto(i)+B],[(i+1)*d,B],t,.15,.62)}
    if(i){/* montante de dos perfiles unidos con presillas */const h=alto(i);celosia([i*d,B],[i*d,h+B],t,.17,.42);
     /* cartelas de los nudos */caja(K,GRIS,i*d-.42,i*d+.42,B-.05,B+.62,t-.2,t+.2);if(h>3)caja(K,GRIS,i*d-.36,i*d+.36,h+B-.55,h+B+.1,t-.2,t+.2)}}
   /* barandilla, por dentro de la viga */const r=s*3.42;for(const y of[.55,.8,1.05,1.32])barra(ZINC,[.2,y,r],[V-.2,y,r],.045,.045);for(let x=.3;x<V;x+=2.1)barra(ZINC,[x,.3,r],[x,1.34,r],.05,.05);
   /* tramo suelto de barandilla hasta el pretil */for(const y of[.6,.95,1.3])barra(ZINC,[V,y,r],[V+3.2,y,r],.045,.045)}
  /* pórticos: del tercer montante al noveno, con una viga calada a 7 m de la calzada y sus cartelas en curva; en los del centro, otra arriba */
  const viga=(x,y,q)=>{barra(GRIS,[x,y,-T],[x,y,T],.08,.16);barra(GRIS,[x,y-q,-T],[x,y-q,T],.08,.16);const m=16;for(let k=0;k<m;k++){const a=-T+2*T*k/m,b=-T+2*T*(k+1)/m;barra(GRIS2,[x,y-(k%2?q:0),a],[x,y-(k%2?0:q),b],.05,.04)}};
  for(let i=3;i<=N-3;i++){const y=alto(i)+B,x=i*d,h=Math.min(y+.1,7.35);viga(x,h,.36);for(const s of[-1,1]){let a=null;for(let k=0;k<=4;k++){const w=k/4*Math.PI/2,b=[x,h-.36-1*(1-Math.sin(w)),s*(T-.12-1*(1-Math.cos(w)))];if(a)barra(GRIS,a,b,.07,.14);a=b}}
   if(y>h+.7){viga(x,y+.1,.26);barra(GRIS2,[x,h,-T],[x,y,T],.07,.06);barra(GRIS2,[x,h,T],[x,y,-T],.07,.06)}
   if(i<N-3){const z=alto(i+1)+B;barra(GRIS2,[x,y+.05,-T],[x+d,z+.05,T],.08,.07);barra(GRIS2,[x,y+.05,T],[x+d,z+.05,-T],.08,.07)}}
  /* farol colgado del primer pórtico de cada lado */for(const i of[3,N-3]){const x=i*d;caja(K,'#5d6062',x-.13,x+.13,6.62,6.78,-.16,.16);caja('losa','#d8d3bd',x-.1,x+.1,6.55,6.62,-.13,.13)}
  /* apoyos y estribos de cantería del puente de 1868 */
  const fondo=(s,t)=>{const q=en(s,0,t);return suelo(q[0],q[2])},pie=(s0,s1,m)=>{let y=1e9;for(const s of[s0,(s0+s1)/2,s1])for(const t of[-m,0,m])y=Math.min(y,fondo(s,t));return y-1.2};
  const H=p.y0;caja('piedra',SILLAR,-7,-.35,pie(-7,-.3,4.7)-H,.24,-4.3,4.3);caja('losa','#8d8268',-1.2,.5,pie(-1.2,.5,4.9)-H,-.5,-4.7,4.7);
  const F=p.L;caja('losa','#8d8268',V-.5,V+1.4,pie(V-.5,V+1.4,4.9)-H,-.5,-4.7,4.7);
  /* rampa maciza hacia el pueblo, con sus pretiles */for(let s=V+.3;s<F+7;s+=5){const e=Math.min(F+7,s+5);caja('piedra',SILLAR,s,e,pie(s,e,4.4)-H,.24,-4.2,4.2)}
  for(const s of[-1,1]){const a=V+3.2,b=F+4,t0=s*3.72,t1=s*4.2;caja('piedra','#a59c86',a,b,.2,1.12,Math.min(t0,t1),Math.max(t0,t1));caja('losa','#8b897f',a-.1,b+.1,1.12,1.27,Math.min(t0,t1)-.07,Math.max(t0,t1)+.07);caja('piedra','#a59c86',a-.35,a+.25,.2,1.42,s*3.96-.32,s*3.96+.32);
   const q=en(V+1.2,0,s*3.98),r=en(b,0,s*3.98);solidos.push({points:cinta([q[0],q[2]],[r[0],r[2]],.45),floors:1,height:3.5,obra:true})}}
 /* viaducto de la carretera de El Bosque: barandilla de la foto «Arcos desde presa» (Commons): pasamanos de tubo, seis cables, postes inclinados y un tubo grueso por dentro */
 function viaducto(p,{en,caja,barra}){const m=p.m,L=p.L,AZ='#5c7189',ini=p.viaducto===1;caja('losa',CEMENTO,-.35,L+.35,-1.25,.24,-m+.5,m-.5);caja('losa','#a8a69c',-.35,L+.35,-.42,.30,-m-.1,-m+1.35);caja('losa','#a8a69c',-.35,L+.35,-.42,.30,m-1.35,m+.1);
  for(const s of[-1,1]){const t=s*(m-.02),n=Math.max(1,Math.round(L/2.1));for(let i=0;i<n;i++){const x=(i+.5)*L/n;barra(AZ,[x,.3,t-s*.12],[x,1.32,t+s*.2],.13,.05)}for(let k=0;k<6;k++)barra('#8497a8',[-.1,.44+k*.135,t+s*(-.075+k*.043)],[L+.1,.44+k*.135,t+s*(-.075+k*.043)],.024,.024);barra(AZ,[-.15,1.34,t+s*.2],[L+.15,1.34,t+s*.2],.13,.13);barra('#6c8299',[-.15,.74,t-s*1.22],[L+.15,.74,t-s*1.22],.2,.2);for(let i=0;i<n;i+=2)barra(AZ,[(i+.5)*L/n,.28,t-s*1.22],[(i+.5)*L/n,.72,t-s*1.22],.12,.12)}
  /* pilas: dos fustes con su cabecero. El sitio de cada una es supuesto */const pila=s=>{const q=en(s,0,0),y=suelo(q[0],q[2])-3-p.y0;caja('losa','#8f8d84',s-.75,s+.75,-2.15,-1.25,-3.9,3.9);for(const t of[-2.6,2.6]){caja('losa',CEMENTO,s-.55,s+.55,y,-2.15,t-.42,t+.42);caja('losa',CEMENTO,s-.42,s+.42,y,-2.15,t-.55,t+.55)}};if(!ini)pila(0);if(ini||p.ultimo){const s=ini?0:L;caja('losa','#8f897b',s-(ini?1.4:.2),s+(ini?.2:1.4),-9,-.4,-m,m)}}
 /* Presa de Arcos. Documentado: gravedad, cotas, longitud, un aliviadero con compuertas. Por la ortofoto: el eje, la zona del aliviadero y las casetas del lado del agua. Supuesto: tres vanos de 14 m (dan el caudal publicado con 7,5 m de lámina) y el dibujo de las compuertas */
 function presa(p,{caja,barra,placa}){const L=p.L,H='#a5a196',H2='#8f8b80',H3='#b4b0a5',PIE=-17,S0=19.6,PI=2.2,V=14,PASO=PI+V,S1=S0+3*PASO+PI,AZ='#6f8597';
  caja('losa',H3,-.3,L+.3,-.8,.24,-2.95,2.95);for(const t of[-2.8,2.8]){for(let s=.6;s<L;s+=2.2)barra(AZ,[s,.24,t],[s,1.2,t],.06,.06);for(const y of[.55,.88,1.2])barra(AZ,[0,y,t],[L,y,t],.05,.05)}
  const extruye=(P,s0,s1,c)=>{for(let i=0;i<P.length-1;i++)placa(typeof c==='function'?c(i):c,[s0,P[i][1],P[i][0]],[s1,P[i][1],P[i][0]],[s1,P[i+1][1],P[i+1][0]],[s0,P[i+1][1],P[i+1][0]])},costado=(P,s,c)=>{for(let i=1;i<P.length-1;i++)placa(c,[s,P[0][1],P[0][0]],[s,P[i][1],P[i][0]],[s,P[i+1][1],P[i+1][0]],[s,P[i+1][1],P[i+1][0]])};
  /* estribos macizos, con las juntas de cada bloque */const M0=[[-2.8,PIE],[-2.8,-.8],[2.8,-.8],[2.8,-2.4],[14.2,PIE]];for(const[a,b]of[[0,S0],[S1,L]]){extruye(M0,a,b,H);costado(M0,a,H2);costado(M0,b,H2);for(let s=a+5;s<b-2;s+=7)for(let i=0;i<8;i++){const u=i/8,w=(i+1)/8;placa(H2,[s,-2.4-14.6*u,2.86+11.4*u],[s+.09,-2.4-14.6*u,2.86+11.4*u],[s+.09,-2.4-14.6*w,2.86+11.4*w],[s,-2.4-14.6*w,2.86+11.4*w])}for(const y of[-6,-10,-14]){const t=2.88+11.4*(-2.4-y)/14.6;placa(H2,[a,y,t],[b,y,t],[b,y-.08,t+.07],[a,y-.08,t+.07])}}
  /* aliviadero: perfil de vertedero, pilas y compuertas de segmento */const OG=[[-2.8,PIE],[-2.8,-9.95],[-1.9,-9.45],[-.6,-9.3],[1,-9.45],[3,-10.25],[5.2,-11.75],[7.6,-13.7],[9.8,-15.2],[12,-16.05],[15,-16.35],[27,-16.4]],PL=[[-5.6,PIE],[-5.6,-.8],[3.2,-.8],[3.2,-1.6],[6.9,-3.6],[7.6,-6.4],[12.4,-11.4],[13.4,PIE]];
  for(let i=0;i<=3;i++){const s=S0+i*PASO;extruye(PL,s,s+PI,H3);costado(PL,s,H);costado(PL,s+PI,H)}
  for(let i=0;i<3;i++){const s0=S0+PI+i*PASO,s1=s0+V;extruye(OG,s0,s1,k=>k>6?H2:H);/* manchas de humedad y un hilo de agua que se escapa */for(let k=0;k<9;k++){const s=s0+.7+k*1.5+Math.sin(i*7+k*3)*.4,w=.25+.35*Math.abs(Math.sin(k*5+i)),c=k===(i*3+2)%9?'#dfe9e8':'#7f7e72';for(let j=4;j<10;j++)placa(c,[s,OG[j][1]+.05,OG[j][0]+.05],[s+w,OG[j][1]+.05,OG[j][0]+.05],[s+w,OG[j+1][1]+.05,OG[j+1][0]+.05],[s,OG[j+1][1]+.05,OG[j+1][0]+.05])}
   /* pantalla curva, con sus nervios y los brazos a la articulación */const R=8,ct=7.1,cy=-5,A0=Math.asin((-9.25-cy)/R),A1=Math.asin((-1.35-cy)/R),N=8,pt=(a,r=R)=>[ct-Math.cos(a)*r,cy+Math.sin(a)*r];for(let k=0;k<N;k++){const a=pt(A0+(A1-A0)*k/N),b=pt(A0+(A1-A0)*(k+1)/N);placa(k%2?AZ:'#677d8f',[s0+.05,a[1],a[0]],[s1-.05,a[1],a[0]],[s1-.05,b[1],b[0]],[s0+.05,b[1],b[0]])}
   for(let k=0;k<=5;k++){const a=pt(A0+(A1-A0)*k/5,R-.25);barra('#5a6e7f',[s0+.1,a[1],a[0]],[s1-.1,a[1],a[0]],.3,.18)}for(let s=s0+1.4;s<s1;s+=2.8)for(let k=0;k<4;k++){const a=pt(A0+(A1-A0)*k/4,R-.3),b=pt(A0+(A1-A0)*(k+1)/4,R-.3);barra('#5a6e7f',[s,a[1],a[0]],[s,b[1],b[0]],.22,.12)}
   for(const s of[s0+.55,s1-.55])for(const k of[.18,.5,.84]){const a=pt(A0+(A1-A0)*k,R-.35);barra('#5a6e7f',[s,a[1],a[0]],[s,cy,ct],.34,.3)}}
  /* muros cajeros del cuenco */for(const s of[S0-.9,S1])caja('losa',H,s,s+.9,PIE-1,-11.2,12.8,27);
  /* plataforma y casetas de maniobra, del lado del embalse */caja('losa',H3,S0-1,S1+1,-.8,.2,-8.8,-2.9);for(let i=0;i<=3;i++)caja('losa',H,S0+i*PASO,S0+i*PASO+PI,PIE,-.8,-8.4,-5.5);
  for(const s of[S0+4,S0+PASO+9.5]){caja('losa','#d9d5c8',s,s+6.4,.2,3.3,-8.4,-4.4);caja('losa','#9c978a',s-.25,s+6.65,3.3,3.55,-8.65,-4.15);caja('losa','#4c5a66',s+2.6,s+3.7,.2,2.35,-4.42,-4.34);for(const w of[.7,4.6])caja('losa','#34414b',s+w,s+w+1.1,1.3,2.3,-4.42,-4.35);for(const w of[1,3,5])caja('losa','#34414b',s+w-.4,s+w+.5,1.5,2.3,-8.47,-8.38)}
  for(let s=S0;s<S1;s+=2.2)barra(AZ,[s,.2,-8.7],[s,1.15,-8.7],.06,.06);for(const y of[.55,1.15])barra(AZ,[S0-1,y,-8.7],[S1+1,y,-8.7],.05,.05)}
 function corriente(p,{en,caja,barra,Y}){const m=p.m,L=p.L,abajo=(s,t)=>{const q=en(s,0,t);return suelo(q[0],q[2])};
  if(p.pie){/* pasarela o paseo sobre el azud */const azud=p.y0-p.agua<1.4;caja('losa',CEMENTO,-.3,L+.3,azud?-2.6:-.3,.31,-m-.05,m+.05);if(!azud)for(let s=0;s<=L;s+=L/Math.max(1,Math.round(L/9)))caja('losa',CEMENTO,s-.2,s+.2,abajo(s,0)-1-Y(s),-.3,-m*.7,m*.7);
   for(const t of[-m,m]){for(let s=0;s<=L+.01;s+=L/Math.max(1,Math.round(L/2.2)))barra('#6d5a41',[s,.3,t],[s,1.32,t],.09,.09,'losa');for(const y of[.85,1.28])barra('#7a6649',[0,y,t],[L,y,t],.09,.06,'losa')}return}
  caja('losa',CEMENTO,-.4,L+.4,-.85,.24,-m,m);for(const s of[-1,1]){const t=s*(m+.1);caja('losa','#a8a69c',-.6,L+.6,-.3,.62,t-.14,t+.14);for(const y of[.86,1.12])barra(ZINC,[-.5,y,t],[L+.5,y,t],.07,.07);for(let x=0;x<=L+.01;x+=L/Math.max(1,Math.round(L/2)))barra(ZINC,[x,.6,t],[x,1.14,t],.07,.07)}
  for(const s of[0,L])caja('losa','#8f897b',s-.9,s+.9,Math.min(abajo(s,-m),abajo(s,m),abajo(s,0))-1.5-Y(s),-.5,-m-.3,m+.3);const k=Math.floor(L/17);for(let i=1;i<=k;i++){const s=L*i/(k+1);caja('losa',CEMENTO,s-.45,s+.45,abajo(s,0)-1-Y(s),-.8,-m*.75,m*.75)}}
 const G=monta({hierro:M({}),losa:M({}),piedra:M({map:texturas&&texturas.piedra||null})});G.traverse(o=>{if(o.isMesh)o.geometry.computeBoundingSphere()});return{grupo:G,solidos}}
