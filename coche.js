/* Modelos de coche (turismo, compacto, todoterreno y furgoneta). Miran hacia +z.
   Devuelve [[geometria, color|null, brillo]]; las piezas sin color toman la pintura de cada coche. */
export const TIPOS=['compacto','berlina','todoterreno','furgoneta'];
const MEDIDAS={
 compacto:{L:3.9,A:1.72,capo:.9,cintura:.93,techo:1.5,u0:.62,u1:.18,t1:-1.45,t0:-1.82,maletero:.98},
 berlina:{L:4.5,A:1.78,capo:.9,cintura:.95,techo:1.45,u0:.72,u1:.05,t1:-.98,t0:-1.55,maletero:1},
 todoterreno:{L:4.3,A:1.86,capo:1.06,cintura:1.12,techo:1.78,u0:.72,u1:.3,t1:-1.8,t0:-2.05,maletero:1.14},
 furgoneta:{L:4.6,A:1.86,capo:1.02,cintura:1.16,techo:2.08,u0:1.5,u1:.98,t1:-2.22,t0:-2.28,maletero:1.18}};
export function modelo(THREE,mergeGeometries,tipo){
 const d=MEDIDAS[tipo],f=d.L/2,A=d.A,rueda=tipo==='todoterreno'?.37:.33,eje=f-.78;
 const sin=g=>g.index?g.toNonIndexed():g,une=l=>mergeGeometries(l.map(sin));
 const caja=(an,al,la,x,y,z)=>{const g=new THREE.BoxGeometry(an,al,la);g.translate(x,y,z);return g};
 /* chapa lateral extruida: el perfil se da en [z, y] */
 const perfil=(pts,ancho,bisel=.07)=>{const s=new THREE.Shape();pts.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));
  const g=new THREE.ExtrudeGeometry(s,{depth:ancho-bisel*2,bevelEnabled:true,bevelThickness:bisel,bevelSize:bisel*.7,bevelSegments:1});g.rotateY(-Math.PI/2);g.translate(ancho/2-bisel,0,0);return g};
 const paso=z=>{const r=rueda+.07,pts=[];for(let k=0;k<=6;k++){const a=Math.PI-k*Math.PI/6;pts.push([z+Math.cos(a)*r,.34+Math.sin(a)*r])}return pts};
 const chapa=perfil([[-f,.34],...paso(-eje),...paso(eje),[f-.05,.34],[f,.55],[f-.04,d.capo-.18],[f-.22,d.capo-.06],[d.u0,d.cintura],[d.t0,d.maletero],[-f+.04,d.maletero-.08],[-f,.7]],A);
 const an=A-.16,cabina=perfil([[d.u0,d.cintura-.02],[d.u1,d.techo-.07],[d.t1,d.techo-.07],[d.t0,d.cintura-.02]],an-.03,.03);
 const techo=perfil([[d.u1+.02,d.techo-.09],[d.u1-.16,d.techo],[d.t1+.12,d.techo],[d.t1-.02,d.techo-.09]],an,.05);
 /* montantes: barras inclinadas entre la cintura y el techo */
 const barra=(x,z0,y0,z1,y1,g)=>{const l=Math.hypot(z1-z0,y1-y0),b=new THREE.BoxGeometry(.05,l,g);b.rotateX(Math.atan2(z1-z0,y1-y0));b.translate(x,(y0+y1)/2,(z0+z1)/2);return b};
 const montantes=[];for(const s of[-1,1]){const x=s*(an/2-.005),y0=d.cintura,y1=d.techo-.06;montantes.push(barra(x,d.u0,y0,d.u1,y1,.08),barra(x,d.t0,y0,d.t1,y1,tipo==='furgoneta'?.5:.14),barra(x,(d.u0+d.t0)/2,y0,(d.u1+d.t1)/2,y1,.09));
  montantes.push(caja(.2,.13,.14,s*(A/2+.07),d.cintura+.07,d.u0-.18),caja(.09,.05,.08,s*(A/2-.01),d.cintura+.03,d.u0-.18));
  for(const z of[d.u0-.75,(d.u0+d.t0)/2-.55])montantes.push(caja(.03,.045,.17,s*(A/2+.005),d.cintura-.14,z))}
 if(tipo==='furgoneta')for(const s of[-1,1])montantes.push(caja(.04,d.techo-d.cintura-.16,1.35,s*(an/2),(d.techo+d.cintura)/2-.05,d.t1+.72));
 const negro=[caja(A-.02,.2,.2,0,.43,f-.02),caja(A-.02,.2,.2,0,.43,-f+.02),caja(A*.5,.17,.04,0,.64,f+.015),caja(A-.34,.2,d.L-.5,0,.4,0)];
 for(const s of[-1,1]){negro.push(caja(.025,.07,eje*2-rueda*2-.2,s*(A/2+.005),.46,0),caja(.012,d.cintura-.52,.018,s*(A/2+.004),(d.cintura+.48)/2,(d.u0+d.t0)/2),caja(.012,d.cintura-.52,.018,s*(A/2+.004),(d.cintura+.48)/2,d.u0-.04));
  if(tipo==='todoterreno')negro.push(barra(s*(an/2-.1),d.u1-.3,d.techo+.07,d.t1+.3,d.techo+.07,.05))}
 const gomas=[],llantas=[];
 for(const x of[-1,1])for(const z of[-eje,eje]){const toro=new THREE.TorusGeometry(rueda-.085,.085,5,12);toro.rotateY(Math.PI/2);toro.translate(x*(A/2-.11),.34,z);gomas.push(toro);
  const disco=new THREE.CylinderGeometry(rueda-.14,rueda-.14,.12,10);disco.rotateZ(Math.PI/2);disco.translate(x*(A/2-.12),.34,z);gomas.push(disco);
  const aro=new THREE.TorusGeometry(rueda-.15,.018,3,12);aro.rotateY(Math.PI/2);aro.translate(x*(A/2-.045),.34,z);llantas.push(aro);
  const buje=new THREE.CylinderGeometry(.055,.055,.05,8);buje.rotateZ(Math.PI/2);buje.translate(x*(A/2-.04),.34,z);llantas.push(buje);
  for(let k=0;k<5;k++){const r=new THREE.BoxGeometry(.025,(rueda-.15)*1.9/2,.04);r.translate(0,(rueda-.15)/2,0);r.rotateX(k*Math.PI*.4);r.translate(x*(A/2-.045),.34,z);llantas.push(r)}}
 const y=d.capo-.24;
 return[
  [une([chapa,techo,...montantes]),null,70],
  [sin(cabina),'#1b2a35',120],
  [une(negro),'#17181a',0],
  [une(gomas),'#101011',0],
  [une(llantas),'#cdd2d6',90],
  [une([caja(.34,.13,.07,-A*.32,y,f-.01),caja(.34,.13,.07,A*.32,y,f-.01),caja(.5,.11,.03,0,.45,f+.09),caja(.5,.11,.03,0,.62,-f-.035)]),'#f6f4e6',60],
  [une([caja(.2,.22,.07,-A*.37,d.maletero-.2,-f-.005),caja(.2,.22,.07,A*.37,d.maletero-.2,-f-.005)]),'#b81d18',60]]}
