/* Trajes de héroe de Arcos, de diseño propio: malla ajustada, botas, cinturón, antifaz y capa que ondea.
   Capa y antifaz se cuelgan de los huesos en la postura de reposo, así que siguen al cuerpo haga lo que haga. */
const q=(t,c,m)=>({t,...(c?{c}:{}),...m});
export const TRAJES={
 halcon:{n:'Granate',i:'🦅',c:['#9c1d26','#1c3f8f','#c9a23a'],capa:'#1d429a',forro:'#12285f',mascara:null,bota:['#1c3f8f','#12285f']},
 tejedora:{n:'Azul',i:'🧗',c:['#2563c0','#12285f','#c9a23a'],mascara:{d:5,c:'#1f55b4',c2:'#12285f'},capa:null,forro:null,guantes:'#2766c4',bota:['#1a3f8a','#0e1f4a']}};
/* la prenda va en blanco: el dibujo del traje lo pone TELA, medido sobre el cuerpo en reposo, y así sirve para cualquier talla */
export const ropaDe=(k,p)=>{const T=TRAJES[k];if(!T)return p.ropa;return{arriba:q('cisne','#ffffff',{brillo:'satinado',escote:k==='halcon'}),abajo:q('mallas','#ffffff',{brillo:'satinado'}),calzado:q('botas',T.bota[0],{c2:T.bota[1]})}};
/* quien se pone el traje si no se usa un personaje propio: gente adulta inventada */
export const quienes=(D,k,b)=>{const p=D.nuevo(b),H=k==='halcon';p.id='heroe-'+k+b;p.nombre=TRAJES[k].n;p.edad=H?33:29;p.cuerpo={musculo:.5,altura:H?.35:.1,hombros:.2,abdominales:.35,cintura:-.15};
 p.cara=H?{mandibula:.15,pomulos:.25,mentonLargo:.1}:{caraAncho:-.15,pomulos:.35,mejillas:-.1};p.pelo=b==='f'?H?{e:'ondas',color:'#2b1b12'}:{e:'ondas',color:'#2a1a12'}:H?{e:'raya',color:'#2b1b12'}:{e:'corto',color:'#120d0b'};if(b==='f')p.maq={rimel:{c:'#1a1210',o:.6},labios:{c:'#b8646c',o:.35,brillo:.2}};p.ropa=ropaDe(k,p);return p};
/* el dibujo de cada traje: paños, costuras, vivos y trama del tejido. p: punto del cuerpo en reposo (metros); br: brillo; al: relieve */
const TELA=`
float PX=.001,EK=1.;/* grosor de un punto de pantalla: se mide una vez, fuera de los cortes, para que no salgan rayitas en las costuras */
float vivo(float d,float w){float f=PX*EK;return 1.-smoothstep(w-f,w+f,abs(d));}
float pano(float d){float f=PX*EK;return smoothstep(-f,f,d);}
/* la A: dos patas cortadas a ras y un travesaño que sube y acaba en punta. Devuelve cuánto se está dentro (negativo) o fuera, en alturas de letra */
float corte(vec2 q,vec2 a,vec2 b){vec2 e=normalize(b-a);return dot(q-a,vec2(-e.y,e.x));}
float cara(vec2 q,vec2 a,vec2 b,vec2 c,vec2 d){return max(max(corte(q,a,b),corte(q,b,c)),max(corte(q,c,d),corte(q,d,a)));}
float letra(vec2 q){return min(min(cara(q,vec2(-0.130,0.500),vec2(0.070,0.500),vec2(-0.270,-0.500),vec2(-0.500,-0.500)),cara(q,vec2(-0.130,0.500),vec2(0.100,0.500),vec2(0.450,-0.500),vec2(0.200,-0.500))),min(cara(q,vec2(-0.200,0.500),vec2(-0.020,0.500),vec2(-0.020,0.410),vec2(-0.150,0.410)),cara(q,vec2(-0.240,-0.170),vec2(0.560,0.120),vec2(0.400,-0.100),vec2(-0.320,-0.360))));}
void dorada(vec2 e,float alto,inout vec3 c,inout float br,inout float al){float d=letra(e/alto)*alto,de=pano(-d),fi=vivo(d+.0035,.0007);c=mix(c,c*.35,(1.-smoothstep(0.,.004,d))*(1.-de));c=mix(c,vec3(.60,.37,.055),de);c*=1.-.45*fi*de;br+=de*1.1;al+=clamp(-d,0.,.0045)*.8;}
vec3 trajeEn(vec3 p,vec3 n,inout float br,inout float al){PX=max(length(dFdx(p)),length(dFdy(p)))*.8+1e-5;PX=min(PX,.03);float s=abs(p.x),fr=step(0.,n.z);vec2 a=vec2(.172,1.382),ab=vec2(.352,-.317);vec2 q=vec2(s,p.y)-a;float t=dot(q,ab)/dot(ab,ab),br0=step(.16,s)*step(-.02,t)*step(.95,p.y)*step(.0,s-.13-(1.4-p.y)*.25);
 /* grano del tejido: se pierde de lejos */vec3 m=p*420.;float cerca=1.-smoothstep(.35,1.1,fwidth(m.y)+fwidth(m.x)*.5);float tr=sin(m.x+m.z)*sin(m.y);al=tr*.00030*cerca;vec3 c;float cs=0.,oro=0.;vec3 O=vec3(.55,.33,.05);
#if TRAJE==0
 /* cuero granate por piezas, con costuras hundidas; capa, cinto y botas azules */
 vec3 G=vec3(.285,.012,.018),G2=vec3(.190,.008,.013),L=vec3(.012,.050,.260);c=G;br=.42;float mor=0.,osc=0.;
 al+=(sin(p.x*900.+sin(p.y*700.))*sin(p.y*820.+p.z*600.))*.00018*cerca;
 if(br0>.5){EK=2.1;float w=p.z+.03;cs=max(vivo(t-.10-abs(w)*1.6,.008),vivo(t-.52+abs(w)*2.2,.008));cs=max(cs,vivo(t-.60+abs(w)*2.2,.008));osc=pano(t-.52+abs(w)*2.2)*pano(.60-t-abs(w)*2.2);cs=max(cs,vivo(t-.965,.008));EK=1.;cs=max(cs,vivo(w-.012,.0018)*step(.62,t));}
 else if(p.y>.93){float y=p.y,k=smoothstep(1.02,1.36,y);
  /* escote recto: por encima queda la piel */if(fr>.5&&y>1.412+.05*smoothstep(.055,.085,s)&&s<.082||y>1.40&&s<.1&&!gl_FrontFacing)discard;
  float l1=s-(.062+.055*k),l2=s-(.098+.045*k);cs=max(vivo(l1,.0017)*step(y,1.30),vivo(l2,.0017)*step(y,1.38));osc=pano(l2)*step(y,1.38);
  float v1=y-1.095-s*.75,v2=y-1.135-s*.75;cs=max(cs,max(vivo(v1,.0016),vivo(v2,.0016))*(1.-pano(l1)));
  float es=y-1.402-.05*smoothstep(.055,.085,s);cs=max(cs,vivo(es,.0019)*step(s,.082)*fr);/* la capa cae por delante de los hombros */float ti=y-1.392+(s-.085)*.30;mor=pano(ti)*pano(s-.074);cs=max(cs,vivo(max(-ti,.074-s),.0024));mor=max(mor,(1.-fr)*pano(y-1.40));
  /* cinto en pico con sus piezas doradas */float cy=y-1.004+.030*smoothstep(.085,0.,s)*fr,ci=pano(.0225-abs(cy));mor=max(mor*(1.-ci),ci);osc*=1.-ci;cs*=1.-ci;cs=max(cs,vivo(abs(cy)-.0225,.0018));oro=(pano(.024-s+cy*.35)+pano(.0085-abs(s-.043-cy*.45))+pano(.0075-abs(s-.068-cy*.45)))*pano(.0150-abs(cy))*fr;
  if(n.z>.1)dorada(vec2(p.x+.004,y-1.272),.128,c,br,al);}
 else{float x=s-.1,y=p.y,la=abs(p.z+.012)-.040,ex=step(0.,s-.112-.05*smoothstep(.5,.93,y));
  osc=ex*(1.-pano(la));cs=vivo(la,.0017)*ex;float m1=y-.74-x*.9;cs=max(cs,vivo(m1,.0017)*fr*(1.-osc));float r=max(abs(x+.004)*1.15,abs(y-.505)*.72)-.044;cs=max(cs,vivo(r,.0020)*fr);cs=max(cs,vivo(abs(y-.505)-.012-abs(x)*.3,.0015)*step(r,0.)*fr);al+=pano(-r)*.0022*fr;
  float bo=.425-y-abs(x)*.75*fr+.020*fr;mor=pano(bo);osc*=1.-mor;cs*=1.-mor;cs=max(cs,vivo(bo,.0026));cs=max(cs,vivo(bo-.030,.0016));}
 c=mix(c,mix(c,G2,.9),osc);c=mix(c,L,mor);
#else
 /* azul en cuatro tonos: peto, mangas y hombros claros, costados y mallas marino, botas y cuello */
 vec3 R=vec3(.014,.085,.400),C=vec3(.020,.135,.520),N=vec3(.007,.024,.105),F=vec3(.010,.050,.250);br=.30;c=N;
 if(br0>.5){EK=2.1;/* manga con la cara de dentro oscura y vueltas en el antebrazo */float w=p.z+.03;float ax=q.y+q.x*.9+.040;c=mix(N,C,pano(ax));cs=vivo(ax,.0022);cs=max(cs,vivo(t-.36-abs(w)*1.2,.007));for(int i=0;i<4;i++)cs=max(cs,vivo(t-.62-float(i)*.075+w*.5,.0055));EK=1.;}
 else if(p.y>.93){float y=p.y;/* corte raglán: del cuello a la sisa; peto que se cierra en pico por debajo de la cintura */float an=.112-.052*smoothstep(1.32,1.10,y)+.012*smoothstep(1.08,.99,y),pe=an-s,ra=(1.452-y)-(s-.040)*1.12,pi=y-.955-s*.55;float hom=1.-pano(ra);
  float dp=min(min(pe,ra*.66),pi);if(fr>.5){c=mix(N,R,pano(dp));cs=vivo(dp,.0019);}c=mix(c,C,hom);cs=max(cs,vivo(ra,.0026));float cu=y-1.448;c=mix(c,F,pano(cu));cs=max(cs,vivo(cu,.0019));cs=max(cs,vivo(p.x,.0010)*(1.-hom)*.7);cs=max(cs,vivo(y-1.045+s*.25,.0015)*pano(dp)*fr);
  if(n.z>.1)dorada(vec2(p.x+.004,y-1.262),.132,c,br,al);}
 else{float x=s-.1,y=p.y;/* pico del peto sobre la malla */float pi=max(.955+s*.55-y,s-.072);if(fr>.5){c=mix(R,N,pano(pi));cs=vivo(pi,.0018);}cs=max(cs,vivo(y-.80+x*.8,.0015)*fr);al+=(sin(p.x*520.)*sin(p.y*520.))*.0002*cerca;
  float bo=.455-y+x*.45*fr;c=mix(c,F,pano(bo));cs=max(cs*(1.-pano(bo)),vivo(bo,.0024));cs=max(cs,vivo(x+.004,.0014)*pano(bo)*fr);}
#endif
 c=mix(c,O,min(oro,1.));br+=oro*.9-cs*.2;al+=min(oro,1.)*.0016-cs*.0014;c*=1.-.62*cs*(1.-min(oro,1.));
 return c*(1.+tr*.08*cerca);}`;
const RELIEVE=`#include <normal_fragment_maps>
 {vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(tAl)*r1+dFdy(tAl)*r2);normal=normalize(abs(dt)*normal+gr*clamp(1.-length(vViewPosition)*.12,0.,1.));}`;
/* pone el dibujo sobre las prendas del personaje, sin perder sus cortes ni sus pliegues */
const enfunda=(m,k)=>{if(m.userData.traje)return;m.userData.traje=k;const a=m.onBeforeCompile,ck=m.customProgramCacheKey.bind(m);m.shininess=34;m.specular.setScalar(.30);m.onBeforeCompile=(s,r)=>{a.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <common>',`#define TRAJE ${k==='halcon'?0:1}\n#include <common>`).replace('void main() {',TELA+'\nvoid main() {float tBr=.2,tAl=0.;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=trajeEn(vP0,vN0,tBr,tAl)*clamp(.55+.5*dot(te.rgb,vec3(.333)),.6,1.05);').replace('#include <specularmap_fragment>','float specularStrength=tBr;').replace('#include <normal_fragment_maps>',RELIEVE)};m.customProgramCacheKey=()=>ck()+'|traje'+k;m.needsUpdate=true};
/* en el pecho el dibujo se mide sobre la tela ya puesta: así la letra sale lisa y no sigue los pliegues de debajo */
const alisa=(g,E)=>{if(g.userData.liso)return;g.userData.liso=1;const a=g.attributes.position,b=g.attributes.pos0,n=g.attributes.nor0;for(let i=0;i<a.count;i++){const x=b.getX(i),y=b.getY(i);if(y<1.0||Math.abs(x)>.2)continue;const w=Math.min(1,(.2-Math.abs(x))/.06)*Math.min(1,(y-1)/.08);b.setXYZ(i,x+(a.getX(i)/E-x)*w,y+(a.getY(i)/E-y)*w,b.getZ(i));if(b.getZ(i)>.01&&Math.abs(x)<.15&&n.getZ(i)<.45)n.setXYZ(i,n.getX(i)*.5,0,.8)}b.needsUpdate=n.needsUpdate=true};
/* guantes: se tiñe la piel de las manos, dedo a dedo */
const guantes=(THREE,f,c,c2)=>{const C=f.propio,m=C.mat,g=C.g,H=C.j.huesos,man=n=>n>=H.length||/Hand/.test(H[n])||c2&&/Head|Neck/.test(H[n])?1:0,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,A=new Float32Array(si.count);for(let i=0;i<si.count;i++){let w=0;for(let k=0;k<4;k++)w+=man(si.getComponent(i,k))*sw.getComponent(i,k);A[i]=w}g.setAttribute('guante',new THREE.BufferAttribute(A,1));if(m.userData.guante)return;m.userData.guante=1;const a=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{a.call(m,s,r);s.uniforms.gCol={value:new THREE.Color(c)};s.uniforms.gCol2={value:new THREE.Color(c2||c)};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float guante;varying float vG,vG2;').replace('#include <begin_vertex>','#include <begin_vertex>\nvG=guante;vG2=step(1.3,position.y);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vG,vG2;uniform vec3 gCol,gCol2;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,mix(gCol,gCol2,vG2)*(.7+.6*dot(diffuseColor.rgb,vec3(.333))),smoothstep(.05,.11,vG));')};m.customProgramCacheKey=()=>'guante';m.needsUpdate=true};
/* máscara: la propia cara, separada unos milímetros y alisada, con el dibujo recortado encima. d: 1 media máscara, 2 arcos, 3 alas, 4 embozo */
const CARETA=`
float cr(float d,float w){float f=fwidth(d)+1e-5;return 1.-smoothstep(w-f,w+f,abs(d));}
float almendra(vec2 e,float w,float h,float g){float c=cos(g),s=sin(g);e=vec2(e.x*c+e.y*s,e.y*c-e.x*s);float R=(w*w+h*h)/(2.*h),d=R-h;return max(length(e+vec2(0.,d))-R,length(e-vec2(0.,d))-R);}
#if CARA==5
const vec2 CR[9]=vec2[9](vec2(0.0590,0.0820),vec2(0.0582,0.0715),vec2(0.0527,0.0568),vec2(0.0425,0.0476),vec2(0.0306,0.0456),vec2(0.0178,0.0472),vec2(0.0226,0.0568),vec2(0.0325,0.0682),vec2(0.0459,0.0768));
const vec2 MA[16]=vec2[16](vec2(0.0632,0.1050),vec2(0.0662,0.0885),vec2(0.0655,0.0700),vec2(0.0600,0.0520),vec2(0.0527,0.0375),vec2(0.0450,0.0352),vec2(0.0340,0.0398),vec2(0.0188,0.0432),vec2(0.0150,0.0385),vec2(0.0106,0.0388),vec2(0.0118,0.0492),vec2(0.0160,0.0606),vec2(0.0260,0.0735),vec2(0.0395,0.0835),vec2(0.0527,0.0918),vec2(0.0588,0.0972));
float cristal(vec2 p){float d=dot(p-CR[0],p-CR[0]),s=1.;for(int i=0,j=8;i<9;j=i,i++){vec2 e=CR[j]-CR[i],w=p-CR[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=CR[i].y,p.y<CR[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}return s*sqrt(d);}
float marco(vec2 p){float d=dot(p-MA[0],p-MA[0]),s=1.;for(int i=0,j=15;i<16;j=i,i++){vec2 e=MA[j]-MA[i],w=p-MA[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=MA[i].y,p.y<MA[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;}return s*sqrt(d);}
#endif
/* negativo: hay tela */
float hayTela(vec3 q,out float ojo){float s=abs(q.x),v=q.y;vec2 e=vec2(s-.0315,v-.0640);
#if CARA==1
 ojo=almendra(e,.0235,.0130,.10);float b=.026+.010*smoothstep(.0,.014,s)-.034*smoothstep(.012,.050,s)+.045*smoothstep(.052,.085,s);return max(max(b-v,v-.126),-ojo);
#elif CARA==5
 ojo=1.;return -1.;
#elif CARA==2
 ojo=e.y>-.001?length(e-vec2(0.,-.001))-.0205:max(abs(e.x)-.0205,-.0155-e.y);float lo=-.060+.010*smoothstep(0.,.03,s)+.9*max(0.,s-.036);return max(max(lo-v,v-.126),-ojo);
#elif CARA==3
 ojo=almendra(e,.0225,.0120,.16);float lo=.043+.012*(1.-smoothstep(.0,.011,s))-.012*smoothstep(.012,.032,s)+.62*max(0.,s-.040),hi=.0800-.010*(1.-smoothstep(0.,.014,s))+.50*s+4.2*max(0.,s-.045)*max(0.,s-.045);return max(max(lo-v,v-hi),-ojo);
#else
 ojo=1.;float lo=-.060+.010*smoothstep(0.,.03,s)+.9*max(0.,s-.036),hi=.049-.020*smoothstep(.006,.040,s)+.030*smoothstep(.045,.085,s);return max(v-hi,lo-v);
#endif
}`;
const careta=(THREE,f,M,es)=>{const g0=f.malla.geometry,P=g0.attributes.position,si=g0.attributes.skinIndex,sw=g0.attributes.skinWeight,o=f.cara.boca,id=new Map(),L=[],W=[],pos=new Map(),ix=[],cab=f.propio.j.huesos.map(b=>/Head|Neck/.test(b)?1:0);
 const peso=i=>{let w=0;for(let k=0;k<4;k++)w+=(cab[si.getComponent(i,k)]||0)*sw.getComponent(i,k);return w>.5&&(M.d===5||P.getZ(i)>o[2]-.105*es&&P.getY(i)>o[1]-.10*es)},I=g0.index.array,nor=g0.attributes.normal;
 const pon=i=>{if(id.has(i))return id.get(i);const k=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>Math.round(v*2e4)).join();let n=pos.get(k);if(n===undefined){n=L.length;pos.set(k,n);L.push([P.getX(i),P.getY(i),P.getZ(i)]);W.push([nor.getX(i),nor.getY(i),nor.getZ(i)])}id.set(i,n);return n};
 for(let t=0;t<I.length;t+=3)if(peso(I[t])&&peso(I[t+1])&&peso(I[t+2])){const a=pon(I[t]),b=pon(I[t+1]),c=pon(I[t+2]);if(a!==b&&b!==c&&a!==c)ix.push(a,b,c)}
 const ve=L.map(()=>new Set()),bor=new Map();for(let t=0;t<ix.length;t+=3)for(const[a,b]of[[ix[t],ix[t+1]],[ix[t+1],ix[t+2]],[ix[t+2],ix[t]]]){ve[a].add(b);ve[b].add(a);const k=Math.min(a,b)+'_'+Math.max(a,b);bor.set(k,(bor.get(k)||0)+1)}
 const canto=new Uint8Array(L.length);for(const[k,n]of bor)if(n===1)for(const v of k.split('_'))canto[v]=1;
 const R=L.map((p,i)=>p.map((v,e)=>v+W[i][e]*.0035*es));const vueltas=M.d===5?46:M.d===2||M.d===4?26:7;for(let r=0;r<vueltas;r++){const q=R.map(p=>p.slice());for(let i=0;i<R.length;i++){if(canto[i]||!ve[i].size)continue;const m=[0,0,0];for(const w of ve[i])for(let e=0;e<3;e++)m[e]+=q[w][e]/ve[i].size;for(let e=0;e<3;e++)R[i][e]=q[i][e]+(m[e]-q[i][e])*.6;/* nunca por debajo de la piel */const d=(R[i][0]-L[i][0])*W[i][0]+(R[i][1]-L[i][1])*W[i][1]+(R[i][2]-L[i][2])*W[i][2],mn=(M.d===5&&(Math.abs(L[i][0])>.06*es&&L[i][2]<o[2]-.045*es||Math.abs(L[i][1]-o[1])<.024*es&&Math.abs(L[i][0])<.036*es)?-.03:.0028)*es;if(d<mn)for(let e=0;e<3;e++)R[i][e]+=W[i][e]*(mn-d)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R.flat(),3));g.setIndex(ix);g.computeVertexNormals();if(M.d===5){/* luz lisa donde estaban la boca y las orejas */const n=g.attributes.normal,A=n.array;for(let r=0;r<40;r++){const q=A.slice();for(let i=0;i<R.length;i++){if(!ve[i].size)continue;const x=Math.abs(L[i][0]-o[0])/es,y=(L[i][1]-o[1])/es,z=(L[i][2]-o[2])/es;if(r>5&&!(Math.abs(y)<.03&&x<.045||x>.055&&z<-.04&&y>-.02&&y<.11))continue;const s=[0,0,0];for(const w of ve[i])for(let e=0;e<3;e++)s[e]+=q[w*3+e];const l=Math.hypot(...s)||1;for(let e=0;e<3;e++)A[i*3+e]=s[e]/l}}}const m=new THREE.MeshPhongMaterial({color:'#ffffff',shininess:46,specular:'#3a4658',side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{mA:{value:new THREE.Color(M.c)},mB:{value:new THREE.Color(M.c2||M.c)},mO:{value:new THREE.Color(M.oro||'#c9a23a')},mP:{value:new THREE.Vector3(...o)},mE:{value:es}});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vC;uniform vec3 mP;uniform float mE;').replace('#include <begin_vertex>','#include <begin_vertex>\nvC=(position-mP)/mE;');s.fragmentShader=`#define CARA ${M.d}\n`+s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vC;uniform vec3 mA,mB,mO;'+CARETA).replace('#include <color_fragment>',`#include <color_fragment>
 float oj,t=hayTela(vC,oj);if(t>0.)discard;float s=abs(vC.x),v=vC.y,filo=1.-smoothstep(.0017,.0021,-t);vec3 k=mA;float cos_=0.;
#if CARA==1
 k=mix(mA,mB,smoothstep(-.0004,.0004,s-.016-.55*max(0.,v-.080)));cos_=cr(v-.112+s*1.1,.0006);
#elif CARA==2
 float ar=vC.y>.063?length(vec2(s-.0315,v-.063)):abs(s-.0315);cos_=cr(ar-.0285,.0007)*step(.040,v);k=mix(mA,mB,smoothstep(-.0004,.0004,.030-v-s*.25));filo=max(filo,cr(v-.030+s*.25,.0011));
#elif CARA==5
 /* cabeza entera: paño claro en reloj de arena, costados marino, y ojos de rapaz con montura dorada y cristal de espejo */
 filo=0.;float fw=fwidth(v)+fwidth(s)*.5+1e-5,la=s-.017-.52*max(0.,v-.066)-.62*max(0.,.052-v)+.9*max(0.,-.010-v);float delante=step(-.105,vC.z);la+=.16*smoothstep(-.040,-.105,vC.z)*step(.09,v)+.9*max(0.,-.060-vC.z)*step(v,.09);la=mix(1.,la,delante);k=mix(mA,mB,smoothstep(-fw,fw,la));cos_=max(cr(la,.0007),cr(v-.112+s*1.15,.0006)*step(la,0.))*delante;cos_=max(cos_,cr(v+.066,.0009));
 vec2 oe=vec2(s+.75*max(0.,-.034-vC.z),v);float dm=marco(oe)-.0008,dc=cristal(oe)-.0010;k*=1.-.45*(1.-smoothstep(0.,.0035,dm));float enM=1.-smoothstep(-fw,fw,dm),enC=1.-smoothstep(-fw,fw,dc);float bis=smoothstep(.0,.0022,dc)*smoothstep(.0,.0018,-dm);vec3 oro=mO*vec3(.92,.80,.95)*(.50+.62*bis);
 /* el cristal refleja un cielo y, abajo, la línea del pueblo */vec3 vr=reflect(normalize(vViewPosition)*-1.,normalize(vNormal));float hz=vr.y*2.2+(v-.064)*26.+sin(vC.x*620.)*.05+sin(vC.x*1530.)*.04;vec3 cr_=mix(vec3(.030,.170,.215),mix(vec3(.16,.50,.58),vec3(.56,.86,.90),smoothstep(.0,.9,hz)),smoothstep(-.06,.06,hz+.12));cr_*=.72+.28*smoothstep(0.,.006,-dc);
 k=mix(k,oro,enM);k=mix(k,cr_,enC);cos_*=1.-enM;
#elif CARA==3
 k=mix(mA,mB,smoothstep(-.0004,.0004,s-.056-(v-.064)*.4));
#else
 k=mix(mA,mB,smoothstep(-.0004,.0004,s-.020-max(0.,.02-v)*.5));cos_=max(cr(v-.012+s*.5,.0007),cr(v+.006+s*.5,.0007));
#endif
 k*=1.-.55*cos_;diffuseColor.rgb=mix(k,mO,filo);`)};m.customProgramCacheKey=()=>'careta'+M.d;const r=new THREE.Mesh(g,m);r.castShadow=false;if(M.d===5){/* con la cabeza tapada no se dibujan ni el pelo ni la piel de debajo */const l=[];for(let t=0;t<I.length;t+=3)if(!(peso(I[t])&&peso(I[t+1])&&peso(I[t+2])))l.push(I[t],I[t+1],I[t+2]);g0.setIndex(l);for(const e of f.propio.extras)if(e.grupo==='pelo'&&e.malla)e.malla.visible=false}return r};
export function vestirHeroe(THREE,f,k){const T=TRAJES[k];if(!T||!f)return null;if(f.propio){for(const e of f.propio.extras)if(e.grupo==='ropa'&&e.g.attributes.pos0){alisa(e.g,f.propio.D&&f.propio.D.escala||1);enfunda(e.mat,k)}if(T.guantes)guantes(THREE,f,T.guantes,T.mascara&&T.mascara.d===5?T.mascara.c2:null)}const S=f.malla.skeleton,H=f.huesos,hu=n=>f.hueso(n),inv=n=>S.boneInverses[H.indexOf(hu(n))],piezas=[],ref=inv('Head').clone().invert().elements,es=ref[13]/1.55,cuello=inv('Neck').clone().invert().elements;
 if(T.mascara&&f.propio){const m=careta(THREE,f,T.mascara,es);m.applyMatrix4(inv('Head'));hu('Head').add(m);piezas.push(m)}
 let capa=null;if(T.capa){const N=14,M=14,g=new THREE.PlaneGeometry(1,1,N,M),mats=[T.capa,T.forro].map((c,i)=>new THREE.MeshLambertMaterial({color:c,side:i?THREE.FrontSide:THREE.BackSide})),G=new THREE.Group();mats.forEach((m,i)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.castShadow=!i;G.add(o)});G.matrixAutoUpdate=false;G.matrix.copy(inv('Spine2'));hu('Spine2').add(G);piezas.push(G);const y0=cuello[13]-.045*es,z0=cuello[14]-.075*es,largo=1.12*es,Z=[],pg=f.malla.geometry.attributes.position;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const y=y0-j/M*largo,x=(i/N*2-1)*(.165+.33*(j/M)**.85)*es;let z=9;if(j/M<.5&&Math.abs(x)<.21*es)for(let q=0;q<pg.count;q++){const w=pg.getZ(q);if(w<z&&Math.abs(pg.getY(q)-y)<.05*es&&Math.abs(pg.getX(q)-x)<.045*es)z=w}Z.push(z-.026*es)}
 capa={t:0,v:0,cuadro(dt,vel){this.t+=dt*(1.6+vel*.42);this.v+=(vel-this.v)*Math.min(1,dt*3);const p=g.attributes.position,k=Math.min(1,this.v/14);for(let j=0;j<=M;j++){const b=j/M;for(let i=0;i<=N;i++){const u=i/N*2-1,an=(.165+.33*Math.pow(b,.85))*es,hombro=(1-b)**3;const pl=(Math.sin(u*9.5+b*1.3)*.034+Math.sin(u*4.1-b)*.02)*Math.pow(b,.7),on=Math.sin(this.t*3.1-b*6+u*1.3)*(.022+.075*k)*b+Math.sin(this.t*5.3-b*9)*.03*k*b;p.setXYZ(j*(N+1)+i,u*an*(1-.12*k*b),y0-b*largo+hombro*.012*(1-u*u),Math.min(Z[j*(N+1)+i],z0-(.06*(1-(1-b)**9)+.11*b*(1-k*.4))*es+pl+on))}}p.needsUpdate=true;g.computeVertexNormals()}};capa.cuadro(0,0)}
 return{k,capa,quita(){for(const o of piezas){o.removeFromParent();o.traverse&&o.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})}},cuadro(dt,v){capa&&capa.cuadro(dt,v)}}}
