/* Motor generativo de Arcos 3D.
   Genera variaciones reproducibles a partir de familias, paletas y parámetros.
   No almacena una textura por variante: calcula el color y comparte materiales equivalentes. */

const LIMITA=(v,a,b)=>Math.max(a,Math.min(b,v));
const PALETAS={
 cal:['#f9f8f3','#f5f4ee','#fcfbf7','#f2f0ea'],
 albero:['#d9a63f','#c99a3b','#e0b45d','#c58d35'],
 teja:['#8f7152','#84694f','#94603f','#7d6b57','#a03e34','#a85a44','#93372f','#b9b0a2','#a86a50'],
 piedra:['#a48a62','#b09b7b','#8e806b','#c0b49d'],
 ladrillo:['#a6533d','#b96549','#914331','#c17657'],
 madera:['#68452f','#795338','#8b6242','#513a2b'],
 vegetacion:['#536b3c','#657b43','#788b4d','#3f6344','#87945a'],
 asfalto:['#45494a','#505456','#5a5d5d'],
 metal:['#55585c','#737777','#41484b'],
 vidrio:['#3f5f78','#52758a','#314e68'],
 tierra:['#9b8060','#a88b67','#88704f']
};
const cacheMateriales=new Map();

function hash(valor){
 const s=String(valor??0);let h=2166136261;
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}
 return h>>>0;
}
function aleatorio(semilla){
 let x=hash(semilla)||1;
 x^=x<<13;x^=x>>>17;x^=x<<5;
 return (x>>>0)/4294967296;
}
function hexRgb(hex){
 const s=String(hex||'#ffffff').replace('#','');
 if(!/^[0-9a-f]{6}$/i.test(s))return[1,1,1];
 return[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)/255);
}
function rgbHex(rgb){
 return '#'+rgb.map(v=>Math.round(LIMITA(v,0,1)*255).toString(16).padStart(2,'0')).join('');
}
function rgbHsl([r,g,b]){
 const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
 if(!d)return[0,0,l];
 const s=d/(1-Math.abs(2*l-1));let h;
 if(max===r)h=((g-b)/d)%6;
 else if(max===g)h=(b-r)/d+2;
 else h=(r-g)/d+4;
 return[((h*60+360)%360),s,l];
}
function hslRgb([h,s,l]){
 h=((h%360)+360)%360;s=LIMITA(s,0,1);l=LIMITA(l,0,1);
 const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
 let q;
 if(h<60)q=[c,x,0];else if(h<120)q=[x,c,0];else if(h<180)q=[0,c,x];else if(h<240)q=[0,x,c];else if(h<300)q=[x,0,c];else q=[c,0,x];
 return q.map(v=>v+m);
}
function mezclarHex(a,b,p){
 const A=hexRgb(a),B=hexRgb(b),t=LIMITA(Number(p)||0,0,1);
 // Mezcla en luz lineal, no directamente sobre los valores sRGB.
 const lin=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);
 const srgb=v=>v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055;
 return rgbHex(A.map((v,i)=>srgb(lin(v)*(1-t)+lin(B[i])*t)));
}
export function colorProcedural(familia,semilla=0,opciones={}){
 const paleta=Array.isArray(familia)?familia:(PALETAS[familia]||PALETAS.cal);
 const base=opciones.base||paleta[Math.floor(aleatorio(semilla+'|base')*paleta.length)%paleta.length];
 const [h,s,l]=rgbHsl(hexRgb(base));
 const variacion=LIMITA(Number(opciones.variacion??.035),0,1);
 const tono=Number(opciones.tono??.012);
 const saturacion=Number(opciones.saturacion??.08);
 const luminosidad=Number(opciones.luminosidad??.025);
 const ruido=(clave)=>aleatorio(semilla+'|'+clave)*2-1;
 const color=rgbHex(hslRgb([
  h+ruido('h')*360*tono*variacion,
  s*(1+ruido('s')*saturacion*variacion),
  l+ruido('l')*luminosidad*variacion
 ]));
 return opciones.mezclarCon?mezclarHex(color,opciones.mezclarCon,opciones.mezcla??.0):color;
}
export function crearMotorGenerativo(THREE){
 const material=(familia,semilla=0,opciones={})=>{
  const color=opciones.color||colorProcedural(familia,semilla,opciones);
  const roughness=LIMITA(Number(opciones.roughness??.86),0,1);
  const metalness=LIMITA(Number(opciones.metalness??0),0,1);
  const opacity=LIMITA(Number(opciones.opacity??1),0,1);
  const transparent=opacity<.999;
  const clave=[familia,color,roughness,metalness,opacity,opciones.side??0].join('|');
  if(cacheMateriales.has(clave))return cacheMateriales.get(clave);
  const m=new THREE.MeshStandardMaterial({color,roughness,metalness,opacity,transparent});
  cacheMateriales.set(clave,m);return m;
 };
 return{
  color:colorProcedural,
  mezclar:mezclarHex,
  material,
  diagnostico(){return{familias:Object.keys(PALETAS).length,materialesCompartidos:cacheMateriales.size}},
  liberar(){for(const m of cacheMateriales.values())m.dispose();cacheMateriales.clear()}
 };
}
