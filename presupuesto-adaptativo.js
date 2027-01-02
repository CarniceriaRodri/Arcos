/* Presupuesto adaptativo por cuadro real de animación (no por llamada WebGL).
   Ajusta solo DPR; conserva geometría, edificios y texturas originales. */
export function instalarPresupuestoAdaptativo(renderer, opciones={}) {
 const objetivo=Math.max(24,Number(opciones.fpsObjetivo||30));
 const minimo=Math.max(.65,Math.min(1,Number(opciones.dprMinimo||.75)));
 const maximo=Math.max(minimo,Math.min(1.5,Number(opciones.dprMaximo||1.25)));
 const paso=Math.max(.05,Math.min(.2,Number(opciones.paso||.1)));
 const original=Math.min(maximo,Math.max(minimo,renderer.getPixelRatio()));
 let dpr=original, inicio=0, frames=0, muestras=0, lento=0, holgado=0, ultimoCambio=0, fps=0, activo=true;
 const poner=v=>{dpr=Math.max(minimo,Math.min(original,+v.toFixed(2)));renderer.setPixelRatio(dpr);};
 function cuadro(t){
  if(!activo)return;
  if(!inicio){inicio=t;ultimoCambio=t;frames=0;return;}
  frames++;const delta=t-inicio;
  if(delta<2000)return;
  fps=frames*1000/delta;muestras++;
  if(fps<objetivo*.82){lento++;holgado=0}
  else if(fps>objetivo*1.18){holgado++;lento=0}
  else{lento=Math.max(0,lento-1);holgado=Math.max(0,holgado-1)}
  if(t-ultimoCambio>4500&&lento>=2&&dpr>minimo+.001){poner(dpr-paso);ultimoCambio=t;lento=holgado=0}
  else if(t-ultimoCambio>10000&&holgado>=4&&dpr<original-.001){poner(dpr+paso);ultimoCambio=t;lento=holgado=0}
  inicio=t;frames=0;
 }
 return{
  cuadro,
  activar(){activo=true;inicio=0;lento=holgado=0},
  desactivar(){activo=false;poner(original);inicio=0;lento=holgado=0},
  diagnostico(){return{activo,fps:Math.round(fps*10)/10,dpr:Math.round(dpr*100)/100,dprOriginal:original,dprMinimo:minimo,objetivo,muestras}}
 };
}
