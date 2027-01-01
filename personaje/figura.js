/* Monta un personaje a medida: cuerpo deformado, piel pintada, pelo, barba, ropa y complementos sobre el mismo esqueleto.
   Se usa igual en el editor, en la calle, en casa y en la playa. */
import {base,deforma,normales,suma,EXPRESIONES} from './cuerpo.js';
import {fotos,lienzo,pinta} from './piel.js';
import {pelo} from './pelo.js';
import {ropa,tacon,CALZADO} from './ropa.js';
export async function hazPersonaje(THREE,P){let B=await base(P.base),F=await fotos(P.base);const lz=lienzo(),tx=new THREE.CanvasTexture(lz);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;tx.flipY=false;
 const mat=new THREE.MeshPhongMaterial({map:tx,specular:0x222222,shininess:18}),g=new THREE.BufferGeometry(),extras=[];let D,N,cara=null;
 const reposo=()=>B.j.reposo.map((r,i)=>[...D.J[i],r[3],r[4],r[5],r[6]]);
 const f={P,mat,g,extras,j:{...B.j,alto:1.75},
  prepara(){const n=B.n,uv=new Float32Array(n*2);for(let i=0;i<n;i++){uv[i*2]=(B.parte[i]?.5:0)+B.uv[i*2]/2;uv[i*2+1]=B.uv[i*2+1]}g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('skinIndex',new THREE.BufferAttribute(B.siD,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(B.swD,4,true));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.95,0),1.6);g.boundingBox=new THREE.Box3(new THREE.Vector3(-1,-.2,-1),new THREE.Vector3(1,2.2,1))},
  /* forma: huesos y vértices. Las piezas dependen de ella */
  forma(){const p=f.P;D=deforma(B,p.cuerpo||{},p.cara||{},p.edad||30);{const z=p.ropa&&p.ropa.calzado&&CALZADO[p.ropa.calzado.t];if(z&&z[1]&&z[1].tacon)tacon(B,D,z[1].tacon)}cara=null;f.D=D;f.j={...B.j,alto:B.j.alto*D.escala,reposo:reposo()};N=normales(B.ix,D.pos,B.sol,N&&N.length===D.pos.length?N:undefined);f.vuelca();if(f.alMontar)f.alMontar()},
  vuelca(){g.attributes.position.array.set(cara||D.pos);g.attributes.normal.array.set(N);g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true},
  /* pelo, ropa y complementos: devuelve también qué trozos de cuerpo quedan tapados */
  piezas(que){const c={THREE,B,P:f.P,D,N,tapa:null};if(!que||que==='pelo'){f.quita('pelo');f.sombra=null;for(const e of pelo(c))extras.push({...e,grupo:'pelo'});f.sombra=c.sombra||null}
   if(!que||que==='ropa'){f.quita('ropa');for(const e of ropa(c))extras.push({...e,grupo:'ropa'});const t=c.tapa,ix=B.ix;if(t&&f.P.ropa.arriba&&f.P.ropa.arriba.escote){/* escote abierto: ahí se ve la piel */const w=g.attributes.position;for(let i=0;i<w.count;i++)if(w.getY(i)>1.39&&Math.abs(w.getX(i))<.1&&w.getZ(i)>-.03)t[i]=0}if(t){const l=[];for(let i=0;i<ix.length;i+=3)if(!(t[ix[i]]&&t[ix[i+1]]&&t[ix[i+2]]))l.push(ix[i],ix[i+1],ix[i+2]);g.setIndex(l)}else g.setIndex(new THREE.BufferAttribute(ix,1));f.suela=c.suela||0}
   if(f.alMontar)f.alMontar()},
  quita(k){for(let i=extras.length-1;i>=0;i--)if(extras[i].grupo===k){const e=extras[i];if(e.malla)e.malla.removeFromParent();e.g.dispose();if(!e.fijo){e.mat.map&&!e.mat.map.fijo&&e.mat.map.dispose();e.mat.dispose()}extras.splice(i,1)}},
  piel(){/* si la prenda deja ver el bañador de base, va a juego */{const r=f.P.ropa||{},v=r.vestido&&r.vestido.t&&r.vestido.t!=='no'?r.vestido:r.arriba;f.interior=v&&/^(top|palabra|corto|largo|fiesta|tubo)$/.test(v.t)?v.c:null}pinta(B,F,lz,{...f.P,sombraPelo:f.sombra,interior:f.interior},f.P.edad||30);tx.needsUpdate=true;const p=f.P.piel||{};mat.shininess=10+(p.brillo||0)*60;mat.specular.setScalar(.055+(p.brillo||0)*.3)},
  todo(){f.forma();f.piezas();f.piel()},
  async base(s){if(B.s===s)return false;B=await base(s);F=await fotos(s);f.j={...B.j};f.quita('pelo');f.quita('ropa');f.prepara();return true},
  get B(){return B},get N(){return N},
  /* gestos de la cara: se suman a la forma, sin perderla */
  expresion(l){if(!D)return;cara=cara||new Float32Array(D.pos.length);cara.set(D.pos);for(const[k,v]of Object.entries(l))suma(B,cara,B.gesto[k],v,D.escala);g.attributes.position.array.set(cara);g.attributes.position.needsUpdate=true}};
 /* soltar memoria al dejar de usarse */f.tira=()=>{f.quita('pelo');f.quita('ropa');g.dispose();tx.dispose();mat.dispose()};
 f.prepara();f.todo();
 /* parpadeo y expresión del momento, suavizados */
 let act={},t=0,parp=2,pt=0,habla=0;f.gesto='normal';f.cuadro=(dt,hablando)=>{t+=dt;parp-=dt;if(parp<0){parp=2+Math.random()*4;pt=.22}const meta={...(EXPRESIONES[f.gesto]||{})};if(pt>0){pt-=dt;const k=Math.sin(Math.PI*Math.max(0,pt)/.22);for(const n of['09_EyeBlinkLeft','10_EyeBlinkRight'])meta[n]=Math.max(meta[n]||0,k)}
  /* dormido: los ojos se quedan cerrados */if(f.dormido)for(const n of['09_EyeBlinkLeft','10_EyeBlinkRight'])meta[n]=Math.max(meta[n]||0,f.dormido);
  if(hablando){habla+=dt*11;const a=Math.max(0,Math.sin(habla)*.5+Math.sin(habla*1.73)*.4);meta['25_JawOpen']=(meta['25_JawOpen']||0)+a*.6;meta['32_MouthFunnel']=Math.max(0,Math.sin(habla*.6))*.4}
  let cambia=false;const todo=new Set([...Object.keys(act),...Object.keys(meta)]);for(const k of todo){const a=act[k]||0,m=meta[k]||0,v=/Blink/.test(k)&&pt>0?m:a+(m-a)*Math.min(1,dt*9);if(Math.abs(v-a)>.004)cambia=true;if(Math.abs(v)<.004&&!m)delete act[k];else act[k]=v}if(cambia)f.expresion(act)};
 return f}
