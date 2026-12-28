/* Cuerpo del creador de personajes: dos bases adultas de Microsoft Rocketbox (MIT) que se deforman de verdad.
   Cada deslizador mueve vértices y huesos; nada de estirar la textura. Todo se calcula en el móvil al soltar o arrastrar. */
import {abrir} from '../humano.js';
import {reparte} from '../dedos.js';
const memo={};
export const H={PELVIS:1,ESP:2,ESP1:3,ESP2:4,CUE:5,CAB:6,I:{CLA:7,BRA:8,ANT:9,MAN:10,MUS:11,PAN:12,PIE:13,DED:14},D:{CLA:15,BRA:16,ANT:17,MAN:18,MUS:19,PAN:20,PIE:21,DED:22}};
const suave=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
export {suave};
/* carga y prepara una base (m o f): posiciones, costuras, zonas y puntos de la cara */
export const base=s=>memo[s]||(memo[s]=abrir('base_'+s+'.bin').then(j=>{const n=j.pos.length/3,P=new Float32Array(n*3),N=new Float32Array(n*3),uv=new Float32Array(n*2);for(let i=0;i<n*3;i++){P[i]=j.pos[i]/32767*2.5;N[i]=j.nor[i]/127}for(let i=0;i<n;i++){uv[i*2]=j.uv[i*2]/65535;uv[i*2+1]=1-j.uv[i*2+1]/65535}
 const W=new Float32Array(n*4);for(let i=0;i<n*4;i++)W[i]=j.sw[i]/255;const pesa=(i,...h)=>{let t=0;for(let k=0;k<4;k++)if(h.includes(j.si[i*4+k]))t+=W[i*4+k];return t};
 const J=j.reposo.map(r=>r.slice(0,3)),B={s,j,n,P,N,uv,W,si:j.si,ix:j.ix,parte:j.parte,tipo:j.tipo,J,pesa};
 /* vértices repetidos en las costuras: comparten normal */
 const m=new Map();B.sol=new Uint16Array(n);for(let i=0;i<n;i++){const k=Math.round(P[i*3]*4e3)+','+Math.round(P[i*3+1]*4e3)+','+Math.round(P[i*3+2]*4e3)+','+(j.tipo[i]===3?0:j.tipo[i]);if(!m.has(k))m.set(k,i);B.sol[i]=m.get(k)}
 B.wCab=new Float32Array(n);B.wTor=new Float32Array(n);B.wBra=new Float32Array(n);B.wPie=new Float32Array(n);for(let i=0;i<n;i++){B.wCab[i]=pesa(i,5,6);B.wTor[i]=pesa(i,0,1,2,3,4)+.6*pesa(i,7,15);B.wBra[i]=pesa(i,8,9,10,16,17,18);B.wPie[i]=pesa(i,11,12,13,14,19,20,21,22)}
 /* a lo largo del brazo: 0 hombro, 1 codo, 2 muñeca; de la pierna: 0 ingle, 1 rodilla, 2 tobillo */
 B.tBra=new Float32Array(n).fill(-1);B.tPie=new Float32Array(n).fill(-1);const lo=(i,a,b)=>{const A=J[a],E=J[b],d=[0,1,2].map(k=>E[k]-A[k]);return((P[i*3]-A[0])*d[0]+(P[i*3+1]-A[1])*d[1]+(P[i*3+2]-A[2])*d[2])/(d[0]*d[0]+d[1]*d[1]+d[2]*d[2])};
 for(let i=0;i<n;i++){const L=P[i*3]>0?H.I:H.D;if(B.wBra[i]>.04){const a=lo(i,L.BRA,L.ANT),b=lo(i,L.ANT,L.MAN);B.tBra[i]=a<1?Math.max(-.2,a):1+Math.max(0,b)}if(B.wPie[i]>.04)B.tPie[i]=Math.max(-.2,P[i*3+1]>J[L.PAN][1]?(J[L.MUS][1]-P[i*3+1])/(J[L.MUS][1]-J[L.PAN][1]):1+(J[L.PAN][1]-P[i*3+1])/(J[L.PAN][1]-J[L.PIE][1]))}
 /* punto de la malla que corresponde a una coordenada del dibujo de la piel */
 B.donde=(u,v,parte)=>{let mejor=null,md=1e9;const I=j.ix;for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2];if(j.parte[a]!==parte||j.tipo[a])continue;const x0=uv[a*2],y0=uv[a*2+1],x1=uv[b*2]-x0,y1=uv[b*2+1]-y0,x2=uv[c*2]-x0,y2=uv[c*2+1]-y0,D=x1*y2-x2*y1;if(Math.abs(D)<1e-12)continue;const p=((u-x0)*y2-x2*(v-y0))/D,q=(x1*(v-y0)-(u-x0)*y1)/D,f=Math.max(0,-p)+Math.max(0,-q)+Math.max(0,p+q-1);if(f<md){md=f;mejor=[a,b,c,1-p-q,p,q];if(!f)break}}return mejor};
 B.en=(q,A=P)=>[0,1,2].map(k=>A[q[0]*3+k]*q[3]+A[q[1]*3+k]*q[4]+A[q[2]*3+k]*q[5]);
 const c=(u,v)=>B.en(B.donde(u,v,1)),oj=[0,0,0];let no=0;for(let i=0;i<n;i++)if(j.tipo[i]===1&&P[i*3]>0){for(let k=0;k<3;k++)oj[k]+=P[i*3+k];no++}for(let k=0;k<3;k++)oj[k]/=no;
 B.C={ojo:oj,punta:c(.5,.34),puente:c(.5,.29),menton:c(.5,.468),boca:c(.5,.404),comis:c(.553,.405),pomulo:c(.625,.318),mejilla:c(.632,.385),mandi:c(.665,.452),frente:c(.5,.19),sien:c(.645,.22),oreja:c(.753,.36),papada:c(.5,.54),ceja:c(.57,.25),coron:c(.5,.02)};
 for(const k in B.C)B.C[k][0]=Math.abs(B.C[k][0]);
 B.oreja=new Float32Array(n);for(let i=0;i<n;i++)if(j.parte[i]&&!j.tipo[i]){const u=Math.abs(uv[i*2]-.5),v=uv[i*2+1],d=((u-.253)/.036)**2+((v-.362)/.07)**2;B.oreja[i]=d<1?Math.min(1,(1-d)*2.2):0}
 {const r=reparte(j,P,j.si,j.sw);B.siD=r.si;B.swD=r.sw;B.talMano=j.talMano}
 B.morf=[];{let o=0;for(const[nom,c]of j.morf){B.morf.push({nom,i:j.mi.subarray(o,o+c),d:j.md.subarray(o*3,(o+c)*3)});o+=c}}B.gesto=Object.fromEntries(B.morf.map((m,i)=>[m.nom.slice(3),i]));
 return B}));

/* ---- deformar ---- c: cuerpo, k: cara (valores entre -1 y 1), edad en años */
export function deforma(B,c,k,edad=30){const{P,N,n,C,J,W,si,tipo}=B,X=new Float32Array(n*3),v=(o,q)=>o[q]||0,g=v(c,'peso'),gp=Math.max(0,g),gn=Math.max(0,-g),mu=v(c,'musculo'),mp=Math.max(0,mu),mB=mu+v(c,'muBrazos'),mP=mu+v(c,'muPiernas'),mT=Math.max(0,mu+v(c,'muPecho')),mE=Math.max(0,mu+v(c,'muEspalda')),viejo=suave(48,85,edad);
 const G=(a,s)=>Math.exp(-a*a/(s*s));
 /* --- cara, sobre la base en reposo --- */
 const q=n=>v(k,n),[ex,ey,ez]=C.ojo,[,ny,nz]=C.punta,[,by,bz]=C.boca,[,my,mz]=C.menton,cx=C.comis[0],zc=J[H.CAB][2]+.01,yj=J[H.CAB][1];
 const meji=q('mejillas')+gp*.85-gn*.55-viejo*.35,papa=q('papada')+gp*1.1+viejo*.35;
 const campo=(x,y,z,i,o)=>{const ax=Math.abs(x),sg=x<0?-1:1;let dx=0,dy=0,dz=0;const E=(a,b,e,sx,sy,sz)=>Math.exp(-(((ax-a)/sx)**2+((y-b)/sy)**2+((z-e)/sz)**2));
  dx+=ax*(.13*q('caraAncho')+.05*gp-.03*gn);if(y<ey)dy+=(y-ey)*.13*q('caraLargo');else dy+=(y-ey)*.16*q('craneoAlto');if(z<zc)dz+=(z-zc)*.18*q('craneoFondo');
  dz+=.013*q('frente')*E(0,C.frente[1],C.frente[2],.06,.03,.05);dx+=.007*q('sienes')*E(C.sien[0],C.sien[1],C.sien[2],.03,.035,.05);
  {const a=q('mandibula');if(a||gp||viejo)dx+=(.0115*a+.006*gp+.004*viejo)*E(C.mandi[0]*.94,C.mandi[1]+.004,C.mandi[2]+.012,.045,.034,.065)}
  {const w=E(0,my,mz,.034,.026,.04);dy-=.015*q('mentonLargo')*w;dz+=.013*q('mentonSale')*w;dx+=.011*q('mentonAncho')*E(.022,my,mz,.02,.022,.03)}
  {const w=E(C.pomulo[0],C.pomulo[1],C.pomulo[2],.024,.02,.032),a=q('pomulos');dx+=.007*a*w;dz+=.007*a*w}
  if(meji){const w=E(C.mejilla[0],C.mejilla[1],C.mejilla[2],.028,.032,.045);dx+=.012*meji*w;dz+=.006*meji*w}
  if(papa){const w=E(0,C.papada[1],C.papada[2],.05,.028,.045);dy-=.013*papa*w;dz+=.01*papa*w}
  if(viejo){const w=E(C.mandi[0]*.72,my+.006,(C.mandi[2]+mz)/2,.022,.018,.04);dy-=.007*viejo*w;dx+=.003*viejo*w}
  dz+=.007*q('cejasSalen')*E(ex,C.ceja[1],C.ceja[2],.03,.011,.03);
  /* ojos */{const rx=ax-ex,ry=y-ey,w=Math.exp(-((rx/.023)**2+(ry/.017)**2+((z-ez)/.034)**2)),w2=Math.exp(-((rx/.03)**2+(ry/.024)**2+((z-ez)/.045)**2)),t=q('ojosTam');dx+=rx*.38*t*w;dy+=ry*.42*t*w;dx+=.0075*q('ojosSep')*w2;dy+=.007*q('ojosAlto')*w2;dy+=rx*.34*q('ojosIncl')*w;dz-=.007*q('ojosHundidos')*w2;const e=E(ex+.018,ey,ez,.011,.011,.03);dx+=.006*q('ojosRasgados')*e;dy+=.003*q('ojosRasgados')*e;dy-=.003*viejo*e}
  /* nariz */{const a=E(.015,ny-.005,nz-.014,.011,.014,.02);dx+=(.008*q('narizAncho')+.0015*viejo)*a;const l=E(0,ny-.005,nz,.021,.02,.032);dy-=(.011*q('narizLarga')+.003*viejo)*l;dz+=(.012*q('narizSale'))*E(0,ny,nz,.017,.019,.03);dy+=.009*q('narizPunta')*E(0,ny-.002,nz,.015,.013,.022);
   const yb=(ny+ey)/2+.006;dz+=.008*q('narizPuente')*E(0,yb,C.puente[2],.011,.019,.024);dx+=.0045*q('narizPuenteAncho')*E(.008,yb,C.puente[2],.01,.024,.024);const p=E(.007,ny,nz-.003,.01,.011,.014);dx+=.0045*q('narizGorda')*p;dz+=.002*q('narizGorda')*p;const f=E(.0105,ny-.012,nz-.012,.007,.007,.011);dx+=.0035*q('orificios')*f;dy+=.0015*q('orificios')*f}
  /* boca */{dx+=.011*q('bocaAncho')*E(cx,by,C.comis[2],.015,.015,.026);const a=E(0,by,bz,.042,.017,.045);dy+=.008*q('bocaAlto')*a;dz+=.007*q('bocaSale')*a;const co=E(cx,by,C.comis[2],.011,.011,.022);dy+=(.006*q('comisuras')-.003*viejo)*co;
   if(o!==2){const s=E(0,by+.0065,bz,.021,.0055,.02),f=E(0,by-.0075,bz,.02,.0065,.02),ls=q('labioSup')-viejo*.5,li=q('labioInf')-viejo*.5;dz+=.0055*ls*s;dy+=.0036*ls*s;dz+=.0055*li*f;dy-=.0036*li*f;const ar=E(.007,by+.009,bz,.006,.005,.02);dy+=.0022*q('arcoCupido')*ar}}
  /* orejas */if(i>=0&&B.oreja[i]){const w=B.oreja[i],O=C.oreja,t=q('orejasTam')+viejo*.35;dx+=(ax-O[0])*.5*t*w;dy+=(y-O[1])*.42*t*w;dz+=(z-O[2])*.42*t*w;dx+=q('orejasSep')*.55*Math.max(0,O[2]+.012-z)*w;const al=Math.max(0,y-O[1]-.008);dy+=q('orejasPunta')*al*1.1*w;dz-=q('orejasPunta')*al*.55*w}
  return[sg*Math.max(dx,-ax*.72),dy,dz]};
 const cOjo=[campo(-ex,ey,ez,-1,1),campo(ex,ey,ez,-1,1)],tOjo=1+.2*q('ojosTam');
 for(let i=0;i<n;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2];const w=B.wCab[i];if(w>.02||B.parte[i]){if(tipo[i]===1){const d=cOjo[x>0?1:0],s=x>0?1:-1;x=s*ex+(x-s*ex)*tOjo+d[0];y=ey+(y-ey)*tOjo+d[1];z=ez+(z-ez)*tOjo+d[2]}else{const d=campo(x,y,z,i,tipo[i]),a=Math.min(1,suave(yj-.075,yj-.01,y)*1);x+=d[0]*a;y+=d[1]*a;z+=d[2]*a}}X[i*3]=x;X[i*3+1]=y;X[i*3+2]=z}
 /* ojos más abiertos o más cerrados: con los propios gestos del modelo */
 {const a=q('ojosAbiertos')-viejo*.35,lista=a>0?[['21_EyeWideLeft',a*1.3],['22_EyeWideRight',a*1.3]]:a<0?[['09_EyeBlinkLeft',-a*.42],['10_EyeBlinkRight',-a*.42]]:[];for(const[k2,f]of lista)suma(B,X,B.gesto[k2],f)}
 /* --- cuerpo: cada hueso ensancha y alarga lo suyo --- */
 const eje=(a,b)=>{const d=[0,1,2].map(q=>J[b][q]-J[a][q]),l=Math.hypot(...d);return d.map(x=>x/l)},I3=(x,y,z)=>[x,0,0,0,y,0,0,0,z],tubo=(d,an,la)=>{const m=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)m.push((r===c?an:0)+(la-an)*d[r]*d[c]);return m};
 const tr=1+.13*v(c,'tronco'),S=[],lb=1+.13*v(c,'brazosLargo'),lp=1+.14*v(c,'piernasLargo'),ci=v(c,'cintura'),es=v(c,'espalda'),ho=v(c,'hombros'),br=v(c,'brazos'),pi=v(c,'piernas');
 S[0]=I3(1,1,1);S[1]=I3(1+.2*gp-.09*gn+.13*v(c,'caderas'),tr,1+.22*gp-.1*gn+.05*v(c,'caderas'));S[2]=I3(1+.27*gp-.1*gn+.17*ci,tr,1+.3*gp-.12*gn+.13*ci);S[3]=I3(1+.23*gp-.09*gn+.1*ci+.05*es+.13*v(c,'costillas'),tr,1+.24*gp-.09*gn+.05*ci+.05*es+.07*v(c,'costillas'));S[4]=I3(1+.13*gp-.07*gn+.08*mu+.1*es,tr,1+.15*gp-.07*gn+.09*mu+.09*es);
 S[5]=tubo(eje(5,6),1+.17*gp-.08*gn+.17*mu+.22*v(c,'cuello'),1+.3*v(c,'cuelloLargo'));{const t=1+.15*v(c,'cabeza');S[6]=I3(t,t,t)}
 for(const L of[H.I,H.D]){S[L.CLA]=tubo(eje(L.CLA,L.BRA),1+.1*gp-.05*gn+.12*mp,1+.24*ho+.05*mu);S[L.BRA]=tubo(eje(L.BRA,L.ANT),1+.27*gp-.17*gn+.2*mB+.22*br+.2*v(c,'brazoAlto'),lb);S[L.ANT]=tubo(eje(L.ANT,L.MAN),1+.17*gp-.12*gn+.12*mB+.17*br+.2*v(c,'antebrazo'),lb);{const t=1+.2*v(c,'manos')+.04*gp;S[L.MAN]=I3(t,t,t)}
  S[L.MUS]=tubo(eje(L.MUS,L.PAN),1+.25*gp-.16*gn+.12*mP+.22*pi+.2*v(c,'muslos'),lp);S[L.PAN]=tubo(eje(L.PAN,L.PIE),1+.17*gp-.12*gn+.12*mP+.17*pi+.2*v(c,'gemelos'),lp);{const t=1+.18*v(c,'pies');S[L.PIE]=S[L.DED]=I3(t,t,t)}}
 const mul=(m,x,y,z)=>[m[0]*x+m[1]*y+m[2]*z,m[3]*x+m[4]*y+m[5]*z,m[6]*x+m[7]*y+m[8]*z],Q=[];J.forEach((p,i)=>{const a=B.j.padres[i];if(a<0){Q[i]=p.slice();return}const d=mul(S[a],p[0]-J[a][0],p[1]-J[a][1],p[2]-J[a][2]);Q[i]=[Q[a][0]+d[0],Q[a][1]+d[1],Q[a][2]+d[2]]});
 const yP=J[1][1],yC=J[5][1],alto=yC-yP,f=B.s==='f',yPe=f?1.302:1.318,xPe=f?.078:.085,pe=v(c,'pecho'),gl=v(c,'gluteos'),ca=v(c,'caderas'),ba=v(c,'barriga'),bv=v(c,'vientre'),cr=v(c,'cartucheras'),tz=v(c,'trapecio'),pA=v(c,'pechoAlto'),pS=v(c,'pechoSep'),gA=v(c,'gluteosAlto'),muñ=v(c,'munecas'),tob=v(c,'tobillos');
 for(let i=0;i<n;i++){const x=X[i*3],y=X[i*3+1],z=X[i*3+2];let a=0,b=0,d=0;for(let h=0;h<4;h++){const w=W[i*4+h];if(!w)continue;const o=si[i*4+h],m=S[o],r=mul(m,x-J[o][0],y-J[o][1],z-J[o][2]);a+=w*(Q[o][0]+r[0]);b+=w*(Q[o][1]+r[1]);d+=w*(Q[o][2]+r[2])}
  const t=B.wTor[i]+B.wPie[i]*(y>yP-.16?.8:0),x0=P[i*3],y0=P[i*3+1],nx=N[i*3],nyy=N[i*3+1],nzz=N[i*3+2],ax=Math.abs(x0),sg=x0<0?-1:1,h=(y0-yP)/alto;
  if(t>.02){const fr=suave(-.35,.45,nzz),de=suave(-.35,.45,-nzz);
   /* barriga */const bw=t*fr*G(h-.2,.2)*G(ax,.17);d+=bw*(.085*gp+.075*Math.max(0,ba)+.022*Math.min(0,ba)-.012*gn);b-=bw*(.012*gp+.012*Math.max(0,ba));d+=t*fr*.034*bv*G(h-.07,.085)*G(ax,.13);if(cr){const w=t*G(y0-yP+.085,.055)*suave(.06,.15,ax)*Math.abs(nx);a+=sg*w*.026*cr}if(tz)b+=(B.wTor[i])*.02*tz*G(ax-.075,.045)*G(y0-yC-.0,.05)*suave(-.2,.5,nyy);const fl=t*G(h-.13,.13)*Math.abs(nx);a+=sg*fl*(.02*gp+.012*ba);
   /* pecho */const pw=t*Math.exp(-(((ax-xPe)/.062)**2+((y0-yPe)/.062)**2))*fr;d+=pw*((pe>0?.052:f?.036:.012)*pe+.018*gp+(f?0:.014*mT)-.008*gn);a+=sg*pw*.01*pe;a+=sg*pw*.012*pS;b+=pw*.02*pA;b-=pw*(.012*Math.max(0,pe)+.01*gp+.02*viejo*(f?1:.3));if(!f)b+=0;d+=t*fr*.012*mT*Math.exp(-(((ax-.08)/.07)**2+((y0-yPe-.035)/.05)**2));
   /* glúteos y caderas */const gw=t*de*Math.exp(-(((ax-.078)/.075)**2+((y0-yP+.005)/.085)**2));d-=gw*(.047*gl+.02*gp);b+=gw*(.01*gl+.018*gA);const cw=t*G(y0-yP+.03,.1)*suave(.05,.14,ax)*Math.abs(nx);a+=sg*cw*(.026*ca+.012*gp);
   /* dorsales */a+=sg*t*.016*mE*G(h-.62,.16)*suave(.08,.15,ax)}
  if(B.wBra[i]>.1&&muñ){const w=B.wBra[i]*.0075*muñ*G(B.tBra[i]-1.93,.16);a+=nx*w;b+=nyy*w;d+=nzz*w}if(B.wPie[i]>.1&&tob){const w=B.wPie[i]*.009*tob*G(B.tPie[i]-1.88,.16);a+=nx*w;d+=nzz*w}
  if(B.wBra[i]>.1&&mB){const s=B.tBra[i],w=B.wBra[i]*mB*(.012*G(s-.08,.22)+.011*G(s-.55,.22)*(nzz>-.2?1:.8)+.006*G(s-1.25,.2));a+=nx*w;b+=nyy*w;d+=nzz*w}
  if(B.wPie[i]>.1&&mP){const s=B.tPie[i],w=B.wPie[i]*mP*(.01*G(s-.5,.3)*(nzz>0?1:.7)+.012*G(s-1.3,.18)*(nzz<0?1:.1));a+=nx*w;d+=nzz*w}
  X[i*3]=a;X[i*3+1]=b;X[i*3+2]=d}
 /* altura general, con los pies siempre en el suelo */
 const E=1+.14*v(c,'altura');let min=1e9;for(let i=1;i<n*3;i+=3)if(X[i]<min)min=X[i];for(let i=0;i<n;i++){X[i*3]*=E;X[i*3+1]=(X[i*3+1]-min)*E;X[i*3+2]*=E}const JJ=Q.map(p=>[p[0]*E,(p[1]-min)*E,p[2]*E]);
 return{pos:X,J:JJ,escala:E,viejo}}
/* suma un gesto de la cara a unas posiciones */
export function suma(B,X,cual,f,esc=1){if(cual===undefined||!f)return;const{i,d}=B.morf[cual],q=.03/32767*f*esc;for(let a=0;a<i.length;a++){const v=i[a]*3;X[v]+=d[a*3]*q;X[v+1]+=d[a*3+1]*q;X[v+2]+=d[a*3+2]*q}}
export function normales(ix,X,sol,N=new Float32Array(X.length)){N.fill(0);for(let t=0;t<ix.length;t+=3){const a=ix[t]*3,b=ix[t+1]*3,c=ix[t+2]*3,ux=X[b]-X[a],uy=X[b+1]-X[a+1],uz=X[b+2]-X[a+2],vx=X[c]-X[a],vy=X[c+1]-X[a+1],vz=X[c+2]-X[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const v of[ix[t],ix[t+1],ix[t+2]]){const s=(sol?sol[v]:v)*3;N[s]+=x;N[s+1]+=y;N[s+2]+=z}}
 for(let i=0;i<X.length/3;i++){const s=(sol?sol[i]:i)*3;if(s===i*3){const l=Math.hypot(N[s],N[s+1],N[s+2])||1;N[s]/=l;N[s+1]/=l;N[s+2]/=l}}if(sol)for(let i=0;i<X.length/3;i++){const s=sol[i]*3;if(s!==i*3){N[i*3]=N[s];N[i*3+1]=N[s+1];N[i*3+2]=N[s+2]}}return N}
/* gestos de la cara por su nombre */
export const EXPRESIONES={normal:{},sonrie:{'44_MouthSmileLeft':1.5,'45_MouthSmileRight':1.5,'28_MouthDimpleLeft':.5,'29_MouthDimpleRight':.5,'19_EyeSquintLeft':.6,'20_EyeSquintRight':.6},rie:{'44_MouthSmileLeft':1.7,'45_MouthSmileRight':1.7,'25_JawOpen':.75,'48_MouthUpperUpLeft':.6,'49_MouthUpperUpRight':.6,'19_EyeSquintLeft':1,'20_EyeSquintRight':1,'09_EyeBlinkLeft':.25,'10_EyeBlinkRight':.25},triste:{'30_MouthFrownLeft':1.3,'31_MouthFrownRight':2.2,'03_BrowInnerUp':1,'11_EyeLookDownLeft':.6,'12_EyeLookDownRight':.6,'09_EyeBlinkLeft':.2,'10_EyeBlinkRight':.2},llora:{'30_MouthFrownLeft':1.5,'31_MouthFrownRight':2.4,'03_BrowInnerUp':1.2,'09_EyeBlinkLeft':.75,'10_EyeBlinkRight':.75,'25_JawOpen':.3,'46_MouthStretchLeft':.8,'47_MouthStretchRight':.8},enfado:{'01_BrowDownLeft':1.4,'02_BrowDownRight':1.4,'50_NoseSneerLeft':.7,'51_NoseSneerRight':.7,'19_EyeSquintLeft':.7,'20_EyeSquintRight':.7,'30_MouthFrownLeft':.8,'31_MouthFrownRight':1.3},sorpresa:{'03_BrowInnerUp':1.1,'04_BrowOuterUpLeft':1.2,'05_BrowOuterUpRight':1.2,'21_EyeWideLeft':1.6,'22_EyeWideRight':1.6,'25_JawOpen':1,'32_MouthFunnel':.5},guino:{'09_EyeBlinkLeft':1,'44_MouthSmileLeft':1.5,'45_MouthSmileRight':.8,'05_BrowOuterUpRight':.8},beso:{'38_MouthPucker':1.6,'32_MouthFunnel':.35,'09_EyeBlinkLeft':.35,'10_EyeBlinkRight':.35},asco:{'50_NoseSneerLeft':1.2,'51_NoseSneerRight':1.2,'01_BrowDownLeft':.8,'02_BrowDownRight':.8,'48_MouthUpperUpLeft':.8,'31_MouthFrownRight':1.5,'30_MouthFrownLeft':.9},lengua:{'52_TongueOut':1,'25_JawOpen':.7,'44_MouthSmileLeft':1,'45_MouthSmileRight':1},sueno:{'09_EyeBlinkLeft':.62,'10_EyeBlinkRight':.62,'03_BrowInnerUp':.4},seguro:{'44_MouthSmileLeft':1.2,'45_MouthSmileRight':.3,'04_BrowOuterUpLeft':.8,'19_EyeSquintLeft':.5,'20_EyeSquintRight':.5}};
