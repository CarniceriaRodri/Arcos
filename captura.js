/* Captura de fachadas: elegir una pared del esqueleto, poner una foto, marcar sus 4 esquinas y verla en 3D. */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {pared,plano} from './pared.js';
const $=s=>document.querySelector(s);
/* ---------- almacén en el móvil ---------- */
const bd=await new Promise((ok,mal)=>{const r=indexedDB.open('arcos-captura',1);r.onupgradeneeded=()=>{r.result.createObjectStore('fotos',{keyPath:'id'});r.result.createObjectStore('paredes',{keyPath:'clave'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>mal(r.error)});
const op=(tienda,modo,f)=>new Promise((ok,mal)=>{const t=bd.transaction(tienda,modo),r=f(t.objectStore(tienda));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>mal(t.error)});
const todo=t=>op(t,'readonly',s=>s.getAll()),pon=(t,v)=>op(t,'readwrite',s=>s.put(v)),quita=(t,k)=>op(t,'readwrite',s=>s.delete(k));
navigator.storage&&navigator.storage.persist&&navigator.storage.persist();
let paredes=new Map((await todo('paredes')).map(p=>[p.clave,p]));
/* ---------- pantallas ---------- */
const pila=['mapa'];
const ir=id=>{if(pila[pila.length-1]!==id)pila.push(id);document.querySelectorAll('.p').forEach(e=>e.classList.toggle('on',e.id===id));if(id==='mapa')medir()};
const volver=()=>{pila.pop();ir(pila[pila.length-1]||'mapa')};
document.querySelectorAll('[data-volver]').forEach(b=>b.onclick=volver);
const aviso=t=>{$('#info').textContent=t;$('#info').style.display=t?'':'none'};
/* ---------- datos ---------- */
let res=await fetch('./data/map.json');if(!res.ok)res=await fetch('./data/base/map.json');
const datos=await res.json(),edificios=datos.buildings.filter(b=>b.floors!==0&&b.points&&b.points.length>2),calles=datos.roads;
let TW=3558,TD=3330;if(datos.bounds){const[w,s,e,n]=datos.bounds,k=111000*Math.cos(datos.center[0]*Math.PI/180);TW=(e-w)*k;TD=(n-s)*111000}
const G=datos.terrain&&datos.terrain.values,base=G?G.reduce((m,f)=>f.reduce((a,v)=>Number.isFinite(v)&&v<a?v:a,m),1e9):0;
const heightAt=(x,z)=>{if(!G)return 0;const F=G.length,C=G[0].length,fx=Math.max(0,Math.min(C-1.001,(x+TW/2)/TW*(C-1))),fz=Math.max(0,Math.min(F-1.001,(z+TD/2)/TD*(F-1))),i=Math.floor(fx),j=Math.floor(fz),a=fx-i,c=fz-j,g=(jj,ii)=>Number.isFinite(G[jj][ii])?G[jj][ii]-base:0;
 return a+c<1?g(j,i)+(g(j,i+1)-g(j,i))*a+(g(j+1,i)-g(j,i))*c:g(j+1,i+1)+(g(j+1,i)-g(j+1,i+1))*(1-a)+(g(j,i+1)-g(j+1,i+1))*(1-c)};
const C=60,celdas=new Map();
for(const b of edificios){const X=b.points.map(p=>p[0]),Zs=b.points.map(p=>p[1]);b.c=[X.reduce((a,v)=>a+v,0)/X.length,Zs.reduce((a,v)=>a+v,0)/Zs.length];const k=Math.floor(b.c[0]/C)+','+Math.floor(b.c[1]/C);(celdas.get(k)||celdas.set(k,[]).get(k)).push(b)}
const cerca=(x,z,r)=>{const l=[];for(let i=Math.floor((x-r)/C);i<=Math.floor((x+r)/C);i++)for(let j=Math.floor((z-r)/C);j<=Math.floor((z+r)/C);j++)l.push(...(celdas.get(i+','+j)||[]));return l};
/* ---------- plano del pueblo ---------- */
const lienzo=$('#plano'),g=lienzo.getContext('2d');
let cx=320,cz=555,esc=3,sel=null,yo=null,W=0,H=0,pend=false;
const px=(x,z)=>[(x-cx)*esc+W/2,(z-cz)*esc+H/2];
function medir(){const r=lienzo.parentElement.getBoundingClientRect(),d=devicePixelRatio||1;if(!r.width)return;W=r.width;H=r.height;lienzo.width=W*d;lienzo.height=H*d;lienzo.style.width=W+'px';lienzo.style.height=H+'px';g.setTransform(d,0,0,d,0,0);pintar()}
const linea=(P,cerrar)=>{g.beginPath();P.forEach((p,i)=>{const[x,y]=px(p[0],p[1]);i?g.lineTo(x,y):g.moveTo(x,y)});cerrar&&g.closePath()};
function pintar(){if(pend)return;pend=true;requestAnimationFrame(()=>{pend=false;g.clearRect(0,0,W,H);const r=Math.hypot(W,H)/2/esc+40;
 g.lineCap='round';g.strokeStyle='#3a424a';g.lineWidth=Math.max(1,4*esc);
 for(const v of calles){if(!v.points.some(p=>Math.abs(p[0]-cx)<r+80&&Math.abs(p[1]-cz)<r+80))continue;linea(v.points);g.stroke()}
 g.fillStyle='#6d665a';g.strokeStyle='#b5ab97';g.lineWidth=1;
 if(esc>.35)for(const b of cerca(cx,cz,r)){linea(b.points,true);g.fill();g.stroke()}
 for(const p of paredes.values()){g.strokeStyle='#36d07f';g.lineWidth=5;linea([p.a,p.b]);g.stroke()}
 if(sel){g.strokeStyle='#ffc93c';g.lineWidth=7;linea([sel.a,sel.b]);g.stroke();const m=[(sel.a[0]+sel.b[0])/2,(sel.a[1]+sel.b[1])/2],[x,y]=px(...m),dx=sel.b[0]-sel.a[0],dz=sel.b[1]-sel.a[1],l=Math.hypot(dx,dz)||1;
  /* flecha: el lado desde el que hay que mirar la pared */g.lineWidth=2;g.beginPath();g.moveTo(x-dz/l*30,y+dx/l*30);g.lineTo(x,y);g.stroke();g.fillStyle='#ffc93c';g.fillText('mirar desde aquí',x-dz/l*42-40,y+dx/l*42)}
 if(esc>1.6){g.font='11px system-ui';g.fillStyle='#e9eef2';const vistos=new Set();for(const v of calles){if(!v.name||vistos.has(v.name))continue;const p=v.points[Math.floor(v.points.length/2)],[x,y]=px(p[0],p[1]);if(x<0||x>W||y<0||y>H)continue;vistos.add(v.name);g.fillText(v.name,x-g.measureText(v.name).width/2,y)}}
 if(yo){const[x,y]=px(yo.x,yo.z);g.fillStyle='#2f8fff33';g.beginPath();g.arc(x,y,yo.r*esc,0,7);g.fill();g.fillStyle='#2f8fff';g.beginPath();g.arc(x,y,6,0,7);g.fill()}})}
/* elegir pared: la más cercana al toque */
function elegir(x,z){let m=null,d=16/esc+1.5;for(const b of cerca(x,z,90))for(let i=0;i<b.points.length;i++){const w=pared(b,i);if(w.len<1.2)continue;const ux=w.c[0]-w.a[0],uz=w.c[1]-w.a[1],t=Math.max(0,Math.min(1,((x-w.a[0])*ux+(z-w.a[1])*uz)/(w.len*w.len)));
  let e=Math.hypot(x-w.a[0]-ux*t,z-w.a[1]-uz*t);/* entre dos casas pegadas, la que mira hacia el dedo */if((x-w.a[0])*-uz+(z-w.a[1])*ux<0)e+=.3;if(e<d){d=e;m={b,i,w}}}
 $('#t0').value=0;$('#t1').value=100;sel=null;if(m){sel={id:m.b.id,cara:m.i,A:m.w.a,C:m.w.c,len:m.w.len,h:Math.max(3.4,Math.min(60,m.b.height||6)),b:m.b};tramo()}
 $('#acc').style.display=$('#tramo').style.display='';if(!sel){$('#acc').style.display=$('#tramo').style.display='none';aviso('Toca el borde de una casa para elegir su pared')}medir()}
function tramo(){let t0=+$('#t0').value/100,t1=+$('#t1').value/100;if(t1<t0+.05){t1=Math.min(1,t0+.05);t0=t1-.05}
 const en=t=>[sel.A[0]+(sel.C[0]-sel.A[0])*t,sel.A[1]+(sel.C[1]-sel.A[1])*t];sel.a=en(t0);sel.b=en(t1);sel.ancho=sel.len*(t1-t0);
 sel.clave=sel.id+':'+sel.cara+':'+Math.round(t0*100)+'-'+Math.round(t1*100);
 $('#tramoTxt').textContent=sel.ancho.toFixed(1)+' m de '+sel.len.toFixed(1)+' m';
 const hecha=paredes.get(sel.clave);aviso('Pared de '+sel.ancho.toFixed(1)+' m de ancho y '+sel.h.toFixed(1)+' m de alto'+(hecha?' · ya tiene foto (una nueva la sustituye)':''));pintar()}
$('#t0').oninput=$('#t1').oninput=()=>sel&&tramo();
const dedos=new Map();let movido=0,sep=0;
lienzo.onpointerdown=e=>{lienzo.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.offsetX,e.offsetY]);if(dedos.size===1)movido=0;else movido=99;sep=0};
lienzo.onpointermove=e=>{const p=dedos.get(e.pointerId);if(!p)return;const x=e.offsetX,y=e.offsetY;
 if(dedos.size===1){cx-=(x-p[0])/esc;cz-=(y-p[1])/esc;movido+=Math.abs(x-p[0])+Math.abs(y-p[1])}
 dedos.set(e.pointerId,[x,y]);if(dedos.size===2){const[a,b]=[...dedos.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(sep)esc=Math.max(.2,Math.min(20,esc*d/sep));sep=d}pintar()};
lienzo.onpointerup=lienzo.onpointercancel=e=>{const solo=dedos.size===1;dedos.delete(e.pointerId);sep=0;if(solo&&movido<10&&e.type==='pointerup')elegir(cx+(e.offsetX-W/2)/esc,cz+(e.offsetY-H/2)/esc)};
lienzo.onwheel=e=>{e.preventDefault();esc=Math.max(.2,Math.min(20,esc*(e.deltaY<0?1.2:1/1.2)));pintar()};
/* GPS y buscador */
let guia=null;
$('#gps').onclick=()=>{if(guia!==null){navigator.geolocation.clearWatch(guia);guia=null;yo=null;$('#gps').classList.remove('on');return pintar()}
 let primera=true;$('#gps').classList.add('on');aviso('Buscando señal GPS…');
 guia=navigator.geolocation.watchPosition(p=>{const k=111000*Math.cos(36.753*Math.PI/180);yo={x:(p.coords.longitude+5.81)*k,z:-(p.coords.latitude-36.753)*111000,r:p.coords.accuracy};
  if(primera){primera=false;cx=yo.x;cz=yo.z;esc=5;aviso('Estás en el punto azul (±'+Math.round(yo.r)+' m). Toca la pared que tienes delante.')}pintar()},()=>{aviso('No puedo leer el GPS. Busca la calle o mueve el plano.');$('#gps').classList.remove('on');guia=null},{enableHighAccuracy:true})};
const plano_=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
$('#buscar').oninput=e=>{const q=plano_(e.target.value.trim()),r=$('#res');r.innerHTML='';const vistas=new Set();if(q.length>1)for(const v of calles){if(!v.name||vistas.has(v.name)||!plano_(v.name).includes(q)||vistas.size>11)continue;vistas.add(v.name);const d=document.createElement('div');d.textContent=v.name;
  d.onclick=()=>{[cx,cz]=v.points[Math.floor(v.points.length/2)];esc=5;r.style.display='none';$('#buscar').value=v.name;$('#buscar').blur();pintar()};r.append(d)}r.style.display=vistas.size?'block':'none'};
/* ---------- galería ---------- */
const aLienzo=(fuente,max,w=fuente.width,h=fuente.height)=>{const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(fuente,0,0,c.width,c.height);return c};
const jpg=(c,q=.9)=>new Promise(ok=>c.toBlob(ok,'image/jpeg',q));
async function meter(ficheros,enElSitio){const nuevas=[];for(const f of ficheros){try{const img=await createImageBitmap(f,{imageOrientation:'from-image'}),mini=aLienzo(img,320);
   const foto={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),nombre:f.name||'foto.jpg',fecha:new Date(f.lastModified||Date.now()).toISOString(),blob:f,mini:mini.toDataURL('image/jpeg',.75),gps:enElSitio&&yo?{x:+yo.x.toFixed(1),z:+yo.z.toFixed(1),precision:Math.round(yo.r)}:null};img.close();await pon('fotos',foto);nuevas.push(foto)}
  catch(e){alert('No se ha podido guardar '+(f.name||'la foto')+': '+(e&&e.message||e))}}return nuevas}
let marcada=null;
async function galeria(){const l=(await todo('fotos')).sort((a,b)=>b.id<a.id?-1:1),d=$('#gal');d.innerHTML='';if(!l.some(f=>f.id===marcada))marcada=null;
 for(const f of l){const fig=document.createElement('figure'),n=[...paredes.values()].filter(p=>p.foto===f.id).length;fig.innerHTML='<img><figcaption></figcaption>';fig.firstChild.src=f.mini;fig.lastChild.textContent=n?'✅ en '+n+' pared'+(n>1?'es':''):'sin usar';fig.classList.toggle('sel',f.id===marcada);
  fig.onclick=()=>{marcada=f.id;d.querySelectorAll('figure').forEach(e=>e.classList.toggle('sel',e===fig))};d.append(fig)}
 $('#galTit').textContent=l.length+(l.length===1?' foto · ':' fotos · ')+paredes.size+(paredes.size===1?' pared hecha':' paredes hechas');$('#usar').style.display=sel?'':'none'}
const abrirGal=async()=>{ir('galeria');await galeria()};
$('#abrirGal').onclick=$('#deGal').onclick=abrirGal;
$('#anadir').onchange=$('#anadirArch').onchange=async e=>{await meter(e.target.files);e.target.value='';galeria()};
const desdeInput=async e=>{const l=await meter(e.target.files,e.target.id==='camara');e.target.value='';if(l.length===1&&sel)usarFoto(l[0]);else if(l.length){marcada=l[0].id;await abrirGal();if(!sel)alert('Guardadas en la galería de la app. Vuelve al plano, toca una casa y pulsa «De la app».')}};
$('#camara').onchange=$('#fichero').onchange=$('#archivos').onchange=$('#archivosTop').onchange=desdeInput;
$('#usar').onclick=async()=>{const f=marcada&&await op('fotos','readonly',s=>s.get(marcada));if(f)usarFoto(f);else alert('Toca primero una foto')};
$('#borrarFoto').onclick=async()=>{if(!marcada)return alert('Toca primero una foto');const n=[...paredes.values()].filter(p=>p.foto===marcada);
 if(!confirm(n.length?'Esta foto está puesta en '+n.length+' pared(es). ¿Borrar la foto? La pared se conserva.':'¿Borrar esta foto?'))return;await quita('fotos',marcada);marcada=null;galeria()};
/* ---------- esquinas ---------- */
const lf=$('#foto'),gf=lf.getContext('2d');let trabajo=null,vw=0,vh=0,ev=1,ox=0,oy=0,toca=-1;
async function usarFoto(f,esquinas){if(!sel)return;const img=await createImageBitmap(f.blob,{imageOrientation:'from-image'}),c=aLienzo(img,2600);img.close();
 const w=c.width,h=c.height;trabajo={foto:f,img:c,P:esquinas||[[w*.15,h*.15],[w*.85,h*.15],[w*.85,h*.85],[w*.15,h*.85]],pared:{...sel},alto:sel.h,giro:0};ir('esquinas');encajar()}
function encajar(){const r=lf.parentElement.getBoundingClientRect(),d=devicePixelRatio||1;vw=r.width;vh=r.height;lf.width=vw*d;lf.height=vh*d;lf.style.width=vw+'px';lf.style.height=vh+'px';gf.setTransform(d,0,0,d,0,0);
 ev=Math.min((vw-30)/trabajo.img.width,(vh-30)/trabajo.img.height);ox=(vw-trabajo.img.width*ev)/2;oy=(vh-trabajo.img.height*ev)/2;dibujar()}
function dibujar(){const{img,P}=trabajo;gf.clearRect(0,0,vw,vh);gf.drawImage(img,ox,oy,img.width*ev,img.height*ev);const q=P.map(p=>[ox+p[0]*ev,oy+p[1]*ev]);
 gf.strokeStyle='#ffc93c';gf.lineWidth=2;gf.beginPath();q.forEach((p,i)=>i?gf.lineTo(...p):gf.moveTo(...p));gf.closePath();gf.stroke();
 q.forEach(([x,y],i)=>{gf.fillStyle=i===toca?'#fff':'#ffc93c55';gf.beginPath();gf.arc(x,y,i===toca?4:14,0,7);gf.fill();gf.stroke();gf.fillStyle='#fff';if(i!==toca)gf.fillText(['↖','↗','↘','↙'][i],x-4,y+4)});
 if(toca>=0){/* lupa en la esquina contraria al dedo */const[x,y]=P[toca],R=62,lx=q[toca][0]>vw/2?R+8:vw-R-8,ly=R+8;gf.save();gf.beginPath();gf.arc(lx,ly,R,0,7);gf.clip();gf.fillStyle='#000';gf.fillRect(lx-R,ly-R,R*2,R*2);const z=Math.max(ev*4,.8);gf.drawImage(img,lx-x*z,ly-y*z,img.width*z,img.height*z);gf.restore();
  gf.beginPath();gf.arc(lx,ly,R,0,7);gf.moveTo(lx-12,ly);gf.lineTo(lx+12,ly);gf.moveTo(lx,ly-12);gf.lineTo(lx,ly+12);gf.stroke()}}
let desfase=[0,0];
lf.onpointerdown=e=>{let d=60;toca=-1;trabajo.P.forEach((p,i)=>{const k=Math.hypot(ox+p[0]*ev-e.offsetX,oy+p[1]*ev-e.offsetY);if(k<d){d=k;toca=i;desfase=[ox+p[0]*ev-e.offsetX,oy+p[1]*ev-e.offsetY]}});if(toca>=0){lf.setPointerCapture(e.pointerId);dibujar()}};
lf.onpointermove=e=>{if(toca<0)return;trabajo.P[toca]=[Math.max(0,Math.min(trabajo.img.width,(e.offsetX+desfase[0]-ox)/ev)),Math.max(0,Math.min(trabajo.img.height,(e.offsetY+desfase[1]-oy)/ev))];dibujar()};
lf.onpointerup=lf.onpointercancel=()=>{toca=-1;dibujar()};
/* gira la foto 90° si quedó tumbada */
$('#girar').onclick=()=>{const a=trabajo.img,c=document.createElement('canvas');c.width=a.height;c.height=a.width;const x=c.getContext('2d');x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(a,0,0);
 trabajo.img=c;trabajo.giro=(trabajo.giro+90)%360;const w=c.width,h=c.height;trabajo.P=[[w*.15,h*.15],[w*.85,h*.15],[w*.85,h*.85],[w*.15,h*.85]];encajar()};
/* ---------- enderezar (homografía) ---------- */
function resolver(A,b){const n=b.length;for(let i=0;i<n;i++){let m=i;for(let k=i+1;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[m][i]))m=k;[A[i],A[m]]=[A[m],A[i]];[b[i],b[m]]=[b[m],b[i]];
   for(let k=i+1;k<n;k++){const f=A[k][i]/A[i][i];for(let j=i;j<n;j++)A[k][j]-=f*A[i][j];b[k]-=f*b[i]}}
 const x=Array(n);for(let i=n-1;i>=0;i--){let s=b[i];for(let j=i+1;j<n;j++)s-=A[i][j]*x[j];x[i]=s/A[i][i]}return x}
function enderezar(){const{img,P,pared:w,alto}=trabajo,k=Math.min(110,2048/w.ancho,2048/alto),W2=Math.max(32,Math.round(w.ancho*k)),H2=Math.max(32,Math.round(alto*k));
 const D=[[0,0],[W2,0],[W2,H2],[0,H2]],A=[],b=[];D.forEach(([u,v],i)=>{const[x,y]=P[i];A.push([u,v,1,0,0,0,-u*x,-v*x]);b.push(x);A.push([0,0,0,u,v,1,-u*y,-v*y]);b.push(y)});
 const h=resolver(A,b),iw=img.width,ih=img.height,S=img.getContext('2d').getImageData(0,0,iw,ih).data,c=document.createElement('canvas');c.width=W2;c.height=H2;const x2=c.getContext('2d'),out=x2.createImageData(W2,H2),O=out.data;
 for(let v=0,o=0;v<H2;v++)for(let u=0;u<W2;u++,o+=4){const d=h[6]*(u+.5)+h[7]*(v+.5)+1,x=Math.max(0,Math.min(iw-1.001,(h[0]*(u+.5)+h[1]*(v+.5)+h[2])/d)),y=Math.max(0,Math.min(ih-1.001,(h[3]*(u+.5)+h[4]*(v+.5)+h[5])/d)),
   i=x|0,j=y|0,fx=x-i,fy=y-j,p=(j*iw+i)*4,q=p+iw*4;for(let n=0;n<3;n++)O[o+n]=(S[p+n]*(1-fx)+S[p+4+n]*fx)*(1-fy)+(S[q+n]*(1-fx)+S[q+4+n]*fx)*fy;O[o+3]=255}
 x2.putImageData(out,0,0);return c}
/* ---------- vista 3D ---------- */
const lv=$('#vista');let r3=null,escena,cam,ctl,plana=null,textura=null;
function preparar3d(){if(r3)return;r3=new THREE.WebGLRenderer({canvas:lv,antialias:true});r3.setPixelRatio(Math.min(devicePixelRatio,1.5));cam=new THREE.PerspectiveCamera(55,1,.3,1500);ctl=new OrbitControls(cam,lv);
 r3.setAnimationLoop(()=>{if(!$('#previa').classList.contains('on'))return;const w=lv.parentElement.clientWidth,h=lv.parentElement.clientHeight;if(lv.width!==Math.floor(w*r3.getPixelRatio())||lv.height!==Math.floor(h*r3.getPixelRatio())){r3.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}ctl.update();r3.render(escena,cam)})}
/* las casas de alrededor, en volumen sencillo */
function barrio(x,z){const e=new THREE.Scene();e.background=new THREE.Color(0x9fc4d5);e.add(new THREE.HemisphereLight(0xffffff,0x7a6a55,2));const sol=new THREE.DirectionalLight(0xffffff,1);sol.position.set(-1,2,1);e.add(sol);
 const muro=new THREE.MeshLambertMaterial({color:0xf2efe6,side:THREE.DoubleSide}),techo=new THREE.MeshLambertMaterial({color:0xb06048,side:THREE.DoubleSide});
 for(const b of cerca(x,z,90)){const P=b.points,h=Math.max(3.4,Math.min(60,b.height||6)),top=heightAt(...b.c)+h,low=Math.min(...P.map(p=>heightAt(...p)))-.5,v=[];
  P.forEach((a,i)=>{const c=P[(i+1)%P.length];v.push(a[0],low,a[1],c[0],low,c[1],c[0],top,c[1],a[0],low,a[1],c[0],top,c[1],a[0],top,a[1])});
  const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.Float32BufferAttribute(v,3));gm.computeVertexNormals();e.add(new THREE.Mesh(gm,muro));
  const t=[];for(const tr of THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[]))for(const k of tr)t.push(P[k][0],top,P[k][1]);const gt=new THREE.BufferGeometry();gt.setAttribute('position',new THREE.Float32BufferAttribute(t,3));gt.computeVertexNormals();e.add(new THREE.Mesh(gt,techo));
  e.add(new THREE.LineSegments(new THREE.EdgesGeometry(gm),new THREE.LineBasicMaterial({color:0x8a857a})))}
 /* suelo siguiendo el relieve */
 const s=new THREE.PlaneGeometry(200,200,60,60);s.rotateX(-Math.PI/2);s.translate(x,0,z);const p=s.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,heightAt(p.getX(i),p.getZ(i))-.05);s.computeVertexNormals();e.add(new THREE.Mesh(s,new THREE.MeshLambertMaterial({color:0x6f6a62})));
 return e}
const cargar=blob=>new Promise(ok=>{const u=URL.createObjectURL(blob);new THREE.TextureLoader().load(u,t=>{URL.revokeObjectURL(u);ok(t)})});
async function mostrar(w,alto,tex){preparar3d();const x=(w.a[0]+w.b[0])/2,z=(w.a[1]+w.b[1])/2;escena&&escena.traverse(o=>{o.geometry&&o.geometry.dispose()});escena=barrio(x,z);
 for(const p of paredes.values())if(p.clave!==w.clave&&Math.hypot(p.a[0]-x,p.a[1]-z)<90)escena.add(plano(THREE,p,await cargar(p.imagen),heightAt));
 textura=tex;plana=null;if(tex){plana=plano(THREE,{a:w.a,b:w.b,alto},tex,heightAt);escena.add(plana)}
 const dx=w.b[0]-w.a[0],dz=w.b[1]-w.a[1],len=Math.hypot(dx,dz),asp=Math.max(.35,(lv.parentElement.clientWidth||innerWidth)/(lv.parentElement.clientHeight||innerHeight*.7)),t=Math.tan(cam.fov*Math.PI/360),d=Math.max(6,Math.min(45,Math.max(len/(2*t*asp),alto/(2*t))*1.2)),y=heightAt(x,z);
 cam.position.set(x-dz/len*d,y+Math.max(2,alto*.7),z+dx/len*d);ctl.target.set(x,y+alto/2,z)}
async function previsualizar(){const c=enderezar();trabajo.tex=c;ir('previa');$('#preAcc').style.display=$('#altoCaja').style.display='';tapando=false;$('#tapar').classList.remove('on');
 $('#preTit').textContent='¿Cuadra? Si no, mueve las esquinas';$('#alto').value=Math.round(trabajo.alto*10);$('#altoTxt').textContent=trabajo.alto.toFixed(1)+' m';const t=new THREE.CanvasTexture(c);await mostrar(trabajo.pared,trabajo.alto,t)}
$('#enderezar').onclick=()=>{$('#enderezar').textContent='Enderezando…';setTimeout(async()=>{try{await previsualizar()}catch(e){alert('No se ha podido enderezar: '+e.message)}$('#enderezar').textContent='Enderezar y ver'},30)};
$('#retocar').onclick=()=>{volver();encajar()};
$('#alto').onchange=async e=>{trabajo.alto=e.target.value/10;await previsualizar()};
$('#alto').oninput=e=>$('#altoTxt').textContent=(e.target.value/10).toFixed(1)+' m';
/* tapar: se pixela un cuadrado donde se toque la fachada */
let tapando=false,ini=null;
$('#tapar').onclick=()=>{tapando=!tapando;$('#tapar').classList.toggle('on',tapando);ctl.enableRotate=!tapando;$('#preTit').textContent=tapando?'Toca cada cara o matrícula':'¿Cuadra? Si no, mueve las esquinas'};
lv.addEventListener('pointerdown',e=>ini=[e.offsetX,e.offsetY]);
lv.addEventListener('pointerup',e=>{if(!tapando||!plana||!ini||Math.hypot(e.offsetX-ini[0],e.offsetY-ini[1])>10)return;const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(e.offsetX/lv.clientWidth*2-1,1-e.offsetY/lv.clientHeight*2),cam);
 const h=ray.intersectObject(plana)[0];if(!h)return;const c=trabajo.tex,k=c.width/trabajo.pared.ancho,L=Math.round(.7*k),x=Math.round(h.uv.x*c.width-L/2),y=Math.round((1-h.uv.y)*c.height-L/2),m=document.createElement('canvas');m.width=m.height=4;m.getContext('2d').drawImage(c,x,y,L,L,0,0,4,4);
 const g2=c.getContext('2d');g2.imageSmoothingEnabled=false;g2.drawImage(m,0,0,4,4,x,y,L,L);textura.needsUpdate=true;(trabajo.tapado=trabajo.tapado||[]).push([x/c.width,y/c.height,L/c.width,L/c.height])});
$('#guardar').onclick=async()=>{const w=trabajo.pared,p={clave:w.clave,edificio:w.id,cara:w.cara,a:w.a.map(v=>+v.toFixed(2)),b:w.b.map(v=>+v.toFixed(2)),alto:+trabajo.alto.toFixed(2),altoModelo:w.h,foto:trabajo.foto.id,giro:trabajo.giro,esquinas:trabajo.P.map(q=>[Math.round(q[0]/trabajo.img.width*1e4)/1e4,Math.round(q[1]/trabajo.img.height*1e4)/1e4]),tapado:trabajo.tapado||[],gps:trabajo.foto.gps||null,fecha:new Date().toISOString(),imagen:await jpg(trabajo.tex,.88)};
 try{await pon('paredes',p)}catch(e){return alert('No se ha podido guardar: '+(e&&e.message||e))}paredes.set(p.clave,p);pila.length=1;ir('mapa');aviso('Guardada ✅ ('+paredes.size+' en total). Expórtalas desde la Galería.')};
/* ver en 3D la pared elegida tal como está guardada */
$('#ver3d').onclick=async()=>{const p=paredes.get(sel.clave);ir('previa');$('#preAcc').style.display=$('#altoCaja').style.display='none';$('#preTit').textContent=p?'Pared guardada':'Pared sin foto todavía';ctl&&(ctl.enableRotate=true);tapando=false;
 await mostrar(sel,p?p.alto:sel.h,p?await cargar(p.imagen):null);if(!p){const m=plano(THREE,{a:sel.a,b:sel.b,alto:sel.h},new THREE.Texture(),heightAt);m.material=new THREE.MeshBasicMaterial({color:0xffc93c});escena.add(m)}};
/* ---------- Zip (sin comprimir: las fotos ya lo están) ---------- */
const TABLA=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
const crc=u=>{let c=~0;for(let i=0;i<u.length;i++)c=TABLA[(c^u[i])&255]^(c>>>8);return(~c)>>>0};
async function zip(lista){const partes=[],dir=[];let pos=0;const te=new TextEncoder(),le=(...v)=>{const b=[];for(const[n,t]of v)for(let i=0;i<t;i++)b.push((n>>>(8*i))&255);return new Uint8Array(b)};
 for(const[nombre,dato]of lista){const u=new Uint8Array(await dato.arrayBuffer()),n=te.encode(nombre),c=crc(u);
  partes.push(le([0x04034b50,4],[20,2],[0x800,2],[0,2],[0,4],[c,4],[u.length,4],[u.length,4],[n.length,2],[0,2]),n,dato);
  dir.push(le([0x02014b50,4],[20,2],[20,2],[0x800,2],[0,2],[0,4],[c,4],[u.length,4],[u.length,4],[n.length,2],[0,2],[0,2],[0,2],[0,2],[0,4],[pos,4]),n);pos+=30+n.length+u.length}
 const tam=dir.reduce((a,x)=>a+x.length,0);return new Blob([...partes,...dir,le([0x06054b50,4],[0,4],[lista.length,2],[lista.length,2],[tam,4],[pos,4],[0,2])],{type:'application/zip'})}
$('#exportar').onclick=async()=>{const fotos=await todo('fotos');if(!paredes.size&&!fotos.length)return alert('Todavía no hay nada que exportar');const b=$('#exportar');b.textContent='Preparando…';
 try{const lista=[],info={version:1,paredes:[],fotos:[]};let n=0;
  for(const p of paredes.values()){const nombre='paredes/'+(++n)+'.jpg';lista.push([nombre,p.imagen]);const{imagen,...resto}=p;info.paredes.push({...resto,archivo:nombre})}
  const con=$('#originales').checked;for(const f of fotos){const nombre=con?'fotos/'+f.id+'.'+((f.nombre.split('.').pop()||'jpg').toLowerCase()):null;if(con)lista.push([nombre,f.blob]);info.fotos.push({id:f.id,nombre:f.nombre,fecha:f.fecha,gps:f.gps||null,archivo:nombre})}
  lista.push(['capturas.json',new Blob([JSON.stringify(info,null,1)])]);const u=URL.createObjectURL(await zip(lista)),a=document.createElement('a');a.href=u;a.download='arcos-capturas-'+new Date().toISOString().slice(0,10)+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(u),60000)}
 catch(e){alert('No se ha podido crear el Zip: '+e.message)}b.textContent='⬇ Exportar Zip'};
addEventListener('resize',()=>{if($('#mapa').classList.contains('on'))medir();if($('#esquinas').classList.contains('on'))encajar()});
medir();aviso('Busca tu calle o pulsa 📍 y toca el borde de la casa que quieras fotografiar');window.__listo=1;
window.__cap={elegir,get sel(){return sel}};
