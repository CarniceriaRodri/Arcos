/* Presupuesto adaptativo de renderizado para Arcos 3D.
   Ajusta solo la resolución interna (DPR), nunca elimina edificios ni datos.
   Histeresis para evitar oscilaciones y restauración gradual cuando hay margen. */
export function instalarPresupuestoAdaptativo(renderer, opciones={}) {
  const objetivo = Math.max(24, Number(opciones.fpsObjetivo || 30));
  const minimo = Math.max(.65, Math.min(1, Number(opciones.dprMinimo || .75)));
  const maximo = Math.max(minimo, Math.min(1.5, Number(opciones.dprMaximo || 1.25)));
  const paso = Math.max(.05, Math.min(.2, Number(opciones.paso || .1)));
  const original = Math.min(maximo, Math.max(minimo, renderer.getPixelRatio()));
  let dpr = original, inicio = performance.now(), frames = 0, muestras = 0;
  let lento = 0, holgado = 0, ultimoCambio = inicio, fps = 0, activo = true;
  const renderOriginal = renderer.render.bind(renderer);
  const estado = () => ({ activo, fps: Math.round(fps * 10) / 10, dpr: Math.round(dpr * 100) / 100,
    dprOriginal: original, dprMinimo: minimo, objetivo, muestras });
  renderer.render = function(...args) {
    if (activo) {
      frames++;
      const ahora = performance.now(), delta = ahora - inicio;
      if (delta >= 2000) {
        fps = frames * 1000 / delta; muestras++;
        if (fps < objetivo * .82) { lento++; holgado = 0; }
        else if (fps > objetivo * 1.18) { holgado++; lento = 0; }
        else { lento = Math.max(0, lento - 1); holgado = Math.max(0, holgado - 1); }
        if (ahora - ultimoCambio > 4500 && lento >= 2 && dpr > minimo + .001) {
          dpr = Math.max(minimo, +(dpr - paso).toFixed(2));
          renderer.setPixelRatio(dpr); ultimoCambio = ahora; lento = holgado = 0;
        } else if (ahora - ultimoCambio > 10000 && holgado >= 4 && dpr < original - .001) {
          dpr = Math.min(original, +(dpr + paso).toFixed(2));
          renderer.setPixelRatio(dpr); ultimoCambio = ahora; lento = holgado = 0;
        }
        inicio = ahora; frames = 0;
      }
    }
    return renderOriginal(...args);
  };
  return {
    diagnostico: estado,
    restaurar() { dpr = original; renderer.setPixelRatio(original); lento = holgado = 0; ultimoCambio = performance.now(); },
    desactivar() { if (!activo) return; activo = false; renderer.render = renderOriginal; renderer.setPixelRatio(original); },
    activar() { if (activo) return; activo = true; inicio = performance.now(); frames = 0; renderer.render = function(...args) { return renderOriginal(...args); }; }
  };
}
