/* Casas de todo el pueblo (detalle completo junto a la Plaza del Cabildo, ligero en el resto): azoteas, tejados, ventanas, rejas y balcones.
   Diseño inspirado en las fotos del proyecto (sin usarlas como textura). Las formas son aproximadas.
   Devuelve triángulos agrupados por color y sector de 128 m: {'#color|sector':[x,y,z,...]} */
import {celdaDe} from './fachadas.js';
import {esCasco} from './asfalto.js';
import {visible,familia} from './locales.js';
import {colorProcedural} from './generativo.js';
/* de qué es un tejado, por su color real en la ortofoto. En las fotos de dron del casco, lo rojo oscuro (almagra), lo blanco y lo gris son azoteas; lo pardo y lo ocre, tejas viejas */
const deQue=h=>{if(!h)return null;const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),s=(r-b)/r;if(r-g>=58)return'azotea';if(s<.17||r>205)return'azotea';if(r>170&&s<.26)return null;return'teja'};
export function casasCabildo(buildings,heightAt,omitir,vias,tiendas=[],plaza_=true){
 const C=[320,565],RADIO=170,out={};
 let sector='',tocadas=new Set();
 const tri=(c,...p)=>{const k=c+'|'+sector,o=out[k]||(out[k]=[]);tocadas.add(k);for(const v of p)o.push(v[0],v[1],v[2])};
 const quad=(c,a,b,d,e)=>{tri(c,a,b,d);tri(c,a,d,e)};
 const dentro=(x,z,P)=>{let h=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(((a[1]>z)!==(b[1]>z))&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])h=!h}return h};
 const centro=P=>[P.reduce((a,p)=>a+p[0],0)/P.length,P.reduce((a,p)=>a+p[1],0)/P.length];
 const lista=buildings.filter(b=>b.points&&b.points.length>2).map(b=>({b,c:centro(b.points)}));
 /* rejilla de 40 m para saber rápido si un muro da a otra casa */
 const rejilla=new Map();
 for(const e of lista){const X=e.b.points.map(p=>p[0]),Z=e.b.points.map(p=>p[1]);
  for(let i=Math.floor(Math.min(...X)/40);i<=Math.floor(Math.max(...X)/40);i++)for(let j=Math.floor(Math.min(...Z)/40);j<=Math.floor(Math.max(...Z)/40);j++){const k=i+','+j;if(!rejilla.has(k))rejilla.set(k,[]);rejilla.get(k).push(e)}}
 const ocupado=(x,z,yo)=>(rejilla.get(Math.floor(x/40)+','+Math.floor(z/40))||[]).some(e=>e.b!==yo&&dentro(x,z,e.b.points));
 /* calles de OpenStreetMap en rejilla: solo llevan ventanas los muros que dan a una */
 const calles=new Map();
 for(const v of vias||[])for(let s=0;s<v.points.length-1;s++){const sg=[v.points[s],v.points[s+1],v.name],[a,d]=sg;
  for(let i=Math.floor((Math.min(a[0],d[0])-18)/40);i<=Math.floor((Math.max(a[0],d[0])+18)/40);i++)for(let j=Math.floor((Math.min(a[1],d[1])-18)/40);j<=Math.floor((Math.max(a[1],d[1])+18)/40);j++){const k=i+','+j;(calles.get(k)||calles.set(k,[]).get(k)).push(sg)}}
 const daACalle=w=>{const x=w.a[0]+w.ux*w.len/2,z=w.a[1]+w.uz*w.len/2;return(calles.get(Math.floor(x/40)+','+Math.floor(z/40))||[]).some(([a,d])=>{
  const dx=d[0]-a[0],dz=d[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),px=a[0]+t*dx-x,pz=a[1]+t*dz-z,l=Math.hypot(px,pz);
  return l<24&&px*w.nx+pz*w.nz>l*.5})};
 /* lados de la plaza: edificios de al menos 10 m */
 const LADOS=[[[275.5,560.4],[296.4,530.1]],[[338.6,550],[324.3,565.9]]];
 const distSeg=(x,z,[a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)};
 const murosDe=P=>{const n=P.length;let area=0;for(let i=0;i<n;i++){const [x0,z0]=P[i],[x1,z1]=P[(i+1)%n];area+=x0*z1-x1*z0}
  return P.map((p,i)=>{let a=p,d=P[(i+1)%n];if(area>0)[a,d]=[d,a];const dx=d[0]-a[0],dz=d[1]-a[1],len=Math.hypot(dx,dz)||1,ux=dx/len,uz=dz/len;return{a,d,len,ux,uz,nx:-uz,nz:ux}})};
 /* cada comercio, al muro de su edificio que da a su calle: cuenta la distancia a su portal, que haya calle delante y que se llame como la suya */
 const locales=[],tiendasDe=new Map(),nom=t=>(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\b(calle|avenida|avda|plaza|paseo|cuesta|de|del|la|las|los|el|c)\b|[^a-z ]/g,' ').split(/\s+/).filter(Boolean).join(' ');
 const calleDelante=(x,z,w)=>{let m=null,best=20;for(const[a,d,n]of calles.get(Math.floor(x/40)+','+Math.floor(z/40))||[]){if(!n)continue;const dx=d[0]-a[0],dz=d[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),px=a[0]+t*dx-x,pz=a[1]+t*dz-z,l=Math.hypot(px,pz);if(l<best&&px*w.nx+pz*w.nz>l*.4){best=l;m=n}}return m};
 for(const t of tiendas){if(!visible(t))continue;let m=null,mejor=30;const vistos=new Set(),suya=nom(t.via);
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const e of rejilla.get(Math.floor(t.x/40)+i+','+(Math.floor(t.z/40)+j))||[]){if(vistos.has(e))continue;vistos.add(e);if(omitir(e.b,e.c[0],e.c[1]))continue;
   murosDe(e.b.points).forEach((w,k)=>{if(w.len<2.2)return;const d=distSeg(t.x,t.z,[w.a,w.d]);if(d>24)return;const s=Math.max(1,Math.min(w.len-1,(t.x-w.a[0])*w.ux+(t.z-w.a[1])*w.uz)),x=w.a[0]+w.ux*s,z=w.a[1]+w.uz*s;if(ocupado(x+w.nx*.9,z+w.nz*.9,e.b)||dentro(x+w.nx*.9,z+w.nz*.9,e.b.points))return;
    const frente=calleDelante(x,z,w),nota=d+(frente?0:12)+(suya&&frente&&nom(frente)===suya?-8:0)+(w.len<3?2:0)+(dentro(t.x,t.z,e.b.points)?-3:0);if(nota<mejor){mejor=nota;m={b:e.b,k,s,t}}})}
  if(m)(tiendasDe.get(m.b)||tiendasDe.set(m.b,[]).get(m.b)).push(m)}
 const hechos=new Set(),rangos={},visto_={},cerca=new Map();
 /* calles señaladas por el usuario: huecos en todas las plantas y puertas en toda la fachada */
 const COMPLETAS=(vias||[]).filter(v=>/Mío Cid/.test(v.name||''));
 /* Marqués de Santillana: como Gonzalo de Berceo; su fachada son paños estrechos del Catastro, que también llevan hueco */
 const ADOSADAS=(vias||[]).filter(v=>/Marqués de Santillana/.test(v.name||''));
 const enCompleta=(w,calle=COMPLETAS)=>{const x=w.a[0]+w.ux*w.len/2,z=w.a[1]+w.uz*w.len/2;return calle.some(v=>v.points.some((a,i)=>{const d=v.points[i+1];if(!d)return false;const dx=d[0]-a[0],dz=d[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),px=a[0]+t*dx-x,pz=a[1]+t*dz-z,l=Math.hypot(px,pz);return l<16&&px*w.nx+pz*w.nz>l*.5}))};
 /* caja orientada según un muro: x a lo largo, y altura, sale hacia fuera */
 const caja=(w,x,y,an,al,fondo,sale,c)=>{const p=(s,f,h)=>[w.a[0]+w.ux*(x+s)+w.nx*(sale+f),y+h,w.a[1]+w.uz*(x+s)+w.nz*(sale+f)],s=an/2,f=fondo/2;
  quad(c,p(-s,f,0),p(s,f,0),p(s,f,al),p(-s,f,al));quad(c,p(-s,-f,al),p(s,-f,al),p(s,f,al),p(-s,f,al));
  quad(c,p(-s,-f,0),p(-s,f,0),p(-s,f,al),p(-s,-f,al));quad(c,p(s,f,0),p(s,-f,0),p(s,-f,al),p(s,f,al));
  if(fondo>.3)quad(c,p(-s,-f,0),p(s,-f,0),p(s,f,0),p(-s,f,0))};
 for(const {b,c} of lista){
  const P=b.points,n=P.length,[cx,cz]=c;
  if(omitir(b,cx,cz))continue;
  const lejos=Math.hypot(cx-C[0],cz-C[1])>RADIO;sector=Math.floor(cx/128)+','+Math.floor(cz/128);tocadas=new Set();
  const seed=[...String(b.id)].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7),r=k=>((seed>>>k)%97)/97;
  const plaza=P.some((p,i)=>{const q=P[(i+1)%n];return LADOS.some(l=>distSeg((p[0]+q[0])/2,(p[1]+q[1])/2,l)<4)});
  let h=Math.max(3.4,Math.min(31,b.height||6));if(plaza&&!b.lidar)h=Math.max(h,10);
  const gy=heightAt(cx,cz),top=gy+h,low=Math.min(gy,...P.map(p=>heightAt(p[0],p[1])))-.4;
  /* cal blanca, como en las fotos; alguna casa con recercado albero */
  const blanco=colorProcedural('cal',b.id,{base:b.cal||undefined,variacion:.55}),albero=(seed>>>9)%13===0;
  let area=0;for(let i=0;i<n;i++){const [x0,z0]=P[i],[x1,z1]=P[(i+1)%n];area+=x0*z1-x1*z0}
  const muros=murosDe(P),suyas=tiendasDe.get(b)||[];
  /* tejado a cuatro aguas solo si la planta es casi rectangular */
  const g=muros.reduce((m,w)=>w.len>m.len?w:m),U=P.map(p=>p[0]*g.ux+p[1]*g.uz),V=P.map(p=>-p[0]*g.uz+p[1]*g.ux);
  const u0=Math.min(...U),u1=Math.max(...U),v0=Math.min(...V),v1=Math.max(...V),W=u1-u0,D=v1-v0;
  const casco=esCasco(cx,cz);
  const inclinado=!plaza&&Math.abs(area/2)/(W*D)>.84&&Math.min(W,D)<13&&(b.lidar&&b.tejado?b.tejado==='inclinado':({teja:true,azotea:false})[deQue(b.roof)]??r(3)<.45);
  const anexo=b.floors===0,nave=anexo||!plaza&&lejos&&!b.oficial&&!b.hotel&&Math.abs(area/2)>650&&h<13;
  const alero=inclinado?top:top+(nave?.25:b.oficial?.5:b.sinPretil?0:.85);
  /* muros con huecos: los que dan a una calle; si ninguno da, solo el más largo */
  const fachadas=new Set(vias&&vias.length?muros.filter(daACalle):muros);
  if(!fachadas.size)fachadas.add(g);
  const principal=[...fachadas].reduce((m,w)=>w.len>m.len?w:m);
  const pieles=[];
  /* junto al tajo, el terreno de los datos cae antes que la casa: la cal llega solo hasta donde empieza la roca, como se ve en las fotos aéreas */
  const pieDe=gy-4.2,bajo=Math.max(low,pieDe);
  for(const w of muros){
   const A=[w.a[0],w.a[1]],B=[w.d[0],w.d[1]];if(low<pieDe-.5&&Math.min(heightAt(A[0],A[1]),heightAt(B[0],B[1]))<pieDe-.2)quad('#a48a62',[A[0],low,A[1]],[B[0],low,B[1]],[B[0],pieDe,B[1]],[A[0],pieDe,A[1]]);
   /* portales que entran en la fachada: la pared se abre alrededor de cada uno */const pos=(b.portales||[]).map(po=>[(po.x-A[0])*w.ux+(po.z-A[1])*w.uz,po]).filter(([s0,po])=>s0>po.ancho/2+.1&&s0<w.len-po.ancho/2-.1&&Math.abs((po.x-A[0])*w.nx+(po.z-A[1])*w.nz)<.6).sort((p,q)=>p[0]-q[0]);
   if(pos.length){const e=s=>[A[0]+w.ux*s,A[1]+w.uz*s],T2=(p,q,y0,y1)=>quad(blanco,[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]);let des=A;for(const[s0,po]of pos){const a1=e(s0-po.ancho/2),a2=e(s0+po.ancho/2),yp=heightAt(po.x+po.nx,po.z+po.nz)+.12+po.alto;T2(des,a1,low,alero);T2(a1,a2,yp,alero);T2(a1,a2,low,yp-po.alto);des=a2}T2(des,B,low,alero)}
   else quad(blanco,[A[0],bajo,A[1]],[B[0],bajo,B[1]],[B[0],alero,B[1]],[A[0],alero,A[1]]);
   if(!inclinado&&!lejos)caja(w,w.len/2,alero-.06,w.len,.12,.3,0,'#ddd5c4');
   const aqui=suyas.filter(q=>muros[q.k]===w).sort((q,e)=>q.s-e.s);
   if(nave&&aqui.length){aqui.forEach((q,i)=>{const an=Math.min(5.5,w.len/aqui.length-.8);if(an<1.4)return;const x=Math.max(an/2+.3,Math.min(w.len-an/2-.3,aqui.length>1?(i+.5)*w.len/aqui.length:q.s)),y=heightAt(w.a[0]+w.ux*x+w.nx*.5,w.a[1]+w.uz*x+w.nz*.5)+.02,al=Math.min(2.8,h-1);caja(w,x,y,an,al,.06,.02,'#2b3238');
    locales.push({t:q.t,a:w.a,ux:w.ux,uz:w.uz,nx:w.nx,nz:w.nz,x,an,al,y,tope:Math.min(top,y+al+1.1),casco:false,plaza:false,piel:false,b})});continue}
   if(nave){if(w===g&&w.len>6&&!anexo)caja(w,w.len/2,heightAt(w.a[0]+w.ux*w.len/2,w.a[1]+w.uz*w.len/2),3.6,3.6,.06,.05,'#5d6468');continue}
   /* pared cubierta por una foto: se queda lisa */
   if(b.conFoto&&b.conFoto.some((p,i)=>i&&distSeg(w.a[0]+w.ux*w.len/2,w.a[1]+w.uz*w.len/2,[b.conFoto[i-1],p])<.5))continue;
   if(b.lineas&&b.lineas.some(L=>L.some((p,i)=>i&&distSeg(w.a[0]+w.ux*w.len/2,w.a[1]+w.uz*w.len/2,[L[i-1],p])<.6)))continue;
   const llena=COMPLETAS.length&&enCompleta(w),adosada=enCompleta(w,ADOSADAS);
   if(w.len<(llena||adosada?1.4:aqui.length?2.2:2.5)||!(aqui.length||llena||adosada||plaza||fachadas.has(w)||w.len>6))continue;
   /* las plantas son las del Catastro cuando constan */
   const vanos=Math.max(1,Math.floor(w.len/(plaza?2.9:llena?2.6:3.6))),paso=w.len/vanos,pisos=Math.max(1,Math.min(Math.round(b.floors||h/3.4),Math.round(h/2.6))),fh=h/pisos;
   let visto=false;const vanosPiel=[],local=new Map();
   if(aqui.length){const libres=[];for(let k=0;k<vanos;k++){const x=(k+.5)*paso;if(!ocupado(w.a[0]+w.ux*x+w.nx*.7,w.a[1]+w.uz*x+w.nz*.7,b))libres.push(k)}const kp=(seed+w.len|0)%vanos;
    for(const q of aqui){const k=libres.filter(k=>!local.has(k)).sort((i,j)=>Math.abs((i+.5)*paso-q.s)+(i===kp&&vanos>1?paso*.8:0)-Math.abs((j+.5)*paso-q.s)-(j===kp&&vanos>1?paso*.8:0))[0];if(k!==undefined)local.set(k,{t:q.t})}
    /* si al lado queda sitio, segundo escaparate */if(!casco&&!plaza)for(const[k,l]of[...local]){const v=[k+1,k-1].find(j=>libres.includes(j)&&!local.has(j)&&j!==kp&&aqui.length<3);if(v!==undefined&&(seed+k)%2)local.set(v,{sigue:l})}}
   for(let k=0;k<vanos;k++){const x=(k+.5)*paso,px=w.a[0]+w.ux*x,pz=w.a[1]+w.uz*x;
    if(ocupado(px+w.nx*.7,pz+w.nz*.7,b))continue;visto=true;
    const base=Math.max(heightAt(px+w.nx*.5,pz+w.nz*.5),low,pieDe+.4),vano={x,x0:k*paso,x1:(k+1)*paso,base,huecos:[]};vanosPiel.push(vano);
    for(let f=0;f<pisos;f++){
     const y=base+f*fh;if(y+2.4>top)break;
     if(f===0&&local.has(k)){const l=local.get(k),an=Math.min(paso-.5,casco||plaza?2.3:3.3),al=Math.max(1.9,Math.min(2.5,(pisos>1?fh:top-y)-.75));if(y+al>top-.2)break;vano.huecos.push({t:6,y:y+.02,an,al,f,luz:false});
      const q=(d,y1,s)=>[w.a[0]+w.ux*(x+d)+w.nx*s,y1,w.a[1]+w.uz*(x+d)+w.nz*s];quad('#2b3238',q(-an/2,y,.05),q(an/2,y,.05),q(an/2,y+al,.05),q(-an/2,y+al,.05));
      if(l.sigue){l.sigue.x2=x;l.sigue.an2=an}else Object.assign(l,{a:w.a,ux:w.ux,uz:w.uz,nx:w.nx,nz:w.nz,x,an,al,y:y+.02,tope:pisos>1?y+fh-.02:top,casco,plaza,piel:true,b});if(!l.sigue)quad(familia(l.t)[2][0],q(-an/2,y+al+.1,.06),q(an/2,y+al+.1,.06),q(an/2,y+al+.5,.06),q(-an/2,y+al+.5,.06));continue}
     /* fuera de la plaza quedan paños ciegos, como en las casas encaladas */
     if(!plaza&&!llena&&!(f===0&&k===(seed+w.len|0)%vanos)&&(seed+k*13+f*29+Math.round(w.len*7))%(f?7:4)===0)continue;
     /* en los paños estrechos, uno de cada tres queda ciego */if(adosada&&f===0&&w.len<2.5&&seed%3===2)continue;
     const puerta=f===0&&(llena?k%2===0:adosada&&w.len<2.5?seed%3===0:k===(seed+w.len|0)%vanos&&(plaza||w===principal||w.len>9)),
      cochera=f===0&&!puerta&&!casco&&!plaza&&paso>3.1&&fh>2.7&&(seed+k*17)%9===0,
      balcon=!puerta&&f>=1&&(plaza?f===1&&k%2===0:f===1?r(k+5)<.3:r(k+5)<.12),cierro=!puerta&&!plaza&&f===1&&!balcon&&r(k+11)<(casco?.2:.08),
      an=cochera?2.4:Math.min(puerta?1.3:balcon?1.1:[1.05,.95,1.2][seed%3],paso*.6),al=cochera?2.25:puerta?2.3:balcon?2.1:plaza?1.7:f===0?1.35:[1.35,1.25,1.4][seed%3],yb=puerta||cochera?y+.02:balcon?y+.12:y+(f?.8:1);
     if(yb+al>top-.12)continue;
     /* si un saliente de la propia casa o de la vecina tapa el hueco, no se abre */
     if([-1,1].some(m=>{const e=x+m*(an/2+.12),ex=w.a[0]+w.ux*e+w.nx*.14,ez=w.a[1]+w.uz*e+w.nz*.14;return dentro(ex,ez,P)||ocupado(ex,ez,b)}))continue;
     /* de noche, una de cada tres ventanas tiene la luz dada: su cristal lleva un tono propio que reconoce el material */
     const luz=!puerta&&!cochera&&((seed>>>3)+k*37+f*101+(w.len*13|0))%10<(f?4:2);vano.huecos.push({t:puerta?2:cochera?5:balcon?3:cierro?4:f?1:0,y:yb,an,al,f,luz});
     /* versión para verla de lejos: recuadro y hueco; el resto lo pone fachadas.js al acercarse */
     const plano=(an2,y0,al2,s,c)=>{const q=(d,y1)=>[w.a[0]+w.ux*(x+d)+w.nx*s,y1,w.a[1]+w.uz*(x+d)+w.nz*s];quad(c,q(-an2/2,y0),q(an2/2,y0),q(an2/2,y0+al2),q(-an2/2,y0+al2))};
     if(albero||plaza)plano(an+.3,yb-(puerta?0:.12),al+(puerta?.16:.28),.04,albero?'#d9a63f':'#e8e2d2');plano(an,yb,al,.07,puerta?'#4a2a1a':cochera?'#8d8f8e':luz?'#33333f':'#2b2a28');
     if(cierro)caja(w,x,yb-.1,an+.36,al+.2,.2,.1,'#cfd6d8');if(balcon){plano(an+.8,yb,.95,.16,'#3a3a3a');plano(an+.84,yb-.14,.12,.19,'#e4ded0')}
    }
   }
   for(const l of local.values())if(l.b)locales.push(l);
   if(visto)pieles.push({w,vanos:vanosPiel});
  }
  const teja=colorProcedural('teja',b.id,{base:b.roof||undefined,variacion:.35}),teja2='#'+[1,3,5].map(i=>Math.round(parseInt(teja.slice(i,i+2),16)*.82).toString(16).padStart(2,'0')).join('');
  /* paredes con huecos, para el detalle cercano; si dos hacen esquina, la piel dobla */
  for(const q of pieles){const{w,vanos}=q,o={a:w.a,ux:w.ux,uz:w.uz,nx:w.nx,nz:w.nz,low:bajo,alero,techo:top,seed,blanco,albero,plaza,casco,inclinado,teja,teja2,vanos};
   const sigue=(pt,otro,signo)=>pieles.some(e=>e!==q&&Math.hypot(e.w[otro][0]-pt[0],e.w[otro][1]-pt[1])<.05&&(w.ux*e.w.nx+w.uz*e.w.nz)*signo>.3);
   o.e0=vanos[0].x0<.01&&sigue(w.a,'d',-1);o.e1=vanos[vanos.length-1].x1>w.len-.01&&sigue(w.d,'a',1);
   const k=celdaDe(w.a[0]+w.ux*w.len/2,w.a[1]+w.uz*w.len/2);(cerca.get(k)||cerca.set(k,[]).get(k)).push(o)}
  const at=(u,v,y)=>[u*g.ux-v*g.uz,y,u*g.uz+v*g.ux];
  if(inclinado){
   const largo=W>=D,m=Math.min(W,D)/2,alto=m*.5,um=(u0+u1)/2,vm=(v0+v1)/2;
   const E=[at(u0-.2,v0-.2,top),at(u1+.2,v0-.2,top),at(u1+.2,v1+.2,top),at(u0-.2,v1+.2,top)];
   const R1=largo?at(u0+m,vm,top+alto):at(um,v0+m,top+alto),R2=largo?at(u1-m,vm,top+alto):at(um,v1-m,top+alto);
   if(largo){quad(teja,E[0],E[1],R2,R1);quad(teja,E[2],E[3],R1,R2);tri(teja2,E[1],E[2],R2);tri(teja2,E[3],E[0],R1)}
   else{quad(teja,E[1],E[2],R2,R1);quad(teja,E[3],E[0],R1,R2);tri(teja2,E[0],E[1],R1);tri(teja2,E[2],E[3],R2)}
  }else{
   const suelo=colorProcedural('teja',String(b.id)+'|cubierta',{base:b.roof||undefined,variacion:.45});
   /* triangulación por recorte de orejas */
   const Q=P.slice();if(area<0)Q.reverse();
   const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   let guard=600;while(Q.length>2&&guard--){let cortado=false;for(let i=0;i<Q.length;i++){const a=Q[(i+Q.length-1)%Q.length],p=Q[i],d=Q[(i+1)%Q.length];
     if(cr(a,p,d)<=0)continue;if(Q.some(q=>q!==a&&q!==p&&q!==d&&cr(a,p,q)>=0&&cr(p,d,q)>=0&&cr(d,a,q)>=0))continue;
     tri(suelo,[a[0],top,a[1]],[d[0],top,d[1]],[p[0],top,p[1]]);Q.splice(i,1);cortado=true;break}
    if(!cortado)Q.splice(0,1)}
   /* castillete de escalera y chimeneas */
   const w={a:[cx,cz],ux:g.ux,uz:g.uz,nx:g.nx,nz:g.nz};
   if(!nave&&!b.alas&&!b.trastero&&Math.abs(area/2)>45&&dentro(cx,cz,P)){if(r(2)<.65){caja(w,0,top,2.4,2.1,2.2,0,blanco);caja(w,0,top+2.1,2.7,.14,2.5,0,suelo);caja(w,0,top,.8,1.6,.05,1.12,'#3f5f78')}
    if(!lejos&&r(8)<.5){const aw={a:[cx-g.ux*2,cz-g.uz*2],ux:g.ux,uz:g.uz,nx:g.nx,nz:g.nz};if(dentro(aw.a[0],aw.a[1],P)){caja(aw,0,top,.05,2.3,.05,0,'#55585c');for(let q=0;q<4;q++)caja(aw,0,top+1.5+q*.24,.8-q*.12,.03,.03,0,'#55585c')}}
    const ch=dentro(cx+g.ux*2.6,cz+g.uz*2.6,P);if(ch){caja(w,2.6,top,.55,1.5,.55,0,blanco);caja(w,2.6,top+1.5,.75,.15,.75,0,'#a5583c')}}
  }
  /* para tocar una fachada y acercarse a ella */
  for(const k of tocadas){const v=out[k].length/3;if(v!==(visto_[k]||0)){(rangos[k]||(rangos[k]=[])).push([v,b]);visto_[k]=v}}
  hechos.add(b.id);
 }
 for(const l of locales){l.cx=l.a[0]+l.ux*l.x;l.cz=l.a[1]+l.uz*l.x}
 return {capas:out,hechos,rangos,cerca,locales};
}
