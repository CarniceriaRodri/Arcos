/* Paredes: el muñeco no atraviesa las huellas de los edificios. Se deja pasar justo por el eje de una calle (arcos y pasadizos). */
export function paredes(edificios,nivel,radio=.38){
 const C=20,celdas=new Map();
 for(const b of edificios){if(b.floors===0)continue;const P=b.points,X=P.map(p=>p[0]),Z=P.map(p=>p[1]);
  for(let i=Math.floor((Math.min(...X)-1)/C);i<=Math.floor((Math.max(...X)+1)/C);i++)for(let j=Math.floor((Math.min(...Z)-1)/C);j<=Math.floor((Math.max(...Z)+1)/C);j++){const k=i+','+j;(celdas.get(k)||celdas.set(k,[]).get(k)).push(P)}}
 const toca=(x,z)=>(celdas.get(Math.floor(x/C)+','+Math.floor(z/C))||[]).some(P=>{let dentro=false;
  for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)dentro=!dentro;
   const ux=c-a,uz=d-b,t=Math.max(0,Math.min(1,((x-a)*ux+(z-b)*uz)/(ux*ux+uz*uz||1)));if(Math.hypot(x-a-ux*t,z-b-uz*t)<radio)return true}
  return dentro});
 /* ¿se puede pasar de (x0,z0) a (x,z)? */
 /* sobre una casa solo se pasa por el eje de la calle cuando no hay forma de rodearla
    (arco, o calle mal cuadrada con el Catastro) */
 const sabido=new Map();
 const rodeable=(x,z,c)=>{const ax=x-c.ux*5,az=z-c.uz*5,bx=x+c.ux*5,bz=z+c.uz*5;if(toca(ax,az)||toca(bx,bz))return false;
  let px=ax,pz=az;for(let i=0;i<60;i++){if(Math.hypot(bx-px,bz-pz)<.8)return true;const a=Math.atan2(bx-px,bz-pz);
   if(![0,.45,-.45,.9,-.9,1.35,-1.35].some(g=>{const nx=px+Math.sin(a+g)*.4,nz=pz+Math.cos(a+g)*.4;if(toca(nx,nz))return false;px=nx;pz=nz;return true}))return false}return false};
 return(x0,z0,x,z)=>{if(!toca(x,z))return true;if(!nivel)return false;const c=nivel.cerca(x,z);
  if(c.d<.7){const k=Math.round(x)+','+Math.round(z);let r=sabido.get(k);if(r===undefined)sabido.set(k,r=rodeable(x,z,c));if(!r)return true}
  return toca(x0,z0)&&c.d<nivel.cerca(x0,z0).d}}
