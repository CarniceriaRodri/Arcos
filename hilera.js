/* Calle Bulería: la hilera del número 14 (blanca, con balcones de forja y tejas) y la de enfrente (crema, con recercados achaflanados).
   Modeladas a partir de la descripción y los vídeos del propio vecino; ninguna imagen se usa como textura. Medidas aproximadas. */
const ID='ES.SDGC.BU.',B='blanca',C='crema';
/* [edificio, estilo, línea de fachada de izquierda a derecha vista desde la calle o al revés: se ordena sola] */
const FACHADAS=[
 ['8111504TF4781S_part1',B,[[-1070.7,128.2],[-1067.6,174.5],[-1067.6,179.2]]],['8111504TF4781S_part2',B,[[-1051.1,126.6],[-1046.8,178.3]]],
 ['8111505TF4781S_part2',B,[[-1067.6,179.2],[-1067.9,182.7],[-1068.6,192.1]]],['8111505TF4781S_part1',B,[[-1068.6,192.1],[-1069.5,202.3],[-1070.7,217.2],[-1072,233.6],[-1073.7,253.7],[-1074.6,265]]],['8111505TF4781S_part2',B,[[-1047.8,182.3],[-1054.8,266.7]]],
 ['8111404TF4781S_part5',C,[[-1080.5,129.2],[-1079.6,144.1]]],['8111404TF4781S_part6',C,[[-1079.6,144.1],[-1078.1,166.4],[-1077.4,177.5]]],['8111402TF4781S_part1',C,[[-1077.4,177.8],[-1082,234.4]]],
 ['8111404TF4781S_part5','tango',[[-1100.7,131.5],[-1088.7,130.1]]]];
export const PORTAL={edificio:ID+'8111504TF4781S_part1',x:-1070.34,z:133.6,ancho:2.3,alto:2.45,fondo:2.7,nx:-.9978,nz:.0668};
const TEJADO=new Set(FACHADAS.filter(f=>f[1]===B).map(f=>ID+f[0]));
/* antes de levantar las casas: qué paredes quedan lisas, de qué color y dónde se abre el portal */
export function marcaHilera(edificios,heightAt){const m=new Map(edificios.map(b=>[b.id,b]));for(const[id,es,L]of FACHADAS){const b=m.get(ID+id);if(!b)continue;b.lineas=(b.lineas||[]).concat([L]);b.cal=es===B?'#f7f5ef':'#efe5ce';if(TEJADO.has(b.id))b.sinPretil=true}
 /* la calle va en cuesta: cada bloque sube lo justo para que la planta baja quepa entera en su lado alto */
 const T={};for(const[id,es,L]of FACHADAS){const b=m.get(ID+id);if(!b)continue;const h=[];for(let i=1;i<L.length;i++){const[a,c]=[L[i-1],L[i]],l=Math.hypot(c[0]-a[0],c[1]-a[1]);for(let s=0;s<l;s+=2)h.push(heightAt(a[0]+(c[0]-a[0])*s/l,a[1]+(c[1]-a[1])*s/l))}h.sort((p,q)=>p-q);const g=h[Math.min(h.length-1,Math.floor(h.length*(id.endsWith('504TF4781S_part1')?.97:.82)))]+.12+Math.max(2,Math.round(b.floors||2))*3.05;T[id]=Math.max(T[id]??-1e9,g)}
 const u='8111504TF4781S_part';if(T[u+1]!==undefined&&T[u+2]!==undefined)T[u+2]=Math.max(T[u+2],T[u+1]+3.05);
 for(const id in T){const b=m.get(ID+id),P=b.points,gy=heightAt(P.reduce((a,p)=>a+p[0],0)/P.length,P.reduce((a,p)=>a+p[1],0)/P.length);b.height=Math.max(b.height||0,T[id]-gy)}
 const b=m.get(PORTAL.edificio);if(b)b.portal=PORTAL}
export function hilera(edificios,heightAt){const m=new Map(edificios.map(b=>[b.id,b])),capas={},rangos={},numeros=[],luces=[];let zona='',dueno=null;
 const tri=(c,...p)=>{const k=c+'|'+zona;let o=capas[k];if(!o){o=capas[k]=[];rangos[k]=[[0,dueno]]}for(const v of p)o.push(v[0],v[1],v[2])},quad=(c,a,b,d,e)=>{tri(c,a,b,d);tri(c,a,d,e)};
 const BL='#f7f5ef',MO='#ffffff',PI='#efebe1',JU='#d5cfc1',VE='#3f6b3e',HI='#2f2621',PE='#fbfaf6',LA='#dfdcd3',VI='#2b343b',TE=['#b5674b','#a2553b','#bd7355'];
 for(const[id,estilo,L0]of FACHADAS){const b=m.get(ID+id);if(!b)continue;dueno=b;zona='hil'+id+L0[0][0];const P=b.points,cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length,h=Math.max(3.4,Math.min(31,b.height||6)),T=heightAt(cx,cz)+h,pl=Math.max(2,Math.round(b.floors||2));
  const dentro=(x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,c]=P[i],[d,e]=P[j];if((c>z)!==(e>z)&&x<(d-a)*(z-c)/(e-c)+a)r=!r}return r};
  for(let s=0;s<L0.length-1;s++){let a=L0[s],c=L0[s+1];const l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<2)continue;let ux=(c[0]-a[0])/l,uz=(c[1]-a[1])/l,nx=uz,nz=-ux;if(dentro((a[0]+c[0])/2+nx*.6,(a[1]+c[1])/2+nz*.6)){nx=-nx;nz=-nz}
   /* de izquierda a derecha, mirando la casa desde la calle */if(ux*nz-uz*nx<0){a=c;ux=-ux;uz=-uz}
   const w={a,l,ux,uz,nx,nz},p=(u,f,y)=>[a[0]+ux*u+nx*f,y,a[1]+uz*u+nz*f],suelo=u=>{const q=p(u,1,0);return heightAt(q[0],q[2])+.12};
   /* caja sin la cara de atrás */const caja=(u,y,an,al,f0,f1,co)=>{const s=an/2,q=(d,f,h2)=>p(u+d,f,y+h2);quad(co,q(-s,f1,0),q(s,f1,0),q(s,f1,al),q(-s,f1,al));quad(co,q(-s,f1,al),q(s,f1,al),q(s,f0,al),q(-s,f0,al));quad(co,q(-s,f0,0),q(-s,f1,0),q(-s,f1,al),q(-s,f0,al));quad(co,q(s,f1,0),q(s,f0,0),q(s,f0,al),q(s,f1,al));if(f1-f0>.12)quad(co,q(-s,f0,0),q(s,f0,0),q(s,f1,0),q(-s,f1,0))};
   const barra=(u,y,al,f,co,g=.022)=>{const s=g/2,q=(d,e,h2)=>p(u+d,f+e,y+h2);quad(co,q(-s,s,0),q(s,s,0),q(s,s,al),q(-s,s,al));quad(co,q(s,s,0),q(s,-s,0),q(s,-s,al),q(s,s,al));quad(co,q(-s,-s,0),q(-s,s,0),q(-s,s,al),q(-s,-s,al))};
   const poli=(u,y,pts,f,co)=>{for(let i=1;i<pts.length-1;i++)tri(co,p(u+pts[0][0],f,y+pts[0][1]),p(u+pts[i][0],f,y+pts[i][1]),p(u+pts[i+1][0],f,y+pts[i+1][1]));for(let i=0;i<pts.length;i++){const q=pts[i],r=pts[(i+1)%pts.length];quad(co,p(u+q[0],0,y+q[1]),p(u+r[0],0,y+r[1]),p(u+r[0],f,y+r[1]),p(u+q[0],f,y+q[1]))}};
   const piso=f=>T-(pl-f)*3.05,az=(k,n)=>((k*37+n*17+(l*7|0))%10)/10;
   /* hueco con cristal, cerco y persiana enrollable bajada hasta donde toque */const cristal=(u,y,an,al,k,marco=MO)=>{caja(u,y,an,al,0,.03,VI);caja(u,y,an,.05,0,.06,marco);for(const s of[-1,1])caja(u+s*(an/2-.025),y,.05,al,0,.06,marco);if(an>.8)caja(u,y,.05,al,0,.055,marco);const ba=al*[.35,.62,1,.5,.2,.85][k%6];caja(u,y+al-ba,an-.08,ba,0,.07,PE);for(let q=.12;q<ba;q+=.12)caja(u,y+al-q,an-.09,.014,.06,.074,LA)};
   const molde=(u,y,an,al,g=.12,co=MO,f=.06)=>{caja(u,y+al,an+g*2,g,0,f,co);for(const s of[-1,1])caja(u+s*(an/2+g/2),y,g,al,0,f,co)};
   const reja=(u,y,an,al,f,co,paso=.115)=>{const n=Math.max(2,Math.round(an/paso));for(let i=0;i<=n;i++)barra(u-an/2+an*i/n,y,al,f,co,.018);for(const q of[.02,.5,.98])caja(u,y+al*q-.012,an+.04,.026,f-.012,f+.014,co)};
   const barandilla=(u,y,an,v,co=HI,paso=.1)=>{const n=Math.round(an/paso),m2=Math.round(v/paso);for(let i=0;i<=n;i++)barra(u-an/2+an*i/n,y,.98,v,co,.017);for(const s of[-1,1])for(let i=1;i<m2;i++)barra(u+s*an/2,y,.98,v*i/m2,co,.017);for(const q of[.05,.98]){caja(u,y+q,an+.05,.035,v-.02,v+.022,co);for(const s of[-1,1])caja(u+s*an/2,y+q,.035,.035,0,v,co)}};
   const balcon=(u,y,an,k)=>{const v=.62;caja(u,y-.09,an+.1,.09,0,v+.08,'#b5674b');caja(u,y-.2,an+.04,.11,0,v+.04,MO);caja(u,y-.34,an-.12,.14,0,v*.74,MO);caja(u,y-.5,an-.34,.16,0,v*.46,MO);caja(u,y-.62,an-.62,.12,0,v*.22,MO);barandilla(u,y,an,v);const pu=Math.min(1.5,an*.62);cristal(u,y+.02,pu,2.2,k);molde(u,y+.02,pu,2.2)};
   if(estilo===B){const n=pl,y1=piso(1);
    /* zócalo a ras de acera, imposta, cornisa y alero de tejas */
    for(let u=0;u<l-.01;u+=2.5){const an=Math.min(2.5,l-u),g=suelo(u+an/2);if(b.portal&&Math.abs(p(u+an/2,0,0)[2]-PORTAL.z)<2.6&&nx<0)continue;caja(u+an/2,g-.7,an,1.02,0,.03,'#ebe7dc')}
    for(let f=1;f<n;f++){caja(l/2,piso(f)-.34,l,.16,0,.08,MO);caja(l/2,piso(f)-.18,l,.08,0,.13,MO)}
    caja(l/2,T-.34,l,.14,0,.1,MO);caja(l/2,T-.2,l,.12,0,.22,MO);caja(l/2,T-.08,l,.1,0,.36,MO);
    {const n2=Math.round(l/.26),e0=T+.05,e1=T+1.55,fo=.5,at=-3.7;for(let i=0;i<n2;i++){const u0=l*i/n2,um=l*(i+.5)/n2,u1=l*(i+1)/n2,co=TE[(i*7+(i>>2))%3];/* canal y cobija */quad(co,p(u0,fo,e0),p(um,fo,e0+.075),p(um,at,e1+.075),p(u0,at,e1));quad(TE[(i*5+1)%3],p(um,fo,e0+.075),p(u1,fo,e0),p(u1,at,e1),p(um,at,e1+.075));tri('#7a4030',p(u0,fo,e0),p(u1,fo,e0),p(um,fo,e0+.075))}quad(MO,p(l,at,T-.1),p(0,at,T-.1),p(0,at,e1+.04),p(l,at,e1+.04));for(const u of[0,l])tri(BL,p(u,.2,T),p(u,at,T),p(u,at,e1))}
    /* se repite el paño del número 14: ventanal, portal y tres ventanas; arriba, dos balcones, ventana con reja blanca y balcón pequeño */
    const M=16.6,nm=Math.max(1,Math.round(l/M)),W=l/nm,sm=W/M;for(let q=0;q<nm;q++){const o=q*W,x=v=>o+v*sm,k=q*5+(l|0),real=b.portal&&nx<0&&Math.abs(p(x(5.4),0,0)[2]-PORTAL.z)<4,cabe=(u,an)=>u-an/2>.15&&u+an/2<l-.15;
     const vent=(v,an,al,kk)=>{const u=x(v);if(!cabe(u,an))return;const g=suelo(u),y=Math.max(g+1,y1-2.1),H=Math.min(al,y1-.5-y);if(H<.7)return;cristal(u,y,an,H,k+kk);molde(u,y,an,H,.09,MO,.05);caja(u,y-.07,an+.3,.07,0,.14,VE);reja(u,y+.02,an+.02,H-.04,.11,HI)};
     vent(2.1,2.5,1.55,1);vent(8.7,.95,1.55,2);vent(11,.95,1.55,3);vent(13.3,.95,1.55,5);
     {const u=real?(PORTAL.x-a[0])*ux+(PORTAL.z-a[1])*uz:x(5.4),g=suelo(u),an=PORTAL.ancho,al=PORTAL.alto;if(cabe(u,an+.8)&&g+al<y1-.2){/* sillares almohadillados */for(const s of[-1,1])for(let i=0;i<6;i++){caja(u+s*(an/2+.19),g-.1+i*.43,.38,.41,0,i%2?.075:.06,PI);caja(u+s*(an/2+.19),g+.31+i*.43,.38,.02,0,.03,JU)}for(let i=0;i<5;i++)caja(u-an/2+an*(i+.5)/5,g+al,an/5-.02,.36,0,.07,PI);
       if(real){portal(w,p,quad,caja,u,g,an,al,PORTAL.fondo);const c0=p(u+an/2-.35,.1,y1-.42);numeros.push({t:'14',x:c0[0],y:c0[1]-.03,z:c0[2],yaw:Math.atan2(nx,nz)});luces.push([p(u,-1.3,0)[0],g+al-.15,p(u,-1.3,0)[2]])}
       else{caja(u,g-.1,an,al+.1,0,.02,'#3a4248');for(const s of[-1,0,1])caja(u+s*(an/2-.06),g,.08,al,0,.05,MO);for(const h2 of[0,.9,al-.08])caja(u,g+h2,an,.08,0,.05,MO);for(const s of[-1,1])caja(u+s*an/4,g+1,an/2-.2,al-1.2,0,.03,'#9fb3b4')}}}
     for(let f=1;f<n;f++){const y=piso(f);if(cabe(x(2.3),2.9))balcon(x(2.3),y,2.7,k+f);if(cabe(x(6.9),2.7))balcon(x(6.9),y,2.5,k+f+2);{const u=x(10.6);if(cabe(u,1)){cristal(u,y+.85,.9,1.25,k+f+3);molde(u,y+.85,.9,1.25,.13);caja(u,y+.75,1.3,.1,0,.12,MO);reja(u,y+.87,.92,1.2,.12,'#f4f2ec')}}if(cabe(x(13.4),1.7))balcon(x(13.4),y,1.45,k+f+4)}}}
   else if(estilo===C){const OC='#cfa869',PA='#e6d5ae',BR='#8a6a34',y1=piso(1),n=Math.max(1,Math.round(l/2.9)),W=l/n;
    for(let u=0;u<l-.01;u+=2.9){const an=Math.min(2.9,l-u),g=suelo(u+an/2);caja(u+an/2,g-.7,an,1.35,0,.05,'#dccfae')}
    for(let f=1;f<pl;f++){caja(l/2,piso(f)-.3,l,.12,0,.09,'#f6efdc');caja(l/2,piso(f)-.18,l,.08,0,.14,'#f6efdc')}caja(l/2,T-.3,l,.18,0,.12,'#f6efdc');caja(l/2,T-.12,l,.14,0,.26,'#f6efdc');
    /* recerco con las esquinas de arriba en chaflán y tablero rehundido debajo */
    const recerco=(u,y,an,al,panel)=>{const s=an/2+.17,c=.24;poli(u,y,[[-s,-.06],[s,-.06],[s,al-.04],[s-c,al+.2],[-s+c,al+.2],[-s,al-.04]],.045,OC);if(panel){caja(u,y-.78,an+.34,.68,0,.05,OC);caja(u,y-.7,an+.1,.52,.04,.055,PA)}};
    for(let i=0;i<n;i++){const u=(i+.5)*W,k=i+(l|0),t=i%6;for(let f=1;f<pl;f++){const y=piso(f),m2=(i+f)%6;if(m2===2||m2===4){recerco(u,y+.02,1.05,2.2,0);cristal(u,y+.02,1.05,2.2,k+f,'#5b4a34');caja(u,y-.1,1.5,.1,0,.2,'#f6efdc');barandilla(u,y+.02,1.3,.16,BR,.085)}else if(m2===1||m2===5){recerco(u,y+.95,.62,1.25,1);cristal(u,y+.95,.62,1.25,k+f,'#5b4a34');reja(u,y+.97,.64,1.2,.1,'#f4f2ec')}else{recerco(u,y+.85,1.15,1.35,1);cristal(u,y+.85,1.15,1.35,k+f,'#4a3a28')}}
     const g=suelo(u),yv=Math.max(g+.95,y1-2.1),H=Math.min(1.45,y1-.45-yv),al=Math.min(2.35,y1-.4-g);if(al<1.6)continue;
     if(t===0||t===2){if(H>.7){cristal(u,yv,1.15,H,k);molde(u,yv,1.15,H,.1,'#f6efdc');reja(u,yv+.02,1.17,H-.04,.1,t?'#24262a':'#f1efe9')}}
     else if(t===1){caja(u,g,.95,al,0,.03,'#3b3f44');molde(u,g,.95,al,.12,'#f6efdc');for(let q=0;q<7;q++){barra(u-.42+q*.14,g+.05,al-.1,.07,'#f4f2ec',.02)}for(let q=0;q<5;q++)caja(u,g+.25+q*.45,.9,.02,.055,.075,'#f4f2ec')}
     else if(t===3){/* ventanal apaisado y puerta de local, con carpintería blanca */if(H>.7){cristal(u-.55,yv,1.5,Math.min(H,1.15),4,'#ffffff');caja(u-.55,yv-.07,1.7,.07,0,.13,VE)}caja(u+.85,g,.85,al,0,.03,'#8fa7ad');molde(u+.85,g,.85,al,.07,'#ffffff');caja(u+.85,g+.95,.85,.06,0,.06,'#ffffff')}
     else if(t===4){caja(u,g,1.5,al,0,.03,'#b98a4e');for(const s of[-1,1]){caja(u+s*.37,g+.5,.5,al-.75,.02,.045,'#9fb0ae');for(let q=0;q<5;q++)barra(u+s*.37-.2+q*.1,g+.5,al-.75,.06,'#c79a3d',.016)}caja(u,g,.04,al,.02,.06,'#8a6232');molde(u,g,1.5,al,.14,'#f6efdc')}
     else{/* tramo ciego de bloque gris */const hz=Math.min(2.2,y1-.5-g);caja(u,g-.1,W-.2,hz,0,.03,'#a9aaa6');for(let r=0;r<hz/.2-1;r++)caja(u,g+r*.2,W-.2,.012,.02,.036,'#8f908c')}}}
   else{/* Tango, 11: costado de tres plantas */const OC='#cfa869',PA='#e6d5ae';caja(l/2,T-.12,l,.14,0,.26,'#f6efdc');for(let f=1;f<pl;f++)caja(l/2,piso(f)-.25,l,.12,0,.1,'#f6efdc');[.2,.5,.8].forEach((q,i)=>{const u=l*q,g=suelo(u);{const y=Math.max(g+1,piso(1)-1.95);cristal(u,y,1.1,1.05,i+1);reja(u,y+.02,1.12,1.02,.1,'#202226')}{const y=piso(1)+.85,an=i<2?.8:1.1,s=an/2+.17;poli(u,y,[[-s,-.06],[s,-.06],[s,1.3],[s-.24,1.55],[-s+.24,1.55],[-s,1.3]],.045,OC);caja(u,y-.78,an+.34,.68,0,.05,OC);caja(u,y-.7,an+.1,.52,.04,.055,PA);cristal(u,y,an,1.35,i+3);if(i===2)reja(u,y+.02,an,1.3,.1,'#f4f2ec')}if(pl>2){const y=piso(2)+(i?.8:1.05);cristal(u,y,i?.95:.6,i?1.3:.7,i+2)}})}
  }}
 return{capas,rangos,numeros,luces}}
/* portal hondo del 14: paredes blancas, mármol claro, puerta de cristal al fondo y la cerradura de clave en la jamba */
function portal(w,p,quad,caja,u,g,an,al,fo){const s=an/2,q=(d,f,h)=>p(u+d,f,g+h),M=['#e9e3d5','#ddd6c6','#e4dccb'];
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const d0=-s+an*i/4,d1=d0+an/4,f0=.06-(fo+.06)*j/4,f1=f0-(fo+.06)/4;quad(M[(i*3+j*5)%3],q(d0,f0,.01),q(d1,f0,.01),q(d1,f1,.01),q(d0,f1,.01))}
 quad('#f3f0e8',q(-s,.0,0),q(-s,-fo,0),q(-s,-fo,al),q(-s,0,al));quad('#f3f0e8',q(s,-fo,0),q(s,0,0),q(s,0,al),q(s,-fo,al));quad('#f8f6f0',q(-s,0,al),q(-s,-fo,al),q(s,-fo,al),q(s,0,al));quad('#f3f0e8',q(-s,-fo,0),q(s,-fo,0),q(s,-fo,al),q(-s,-fo,al));quad('#ebe7dc',q(-s,.03,-.6),q(s,.03,-.6),q(s,.03,.01),q(-s,.03,.01));
 const f=-fo+.05,W2=Math.min(1.7,an-.3),H=al-.18;caja(u,g,W2,H,-fo,f,'#fbfaf6');for(const m of[-1,1])for(const[y,h]of[[.14,.78],[1.06,H-1.2]]){caja(u+m*W2/4,g+y,W2/2-.2,h,-fo,f+.012,'#8fa6a8');caja(u+m*W2/4-.1,g+y+.05,.05,h-.1,-fo,f+.016,'#c5d3d2')}caja(u+.07,g+1,.03,.16,f,f+.06,'#a9adb0');
 /* cerradura de clave */const c=u+s+.2;caja(c,g+1.12,.13,.2,.07,.11,'#1c2026');caja(c,g+1.26,.1,.045,.1,.115,'#39d98a');for(let i=0;i<3;i++)for(let j=0;j<3;j++)caja(c-.032+i*.032,g+1.145+j*.034,.022,.022,.1,.116,'#cfd6dd')}
