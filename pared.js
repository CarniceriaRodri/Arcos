/* Geometría común de las fachadas capturadas: la misma en la app de captura y en el visor. */
/* pared i de un edificio, de izquierda a derecha vista desde la calle (igual que en el visor) */
export function pared(b,i){const P=b.points,n=P.length;let area=0;for(let k=0;k<n;k++){const[x0,z0]=P[k],[x1,z1]=P[(k+1)%n];area+=x0*z1-x1*z0}
 let a=P[i],c=P[(i+1)%n];if(area>0)[a,c]=[c,a];return{a,c,len:Math.hypot(c[0]-a[0],c[1]-a[1])}}
/* plano con la foto, separado un poco de la pared para que no lo tapen rejas ni marcos */
export function plano(THREE,f,textura,heightAt,sale=.4){const dx=f.b[0]-f.a[0],dz=f.b[1]-f.a[1],len=Math.hypot(dx,dz),x=(f.a[0]+f.b[0])/2-dz/len*sale,z=(f.a[1]+f.b[1])/2+dx/len*sale;
 textura.colorSpace=THREE.SRGBColorSpace;textura.anisotropy=8;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(len,f.alto),Object.assign(new THREE.MeshBasicMaterial({map:textura,toneMapped:false}),{userData:{foto:true}}));
 m.position.set(x,heightAt((f.a[0]+f.b[0])/2,(f.a[1]+f.b[1])/2)+f.alto/2,z);m.rotation.y=Math.atan2(-dz,dx);return m}

/* Fachada larga y curva: la foto sigue la línea de la pared (de izquierda a derecha vista desde la calle), con el alero a nivel y el pie en la cuesta.
   f.linea: puntos de la pared · f.altos: metros de pie a alero en cada punto, medidos en la foto */
export const aleroDe=(f,heightAt)=>f.linea.reduce((s,p,i)=>s+heightAt(p[0],p[1])+f.altos[i],0)/f.linea.length;
const tramo=(f)=>{const L=[0];f.linea.forEach((p,i)=>{if(i)L.push(L[i-1]+Math.hypot(p[0]-f.linea[i-1][0],p[1]-f.linea[i-1][1]))});return L};
const enLinea=(f,L,d,sale)=>{let i=1;while(i<L.length-1&&L[i]<d)i++;const a=f.linea[i-1],b=f.linea[i],l=L[i]-L[i-1],t=(d-L[i-1])/l,ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;return[a[0]+(b[0]-a[0])*t-uz*sale,a[1]+(b[1]-a[1])*t+ux*sale]};
export function tira(THREE,f,textura,heightAt,sale=.14){const L=tramo(f),largo=L[L.length-1],alero=aleroDe(f,heightAt),pos=[],uv=[],idx=[],D=[...L];
 for(let d=1;d<largo;d++)if(!L.some(x=>Math.abs(x-d)<.25))D.push(d);D.sort((a,b)=>a-b);
 D.forEach((d,i)=>{const[x,z]=enLinea(f,L,d,sale);pos.push(x,heightAt(x,z)+.1,z,x,alero,z);uv.push(d/largo,0,d/largo,1);if(i)idx.push(2*i-2,2*i,2*i-1,2*i-1,2*i,2*i+1)});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
 textura.colorSpace=THREE.SRGBColorSpace;textura.anisotropy=8;return new THREE.Mesh(g,Object.assign(new THREE.MeshBasicMaterial({map:textura,toneMapped:false}),{userData:{foto:true}}))}
/* el edificio toma la altura de la foto y deja lisa la pared que la foto cubre */
export function prepara(f,edificios,heightAt){if(!f.linea)return;const alero=aleroDe(f,heightAt);
 for(const b of edificios)if((f.edificios||[]).includes(b.id)){const n=b.points.length,x=b.points.reduce((a,p)=>a+p[0],0)/n,z=b.points.reduce((a,p)=>a+p[1],0)/n;
  b.height=alero-.87-heightAt(x,z);b.lidar=true;b.tejado='plano';b.conFoto=f.linea}}
/* farola de fundición: [fracción de la fachada, metros desde la pared] */
export function farola(THREE,f,[s,d],heightAt){const L=tramo(f),[x,z]=enLinea(f,L,s*L[L.length-1],d),g=new THREE.Group(),negro=new THREE.MeshLambertMaterial({color:0x23262a}),luz=new THREE.MeshLambertMaterial({color:0xe9dcc0,emissive:0x5a4a2c});luz.userData.lampara=true;
 const pon=(geo,y,m=negro)=>{const o=new THREE.Mesh(geo,m);o.position.y=y;g.add(o)},c=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n);
 pon(c(.14,.2,.25),.12);pon(c(.09,.13,.9),.7);pon(c(.12,.12,.08),1.2);pon(c(.05,.07,2.5),2.45);pon(c(.24,.13,.5,4),4.02,luz);pon(c(.05,.3,.2,4),4.37);pon(c(.02,.04,.14),4.52);
 g.position.set(x,heightAt(x,z)+.3,z);return g}
