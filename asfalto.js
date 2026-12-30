import {redondo} from './solidos.js';
/* Fuera del casco histórico las calles son de asfalto, con sus pasos de peatones, stops y ceda el paso.
   En el casco (de la Cuesta de Belén hacia arriba) y en las callejas se mantiene la piedra.
   La señalización se coloca por regla en los cruces con vías principales: no es un inventario real. */
export const esCasco=(x,z)=>x>140&&Math.hypot(x-420,z-580)<420;
export const DE_ASFALTO=/^(primary|secondary|tertiary|unclassified|residential|service|busway|construction)/;
/* parte una vía en trozos seguidos de casco (piedra) y de fuera (asfalto) */
export function trozos(puntos,clase=''){const out=[],via=/^(primary|secondary|tertiary)/.test(clase);let act=null;/* las vías anchas que rodean la peña (Cabezo y su bajada) son de asfalto: la piedra es de las calles de arriba */const fuera=(x,z)=>via&&(x>560||Math.hypot(x-420,z-580)>300);
 for(let i=0;i<puntos.length-1;i++){const a=puntos[i],b=puntos[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/20));let p=a;
  for(let k=1;k<=n;k++){const q=k===n?b:[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,casco=esCasco(mx,mz)&&!fuera(mx,mz);
   if(!act||act.casco!==casco){act={casco,puntos:[p]};out.push(act)}act.puntos.push(q);p=q}}
 return out}
/* grano de asfalto en varias escalas: manchas suaves y árido fino */
export function dibujoAsfalto(x){x.fillStyle='#d6d6d6';x.fillRect(0,0,512,512);
 let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<60;i++){const cx=r()*512,cy=r()*512,R=30+r()*70,tono=r()<.5?'0,0,0':'255,255,255';
  for(const dx of[-512,0,512])for(const dy of[-512,0,512]){const g=x.createRadialGradient(cx+dx,cy+dy,0,cx+dx,cy+dy,R);g.addColorStop(0,'rgba('+tono+',.05)');g.addColorStop(1,'rgba('+tono+',0)');x.fillStyle=g;x.fillRect(cx+dx-R,cy+dy-R,2*R,2*R)}}
 for(let i=0;i<26000;i++){x.fillStyle=r()<.55?'rgba(0,0,0,.13)':'rgba(255,255,255,.20)';const t=1+r()*.6;x.fillRect(r()*512,r()*512,t,t)}}
export function senales(THREE,{escena,vias,heightAt,anchos,line}){
 const PRINCIPAL=/^(primary|secondary|tertiary)$/,MENOR=/^(residential|unclassified|service|tertiary)$/,nudos=new Map(),k=p=>Math.round(p[0])+','+Math.round(p[1]);
 for(const v of vias)if(PRINCIPAL.test(v.kind))for(const p of v.points){const q=nudos.get(k(p));if(!q||(anchos[v.kind]||[4])[0]>q.w)nudos.set(k(p),{w:(anchos[v.kind]||[4])[0],kind:v.kind,v})}
 const rango=t=>/primary|secondary/.test(t)?3:t==='tertiary'?2:1,puestos=[],stop=[],ceda=[];
 for(const v of vias){if(!MENOR.test(v.kind))continue;const P=v.points;if(P.length<2)continue;
  for(const fin of[0,1]){if(v.oneway===(fin?-1:1))continue;const i=fin?P.length-1:0,n=nudos.get(k(P[i]));if(!n||n.v===v||rango(n.kind)<=rango(v.kind))continue;
   const j=fin?i-1:1,dx=P[i][0]-P[j][0],dz=P[i][1]-P[j][1],L=Math.hypot(dx,dz),ancho=(anchos[v.kind]||[4])[0],d=n.w/2+1;
   if(L<d+5.2)continue;const ux=dx/L,uz=dz/L,en=(atras,lado)=>[P[i][0]-ux*atras-uz*lado,P[i][1]-uz*atras+ux*lado];
   const c=en(d+4.4,0);if(esCasco(c[0],c[1])||puestos.some(p=>Math.hypot(p[0]-c[0],p[1]-c[1])<14))continue;puestos.push(c);
   /* paso de peatones y, antes de él, la línea de detención en el carril derecho (o en todo, si es de sentido único) */
   for(let s=-ancho/2+.35;s<ancho/2-.2;s+=.9)line([en(d,s),en(d+3,s)],'#ece9df',.45,.43);
   const desde=v.oneway?-ancho/2+.2:.1,hasta=ancho/2-.2,esStop=rango(n.kind)===3||puestos.length%3===0;
   if(esStop)line([en(d+4.2,desde),en(d+4.2,hasta)],'#ece9df',.4,.43);
   else for(let s=desde;s<hasta-.2;s+=.8)line([en(d+4.2,s),en(d+4.2,Math.min(hasta,s+.45))],'#ece9df',.4,.43);
   const poste=en(d+4.2,ancho/2+.6);redondo(poste[0],poste[1],.06,2.6);(esStop?stop:ceda).push([poste,ux,uz,en(d+6.4,v.oneway?0:ancho/4)])}}
 const lienzo=dibujar=>{const c=document.createElement('canvas');c.width=c.height=128;dibujar(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
 const poligono=(x,puntos,color)=>{x.fillStyle=color;x.beginPath();puntos.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.fill()};
 const octo=r=>Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4;return[64+Math.cos(a)*r,64+Math.sin(a)*r]});
 const texStop=lienzo(x=>{poligono(x,octo(63),'#f4f4f4');poligono(x,octo(56),'#c4151c');x.fillStyle='#fff';x.font='bold 36px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('STOP',64,66)});
 const texCeda=lienzo(x=>{poligono(x,[[2,10],[126,10],[64,120]],'#c4151c');poligono(x,[[24,23],[104,23],[64,95]],'#f4f4f4')});
 const texSuelo=lienzo(x=>{x.fillStyle='#ece9df';x.font='bold 46px sans-serif';x.textAlign='center';x.textBaseline='middle';x.scale(1,2.4);x.fillText('STOP',64,27)});
 const o=new THREE.Object3D(),poner=(geo,mat,lista,colocar)=>{if(!lista.length)return;const m=new THREE.InstancedMesh(geo,mat,lista.length);lista.forEach((e,i)=>{colocar(e);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.computeBoundingSphere();escena.add(m)};
 const todos=[...stop,...ceda],enPie=h=>([p,ux,uz])=>{o.position.set(p[0],heightAt(p[0],p[1])+h,p[1]);o.rotation.set(0,Math.atan2(-ux,-uz),0)};
 poner(new THREE.CylinderGeometry(.05,.05,2.2,6),new THREE.MeshLambertMaterial({color:0x9aa0a6}),todos,enPie(1.4));
 for(const[tex,lista]of[[texStop,stop],[texCeda,ceda]])poner(new THREE.PlaneGeometry(.8,.8),new THREE.MeshLambertMaterial({map:tex,alphaTest:.5,side:THREE.DoubleSide}),lista,enPie(2.6));
 const suelo=new THREE.PlaneGeometry(1.6,3);suelo.rotateX(-Math.PI/2);
 poner(suelo,new THREE.MeshLambertMaterial({map:texSuelo,alphaTest:.4,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-50}),stop,([,ux,uz,p])=>{o.position.set(p[0],heightAt(p[0],p[1])+.45,p[1]);o.rotation.set(0,Math.atan2(-ux,-uz),0)});
 return{stops:stop.length,cedas:ceda.length}}
