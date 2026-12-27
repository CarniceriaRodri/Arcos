/* Muñeco del paseo: hombre o mujer con cuerpo de formas suaves, cara, peinado, ropa y brazos y piernas articulados.
   Mira hacia +z y mide ~1,75 m. */
let mergeGeometries=null;
export const usarUnion=f=>mergeGeometries=f;
/* cada tramo articulado queda en una sola malla con color por vértice: ~12 dibujados en vez de ~150 */
function compactar(THREE,unir,raiz){const material=new THREE.MeshLambertMaterial({vertexColors:true});
 const ver=grupo=>{const mallas=grupo.children.filter(o=>o.isMesh);grupo.children.filter(o=>!o.isMesh).forEach(ver);if(mallas.length<2)return;
  const l=mallas.map(o=>{o.updateMatrix();let q=o.geometry.clone();if(q.index)q=q.toNonIndexed();q.applyMatrix4(o.matrix);const n=q.attributes.position.count,c=new Float32Array(n*3),k=o.material.color;
   for(let i=0;i<n;i++){c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}const h=new THREE.BufferGeometry();h.setAttribute('position',q.attributes.position);h.setAttribute('normal',q.attributes.normal);h.setAttribute('color',new THREE.BufferAttribute(c,3));return h});
  grupo.remove(...mallas);grupo.add(new THREE.Mesh(unir(l),material))};
 ver(raiz)}
export function persona(THREE,tipo,op={}){
 const L=op.ligera;
 const mujer=tipo==='mujer',g=new THREE.Group(),cuerpo=new THREE.Group();g.add(cuerpo);
 const mat={};const M=c=>mat[c]||(mat[c]=new THREE.MeshLambertMaterial({color:c}));
 const m=(padre,geo,c,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,M(c));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.receiveShadow=true;padre.add(o);return o};
 const cil=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,L?7:16),bola=r=>new THREE.SphereGeometry(r,L?8:18,L?6:14),caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
 /* sólido de revolución a partir de un perfil [radio, altura], de abajo arriba */
 const torno=pts=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),L?10:20);
 const PIEL=mujer?'#e8b894':'#d9a47e',PELO=mujer?'#6b3319':'#2b1b10',ARRIBA=op.arriba||(mujer?'#c22f4a':'#2d6a9f'),DETALLE=mujer?'#f3d9a4':'#f4f4f0',
  ABAJO=op.abajo||(mujer?'#c22f4a':'#34425c'),ZAPATO=mujer?'#8a2f22':'#4a3326',SUELA='#d8d4cc',LABIO=mujer?'#b8323c':'#9c5648';
 /* tronco: cadera, cintura, pecho y hombros en una sola superficie */
 if(mujer){m(cuerpo,torno([[0,.9],[.155,.93],[.15,1.0],[.112,1.1],[.125,1.2],[.158,1.31],[.162,1.4],[.14,1.48],[.085,1.53],[.05,1.55],[0,1.55]]),ARRIBA,0,0,0,1,1,.7);
  for(const s of[-1,1])m(cuerpo,bola(.05),ARRIBA,s*.058,1.345,.062,1.1,.95,.75);
  /* falda con vuelo y cinturón */
  if(op.montada)m(cuerpo,torno([[0,.87],[.14,.9],[.158,.97],[.118,1.08],[0,1.08]]),ABAJO,0,0,0,1,1,.76);else m(cuerpo,torno([[.235,.6],[.21,.72],[.175,.86],[.152,.96],[.118,1.08],[0,1.08]]),ABAJO,0,0,0,1,1,.76);m(cuerpo,cil(.121,.121,.045),DETALLE,0,1.09,0,1,1,.73);
  m(cuerpo,new THREE.TorusGeometry(.066,.008,6,20),'#e8c14e',0,1.5,.035,1,.8,.9).rotation.x=1.15}
 else{m(cuerpo,torno([[0,.89],[.15,.92],[.158,1.0],[.142,1.05],[0,1.05]]),ABAJO,0,0,0,1,1,.7);
  m(cuerpo,torno([[0,1.04],[.142,1.05],[.148,1.14],[.178,1.3],[.2,1.41],[.175,1.49],[.1,1.54],[.06,1.56],[0,1.56]]),ARRIBA,0,0,0,1,1,.64);
  m(cuerpo,cil(.15,.15,.045),'#1e1a17',0,1.045,0,1,1,.72);m(cuerpo,caja(.055,.035,.02),'#c9b071',0,1.045,.11);
  /* cuello de la camisa y botones */
  for(const s of[-1,1]){const c=m(cuerpo,caja(.07,.03,.02),DETALLE,s*.045,1.525,.078);c.rotation.z=s*-.5}
  for(const y of[1.45,1.37,1.29,1.21,1.13])m(cuerpo,bola(.009),DETALLE,0,y,y>1.3?.122-(y-1.29)*.14:.096+(y-1.13)*.16)}
 m(cuerpo,cil(mujer?.042:.054,mujer?.05:.064,.1),PIEL,0,1.585,0);
 /* cabeza */
 const cab=new THREE.Group();cab.position.set(0,1.71,0);cuerpo.add(cab);
 m(cab,bola(.118),PIEL,0,.005,0,.95,1.08,1);m(cab,bola(.085),PIEL,0,-.04,.022,mujer?.86:1,.9,.95);
 for(const s of[-1,1]){m(cab,bola(.02),'#fbfbf8',s*.04,.018,.104,1.15,.8,.6);m(cab,bola(.0105),mujer?'#3f6b45':'#4a3020',s*.04,.018,.116,1,1,.55);m(cab,bola(.0055),'#0d0907',s*.04,.018,.121);
  const ceja=m(cab,caja(.042,mujer?.007:.012,.012),PELO,s*.042,.052,.11);ceja.rotation.z=s*(mujer?-.12:-.03);
  m(cab,bola(.028),PIEL,s*.113,.002,-.004,.42,1,.75);if(mujer){m(cab,caja(.03,.004,.006),'#1a0f0a',s*.04,.033,.121);m(cab,bola(.012),'#e8c14e',s*.118,-.032,0)}}
 m(cab,new THREE.ConeGeometry(.018,.052,10),PIEL,0,-.008,.118).rotation.x=-.25;
 m(cab,bola(.022),LABIO,0,-.052,.099,1.15,mujer?.36:.24,.5);
 /* peinado */
 m(cab,new THREE.SphereGeometry(.128,22,12,0,Math.PI*2,0,Math.PI*.4),PELO,0,.014,-.006,.98,1.12,1.06);
 m(cab,bola(.112),PELO,0,.022,-.038,1.05,1.05,.88);
 if(mujer){m(cab,torno([[0,-.32],[.075,-.3],[.118,-.18],[.128,-.04],[.11,.04],[0,.05]]),PELO,0,0,-.066,1.12,1,.52);
  for(const s of[-1,1]){m(cab,bola(.05),PELO,s*.098,-.02,-.012,.55,1.9,.9);m(cab,bola(.045),PELO,s*.1,-.13,-.025,.6,1.7,.9)}
  const f=m(cab,bola(.075),PELO,.035,.092,.066,1.15,.45,.7);f.rotation.z=-.3}
 else{const t=m(cab,bola(.075),PELO,0,.105,.038,1.25,.55,1.05);t.rotation.x=-.2;for(const s of[-1,1])m(cab,caja(.014,.06,.035),PELO,s*.108,.008,.022)}
 /* extremidades: dos tramos con articulación */
 const extremidad=(x,y,l1,l2,r1,r2,r3,c1,c2,fin)=>{const a=new THREE.Group();a.position.set(x,y,0);cuerpo.add(a);
  m(a,bola(r1),c1,0,0,0);m(a,cil(r1,r2*1.06,l1),c1,0,-l1/2,0);const b=new THREE.Group();b.position.y=-l1;a.add(b);
  m(b,bola(r2*1.03),c2,0,0,0);m(b,cil(r2,r3,l2),c2,0,-l2/2,0);fin(b,-l2);return{a,b}};
 const pie=(b,y)=>{if(mujer){m(b,bola(.052),ZAPATO,0,y-.025,.035,.95,.65,2.1);m(b,caja(.085,.014,.2),'#3a1a12',0,y-.058,.035);m(b,cil(.044,.044,.02),ZAPATO,0,y+.015,0)}
  else{m(b,cil(.052,.058,.07),ZAPATO,0,y,0);m(b,bola(.062),ZAPATO,0,y-.028,.06,1,.68,1.85);m(b,caja(.118,.025,.245),SUELA,0,y-.066,.052)}};
 const pierna=s=>extremidad(s*(mujer?.078:.088),.92,.42,.42,mujer?.074:.086,mujer?.05:.064,mujer?.031:.048,mujer&&!op.montada?PIEL:ABAJO,mujer?PIEL:ABAJO,pie);
 const brazo=s=>extremidad(s*(mujer?.19:.228),1.46,.29,.26,mujer?.048:.064,mujer?.033:.045,mujer?.022:.031,ARRIBA,PIEL,(b,y)=>{
  m(b,bola(.036),PIEL,0,y-.035,0,.62,1.3,1);for(let k=0;k<4;k++)m(b,cil(.0085,.007,.05),PIEL,0,y-.095,-.024+k*.016);const pulgar=m(b,cil(.01,.008,.045),PIEL,-s*.012,y-.055,.034);pulgar.rotation.x=-.6;
  if(mujer)m(b,cil(.027,.027,.012),'#e8c14e',0,y+.01,0);else if(s<0){m(b,cil(.035,.035,.022),'#151515',0,y+.02,0);m(b,caja(.012,.028,.03),'#cfd6dc',-.035,y+.02,0)}});
 const P=[pierna(-1),pierna(1)],B=[brazo(-1),brazo(1)];
 let fase=0,mov=0,reposo=0;
 /* velocidad en m/s; salto de 0 a 1 mientras está en el aire, o null */
 if(!L&&mergeGeometries)compactar(THREE,mergeGeometries,g);
 g.userData.partes={cuerpo,piernas:[P[0].a,P[1].a],brazos:[B[0].a,B[1].a],rodillas:[P[0].b,P[1].b],codos:[B[0].b,B[1].b]};
 g.userData.animar=(dt,velocidad,salto)=>{mov+=((velocidad>.1?1:0)-mov)*Math.min(1,dt*10);fase+=dt*Math.min(12,velocidad*1.6);reposo+=dt;cab.rotation.y=(1-mov)*Math.sin(reposo*.7)*.18;
  if(salto!==null){const k=Math.sin(Math.PI*salto);
   P[0].a.rotation.x=-1.35*k;P[0].b.rotation.x=1.5*k;P[1].a.rotation.x=(mujer?-1.05:-.75)*k;P[1].b.rotation.x=1.7*k;
   B.forEach((e,i)=>{e.a.rotation.x=-2*k;e.a.rotation.z=(i?1:-1)*(.08+.4*k);e.b.rotation.x=-.45*k});cuerpo.rotation.x=.22*k;cuerpo.position.y=0;return}
  P.forEach((e,i)=>{const f=fase+i*Math.PI;e.a.rotation.x=Math.sin(f)*(mujer?.6:.75)*mov;e.b.rotation.x=Math.max(0,Math.cos(f+Math.PI))*1.1*mov});
  B.forEach((e,i)=>{e.a.rotation.x=Math.sin(fase+(1-i)*Math.PI)*.6*mov;e.a.rotation.z=(i?1:-1)*(mujer?.11:.07);e.b.rotation.x=-.18-.5*mov});
  cuerpo.rotation.x=.07*mov;cuerpo.position.y=Math.abs(Math.cos(fase))*.05*mov};
 g.userData.animar(0,0,null);
 return g}
