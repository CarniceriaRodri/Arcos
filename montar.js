/* Subirse a un coche, una moto o una bicicleta y conducirlo, con vista desde atrás o desde dentro. */
import {vehiculo,MEDIDAS,materiales} from './coche.js';
import {cabina} from './cabina.js';
const CLASES={coche:{max:[9,16],atras:-3,radio:.85,lejos:7.5,alto:3,ojo:[.235,1.33,-.3]},moto:{max:[9,16],atras:-2,radio:.45,lejos:5,alto:2.4,ojo:[0,1.62,.02]},bici:{max:[4.5,7],atras:-1.5,radio:.4,lejos:4.5,alto:2.3,ojo:[0,1.66,.05]}};
const NOMBRE={coche:'🚗 Subir al coche',moto:'🏍 Coger la moto',bici:'🚲 Coger la bici'};
export function montar(THREE,mergeGeometries,{escena,camara,heightAt,coches,calle,libreCoche,libreMoto,yo,tipo,alSubir,alBajar,activoPaseo,alGolpe,actor,alPuerta,dentro:enCasa,limitar,sentido,aviso,limites,solido,radio,hora,noche}){
 let atrasado=0;
 const sentidoEnTrazado=(x,z)=>!!(sentido&&sentido(x,z));
 /* puntos del coche (morro, cola y esquinas) que caen dentro de un edificio */
 const metidos=(x,z,a)=>{if(!enCasa)return 0;const s=Math.sin(a),c=Math.cos(a);return[[0,0],[2.1,0],[-2.1,0],[1.9,.8],[1.9,-.8],[-1.9,.8],[-1.9,-.8],[0,.85],[0,-.85]].filter(([l,w])=>enCasa(x+s*l+c*w,z+c*l-s*w)).length};
 const boton=document.createElement('button');boton.id='montar';const vista=document.createElement('button');vista.id='vista';vista.textContent='👁 Dentro';document.body.append(boton,vista);
 const aparcados=[];let m=null,dentro=false,vel=0,ultimo='';
 const mate=(c,brillo=20)=>new THREE.MeshPhongMaterial({color:c,shininess:brillo});
 let veh;
 const crear=x=>{const g=new THREE.Group(),fuera=new THREE.Group();g.add(fuera);g.rotation.order='YXZ';
  if(x.clase==='coche'){const k=vehiculo(THREE,mergeGeometries,x.tipo,x.color);k.position.y=-.04;fuera.add(k);const C=cabina(THREE,{color:x.color,radio,hora}),c=C.grupo;c.visible=false;g.add(c);return{g,fuera,cab:c,cabina:C,rod:k.userData,...x}}
  const piel=new THREE.MeshPhongMaterial({vertexColors:true,shininess:70,specular:0x4a4a4a}),rs=[];const arma=p=>{const c=new THREE.Group();for(const q of veh[x.clase](x.color,tipo(),p)){const o=new THREE.Mesh(q.g,piel);if(q.eje){o.position.copy(q.eje);rs.push({o,s:1})}c.add(o);if(q.gira)c.userData.radio=q.gira}return c},con=arma(true),sin=arma(false);sin.visible=false;fuera.add(con,sin);
  /* quien conduce es la misma persona con la que se pasea */if(veh.jinete){const vieja=con.children.slice(),nueva=arma(false);veh.jinete(THREE,tipo(),x.clase,x.color).then(f=>{con.remove(...vieja);con.add(nueva,f.grupo)}).catch(e=>console.warn('jinete',e))}return{g,fuera,con,sin,rod:{ruedas:rs,radio:con.userData.radio},...x}};
 const colocar=(v,x,z,yaw)=>{v.x=x;v.z=z;v.yaw=yaw;const sx=Math.sin(yaw),sz=Math.cos(yaw),a=heightAt(x+sx*1.3,z+sz*1.3),b=heightAt(x-sx*1.3,z-sz*1.3);const an=v.clase==='coche'?.8:0,l=an?heightAt(x+sz*an,z-sx*an):0,r=an?heightAt(x-sz*an,z+sx*an):0,c=heightAt(x,z);v.g.position.set(x,(an?(c+Math.max((a+b)/2,(l+r)/2))/2:c)+.42,z);v.g.rotation.set(-Math.atan2(a-b,2.6),yaw,an?Math.atan2(l-r,an*2):0)};
 /* lo más cercano a lo que se puede subir */
 const hallar=()=>{const{x,z}=yo;let mejor=null,d=3.6;
  for(const v of aparcados){const e=Math.hypot(v.x-x,v.z-z);if(e<d){d=e;mejor={clase:v.clase,usar:()=>{aparcados.splice(aparcados.indexOf(v),1);return v}}}}
  const c=calle&&calle.cercano(x,z,d);if(c){d=c.d;mejor={clase:'coche',usar:()=>{c.tomar();const v=crear({clase:'coche',tipo:c.tipo,color:c.color});escena.add(v.g);colocar(v,c.x,c.z,c.yaw);return v}}}
  const q=coches&&coches.cercano(x,z,d);if(q){veh=coches;mejor={clase:q.clase,usar:()=>{q.tomar();const v=crear({clase:q.clase,color:q.color});escena.add(v.g);colocar(v,q.x,q.z,q.yaw);return v}}}
  return mejor};
 const vistas=()=>{if(!m)return;const d=dentro;vista.textContent=d?'🎥 Fuera':'👁 Dentro';if(m.clase==='coche'){m.fuera.visible=!d;m.cab.visible=d}else{m.con.visible=!d;m.sin.visible=d}camara.fov=d?m.clase==='coche'?(camara.aspect<1?82:62):72:65;document.body.classList.toggle('cabina',d&&m.clase==='coche');camara.updateProjectionMatrix()};
 let anim=null;
 const suave=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
 /* posición en el mundo de un punto lateral (x) y longitudinal (z) del vehículo */
 const junto=(v,x,z)=>[v.x+Math.cos(v.yaw)*x+Math.sin(v.yaw)*z,v.z-Math.sin(v.yaw)*x+Math.cos(v.yaw)*z];
 const ladoLibre=v=>{const d=v.clase==='coche'?1.45:.75;for(const k of[1,-1]){const[x,z]=junto(v,d*k,0);if(!libreMoto||libreMoto(v.x,v.z,x,z))return k}return 1};
 /* puerta que se abre: hoja y ventanilla, con la bisagra delante */
 const puerta=(v,k)=>{const d=MEDIDAS[v.tipo]||MEDIDAS.compacto,a=d.A/2,L=Math.min(1.12,d.u0-(d.u0+d.t0)/2),c=d.cintura,M=materiales(THREE),p=new THREE.Group(),pon=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x*k,y,z);p.add(o);return o},caja=(x,y,z)=>new THREE.BoxGeometry(x,y,z),pin=mate(v.color,90),ne=mate('#1b1d20',30);
  /* chapa, panel interior, cerco de la ventanilla, cristal, tirador y retrovisor */
  pon(caja(.05,c-.36,L),pin,0,.33+(c-.36)/2,-L/2);pon(caja(.03,c-.42,L-.1),ne,-.035,.33+(c-.36)/2,-L/2);pon(caja(.03,.05,L*.6),ne,-.06,c-.22,-L*.5);
  const h=(d.techo-c)*.82;pon(caja(.02,h,L-.3),M.cristal,-.05,c+h/2-.02,-L/2-.1);pon(caja(.035,.03,L-.28),ne,-.07,c+h-.03,-L/2-.12);pon(caja(.035,h,.035),ne,-.05,c+h/2-.02,-L+.03);const mo=pon(caja(.035,h*1.15,.035),ne,-.05,c+h/2-.04,-.17);mo.rotation.x=-.5;
  pon(caja(.03,.03,.17),mate('#c4c9ce',90),.035,c-.13,-L+.2);
  /* hueco oscuro que queda en la carrocería al abrir */
  const hueco=new THREE.Mesh(caja(.02,c-.4,L-.06),ne);hueco.position.set((a+.004)*k,.35+(c-.4)/2,d.u0-.04-L/2);v.g.add(hueco);p.userData.hueco=hueco;p.position.set((a+.03)*k,0,d.u0-.02);v.g.add(p);p.visible=hueco.visible=false;return p};
 const sinPuerta=(g,p)=>{g.remove(p);g.remove(p.userData.hueco)};
 /* camino a pie hasta la puerta del conductor (la izquierda del vehículo): si está al otro lado, lo rodea por delante o por detrás */
 const rodeo=(v,desde,k)=>{const coche=v.clase==='coche',an=coche?1.45:.75,la=coche?2.85:1.5,fin=junto(v,an*k,-.1),dx=desde[0]-v.x,dz=desde[1]-v.z,lx=dx*Math.cos(v.yaw)-dz*Math.sin(v.yaw),lz=dx*Math.sin(v.yaw)+dz*Math.cos(v.yaw);
  if(lx*k>(coche?.95:.4))return[desde,fin];
  const via=s=>{const P=[desde];if(Math.abs(lz)<la-.2)P.push(junto(v,-an*k,Math.max(-la,Math.min(la,lz))),junto(v,-an*k,s*la));P.push(junto(v,an*k,s*la),fin);
   let L=0,mal=0;for(let i=1;i<P.length;i++){L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(libreMoto&&!libreMoto(P[i-1][0],P[i-1][1],P[i][0],P[i][1]))mal++}return{P,c:L+mal*50}};
  const a=via(1),b=via(-1);return(a.c<=b.c?a:b).P};
 const empezar=(tipo,v,desde)=>{const k=ladoLibre(v),ruta=desde?rodeo(v,desde,k):null,largo=ruta?ruta.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-ruta[i][0],p[1]-ruta[i][1]),0):0;
  anim={tipo,v,k,t:0,dur:v.clase==='coche'?1.5:1,ruta,largo,andar:largo/2.8,puerta:v.clase==='coche'?puerta(v,k):null};if(v.con){v.con.visible=false;v.sin.visible=true}};
 const soltar=v=>{m=null;vel=0;dentro=false;document.body.classList.remove('montado','cabina');camara.fov=65;camara.updateProjectionMatrix();
  if(v.clase==='coche'){v.fuera.visible=true;v.cab.visible=false}else{v.con.visible=false;v.sin.visible=true}
  aparcados.push(v);const k=ladoLibre(v),[x,z]=junto(v,v.clase==='coche'?1.45:.75,0),[x2,z2]=junto(v,(v.clase==='coche'?1.45:.75)*k,0);if(!libreMoto||libreMoto(v.x,v.z,x2,z2)){yo.x=x2;yo.z=z2}alBajar(v.yaw)};
 /* un fotograma de la animación: el muñeco va a la puerta, entra (o sale) y se cierra */
 const animarSubida=dt=>{const a=anim,v=a.v,coche=v.clase==='coche',p=actor(),u=p.userData.partes;a.t+=dt;
  const T=Math.max(0,Math.min(1,(a.t-a.andar)/a.dur)),andando=a.t<a.andar,f=a.tipo==='subir'?.35+.65*T:1-T,lejos=coche?1.45:.75,[px,pz]=junto(v,lejos*a.k,-.1),[sx,sz]=junto(v,(coche?.45:.05)*a.k,-.1);
  /* f: 0 = fuera y de pie, 1 = sentado dentro */
  const entra=suave((f-.45)/.4);let x=px,z=pz,yaw=v.yaw-a.k*Math.PI/2*(1-entra),velocidad=0;
  if(andando){let d=a.t*2.8,i=1;for(;i<a.ruta.length-1;i++){const l=Math.hypot(a.ruta[i][0]-a.ruta[i-1][0],a.ruta[i][1]-a.ruta[i-1][1]);if(d<=l)break;d-=l}
   const[p0,p1]=[a.ruta[i-1],a.ruta[i]],l=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])||1,q=Math.min(1,d/l);x=p0[0]+(p1[0]-p0[0])*q;z=p0[1]+(p1[1]-p0[1])*q;yaw=Math.atan2(p1[0]-p0[0],p1[1]-p0[1]);velocidad=2.8}
  else{x=px+(sx-px)*entra;z=pz+(sz-pz)*entra}
  p.visible=f<.87;p.position.set(x,heightAt(x,z)+.42,z);p.rotation.y=yaw;p.userData.animar(dt,velocidad,null);u.cuerpo.position.y=0;u.cuerpo.rotation.x=0;
  if(entra>0){if(coche){u.piernas.forEach(e=>e.rotation.x=-1.4*entra);u.rodillas.forEach(e=>e.rotation.x=1.45*entra);u.cuerpo.position.y=-.36*entra;u.cuerpo.rotation.x=.35*Math.sin(Math.PI*entra)}
   else{/* pasa la pierna por encima y se sienta */u.piernas[a.k>0?1:0].rotation.z=(a.k>0?1:-1)*1.3*Math.sin(Math.PI*entra);u.piernas.forEach(e=>e.rotation.x=-1.1*entra);u.rodillas.forEach(e=>e.rotation.x=1.2*entra);u.brazos.forEach(e=>e.rotation.x=-1.1*entra);u.cuerpo.position.y=.12*Math.sin(Math.PI*entra)-.05*entra;u.cuerpo.rotation.x=.3*entra}}
  if(a.puerta){const abre=andando||f<.35?0:f<.5?suave((f-.35)/.15):f<.87?1:1-suave((f-.87)/.13);a.puerta.rotation.y=-a.k*1.15*abre;a.puerta.visible=a.puerta.userData.hueco.visible=abre>.01;
   /* un sonido al abrir y otro al cerrar, a tiempo con la hoja */if(alPuerta){const cerrando=a.tipo==='subir'?f>=.955:f<=.4;if(!a.sonoA&&!andando&&abre>.03&&abre<.98&&!a.sonoC){a.sonoA=true;alPuerta('abre')}if(a.sonoA&&!a.sonoC&&cerrando){a.sonoC=true;alPuerta('cierra')}}}
  if(T>=1){anim=null;if(a.puerta){sinPuerta(v.g,a.puerta);if(alPuerta&&!a.sonoC)alPuerta('cierra')}if(alPuerta&&a.tipo==='subir')alPuerta('arranca',v.clase);u.cuerpo.position.y=0;u.cuerpo.rotation.x=0;u.piernas.forEach(e=>e.rotation.z=0);p.visible=false;
   if(a.tipo==='subir'){if(v.con){v.con.visible=true;v.sin.visible=false}vistas()}else soltar(v)}};
 const ojoL=new THREE.Vector3();let frenando=false,giraA=0;const api={get animando(){return !!anim},get vehiculo(){return m},get velocidad(){return m?vel:0},get activo(){return !!m},get grupo(){return m&&m.g},get dentro(){return !!m&&dentro},/* luces: 0 cortas, 1 largas, 2 apagadas */luces:0,rafaga:0,faro:suelo=>m?{freno:frenando,giro:giraA,bici:m.clase==='bici',largas:api.luces===1||performance.now()<api.rafaga,apagadas:api.luces===2&&performance.now()>api.rafaga,x:m.x,y:suelo(m.x,m.z)+.42,z:m.z,ux:Math.sin(m.yaw),uz:Math.cos(m.yaw),largo:m.clase==='coche'?MEDIDAS[m.tipo].L/2:.62,moto:m.clase!=='coche',alto:m.clase!=='coche'?.88:MEDIDAS[m.tipo].capo-.37,ancho:m.clase!=='coche'?0:MEDIDAS[m.tipo].A*.36}:null,get clase(){return m&&m.clase},
  /* tocar algo del interior */toca(rayo){return m&&dentro&&m.cabina?m.cabina.toca(rayo):null},
  /* vehículos que se han dejado aparcados */
  ocupa(x,z,r){return aparcados.some(v=>Math.hypot(v.x-x,v.z-z)<CLASES[v.clase].radio+r)},
  /* el vehículo aparcado más cercano a un punto */cercaDe(x,z,r){let d=r,q=null;for(const v of aparcados){const e=Math.hypot(v.x-x,v.z-z);if(e<d){d=e;q={x:v.x,z:v.z,clase:v.clase}}}const c=calle&&calle.cercano(x,z,d);if(c){d=c.d;q={x:c.x,z:c.z,clase:'coche'}}const b=coches&&coches.cercano(x,z,d);if(b)q={x:b.x,z:b.z,clase:b.clase};return q},
  subir(){if(anim)return false;const h=hallar();if(!h)return false;veh=coches;const desde=[yo.x,yo.z];m=h.usar();vel=0;yo.x=m.x;yo.z=m.z;dentro=false;document.body.classList.add('montado');alSubir(m.yaw);if(actor)empezar('subir',m,desde);else vistas();return true},
  /* ya=true: sin animación (al salir del paseo) */
  bajar(ya){if(!m)return;if(anim){if(!ya)return;anim.puerta&&sinPuerta(m.g,anim.puerta);anim=null}vel=0;
   if(ya||!actor)return soltar(m);dentro=false;vistas();empezar('bajar',m)},
  /* marcha: -1 atrás, 0 freno, 1 adelante, 2 rápido; giro: -1..1. Devuelve el rumbo nuevo. */
  mover(dt,marcha,giro,yaw){if(anim){animarSubida(dt);if(m)colocar(m,m.x,m.z,m.yaw);return m?m.yaw:yaw}
   const C=CLASES[m.clase],tocado=m.dano||0,meta=(marcha>0?C.max[Math.min(2,marcha)-1]*(marcha>2?1.3:1):marcha<0?C.atras:0)*(tocado>=1?0:1-.45*tocado),frena=Math.abs(meta)<Math.abs(vel)||meta*vel<0;
   frenando=frena&&Math.abs(vel)>.3||marcha===0&&Math.abs(vel)<.3;giraA=Math.abs(giro)>.3&&Math.abs(vel)>.5?-Math.sign(giro):0;
   vel+=Math.max(-(frena?11:4.5)*dt,Math.min((frena?11:4.5)*dt,meta-vel));
   yaw-=giro*1.9*dt*Math.max(-1,Math.min(1,vel/3));
   const libre=m.clase==='coche'?libreCoche:libreMoto;let paso=vel*dt;
   /* sentido único del casco: si va en contra, se le gira hasta quedar en el sentido bueno; marcha atrás, solo para maniobrar */
   const su=m.clase!=='bici'&&sentido&&sentido(yo.x,yo.z,yaw);
   if(su&&vel>0&&Math.abs(giro)<.25){const d=Math.atan2(su.meta[0]-yo.x,su.meta[1]-yo.z)-yaw,e=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(e)<2.4){yaw+=Math.sign(e)*Math.min(Math.abs(e),2.6*dt);/* frena en las curvas cerradas */if(Math.abs(e)>.6){vel=Math.min(vel,3);paso=vel*dt}}}
   if(su&&vel){const bueno=Math.atan2(su.ux,su.uz),contra=(Math.sin(yaw)*su.ux+Math.cos(yaw)*su.uz)*Math.sign(vel)<-.3;
    if(!contra)atrasado=0;
    else if(vel>0){const d=Math.atan2(Math.sin(bueno-yaw),Math.cos(bueno-yaw));yaw+=Math.sign(d)*Math.min(Math.abs(d),2.6*dt);vel=Math.min(vel,1);paso=0;aviso&&aviso('⛔ Dirección única: giramos en el sentido bueno')}
    else{atrasado+=-paso;if(atrasado>5){vel=0;paso=0;aviso&&aviso('⛔ Dirección única: no se puede seguir marcha atrás')}}}
   if(paso){let ido=false;for(const g of[0,.25,-.25,.55,-.55]){const a=yaw+g,vx=Math.sin(a),vz=Math.cos(a),x=yo.x+vx*paso,z=yo.z+vz*paso,s=Math.sign(vel);
      const largo=m.clase==='coche'?2.2:1,medio=m.clase==='coche'?.75:.3;
      if(calle&&calle.choca(yo.x,yo.z,vx*s,vz*s,largo,medio))continue;
      const px=yo.x+vx*s*largo,pz=yo.z+vz*s*largo;/* si va con algo de velocidad y da a alguien, lo tira */
      /* delante de un niño siempre se frena a tiempo */if(coches&&coches.nino&&coches.nino(px,pz,medio+.5)&&Math.abs(vel)>.2){vel=0;ido=true;aviso&&aviso('🧒 Has frenado a tiempo: hay un niño delante');break}
      if(coches&&coches.ocupa(px,pz,medio)){if(!g&&Math.abs(vel)>1.5){const q=coches.empujar(px,pz,vx*s,vz*s,Math.abs(vel),.36);if(q&&alGolpe){alGolpe(Math.abs(vel),q,{m,s,px,pz});vel*=.4;ido=true;break}}continue}
      if(solido&&solido(px,pz,medio)&&!solido(yo.x+Math.sin(yaw)*s*largo,yo.z+Math.cos(yaw)*s*largo,medio*.6))continue;if(api.ocupa(px,pz,medio))continue;if(m.clase==='coche'){const n=su&&sentidoEnTrazado(x,z)?0:metidos(x,z,a);if(n&&n>=metidos(yo.x,yo.z,yaw))continue}if(libre&&!(su&&sentidoEnTrazado(x,z))&&!libre(yo.x,yo.z,x,z))continue;yo.x=x;yo.z=z;if(g)yaw+=g*Math.min(1,dt*4);ido=true;break}
    if(!ido){/* choque: rebota según la velocidad */const v0=vel;vel*=-.25;if(Math.abs(v0)>1.5&&alGolpe){const s=Math.sign(v0);alGolpe(Math.abs(v0),null,{m,s,px:yo.x+Math.sin(yaw)*s*2.3,pz:yo.z+Math.cos(yaw)*s*2.3});if(!m)return yaw}}}
   /* el coche entero queda fuera de las paredes: morro y cola por separado */if(limites&&vel){if(m.clase==='coche'){const q=limites.coche(yo.x,yo.z,Math.sin(yaw),Math.cos(yaw),.9,1.3);if(q){yo.x=q.x;yo.z=q.z;const d=Math.atan2(q.ux,q.uz)-yaw;yaw+=Math.atan2(Math.sin(d),Math.cos(d))}}else{const p=limites.aparta(yo.x,yo.z,.4);yo.x=p[0];yo.z=p[1]}}
   colocar(m,yo.x,yo.z,yaw);if(m.cabina&&dentro){m.gv=(m.gv||0)+(giro*1.6-(m.gv||0))*Math.min(1,dt*7);m.cabina.cuadro(dt,{vel,giro:m.gv,intermitente:giraA,luces:api.luces,noche:noche&&noche()})}
   if(m.rod){m.vuelta=((m.vuelta||0)+vel*dt/m.rod.radio)%6.28318;m.dir=(m.dir||0)+(-giro*.5*(m.rod.signo||1)-(m.dir||0))*Math.min(1,dt*8);for(const r of m.rod.ruedas){r.o.rotation.x=m.vuelta*r.s;if(r.del)r.eje.rotation.y=m.dir}
    /* la moto y la bici se inclinan hacia dentro de la curva */if(m.con)m.fuera.rotation.z+=(giro*Math.min(1,Math.abs(vel)/6)*.42-m.fuera.rotation.z)*Math.min(1,dt*5)}return yaw},
  camara(yaw,pitch,mira){const C=CLASES[m.clase],y0=m.g.position.y,a=yaw+mira;
   if(dentro){const[ox,oy,oz]=C.ojo,sx=Math.sin(yaw),sz=Math.cos(yaw),cx=yo.x+sz*ox+sx*oz,cz=yo.z-sx*ox+sz*oz;camara.position.set(cx,y0+oy,cz);camara.lookAt(cx+Math.sin(a)*10,y0+oy-(m.clase==='coche'?2.1:.9)+pitch*8,cz+Math.cos(a)*10);/* el coche cabecea en las cuestas: la vista va con él */if(m.clase==='coche'){camara.position.copy(m.g.localToWorld(ojoL.set(ox,oy,oz)));camara.rotateZ(-m.g.rotation.z*0)}return}
   const sx=Math.sin(a),sz=Math.cos(a),k=limitar?limitar(yo.x,yo.z,yo.x-sx*C.lejos,yo.z-sz*C.lejos):1,cx=yo.x-sx*C.lejos*k,cz=yo.z-sz*C.lejos*k;camara.position.set(cx,Math.max(heightAt(cx,cz)+.8,y0+C.alto-pitch*5+(1-k)*2.2),cz);camara.lookAt(yo.x+sx*2,y0+1.2+pitch*4.5,yo.z+sz*2)},
  /* muestra u oculta el botón según haya algo cerca */
  cuadro(){const t=!activoPaseo()||anim?'':m?'⏏ Bajar':(h=>h?NOMBRE[h.clase]:'')(hallar());if(t!==ultimo){ultimo=t;boton.textContent=t;boton.style.display=t?'block':'none'}}};
 boton.onclick=()=>m?api.bajar():api.subir();vista.onclick=()=>{if(anim)return;dentro=!dentro;vistas()};
 return api}
