/* Modelos de coche (turismo, compacto, todoterreno y furgoneta). Miran hacia +z.
   Devuelve [[geometria, color|null, brillo]]; las piezas sin color toman la pintura de cada coche. */
export const TIPOS=['compacto','berlina','todoterreno','furgoneta'];
const MEDIDAS={
 compacto:{L:3.9,A:1.72,capo:.9,cintura:.93,techo:1.5,u0:.62,u1:.18,t1:-1.45,t0:-1.82,maletero:.98},
 berlina:{L:4.5,A:1.78,capo:.9,cintura:.95,techo:1.45,u0:.72,u1:.05,t1:-.98,t0:-1.55,maletero:1},
 todoterreno:{L:4.3,A:1.86,capo:1.06,cintura:1.12,techo:1.78,u0:.72,u1:.3,t1:-1.8,t0:-2.05,maletero:1.14},
 furgoneta:{L:4.6,A:1.86,capo:1.02,cintura:1.16,techo:2.08,u0:1.5,u1:.98,t1:-2.22,t0:-2.28,maletero:1.18}};
export function modelo(THREE,mergeGeometries,tipo){
 const d=MEDIDAS[tipo],f=d.L/2,A=d.A,a=A/2,rueda=tipo==='todoterreno'?.37:.33,eje=f-.78,furgo=tipo==='furgoneta';
 const limpia=g=>{if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');return g},une=l=>mergeGeometries(l.map(limpia));
 const caja=(an,al,la,x,y,z)=>{const g=new THREE.BoxGeometry(an,al,la);g.translate(x,y,z);return g};
 /* superficie tendida entre secciones: cada sección es una lista de puntos [x,y] en una z; las normales salen suaves */
 const tender=(zs,seccion,tapas=true)=>{const S=zs.map(z=>seccion(z).map(([x,y])=>[x,y,z])),n=S[0].length,pos=[],idx=[];for(const s of S)for(const p of s)pos.push(...p);
  for(let i=0;i<S.length-1;i++)for(let k=0;k<n-1;k++){const q=i*n+k;idx.push(q,q+1,q+n,q+1,q+n+1,q+n)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();if(!tapas)return[g];
  const t=[];for(const[i,al]of[[0,true],[S.length-1,false]])for(let k=1;k<n-1;k++){const p=S[i][0],q=S[i][k],r=S[i][k+1];t.push(...p,...(al?r:q),...(al?q:r))}
  const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(t,3));h.computeVertexNormals();return[g,h]};
 const tramo=(pts,z)=>{if(z<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(z<=pts[i][0]){const[z0,y0]=pts[i-1],[z1,y1]=pts[i];return y0+(y1-y0)*(z-z0)/(z1-z0||1)}return pts[pts.length-1][1]};
 const zonas=(z0,z1,extra)=>{const l=[...extra,z0,z1];const n=Math.ceil((z1-z0)/.3);for(let i=1;i<n;i++)l.push(z0+(z1-z0)*i/n);return[...new Set(l.filter(z=>z>=z0&&z<=z1).map(z=>+z.toFixed(3)))].sort((p,q)=>p-q)};
 /* carrocería: capó, cintura y maletero; morro y cola redondeados y pasos de rueda */
 const alto=[[-f,.74],[-f+.06,d.maletero-.1],[-f+.22,d.maletero-.015],[d.t0,d.maletero],[d.u0,d.cintura],[f-.45,d.capo-.07],[f-.14,d.capo-.17],[f,.62]];
 const ancho=z=>{const e=Math.max(0,(Math.abs(z)-(f-.55))/.55);return a*(1-.17*e*e*e)};
 const bajo=z=>{let y=.3;for(const c of[-eje,eje]){const r=rueda+.08,u=Math.abs(z-c);if(u<r)y=Math.max(y,.34+Math.sqrt(r*r-u*u))}const e=Math.abs(z)-(f-.2);return e>0?y+e*.9:y};
 const arcos=[];for(const c of[-eje,eje])for(let k=0;k<=8;k++)arcos.push(c-Math.cos(k*Math.PI/8)*(rueda+.08));
 const zs=zonas(-f,f,[...arcos,...alto.map(p=>p[0])]);
 const chapa=tender(zs,z=>{const w=ancho(z),t=tramo(alto,z),b=Math.min(bajo(z),t-.12),m=b+(t-b)*.55;
  const lado=[[w*.93,b],[w*.985,b+(t-b)*.22],[w,m],[w*.975,t-.09],[w*.9,t-.02],[w*.55,t+.015],[0,t+.03]];
  return[...lado,...lado.slice(0,-1).reverse().map(([x,y])=>[-x,y])]});
 /* cabina: cristal inclinado hacia dentro y techo redondeado */
 const cubierta=[[d.t0,d.maletero+.02],[d.t1,d.techo-.05],[(d.t1+d.u1)/2,d.techo],[d.u1,d.techo-.05],[d.u0,d.cintura+.02]];
 const zc=zonas(d.t0,d.u0,cubierta.map(p=>p[0]));
 const perfil=(z,dx,dy)=>{const t=tramo(cubierta,z),y0=Math.min(d.cintura,d.maletero)-.03,h=Math.max(.02,t-y0),ab=a*.9+dx,ar=a*.9-.2*Math.min(1,h/.55)+dx;
  const lado=[[ab,y0],[ar+.03,y0+h*.82],[ar-.04,y0+h*.96+dy],[ar*.6,t+dy+.012],[0,t+dy+.025]];
  return[...lado,...lado.slice(0,-1).reverse().map(([x,y])=>[-x,y])]};
 const cristal=tender(zc,z=>perfil(z,0,0),false)[0];
 const techo=tender(zonas(d.t1-.04,d.u1+.04,[d.t1,d.u1]),z=>perfil(z,.012,.014).slice(2,7),false)[0];
 const barra=(x0,y0,z0,x1,y1,z1,g)=>{const v=new THREE.Vector3(x1-x0,y1-y0,z1-z0),b=new THREE.BoxGeometry(g,v.length(),g);b.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));b.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return b};
 const montantes=[],medio=(d.u0+d.t0)/2,arriba=(d.u1+d.t1)/2;
 /* montantes pegados al cristal: delantero, central y trasero */
 const franja=(z0,z1,de,a_)=>{montantes.push(tender(zonas(z0,z1,[d.t1,d.u1]),z=>perfil(z,.012,.01).slice(de,a_),false)[0],tender(zonas(z0,z1,[d.t1,d.u1]),z=>perfil(z,.012,.01).slice(9-a_,9-de),false)[0])};
 franja(d.u1,d.u0,1,4);franja(d.t0,d.t1,1,4);franja(medio-.05,medio+.05,0,4);if(furgo)franja(d.t1,d.t1+1.4,0,4);
 for(const s of[-1,1]){const esp=new THREE.SphereGeometry(.11,10,8);esp.scale(1,.7,.65);esp.translate(s*(a+.09),d.cintura+.06,d.u0-.16);montantes.push(esp,caja(.1,.035,.06,s*a,d.cintura+.02,d.u0-.16))}
 /* detalles negros: bajos, parachoques, rejilla, juntas de puertas y pasos de rueda */
 const negro=[caja(A-.42,.2,d.L-.5,0,.4,0),caja(A*.42,.13,.05,0,.6,f-.005),caja(A*.66,.09,.06,0,.43,f-.06),caja(A*.72,.11,.06,0,.5,-f+.03)];
 for(const k of[-1,1])negro.push(caja(A*.36,.012,.02,0,.6+k*.03,f+.022));
 for(const s of[-1,1]){negro.push(caja(.02,.08,eje*2-rueda*2-.16,s*(a-.012),.36,0));
  for(const z of[d.u0-.03,medio,d.t0+.14])negro.push(caja(.008,d.cintura-.5,.012,s*(a+.001),(d.cintura+.46)/2,z));
  for(const c of[-eje,eje]){const p=new THREE.TorusGeometry(rueda+.085,.022,5,14,Math.PI);p.rotateY(Math.PI/2);p.translate(s*(a-.02),.34,c);negro.push(p)}
  for(const z of[d.u0-.62,medio-.5])negro.push(caja(.03,.035,.16,s*(a+.008),d.cintura-.13,z));
  if(tipo==='todoterreno')negro.push(barra(s*(a*.9-.24),d.techo+.06,d.u1-.2,s*(a*.9-.24),d.techo+.06,d.t1+.2,.04))}
 const gomas=[],llantas=[],ancha=(g,x,z)=>{g.rotateZ(Math.PI/2);g.translate(x,.34,z);return g};
 for(const x of[-1,1])for(const z of[-eje,eje]){const X=x*(a-.12);
  /* neumático de perfil redondeado y llanta de cinco radios dobles */
  const r=rueda,neu=new THREE.LatheGeometry([[r-.11,-.1],[r-.04,-.11],[r,-.075],[r,.075],[r-.04,.11],[r-.11,.1]].map(p=>new THREE.Vector2(p[0],p[1])),18);gomas.push(ancha(neu,X,z),ancha(new THREE.CylinderGeometry(r-.1,r-.1,.1,16),X,z));
  const aro=new THREE.TorusGeometry(r-.12,.022,6,20);aro.rotateY(Math.PI/2);aro.translate(x*(a-.035),.34,z);llantas.push(aro,ancha(new THREE.CylinderGeometry(.065,.065,.06,10),x*(a-.04),z));
  for(let k=0;k<5;k++)for(const q of[-.11,.11]){const rad=new THREE.BoxGeometry(.022,r-.14,.026);rad.translate(0,(r-.14)/2,0);rad.rotateX(k*Math.PI*.4+q);rad.translate(x*(a-.045),.34,z);llantas.push(rad)}}
 const faro=(x,y,z,sx)=>{const g=new THREE.SphereGeometry(.1,10,8);g.scale(sx,.6,.45);g.translate(x,y,z);return g},y=d.capo-.27;
 const luces=[faro(-a*.62,y,f-.05,1.7),faro(a*.62,y,f-.05,1.7),caja(.46,.1,.02,0,.46,f-.015),caja(.46,.1,.02,0,.66,-f-.012)];
 const pilotos=[];for(const s of[-1,1])pilotos.push(furgo?caja(.1,.5,.05,s*a*.74,d.maletero-.1,-f+.035):faro(s*a*.62,d.maletero-.22,-f+.035,1.6));
 return[
  [une([...chapa,techo,...montantes]),null,245],
  [limpia(cristal),'#1d2f3c',1250],
  [une(negro),'#17181a',8],
  [une(gomas),'#111112',4],
  [une(llantas),'#d5dade',110],
  [une(luces),'#f6f4e6',120],
  [une(pilotos),'#b81d18',90]]}
