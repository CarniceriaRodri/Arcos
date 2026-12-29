/* Geometría ligera: lo mismo que se ve, con la mitad o menos de memoria y de vértices.
   - Cada cara plana comparte sus esquinas (índices) en vez de repetirlas.
   - Las normales ocupan 4 bytes en lugar de 12 y el color 4 en lugar de 6 a 12: se guarda su raíz cuadrada y el sombreador la eleva (así no hay saltos en lo oscuro).
   - Lo que la tarjeta ya tiene y no hace falta para tocar las casas se suelta de la memoria del móvil. */
export const raiz=v=>Math.max(0,Math.min(255,Math.round(Math.sqrt(Math.max(0,v))*255)));
const suelta=function(){this.array=null};
/* quien vuelva a necesitar la memoria (al perder y recuperar la pantalla) recarga la página: ver salud.js */
const fijo=(THREE,a,n,norm)=>{const t=new THREE.BufferAttribute(a,n,norm);t.onUpload(suelta);return t};
export function geometria(THREE,{pos,nor,col,ind,suelo=false}){const g=new THREE.BufferGeometry(),n=pos.length/3;
 const P=new THREE.BufferAttribute(pos,3);g.setAttribute('position',P);g.setAttribute('normal',fijo(THREE,nor,4,true));if(col)g.setAttribute('color',fijo(THREE,col,4,true));
 const I=new THREE.BufferAttribute(n>65535?new Uint32Array(ind):new Uint16Array(ind),1);g.setIndex(I);g.computeBoundingBox();g.boundingSphere=g.boundingBox.getBoundingSphere(new THREE.Sphere());g.userData.troceada=true;g.userData.ligera=true;if(suelo){P.onUpload(suelta);I.onUpload(suelta)}return g}
/* material con el color por vértice en raíz */
export const conRaiz=m=>{m.userData.raiz=true;m.vertexColors=true;return m};
/* Junta listas de triángulos sueltos [{pos:[x,y,z…],c:[r,g,b] en 0..1 lineal, tramos:[[vértice final, casa]…]}] en una malla.
   Los triángulos vienen de dos en dos (cuadros): si dos seguidos comparten lado y plano, salen con 4 vértices. */
export function junta(THREE,listas){let N=0;for(const l of listas)N+=l.pos.length/3;
 const pos=new Float32Array(N*3),nor=new Int8Array(N*4),col=new Uint8Array(N*4),ind=new Uint32Array(N),tramos=[];let v=0,k=0;
 for(const l of listas){const p=l.pos,r=raiz(l.c[0]),gg=raiz(l.c[1]),b=raiz(l.c[2]),T=l.tramos;let q=0,ini=k;
  const pon=(i,nx,ny,nz)=>{const o=v*3,w=v*4;pos[o]=p[i];pos[o+1]=p[i+1];pos[o+2]=p[i+2];nor[w]=nx;nor[w+1]=ny;nor[w+2]=nz;col[w]=r;col[w+1]=gg;col[w+2]=b;col[w+3]=255;return v++};
  const cierra=n=>{while(T&&q<T.length&&n>=T[q][0]){if(k>ini)tramos.push([ini,k,T[q][1]]);ini=k;q++}};
  for(let i=0;i<p.length;){
   const ax=p[i+3]-p[i],ay=p[i+4]-p[i+1],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],by=p[i+7]-p[i+1],bz=p[i+8]-p[i+2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const L=Math.hypot(nx,ny,nz)||1;nx=Math.round(nx/L*127);ny=Math.round(ny/L*127);nz=Math.round(nz/L*127);
   const A=pon(i,nx,ny,nz),B=pon(i+3,nx,ny,nz),C=pon(i+6,nx,ny,nz);ind[k++]=A;ind[k++]=B;ind[k++]=C;i+=9;cierra(i/3);
   if(i<p.length&&p[i]===p[i-9]&&p[i+1]===p[i-8]&&p[i+2]===p[i-7]&&p[i+3]===p[i-3]&&p[i+4]===p[i-2]&&p[i+5]===p[i-1]){
    const cx=p[i+6]-p[i],cy=p[i+7]-p[i+1],cz=p[i+8]-p[i+2];let mx=by*cz-bz*cy,my=bz*cx-bx*cz,mz=bx*cy-by*cx;const M=Math.hypot(mx,my,mz)||1;
    if(Math.abs(mx/M*127-nx)<1.5&&Math.abs(my/M*127-ny)<1.5&&Math.abs(mz/M*127-nz)<1.5){const D=pon(i+6,nx,ny,nz);ind[k++]=A;ind[k++]=C;ind[k++]=D;i+=9;cierra(i/3)}}}
  if(k>ini&&T&&T.length)tramos.push([ini,k,T[T.length-1][1]])}
 const g=geometria(THREE,{pos:pos.slice(0,v*3),nor:nor.slice(0,v*4),col:col.slice(0,v*4),ind:ind.subarray(0,k)});if(tramos.length)g.userData.tramos=tramos;return g}
/* ---- tocar las casas: caja de la celda → caja de cada casa → triángulos. No hay que mirar los cientos de miles del pueblo ---- */
function cajas(g){const T=g.userData.tramos,P=g.attributes.position.array,I=g.userData.orden||g.index.array,C=new Float32Array(T.length*6);
 T.forEach(([a,b],t)=>{let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(let i=a;i<b;i++){const o=I[i]*3,x=P[o],y=P[o+1],z=P[o+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}C.set([x0,y0,z0,x1,y1,z1],t*6)});return g.userData.cajas=C}
/* mallas hechas aparte (Bulería, San Pedro…): sus triángulos, en grupos de 40 */
function prepara(o){const g=o.geometry,p=g.attributes.position;if(!o.isMesh||o.isInstancedMesh||!p||!p.array||p.isInterleavedBufferAttribute||o.position.lengthSq()||o.rotation.x||o.rotation.y||o.rotation.z||o.parent&&o.parent.position.lengthSq())return false;const n=(g.index||p).count,I=g.index?g.index.array:Uint32Array.from({length:n},(_,i)=>i),T=[],R=o.userData.ranges||[];let r=0;for(let a=0;a<n;){while(r<R.length&&a>=R[r][0])r++;const z=Math.min(n,a+120,r<R.length?R[r][0]:n);T.push([a,z,R[r]&&R[r][1]]);a=z}if(!g.boundingBox)g.computeBoundingBox();g.userData.orden=I;g.userData.tramos=T;return true}
export function apunta(THREE,mallas,raycaster){const{origin:o,direction:d}=raycaster.ray,cerca=raycaster.near,lejos=raycaster.far,ix=1/d.x,iy=1/d.y,iz=1/d.z;let mejor=lejos,hit=null;const otras=[];
 const entra=(x0,y0,z0,x1,y1,z1)=>{let a=(x0-o.x)*ix,b=(x1-o.x)*ix,m=Math.min(a,b),M=Math.max(a,b);a=(y0-o.y)*iy;b=(y1-o.y)*iy;m=Math.max(m,Math.min(a,b));M=Math.min(M,Math.max(a,b));a=(z0-o.z)*iz;b=(z1-o.z)*iz;m=Math.max(m,Math.min(a,b));M=Math.min(M,Math.max(a,b));return M>=Math.max(m,cerca)?Math.max(m,0):Infinity};
 for(const o1 of mallas){const g=o1.geometry;if(!g)continue;if(!g.userData.tramos&&!prepara(o1)||g.userData.ligera&&!g.index.array){if(!g.userData.ligera)otras.push(o1);continue}
  const B=g.boundingBox;if(entra(B.min.x,B.min.y,B.min.z,B.max.x,B.max.y,B.max.z)>=mejor)continue;
  const C=g.userData.cajas||cajas(g),T=g.userData.tramos,P=g.attributes.position.array,I=g.userData.orden||g.index.array;
  for(let t=0;t<T.length;t++){const c=t*6;if(entra(C[c],C[c+1],C[c+2],C[c+3],C[c+4],C[c+5])>=mejor)continue;
   for(let i=T[t][0];i<T[t][1];i+=3){const a=I[i]*3,b=I[i+1]*3,e=I[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[e]-P[a],vy=P[e+1]-P[a+1],vz=P[e+2]-P[a+2],px=d.y*vz-d.z*vy,py=d.z*vx-d.x*vz,pz=d.x*vy-d.y*vx,det=ux*px+uy*py+uz*pz;if(det>-1e-9&&det<1e-9)continue;const q=1/det,sx=o.x-P[a],sy=o.y-P[a+1],sz=o.z-P[a+2],u=(sx*px+sy*py+sz*pz)*q;if(u<0||u>1)continue;const rx=sy*uz-sz*uy,ry=sz*ux-sx*uz,rz=sx*uy-sy*ux,w=(d.x*rx+d.y*ry+d.z*rz)*q;if(w<0||u+w>1)continue;const l=(vx*rx+vy*ry+vz*rz)*q;
    if(l>=cerca&&l<mejor){mejor=l;hit={distance:l,object:o1,casa:T[t][2],n:[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx]}}}}}
 if(hit){hit.point=raycaster.ray.at(mejor,new THREE.Vector3());hit.face={normal:new THREE.Vector3(...hit.n).normalize()}}
 if(otras.length){const h=raycaster.intersectObjects(otras,false)[0];if(h&&h.distance<mejor){const v=h.faceIndex*3,r=(h.object.userData.ranges||[]).find(x=>v<x[0]);h.casa=r&&r[1];return h}}
 return hit}
/* Junta mallas ya hechas (cada una de su color) en una sola con el color en cada vértice; respeta sus normales, así que lo redondo sigue redondo */
export function juntaMallas(THREE,mallas,casas){let V=0,K=0;for(const o of mallas){const g=o.geometry;V+=g.attributes.position.count;K+=(g.index||g.attributes.position).count}
 const pos=new Float32Array(V*3),nor=new Int8Array(V*4),col=new Uint8Array(V*4),ind=new Uint32Array(K),tramos=[],p=new THREE.Vector3(),n=new THREE.Vector3(),N3=new THREE.Matrix3();let v=0,k=0;
 for(const o of mallas){o.updateMatrixWorld(true);const g=o.geometry,P=g.attributes.position,Q=g.attributes.normal,C=o.material.vertexColors?g.attributes.color:null,m=o.material.color,I=g.index,b=v,ini=k,rg=o.userData.ranges;N3.getNormalMatrix(o.matrixWorld);const espejo=o.matrixWorld.determinant()<0;
  const pon=i=>{p.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);n.fromBufferAttribute(Q,i).applyMatrix3(N3).normalize();const a=v*3,w=v*4;pos[a]=p.x;pos[a+1]=p.y;pos[a+2]=p.z;nor[w]=n.x*127;nor[w+1]=n.y*127;nor[w+2]=n.z*127;col[w]=raiz(m.r*(C?C.getX(i):1));col[w+1]=raiz(m.g*(C?C.getY(i):1));col[w+2]=raiz(m.b*(C?C.getZ(i):1));col[w+3]=255;return v++},
   igual=(a,e)=>{const x=a*3,y=e*3,s=a*4,t=e*4;return pos[x]===pos[y]&&pos[x+1]===pos[y+1]&&pos[x+2]===pos[y+2]&&nor[s]===nor[t]&&nor[s+1]===nor[t+1]&&nor[s+2]===nor[t+2]&&col[s]===col[t]&&col[s+1]===col[t+1]&&col[s+2]===col[t+2]};
  if(I){for(let i=0;i<P.count;i++)pon(i);for(let i=0;i<I.count;i+=3){ind[k++]=b+I.getX(i);const x=b+I.getX(i+1),y=b+I.getX(i+2);ind[k++]=espejo?y:x;ind[k++]=espejo?x:y}}
  else for(let i=0;i<P.count;i++){/* se repite una esquina de los seis últimos vértices: se aprovecha */const e=pon(i);let ya=-1;for(let j=e-1;j>=Math.max(b,e-5);j--)if(igual(j,e)){ya=j;break}if(ya>=0){v--;ind[k++]=ya}else ind[k++]=e;if(espejo&&i%3===2){const t=ind[k-1];ind[k-1]=ind[k-2];ind[k-2]=t}}
  if(casas){if(rg&&rg.length){let a=ini;for(const[f,casa]of rg){const z=Math.min(k,ini+f);if(z>a)tramos.push([a,z,casa]);a=z}}else tramos.push([ini,k,null])}}
 const g=geometria(THREE,{pos:pos.slice(0,v*3),nor:nor.slice(0,v*4),col:col.slice(0,v*4),ind:ind.subarray(0,k)});if(tramos.length)g.userData.tramos=tramos;return g}
