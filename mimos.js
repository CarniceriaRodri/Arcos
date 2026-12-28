/* Acariciar, dar de comer y dar agua a los perritos y gatitos que se cruzan en el paseo. */
export function mimos(THREE,{escena,gente,heightAt,libre,yo,activo,alMimar,decir,rumbo,alJugar,alDecirAdios}){
 const panel=document.createElement('div');panel.id='mimos';document.body.append(panel);
 const ACCIONES=[['caricia','❤️ Acariciar','❤️','está encantado'],['comida','🍖 Dar de comer','🍖','está comiendo'],['agua','💧 Dar agua','💧','está bebiendo']];
 const JUEGOS={'el perrito':[['pelota','🎾 Tirarle la pelota'],['sienta','🐾 ¡Sienta!'],['rueda','🔄 Croqueta'],['sigue','🚶 Que me siga']],'el gatito':[['ovillo','🧶 Ovillo'],['zarpa','🪶 Jugar con la pluma'],['sigue','🚶 Que me siga']]};
 const juega=document.createElement('button');juega.textContent='🎾 Jugar';let abiertos=false,extra=[];juega.onclick=()=>{abiertos=!abiertos;monta()};
 const monta=()=>{for(const b of extra)b.remove();extra=[];botones.forEach(b=>b.style.display=abiertos?'none':'');adios.style.display=abiertos?'none':'';juega.textContent=abiertos?'‹ Volver':'🎾 Jugar';if(!abiertos||!cerca)return;for(const[k,t]of JUEGOS[cerca.nombre]||[]){const b=document.createElement('button');b.textContent=t;b.onclick=()=>{const q=cerca;abiertos=false;monta();if(!q)return;gente.jugar(q,k,rumbo?rumbo():0,alJugar);alJugar&&alJugar(k,q);decir((k==='sigue'?'🐾 ':'🎾 ')+q.nombre[0].toUpperCase()+q.nombre.slice(1)+({pelota:' va a por ella',ovillo:' acecha el ovillo',sienta:' se sienta',rueda:' da vueltas en el suelo',zarpa:' da zarpazos a la pluma',sigue:' se viene contigo un rato'})[k])};extra.push(b);panel.append(b)}};
 let cerca=null,ocupado=0,dejado=null,dejaT=0,efectos=[];
 const M=c=>new THREE.MeshLambertMaterial({color:c});
 const cuenco=tipo=>{const g=new THREE.Group(),pon=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);g.add(m)};
  pon(new THREE.CylinderGeometry(.14,.11,.07,16),tipo==='agua'?'#2f6fb5':'#b3402a',0,.035,0);pon(new THREE.CylinderGeometry(.12,.12,.012,16),tipo==='agua'?'#8fd0f0':'#5a3b1e',0,.074,0);
  if(tipo==='comida')for(let k=0;k<9;k++)pon(new THREE.SphereGeometry(.028,6,5),'#8a5a2b',Math.cos(k*2.4)*.07*(k%3?1:.3),.09,Math.sin(k*2.4)*.07*(k%3?1:.3));return g};
 const icono=t=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.font='48px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,32,36);
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));s.scale.setScalar(.28);s.renderOrder=30;return s};
 function mimar([tipo,,dibujo,frase]){const q=cerca;if(!q||ocupado>0)return;
  let dx=q.x-yo.x,dz=q.z-yo.z,l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  /* el muñeco se arrima hasta un metro del animal y se agacha */
  const x=q.x-dx*1.05,z=q.z-dz*1.05;if(!libre||libre(yo.x,yo.z,x,z)){yo.x=x;yo.z=z}
  alMimar(Math.atan2(dx,dz),tipo);gente.mimar(q,tipo,4);ocupado=4;panel.style.display='none';
  const y=heightAt(q.x,q.z)+.42;
  if(tipo!=='caricia'){const c=cuenco(tipo);c.position.set(q.x-dx*.45*q.esc,y,q.z-dz*.45*q.esc);escena.add(c);efectos.push({o:c,t:0,dura:8})}
  for(let k=0;k<5;k++){const s=icono(dibujo);s.visible=false;escena.add(s);efectos.push({o:s,t:-k*.5,dura:1.8,x:q.x+(k%2?.18:-.18),y:y+.8,z:q.z,sube:.55})}
  decir(dibujo+' '+q.nombre[0].toUpperCase()+q.nombre.slice(1)+' '+frase+' y se queda contigo un ratito')}
 const libreQ=c=>!c.juego||/^(sigue|espera)$/.test(c.juego.modo),adios=document.createElement('button');adios.textContent='👋 Adiós';adios.onclick=()=>{const q=cerca;if(!q)return;abiertos=false;monta();gente.despide(q);dejado=q;dejaT=9;alDecirAdios&&alDecirAdios();decir('👋 '+q.nombre[0].toUpperCase()+q.nombre.slice(1)+' se va tan contento')};gente.alIrse=q=>{dejado=q;dejaT=9;decir('🐾 '+q.nombre[0].toUpperCase()+q.nombre.slice(1)+' vuelve a lo suyo')};
 const botones=ACCIONES.map(a=>{const b=document.createElement('button');b.textContent=a[1];b.onclick=()=>mimar(a);panel.append(b);return b});panel.append(juega,adios);
 return{cuadro(dt){
  efectos=efectos.filter(e=>{e.t+=dt;if(e.t>e.dura){escena.remove(e.o);return false}if(e.sube){e.o.visible=e.t>0;e.o.position.set(e.x,e.y+Math.max(0,e.t)*e.sube,e.z)}return true});
  if(ocupado>0){ocupado-=dt;return}
  if((dejaT-=dt)<0)dejado=null;{const c=activo()?gente.mascota(yo.x,yo.z,3):null,m=!c||!libreQ(c)||c===dejado?null:c;if(m!==cerca){cerca=m;if(abiertos){abiertos=false;monta()}}}panel.style.display=cerca?'flex':'none'}}}
