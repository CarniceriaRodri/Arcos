/* El Santiscal: lo que tiene nombre propio en la urbanización del lago. El callejero lo conoce desde cualquier sitio, aunque la zona aún no esté cargada. */
export const SITIOS=[
 {nombre:'El Santiscal',icono:'🏘',que:'urbanización del lago',cerca:[2680,-1120]},
 {nombre:'Mesón de la Molinera',icono:'🍽',que:'mesón, restaurante y hotel',cerca:[1920,-757]},
 {nombre:'Hacienda El Santiscal',icono:'🏨',que:'hotel y restaurante',clave:'mesón cortijo',cerca:[3660,-1440]},
 {nombre:'Centro comercial de El Santiscal',icono:'🛍',que:'tiendas y bares',cerca:[2710,-1212]},
 {nombre:'Camping Lago de Arcos',icono:'⛺',que:'camping y restaurante',cerca:[2262,-552]},
 {nombre:'Centro municipal de deportes náuticos',icono:'🛶',que:'club náutico, piragua y vela',cerca:[2313,-1337]},
 {nombre:'Club Deportivo El Santiscal',icono:'🎾',que:'pistas y piscina',cerca:[2849,-1217]},
 {nombre:'Colegio El Santiscal',icono:'🏫',que:'colegio',cerca:[2897,-938]}];
/* entradas para el buscador mientras el lago no se ha cargado: al elegirlas se carga y se va al sitio exacto */
export function enCallejero({ficha,laguna,puestos,hayCalle}){if(laguna.listo)return[];const limpio=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),L=[];
 const va=(s,x,z)=>()=>laguna.cargar().then(()=>{const k=limpio(s.nombre).replace(/^(hotel|restaurante) /,''),p=puestos().find(p=>limpio(p.nombre).includes(k));return p?{x:p.x,z:p.z,yaw:p.yaw,exacto:p.exacto}:{x,z}});
 for(const s of SITIOS)L.push({nombre:s.nombre,mas:'El Santiscal, '+s.que,icono:s.icono,clave:s.clave,x:s.cerca[0],z:s.cerca[1],yaw:0,antes:va(s,...s.cerca)});
 for(const c of(ficha&&ficha.calles)||[])if(!hayCalle(c.n))L.push({nombre:c.n,mas:'El Santiscal',icono:'🛣',x:c.x,z:c.z,yaw:c.g,antes:()=>laguna.cargar().then(()=>({}))});
 return L}
