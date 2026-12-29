/* Paseo guiado: un botón 🧭 junto al de velocidad. El muñeco sigue el eje de la calle y la cámara se queda detrás.
   De las paredes, coches y personas se sigue encargando el paseo normal (se aparta solo). En los cruces sigue lo más recto,
   salvo que se deslice el dedo a un lado un momento antes. */
export function guiado({ayuda}){
 const D=document,st=D.createElement('style');
 st.textContent='#guiado{display:none;position:fixed;left:78px;bottom:calc(152px + env(safe-area-inset-bottom));z-index:6;width:56px;height:56px;padding:0;border-radius:28px;font-size:25px;line-height:1}body.walking #guiado{display:block}#guiado.si{background:#f0a63a}body.encasa #guiado,body.hablando #guiado,body.creando #guiado,body.enmovil #guiado,body.montado #guiado,body.heroico #guiado,body.multado #guiado,body.preso #guiado{display:none!important}';
 D.head.append(st);
 let on=false;try{on=localStorage.getItem('arcos-guiado')==='1'}catch(e){}
 const B=D.createElement('button');B.id='guiado';B.type='button';B.className='vidrio';B.textContent='🧭';B.title='Paseo guiado';B.setAttribute('aria-label',B.title);D.body.append(B);
 const pinta=()=>{B.classList.toggle('si',on);B.setAttribute('aria-pressed',on)};pinta();
 let de=-1,a=-1,lado=0,ladoT=0;
 B.onclick=()=>{on=!on;de=a=-1;try{localStorage.setItem('arcos-guiado',on?'1':'0')}catch(e){}pinta();ayuda(on?'🧭 Paseo guiado: desliza arriba para andar; a un lado para girar en el próximo cruce':'Paseo libre')};
 const dif=(x,y)=>Math.atan2(Math.sin(x-y),Math.cos(x-y));
 return{get on(){return on},reinicia(){de=a=-1},
  /* devuelve el rumbo que hay que llevar para seguir la calle, o null si no hay calle cerca */
  rumbo(dt,yo,yaw,giro,nodos,cercano){
   if(!nodos)return null;
   if(giro){lado=Math.sign(giro);ladoT=4}else ladoT-=dt;
   const hacia=i=>Math.atan2(nodos[i].x-yo.x,nodos[i].z-yo.z),lejos=i=>Math.hypot(nodos[i].x-yo.x,nodos[i].z-yo.z);
   /* de los ramales de un punto, el que mejor sigue: recto, o el lado pedido */
   const elige=(n,desde,ref)=>{let m=-1,nota=1e9,giroM=0;for(const i of nodos[n].n){if(i===desde&&nodos[n].n.length>1)continue;const d=dif(Math.atan2(nodos[i].x-nodos[n].x,nodos[i].z-nodos[n].z),ref),v=Math.abs(dif(d,ladoT>0?-lado*1.5:0));if(v<nota){nota=v;m=i;giroM=d}}if(ladoT>0&&giroM*-lado>.6)ladoT=0;return m};
   if(a<0||!nodos[a]||lejos(a)>22){const c=cercano(yo.x,yo.z);if(c.i<0||c.d>25)return null;de=c.i;a=elige(c.i,-1,yaw);if(a<0)return null}
   for(let k=0;k<3&&lejos(a)<2.8;k++){const n=a,i=elige(n,de,Math.atan2(nodos[n].x-nodos[de].x,nodos[n].z-nodos[de].z));if(i<0)break;de=n;a=i}
   return hacia(a)}}
}
