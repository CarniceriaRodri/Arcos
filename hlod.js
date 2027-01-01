/* HLOD piloto para Murete Bajo y Mío Cid.
   Conserva las mallas originales cerca y cambia a edificios extruidos de baja geometría
   por sectores cuando todo el sector queda suficientemente lejos. */
const SECTOR=128,ENTRA=150,SALE=185,AMPLIA=115;
const PAREDES=[0xf7f3ea,0xffffff,0xf1ebdd,0xe9dfca];
const ROJOS=[0xb5423a,0xa4503a,0xb86a4a,0x9a4a35];
const claveNombre=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function distanciaSegmento(px,pz,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((px-a[0])*dx+(pz-a[1])*dz)/l)):0;return Math.hypot(px-a[0]-dx*t,pz-a[1]-dz*t)}
function dentroDePrueba(b,calles){
 let x=0,z=0;for(const p of b.points){x+=p[0];z+=p[1]}x/=b.points.length;z/=b.points.length;
 for(const r of calles)for(let i=1;i<r.points.length;i++)if(distanciaSegmento(x,z,r.points[i-1],r.points[i])<=AMPLIA)return true;
 return false;
}
function colorHex(v,fallback){try{if(typeof v==='number')return v;if(typeof v==='string'&&/^#?[0-9a-f]{6}$/i.test(v))return parseInt(v.replace('#',''),16)}catch(e){}return fallback}
export function crearHLOD(THREE,{grupo,edificios,carreteras,heightAt,camara}){
 const calles=(carreteras||[]).filter(r=>/murete\s+bajo|mio\s+cid/i.test(claveNombre(r.name))&&Array.isArray(r.points)&&r.points.length>1);
 if(calles.length<2)return{activo:false,cuadro(){},diagnostico(){return{activo:false,motivo:'No se localizaron ambas calles'}}};
 const objetivo=(edificios||[]).filter(b=>b.points&&b.points.length>=3&&dentroDePrueba(b,calles));
 const ids=new Set(objetivo.map(b=>b.id)),sectores=new Map(),residuales=[];
 const centro=b=>{let x=0,z=0;for(const p of b.points){x+=p[0];z+=p[1]}return[x/b.points.length,z/b.points.length]};
 const idSector=(x,z)=>Math.floor(x/SECTOR)+','+Math.floor(z/SECTOR);
 for(const b of objetivo){const [x,z]=centro(b),k=idSector(x,z);let s=sectores.get(k);if(!s)sectores.set(k,s={key:k,edificios:[],box:new THREE.Box3(),detalles:new Map(),proxy:null,lejano:false});s.edificios.push(b);for(const p of b.points)s.box.expandByPoint(new THREE.Vector3(p[0],heightAt(p[0],p[1]),p[1]));s.box.expandByPoint(new THREE.Vector3(x,heightAt(x,z)+Math.max(3.2,Math.min(60,b.height||8)),z))}
 // Separar rangos de las mallas actuales sin perder atributos ni materiales.
 const copias=[],representados=new Set();
 for(const m of [...grupo.children]){
  if(!m.isMesh||!Array.isArray(m.userData.ranges)||!m.userData.ranges.length)continue;
  const pos=m.geometry.attributes.position;if(!pos)continue;
  const rangos=m.userData.ranges.slice().sort((a,b)=>a[0]-b[0]),grupos=new Map(),resto=[];
  for(let i=0;i<rangos.length;i++){const [ini,b]=rangos[i],fin=i+1<rangos.length?rangos[i+1][0]:pos.count;if(!ids.has(b.id)){resto.push([ini,fin]);continue}const [x,z]=centro(b),k=idSector(x,z);(grupos.get(k)||grupos.set(k,[]).get(k)).push([ini,fin])}
  if(!grupos.size)continue;
  const crearGeometria=tramos=>{const g=new THREE.BufferGeometry();for(const [nombre,a]of Object.entries(m.geometry.attributes)){const partes=[];for(const [ini,fin]of tramos)partes.push(a.array.slice(ini*a.itemSize,fin*a.itemSize));const n=partes.reduce((v,p)=>v+p.length,0),out=new a.array.constructor(n);let off=0;for(const p of partes){out.set(p,off);off+=p.length}g.setAttribute(nombre,new THREE.BufferAttribute(out,a.itemSize,a.normalized))}g.computeBoundingBox();g.computeBoundingSphere();return g};
  if(resto.length){const g=crearGeometria(resto),n=new THREE.Mesh(g,m.material);n.castShadow=m.castShadow;n.receiveShadow=m.receiveShadow;n.userData={...m.userData,ranges:[]};copias.push(n)}
  for(const [k,tramos]of grupos){representados.add(rangos.find(r=>ids.has(r[1].id)&&idSector(...centro(r[1]))===k)?.[1]?.id);const s=sectores.get(k),g=crearGeometria(tramos),n=new THREE.Mesh(g,m.material);n.castShadow=m.castShadow;n.receiveShadow=m.receiveShadow;n.userData.hlodDetail=true;(s.detalles.get(m.material)||s.detalles.set(m.material,[]).get(m.material)).push(n)}
  m.geometry.dispose();m.removeFromParent();
 }
 for(const [k,s] of [...sectores]){s.edificios=s.edificios.filter(b=>representados.has(b.id));if(!s.edificios.length){sectores.delete(k);continue}s.box.makeEmpty();for(const b of s.edificios){const [x,z]=centro(b);for(const p of b.points)s.box.expandByPoint(new THREE.Vector3(p[0],heightAt(p[0],p[1]),p[1]));s.box.expandByPoint(new THREE.Vector3(x,heightAt(x,z)+Math.max(3.2,Math.min(60,b.height||8)),z))}
  const caja=new THREE.Group();caja.userData.hlod=true;
  for(const lista of s.detalles.values()){if(lista.length===1)caja.add(lista[0]);else{const geos=lista.map(m=>m.geometry);let merged=null;try{merged=THREE.BufferGeometryUtils?.mergeGeometries?.(geos,false)}catch(e){}if(merged){const n=new THREE.Mesh(merged,lista[0].material);n.castShadow=n.receiveShadow=true;caja.add(n);for(const m of lista)m.geometry.dispose()}else for(const m of lista)caja.add(m)}}
  // Proxy 3D de baja densidad: un perímetro de muros y una cubierta triangulada por edificio.
  const vertices=[],colores=[];
  const vert=(p,c)=>{vertices.push(p[0],p[1],p[2]);colores.push(c.r,c.g,c.b)};
  for(const b of s.edificios){const P=b.points,n=P.length,[cx,cz]=centro(b),gy=heightAt(cx,cz),h=Math.max(3.2,Math.min(60,b.height||8)),top=gy+h,seed=[...String(b.id)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7),wall=new THREE.Color(PAREDES[seed%PAREDES.length]),roof=new THREE.Color(colorHex(b.roof,ROJOS[seed%ROJOS.length]));
   for(let i=0;i<n;i++){const a=P[i],d=P[(i+1)%n],y0=heightAt(a[0],a[1]),y1=heightAt(d[0],d[1]),A=[a[0],y0,a[1]],B=[d[0],y1,d[1]],C=[d[0],top,d[1]],D=[a[0],top,a[1]];for(const q of[A,B,C,A,C,D])vert(q,wall)}
   const pts=P.map(p=>new THREE.Vector2(p[0],p[1]));for(const tri of THREE.ShapeUtils.triangulateShape(pts,[])){for(const j of tri){const p=P[j];vert([p[0],top,p[1]],roof)}}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colores,3));geo.computeVertexNormals();
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});s.proxy=new THREE.Mesh(geo,mat);s.proxy.frustumCulled=true;s.proxy.visible=false;s.proxy.userData.hlodProxy=true;caja.add(s.proxy);
  s.detailGroup=caja;caja.position.set(0,0,0);grupo.add(caja);
 }
 for(const m of copias)grupo.add(m);
 let ultimo=0,detallesOcultos=0,proxiesVisibles=0;
 function cuadro(pos=camara.position){const ahora=performance.now();if(ahora-ultimo<150)return;ultimo=ahora;detallesOcultos=0;proxiesVisibles=0;
  for(const s of sectores.values()){const d=s.box.distanceToPoint(pos);if(!s.lejano&&d>SALE)s.lejano=true;else if(s.lejano&&d<ENTRA)s.lejano=false;
   for(const o of s.detailGroup.children)if(o!==s.proxy){o.visible=!s.lejano;if(s.lejano)detallesOcultos++}
   s.proxy.visible=s.lejano;if(s.lejano)proxiesVisibles++;
  }
 }
 return{activo:true,cuadro,diagnostico(){return{activo:true,calles:calles.map(r=>r.name),edificios:representados.size,edificiosCandidatos:objetivo.length,sectores:sectores.size,detallesOcultos,proxiesVisibles,distanciaEntrada:ENTRA,distanciaSalida:SALE,sector:SECTOR}}};
}
