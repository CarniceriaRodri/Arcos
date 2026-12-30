/* Trepar por las rejas de las ventanas hasta el tejado, andar por arriba y volver a bajar.
   Las manos van de barra en barra y los pies buscan dónde apoyarse: cada mano y cada pie se queda quieto en su sitio mientras el cuerpo sube, y solo se mueve uno a la vez. */
const S=Math.sin,C=Math.cos,PI=Math.PI,PIEL=.22,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),suave=k=>{k=lim(k,0,1);return k*k*(3-2*k)},al=l=>l[Math.random()*l.length|0];
export function trepar(THREE,X){const V=(x,y,z)=>new THREE.Vector3(x,y,z),yo=()=>X.muñeco.yo,base=(x,z)=>X.suelo(x,z)+.42;
 const RT=new THREE.Raycaster();RT.far=40;/* altura real del tejado en un punto, o null si ahí no hay casa */
 const cima=(x,z)=>{const a=X.muñeco.techo(x,z);if(a===null)return null;RT.set(V(x,a+14,z),V(0,-1,0));const h=X.casaEn(RT);return h&&h.point.y>a-4?h.point.y+.02:a};
 /* agarres de abajo arriba en la vertical de esa ventana: barras de la reja, repisas, barandillas y, donde no hay nada, las juntas de la pared */
 function ruta(f){const{w,v,i}=f,R=[],mete=(y,q,t)=>R.push({y,q,t});for(const h of v.huecos){const g={...f,h},r=X.vent.reja({w,v,i,h});if(h.t===2||h.t>4)continue;
   if(r){for(let y=r.Y0;y<=r.Y1+.01;y+=(r.Y1-r.Y0)/6)mete(y,r.q,'barra');if(r.tejadillo)mete(r.Y1+.2,r.q+.14,'repisa')}
   else if(h.t===3){mete(h.y-.05,PIEL+.6,'repisa');for(const k of[.35,.7,1])mete(h.y-.04+k,PIEL+.56,'barra')}
   else if(h.t===4){mete(h.y-.12,PIEL+.42,'repisa');mete(h.y+h.al*.34,PIEL+.42,'repisa');mete(h.y+h.al+.16,PIEL+.46,'repisa')}
   else{mete(h.y,PIEL+.05,'repisa');mete(h.y+h.al*.55,.16,'canto');mete(h.y+h.al,.16,'canto')}}
  R.sort((a,b)=>a.y-b.y);const T=[];let u=w.low;const g0=base(f.x+f.nx*.5,f.z+f.nz*.5);u=g0+.35;for(const r of R){if(r.y<g0+.3)continue;while(r.y-u>.62){u+=Math.min(.52,(r.y-u)/2);T.push({y:u,q:PIEL,t:'junta'})}T.push(r);u=r.y}
  const fin=w.alero+(w.inclinado?.0:.06),qf=w.inclinado?.26:.3;while(fin-u>.62){u+=Math.min(.52,(fin-u)/2);T.push({y:u,q:PIEL,t:'junta'})}T.push({y:fin,q:qf,t:'borde'});return{T,g0,fin,qf}}
 /* pierna con el pie en un punto (de frente y altura respecto a los pies): muslo y pantorrilla por trigonometría */
 const L1=.435,L2=.43,pieEn=(P,i,y,z,ab=.12)=>{const dy=.92-(y+.09),dz=z,L=lim(Math.hypot(dy,dz),.24,L1+L2-.004),fi=Math.atan2(dz,dy),a=Math.acos(lim((L1*L1+L*L-L2*L2)/(2*L1*L),-1,1)),k=PI-Math.acos(lim((L1*L1+L2*L2-L*L)/(2*L1*L2),-1,1));P.piernas[i].rotation.x=-(fi+a);P.piernas[i].rotation.z=(i?1:-1)*ab;P.rodillas[i].rotation.x=k;if(P.pies)P.pies[i].rotation.x=lim(fi+a-k,-.5,.6)};
 let arriba=null;
 function sube(f){const{T,g0,fin,qf}=ruta(f),p=f.p,x0=f.v.x,yw=Math.atan2(-f.nx,-f.nz),pie=p(x0,PIEL+.62);
  if(X.dentro(...p(x0,.9)))return X.ayudaA('Aquí no hay sitio para trepar');
  X.ve(pie[0],pie[1],()=>{const y=yo();y.x=pie[0];y.z=pie[1];X.gira(yw);
   const mo={R:null,L:null},pi_={0:null,1:null},s={h:0,f:'sube',t:0,q:PIEL+.62,sube:1,can:0};const y0=base(...pie),meta=fin-1.42-y0;let ult=0;
   const fila=(yy,par,min)=>{/* el agarre más alto que alcanza, alternando manos o pies */let i=-1;for(let k=0;k<T.length;k++)if(T[k].y<=yy)i=k;if(i<0)return null;const j=i%2===par?i:i-1;return j>=0&&T[j].y>min?j:i};
   /* cada mano o pie guarda de dónde sale y a dónde va */const lleva=(o,k,r,lx,dt,T_)=>{let q=o[k];if(!q)q=o[k]={r,de:null,k:1};if(q.r!==r&&q.k>=1){q.de=q.r;q.r=r;q.k=0;return[q,1]}q.k=Math.min(1,q.k+dt/T_);return[q,0]};
   const punto=(q,arco)=>{const b=T[q.r],a=q.de===null?b:T[q.de],e=suave(q.k),l=q.k<1?S(PI*q.k)*arco:0;return[a.y+(b.y-a.y)*e,a.q+(b.q-a.q)*e+l]};
   /* el acto en marcha es una copia de éste: lo que cambia se dice en los dos */const pon=(k,v)=>{act[k]=v;const a=X.acto();if(a&&a.trepa_===s)a[k]=v};
   /* ¿se llega andando en línea recta, sin escalones? */const directo=e=>{const a=yo();let h=s.y;for(let k=.2;k<=1;k+=.2){const c=cima(a.x+(e[0]-a.x)*k,a.z+(e[1]-a.z)*k);if(c===null||Math.abs(c-h)>1)return false;h=c}return true};
   /* el borde más cercano que da a un sitio donde se puede poner el pie */const orilla=()=>{const a=yo();for(let R=.6;R<18;R+=.6)for(let i=0;i<24;i++){const g=i*PI/12,sx=S(g),cz=C(g),x=a.x+sx*R,z=a.z+cz*R;if(X.dentro(x,z))continue;let ok=true;for(const[u,v]of[[.45,0],[.45,.35],[.45,-.35],[.9,0]])if(X.dentro(x+sx*u+cz*v,z+cz*u-sx*v))ok=false;if(!ok)continue;/* justo dónde acaba el tejado */let k=0;while(k<.6&&!X.dentro(x-sx*k,z-cz*k))k+=.05;return{n:[sx,cz],den:[x-sx*(k+.35),z-cz*(k+.35)],fu:[x-sx*(k-.5),z-cz*(k-.5)]}}return null};
   /* se descuelga por la fachada, con las manos y los pies por turnos */const cuelga=(P_,P,F,dt)=>{const q=s.cu,g=base(...q.fu),yw=Math.atan2(-q.n[0],-q.n[1]);if(s.ct===undefined){s.ct=0;s.cd=[y.x,s.y,y.z];s.ch=s.y}s.ct+=dt;if(s.ct<.8){const k=suave(s.ct/.8);y.x=s.cd[0]+(q.fu[0]-s.cd[0])*k;y.z=s.cd[2]+(q.fu[1]-s.cd[2])*k;P_.position.set(y.x,s.cd[1]-1.3*k*k+S(PI*k)*.15,y.z)}else{if(s.ct-dt<.8)s.ch=s.cd[1]-1.3;s.ch-=1.75*dt;if(s.ch<=g){s.ch=g;P_.position.y=g;X.audio.paso(3,true,false);X.suelta();return}P_.position.set(q.fu[0],s.ch,q.fu[1])}
     P_.rotation.set(0,yw,0);P.cuerpo.rotation.x=.05;const w=(P_.position.y-g)*3.6,a=S(w),b=-a;X.manos(F,[-.2,1.62+.2*a,.36],[.2,1.62+.2*b,.36],'abierta');F.polo=[.75,-.75,-.15];pieEn(P,0,.24+.16*b,.3,.16);pieEn(P,1,.24+.16*a,.3,.16);F.cabeceo=.35;if((s.cp=(s.cp||0)-dt)<0){s.cp=.42;X.audio.paso(1,true,false)}};
   const act={trepa_:s,quieto:1,alto:1,cruza:1,deja:'⬇️ Bajar',arriba:false,
    baja(){if(s.f==='sube'){s.sube=-1}else if(s.f==='tejado'){/* vuelve al borde por donde subió */const e=p(x0,-.55),yy=yo();const lejos=Math.hypot(yy.x-e[0],yy.z-e[1]);if(lejos<.6)return descuelga();if(lejos<5&&Math.abs(s.y-s.y1)<.5&&directo(e)){s.va=e;s.luego='baja';return}const q=orilla();if(q){s.cu=q;s.va=q.den;s.luego='cuelga';s.vt=0}else{s.va=e;s.luego='baja'}}},
    mando(dt,m,yaw){if(s.f!=='tejado')return;s.m=m;s.um=m;s.ut=0;s.yaw=yaw+(m<0?PI:0);if(m){s.va=null;s.luego=null}},
    /* salto con carrerilla: cuanto más deprisa, más lejos; si al otro lado no hay tejado, se queda en éste */salta(){if(s.f!=='tejado'||s.brinco)return;const m=Math.abs(s.um||0),R=s.yaw,L=m>2?[5.4,4.6,3.8,3,2.2,1.4]:m?[3.4,2.8,2.2,1.5]:[1.1];let a=null;for(const k of L){const q=[y.x+S(R)*k,y.z+C(R)*k],h=cima(...q),g=h===null?null:cima(q[0]+S(R)*.3,q[1]+C(R)*.3);if(h!==null&&g!==null&&h-s.y<1.3&&s.y-h<3.2){a=[...q,h];break}}X.audio.salto&&X.audio.salto();s.brinco={de:[y.x,s.y,y.z],a:a||[y.x,y.z,s.y],t:0,al:m>2?1:.7};if(!m)s.brinco.a=[y.x,y.z,s.y]},
    toca(ray,casa){if(s.f!=='tejado')return false;if(casa&&casa.point.y>s.y-3&&casa.point.y<s.y+3&&Math.abs(casa.face.normal.y)>.4&&casa.distance<45){s.va=[casa.point.x,casa.point.z];s.luego=null;return true}return false},
    fin(){X.muñeco.alta=null;arriba=null;if(s.f==='tejado'||s.f==='pasa'){const q=p(x0,1.1);y.x=q[0];y.z=q[1]}},
    anima(P_,P,F,t,dt){s.t+=dt;
     if(s.f==='tejado'){techo(P_,P,F,dt);return}
     if(s.f==='cuelga'){cuelga(P_,P,F,dt);return}
     if(s.f==='pasa'){/* codos, rodilla y arriba */const k=s.sube>0?Math.min(1,s.t/1.7):1-Math.min(1,s.t/1.7),a=suave(k/.55),b=suave((k-.45)/.55),qx=s.q0+(-.5-s.q0)*b,hh=y0+meta+(fin-.05-y0-meta)*a+(s.y1-(fin-.05))*b,[x,z]=p(x0,qx);y.x=x;y.z=z;P_.position.set(x,hh,z);P_.rotation.set(0,yw,0);P.cuerpo.rotation.x=.62*S(PI*lim(k*1.15,0,1));const hy=fin-hh,hz=qx-qf;X.manos(F,[-.24,lim(hy,.35,1.95),Math.max(.05,hz)],[.24,lim(hy,.35,1.95),Math.max(.05,hz)],'abierta');if(k>.8){F.manos.R=F.manos.L=null}
       const r=S(PI*lim((k-.25)/.6,0,1));X.pierna(P,1,-1.9*r,1.7*r,.25*r);X.pierna(P,0,-.9*S(PI*lim((k-.5)/.5,0,1)),1.2*S(PI*lim((k-.45)/.55,0,1)),.05);F.cabeceo=-.15;
       if(s.t>=1.7){if(s.sube>0){s.f='tejado';s.t=0;s.y=s.y1;s.yaw=yw;pon('arriba',true);pon('deja','⬇️ Bajar a la calle');X.rela.dice(X.rela.mio,al(['🤩','😮‍💨','🙌']));X.ayudaA('🏠 ¡En el tejado! Anda, corre y salta de uno a otro. Hay tesoros por los tejados 🪙💎')}else{s.f='sube';s.h=meta;s.sube=-1;s.t=0}}return}
     /* trepando: el cuerpo sube a tirones, uno por cada agarre */
     const mov=Object.values(mo).concat(Object.values(pi_)).some(q=>q&&q.k<1),v=(mov?.34:.78)*(s.sube>0?1:1.25);s.h+=s.sube*v*dt;s.can+=dt;
     if(s.h<=0&&s.sube<0){X.audio.paso(2,true,false);X.suelta();return}
     if(s.h>=meta){s.h=meta;const e=p(x0,-.5),c=cima(...e);if(c===null){X.ayudaA('Por aquí no se puede pasar al tejado');s.sube=-1;return}s.f='pasa';s.t=0;s.q0=s.q;s.y1=c;return}
     const h=s.h,hy=y0+h;/* separación de la pared: la de lo que tenga delante del cuerpo */let qm=PIEL+.02;for(const r of T)if(r.y>hy+.5&&r.y<hy+2.0)qm=Math.max(qm,r.q);s.q+=((qm+.33)-s.q)*Math.min(1,dt*3.2);const[x,z]=p(x0,s.q);y.x=x;y.z=z;
     const bal=.035*S(h*5.2);P_.position.set(x+f.ux*bal,hy,z+f.uz*bal);P_.rotation.set(0,yw,0);P.cuerpo.rotation.x=.06;
     for(const[l,par,lx]of[['R',0,1],['L',1,-1]]){const r=fila(hy+1.93,par,hy+.95);if(r!==null){const[q,nueva]=lleva(mo,l,r,0,dt,.34);if(nueva){X.audio.nota(T[r].t==='barra'?520+Math.random()*120:150,T[r].t==='barra'?430:110,.07,T[r].t==='barra'?.05:.08,'triangle')}const[py,pq]=punto(q,.1);const m=[-lx*.19-bal*lx*0,lim(py-hy,.7,2.0),lim(s.q-pq,.08,.6)];(l==='R'?(F.manos.R=(mR.set(...m))):(F.manos.L=(mL.set(...m))));F.agarre[l]=q.k<1?'abierta':T[q.r].t==='barra'?'puno':'abierta'}}
     F.polo=[.75,-.75,-.15];
     for(const i of[0,1]){const r=fila(hy+.62,i,hy-.05);let py=.0,pz=s.q-PIEL-.1;if(r!==null&&T[r].y>hy-.12){const[q]=lleva(pi_,i,r,0,dt,.3);const[a,b]=punto(q,.12);py=lim(a-hy,-.02,.62);pz=lim(s.q-b-.04,.05,.62)}else if(h>.05){py=.16+.14*S(h*6+i*PI);pz=lim(s.q-PIEL-.12,.05,.6)}else pz=0;pieEn(P,i,py,pz,.16)}
     F.cabeceo=s.sube>0?-.42:.3;if(Math.abs(h-ult)>.55){ult=h;X.audio.paso(1,true,false)}
     if(s.can>7&&!s.uf){s.uf=1;X.rela.dice(X.rela.mio,'😤')}}};
   const descuelga=()=>{const e=p(x0,-.5);s.f='pasa';s.t=0;s.sube=-1;s.y1=s.y;s.q0=s.q;pon('arriba',false);pon('deja','⬇️ Bajar');y.x=e[0];y.z=e[1]};
   /* andar por los tejados: por la misma malla de las casas, con su pendiente; los escalones grandes no se pueden subir */
   const techo=(P_,P,F,dt)=>{let v=s.m?[0,1.7,2.7,4.4][Math.abs(s.m)]||1.7:0,r=s.yaw;if(s.va){const dx=s.va[0]-y.x,dz=s.va[1]-y.z,l=Math.hypot(dx,dz);/* si algo estorba, salva lo que quede de un brinco */if(s.luego==='cuelga'&&(s.vt+=dt)>1+l/1.2&&!s.brinco){const h=cima(...s.va);s.brinco={de:[y.x,s.y,y.z],a:[...s.va,h??s.y],t:0,al:.8}}if(l<.3){s.va=null;v=0;if(s.luego==='cuelga'){s.luego=null;s.f='cuelga';pon('arriba',false);pon('deja','⬇️ Bajando');return}if(s.luego==='baja'){s.luego=null;descuelga();return}}else{v=1.6;r=Math.atan2(dx,dz);X.gira(r)}}
     if(v){const n=y.x+S(r)*v*dt,m=y.z+C(r)*v*dt,c=cima(n+S(r)*.22,m+C(r)*.22),c2=c===null?null:cima(n,m);if(c===null||c2===null||c-s.y>1.05||s.y-c>1.6){/* a otro tejado, si está cerca */let sal=null;for(const k of[1.2,1.8,2.4,3]){const q=[y.x+S(r)*k,y.z+C(r)*k],a=cima(...q);if(a!==null&&Math.abs(a-s.y)<1.5){sal=[...q,a];break}}
       if(s.luego==='cuelga'){v=0;s.vt=(s.vt||0)+dt*12}else if(sal&&s.luego!=='baja'){s.brinco={de:[y.x,s.y,y.z],a:sal,t:0};s.va=null}else{if(s.luego==='baja'&&s.va){const e=s.va;s.va=null;s.luego=null;y.x=e[0];y.z=e[1];descuelga();return}s.va=null;v=0;if(!(s.av>performance.now())){s.av=performance.now()+6000;X.ayudaA('Hasta aquí llega el tejado. ⬇️ para bajar')}}}
      else{y.x=n;y.z=m;s.yo=c2;s.r=r}}
     if(s.brinco){const b=s.brinco;b.t+=dt/.62;const k=Math.min(1,b.t);y.x=b.de[0]+(b.a[0]-b.de[0])*k;y.z=b.de[2]+(b.a[1]-b.de[2])*k;s.y=b.de[1]+(b.a[2]-b.de[1])*k+S(PI*k)*(b.al||.55);const e=S(PI*k);X.pierna(P,0,-1.0*e,.5*e);X.pierna(P,1,.6*e,.9*e);X.manos(F,[-.45,1.35,.1],[.45,1.35,.1],'abierta');if(k>=1){s.y=s.yo=b.a[2];s.brinco=null;F.manos.R=F.manos.L=null;X.audio.paso(3,true,false)}}
     else{if((s.ut=(s.ut||0)+dt)>.15)s.um=0;const c=s.yo??cima(y.x,y.z)??s.y;s.y+=(c-s.y)*Math.min(1,dt*13);F.manos.R=v?null:null;if(v){/* brazos algo abiertos, por el equilibrio */X.manos(F,[-.4,1.12+.05*S(s.t*6),.05],[.4,1.12-.05*S(s.t*6),.05],'suelta')}else F.manos.R=F.manos.L=null}
     P_.position.set(y.x,s.y,y.z);if(v&&s.r!==undefined)P_.rotation.y+=Math.atan2(S(s.r-P_.rotation.y),C(s.r-P_.rotation.y))*Math.min(1,dt*9);P_.rotation.x=0;F.cabeceo=0;s.m=0};
   const mR=V(),mL=V();X.acto_(act);arriba=s;
   const cp=V(),ct=V();let ini=false;
   X.muñeco.alta=(cam,yaw,pitch,dt)=>{const p1=X.muñeco.actor().position,tj=s.f==='tejado',k=Math.min(1,dt*(ini?4.5:99));ini=true;let ex,ey,ez,tx=p1.x,ty=p1.y+1.15,tz=p1.z;
    if(!tj){/* desde la calle, de lado, para que se vean las manos en la reja */const d=3.9*Math.max(.42,X.libre(...pie,pie[0]+f.nx*3.9+f.ux*1.7,pie[1]+f.nz*3.9+f.uz*1.7)),l=d*.42;ex=p1.x+f.nx*d+f.ux*l;ez=p1.z+f.nz*d+f.uz*l;ey=p1.y+1.0-pitch*3;if(s.f==='pasa')ey+=1.6}
    else{const d=4.8;ex=p1.x-S(yaw)*d;ez=p1.z-C(yaw)*d;ey=p1.y+2.6-pitch*4;/* una azotea o un muro por medio: la cámara se arrima hasta tener vista libre */if((s.ck=(s.ck||0)-dt)<0){s.ck=.12;s.cl=1;for(const q of[.3,.5,.7,.9,1]){const c=cima(p1.x+(ex-p1.x)*q,p1.z+(ez-p1.z)*q);if(c!==null&&c>p1.y+1.15+(ey-p1.y-1.15)*q+.1){s.cl=Math.max(.42,q-.2);break}}}s.cs=(s.cs??1)+((s.cl??1)-(s.cs??1))*Math.min(1,dt*(s.cl<(s.cs??1)?12:3));ex=p1.x+(ex-p1.x)*s.cs;ez=p1.z+(ez-p1.z)*s.cs;ey=p1.y+1.5+(ey-p1.y-1.5)*Math.max(.55,s.cs);{const c=cima(ex,ez);if(c!==null)ey=Math.max(ey,c+.7)}tx+=S(yaw)*1.6;tz+=C(yaw)*1.6}
    cp.set(ex,Math.max(ey,base(ex,ez)+.4),ez);ct.set(tx,ty,tz);if(k>=1){cam.position.copy(cp);X.mirada=ct.clone()}else{cam.position.lerp(cp,k);X.mirada.lerp(ct,Math.min(1,dt*8))}cam.lookAt(X.mirada)}},.4)}
 return{sube,cima,get activo(){return !!arriba},/* a qué altura está, si anda por un tejado */get alto(){return arriba&&arriba.f==='tejado'?arriba.y:null}}}
