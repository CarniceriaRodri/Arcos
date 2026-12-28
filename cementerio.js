/* Cementerio municipal de San Miguel. Trazado según la foto aérea del PNOA y el Catastro: recinto encalado con portada a la Calzada del Cementerio,
   avenida de cipreses, tumbas en tierra a los lados, cuarteles de nichos con tejadillo y los patios de las ampliaciones, unidos por arcos.
   Lápidas y azulejo son genéricos: no se copia ninguna inscripción. */
const m=(px,py)=>[40+px*.18182,-200+py*.18182];
/* cuarteles: eje de un extremo a otro, ancho y a qué lados dan los nichos (1 izquierda, 2 derecha, 3 los dos) */
const FILAS=[
 /* primer patio: el muro perimetral, con nichos hacia dentro; queda abierto en la portada y en el paso al segundo patio */
 [[117,341],[205,254],3.4,2],[[240,219],[353,110],3.4,2],[[397,113],[622,357],3,2],[[120,357],[362,588],3.2,1],[[380,590],[478,496],3.6,3],[[516,460],[606,373],3.6,3],
 [[398,318],[482,246],4.6,3],[[434,347],[506,283],4.6,3],[[468,374],[526,322],4.4,3],[[497,372],[548,334],4.2,3],[[330,492],[391,432],4.8,3],[[361,521],[420,463],4.8,3],
 /* segundo patio */
 [[389,622],[518,766],3,1],[[530,483],[672,607],3,2],[[424,628],[476,577],4.6,3],[[456,661],[509,613],4.6,3],[[489,693],[540,646],4.6,3],[[519,724],[570,676],4.6,3],[[498,574],[545,534],4.4,3],[[536,606],[584,565],4.4,3],[[571,640],[619,598],4.4,3],[[602,668],[641,634],4.2,3],
 [[536,772],[592,716],3.6,3],[[624,692],[681,641],3.6,3],
 /* tercer patio */
 [[700,650],[843,790],3,2],[[546,794],[604,856],3,1],[[633,884],[690,944],3,1],[[790,866],[842,812],3.4,1],[[706,948],[764,892],3.6,3],[[620,752],[664,798],4.8,3],[[592,790],[634,832],4.8,3],[[656,856],[704,908],4.6,3],
 /* ampliación reciente */
 [[712,966],[850,1112],3.2,1],[[760,962],[846,1050],4.4,3],[[868,884],[1002,1030],4.2,3],[[846,904],[980,1052],4.2,3],[[822,926],[956,1076],4.2,3],[[892,862],[1030,1006],3.2,2]];
/* sepulturas en tierra: rectángulos por cuatro esquinas */
const SUELO=[[[268,196],[350,132],[462,236],[388,306]],[[150,356],[236,284],[372,414],[300,488]],[[700,702],[752,668],[834,776],[776,826]],[[640,714],[686,688],[770,836],[716,846]]];
const PATIOS=[[[112,348],[372,106],[626,362],[372,596]],[[378,604],[524,480],[690,622],[540,778]],[[540,780],[692,640],[850,798],[694,950]],[[704,962],[868,846],[1040,1010],[880,1130]]];
const AVENIDA=[[[242,264],[418,418]],[[268,238],[446,394]]],PORTADA=[[205,254],[240,219]],ARCOS=[[[478,496],[516,460]],[[592,716],[624,692]],[[764,892],[790,866]]];
export const RECINTO=[[96,346],[374,88],[640,356],[862,796],[1056,1010],[880,1150],[690,962],[530,790],[366,612]].map(p=>m(...p));
export const enCementerio=(x,z)=>{let d=false;for(let i=0,j=RECINTO.length-1;i<RECINTO.length;j=i++){const[a,b]=RECINTO[i],[c,e]=RECINTO[j];if((b>z)!==(e>z)&&x<(c-a)*(z-b)/(e-b)+a)d=!d}return d};
const caras=([a,b,an])=>{const A=m(...a),B=m(...b),l=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/l,uz=(B[1]-A[1])/l;return{A,B,l,ux,uz,nx:-uz,nz:ux,an}};
/* lo que no se puede atravesar */
export const solidosCementerio=()=>FILAS.map((f,i)=>{const{A,B,nx,nz,an}=caras(f),h=an/2;return{id:'cementerio-'+i,propio:true,floors:1,height:3.3,points:[[A[0]+nx*h,A[1]+nz*h],[B[0]+nx*h,B[1]+nz*h],[B[0]-nx*h,B[1]-nz*h],[A[0]-nx*h,A[1]-nz*h]]}});
const azar=n=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)};
function nichos(){const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#efede6';g.fillRect(0,0,1024,512);
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){const x=i*128+8,y=j*124+10,k=i*7+j*13,r=azar(k);g.fillStyle='#cfccc2';g.fillRect(x-3,y-3,118,110);const p=['#f4f3ef','#e7e6e2','#2b2c30','#8f9296','#f4f3ef','#d8cfc0','#3d3a3a'][r*7|0],os=/^#[23]/.test(p);g.fillStyle=p;g.fillRect(x,y,112,104);
  if(r>.94){g.fillStyle='#b9b2a2';g.fillRect(x,y,112,104);continue}g.strokeStyle='#0002';g.lineWidth=2;g.strokeRect(x+5,y+5,102,94);g.fillStyle=os?'#d9c27a':'#6f6a5e';g.fillRect(x+53,y+12,5,24);g.fillRect(x+46,y+18,19,5);
  for(let q=0;q<3;q++){const w=30+azar(k+q)*42;g.fillRect(x+56-w/2,y+46+q*11,w,3)}
  if(azar(k+3)<.62)for(const s of azar(k+5)<.5?[14,98]:[14]){for(let q=0;q<7;q++){g.fillStyle=['#c8283c','#f0c93a','#f7f4ee','#d978a8','#e8763a'][(k+s+(q>4?1:0))%5];g.beginPath();g.arc(x+s+(azar(k+q+s)-.5)*16,y+78+(azar(k+q*3+s)-.5)*16,4.2,0,7);g.fill()}g.fillStyle='#3f6a3a';g.fillRect(x+s-3,y+86,6,9)}}
 return c}
function azulejo(){const c=document.createElement('canvas');c.width=256;c.height=384;const g=c.getContext('2d');g.fillStyle='#f3efe0';g.fillRect(0,0,256,384);g.strokeStyle='#2a57a5';g.lineWidth=14;g.strokeRect(12,12,232,360);g.strokeStyle='#d9a63c';g.lineWidth=5;g.strokeRect(28,28,200,328);
 const r=g.createRadialGradient(128,130,10,128,150,120);r.addColorStop(0,'#ffe9a8');r.addColorStop(1,'#f3efe000');g.fillStyle=r;g.fillRect(32,32,192,320);g.fillStyle='#2f5fae';g.beginPath();g.moveTo(128,84);g.bezierCurveTo(182,110,186,230,196,318);g.lineTo(60,318);g.bezierCurveTo(70,230,74,110,128,84);g.fill();g.fillStyle='#f6f1e6';g.beginPath();g.moveTo(128,128);g.lineTo(156,318);g.lineTo(100,318);g.fill();g.fillStyle='#e7c39d';g.beginPath();g.ellipse(128,116,15,19,0,0,7);g.fill();
 g.strokeStyle='#ffffff55';g.lineWidth=1.5;for(let i=1;i<6;i++){g.beginPath();g.moveTo(i*43,0);g.lineTo(i*43,384);g.stroke()}for(let i=1;i<9;i++){g.beginPath();g.moveTo(0,i*43);g.lineTo(256,i*43);g.stroke()}return c}
export function cementerio(THREE,mergeGeometries,{escena,heightAt,arbolado,piezas}){
 const {cajaEn,malla,tex}=piezas,S=[],U={P:[],N:[],T:[]},G=new THREE.Group();G.userData.lugar=true;escena.add(G);const col=new THREE.Color();
 const quad=(o,a,b,c,d,n,uv)=>{for(const p of[a,b,c,a,c,d])o.P.push(...p);for(let i=0;i<6;i++)o.N.push(...n);if(uv){const[x0,y0,x1,y1]=uv;o.T.push(x0,y0,x1,y0,x1,y1,x0,y0,x1,y1,x0,y1)}};
 /* cada cuartel baja a tramos con la cuesta */
 FILAS.forEach((f,i)=>{const q=caras(f);/* en los muros, los nichos miran hacia dentro */const mx=(q.A[0]+q.B[0])/2,mz=(q.A[1]+q.B[1])/2,lados=f[3]===3?3:enCementerio(mx+q.nx*9,mz+q.nz*9)?1:2;const n=Math.max(1,Math.round(q.l/6)),paso=q.l/n;for(let k=0;k<n;k++){const s0=k*paso,s1=s0+paso,P=(s,e)=>[q.A[0]+q.ux*s+q.nx*e,q.A[1]+q.uz*s+q.nz*e],mid=P((s0+s1)/2,0),y=heightAt(...mid)+.1,h=2.95,e=q.an/2;
   cajaEn(S,mid[0],y-.7,mid[1],paso+.02,h+.7,q.an,Math.atan2(-q.uz,q.ux),'#f3f1ea');
   /* tejadillo de teja a dos aguas, o a una si es muro */const te=['#8f5140','#844a3a','#985a47'][(i+k)%3];const al=y+h,cu=al+(lados===3?.62:.4);
   const T=(s,e2,yy)=>{const p=P(s,e2);return[p[0],yy,p[1]]};
   if(lados===3){S.push(piezas.cuatro([T(s0,-e-.18,al),T(s1,-e-.18,al),T(s1,0,cu),T(s0,0,cu)],te),piezas.cuatro([T(s1,e+.18,al),T(s0,e+.18,al),T(s0,0,cu),T(s1,0,cu)],te))}else{const g=lados===1?1:-1;/* cae hacia los nichos */S.push(piezas.cuatro([T(s0,-g*e,cu),T(s1,-g*e,cu),T(s1,g*(e+.25),al),T(s0,g*(e+.25),al)],te),piezas.cuatro([T(s0,-g*e,al-.02),T(s1,-g*e,al-.02),T(s1,-g*e,cu),T(s0,-g*e,cu)],'#f3f1ea'))}
   for(const g of lados===3?[1,-1]:lados===1?[1]:[-1]){const off=g*(e+.02),a=T(s0+.12,off,y+.12),b=T(s1-.12,off,y+.12),c=T(s1-.12,off,y+2.82),d=T(s0+.12,off,y+2.82),u0=((i*3+k)%4)*.25,u1=u0+paso/6*1;const nn=[q.nx*g,0,q.nz*g];g>0?quad(U,b,a,d,c,nn,[u0,0,u1,1]):quad(U,a,b,c,d,nn,[u0,0,u1,1])}}});
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(U.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(U.N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U.T,2));const t=tex(nichos());t.wrapS=THREE.RepeatWrapping;const o=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}));o.receiveShadow=true;G.add(o)}
 /* solería clara de los patios, algo más oscura en la avenida */
 for(const[i,Q]of PATIOS.entries()){const[a,b,c,d]=Q.map(p=>m(...p)),N=14,L=[];const pt=(u,v)=>{const x=(a[0]*(1-u)+b[0]*u)*(1-v)+(d[0]*(1-u)+c[0]*u)*v,z=(a[1]*(1-u)+b[1]*u)*(1-v)+(d[1]*(1-u)+c[1]*u)*v;return[x,heightAt(x,z)+.07,z]};for(let j=0;j<N;j++)for(let k=0;k<N;k++)S.push(piezas.cuatro([pt(k/N,(j+1)/N),pt((k+1)/N,(j+1)/N),pt((k+1)/N,j/N),pt(k/N,j/N)],(j*5+k*3)%4?'#c9c1ae':'#c3bba8'))}
 /* tumbas blancas en tierra, con cabecera y cruz */
 SUELO.forEach((Q,i)=>{const[a,b,c,d]=Q.map(p=>m(...p)),L1=Math.hypot(b[0]-a[0],b[1]-a[1]),L2=Math.hypot(d[0]-a[0],d[1]-a[1]),n1=Math.floor(L1/3.1),n2=Math.floor(L2/1.55),yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);for(let j=0;j<n1;j++)for(let k=0;k<n2;k++){const s=i*997+j*31+k;if(azar(s)<.1||k%7===6)continue;const u=(j+.5)/n1,v=(k+.5)/n2,x=(a[0]*(1-u)+b[0]*u)*(1-v)+(d[0]*(1-u)+c[0]*u)*v,z=(a[1]*(1-u)+b[1]*u)*(1-v)+(d[1]*(1-u)+c[1]*u)*v,y=heightAt(x,z)+.05,h=.28+azar(s+1)*.3,g=yaw-Math.PI/2;const col2=['#f5f4ef','#eceae3','#f8f7f3','#cfcdc7','#4a4b4f'][azar(s+2)**1.6*5|0];
    cajaEn(S,x,y,z,2.05,h,.85,g,col2);const hx=x+Math.cos(g)*.95,hz=z-Math.sin(g)*.95;cajaEn(S,hx,y+h,hz,.1,.42,.62,g,col2);if(azar(s+3)<.8){cajaEn(S,hx,y+h+.42,hz,.06,.5,.07,g,'#f3f2ee');cajaEn(S,hx,y+h+.66,hz,.06,.07,.3,g,'#f3f2ee')}if(azar(s+4)<.45)cajaEn(S,x-Math.cos(g)*.3,y+h,z+Math.sin(g)*.3,.22,.16,.22,g,['#c8283c','#f0c93a','#d978a8','#f7f4ee'][s%4])}});
 /* portada: dos machones, frontón con el azulejo de la Virgen, cruz y cancela abierta */
 {const[a,b]=PORTADA.map(p=>m(...p)),l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,yaw=Math.atan2(-uz,ux),y=heightAt(cx,cz),W=l+1.2,bl='#f7f5ef',al='#d6a13f';const en=(s,f)=>[cx+ux*s-uz*f,cz+uz*s+ux*f];
  for(const s of[-1,1]){const p=en(s*(W/2-1),0);cajaEn(S,p[0],y-.6,p[1],2,5,1.5,yaw,bl);cajaEn(S,p[0],y,p[1],2.1,.7,1.6,yaw,al);cajaEn(S,p[0],y+4.3,p[1],2.24,.16,1.74,yaw,al)}cajaEn(S,cx,y+3.35,cz,W-3.6,1.05,1.3,yaw,bl);cajaEn(S,cx,y+3.25,cz,W-3.8,.12,1.42,yaw,al);cajaEn(S,cx,y+4.4,cz,W+.1,.18,1.76,yaw,al);
  for(let k=0;k<6;k++)cajaEn(S,cx,y+4.58+k*.28,cz,(W-.6)*(1-k/6.4),.29,1.2,yaw,bl);cajaEn(S,cx,y+6.2,cz,.14,1.15,.14,yaw,'#2a2a2c');cajaEn(S,cx,y+6.85,cz,.62,.13,.13,yaw,'#2a2a2c');
  /* la portada mira al noroeste, hacia la Calzada */const f=heightAt(...en(0,4))&&(()=>{const p=en(0,3),q=m(300,300);return Math.hypot(p[0]-q[0],p[1]-q[1])>Math.hypot(cx-q[0],cz-q[1])?1:-1})();const p=en(0,f*.66),t=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.55),new THREE.MeshLambertMaterial({map:tex(azulejo())}));t.position.set(p[0],y+5,p[1]);t.rotation.y=Math.atan2(-uz*f,ux*f);G.add(t);
  for(const s of[-1,1])for(let k=0;k<9;k++){const e=en(s*(W/2-2.02),-f*(.2+k*.2));cajaEn(S,e[0],y+.05,e[1],.025,2.5,.025,yaw,'#1f2124')}}
 /* pasos entre patios: arco blanco */
 for(const[a0,b0]of ARCOS){const a=m(...a0),b=m(...b0),l=Math.hypot(b[0]-a[0],b[1]-a[1]),cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,yaw=Math.atan2(-(b[1]-a[1])/l,(b[0]-a[0])/l),y=heightAt(cx,cz)+.05,ab=Math.min(3,l*.6),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,n=12;const w=(l-ab)/2+.4;for(const s of[-1,1]){const d=s*(ab/2+w/2);cajaEn(S,cx+ux*d,y-.6,cz+uz*d,w,4.3,1.5,yaw,'#f7f5ef')}
  for(let k=0;k<n;k++){const t0=Math.PI*k/n,t1=Math.PI*(k+1)/n,x0=Math.cos(t1)*ab/2,x1=Math.cos(t0)*ab/2,yy=2.1+Math.min(Math.sin(t0),Math.sin(t1))*ab/2*.9;cajaEn(S,cx+ux*(x0+x1)/2,y+yy,cz+uz*(x0+x1)/2,x1-x0+.01,3.7-yy,1.5,yaw,'#f7f5ef')}cajaEn(S,cx,y+3.7,cz,l+.9,.16,1.7,yaw,'#a4583d')}
 G.add(malla(S));
 /* cipreses de la avenida */const L=[];for(const[a0,b0]of AVENIDA)for(let k=0;k<9;k++){const a=m(...a0),b=m(...b0),u=k/8;L.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,8+azar(k*7+a[0])*3.4,0,.95,'cipres'])}arbolado.plantar(L);
 return G}
