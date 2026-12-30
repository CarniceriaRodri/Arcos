import {cajon} from './solidos.js';
/* Sitios donde se puede sentar uno: los apuntan quienes los construyen (plazas, playa, terrazas…) */
export const ASIENTOS=[];
export const asiento=(x,z,yaw,alto=.45,n='Banco')=>{if(n==='Banco')cajon(x,z,yaw,1.7,.4,.9);return ASIENTOS.push({x,z,yaw,alto,n})};
/* Cosas del pueblo con las que se puede jugar (columpios, farolas, fuentes, estatuas…). Las apunta quien las construye; lo que se puede hacer con cada una está en jugar.js */
export const ELEMENTOS=[];
/* vallas: tramos [a, b] que no se atraviesan andando; h, su altura */
export const VALLAS=[];const RV=new Map(),CV=12;
export const vallado=(a,b,h,n='Valla')=>{const v={a,b,h,n};VALLAS.push(v);const l=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.ceil(l/6));for(let i=0;i<=k;i++){const q=Math.floor((a[0]+(b[0]-a[0])*i/k)/CV)+','+Math.floor((a[1]+(b[1]-a[1])*i/k)/CV),L=RV.get(q)||RV.set(q,[]).get(q);if(!L.includes(v))L.push(v)}};
export const vallasDe=(x,z)=>{const i=Math.floor(x/CV),j=Math.floor(z/CV),S=new Set();for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const v of RV.get((i+a)+','+(j+b))||[])S.add(v);return S};
export const aValla=(v,x,z)=>{const u=v.b[0]-v.a[0],w=v.b[1]-v.a[1],l2=u*u+w*w||1,t=Math.max(0,Math.min(1,((x-v.a[0])*u+(z-v.a[1])*w)/l2)),q=[v.a[0]+u*t,v.a[1]+w*t];return{d:Math.hypot(x-q[0],z-q[1]),q,t}};
