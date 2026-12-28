/* Sitios donde se puede sentar uno: los apuntan quienes los construyen (plazas, playa, terrazas…) */
export const ASIENTOS=[];
export const asiento=(x,z,yaw,alto=.45,n='Banco')=>ASIENTOS.push({x,z,yaw,alto,n});
