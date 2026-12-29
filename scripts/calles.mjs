/* Al publicar: corre las calles a su hueco entre las casas (centra.js) y lo deja hecho en el mapa, para que el móvil no tenga que calcularlo. */
import fs from 'node:fs';
import {centraCalles,FIJAS} from '../centra.js';
import {VIAS} from '../calle.js';
import {trozos} from '../asfalto.js';
import {encaja} from '../cabildo.js';
import {encajaMirador} from '../mayorazgo.js';
import {encajaMatrera,abreMatrera} from '../portales.js';
const f=process.argv[2]||'data/map.json',d=JSON.parse(fs.readFileSync(f,'utf8'));
if(!d.centrado){const n=d.roads.length;abreMatrera(d.buildings);centraCalles(encajaMatrera(encajaMirador(encaja(d.roads))),d.buildings,VIAS,FIJAS);if(d.roads.length!==n||d.roads.some(r=>r.points.some(p=>!p.every(Number.isFinite))))throw Error('calles rotas');d.centrado=true;for(const v of d.roads)delete v.quietos;
 /* en el casco, el empedrado llega hasta la pared si hay casas a menos de seis metros: [x,z,x,z,ancho] de cada tira */
 const casa=centraCalles.casa,S=[],r2=v=>Math.round(v*100)/100;for(const v of d.roads){if(v.oculta||!/^(residential|living_street|pedestrian|steps|service)$/.test(v.kind)||v.name===FIJAS[0])continue;const m=(VIAS[v.kind]||[4])[0]/2+(v.kind==='service'?0:1.3);
  for(const t of trozos(v.points)){if(!t.casco)continue;const P=t.puntos;for(let s=0;s<P.length-1;s++){const[a,b]=[P[s],P[s+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.4)continue;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=Math.max(1,Math.round(L/2)),p=L/n;for(const k of[-1,1]){let act=null;const pon=()=>{if(act)S.push([r2(act.x),r2(act.z),r2(act.x1),r2(act.z1),r2(act.w)]);act=null};for(let i=0;i<n;i++){const c=(i+.5)*p,x=a[0]+u[0]*c,z=a[1]+u[1]*c,nx=-u[1]*k,nz=u[0]*k;let e=0;if(!casa(x,z)){for(let q=.4;q<=6;q+=.4)if(casa(x+nx*q,z+nz*q)){e=q;break}}if(e<=m){pon();continue}const w=e+.5-m+.4,o=m-.4+w/2,I=i*p-.15,J=(i+1)*p+.15,ax=a[0]+u[0]*I+nx*o,az=a[1]+u[1]*I+nz*o,bx=a[0]+u[0]*J+nx*o,bz=a[1]+u[1]*J+nz*o;if(act&&Math.abs(act.w-w)<.05){act.x1=bx;act.z1=bz}else{pon();act={x:ax,z:az,x1:bx,z1:bz,w}}}pon()}}}}
 d.solera=S;console.log(S.length,'tiras de empedrado');
 /* coordenadas al centímetro y sin campos que el juego no usa: la mitad de peso y de memoria */
 const cm=v=>Math.round(v*100)/100;for(const b of d.buildings){b.points=b.points.map(p=>[cm(p[0]),cm(p[1])]);delete b.source;delete b.heightEstimated}for(const r of d.roads)r.points=r.points.map(p=>[cm(p[0]),cm(p[1])]);
 fs.writeFileSync(f,JSON.stringify(d));console.log(centraCalles.movidos,'puntos de calle movidos')}
