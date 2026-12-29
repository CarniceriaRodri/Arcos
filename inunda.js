/* Crecida: si llueve más de cinco minutos seguidos, las calles se van inundando. Empieza con un centímetro y a los diez minutos hay unos treinta.
   Manda el relieve de verdad: en las cuestas el agua corre deprisa y apenas cubre; en lo llano, en los hoyos y en la parte baja del pueblo se acumula.
   La corriente arrastra cosas cuesta abajo. Cuando escampa, baja poco a poco. */
import {ENTORNO,GLSL_ENTORNO} from './reflejos.js';
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/* metros de agua en un sitio llano a media altura, según los minutos de lluvia seguida */
export const crecida=m=>m<5?0:m<10?.01+.29*Math.pow((m-5)/5,1.35):Math.min(.38,.3+(m-10)*.012);
/* cosas que se lleva el agua: [nombre, cuánto cala (m), cuántas] */
const COSAS=[['hojas',.004,7],['botella',.02,3],['rama',.025,2],['chancla',.02,1],['pelota',.03,1],['caja',.05,2],['bolsa',.05,2],['cubo',.07,1],['cajon',.08,2],['silla',.13,1],['maceta',.12,1],['contenedor',.24,1]];
export function inunda(THREE,mezclar,{escena,suelo,altura,borde,cielo,nodos,dentro,audio,decir,lago}){
 const N=56,L=112,min={v:0},u={uT:{value:0},uBase:{value:0},uGota:{value:0},uCentro:{value:new THREE.Vector2()},uYo:{value:new THREE.Vector4()},uFino:{value:1},uHoriz:cielo.horizonte};
 let base=0,malla=null,cosas=null,cx=1e9,cz=1e9,fila=-1,nuevo=null,hMin=0,hMax=1,dicho=0,t=0,aviso=0,px=0,pz=0,salpica=0;
 /* ---- relieve: en una rejilla de 4 m que se va guardando ---- */
 const H=new Map(),F=new Map(),K=4,h=(i,j)=>{const k=i*40000+j;let v=H.get(k);if(v===undefined){v=altura(i*K,j*K);H.set(k,v);if(H.size>60000)H.clear()}return v};
 const celda=(i,j)=>{const k=i*40000+j;let v=F.get(k);if(v)return v;const y=h(i,j),gx=(h(i+2,j)-h(i-2,j))/(4*K),gz=(h(i,j+2)-h(i,j-2))/(4*K),s=Math.hypot(gx,gz),hoyo=(h(i+6,j)+h(i-6,j)+h(i,j+6)+h(i,j-6))/4-y,bajo=1-ss(hMin,hMax,y);
  /* cuánta agua se queda: mucho en lo llano y bajo, una lámina en la cuesta */
  v=[lim((.25+1.15*bajo)*(.1+.9/(1+Math.pow(s*13,1.7)))*(1+lim(hoyo*.22,-.45,.7)),.05,1.7),-gx,-gz];if(F.size>60000)F.clear();F.set(k,v);return v};
 const mira=(x,z,o)=>{const a=x/K,b=z/K,i=Math.floor(a),j=Math.floor(b),p=a-i,q=b-j,A=celda(i,j),B=celda(i+1,j),C=celda(i,j+1),D=celda(i+1,j+1);for(let k=0;k<3;k++)o[k]=(A[k]*(1-p)+B[k]*p)*(1-q)+(C[k]*(1-p)+D[k]*p)*q;/* la tierra traga; la calle, no */const e=borde?borde(x,z):0;o[0]*=1-.72*ss(.3,5,e);if(lago&&lago(x,z)>0)o[0]=0;return o};
 const w=[0,0,0],hondo=(x,z)=>base<=0?0:mira(x,z,w)[0]*base;
 const prepara=()=>{const l=nodos().map(n=>altura(n.x,n.z)).filter(Number.isFinite).sort((a,b)=>a-b);hMin=l[l.length*.08|0]??0;hMax=l[l.length*.9|0]??1;if(hMax-hMin<5)hMax=hMin+5;hacer()};
 function hacer(){const g=new THREE.BufferGeometry(),n=N+1,I=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*n*3).map((_,i)=>i%3===1?1:0),3));g.setAttribute('dato',new THREE.BufferAttribute(new Float32Array(n*n*3),3));for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*n+i;I.push(a,a+n,a+1,a+1,a+n,a+n+1)}g.setIndex(I);
  const m=new THREE.MeshLambertMaterial({color:'#7d6a4c',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,ENTORNO);
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 dato;uniform float uBase;varying vec3 vD,vP;').replace('#include <begin_vertex>','vec3 transformed=position;vD=vec3(dato.x*uBase,dato.yz);transformed.y+=vD.x+.012+.0024*distance(transformed.xz,cameraPosition.xz);vP=transformed;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform float uT,uGota,uFino;uniform vec2 uCentro;uniform vec4 uYo;uniform vec3 uHoriz;varying vec3 vD,vP;
${GLSL_ENTORNO}
float az(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}
vec2 gr(vec2 p){float a=ru(p);return vec2(ru(p+vec2(.18,0.))-a,ru(p+vec2(0.,.18))-a)/.18;}`)
   .replace('#include <opaque_fragment>',`float d=vD.x;if(d<.0025)discard;vec3 aO=cameraPosition-vP;float lej=length(aO);vec3 V=aO/lej;vec2 cu=vD.yz;float s=length(cu);vec2 co=cu/max(s,.001)*min(2.6,.12+3.4*sqrt(s));float vel=length(co),alto=min(1.,d/.12);
/* la corriente mueve el dibujo del agua; dos fases que se relevan para que no se estire */
float f1=fract(uT*.33),f2=fract(uT*.33+.5),me=abs(f1*2.-1.);vec2 q=vP.xz,a1=q-co*f1*3.,a2=q-co*f2*3.+17.3;
vec2 n=mix(gr(a1*1.7)+.6*gr(a1*4.3),gr(a2*1.7)+.6*gr(a2*4.3),me)*(.05+.11*min(1.,vel))*(.35+.65*alto);
if(uGota>.02&&lej<26.)for(int k=0;k<2;k++){vec2 g=q*(k==0?2.1:3.3)+float(k)*7.3,ce=floor(g);float h0=az(ce),e=fract(uT*1.5+h0);vec2 r=fract(g)-.25-.5*vec2(az(ce+floor(uT*1.5+h0)),az(ce+9.+floor(uT*1.5+h0)));float l=length(r),w=l-e*.4;n+=r/max(l,.02)*sin(w*46.)*exp(-w*w*260.)*(1.-e)*.45*uGota*smoothstep(26.,8.,lej);}
/* ondas al andar */
{vec2 r=q-uYo.xy;float l=length(r);if(l<2.6&&uYo.z>.02)n+=r/max(l,.05)*sin(l*15.-uT*9.)*exp(-l*1.7)*.42*min(1.,uYo.z)*alto;}
vec3 N=normalize(vec3(-n.x,1.,-n.y)),R=reflect(-V,N);R.y=abs(R.y)+.01;R=normalize(R);float F=.03+.97*pow(1.-max(dot(N,V),0.),4.);F=min(F,.8);
vec3 ref=pow(uHoriz,vec3(2.2))*1.4;if(uHay>0.&&lej<60.)ref=mix(ref,entorno(vP,R,1.6+lej*.03),smoothstep(60.,35.,lej));
/* barro: más turbia cuanto más honda y más corre */
vec3 barro=outgoingLight*mix(.62,1.,.5+.5*ru(q*.7))*(.85+.5*(n.x+n.y));float a=1.-exp(-d*(17.+9.*min(1.,vel)));
vec2 di=cu/max(s,.001);float hilo=0.;for(int k=0;k<4;k++){vec2 z=di*(float(k)-1.5)*.22;hilo+=mix(ru((a1+z)*7.),ru((a2+z)*7.),me)*.25;}
float es=smoothstep(.56,.72,hilo)*smoothstep(.75,1.7,vel)*(.35+.65*alto);
vec3 luzB=outgoingLight/max(diffuseColor.rgb,vec3(.02)),col=mix(mix(barro,ref,F),luzB*.62,es*.55);a=max(mix(a,1.,F*(.45+.55*alto)),es*.5);
a*=smoothstep(${(L/2).toFixed(1)},${(L/2-14).toFixed(1)},max(abs(q.x-uCentro.x),abs(q.y-uCentro.y)));gl_FragColor=vec4(col,a);`)};m.customProgramCacheKey=()=>'crecida';
  malla=new THREE.Mesh(g,m);malla.frustumCulled=false;malla.renderOrder=3;malla.visible=false;malla.layers.set(1);malla.matrixAutoUpdate=false;escena.add(malla)}
 /* la lámina acompaña a quien pasea: se rehace por filas, sin parones */
 const rehace=(x,z,ya)=>{const n=N+1,paso=L/N;if(fila<0){if(Math.hypot(x-cx,z-cz)<9)return;nuevo={x:Math.round(x/paso)*paso,z:Math.round(z/paso)*paso,p:new Float32Array(n*n*3),d:new Float32Array(n*n*3)};fila=0}
  for(let k=0;k<(ya?n:4)&&fila<n;k++,fila++)for(let i=0;i<n;i++){const X=nuevo.x-L/2+i*paso,Z=nuevo.z-L/2+fila*paso,o=(fila*n+i)*3;mira(X,Z,w);nuevo.p[o]=X;nuevo.p[o+1]=suelo(X,Z);nuevo.p[o+2]=Z;nuevo.d.set(w,o)}
  if(fila>=n){const g=malla.geometry.attributes;g.position.array.set(nuevo.p);g.dato.array.set(nuevo.d);g.position.needsUpdate=g.dato.needsUpdate=true;cx=nuevo.x;cz=nuevo.z;u.uCentro.value.set(cx,cz);fila=-1;malla.visible=true}};
 /* ---- cosas que flotan: cada una es una sola pieza con colores ---- */
 function modelo(k){const P=[],c=new THREE.Color(),pon=(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,e=1)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.rotateX(rx).rotateY(ry).rotateZ(rz);if(e!==1)g.scale(e,e,e);g.translate(x,y,z);c.set(col);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));P.push(g)},B=(a,b,d)=>new THREE.BoxGeometry(a,b,d),C=(a,b,h,n=10,ab=false)=>new THREE.CylinderGeometry(a,b,h,n,1,ab);
  if(k==='hojas')for(let i=0;i<9;i++){const g=new THREE.CircleGeometry(.035+.02*Math.random(),5);g.scale(1,.55,1);pon(g,['#8a5a24','#a8752c','#6e6a2c','#7b4420'][i%4],(Math.random()-.5)*.5,.004,(Math.random()-.5)*.5,-Math.PI/2,Math.random()*6)}
  else if(k==='botella'){pon(C(.034,.034,.17),'#a9d3dc',0,.018,0,0,0,Math.PI/2);pon(C(.012,.033,.05),'#a9d3dc',-.108,.018,0,0,0,Math.PI/2);pon(C(.014,.014,.02),'#2f6fd0',-.142,.018,0,0,0,Math.PI/2);pon(C(.0348,.0348,.055),'#d8e8f2',.01,.018,0,0,0,Math.PI/2)}
  else if(k==='rama'){pon(C(.012,.022,1.1,6),'#5f4630',0,.012,0,0,0,Math.PI/2);for(const[x,a]of[[-.2,.8],[.12,-.7],[.32,.6]])pon(C(.006,.011,.4,5),'#6b5036',x,.02,a*.18,Math.PI/2,a);for(let i=0;i<7;i++){const g=new THREE.CircleGeometry(.05,5);g.scale(1,.5,1);pon(g,'#4f6a30',-.35+i*.13,.03,(i%2?.14:-.12),-Math.PI/2,i)}}
  else if(k==='chancla'){const g=new THREE.CapsuleGeometry(.042,.16,4,10);g.scale(1,1,.2);pon(g,'#d8432f',0,.012,0,Math.PI/2);pon(new THREE.TorusGeometry(.036,.006,5,10,Math.PI),'#22262c',0,.02,.04)}
  else if(k==='pelota'){pon(new THREE.SphereGeometry(.11,16,12),'#e9e4d8',0,.05);for(let i=0;i<3;i++)pon(new THREE.TorusGeometry(.1105,.007,5,24),['#c8322b','#2f6fd0','#e2b12c'][i],0,.05,0,i*1.05,i*.8)}
  else if(k==='caja'){pon(B(.42,.26,.32),'#b08a58',0,.07);pon(B(.43,.004,.06),'#d9c7a0',0,.201);for(const s of[-1,1])pon(B(.42,.004,.15),'#a37e4e',0,.235,s*.21,s*-.5)}
  else if(k==='bolsa'){const g=new THREE.IcosahedronGeometry(.2,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=Math.sin(p.getX(i)*31+p.getY(i)*17)*.5+Math.sin(p.getZ(i)*37)*.5,f=1+q*.07;p.setXYZ(i,p.getX(i)*f*1.1,Math.max(-.11,p.getY(i)*f*.8),p.getZ(i)*f)}g.computeVertexNormals();pon(g,'#23272b',0,.07);pon(C(.05,.015,.07,7),'#2b3035',0,.25)}
  else if(k==='cubo'){pon(C(.14,.11,.24,16,true),'#3b7fc4',0,.05,0,0,0,1.25);pon(C(.11,.11,.006,16),'#35719f',.114,.012,0,0,0,1.25);pon(new THREE.TorusGeometry(.14,.008,5,20),'#2f679f',-.114,.088,0,0,Math.PI/2,-.32)}
  else if(k==='cajon'){for(const s of[-1,1]){for(const y of[0,.085])pon(B(.5,.06,.012),'#c9a36a',0,.03+y,s*.15);for(const y of[0,.085])pon(B(.012,.06,.3),'#c0985e',s*.25,.03+y)}for(let i=0;i<4;i++)pon(B(.5,.01,.06),'#b98f55',0,0,-.112+i*.075);for(let i=0;i<4;i++)pon(new THREE.SphereGeometry(.045,8,6),'#e08a2a',-.15+i*.1,.05,(i%2?.05:-.05))}
  else if(k==='silla'){const b='#e8e6df';pon(B(.44,.03,.42),b,0,.02,0,.1);pon(B(.44,.44,.03),b,0,.2,-.24,-.5);for(const s of[-1,1]){pon(B(.04,.42,.04),b,s*.2,-.16,.18,.2);pon(B(.04,.42,.04),b,s*.2,-.16,-.18,-.2);pon(B(.04,.03,.36),b,s*.22,.16,.0)}}
  else if(k==='maceta'){pon(C(.13,.09,.2,14),'#b5623b',0,.02,0,0,0,1.2);pon(C(.12,.12,.02,14),'#4a3524',-.09,.055,0,0,0,1.2);for(let i=0;i<7;i++)pon(new THREE.SphereGeometry(.05,6,5),i%3?'#3f7a38':'#d8432f',-.17-(i%3)*.04,.08+(i%2)*.05,(i-3)*.035)}
  else{/* contenedor de basura volcado */pon(B(.62,.95,.58),'#2f6b3c',0,.12,0,1.45);pon(B(.66,.05,.64),'#27592f',0,.16,.52,1.45);for(const s of[-1,1])pon(C(.09,.09,.05,14),'#1c1c1c',s*.27,.0,-.5,0,0,Math.PI/2)}
  return mezclar(P)}
 const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 const nace=(o,x,z)=>{/* sale calle arriba, a la vista solo de lejos */for(let k=0;k<44;k++){const a=Math.random()*7,r=9+Math.random()*27,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if((borde&&borde(X,Z)>-.6)||dentro(X,Z))continue;const d=hondo(X,Z);if(d<o.cala*1.15+.002)continue;if(k<18){const cu=(X-x)*w[1]+(Z-z)*w[2];if(cu>0)continue}o.x=X;o.z=Z;o.vx=o.vz=0;o.g=Math.random()*7;o.e=0;o.viva=1;o.m.visible=true;return true}o.viva=0;o.m.visible=false;o.espera=1+Math.random()*3;return false};
 const alza=()=>{cosas=[];for(const[k,cala,n]of COSAS)for(let i=0;i<n;i++){const m=new THREE.Mesh(modelo(k),mat);m.visible=false;m.castShadow=!/hojas|chancla/.test(k);escena.add(m);cosas.push({k,cala,m,viva:0,espera:Math.random()*4,x:0,z:0,vx:0,vz:0,g:0,e:0,f:Math.random()*9})}};
 const api={get metros(){return base},get minutos(){return min.v},set minutos(v){min.v=v;base=crecida(v)},hondo,/* fuerza la lámina al momento (pruebas) */ya(x,z){if(!malla)prepara();fila=-1;cx=1e9;rehace(x,z,true)},cosas:()=>cosas,
  /* el tiempo cuenta también dentro de casa: lluvia de 0 a 1 */
  pasa(dt,llueve){if(llueve>0)min.v+=dt/60*(llueve<.3?.6:1);else if(min.v>0)min.v=Math.max(0,min.v>12?12:min.v-dt/60*(min.v<5?4:1.7));base=crecida(min.v);
   if(base>0&&llueve>0){if(!dicho){dicho=1;decir('🌊 Lleva rato lloviendo: las calles empiezan a inundarse')}else if(dicho===1&&base>.15){dicho=2;decir('🌊 El agua sube: lo peor está en la parte baja del pueblo')}}else if(!base)dicho=0},
  /* velocidad andando dentro del agua; nada si apenas moja */freno(x,z,marcha){const d=hondo(x,z);if(d<.07)return null;const k=1-.5*ss(.07,.45,d);return[0,1.35,2.1,4.5,11][Math.abs(marcha)]*k},
  /* sonido del agua que corre, de 0 a 1 */rumor(x,z){return base?ss(.004,.12,hondo(x,z)+base*.25)*.75:0},
  cuadro(dt,yo,llueve){if(base<=0||!yo){if(malla&&malla.visible){malla.visible=false;cx=1e9;fila=-1;if(cosas)for(const o of cosas){o.viva=0;o.m.visible=false}}return}
   if(!malla)prepara();if(!cosas)alza();t+=dt;rehace(yo.x,yo.z,cx===1e9);u.uT.value=t;u.uBase.value=base;u.uGota.value+=(Math.min(1,llueve*1.4)-u.uGota.value)*Math.min(1,dt);
   const v=dt?Math.hypot(yo.x-px,yo.z-pz)/dt:0;px=yo.x;pz=yo.z;u.uYo.value.set(yo.x,yo.z,u.uYo.value.z+(Math.min(1,v*.7)-u.uYo.value.z)*Math.min(1,dt*3),0);
   {const d=hondo(yo.x,yo.z);if(d>.015&&v>.3&&(salpica-=dt*v)<0){salpica=.72;audio.agua&&audio.agua(Math.min(.2,.05+d*.6))}}
   for(const o of cosas){if(!o.viva){o.m.visible=false;if((o.espera-=dt)<0)nace(o,yo.x,yo.z);continue}
    const d=hondo(o.x,o.z),s=Math.hypot(w[1],w[2]),va=Math.min(2.4,.1+3.2*Math.sqrt(s))*ss(o.cala*.6,o.cala*1.7,d),ux=s?w[1]/s:0,uz=s?w[2]/s:0,re=Math.sin(t*.5+o.f)*.12;
    o.vx+=((ux*va-uz*re)-o.vx)*Math.min(1,dt*1.6);o.vz+=((uz*va+ux*re)-o.vz)*Math.min(1,dt*1.6);/* se apartan al pasar a su lado */const ax=o.x-yo.x,az2=o.z-yo.z,l=Math.hypot(ax,az2);if(l<.55&&l>.01){o.vx+=ax/l*dt*5;o.vz+=az2/l*dt*5}
    let X=o.x+o.vx*dt,Z=o.z+o.vz*dt;if(dentro(X,Z)||(borde&&borde(X,Z)>1.2)){/* resbala por la fachada */if(!dentro(X,o.z)&&!(borde&&borde(X,o.z)>1.2)){Z=o.z;o.vz*=-.3}else if(!dentro(o.x,Z)&&!(borde&&borde(o.x,Z)>1.2)){X=o.x;o.vx*=-.3}else{X=o.x;Z=o.z;o.vx*=-.5;o.vz*=-.5;o.para=(o.para||0)+dt}}else o.para=0;o.x=X;o.z=Z;
    if(l>58||d<o.cala*.5||o.para>14){o.e-=dt*1.5;if(o.e<=0){o.viva=0;o.espera=1+Math.random()*5;continue}}else o.e=Math.min(1,o.e+dt);
    o.g+=(Math.sin(t*.4+o.f)*.25+Math.hypot(o.vx,o.vz)*.35)*dt;const flota=d>o.cala,oy=flota?Math.sin(t*1.9+o.f)*.012:0;o.m.position.set(X,suelo(X,Z)+Math.max(d-o.cala*.55,.004)+oy+.012,Z);o.m.rotation.set(flota?Math.sin(t*1.3+o.f)*.07:0,o.g,flota?Math.cos(t*1.1+o.f)*.07:0);o.m.scale.setScalar(Math.max(.01,o.e))}}};
 return api}
