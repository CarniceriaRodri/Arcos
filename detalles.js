/* Faroles de forja y macetas con geranios en las fachadas del casco antiguo (decorativos, colocados por código). */
export function detalles(THREE,mergeGeometries,{escena,vias,heightAt,libre,evita=()=>false}){
 const pieza=(geo,color,x,y,z)=>{let g=geo.index?geo.toNonIndexed():geo;g.translate(x,y,z);const n=g.attributes.position.count,c=new THREE.Color(color),a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.deleteAttribute('uv');g.setAttribute('color',new THREE.BufferAttribute(a,3));return g};
 const caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
 /* miran hacia +z (fuera de la pared) */
 const FAROL=mergeGeometries([pieza(caja(.04,.04,.42),'#161616',0,.34,.2),pieza(caja(.03,.3,.03),'#161616',0,.2,.03),pieza(new THREE.ConeGeometry(.17,.13,4),'#1c1c1c',0,.3,.4),pieza(new THREE.CylinderGeometry(.11,.075,.26,4),'#ffe2a0',0,.1,.4),pieza(caja(.11,.04,.11),'#1c1c1c',0,-.05,.4)]);
 const hoja=(x,y,z,c)=>pieza(new THREE.IcosahedronGeometry(c?.045:.1,0),c||'#2f4628',x,y,z);
 const MACETA=mergeGeometries([pieza(new THREE.CylinderGeometry(.16,.11,.26,8),'#b0582f',0,.13,.18),hoja(0,.34,.18),hoja(.09,.3,.2),hoja(-.09,.31,.16),hoja(.05,.43,.22,'#d81e2c'),hoja(-.07,.41,.2,'#e8434d'),hoja(.01,.39,.27,'#d81e2c')]);
 const faroles=[],macetas=[];let n=0;
 for(const v of vias){if(!/^(residential|living_street|pedestrian|footway|steps)$/.test(v.kind))continue;
  for(let s=0;s<v.points.length-1;s++){const[x0,z0]=v.points[s],[x1,z1]=v.points[s+1],L=Math.hypot(x1-x0,z1-z0);if(L<.5||Math.hypot(x0-320,z0-550)>550)continue;const ux=(x1-x0)/L,uz=(z1-z0)/L;
   for(let d=3;d<L;d+=6.5){const k=++n%2?1:-1,cx=x0+ux*d,cz=z0+uz*d,nx=-uz*k,nz=ux*k;
    if(!libre(cx,cz,cx,cz))continue;
    /* busca la pared hacia ese lado */
    let w=0;for(let q=1;q<=6;q+=.1)if(!libre(cx+nx*2e3,cz+nz*2e3,cx+nx*q,cz+nz*q)){w=q;break}
    if(!w)continue;const x=cx+nx*(w+.36),z=cz+nz*(w+.36),y=heightAt(cx,cz)+.42,yaw=Math.atan2(-nx,-nz);
    /* macetas, solo alguna: en las fotos de las calles casi no hay */if(n%3&&(n%11!==1||evita(x,z)))continue;(n%3===0?faroles:macetas).push([x,n%3===0?y+2.7:y,z,yaw])}}}
 const o=new THREE.Object3D(),mat=new THREE.MeshLambertMaterial({vertexColors:true});
 /* por manzanas, para no dibujar lo que no se ve */
 for(const[geo,lista]of[[FAROL,faroles],[MACETA,macetas]]){const zonas=new Map();for(const p of lista){const k=Math.floor(p[0]/150)+','+Math.floor(p[2]/150);(zonas.get(k)||zonas.set(k,[]).get(k)).push(p)}
  for(const l of zonas.values()){const m=new THREE.InstancedMesh(geo,mat,l.length);l.forEach(([x,y,z,yaw],i)=>{o.position.set(x,y,z);o.rotation.set(0,yaw,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.computeBoundingSphere();m.castShadow=m.receiveShadow=true;m.userData.hasta=geo===FAROL?170:110;escena.add(m)}}
 return faroles.map(([x,y,z,g])=>[x+Math.sin(g)*.42,y+.08,z+Math.cos(g)*.42])}
