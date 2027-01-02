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
/* 3. Lo que queda fuera de la vista se descarta por manzanas de 128 m (las celdas de visor.js) y no malla a malla: si la manzana no entra, ninguna de las
      suyas; si entra entera, todas. Y los grupos de copias vacíos no llegan a la tarjeta: three preparaba material, luces y programa para pintar cero. */
export function recortaPorCeldas(THREE){const I=THREE.InstancedMesh.prototype,F=THREE.Frustum.prototype;if(I.recortaPorCeldas)return;I.recortaPorCeldas=true;let serie=0;
 Object.defineProperty(I,'frustumCulled',{configurable:true,get(){return this.recorta_!==false||this.count===0},set(v){this.recorta_=v}});
 const pon=F.setFromProjectionMatrix,mira=F.intersectsObject;F.setFromProjectionMatrix=function(...a){this.serie_=++serie;return pon.apply(this,a)};
 const caja=(f,b)=>{let todo=2;for(const p of f.planes){const n=p.normal,a=b.min,c=b.max,X=n.x>0,Y=n.y>0,Z=n.z>0;if(n.x*(X?c.x:a.x)+n.y*(Y?c.y:a.y)+n.z*(Z?c.z:a.z)+p.constant<0)return 0;if(todo===2&&n.x*(X?a.x:c.x)+n.y*(Y?a.y:c.y)+n.z*(Z?a.z:c.z)+p.constant<0)todo=1}return todo};
 F.intersectsObject=function(o){if(o.isInstancedMesh){if(o.count===0)return false}else{const q=o.celda_;if(q){if(q.serie!==this.serie_||!q.serie){q.serie=this.serie_;q.entra=caja(this,q.b)}if(q.entra!==1)return q.entra===2}}return mira.call(this,o)}}
/* 4. Programas listos antes de hacer falta: el primer coche o la primera persona que aparece paraba el juego mientras la tarjeta preparaba su pintura.
      Al salir a la calle se piden todos de uno en uno, y la tarjeta los hace por detrás. */
export function calienta(THREE,render,escena,camara){let cola=null,n=0,hechos=0,modo=null,abierto=false;
 return{get faltan(){return cola?cola.length:0},get hechos(){return hechos},/* clase: 'aire' o 'calle'; al cambiar se repasa, porque las luces no son las mismas *//* al acabar de montar el pueblo */abre(){abierto=true;modo=null},cuadro(clase){if(!abierto)return;if(modo!==clase){modo=clase;cola=[];const ya=new Set();escena.traverse(o=>{if(!(o.isMesh||o.isPoints||o.isLine)||o.isSprite)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m)continue;const k=m.uuid+(o.isInstancedMesh?'i'+(o.instanceColor?1:0):'')+(o.isSkinnedMesh?'s':'')+(o.receiveShadow?'r':'')+(o.geometry.attributes.color?'c':'');if(ya.has(k))continue;ya.add(k);cola.push(o)}})}
   if(!cola.length||++n%2)return;const o=cola.shift(),h=o.children;if(!o.parent)return;hechos++;o.children=[];try{render.compile(o,camara,escena)}catch(e){}o.children=h}}}
/* 5. Menos basura: estas dos cuentas se hacen miles de veces por segundo y cada una dejaba listas sueltas que luego hay que recoger, con su tirón.
      clave: casilla de una rejilla en un número · enPoligono: ¿cae el punto dentro de la huella? */
export const clave=(i,j)=>(i+32768)*65536+(j+32768);
export const enPoligono=(P,x,z)=>{let r=false;for(let i=0,n=P.length,q=P[n-1];i<n;i++){const p=P[i],b=p[1],d=q[1];if((b>z)!==(d>z)&&x<(q[0]-p[0])*(z-b)/(d-b)+p[0])r=!r;q=p}return r};
