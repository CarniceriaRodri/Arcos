/* Cuesta de Belén: modelada a partir de un vídeo a pie de calle aportado por el usuario (solo como referencia,
   sin usar la imagen). Las huellas son del Catastro; huecos y adornos son aproximados. */
const EJE=[[145.5,429.8],[150,432.3],[160,435.8],[170.8,441.7],[176.7,444.6],[186.7,446.5],[193.3,447.9],[201.7,450.4],[207.5,453.3],[215,459.2],[220.8,462.9],[227,467]];
export const CUESTA='Calle Cuesta de Belén';
/* parcelas que dan a la cuesta. La 04 (Turismo), 05 (óculo) y 06 (portada gótica) están hechas según las
   fotos de fachada de Catastro que aportó el usuario (© Dirección General del Catastro, solo como referencia). */
const PARCELAS={'9408401':'rejas','9408402':'rejas','9408403':'antigua','9408404':'turismo','9408405':'oculo','9408406':'gotica',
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
 /* en las parcelas con foto, el adorno principal va en su muro más largo que mira a la cuesta */
 const principal={};for(const b of buildings){const estilo=PARCELAS[String(b.id).slice(11,18)];if(!['turismo','oculo','gotica'].includes(estilo))continue;
  b.points.forEach((a,i)=>{const c=b.points[(i+1)%b.points.length],L=Math.hypot(c[0]-a[0],c[1]-a[1])||1,pr=proyectar((a[0]+c[0])/2,(a[1]+c[1])/2),e=enEje(pr.s);
   if(pr.d<=4&&Math.abs(((c[0]-a[0])*e.ux+(c[1]-a[1])*e.uz)/L)>.8&&(!principal[estilo]||L>principal[estilo].L))principal[estilo]={L,b,i}})}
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
   /* u se mide desde el extremo de abajo; visto de frente, lo de más arriba de la cuesta queda a la izquierda */
   const eje=enEje(pr.s),sube=w.ux*eje.ux+w.uz*eje.uz>0,X=u=>sube?u:w.len-u,mio=principal[estilo]&&principal[estilo].b===b&&principal[estilo].i===i;
   const ventanaOcre=(x,y,an,al)=>{caja(w,x,y-.1,an+.45,al+.3,0,.04,'#d99a2b');caja(w,x,y,an,al,0,.06,'#6d3a1c');caja(w,x,y,.05,al,.06,.08,'#3a1f10');reja(x,y,an+.14,al,.22);
     caja(w,x,y+al+.2,an+.6,.2,0,.3,'#d99a2b');caja(w,x,y+al+.4,.2,.3,0,.14,'#d99a2b');caja(w,x,y-.42,an+.55,.26,0,.34,'#d99a2b');caja(w,x,y-.62,an+.15,.2,0,.2,'#d99a2b')};
   const oculo=(x,yc,marco)=>{for(const[r,c,f]of[[.55,marco,.09],[.36,'#262b2e',.12]])for(let k=0;k<14;k++){const a=k*Math.PI/7,a2=a+Math.PI/7;tri(c,en(w,x,f,yc),en(w,x+Math.cos(a)*r,f,yc+Math.sin(a)*r*.78),en(w,x+Math.cos(a2)*r,f,yc+Math.sin(a2)*r*.78))}
     for(const d of[-.2,0,.2])caja(w,x+d,yc-.26,.025,.52,.12,.14,'#101112')};
   const escalones=(x,an)=>{const y=suelo_(x)-.12;for(let k=0;k<3;k++)caja(w,x,y+k*.14,an-k*.12,.15,0,.75-k*.22,'#d9d6cf');return y+.42};
   /* mirador: cierro acristalado con carpintería blanca */
   const mirador=(x,y,an,al)=>{caja(w,x,y-.2,an+.3,.2,0,.62,'#e4e0d6');caja(w,x,y,an,al,0,.45,'#56676c');for(let k=0;k<=4;k++)caja(w,x-an/2+k*an/4,y,.06,al,.45,.48,'#f4f3ee');
     for(const h of[0,al*.62,al-.08])caja(w,x,y+h,an+.04,.08,.45,.49,'#f4f3ee');caja(w,x,y+al,an+.3,.18,0,.6,'#e4e0d6')};
   if(estilo==='turismo'&&mio){
    const u=w.len*.48,xp=X(u),y0=escalones(xp,1.9);
    /* portada ocre moldurada, óculo, balcón, ventanas, rótulos y azulejos */
    caja(w,xp,y0,2.1,2.95,0,.1,'#d99a2b');caja(w,xp,y0,1.62,2.72,0,.13,'#b87c1c');caja(w,xp,y0,1.25,2.5,0,.15,'#4a2a17');caja(w,xp,y0,.04,2.5,.15,.17,'#2a170b');
    for(const k of[-1,1])caja(w,xp+k*.92,y0-.45,.42,.85,0,.2,'#c4861f');caja(w,xp,y0+2.95,2.4,.14,0,.22,'#d99a2b');
    oculo(xp,y0+3.6,'#d99a2b');
    for(const[h,an,f]of[[4.15,1.5,.1],[4.3,1.9,.2],[4.48,2.4,.34]])caja(w,xp,y0+h,an,.16,0,f,'#d99a2b');
    balcon(xp,y0+4.75,2.2,true);
    ventanaOcre(X(Math.min(w.len-1,u+3.2)),y0+1.15,1.1,1.55);ventanaOcre(X(Math.max(1,u-3.3)),y0+1.3,.9,1.4);
    balcon(X(Math.min(w.len-1,u+3.2)),y0+4.6,.9,true);balcon(X(Math.max(1,u-3.3)),y0+4.6,.8,true);
    const xs=X(u+1.55);caja(w,xs,y0+1.55,.55,.55,0,.04,'#f2f2f2');caja(w,xs,y0+1.62,.4,.4,.04,.05,'#1f55a5');caja(w,xs,y0+.55,.8,.8,0,.06,'#a3331f');
    const q=en(w,X(u-1.75),.1,y0+1.95);carteles.push({texto:['OFICINA','DE','TURISMO'],x:q[0],y:q[1],z:q[2],yaw:Math.atan2(w.nx,w.nz),an:.95,al:.95});
    caja(w,X(.4),y0+2.6,.32,2.2,.05,.12,'#b3272c');
    for(let x=.2;x<w.len-.2;x+=.6)caja(w,x,techo-.75,.62,.2,0,.14,'#d99a2b');
    /* pretil blanco en diagonal del lado de abajo (se ve en el vídeo) */
    const x0=X(0),x1=X(u-2.3),y1=suelo_(x0),y2=suelo_(x1),cara=f=>[en(w,x0,f,y1-.3),en(w,x1,f,y2-.3),en(w,x1,f,y2+.2),en(w,x0,f,y1+1.35)];
    const A=cara(0),B=cara(.32);quad('#f7f6f2',...B);quad('#dedbd2',A[3],A[2],B[2],B[3]);quad('#f7f6f2',A[1],A[2],B[2],B[1]);
    continue}
   if(estilo==='turismo'){const x=w.len/2,y=suelo_(x);ventanaOcre(x,y+1.25,.9,1.35);balcon(x,y+4.5,1,true);
    for(let q=.2;q<w.len-.2;q+=.6)caja(w,q,techo-.75,.62,.2,0,.14,'#d99a2b');continue}
   if(estilo==='oculo'){
    /* zócalo de enlucido rugoso y cables vistos */
    for(let u=.2;u<w.len-.2;u+=2.6)caja(w,X(u),techo-1.05,2.6,.07,0,.05,'#3a3a3a');
    if(mio){const u=w.len*.38,xd=X(u),y0=escalones(xd,1.6);
     caja(w,xd,y0,1.6,2.75,0,.09,'#e9e6dd');caja(w,xd,y0,1.18,2.5,0,.11,'#2b1b12');caja(w,xd+(sube?.22:-.22),y0,.55,2.5,.11,.13,'#55311c');
     oculo(xd,y0+3.6,'#dcd8ce');
     const xv=X(u+2),yv=suelo_(xv);caja(w,xv,yv+.15,1.15,2,0,.05,'#6b4526');caja(w,xv,yv+.23,.99,1.84,0,.07,'#b9c4bf');for(let k=0;k<=6;k++)caja(w,xv-.48+k*.16,yv+.23,.025,1.84,.1,.12,'#141414');caja(w,xv,yv+1.05,1.05,.04,.1,.125,'#141414');
     mirador(X(u+.6),y0+4.8,1.6,1.8);mirador(X(Math.max(1,u-1.9)),y0+4.7,1.2,1.7);
     caja(w,X(Math.min(w.len-.3,u+3.3)),y0,.035,3.2,.02,.05,'#262626');caja(w,X(w.len*.5),y0+3.05,w.len-.6,.035,.02,.05,'#262626')}
    else{const x=w.len/2,y=suelo_(x),an=Math.min(1.1,w.len*.45);caja(w,x,y+.7,an+.14,1.6,0,.04,'#e9e6dd');caja(w,x,y+.78,an,1.45,0,.055,'#33393b');reja(x,y+.78,an,1.45,.08);
     caja(w,x,y+3.45,an+.3,.18,0,.45,'#e4e0d6');mirador(x,y+3.65,an,1.55);reja(x,y+3.65,an+.12,1.0,.52);
     for(let k=0;k<14;k++)caja(w,azar(k,i)*w.len,y+.2+azar(i,k)*2.2,.35,.25,0,.012,k%2?'#e6e3da':'#d9d6cd')}
    continue}
   if(estilo==='gotica'){const y0=suelo_(w.len/2)-.15;
    caja(w,w.len/2,techo-.6,w.len,.16,0,.2,'#e9e4d6');
    if(mio){const u=w.len*.55,xp=X(u),P='#c2a268',S='#a88a55',L='#d8bd86';
     /* portada de piedra labrada, con pilastras, pináculos, azulejo y escalinata */
     caja(w,xp,y0,3.4,7.3,0,.1,P);
     for(const k of[-1,1]){const x=xp+k*1.55;caja(w,x,y0,.34,6.9,.1,.42,S);for(const h of[2.6,4.5,6.9])caja(w,x,y0+h,.52,.18,.1,.52,L);caja(w,x,y0+7.08,.24,.55,.14,.38,S);caja(w,x,y0+7.63,.13,.45,.18,.32,L);
       caja(w,xp+k*1.12,y0,.16,5.3,.1,.26,L)}
     caja(w,xp,y0+4.6,3.3,.22,.1,.36,L);caja(w,xp,y0+4.82,2.9,.12,.1,.28,S);
     for(let k=-6;k<=6;k++)caja(w,xp+k*.22,y0+4.95+(6-Math.abs(k))*.05,.12,.3+(6-Math.abs(k))*.11,.1,.22,k%2?L:S);
     caja(w,xp,y0+6.6,3.4,.2,.1,.36,L);for(let k=-4;k<=4;k++)caja(w,xp+k*.36,y0+6.8,.14,.42-Math.abs(k)*.05,.1,.24,S);
     caja(w,xp,y0+3.15,1.15,1.35,.1,.13,'#eef0ee');caja(w,xp,y0+3.3,.8,1.05,.13,.14,'#5c7fa8');caja(w,xp,y0+3.45,.34,.75,.14,.15,'#e7d9a6');
     caja(w,xp,y0+.45,1.55,2.55,.1,.15,'#3a2014');for(const k of[-.38,.38])caja(w,xp+k,y0+.55,.55,2.3,.15,.17,'#56321c');
     for(let k=0;k<3;k++)caja(w,xp,y0+k*.15,1.9-k*.12,.17,.1,1-k*.28,'#8d6a55');
     for(const k of[-1,1]){caja(w,xp+k*1.25,y0-.4,.62,2.35,.1,.75,'#f5f3ee');caja(w,xp+k*1.25,y0+1.95,.66,.07,.1,.78,'#dad6ca')}}
    else{/* casa de la esquina: cierro con reja, huecos pequeños y columna */
     const x=w.len*.5;caja(w,x,y0+2.15,1.5,.2,0,.5,'#e4e0d6');caja(w,x,y0+2.35,1.25,2.15,0,.32,'#465358');for(let k=0;k<=3;k++)caja(w,x-.62+k*.413,y0+2.35,.06,2.15,.32,.35,'#f4f3ee');
     caja(w,x,y0+3.75,1.29,.07,.32,.36,'#f4f3ee');reja(x,y0+2.35,1.34,2.15,.4);caja(w,x,y0+4.5,1.55,.14,0,.55,'#e4e0d6');caja(w,x,y0+4.64,1.3,.16,0,.4,'#d9d4c6');
     caja(w,x+.2,y0+5.5,.6,.95,0,.04,'#e9e6dd');caja(w,x+.2,y0+5.57,.46,.81,0,.055,'#3b4245');caja(w,x,y0+7.2,1,1.15,0,.04,'#3b4245');reja(x,y0+7.2,1,1.15,.08);
     caja(w,x-.5,y0+.75,.45,.65,0,.05,'#e2dfd6')}
    if(pr.s>T-9){const x=X(w.len-.14);caja(w,x,y0-.3,.3,3.1,0,.3,'#8f8771');caja(w,x,y0+2.8,.46,.14,0,.4,'#a69d85');caja(w,x,y0+2.94,.54,.1,0,.46,'#8f8771')}
    continue}
   for(let k=0;k<vanos;k++){const x=(k+.5)*paso,y=suelo_(x),h=Math.round(azar(pr.s+k,i)*100);
    if(estilo==='rejas'||estilo==='antigua'){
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
 /* arco sobre el callejón junto a la esquina de la parcela 06 */
 if(puestos.some(b=>String(b.id).slice(11,18)==='9408406')){const a=[220,465.3],e=enEje(T-4),an=3.2,g=heightAt(a[0],a[1])+.5,
   p=(k,f,h)=>[a[0]+e.ux*k-e.uz*f,g+h,a[1]+e.uz*k+e.ux*f];
  const perfil=k=>3.5+Math.sqrt(Math.max(0,1-((k-an/2)/(an/2))**2))*1.25;
  for(let i=0;i<14;i++){const k0=i*an/14,k1=(i+1)*an/14;for(const f of[0,.55])quad('#f1efe8',p(k0,f,perfil(k0)),p(k1,f,perfil(k1)),p(k1,f,5.5),p(k0,f,5.5));
   quad('#d9d5ca',p(k0,0,perfil(k0)),p(k1,0,perfil(k1)),p(k1,.55,perfil(k1)),p(k0,.55,perfil(k0)));quad('#c9bfa8',p(k0,-.05,5.5),p(k1,-.05,5.5),p(k1,.62,5.5),p(k0,.62,5.5))}
  for(const k of[-.25,an])for(const f of[0,.55])quad('#f1efe8',p(k,f,-.8),p(k+.25,f,-.8),p(k+.25,f,5.5),p(k,f,5.5))}
 return{capas,carteles,edificios:puestos,eje:EJE,largo:T}}

/* El relieve IGN tiene un punto cada 15 m y dejaba la cuesta ladeada. Aquí se iguala a lo ancho:
   toda la calle toma la altura de su eje y se funde con el terreno entre 5 y 11 m. */
const cercano=(x,z)=>{let m={d:1e9,x,z};for(let i=0;i<EJE.length-1;i++){const a=EJE[i],b=EJE[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))),qx=a[0]+dx*t,qz=a[1]+dz*t,d=Math.hypot(x-qx,z-qz);if(d<m.d)m={d,x:qx,z:qz}}return m};
export function nivelar(crudo,x,z){const y=crudo(x,z);if(x<130||x>245||z<413||z>483)return y;const c=cercano(x,z);if(c.d>=11)return y;
 return y+(crudo(c.x,c.z)-y)*Math.min(1,(11-c.d)/6)}
/* Sustituye las celdas del terreno junto a la calle por otras diez veces más finas, para que la nivelación se vea */
export function afinarTerreno(THREE,escena,malla,heightAt){
 const g=malla.geometry,{widthSegments:nx,heightSegments:nz}=g.parameters,P=g.attributes.position,U=g.attributes.uv,I=g.index.array;
 const quedan=[],pos=[],uv=[],idx=[],N=10;
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const n=(j*nx+i)*6,a=j*(nx+1)+i,v=[a,a+1,a+nx+1,a+nx+2];
  const mx=(P.getX(v[0])+P.getX(v[3]))/2,mz=(P.getZ(v[0])+P.getZ(v[3]))/2;
  if(cercano(mx,mz).d>24){for(let k=0;k<6;k++)quedan.push(I[n+k]);continue}
  const base=pos.length/3;
  for(let q=0;q<=N;q++)for(let p=0;p<=N;p++){const s=p/N,t=q/N,mezcla=f=>(f(v[0])*(1-s)+f(v[1])*s)*(1-t)+(f(v[2])*(1-s)+f(v[3])*s)*t;
   const x=mezcla(k=>P.getX(k)),z=mezcla(k=>P.getZ(k));pos.push(x,heightAt(x,z),z);uv.push(mezcla(k=>U.getX(k)),mezcla(k=>U.getY(k)))}
  for(let q=0;q<N;q++)for(let p=0;p<N;p++){const o=base+q*(N+1)+p;idx.push(o,o+N+1,o+1,o+N+1,o+N+2,o+1)}}
 if(!idx.length)return;
 g.setIndex(quedan);
 const fino=new THREE.BufferGeometry();fino.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));fino.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));fino.setIndex(idx);fino.computeVertexNormals();
 const m=new THREE.Mesh(fino,malla.material);m.receiveShadow=true;escena.add(m)}
