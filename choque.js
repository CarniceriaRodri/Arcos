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
 return(x0,z0,x,z)=>{if(!toca(x,z))return true;const d=nivel?nivel.cerca(x,z).d:1e9;return d<.8||(toca(x0,z0)&&d<nivel.cerca(x0,z0).d)}}
