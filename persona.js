/* Muñeco del paseo: hombre o mujer con brazos y piernas articulados. Mira hacia +z, mide ~1,75 m. */
export function persona(THREE,tipo){
 const mujer=tipo==='mujer',g=new THREE.Group(),cuerpo=new THREE.Group();g.add(cuerpo);
 const mat={};const M=c=>mat[c]||(mat[c]=new THREE.MeshLambertMaterial({color:c}));
 const m=(padre,geo,c,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,M(c));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;padre.add(o);return o};
 const cil=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,12),bola=r=>new THREE.SphereGeometry(r,16,12);
 const PIEL='#e0ac85',PELO=mujer?'#5a2f1c':'#2b1d14',ARRIBA=mujer?'#c4314b':'#2f6690',ABAJO=mujer?'#2d3a55':'#3d4450',ZAPATO=mujer?'#7a3b2a':'#1f1f22';
 /* tronco, cuello y cabeza */
 m(cuerpo,cil(mujer?.13:.15,mujer?.165:.15,.2),ABAJO,0,.96,0,1,1,.72);
 m(cuerpo,cil(mujer?.17:.22,mujer?.125:.155,.46),ARRIBA,0,1.28,0,1,1,.66);
 m(cuerpo,bola(mujer?.17:.22),ARRIBA,0,1.5,0,1,.42,.66);
 if(mujer){for(const s of[-1,1])m(cuerpo,bola(.066),ARRIBA,s*.07,1.36,.085);m(cuerpo,cil(.14,.21,.26),ARRIBA,0,.96,0,1,1,.74)}
 else m(cuerpo,cil(.153,.153,.05),'#1c1c1c',0,1.05,0,1,1,.74);
 m(cuerpo,cil(.052,.06,.1),PIEL,0,1.58,0);
 m(cuerpo,bola(.125),PIEL,0,1.71,0,.94,1.08,.98);
 for(const s of[-1,1]){m(cuerpo,bola(.018),'#ffffff',s*.043,1.725,.11);m(cuerpo,bola(.01),'#2a1a10',s*.043,1.725,.126);m(cuerpo,bola(.028),PIEL,s*.12,1.71,0,.5,1,.8);m(cuerpo,new THREE.BoxGeometry(.045,.012,.012),PELO,s*.043,1.755,.118)}
 m(cuerpo,bola(.02),PIEL,0,1.695,.122,.8,1.1,1);m(cuerpo,new THREE.BoxGeometry(.05,.012,.01),'#a4453f',0,1.655,.113);
 m(cuerpo,new THREE.SphereGeometry(.134,18,10,0,Math.PI*2,0,Math.PI*.42),PELO,0,1.722,-.008,.98,1.1,1.04);
 m(cuerpo,bola(.12),PELO,0,1.73,-.04,1.04,1,.85);
 if(mujer){m(cuerpo,cil(.1,.135,.3),PELO,0,1.57,-.085,1.1,1,.55);for(const s of[-1,1])m(cuerpo,cil(.035,.028,.24),PELO,s*.118,1.63,-.01)}
 /* extremidades: cada una con dos tramos articulados */
 const extremidad=(x,y,l1,l2,r1,r2,r3,c1,c2,fin)=>{const a=new THREE.Group();a.position.set(x,y,0);cuerpo.add(a);
  m(a,bola(r1),c1,0,0,0);m(a,cil(r1,r2,l1),c1,0,-l1/2,0);const b=new THREE.Group();b.position.y=-l1;a.add(b);
  m(b,bola(r2),c2,0,0,0);m(b,cil(r2,r3,l2),c2,0,-l2/2,0);fin(b,-l2);return{a,b}};
 const pierna=s=>extremidad(s*.09,.92,.42,.42,.085,.062,.045,ABAJO,ABAJO,(b,y)=>{m(b,new THREE.BoxGeometry(.11,.08,.24),ZAPATO,0,y-.02,.05);m(b,bola(.055),ZAPATO,0,y-.02,.16,1,.72,1)});
 const brazo=s=>extremidad(s*(mujer?.205:.255),1.47,.29,.26,.06,.043,.032,ARRIBA,mujer?PIEL:ARRIBA,(b,y)=>m(b,bola(.045),PIEL,0,y-.04,0,.75,1.25,1));
 const P=[pierna(-1),pierna(1)],B=[brazo(-1),brazo(1)];
 let fase=0,mov=0;
 /* velocidad en m/s; salto de 0 a 1 mientras está en el aire, o null */
 g.userData.animar=(dt,velocidad,salto)=>{mov+=((velocidad>.1?1:0)-mov)*Math.min(1,dt*10);fase+=dt*Math.min(12,velocidad*1.6);
  if(salto!==null){const k=Math.sin(Math.PI*salto);
   P[0].a.rotation.x=-1.35*k;P[0].b.rotation.x=1.5*k;P[1].a.rotation.x=-.75*k;P[1].b.rotation.x=1.7*k;
   B.forEach((e,i)=>{e.a.rotation.x=-2*k;e.a.rotation.z=(i?1:-1)*(.08+.35*k);e.b.rotation.x=-.4*k});cuerpo.rotation.x=.22*k;cuerpo.position.y=0;return}
  P.forEach((e,i)=>{const f=fase+i*Math.PI;e.a.rotation.x=Math.sin(f)*.75*mov;e.b.rotation.x=Math.max(0,Math.cos(f+Math.PI))*1.1*mov});
  B.forEach((e,i)=>{e.a.rotation.x=Math.sin(fase+(1-i)*Math.PI)*.6*mov;e.a.rotation.z=(i?1:-1)*.08;e.b.rotation.x=-.25-.45*mov});
  cuerpo.rotation.x=.08*mov;cuerpo.position.y=Math.abs(Math.cos(fase))*.05*mov};
 g.userData.animar(0,0,null);
 return g}
