/* Motor: lo que hace que cada cuadro cueste menos procesador sin quitar nada de la escena.
   En el móvil el límite no es la tarjeta gráfica sino el procesador (30 ms de cada 33), y buena parte se iba en repasar objetos que no se mueven. */
/* 1. Posiciones: three recalcula en cada imagen la de los más de cinco mil objetos del pueblo. Aquí se entra solo en lo que se ha movido, y lo oculto
      espera a que vuelva a verse (se apunta que está pendiente, para que al mostrarse salga en su sitio). */
export function aligeraMatrices(THREE){const P=THREE.Object3D.prototype;if(P.aligerada)return;P.aligerada=true;
 const normal=P.updateMatrixWorld=function(fuerza){if(this.matrixAutoUpdate)this.updateMatrix();
  if(this.matrixWorldNeedsUpdate||fuerza){if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=false;fuerza=true}
  const H=this.children;/* un grupo de piezas fijas (calles, marcas) se repasa solo si cambia o de tarde en tarde */if(this.fijas_&&!fuerza){if(this.fijas_===H.length&&(this.espera_=(this.espera_||0)+1)<20)return;this.fijas_=H.length||1;this.espera_=0}
  for(let i=0,n=H.length;i<n;i++){const o=H[i];
   if(!fuerza&&!o.matrixAutoUpdate&&!o.matrixWorldNeedsUpdate&&o.children.length===0&&o.updateMatrixWorld===normal)continue;
   if(!o.visible){if(fuerza||o.matrixAutoUpdate)o.matrixWorldNeedsUpdate=true;continue}
   if(o.matrixWorldAutoUpdate===true||fuerza===true)o.updateMatrixWorld(fuerza)}}}
/* 2. Lo que no va a moverse nunca deja de preguntarse si se ha movido. quieto(o) lo fija con su posición actual. */
export const quieto=o=>{o.updateMatrix();o.matrixAutoUpdate=false;o.matrixWorldNeedsUpdate=true};
export const grupoFijo=g=>{if(g)g.fijas_=1};
/* en el cubo de los reflejos (256 puntos y borroso) no se distinguen rejas, rayas, aceras, matas ni personas: no se pintan ahí */
export const PASE={reflejo:false};
/* 3. Lo que queda fuera de la vista se descarta por manzanas de 128 m (las celdas de visor.js) y no malla a malla: si la manzana no entra, ninguna de las
      suyas; si entra entera, todas. Y los grupos de copias vacíos no llegan a la tarjeta: three preparaba material, luces y programa para pintar cero. */
export function recortaPorCeldas(THREE){const I=THREE.Mesh.prototype,F=THREE.Frustum.prototype;if(I.recortaPorCeldas)return;I.recortaPorCeldas=true;let serie=0;
 Object.defineProperty(I,'frustumCulled',{configurable:true,get(){return this.recorta_!==false||this.count===0||!PUERTA.abierta&&this.lista_!==this.material},set(v){this.recorta_=v}});
 const sobra=o=>{const u=o.userData,c=u.capa;return u.detalle||o.isSkinnedMesh||c===1||c>7||o.parent&&o.parent.name==='marcas'||o.isInstancedMesh&&(!u.hasta||u.hasta<200)};
 const pon=F.setFromProjectionMatrix,mira=F.intersectsObject;F.setFromProjectionMatrix=function(...a){this.serie_=++serie;return pon.apply(this,a)};
 const caja=(f,b)=>{let todo=2;for(const p of f.planes){const n=p.normal,a=b.min,c=b.max,X=n.x>0,Y=n.y>0,Z=n.z>0;if(n.x*(X?c.x:a.x)+n.y*(Y?c.y:a.y)+n.z*(Z?c.z:a.z)+p.constant<0)return 0;if(todo===2&&n.x*(X?a.x:c.x)+n.y*(Y?a.y:c.y)+n.z*(Z?a.z:c.z)+p.constant<0)todo=1}return todo};
 F.intersectsObject=function(o){if(PASE.reflejo&&sobra(o)||!PUERTA.abierta&&o.lista_!==o.material&&!listo_(o))return false;if(o.recorta_===false&&o.count!==0)return true;if(o.isInstancedMesh){if(o.count===0)return false}else{const q=o.celda_;if(q){if(q.serie!==this.serie_||!q.serie){q.serie=this.serie_;q.entra=caja(this,q.b)}if(q.entra!==1)return q.entra===2}}return mira.call(this,o)}}
/* 4. Programas listos antes de hacer falta: el primer coche o la primera persona que aparecía paraba el juego mientras la tarjeta preparaba su pintura.
      Se piden todos por adelantado, de uno en uno, y la tarjeta los hace por detrás. Y si algo nuevo asoma antes de que esté el suyo, se espera unos cuadros
      a dibujarlo en vez de pararlo todo (como mucho, segundo y medio). */
const PUERTA={abierta:true,urgentes:[],estado:new Map(),/* ¿ya se dibujó alguna vez? */tiene:()=>false};
const claveDe=(o,m)=>m.uuid+(o.isInstancedMesh?'i'+(o.instanceColor?1:0):'')+(o.isSkinnedMesh?'s':'')+(o.receiveShadow?'r':'')+(o.geometry.attributes.color?'c':'');
/* ¿se puede dibujar ya sin parar? */
const listo_=o=>{if(o.lista_===o.material)return true;const m=o.material;if(!m||Array.isArray(m)||o.isSprite){o.lista_=m;return true}const k=o.clave_&&o.clave_[0]===m?o.clave_[1]:(o.clave_=[m,claveDe(o,m)])[1],e=PUERTA.estado.get(k);
 if(e===1||e===undefined&&PUERTA.tiene(m)){PUERTA.estado.set(k,1);o.lista_=m;return true}if(e===undefined){PUERTA.estado.set(k,0);PUERTA.urgentes.push(o)}return false};
export function calienta(THREE,render,escena,camara){/* lo que se dibuja para los reflejos lleva otro programa (sin curva de color): se preparan los dos */const lienzo=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}),E=PUERTA.estado,espera=[];
 /* si la tarjeta no sabe prepararlos por detrás, pedirlos antes no ahorra nada: se queda como siempre */const puede=render.extensions.has('KHR_parallel_shader_compile')||/[?&]adelanta\b/.test(location.search);let cola=[],ronda=0,n=0,gracia=0,modo=null;
 const pide=(o,ahora)=>{if(!o.parent)return;const m=o.material,l=Array.isArray(m)?m:[m],h=o.children,R=render.getRenderTarget(),P=new Set();o.children=[];const junta=()=>{for(const q of l){const p=q&&render.properties.get(q).currentProgram;if(p)P.add(p)}};
  try{if(!o.userData.detalle&&!o.isSkinnedMesh){render.setRenderTarget(lienzo);render.compile(o,camara,escena);junta()}render.setRenderTarget(R);render.compile(o,camara,escena);junta()}catch(e){}render.setRenderTarget(R);o.children=h;
  if(!Array.isArray(m)&&m)espera.push({k:claveDe(o,m),P:[...P],t:ahora})};
 PUERTA.tiene=m=>!!render.properties.get(m).currentProgram;
 return{get faltan(){return cola.length+espera.length},
  /* antes de dibujar. clase: 'aire' o 'calle' (al cambiar se repasa todo, porque las luces no son las mismas) */
  cuadro(clase){if(!puede)return;const ahora=performance.now();if(modo!==clase){modo=clase;cola=[];gracia=3;const ya=new Set();escena.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||!o.material)return;const k=claveDe(o,o.material);if(!ya.has(k)){ya.add(k);cola.push(o);/* lo que ya se ha dibujado alguna vez no espera */const p=render.properties.get(o.material).currentProgram;if(p&&!E.has(k))E.set(k,1)}})}
   for(let i=espera.length;i--;){const e=espera[i];if(ahora-e.t>1500||ahora-e.t>90&&e.P.every(p=>p.isReady())){E.set(e.k,1);espera.splice(i,1)}}
   /* lo que se va sumando después (tiendas, gente, animales) se busca de vez en cuando */if(!cola.length&&++ronda>45){ronda=0;escena.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&o.lista_!==o.material){const k=claveDe(o,o.material);if(!E.has(k)){E.set(k,0);cola.push(o)}}})}
   const U=PUERTA.urgentes;if(U.length)for(let i=0;i<5&&U.length;i++){const o=U.shift();if(o.parent)pide(o,ahora);else E.delete(claveDe(o,o.material))}else if(cola.length&&++n%2)pide(cola.shift(),ahora);
   PUERTA.abierta=clase!=='calle'||gracia-->0},
  /* después de dibujar, o donde no se usa: sin esperas */suelta(){PUERTA.abierta=true}}}
/* 5. Menos basura: estas dos cuentas se hacen miles de veces por segundo y cada una dejaba listas sueltas que luego hay que recoger, con su tirón.
      clave: casilla de una rejilla en un número · enPoligono: ¿cae el punto dentro de la huella? */
export const clave=(i,j)=>(i+32768)*65536+(j+32768);
export const enPoligono=(P,x,z)=>{let r=false;for(let i=0,n=P.length,q=P[n-1];i<n;i++){const p=P[i],b=p[1],d=q[1];if((b>z)!==(d>z)&&x<(q[0]-p[0])*(z-b)/(d-b)+p[0])r=!r;q=p}return r};
