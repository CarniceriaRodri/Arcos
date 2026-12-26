/* Geometría común de las fachadas capturadas: la misma en la app de captura y en el visor. */
/* pared i de un edificio, de izquierda a derecha vista desde la calle (igual que en el visor) */
export function pared(b,i){const P=b.points,n=P.length;let area=0;for(let k=0;k<n;k++){const[x0,z0]=P[k],[x1,z1]=P[(k+1)%n];area+=x0*z1-x1*z0}
 let a=P[i],c=P[(i+1)%n];if(area>0)[a,c]=[c,a];return{a,c,len:Math.hypot(c[0]-a[0],c[1]-a[1])}}
/* plano con la foto, separado un poco de la pared para que no lo tapen rejas ni marcos */
export function plano(THREE,f,textura,heightAt,sale=.4){const dx=f.b[0]-f.a[0],dz=f.b[1]-f.a[1],len=Math.hypot(dx,dz),x=(f.a[0]+f.b[0])/2-dz/len*sale,z=(f.a[1]+f.b[1])/2+dx/len*sale;
 textura.colorSpace=THREE.SRGBColorSpace;textura.anisotropy=8;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(len,f.alto),new THREE.MeshBasicMaterial({map:textura}));
 m.position.set(x,heightAt((f.a[0]+f.b[0])/2,(f.a[1]+f.b[1])/2)+f.alto/2,z);m.rotation.y=Math.atan2(-dz,dx);return m}
