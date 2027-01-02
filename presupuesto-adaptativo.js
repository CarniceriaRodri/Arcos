/* Ajuste adaptativo de resolución relativo al perfil de calidad activo.
   No sustituye la resolución elegida por el usuario: aplica un factor temporal
   y se coordina con calidad.js para evitar dos controladores compitiendo. */
export function instalarPresupuestoAdaptativo(renderer, opciones={}) {
 const objetivo=Math.max(24,Number(opciones.fpsObjetivo||30));
 const minimo=Math.max(.65,Math.min(1,Number(opciones.dprMinimo||.75)));
 const paso=Math.max(.05,Math.min(.2,Number(opciones.paso||.1)));
 const base=()=>Math.max(.5,Math.min(1.5,Number(opciones.getBaseDpr?.()||renderer.getPixelRatio())));
 let factor=1,inicio=0,frames=0,muestras=0,lento=0,holgado=0,ultimoCambio=0,fps=0,activo=true;
 const aplicar=()=>{const dpr=base()*factor;opciones.setFactor?.(factor);if(!opciones.setFactor)renderer.setPixelRatio(dpr);return dpr};
 const poner=v=>{factor=Math.max(minimo,Math.min(1,+v.toFixed(2)));aplicar()};
 function cuadro(t){
  if(!activo)return;
  if(!inicio){inicio=t;ultimoCambio=t;frames=0;return}
  frames++;const delta=t-inicio;if(delta<2000)return;
  fps=frames*1000/delta;muestras++;
  if(fps<objetivo*.82){lento++;holgado=0}
  else if(fps>objetivo*1.18){holgado++;lento=0}
  else{lento=Math.max(0,lento-1);holgado=Math.max(0,holgado-1)}
  if(t-ultimoCambio>4500&&lento>=2&&factor>minimo+.001){poner(factor-paso);ultimoCambio=t;lento=holgado=0}
  else if(t-ultimoCambio>10000&&holgado>=4&&factor<.999){poner(factor+paso);ultimoCambio=t;lento=holgado=0}
  inicio=t;frames=0;
 }
 return{
  cuadro,
  activar(){activo=true;inicio=0;lento=holgado=0},
  desactivar(){activo=false;poner(1);inicio=0;lento=holgado=0},
  diagnostico(){return{activo,fps:Math.round(fps*10)/10,factor:+factor.toFixed(2),dpr:+(base()*factor).toFixed(2),dprBase:+base().toFixed(2),dprOriginal:+base().toFixed(2),dprMinimo:minimo,objetivo,muestras}}
 };
}
