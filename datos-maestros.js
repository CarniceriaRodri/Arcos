/* Registro maestro vectorial: mantiene la identidad y huella de los datos fuente
   independiente de las mallas/LOD que utilice el renderizador. No modifica ni duplica
   las coordenadas originales; la comprobación vuelve a calcular su huella bajo demanda. */
const mezclar=(h,n)=>Math.imul(h^n,16777619)>>>0;
function huella(edificios){
 let h=2166136261,invalidos=0,idsOriginales=0,idsGenerados=0,duplicados=0;
 const vistos=new Set(),ids=[];
 const numero=n=>Number.isFinite(Number(n))?Math.round(Number(n)*100):0x7fffffff;
 const texto=s=>{for(let i=0;i<s.length;i++)h=mezclar(h,s.charCodeAt(i))};
 for(const b of edificios||[]){
  const p=Array.isArray(b.points)?b.points:[];
  if(p.length<3||p.some(q=>!Array.isArray(q)||!Number.isFinite(+q[0])||!Number.isFinite(+q[1]))){invalidos++;texto('!');continue}
  let g=2166136261;
  for(const q of p){g=mezclar(g,numero(q[0]));g=mezclar(g,numero(q[1]))}
  const geom=(g>>>0).toString(16).padStart(8,'0');
  const id=b.id!==undefined&&b.id!==null&&String(b.id)!==''?String(b.id):'vector-'+geom;
  if(b.id!==undefined&&b.id!==null&&String(b.id)!=='')idsOriginales++;else idsGenerados++;
  if(vistos.has(id))duplicados++;vistos.add(id);ids.push(id);
  texto(id);h=mezclar(h,p.length);h=mezclar(h,numero(b.height));h=mezclar(h,numero(b.floors));
  for(const q of p){h=mezclar(h,numero(q[0]));h=mezclar(h,numero(q[1]))}
 }
 return{hash:(h>>>0).toString(16).padStart(8,'0'),total:(edificios||[]).length,idsOriginales,idsGenerados,invalidos,duplicados};
}
export function crearRegistroMaestro(edificios){
 const fuente=Array.isArray(edificios)?edificios:[];
 const inicial=huella(fuente);
 return{
  resumen(){return{...inicial,estado:inicial.invalidos||inicial.duplicados?'REVISAR':'ÍNTEGRO'}},
  verificar(actual=fuente){const ahora=huella(actual);return{...ahora,coincide:ahora.hash===inicial.hash&&ahora.total===inicial.total,hashInicial:inicial.hash,estado:ahora.hash===inicial.hash&&ahora.total===inicial.total?'SIN PÉRDIDAS':'CAMBIOS DETECTADOS'}},
  idDe(objeto){const i=fuente.indexOf(objeto);if(i<0)return null;const b=fuente[i];if(b.id!==undefined&&b.id!==null&&String(b.id)!=='')return String(b.id);return'vector-'+huella([b]).hash}
 };
}
