/* Las ventanas de las casas como cosas que se pueden encontrar: cuál hay bajo el dedo, cuál es la más cercana y cómo es su reja.
   Los datos son los mismos con los que se dibujan las fachadas (casas.js y fachadas.js), así que coinciden con lo que se ve. */
import {celdaDe} from './fachadas.js';
const PIEL=.22,CELDA=48;
export function huecos(muros){
 const cerca=(x,z,r=1)=>{const o=[];for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(const w of muros().get(celdaDe(x+i*CELDA,z+j*CELDA))||[])o.push(w);return o};
 const ficha=(w,v,i,h)=>{const p=(u,q)=>[w.a[0]+w.ux*u+w.nx*q,w.a[1]+w.uz*u+w.nz*q],[x,z]=p(v.x,PIEL);return{w,v,i,h,p,x,z,y:h.y+h.al/2,nx:w.nx,nz:w.nz,ux:w.ux,uz:w.uz,an:h.an,al:h.al,id:`${Math.round(x*10)},${Math.round(h.y*10)},${Math.round(z*10)}`}};
 /* solo ventanas, balcones y cierros: puertas, cocheras y tiendas no */const mira=h=>h.t===0||h.t===1||h.t===3||h.t===4;
 /* medidas de la reja, con las mismas reglas que al dibujarla; null si no tiene */
 const reja=f=>{const{w,v,i,h}=f,s=w.seed,r=k=>((s>>>(k%23))%89)/89,casco=w.casco;if(h.t===3||h.t===4||!(h.f===0||casco&&h.t===1&&(s+i*3+h.f)%5<2))return null;const vol=casco||r(19)<.35,a=v.x-h.an/2,b=v.x+h.an/2,t=h.y+h.al,Y0=vol?h.y-.08:h.y+.02,Y1=vol?t+.08:t-.02;return{q:vol?PIEL+.17:PIEL-.05,x0:vol?a-.07:a+.02,x1:vol?b+.07:b-.02,Y0,Y1,filas:(vol?[0,.33,.67,1]:[.12,.5,.88]).map(k=>Y0+(Y1-Y0)*k),tejadillo:vol&&casco&&(s+i*5)%10<7}};
 return{reja,ficha,cerca,
  /* el hueco que atraviesa el rayo, si nada lo tapa antes de «tope» */
  enRayo({origin:o,direction:d},tope=70,holgura=.06){let m=null,b=tope;for(const w of cerca(o.x+d.x*Math.min(tope,24),o.z+d.z*Math.min(tope,24)).concat(cerca(o.x,o.z,0))){const k=d.x*w.nx+d.z*w.nz;if(k>-.04)continue;const T=((w.a[0]-o.x)*w.nx+(w.a[1]-o.z)*w.nz+PIEL)/k;if(T<.2||T>b+.6)continue;const x=o.x+d.x*T,y=o.y+d.y*T,z=o.z+d.z*T,u=(x-w.a[0])*w.ux+(z-w.a[1])*w.uz;w.vanos.forEach((v,i)=>{if(u<v.x0||u>v.x1)return;for(const h of v.huecos)if(mira(h)&&Math.abs(u-v.x)<h.an/2+holgura&&y>h.y-holgura&&y<h.y+h.al+holgura){b=T;m=ficha(w,v,i,h);m.punto=[x,y,z];m.d=T}})}return m},
  /* la más cercana a la que se llega andando */
  junto(x,z,y,r=3){let m=null,b=r;for(const w of cerca(x,z)){const k=(x-w.a[0])*w.nx+(z-w.a[1])*w.nz;if(k<0||k>r)continue;const u=(x-w.a[0])*w.ux+(z-w.a[1])*w.uz;w.vanos.forEach((v,i)=>{for(const h of v.huecos){if(!mira(h)||h.y-y>1.75||h.y+h.al<y+1)continue;const e=Math.hypot(u-v.x,k);if(e<b){b=e;m=ficha(w,v,i,h)}}})}return m}}}
