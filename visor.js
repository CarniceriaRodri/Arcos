/* Dibujar solo lo que se ve. Tres filtros, del más barato al más listo:
   1. Lo que queda fuera de la vista lo descarta la tarjeta malla a malla (todo va por celdas de 128 m).
   2. Distancia y tamaño, unas cuantas veces por segundo: nada de rejas a 200 m ni terreno fino al otro lado del pueblo.
   3. Tapado: en una calle estrecha las casas de delante esconden medio pueblo. Se le pregunta a la tarjeta si asoma la caja de cada celda lejana
      (consulta de oclusión de WebGL 2) y, si no asoma, no se dibuja. La respuesta llega uno o dos cuadros después, sin parar nada. */
const TOPE={0:420,1:260,8:150,9:220,10:150};/* metros a los que se dejan de pintar aceras, bordillos, líneas, franjas y señales del suelo */
const CELDA=128,LIBRE=105,HOLGURA=5,TANDA=30;
export function visor(THREE,{escena,grupos,terreno,camara,luz}){const c=new THREE.Vector3(),lejos_=new Set(),tapado_=new Set();let fijos=[],tRepaso=-1e9,tVista=-1e9,antes=null;
 const ve=o=>{if(o.cerca){const no=tapado_.has(o);o.cerca.visible=!!o.dentro&&!no;o.lejos.visible=!o.dentro&&!no;return}o.visible=!lejos_.has(o)&&!tapado_.has(o)};
 /* ---- celdas tapadas ---- */
 let celdas=new Map(),orden=[],turno=0,gl=null,puede=null,sinTapar=false;const vivas=new Set(),libres=[],diag={emitidas:0,finalizadas:0,positivas:0,negativas:0,fueraFrustum:0,cerca:0},grupo=new THREE.Group();grupo.matrixAutoUpdate=false;escena.add(grupo);
 const cubo=new THREE.BoxGeometry(1,1,1),nada=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false});for(const k of['uv','normal'])cubo.deleteAttribute(k);
 const abre=q=>{const m=new THREE.Mesh(cubo,nada);m.layers.set(6);m.renderOrder=800;m.visible=false;m.matrixAutoUpdate=false;m.userData.oculta=true;m.onBeforeRender=()=>{q.empieza=true;q.q=libres.pop()||gl.createQuery();gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE,q.q);diag.emitidas++};m.onAfterRender=()=>{gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE);vivas.add(q);diag.finalizadas++};grupo.add(m);return m};
 const suelta=q=>{if(q.fuera){q.fuera=false;for(const o of q.l){tapado_.delete(o);ve(o)}}q.no=0},esconde=q=>{if(!q.fuera){q.fuera=true;for(const o of q.l){tapado_.add(o);ve(o)}}};
 function agrupa(){const M=new Map(),b=new THREE.Box3();const mete=(k,o,caja)=>{let q=M.get(k);if(!q){const v=celdas.get(k);M.set(k,q={b:new THREE.Box3(),l:[],no:v?v.no:0,fuera:v?v.fuera:false,m:v&&v.m,q:v?v.q:null,k});if(v&&vivas.delete(v))vivas.add(q);if(v)v.heredada=true}q.b.union(caja);q.l.push(o)};
  for(const o of fijos){if(o.isInstancedMesh||o.userData.detalle)continue;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();b.copy(g.boundingBox);if(!g.userData.ligera)b.applyMatrix4(o.matrixWorld);b.getCenter(c);if(b.max.x-b.min.x>400||b.max.z-b.min.z>400)continue;mete(Math.floor(c.x/CELDA)+','+Math.floor(c.z/CELDA),o,b)}
  terreno().forEach((s,i)=>{for(const m of[s.cerca,s.lejos]){if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()}mete('t'+i,s,s.lejos.geometry.boundingBox)});
  for(const[k,v]of celdas)if(!v.heredada){if(v.m)grupo.remove(v.m);suelta(v)}
  for(const q of M.values()){q.b.expandByScalar(HOLGURA);q.m=q.m||null;if(q.m)grupo.remove(q.m);q.m=abre(q);q.b.getCenter(q.m.position);q.b.getSize(q.m.scale);q.m.updateMatrix();q.m.matrixWorld.copy(q.m.matrix);if(q.fuera)for(const o of q.l){tapado_.add(o);ve(o)}}
  celdas=M;orden=[...M.values()]}
 const libre=()=>{for(const q of orden){suelta(q);if(q.m)q.m.visible=false}};
 const cono=new THREE.Frustum(),pv=new THREE.Matrix4();
 function mide(ojo){pv.multiplyMatrices(camara.projectionMatrix,camara.matrixWorldInverse);cono.setFromProjectionMatrix(pv);/* respuestas que hayan llegado */
  for(const q of vivas){if(!gl.getQueryParameter(q.q,gl.QUERY_RESULT_AVAILABLE))continue;vivas.delete(q);const asoma=gl.getQueryParameter(q.q,gl.QUERY_RESULT);libres.push(q.q);q.q=null;if(asoma){diag.positivas++;suelta(q)}else{diag.negativas++;if(++q.no>=2)esconde(q)}}
  for(const q of orden){if(q.m.visible){q.m.visible=false;/* se pidió y ni se dibujó: está fuera de la vista. Se deja lista para cuando se gire */if(!q.empieza)suelta(q)}q.empieza=false}
  const de=turno,N=orden.length;let n=0;for(let i=0;i<N&&n<TANDA;i++){const q=orden[(de+i)%N];turno=(de+i+1)%N;if(q.q)continue;if(q.b.distanceToPoint(ojo)<LIBRE){diag.cerca++;suelta(q);continue}/* detrás de la cámara ni se pregunta */if(!cono.intersectsBox(q.b)){diag.fueraFrustum++;suelta(q);continue}q.m.visible=true;n++}}
 const repasar=()=>{fijos=[];for(const g of[escena,...grupos])for(const o of g.children){const m=o.material;if(!o.isMesh||(o.isInstancedMesh&&!o.userData.hasta)||o.isSkinnedMesh||!m||Array.isArray(m)||m.depthTest===false||o.userData.cielo||o.userData.pies||o.userData.terreno||o.userData.detalle)continue;if(!o.visible&&!lejos_.has(o)&&!tapado_.has(o))continue;if(o.isInstancedMesh){if(!o.boundingSphere)o.computeBoundingSphere()}else if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();fijos.push(o)}for(const S of[lejos_,tapado_])for(const o of S)if(!o.parent&&!o.cerca)S.delete(o)};
 return{get tapados(){return lejos_.size},get ocultas(){return orden.filter(q=>q.fuera).length},get celdas(){return orden.length},get fijos(){return fijos.length},diagnostico(){return{webgl2:puede,celdas:orden.length,fijos:fijos.length,pendientes:vivas.size,emitidas:diag.emitidas,finalizadas:diag.finalizadas,positivas:diag.positivas,negativas:diag.negativas,fueraFrustum:diag.fueraFrustum,cerca:diag.cerca,mallasTapadas:tapado_.size,mallasDistancia:lejos_.size}},
  /* false: se dibuja todo lo que cae en la vista, aunque lo tapen (para comparar en el panel técnico) */
  oclusion(v){if(v===undefined)return !sinTapar;sinTapar=!v;if(!v)libre();return v},
  /* todo visible otra vez, antes de juntar mallas */
  destapar(){libre();for(const o of lejos_)o.visible=true;lejos_.clear();tapado_.clear();for(const q of orden)q.fuera=false;tRepaso=tVista=-1e9},
  cuadro(t,ojo,andando,exigente,renderer){
   if(puede===null&&renderer){gl=renderer.getContext();puede=renderer.capabilities.isWebGL2&&typeof gl.createQuery==='function';camara.layers.enable(6)}
   if(andando&&puede&&!sinTapar&&orden.length)mide(ojo);
   if(t-tVista<200&&antes===andando)return;tVista=t;if(t-tRepaso>3500||t<tRepaso){tRepaso=t;repasar();if(andando)agrupa()}if(andando&&antes!==andando&&!orden.length)agrupa();antes=andando;
   const R=andando?95:240;for(const s of terreno()){const d=Math.hypot(s.e.center.x-ojo.x,s.e.center.z-ojo.z,andando?0:s.e.center.y-ojo.y)-s.e.radius,cerca=d<(s.dentro?R*1.15:R)*(andando&&exigente?.6:1),no=tapado_.has(s);s.dentro=cerca;s.cerca.visible=cerca&&!no;s.lejos.visible=!cerca&&!no;/* desde el aire los tajos dan sombra; a pie no llega al recuadro */s.cerca.castShadow=s.lejos.castShadow=!andando}
   if(!andando){libre();for(const o of lejos_)o.visible=true;lejos_.clear();return}
   const minimo=exigente?.009:.0055;for(const o of fijos){const b=o.isInstancedMesh?o.boundingSphere:o.geometry.boundingSphere;c.copy(b.center);if(!o.geometry.userData.ligera&&(o.position.x||o.position.y||o.position.z||o.rotation.y))c.applyMatrix4(o.matrixWorld);const d=Math.max(1,c.distanceTo(ojo)-b.radius),tope=o.userData.hasta||TOPE[o.userData.capa],lejos=b.radius/d<minimo||(tope!==undefined&&d>tope*(exigente?.65:1));
    if(lejos!==lejos_.has(o)){lejos?lejos_.add(o):lejos_.delete(o);ve(o)}}}}}
