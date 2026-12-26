/* Cuesta de Belén: modelada a partir de un vídeo a pie de calle aportado por el usuario (solo como referencia,
   sin usar la imagen). Las huellas son del Catastro; huecos y adornos son aproximados. */
const EJE=[[145.5,429.8],[150,432.3],[160,435.8],[170.8,441.7],[176.7,444.6],[186.7,446.5],[193.3,447.9],[201.7,450.4],[207.5,453.3],[215,459.2],[220.8,462.9]];
export const CUESTA='Calle Cuesta de Belén';
/* parcelas que dan a la cuesta: N = lado izquierdo al subir, resto = lado derecho (Turismo: número 5) */
const PARCELAS={'9408401':'rejas','9408402':'rejas','9408403':'rejas','9408404':'antigua','9408405':'turismo','9408406':'rejas',
 '9309708':'balcones','9409802':'balcones','9409803':'balcones','9409804':'balcones','9409805':'balcones','9409806':'balcones','9409807':'balcones','9408506':'antigua','9408507':'antigua'};
export const esDeLaCuesta=b=>!!PARCELAS[String(b.id).slice(11,18)];

export function cuesta(buildings,heightAt){
 const capas={},carteles=[];
 const tri=(c,...p)=>{const o=capas[c]||(capas[c]=[]);for(const v of p)o.push(v[0],v[1],v[2])};
 const quad=(c,a,b,d,e)=>{tri(c,a,b,d);tri(c,a,d,e)};
 const tramos=[];let T=0;for(let i=0;i<EJE.length-1;i++){const a=EJE[i],b=EJE[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);tramos.push({a,ux:(b[0]-a[0])/L,uz:(b[1]-a[1])/L,L,ini:T});T+=L}
 const enEje=s=>{const t=tramos.find(t=>s<=t.ini+t.L)||tramos[tramos.length-1],d=s-t.ini;return{x:t.a[0]+t.ux*d,z:t.a[1]+t.uz*d,ux:t.ux,uz:t.uz}};
 const proyectar=(x,z)=>{let m={d:1e9};for(const t of tramos){const k=Math.max(0,Math.min(t.L,(x-t.a[0])*t.ux+(z-t.a[1])*t.uz)),qx=t.a[0]+t.ux*k,qz=t.a[1]+t.uz*k,d=Math.hypot(x-qx,z-qz);if(d<m.d)m={d,s:t.ini+k,qx,qz}}return m};

 /* suelo: empedrado de cantos con dos franjas de ladrillo */
 const azar=(a,b)=>{const s=Math.sin(a*12.9898+b*78.233)*43758.5453;return s-Math.floor(s)};
 const suelo=(c,s0,s1,o0,o1,alto)=>{const p=(s,o)=>{const e=enEje(s),x=e.x-e.uz*o,z=e.z+e.ux*o;return[x,heightAt(x,z)+alto,z]};quad(c,p(s0,o0),p(s1,o0),p(s1,o1),p(s0,o1))};
 for(let s=0;s<T;s+=1){const f=Math.min(T,s+1);for(let o=-2.3;o<2.29;o+=1.15)suelo('#4f4c49',s,f,o,o+1.15,.42)}
 for(let s=0,i=0;s<T-.3;s+=.34,i++)for(let o=-2.2+(i%2)*.17,j=0;o<2.05;o+=.34,j++){const r=azar(i,j);suelo(['#77726b','#6a6560','#85807a','#5f5b57'][Math.floor(r*4)],s+.03,s+.27+r*.05,o+.03,o+.26+azar(j,i)*.05,.52)}
 for(let s=0,i=0;s<T-.5;s+=.3,i++)for(const o of[-.34,0,.34])suelo(i%3?'#a29c91':'#938d83',s+(o?0:.15),s+(o?.27:.42),o-.155,o+.155,.545);

 /* edificios */
 const puestos=[];
 /* la portada de Turismo va una sola vez, en el muro más largo de su parcela que mira a la cuesta */
 let portada=null;for(const b of buildings)if(PARCELAS[String(b.id).slice(11,18)]==='turismo')b.points.forEach((a,i)=>{const c=b.points[(i+1)%b.points.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]),pr=proyectar((a[0]+c[0])/2,(a[1]+c[1])/2);if(pr.d<=5.2&&(!portada||L>portada.L))portada={L,b,i}});
 for(const b of buildings){const estilo=PARCELAS[String(b.id).slice(11,18)];if(!estilo||!b.points||b.points.length<3)continue;puestos.push(b);
  const P=b.points,n=P.length;let area=0;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n];area+=a[0]*c[1]-c[0]*a[1]}
  const muro=(a,c)=>{const len=Math.hypot(c[0]-a[0],c[1]-a[1])||1,ux=(c[0]-a[0])/len,uz=(c[1]-a[1])/len,s=area>0?1:-1;return{a,len,ux,uz,nx:uz*s,nz:-ux*s}};
  const en=(w,x,f,y)=>[w.a[0]+w.ux*x+w.nx*f,y,w.a[1]+w.uz*x+w.nz*f];
  const caja=(w,x,y,an,al,f0,f1,c)=>{const p=(dx,f,h)=>en(w,x+dx,f,y+h),s=an/2;
   quad(c,p(-s,f1,0),p(s,f1,0),p(s,f1,al),p(-s,f1,al));quad(c,p(-s,f0,al),p(s,f0,al),p(s,f1,al),p(-s,f1,al));
   quad(c,p(-s,f0,0),p(-s,f1,0),p(-s,f1,al),p(-s,f0,al));quad(c,p(s,f1,0),p(s,f0,0),p(s,f0,al),p(s,f1,al));
   quad(c,p(-s,f0,0),p(s,f0,0),p(s,f1,0),p(-s,f1,0))};
  const cx=P.reduce((a,p)=>a+p[0],0)/n,cz=P.reduce((a,p)=>a+p[1],0)/n;
  const pisos=Math.max(2,Math.min(3,b.floors||2)),gc=heightAt(cx,cz),alturas=P.map(p=>heightAt(p[0],p[1]));
  const bajo=Math.min(gc,...alturas)-.6,techo=Math.max(gc,...alturas)+pisos*3.05+.3;
  const blanco=estilo==='antigua'?'#e4e0d6':['#f4f2ec','#efede6','#f8f6f0'][n%3];
  for(let i=0;i<n;i++){const w=muro(P[i],P[(i+1)%n]);if(w.len<.2)continue;
   quad(blanco,en(w,0,0,bajo),en(w,w.len,0,bajo),en(w,w.len,0,techo),en(w,0,0,techo));
   caja(w,w.len/2,techo,w.len,.14,-.12,.2,'#d9d2c3');caja(w,w.len/2,techo+.14,w.len,.55,-.2,.03,blanco)}
  /* azotea */
  {const Q=P.slice();if(area<0)Q.reverse();const cr=(a,c,d)=>(c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0]);
   let g=600;while(Q.length>2&&g--){let ok=false;for(let i=0;i<Q.length;i++){const a=Q[(i+Q.length-1)%Q.length],p=Q[i],d=Q[(i+1)%Q.length];
     if(cr(a,p,d)<=0||Q.some(q=>q!==a&&q!==p&&q!==d&&cr(a,p,q)>=0&&cr(p,d,q)>=0&&cr(d,a,q)>=0))continue;
     tri('#b9775a',[a[0],techo,a[1]],[d[0],techo,d[1]],[p[0],techo,p[1]]);Q.splice(i,1);ok=true;break}if(!ok)Q.splice(0,1)}}

  /* fachadas: los muros que miran a la cuesta */
  for(let i=0;i<n;i++){const w=muro(P[i],P[(i+1)%n]);if(w.len<1.6)continue;
   const mx=w.a[0]+w.ux*w.len/2,mz=w.a[1]+w.uz*w.len/2,pr=proyectar(mx,mz);
   if(pr.d>5.2||pr.s<.5||pr.s>T-.5)continue;
   const dx=pr.qx-mx,dz=pr.qz-mz,l=Math.hypot(dx,dz);if(l>.6&&(dx*w.nx+dz*w.nz)/l<.6)continue;
   if(l<=.6){const e=enEje(pr.s);if(Math.abs(w.ux*e.ux+w.uz*e.uz)<.8)continue}
   const suelo_=x=>{const p=en(w,x,.6,0);return heightAt(p[0],p[2])+.5};
   const reja=(x,y,an,al,vuelo)=>{const f=vuelo+.05;caja(w,x,y-.06,an+.14,.07,0,f+.03,'#1b1c1e');caja(w,x,y+al,an+.14,.07,0,f+.03,'#1b1c1e');
     for(let k=0;k<=6;k++)caja(w,x-an/2+k*an/6,y,.035,al,f-.035,f,'#1b1c1e');for(const h of[al*.33,al*.66])caja(w,x,y+h,an,.035,f-.03,f+.005,'#1b1c1e');
     for(const s of[-1,1]){caja(w,x+s*an/2,y,.035,al,0,.035,'#1b1c1e')}if(vuelo>.2)for(const s of[-1,1])caja(w,x+s*an*.4,y-.3,.05,.26,0,vuelo*.7,'#1b1c1e')};
   const balcon=(x,y,an,ocre)=>{if(ocre){caja(w,x,y-.05,an*.75+.3,2.45,0,.04,'#d99a2b');caja(w,x,y+2.5,an*.75+.5,.18,0,.16,'#d99a2b')}
     caja(w,x,y,an*.6,2.2,0,.07,'#3c4a45');caja(w,x,y,.05,2.2,.07,.09,'#d8d2c4');caja(w,x,y-.16,an+.25,.14,0,.55,'#cfc7b6');caja(w,x,y+.95,an+.2,.05,.48,.53,'#17181a');
     for(let k=0;k<=10;k++)caja(w,x-(an+.2)/2+k*(an+.2)/10,y,.025,.95,.49,.52,'#17181a')};
   const puerta=(x,an,al,marco,hoja)=>{const y=suelo_(x)-.1;caja(w,x,y,an+.34,al+.2,0,.05,marco);caja(w,x,y+.12,an,al-.1,0,.075,hoja||'#2a2320');caja(w,x,y-.08,an+.5,.22,0,.3,'#b9b2a4')};
   const maceta=(x,y,f)=>{caja(w,x,y,.26,.22,f,f+.24,'#9c5332');for(let k=0;k<6;k++){const r=azar(x+k,y);caja(w,x-.22+r*.44,y+.16+azar(y,k)*.22,.2,.18,f+r*.12,f+.2+r*.12,k%2?'#3f6b32':'#5b8a3e')}};
   const farol=(x,y)=>{caja(w,x,y+.3,.05,.05,0,.55,'#151515');caja(w,x,y-.1,.3,.4,.4,.7,'#e9e2bd');caja(w,x,y+.3,.4,.08,.35,.75,'#151515');caja(w,x,y-.16,.2,.07,.45,.65,'#151515')};
   /* zócalo pintado siguiendo la pendiente */
   for(let x=0;x<w.len-.05;x+=1){const an=Math.min(1,w.len-x),y=suelo_(x+an/2);caja(w,x+an/2,y-.6,an,1.25,0,.02,estilo==='antigua'?'#d6d1c4':'#e9e7e0')}
   const vanos=Math.max(1,Math.floor(w.len/2.5)),paso=w.len/vanos,an=Math.min(1.05,paso*.55);
   if(estilo==='turismo'&&portada&&portada.b===b&&portada.i===i){
    const xp=w.len*.5,y0=suelo_(xp)-.1;
    /* portada ocre con óculo, cartel de azulejos, balcón y ventanas */
    caja(w,xp,y0,2.2,3.15,0,.08,'#d99a2b');caja(w,xp,y0,1.75,2.9,0,.11,'#e9b84a');puerta(xp,1.25,2.55,'#c4861f','#4a2a17');
    caja(w,xp,y0+3.15,2.5,.16,0,.2,'#d99a2b');
    for(const[r,c,f]of[[.46,'#d99a2b',.1],[.29,'#2c3438',.13]]){const yc=y0+3.85;for(let k=0;k<12;k++){const a=k*Math.PI/6,a2=a+Math.PI/6;tri(c,en(w,xp,f,yc),en(w,xp+Math.cos(a)*r*.8,f,yc+Math.sin(a)*r),en(w,xp+Math.cos(a2)*r*.8,f,yc+Math.sin(a2)*r))}}
    balcon(xp,y0+4.6,1.5,true);
    for(const s of[-1,1]){const x=xp+s*2.2;if(x<.8||x>w.len-.8)continue;const y=suelo_(x);caja(w,x,y+2.3,1.25,1.7,0,.04,'#d99a2b');caja(w,x,y+2.43,.95,1.42,0,.06,'#2c3438');reja(x,y+2.43,.95,1.42,.16);
     for(const h of[4.0,4.18])caja(w,x,y+h,1.5-(h-4)*4,.18,0,.1,'#d99a2b');balcon(x,y+4.6,.95,true)}
    const q=en(w,xp+1.55,.13,y0+2.35);carteles.push({texto:['OFICINA','DE','TURISMO'],x:q[0],y:q[1],z:q[2],yaw:Math.atan2(w.nx,w.nz),an:.85,al:1});
    /* pretil blanco en diagonal, del lado de abajo, que baja hacia la portada */
    const abajo=suelo_(0)<suelo_(w.len),x0=abajo?0:w.len,x1=abajo?xp-1.15:xp+1.15,y1=suelo_(x0),y2=suelo_(x1);
    const cara=(f)=>[en(w,x0,f,y1-.3),en(w,x1,f,y2-.3),en(w,x1,f,y2+.35),en(w,x0,f,y1+2.5)];
    const A=cara(0),B=cara(.42);quad('#f7f6f2',...B);quad('#dedbd2',A[3],A[2],B[2],B[3]);quad('#f7f6f2',A[1],A[2],B[2],B[1]);
    continue}
   for(let k=0;k<vanos;k++){const x=(k+.5)*paso,y=suelo_(x),h=Math.round(azar(pr.s+k,i)*100);
    if(estilo==='rejas'||estilo==='antigua'||estilo==='turismo'){
     if(estilo==='turismo'){caja(w,x,y+4.95,an+.4,.16,0,.12,'#d99a2b');caja(w,x,y+3.2,an+.3,.14,0,.08,'#d99a2b')}
     if(h%4===0)puerta(x,an,2.45,'#d8d3c6');else if(h%4!==3){caja(w,x,y+.8,an*.85+.16,1.75,0,.03,'#d8d3c6');caja(w,x,y+.88,an*.85,1.6,0,.045,'#33393b');reja(x,y+.88,an*.85,1.6,.07)}
     if(h%5===1){caja(w,x+paso*.36,y+1.75,.3,.42,0,.03,'#cfc9b8')}
     const y1=y+3.35;caja(w,x,y1-.08,an+.2,2.05,0,.03,'#d8d3c6');caja(w,x,y1,an,1.85,0,.05,h%2?'#3c4a45':'#2c3438');caja(w,x,y1,.05,1.85,.05,.07,'#d8d2c4');
     reja(x,y1,an+.12,1.9,.34);if(estilo==='antigua'&&h%3===0)maceta(x,y1+.1,.08);
     if(estilo==='antigua'){for(let m=0;m<5;m++)caja(w,x+(azar(m,h)-.5)*paso*.7,y+4.9+azar(h,m)*1.1,.3+azar(m,k)*.5,.25+azar(k,m)*.4,0,.012,m%2?'#c9c2b0':'#d5cfbf')}
    }else{
     if(h%3===0)puerta(x,an*1.05,2.4,'#d8d3c6',h%2?'#5a3a24':'#2a2320');else if(h%3===1){caja(w,x,y+1,.78,1.2,0,.03,'#d8d3c6');caja(w,x,y+1.08,.64,1.04,0,.045,'#33393b');reja(x,y+1.08,.64,1.04,.07)}
     else{puerta(x,an,2.3,'#cdc6b6');caja(w,x+paso*.34,y+.9,.42,.85,0,.05,'#6d4a30');caja(w,x+paso*.34,y+.98,.34,.68,0,.065,'#d9c9a3')}
     if(h%2)balcon(x,y+3.3,an+.15);else{caja(w,x,y+3.9,an*.8,1.15,0,.04,'#3c4a45');reja(x,y+3.9,an*.8,1.15,.14)}
     if(h%5===2)maceta(x+an*.55,y+3.3,.3)}
    if(pisos>2){caja(w,x,y+6.4,an*.7,.95,0,.04,'#33393b');reja(x,y+6.4,an*.7,.95,.1)}
    if(k===0&&w.len>5&&azar(i,pr.s)<.55)farol(x+paso*.5,y+3.1);
   }
   /* letrero redondo del restaurante, colgado en el lado izquierdo */
   if(String(b.id).slice(11,18)==='9409803'&&w.len>2.5&&!capas['#8a4a22']){const x=w.len*.5,y=suelo_(x)+3;caja(w,x,y+.55,.05,.05,0,.8,'#151515');
    for(const d of[-.04,.04]){for(let k=0;k<14;k++){const a=k*Math.PI/7,a2=a+Math.PI/7,p=(t,r)=>[w.a[0]+w.ux*(x+d)+w.nx*(.55+Math.cos(t)*r),y+Math.sin(t)*r,w.a[1]+w.uz*(x+d)+w.nz*(.55+Math.cos(t)*r)];tri('#8a4a22',p(0,0),p(a,.36),p(a2,.36))}}}
  }
 }
 return{capas,carteles,edificios:puestos,eje:EJE,largo:T}}
