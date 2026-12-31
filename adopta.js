/* La vida de Linda. Mientras nadie la adopta está en una de sus calles —Bulería, Marqués de Santillana o Extramuros de Algarrobo, junto al puente de San Miguel—
   y sale corriendo a saludar a quien se acerca. Es el único animal que se puede adoptar: entonces va contigo, sube al coche, entra en casa y te espera donde le digas. */
const CL='arcos-linda',S=Math.sin,C=Math.cos,al=l=>l[Math.random()*l.length|0];
const CALLES=[['Calle Bulería',-1072,180,62],['Calle Marqués de Santillana',1343,1245,46],['Calle Extramuros de Algarrobo',978,1224,40]];
export function adopta({gente,vias,yo,libre,ayuda,ani,enCoche,ocupado,escena,seVe,deLado=()=>{},quieto=()=>false}){const q=gente.linda;let g={mia:false,quieta:null,veces:0};try{g={...g,...JSON.parse(localStorage.getItem(CL)||'{}')}}catch(e){}
 const guarda=()=>{try{localStorage.setItem(CL,JSON.stringify(g))}catch(e){}};let t=0,enfria=0,rastro=[],px=0,pz=0,vp=0,banda=1,coche=false,dentro=false,zona=-1,R=null;
 const sitios=CALLES.map(([n,x,z,r])=>{let m=null;for(const v of vias)if(v.name===n)v.points.slice(1).forEach((b,s)=>{const a=v.points[s],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/L/L)),d=Math.hypot(a[0]+(b[0]-a[0])*k-x,a[1]+(b[1]-a[1])*k-z);if(!m||d<m.e)m={e:d,v,s,d:k*L,x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,r,n}});return m}).filter(Boolean);
 const cerca=()=>sitios.reduce((m,s,i)=>Math.hypot(s.x-yo.x,s.z-yo.z)<Math.hypot(sitios[m].x-yo.x,sitios[m].z-yo.z)?i:m,0);
 const suelta=()=>{q.juego=null;q.mimo=null;q.pausa=null;q.lejos_=q.vuelve=null;q.prisa=q.brio=q.golpe=0;q.vel=q.calma??=q.vel;q.yv=undefined;if(q.figura){q.figura.gesto=null;q.figura.ojea=null}};
 const enCalle=i=>{const s=sitios[i];zona=i;suelta();q.v=s.v;q.s=s.s;q.d=s.d;/* nunca encima de ti: si ya estás en su calle, unos metros más allá */{const L=[];s.v.points.slice(1).forEach((b,k)=>{const a=s.v.points[k],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=.5;d<l;d+=2){const x=a[0]+(b[0]-a[0])*d/l,z=a[1]+(b[1]-a[1])*d/l,e=Math.hypot(x-yo.x,z-yo.z);if(Math.hypot(x-s.x,z-s.z)<s.r&&e>8&&e<18)L.push([k,d])}});if(L.length)[q.s,q.d]=al(L)}q.dir=Math.random()<.5?1:-1;q.x=undefined;q.fuera=false};
 const pon=(x,z)=>{suelta();q.v=q.v||sitios[0].v;q.x=x;q.z=z;q.fuera=false;rastro=[]};
 /* un hueco junto a ti, mejor por detrás */const alLado=(r=1.1)=>{const a0=(R?R():0)+Math.PI;for(const e of[0,.7,-.7,1.4,-1.4,2.2,-2.2,3.1]){const x=yo.x+S(a0+e)*r,z=yo.z+C(a0+e)*r;if(!libre||libre(yo.x,yo.z,x,z))return[x,z]}return[yo.x,yo.z]};
 /* contigo: te sigue por donde has pasado, y cuando te paras se sienta, se echa, te da la pata o te enseña la barriga */
 const va=(q,J,dt,M)=>{const f=q.figura,d=M.d;if(!rastro.length||Math.hypot(rastro.at(-1)[0]-M.x,rastro.at(-1)[1]-M.z)>.7){rastro.push([M.x,M.z]);if(rastro.length>70)rastro.shift()}
  /* andando va a tu lado, un poco por delante; si no cabe, detrás */
  {const v=Math.hypot(M.x-px,M.z-pz)/Math.max(dt,.004);px=M.x;pz=M.z;vp+=((v<14?v:0)-vp)*Math.min(1,dt*6)}
  if(vp>.35&&d<7){const a=R?R():0;let ok=null;for(const s of[banda,-banda]){const x=M.x-C(a)*.72*s+S(a)*.55,z=M.z+S(a)*.72*s+C(a)*.55;if(!libre||libre(M.x,M.z,x,z)&&libre(q.x,q.z,x,z)){ok=[x,z];banda=s;break}}
   if(ok){J.va=true;J.quieta=0;J.rg=null;J.rt=2;if(f)f.gesto=null;const l=Math.hypot(ok[0]-q.x,ok[1]-q.z);M.corre(q,ok[0],ok[1],Math.min(6.5,vp*.92+l*2.2),dt);if(l<.5){q.yaw=a}return}}
  if(d>(J.va?1.25:2)){J.va=true;J.quieta=0;if(f)f.gesto=null;let i=rastro.length-1;if(libre)while(i>0&&!libre(q.x,q.z,rastro[i][0],rastro[i][1]))i--;const p=i===rastro.length-1?[M.x-M.dx/d*1.05,M.z-M.dz/d*1.05]:rastro[i],x0=q.x,z0=q.z;M.corre(q,p[0],p[1],Math.min(5.6,1+d*1.05),dt);J.pega=Math.hypot(q.x-x0,q.z-z0)<dt*.2?(J.pega||0)+dt:0;if((J.pega>2.5||d>32)&&!(seVe&&seVe(q.x,q.z)&&d<18)){const[x,z]=alLado(1.6);q.x=x;q.z=z;J.pega=0;rastro=[]}return}
  J.va=false;J.quieta=(J.quieta||0)+dt;J.rt=(J.rt??2.2)-dt;if(J.rt<0){J.rg=J.rg?null:al(J.quieta>18?['echada','echada','sienta','panza']:['sienta','pata','panza','salta','gira','mimo','sienta','echada']);J.r0=J.t;J.a0=undefined;J.rt=J.rg==='echada'?9+Math.random()*9:J.rg?2.2+Math.random()*2.4:1.6+Math.random()*2.4}
  if(J.rg)M.gesto(J.rg);else{M.mira();if(f)f.gesto=null}if(f)f.feliz=J.rg==='echada'?.35:1};
 /* «quédate aquí»: se sienta, se echa y te sigue con la mirada */const espera=(q,J,dt,M)=>{q.quieto=true;const f=q.figura,k=J.t%34;if(M.d<9)M.mira();if(f){f.gesto=k<9?'sienta':k<30?'echada':null;f.atento=M.d<9?1:0;f.feliz=M.d<4?.8:.2}};
 q.propio=()=>g.mia?{modo:'suya',fase:0,t:0,veces:1,dur:1e9,rastro:1,mueve:g.quieta?espera:va}:null;
 /* sin dueño: viene corriendo a saludar */const saluda=(q,J,dt,M)=>{const f=q.figura;if(f){f.gesto=null;f.feliz=1}if(J.t>9||M.d>26){q.juego=null;q.vuelve=[q.x,q.z];return}if(M.d>1.25)M.corre(q,M.x-M.dx/M.d*.9,M.z-M.dz/M.d*.9,4.4,dt);else{g.veces++;ayuda('🐶 ¡Linda ha venido a saludarte! Es muy cariñosa: acaríciala'+(g.veces<4?' · la puedes adoptar':''));gente.alegra(q,[['salta',1.7],['lame',3.2],['panza',3.2],['pata',2]]);if(quieto())deLado(q)}};
 const api={get mia(){return g.mia},get quieta(){return!!g.quieta},get donde(){return zona>=0?sitios[zona]:null},q,
  adoptar(){g.mia=true;g.quieta=null;g.desde=Date.now();guarda();rastro=[];ayuda('🏡 ¡Linda ya es de tu familia! Irá contigo a todas partes');if(ani)ani.habla(q,'juego');gente.alegra(q,[['salta',2.2],['lame',3.6],['gira',1.6],['panza',3.4]])},
  quedate(){g.quieta=[q.x,q.z];guarda();suelta();q.juego=q.propio();ayuda('🐶 Linda se queda aquí esperándote')},
  vente(){g.quieta=null;guarda();suelta();rastro=[];q.juego=q.propio();if(ani)ani.habla(q,'juego');ayuda('🐾 ¡Linda se viene contigo!')},
  /* llamarla con un silbido desde donde estés */llama(){if(!g.mia){ayuda('🐶 Linda todavía no es tuya: búscala en Bulería, en Marqués de Santillana o en Algarrobo, junto al puente');return}g.quieta=null;guarda();if(Math.hypot(q.x-yo.x,q.z-yo.z)>30||q.x===undefined){const[x,z]=alLado(4);pon(x,z)}suelta();rastro=[];q.juego=q.propio();ayuda('🐶 ¡Linda, ven! Ya viene corriendo')},
  asucalle(){g.mia=false;g.quieta=null;guarda();enfria=60;suelta();gente.despide(q);ayuda('🏘️ Linda vuelve a su calle. Puedes adoptarla otra vez cuando quieras')},
  rumbo(f){R=f},/* a dónde ir para encontrarla */sitio(){const lejos=q.x===undefined||q.fuera;if(!lejos)return{x:q.x,z:q.z};const s=g.quieta?{x:g.quieta[0],z:g.quieta[1]}:sitios[cerca()];return{x:s.x,z:s.z}},
  cuadro(dt){if(!q.figura){return}if(dentro)return;const sube=!!enCoche();
   if(g.mia){if(g.quieta){if(q.x===undefined||!q.v)pon(...g.quieta);if(!q.juego&&!q.mimo){q.calma??=q.vel;q.juego=q.propio()}return}
    if(sube){if(!coche&&q.v&&!q.fuera&&Math.hypot(q.x-yo.x,q.z-yo.z)<14)ayuda('🐶 Linda se sube contigo');coche=true;q.fuera=true;q.v=q.v||sitios[0].v;return}
    if(coche||q.x===undefined||!q.v){if(ocupado())return;coche=false;pon(...alLado(1.2))}
    if(!q.juego&&!q.mimo){q.calma??=q.vel;q.juego=q.propio()}return}
   coche=false;enfria-=dt;if((t-=dt)>0)return;t=.4;const c=cerca(),d=q.x===undefined?1e9:Math.hypot(q.x-yo.x,q.z-yo.z);if(zona<0||!q.v||c!==zona&&d>90&&Math.hypot(sitios[c].x-yo.x,sitios[c].z-yo.z)>30||d>150&&zona!==c)return enCalle(c);
   const s=sitios[zona];if(q.juego||q.mimo||q.x===undefined)return;/* no se aleja de su sitio */const ex=q.x-s.x,ez=q.z-s.z,l=Math.hypot(ex,ez);if(l>s.r){const a=q.v.points[q.s],b=q.v.points[q.s+1],o=((b[0]-a[0])*ex+(b[1]-a[1])*ez)*q.dir;if(o>0)q.dir=-q.dir}
   if(l>s.r+70&&d>40)return enCalle(zona);
   if(d<22&&enfria<0&&!sube&&!ocupado()&&(!libre||libre(q.x,q.z,yo.x,yo.z))){enfria=75;suelta();q.juego={modo:'suya',fase:0,t:0,veces:1,dur:12,mueve:saluda};if(ani)ani.habla(q,'saludo')}},
  /* dentro de casa: la misma figura, en la habitación */
  casa(dt,E,nav,p){const f=q.figura;if(!f)return;if(!E){if(dentro){dentro=false;f.claridad(1);escena.add(f.grupo);const c=g.quieta||alLado(1.1);pon(c[0],c[1])}return}
   if(!dentro){if(!g.mia||g.quieta||coche)return;dentro={via:[],t:0,n:0};const s=nav.cerca(p.x+.5,p.z+.3)||[p.x,p.z];dentro.x=s[0];dentro.z=s[1];dentro.yaw=0}
   const D=dentro;if(f.grupo.parent!==E){E.add(f.grupo);f.claridad(1.35);f.sombra.rotation.set(0,0,0)}D.t+=dt;const dx=p.x-D.x,dz=p.z-D.z,d=Math.hypot(dx,dz);let v=0,Y=Math.atan2(dx,dz);if((D.n-=dt)<0){D.n=.6;if(d>(D.va?1.0:1.9)){const a=Math.atan2(-dx,-dz),m=nav.cerca(p.x+S(a)*.75,p.z+C(a)*.75);D.via=m&&nav.camino(D.x,D.z,m[0],m[1])||[];D.va=D.via.length>0}}
   if(D.via.length){const[a,b]=D.via[0],l=Math.hypot(a-D.x,b-D.z);v=Math.min(2.4,.9+d*.5);if(l<.1)D.via.shift();else{const k=Math.min(l,v*dt)/l;Y=Math.atan2(a-D.x,b-D.z);D.x+=(a-D.x)*k;D.z+=(b-D.z)*k}D.q=0;f.gesto=null}else{D.va=false;D.q=(D.q||0)+dt;const k=D.q%26;f.gesto=k<2?null:k<7?'sienta':k<10?'panza':k<23?'echada':'pata'}
   D.yaw+=Math.atan2(S(Y-D.yaw),C(Y-D.yaw))*Math.min(1,dt*7);f.atento=v?0:1;f.feliz=f.gesto==='echada'?.3:.9;f.grupo.visible=true;f.grupo.position.set(D.x,0,D.z);f.grupo.rotation.set(0,D.yaw,0);f.grupo.scale.setScalar(1);f.animar(Math.min(.1,dt),v)}};
 return api}
