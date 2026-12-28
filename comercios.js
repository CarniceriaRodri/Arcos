/* Comercios conocidos: nave con los colores habituales de la marca, cristalera, rótulo con el nombre y poste junto a la calle.
   Sin logotipos. La posición sale de OpenStreetMap; si falta, se usa la aproximada de "FIJOS". */
const MARCAS=[
 {re:/mercadona/i,nombre:'Mercadona',muro:'#e9dfc8',franja:'#00804a',letra:'#ffffff',alto:6},
 {re:/burger\s*king/i,nombre:'Burger King',muro:'#cdb89a',franja:'#f5ebdc',letra:'#c8102e',alto:4.6},
 {re:/mc\s*donald/i,nombre:"McDonald's",muro:'#6f6a63',franja:'#bd0017',letra:'#ffc72c',alto:4.6},
 {re:/\blidl\b/i,nombre:'Lidl',muro:'#f1f1ee',franja:'#0050aa',letra:'#ffe500',alto:5.5},
 {re:/\baldi\b/i,nombre:'ALDI',muro:'#eeeeea',franja:'#001f5b',letra:'#ffffff',alto:5.5},
 {re:/^(supermercado )?d[ií]a\b/i,nombre:'Dia',muro:'#f1f1ee',franja:'#d52b1e',letra:'#ffffff',alto:4.5},
 {re:/carrefour/i,nombre:'Carrefour',muro:'#f3f3f0',franja:'#004e9f',letra:'#ffffff',alto:6},
 {re:/cov[ií]r[aá]n/i,nombre:'Covirán',muro:'#f3f3ee',franja:'#007a3d',letra:'#ffffff',alto:4.5},
 {re:/repsol/i,nombre:'Repsol',muro:'#f2f2ef',franja:'#e35205',letra:'#ffffff',alto:4},
 {re:/cepsa|moeve/i,nombre:'Cepsa',muro:'#f2f2ef',franja:'#cc0000',letra:'#ffffff',alto:4}];
/* situados sobre la foto aérea con las direcciones y capturas del usuario (metros del mapa) */
const FIJOS=[{name:'Mercadona',x:-1202,z:388},{name:'Mercadona',x:1386,z:1127},{name:'Burger King',x:-1116,z:512}];
/* marquesinas de aparcamiento vistas en sus capturas: centro, largo, ancho y giro */
const MARQUESINAS=[[-1130,399,56,7,.33],[-1135,423,52,8,.31],[-1115,496,12,5,.3]];
export const esMarca=n=>MARCAS.some(m=>m.re.test(n));
export function comercios(THREE,escena,{pois,edificios,vias,heightAt}){
 const lista=(pois||[]).filter(p=>MARCAS.some(m=>m.re.test(p.name))&&!/mercadona|burger\s*king/i.test(p.name)).map(p=>({name:p.name,x:p.x,z:p.z}));
 lista.push(...FIJOS);
 const centro=P=>[P.reduce((a,p)=>a+p[0],0)/P.length,P.reduce((a,p)=>a+p[1],0)/P.length];
 const area=P=>Math.abs(P.reduce((a,p,i)=>{const q=P[(i+1)%P.length];return a+p[0]*q[1]-q[0]*p[1]},0))/2;
 const calle=(x,z)=>{let d=1e9,c=null;for(const v of vias){if(/footway|path|track|steps|service/.test(v.kind))continue;for(let s=0;s<v.points.length-1;s++){const[a,b]=v.points[s],[e,f]=v.points[s+1],dx=e-a,dz=f-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1))),h=Math.hypot(x-a-dx*t,z-b-dz*t);if(h<d){d=h;c=[a+dx*t,b+dz*t,dx,dz]}}}return{d,c}};
 const mat=c=>new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide});
 const rotulo=(m,an,al)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*al/an);const g=c.getContext('2d');g.fillStyle=m.franja;g.fillRect(0,0,c.width,c.height);g.fillStyle=m.letra;g.textAlign='center';g.textBaseline='middle';let t=c.height*.7;do{g.font='800 '+t+'px system-ui,Arial';t-=4}while(g.measureText(m.nombre).width>c.width*.9);g.fillText(m.nombre,c.width/2,c.height/2);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.PlaneGeometry(an,al),Object.assign(new THREE.MeshBasicMaterial({map:tx,toneMapped:false}),{userData:{foto:true}}))};
 const usados=new Set(),nuevos=[];
 for(const p of lista){const m=MARCAS.find(m=>m.re.test(p.name));
  /* los supermercados son naves grandes y el punto suele caer en el aparcamiento */
  const grande=/Mercadona|Carrefour|Lidl|ALDI/.test(m.nombre);let b=null,mejor=grande?110:35;for(const e of edificios){if(usados.has(e.id)||area(e.points)<(grande?900:120))continue;const[cx,cz]=centro(e.points),d=Math.hypot(cx-p.x,cz-p.z);if(d<mejor){mejor=d;b=e}}
  if(!b){/* sin huella cercana: pabellón propio, apartado de la calzada */
   let{d,c}=calle(p.x,p.z),x=p.x,z=p.z;if(!c)continue;const L=Math.hypot(c[2],c[3])||1,ux=c[2]/L,uz=c[3]/L;let nx=-uz,nz=ux;if((x-c[0])*nx+(z-c[1])*nz<0){nx=-nx;nz=-nz}
   const k=Math.max(d,11);x=c[0]+nx*k;z=c[1]+nz*k;
   b={id:'comercio-'+m.nombre,floors:1,height:m.alto,points:[[-7,-5],[7,-5],[7,5],[-7,5]].map(([u,v])=>[x+ux*u+nx*v,z+uz*u+nz*v])};edificios.push(b)}
  usados.add(b.id);
  const P=b.points,[cx,cz]=centro(P),gy=heightAt(cx,cz),bajo=Math.min(...P.map(q=>heightAt(q[0],q[1])))-.3,top=gy+m.alto;
  const g=new THREE.Group();g.userData.ranges=[];escena.add(g);
  const pos=[];P.forEach((a,i)=>{const d=P[(i+1)%P.length];pos.push(a[0],bajo,a[1],d[0],bajo,d[1],d[0],top,d[1],a[0],bajo,a[1],d[0],top,d[1],a[0],top,a[1])});
  const muro=new THREE.BufferGeometry();muro.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));muro.computeVertexNormals();g.add(new THREE.Mesh(muro,mat(m.muro)));
  const tapa=[];for(const t of THREE.ShapeUtils.triangulateShape(P.map(q=>new THREE.Vector2(q[0],q[1])),[]))for(const k of t)tapa.push(P[k][0],top-.3,P[k][1]);
  const techo=new THREE.BufferGeometry();techo.setAttribute('position',new THREE.Float32BufferAttribute(tapa,3));techo.computeVertexNormals();g.add(new THREE.Mesh(techo,mat('#b9bcbf')));
  /* placas solares en la cubierta, como se ven desde el aire */
  if(/Mercadona|Burger/.test(m.nombre)){let L=0,ux=1,uz=0;P.forEach((a,i)=>{const d=P[(i+1)%P.length],l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l>L){L=l;ux=(d[0]-a[0])/l;uz=(d[1]-a[1])/l}});
   const dentro=(x,z)=>{let s=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],c=P[j];if((a[1]>z)!==(c[1]>z)&&x<(c[0]-a[0])*(z-a[1])/(c[1]-a[1])+a[0])s=!s}return s};
   for(let v=-24;v<=24;v+=5)for(let u=-40;u<=40;u+=5){const x=cx+ux*u-uz*v,z=cz+uz*u+ux*v;if(![[-2.5,-1],[2.5,-1],[2.5,1],[-2.5,1]].every(([a,c])=>dentro(x+ux*a-uz*c,z+uz*a+ux*c)))continue;
    const panel=new THREE.Mesh(new THREE.BoxGeometry(4.8,.12,1.8),mat('#2b3442'));panel.position.set(x,top-.18,z);panel.rotation.y=-Math.atan2(uz,ux);g.add(panel)}}
  /* fachada principal: el muro largo que mejor mira a una calle */
  let f=null,nota=-1e9;P.forEach((a,i)=>{const d=P[(i+1)%P.length],L=Math.hypot(d[0]-a[0],d[1]-a[1]);if(L<4)return;const mx=(a[0]+d[0])/2,mz=(a[1]+d[1])/2;let nx=-(d[1]-a[1])/L,nz=(d[0]-a[0])/L;if((mx-cx)*nx+(mz-cz)*nz<0){nx=-nx;nz=-nz}
   const v=L-calle(mx+nx*4,mz+nz*4).d*.6;if(v>nota){nota=v;f={mx,mz,nx,nz,L}}});
  if(f){const yaw=Math.atan2(f.nx,f.nz),y=heightAt(f.mx+f.nx,f.mz+f.nz),pon=(o,sale,alto,lado=0)=>{o.position.set(f.mx+f.nx*sale+f.nz*lado,alto,f.mz+f.nz*sale-f.nx*lado);o.rotation.y=yaw;g.add(o)};
   pon(new THREE.Mesh(new THREE.BoxGeometry(f.L+.1,1.5,.12),mat(m.franja)),.07,top-.8);
   pon(rotulo(m,Math.min(8,f.L*.8),1.2),.15,top-.8);
   const an=Math.min(f.L*.75,14);pon(new THREE.Mesh(new THREE.BoxGeometry(an,2.7,.08),mat('#24343f')),.06,y+1.4);
   for(let x=-an/2;x<=an/2+.01;x+=an/Math.max(2,Math.round(an/1.6)))pon(new THREE.Mesh(new THREE.BoxGeometry(.07,2.7,.1),mat('#c9ced2')),.1,y+1.4,x);
   pon(new THREE.Mesh(new THREE.BoxGeometry(an+.6,.16,1.3),mat(m.franja)),.65,y+2.95);
   /* poste con el nombre */
   const px=f.mx+f.nx*4+f.nz*(f.L/2),pz=f.mz+f.nz*4-f.nx*(f.L/2),py=heightAt(px,pz);
   const palo=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,7,8),mat('#8b9096'));palo.position.set(px,py+3.5,pz);g.add(palo);
   for(const giro of[0,Math.PI]){const s=rotulo(m,2.8,1.4);s.position.set(px+f.nx*.02*(giro?-1:1),py+6.6,pz+f.nz*.02*(giro?-1:1));s.rotation.y=yaw+giro;g.add(s)}}
  g.traverse(o=>o.userData.ranges=[]);nuevos.push(b.id)}
 for(const[x,z,largo,ancho,a]of MARQUESINAS){const g=new THREE.Group();g.userData.ranges=[];const y=heightAt(x,z);g.position.set(x,y,z);g.rotation.y=-a;
  const t=new THREE.Mesh(new THREE.BoxGeometry(largo,.18,ancho),mat('#e4e6e6'));t.position.y=2.7;g.add(t);
  for(let u=-largo/2+1;u<largo/2;u+=7){const p=new THREE.Mesh(new THREE.BoxGeometry(.16,3.4,.16),mat('#6d7276'));p.position.set(u,1,0);g.add(p)}
  g.traverse(o=>o.userData.ranges=[]);escena.add(g)}
 return nuevos}
