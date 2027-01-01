/* HLOD piloto para Murete Bajo y Mío Cid.
   Conserva las mallas originales cerca y cambia a edificios extruidos de baja geometría
   por sectores cuando todo el sector queda suficientemente lejos. */
const SECTOR=96,ENTRA=135,SALE=170,AMPLIA=115;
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
export function crearHLOD(THREE,{grupo,edificios,carreteras,heightAt,camara,mergeGeometries}){
 const calles=(carreteras||[]).filter(r=>/murete\s+bajo|mio\s+cid/i.test(claveNombre(r.name))&&Array.isArray(r.points)&&r.points.length>1);
 if(calles.length<2)return{activo:false,cuadro(){},diagnostico(){return{activo:false,motivo:'No se localizaron ambas calles'}}};
 const objetivo=(edificios||[]).filter(b=>b.points&&b.points.length>=3&&dentroDePrueba(b,calles));
 const ids=new Set(objetivo.map(b=>b.id)),sectores=new Map(),residuales=[];
 const centro=b=>{let x=0,z=0;for(const p of b.points){x+=p[0];z+=p[1]}return[x/b.points.length,z/b.points.length]};
 const idSector=(x,z)=>Math.floor(x/SECTOR)+','+Math.floor(z/SECTOR);
 for(const b of objetivo){const [x,z]=centro(b),k=idSector(x,z);let s=sectores.get(k);if(!s)sectores.set(k,s={key:k,edificios:[],box:new THREE.Box3(),detalles:new Map(),proxy:null,lejano:false});s.edificios.push(b);for(const p of b.points)s.box.expandByPoint(new THREE.Vector3(p[0],heightAt(p[0],p[1]),p[1]));s.box.expandByPoint(new THREE.Vector3(x,heightAt(x,z)+Math.max(3.2,Math.min(60,b.height||8)),z))}
 // Las casas de casas.js llegan en geometrías indexadas con geometry.userData.tramos
 // (rangos de índices), mientras addBuilding usa userData.ranges (rangos de vértices).
 // Admitimos ambos formatos y expandimos los índices al crear cada fragmento HLOD.
 const copias=[],representados=new Set(),estadistica={mallasAnalizadas:0,mallasConTramos:0,mallasConRanges:0,edificiosPorTramos:0,edificiosPorRanges:0};
 const construirGeometria=(m,segmentos,indexada)=>{
  const origen=m.geometry,attrs=origen.attributes,g=new THREE.BufferGeometry();
  let referencias=null,total=0;
  if(indexada){const ix=origen.index.array;for(const [a,b] of segmentos)total+=b-a;referencias=new Uint32Array(total);let o=0;for(const [a,b] of segmentos){referencias.set(ix.subarray(a,b),o);o+=b-a}}
  else for(const [a,b] of segmentos)total+=b-a;
  for(const [nombre,a] of Object.entries(attrs)){
   const out=new a.array.constructor(total*a.itemSize);let off=0;
   if(indexada){for(let i=0;i<referencias.length;i++){const src=referencias[i]*a.itemSize;for(let j=0;j<a.itemSize;j++)out[off++]=a.array[src+j]}}
   else for(const [ini,fin] of segmentos){const p=a.array.subarray(ini*a.itemSize,fin*a.itemSize);out.set(p,off);off+=p.length}
   g.setAttribute(nombre,new THREE.BufferAttribute(out,a.itemSize,a.normalized));
  }
  g.computeBoundingBox();g.computeBoundingSphere();return g;
 };
 for(const m of [...grupo.children]){
  if(!m.isMesh||!m.geometry?.attributes?.position)continue;
  estadistica.mallasAnalizadas++;
  const geo=m.geometry,indexada=!!geo.index,pos=geo.attributes.position;
  const tramos=Array.isArray(geo.userData.tramos)&&geo.userData.tramos.length?geo.userData.tramos:null;
  const rangos=Array.isArray(m.userData.ranges)&&m.userData.ranges.length?m.userData.ranges:null;
  if(!tramos&&!rangos)continue;
  if(tramos)estadistica.mallasConTramos++;else estadistica.mallasConRanges++;
  const total=indexada?geo.index.count:pos.count,fuentes=tramos?tramos.map(t=>[t[0],t[1],t[2]]):rangos.map((r,i)=>[r[0],i+1<rangos.length?rangos[i+1][0]:total,r[1]]).sort((a,b)=>a[0]-b[0]);
  const seleccionados=[],resto=[];
  for(const [ini,fin,b] of fuentes){
   if(!b||!ids.has(b.id)){resto.push([ini,fin]);continue}
   const [x,z]=centro(b),k=idSector(x,z);if(!sectores.has(k)){resto.push([ini,fin]);continue}
   seleccionados.push([ini,fin,k,b]);representados.add(b.id);
   if(tramos)estadistica.edificiosPorTramos++;else estadistica.edificiosPorRanges++;
  }
  if(!seleccionados.length)continue;
  if(resto.length){const g=construirGeometria(m,resto,indexada),n=new THREE.Mesh(g,m.material);n.castShadow=m.castShadow;n.receiveShadow=m.receiveShadow;n.matrix.copy(m.matrix);n.matrixAutoUpdate=false;n.userData={...m.userData,ranges:[]};copias.push(n)}
  const porSector=new Map();
  for(const [ini,fin,k] of seleccionados)(porSector.get(k)||porSector.set(k,[]).get(k)).push([ini,fin]);
  for(const [k,partes] of porSector){const s=sectores.get(k),g=construirGeometria(m,partes,indexada),n=new THREE.Mesh(g,m.material);n.castShadow=m.castShadow;n.receiveShadow=m.receiveShadow;n.matrix.copy(m.matrix);n.matrixAutoUpdate=false;n.userData.hlodDetail=true;(s.detalles.get(m.material)||s.detalles.set(m.material,[]).get(m.material)).push(n)}
  geo.dispose();m.removeFromParent();
 }
 for(const [k,s] of [...sectores]){s.edificios=s.edificios.filter(b=>representados.has(b.id));if(!s.edificios.length){sectores.delete(k);continue}s.box.makeEmpty();for(const b of s.edificios){const [x,z]=centro(b);for(const p of b.points)s.box.expandByPoint(new THREE.Vector3(p[0],heightAt(p[0],p[1]),p[1]));s.box.expandByPoint(new THREE.Vector3(x,heightAt(x,z)+Math.max(3.2,Math.min(60,b.height||8)),z))}
  const caja=new THREE.Group();caja.userData.hlod=true;
  let mallasDetalleAntes=0,mallasDetalleDespues=0;
  for(const lista of s.detalles.values()){
   const gruposAtributos=new Map();
   for(const m of lista){const firma=Object.keys(m.geometry.attributes).sort().join(',');(gruposAtributos.get(firma)||gruposAtributos.set(firma,[]).get(firma)).push(m)}
   for(const lote of gruposAtributos.values()){
    mallasDetalleAntes+=lote.length;
    let merged=null;
    if(lote.length>1&&typeof mergeGeometries==='function'){
     const geos=lote.map(m=>{const g=m.geometry.clone();g.applyMatrix4(m.matrix);return g});
     try{merged=mergeGeometries(geos,false)}catch(e){merged=null}
     for(const g of geos)g.dispose();
    }
    if(merged){
     const n=new THREE.Mesh(merged,lote[0].material);n.castShadow=n.receiveShadow=true;n.matrixAutoUpdate=false;caja.add(n);
     for(const m of lote)m.geometry.dispose();mallasDetalleDespues++;
    }else{
     for(const m of lote){caja.add(m);mallasDetalleDespues++}
    }
   }
  }
  s.mallasDetalleAntes=mallasDetalleAntes;s.mallasDetalleDespues=mallasDetalleDespues;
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
 return{activo:true,cuadro,diagnostico(){return{activo:true,calles:calles.map(r=>r.name),edificios:representados.size,edificiosCandidatos:objetivo.length,cobertura:objetivo.length?Math.round(representados.size/objetivo.length*1000)/10:0,sectores:sectores.size,detallesOcultos,proxiesVisibles,mallasDetalleAntes:[...sectores.values()].reduce((a,s)=>a+(s.mallasDetalleAntes||0),0),mallasDetalleDespues:[...sectores.values()].reduce((a,s)=>a+(s.mallasDetalleDespues||0),0),mallasAnalizadas:estadistica.mallasAnalizadas,mallasConTramos:estadistica.mallasConTramos,mallasConRanges:estadistica.mallasConRanges,edificiosPorTramos:estadistica.edificiosPorTramos,edificiosPorRanges:estadistica.edificiosPorRanges,distanciaEntrada:ENTRA,distanciaSalida:SALE,sector:SECTOR}}};
}
