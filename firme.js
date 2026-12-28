/* El móvil manda un «clic» de regalo al levantar el dedo. Si justo ahí acaba de salir un menú, ese clic elegía una opción sin querer
   y el menú desaparecía al instante. Un menú firme solo hace caso a los toques que empiezan dentro de él. */
export function firme(el){let mio=false;el.addEventListener('pointerdown',()=>{mio=true},true);el.addEventListener('click',e=>{if(!mio&&e.isTrusted&&e.detail>0){e.stopImmediatePropagation();e.preventDefault()}},true);return()=>{mio=false}}
