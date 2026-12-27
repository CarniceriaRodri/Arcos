/* Casas de todo el pueblo (detalle completo junto a la Plaza del Cabildo, ligero en el resto): azoteas, tejados, ventanas, rejas y balcones.
   Diseño inspirado en las fotos del proyecto (sin usarlas como textura). Las formas son aproximadas.
   Devuelve triángulos agrupados por color y sector de 700 m: {'#color|sector':[x,y,z,...]} */
export function casasCabildo(buildings,heightAt,omitir,vias){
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
 for(const v of vias||[])for(let s=0;s<v.points.length-1;s++){const sg=[v.points[s],v.points[s+1]],[a,d]=sg;
  for(let i=Math.floor((Math.min(a[0],d[0])-18)/40);i<=Math.floor((Math.max(a[0],d[0])+18)/40);i++)for(let j=Math.floor((Math.min(a[1],d[1])-18)/40);j<=Math.floor((Math.max(a[1],d[1])+18)/40);j++){const k=i+','+j;(calles.get(k)||calles.set(k,[]).get(k)).push(sg)}}
 const daACalle=w=>{const x=w.a[0]+w.ux*w.len/2,z=w.a[1]+w.uz*w.len/2;return(calles.get(Math.floor(x/40)+','+Math.floor(z/40))||[]).some(([a,d])=>{
  const dx=d[0]-a[0],dz=d[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),px=a[0]+t*dx-x,pz=a[1]+t*dz-z,l=Math.hypot(px,pz);
  return l<24&&px*w.nx+pz*w.nz>l*.5})};
 /* lados de la plaza: edificios de al menos 10 m */
 const LADOS=[[[275.5,560.4],[296.4,530.1]],[[338.6,550],[324.3,565.9]]];
 const distSeg=(x,z,[a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)};
 const hechos=new Set(),rangos={},visto_={};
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
  const lejos=Math.hypot(cx-C[0],cz-C[1])>RADIO;sector=Math.floor(cx/700)+','+Math.floor(cz/700);tocadas=new Set();
  const seed=[...String(b.id)].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7),r=k=>((seed>>>k)%97)/97;
  const plaza=P.some((p,i)=>{const q=P[(i+1)%n];return LADOS.some(l=>distSeg((p[0]+q[0])/2,(p[1]+q[1])/2,l)<4)});
  let h=Math.max(3.4,Math.min(31,b.height||6));if(plaza&&!b.lidar)h=Math.max(h,10);
  const gy=heightAt(cx,cz),top=gy+h,low=Math.min(gy,...P.map(p=>heightAt(p[0],p[1])))-.4;
  /* cal blanca, como en las fotos; alguna casa con recercado albero */
  const blanco=['#f9f8f3','#f5f4ee','#fcfbf7','#f2f0ea'][seed%4],albero=(seed>>>9)%13===0;
  let area=0;for(let i=0;i<n;i++){const [x0,z0]=P[i],[x1,z1]=P[(i+1)%n];area+=x0*z1-x1*z0}
  const muros=P.map((p,i)=>{let a=p,d=P[(i+1)%n];if(area>0)[a,d]=[d,a];const dx=d[0]-a[0],dz=d[1]-a[1],len=Math.hypot(dx,dz)||1,ux=dx/len,uz=dz/len;return{a,d,len,ux,uz,nx:-uz,nz:ux}});
  /* tejado a cuatro aguas solo si la planta es casi rectangular */
  const g=muros.reduce((m,w)=>w.len>m.len?w:m),U=P.map(p=>p[0]*g.ux+p[1]*g.uz),V=P.map(p=>-p[0]*g.uz+p[1]*g.ux);
  const u0=Math.min(...U),u1=Math.max(...U),v0=Math.min(...V),v1=Math.max(...V),W=u1-u0,D=v1-v0;
  const inclinado=!plaza&&Math.abs(area/2)/(W*D)>.84&&Math.min(W,D)<13&&(b.lidar&&b.tejado?b.tejado==='inclinado':r(3)<.42);
  const nave=!plaza&&lejos&&Math.abs(area/2)>650&&h<13;
  const alero=inclinado?top:top+(nave?.25:.85);
  /* muros con huecos: los que dan a una calle; si ninguno da, solo el más largo */
  const fachadas=new Set(vias&&vias.length?muros.filter(daACalle):muros);
  if(!fachadas.size)fachadas.add(g);
  const principal=[...fachadas].reduce((m,w)=>w.len>m.len?w:m);
  for(const w of muros){
   const A=[w.a[0],w.a[1]],B=[w.d[0],w.d[1]];
   quad(blanco,[A[0],low,A[1]],[B[0],low,B[1]],[B[0],alero,B[1]],[A[0],alero,A[1]]);
   if(!inclinado&&!lejos)caja(w,w.len/2,alero-.06,w.len,.12,.3,0,'#ddd5c4');
   if(nave){if(w===g&&w.len>6)caja(w,w.len/2,heightAt(w.a[0]+w.ux*w.len/2,w.a[1]+w.uz*w.len/2),3.6,3.6,.06,.05,'#5d6468');continue}
   /* pared cubierta por una foto: se queda lisa */
   if(b.conFoto&&b.conFoto.some((p,i)=>i&&distSeg(w.a[0]+w.ux*w.len/2,w.a[1]+w.uz*w.len/2,[b.conFoto[i-1],p])<.5))continue;
   const llena=COMPLETAS.length&&enCompleta(w),adosada=enCompleta(w,ADOSADAS);
   if(w.len<(llena||adosada?1.4:2.5)||!(llena||adosada||plaza||fachadas.has(w)||w.len>6))continue;
   /* las plantas son las del Catastro cuando constan */
   const vanos=Math.max(1,Math.floor(w.len/(plaza?2.9:llena?2.6:3.6))),paso=w.len/vanos,pisos=Math.max(1,Math.min(Math.round(b.floors||h/3.4),Math.round(h/2.6))),fh=h/pisos;
   let visto=false;
   for(let k=0;k<vanos;k++){const x=(k+.5)*paso,px=w.a[0]+w.ux*x,pz=w.a[1]+w.uz*x;
    if(ocupado(px+w.nx*.7,pz+w.nz*.7,b))continue;visto=true;
    const base=Math.max(heightAt(px+w.nx*.5,pz+w.nz*.5),low);
    for(let f=0;f<pisos;f++){
     const y=base+f*fh;if(y+2.4>top)break;
     /* fuera de la plaza quedan paños ciegos, como en las casas encaladas */
     if(!plaza&&!llena&&!(f===0&&k===(seed+w.len|0)%vanos)&&(seed+k*13+f*29+Math.round(w.len*7))%(f?7:4)===0)continue;
     /* en los paños estrechos, uno de cada tres queda ciego */if(adosada&&f===0&&w.len<2.5&&seed%3===2)continue;
     const puerta=f===0&&(llena?k%2===0:adosada&&w.len<2.5?seed%3===0:k===(seed+w.len|0)%vanos&&(plaza||w===principal||w.len>9)),an=Math.min(puerta?1.3:1.05,paso*.6),al=puerta?2.3:(plaza?1.7:1.35),yb=puerta?y:y+(f?.8:1);
     const balcon=!puerta&&f===1&&(plaza?k%2===0:r(k+5)<.25),cierro=!puerta&&!plaza&&f===1&&!balcon&&r(k+11)<.2;
     if(lejos){ /* versión ligera: huecos planos */
      const plano=(an2,y0,al2,s,c)=>{const q=(d,y1)=>[w.a[0]+w.ux*(x+d)+w.nx*s,y1,w.a[1]+w.uz*(x+d)+w.nz*s];quad(c,q(-an2/2,y0),q(an2/2,y0),q(an2/2,y0+al2),q(-an2/2,y0+al2))};
      plano(an+.3,yb-(puerta?0:.12),al+(puerta?.16:.28),.04,albero?'#d9a63f':'#ffffff');plano(an,yb,al,.07,puerta?'#4a2a1a':'#33261f');if(!puerta){caja(w,x,yb+al+.14,an+.42,.09,.16,.08,'#ffffff');plano(.05,yb,al,.09,'#4a3022');plano(an,yb+al*.64,.05,.09,'#4a3022');if(f===0){for(const d of[-.25,0,.25])plano(.04,yb,al,.14,'#1d1d1d');plano(an,yb+al*.5,.04,.14,'#1d1d1d')}}
      if(cierro){caja(w,x,yb-.18,an+.55,.16,.5,.25,'#ffffff');caja(w,x,yb,an+.4,al+.1,.42,.24,'#ffffff');for(const d of[-.3,.02,.34])caja(w,x+d*an,yb+.12,an*.26,al-.18,.04,.46,'#3b4a52');caja(w,x,yb+al+.1,an+.62,.14,.58,.29,'#e9e6de')}
      if(balcon){plano(an+.7,yb,.95,.3,'#2a2a2a');caja(w,x,yb-.14,an+.7,.12,.34,.17,'#cfc6b4')}
      continue}
     const marco=plaza?'#e8e2d2':albero?'#d9a63f':'#ffffff';
     for(const s of[-1,1])caja(w,x+s*(an/2+.085),yb-(puerta?0:.1),.17,al+(puerta?.16:.26),.16,.06,marco);
     caja(w,x,yb+al,an+.34,.17,.17,.065,marco);if(!puerta)caja(w,x,yb-.11,an+.34,.11,.2,.08,marco);
     if(!puerta){caja(w,x,yb+al+.16,an+.46,.1,.18,.09,'#ffffff');caja(w,x,yb-.14,an+.4,.08,.2,.1,'#eeece6')}
     caja(w,x,yb,an,al,.05,.01,puerta?'#4a2a1a':'#22333f');
     if(puerta){for(const s of[-1,0,1])caja(w,x+s*(an/2-.03),yb,.05,al,.03,.045,'#33190c')}
     else{const mad=plaza?'#5b2a20':'#4a3022';for(const s of[-1,0,1])caja(w,x+s*(an/2-.03),yb,.06,al,.03,.045,mad);for(const t of[0,.36,.68,.96])caja(w,x,yb+al*t,an,.05,.03,.042,mad);caja(w,x-an*.22,yb+al*.42,an*.16,al*.5,.008,.038,'#7d97a6')}
     if(puerta){for(let fila=1;fila<6;fila++)for(const d of[-.3,-.1,.1,.3])caja(w,x+d*an,yb+fila*al/6,.05,.05,.03,.09,'#1c130d')}
     if(puerta&&(plaza||r(k+9)<.3)){const p='#c2a274';for(const s of[-1,1])caja(w,x+s*(an/2+.17),y,.2,al+.15,.14,.07,p);caja(w,x,y+al+.12,an+.64,.24,.2,.1,p)}
     if(puerta&&r(k+2)<.55){const fx=x+an/2+.55;caja(w,fx,y+2.55,.05,.05,.4,.2,'#1c1c1c');caja(w,fx,y+2.22,.22,.32,.22,.4,'#e8c877');caja(w,fx,y+2.54,.32,.07,.32,.4,'#1c1c1c')}
     if(!puerta&&!plaza&&r(k+f+7)<.4){const flor=['#c8262b','#d9467a','#c8262b','#e8e2da'][(seed+k+f)%4],yy=balcon?y:yb-.1,sale=balcon?.48:.2;
      for(const s of[-.3,.3]){caja(w,x+s*an,yy,.2,.2,.2,sale,'#a65532');caja(w,x+s*an,yy+.2,.3,.13,.26,sale,'#33492a');caja(w,x+s*an,yy+.33,.18,.1,.18,sale,flor)}}
     if(cierro){caja(w,x,yb-.18,an+.55,.16,.55,.27,'#ffffff');caja(w,x,yb,an+.4,al+.1,.45,.25,'#ffffff');for(const d of[-.3,.02,.34]){caja(w,x+d*an,yb+.12,an*.26,al-.18,.04,.5,'#3b4a52');caja(w,x+d*an,yb+al*.55,an*.26,.04,.04,.53,'#ffffff')}caja(w,x,yb+al+.1,an+.65,.14,.62,.31,'#e9e6de')}
     if(!puerta&&!cierro&&f===0){for(let q=0;q<=4;q++)caja(w,x-an/2+q*an/4,yb-.05,.035,al+.1,.04,.22,'#222222');for(const t of[0,al])caja(w,x,yb+t,an+.08,.04,.22,.13,'#222222')}
     if(balcon){caja(w,x,yb-.16,an+.7,.13,.6,.3,'#cfc6b4');caja(w,x,yb+.95,an+.7,.05,.05,.58,'#1d1d1d');for(let q=0;q<=8;q++)caja(w,x-(an+.7)/2+q*(an+.7)/8,yb,.03,.95,.03,.58,'#1d1d1d')}
    }
   }
   if(visto&&albero){for(const x of[.12,w.len-.12])caja(w,x,low,.24,alero-low,.08,.03,'#d9a63f');caja(w,w.len/2,alero-.3,w.len,.26,.14,.05,'#d9a63f')}
   if(visto&&!lejos){const z=(seed>>>6)%8;if(z<4)caja(w,w.len/2,low,w.len,.85+gy-low,.06,.02,['#9a5a43','#b7a586','#8f8a82','#c9a35f'][z]);if(plaza)caja(w,w.len/2,top-.1,w.len,.22,.45,.1,'#e6dfcd')}
  }
  const at=(u,v,y)=>[u*g.ux-v*g.uz,y,u*g.uz+v*g.ux];
  if(inclinado){
   const teja=b.roof||['#9c6a48','#8d6b4f','#a5583c','#87705a'][seed%4],teja2='#'+[1,3,5].map(i=>Math.round(parseInt(teja.slice(i,i+2),16)*.82).toString(16).padStart(2,'0')).join('');
   const largo=W>=D,m=Math.min(W,D)/2,alto=m*.5,um=(u0+u1)/2,vm=(v0+v1)/2;
   const E=[at(u0-.2,v0-.2,top),at(u1+.2,v0-.2,top),at(u1+.2,v1+.2,top),at(u0-.2,v1+.2,top)];
   const R1=largo?at(u0+m,vm,top+alto):at(um,v0+m,top+alto),R2=largo?at(u1-m,vm,top+alto):at(um,v1-m,top+alto);
   if(largo){quad(teja,E[0],E[1],R2,R1);quad(teja,E[2],E[3],R1,R2);tri(teja2,E[1],E[2],R2);tri(teja2,E[3],E[0],R1)}
   else{quad(teja,E[1],E[2],R2,R1);quad(teja,E[3],E[0],R1,R2);tri(teja2,E[0],E[1],R1);tri(teja2,E[2],E[3],R2)}
  }else{
   const suelo=b.roof||['#b0493a','#b86a50','#a8483c','#c4bcae','#b9775a'][(seed>>>4)%5];
   /* triangulación por recorte de orejas */
   const Q=P.slice();if(area<0)Q.reverse();
   const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   let guard=600;while(Q.length>2&&guard--){let cortado=false;for(let i=0;i<Q.length;i++){const a=Q[(i+Q.length-1)%Q.length],p=Q[i],d=Q[(i+1)%Q.length];
     if(cr(a,p,d)<=0)continue;if(Q.some(q=>q!==a&&q!==p&&q!==d&&cr(a,p,q)>=0&&cr(p,d,q)>=0&&cr(d,a,q)>=0))continue;
     tri(suelo,[a[0],top,a[1]],[d[0],top,d[1]],[p[0],top,p[1]]);Q.splice(i,1);cortado=true;break}
    if(!cortado)Q.splice(0,1)}
   /* castillete de escalera y chimeneas */
   const w={a:[cx,cz],ux:g.ux,uz:g.uz,nx:g.nx,nz:g.nz};
   if(!nave&&Math.abs(area/2)>45&&dentro(cx,cz,P)){if(r(2)<.65){caja(w,0,top,2.4,2.1,2.2,0,blanco);caja(w,0,top+2.1,2.7,.14,2.5,0,suelo);caja(w,0,top,.8,1.6,.05,1.12,'#3f5f78')}
    if(!lejos&&r(8)<.5){const aw={a:[cx-g.ux*2,cz-g.uz*2],ux:g.ux,uz:g.uz,nx:g.nx,nz:g.nz};if(dentro(aw.a[0],aw.a[1],P)){caja(aw,0,top,.05,2.3,.05,0,'#55585c');for(let q=0;q<4;q++)caja(aw,0,top+1.5+q*.24,.8-q*.12,.03,.03,0,'#55585c')}}
    const ch=dentro(cx+g.ux*2.6,cz+g.uz*2.6,P);if(ch){caja(w,2.6,top,.55,1.5,.55,0,blanco);caja(w,2.6,top+1.5,.75,.15,.75,0,'#a5583c')}}
  }
  /* para tocar una fachada y acercarse a ella */
  for(const k of tocadas){const v=out[k].length/3;if(v!==(visto_[k]||0)){(rangos[k]||(rangos[k]=[])).push([v,b]);visto_[k]=v}}
  hechos.add(b.id);
 }
 /* naranjos en los bordes de la plaza */
 sector='plaza';
 for(const [a,d] of [[[281,564],[299,534]],[[333,554],[311,579]]])for(let k=0;k<=5;k++){
  const x=a[0]+(d[0]-a[0])*k/5,z=a[1]+(d[1]-a[1])*k/5,y=heightAt(x,z),w={a:[x,z],ux:1,uz:0,nx:0,nz:1};
  caja(w,0,y,.3,1.8,.3,0,'#6b4c33');
  const anillo=(rad,h)=>Array.from({length:8},(_,i)=>[x+Math.cos(i*Math.PI/4)*rad,y+h,z+Math.sin(i*Math.PI/4)*rad]);
  const N=[anillo(.7,1.5),anillo(1.45,2.5),anillo(.8,3.5)];
  for(let j=0;j<2;j++)for(let i=0;i<8;i++)quad(j?'#34492c':'#2a3d24',N[j][i],N[j][(i+1)%8],N[j+1][(i+1)%8],N[j+1][i]);
  for(let i=0;i<8;i++){tri('#3d5232',N[2][i],N[2][(i+1)%8],[x,y+3.9,z]);if(i%2)caja({a:[N[1][i][0],N[1][i][2]],ux:1,uz:0,nx:0,nz:1},0,y+2.4,.22,.22,.22,0,'#e8871e')}
 }
 return {capas:out,hechos,rangos};
}
