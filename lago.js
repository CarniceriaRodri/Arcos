/* La Playita y el Lago de Arcos (El Santiscal): sector aparte, al este del pueblo, que solo se carga al acercarse.
   El relieve es del IGN, la foto aérea del PNOA y la orilla, la arena, los caminos y las instalaciones de OpenStreetMap.
   El fondo del agua es inventado (nadie lo publica): los primeros metros cubren poco y en la zona de baño no pasa de 2,4 m. */
import {ENTORNO,GLSL_ENTORNO} from './reflejos.js';
const CAMPO=40,GLSL_AGUA=`
float hondura(float d){return d<=0.?0.:d<5.?d*.12:d<20.?.6+(d-5.)*.12:2.4+min(5.,(d-20.)*.15);}
vec2 campoEn(vec2 q){vec2 u=(q-uRect.xy)/uRect.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec2(40.,-40.);return texture2D(uCampo,u).rg;}
float vaiven(vec2 q,float t){return .34*sin(t*.55+q.x*.19+q.y*.07)+.2*sin(t*.83-q.y*.23+q.x*.05);}
`;
export const hondura=d=>d<=0?0:d<5?d*.12:d<20?.6+(d-5)*.12:2.4+Math.min(5,(d-20)*.15);
const suave=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
/* recorta un polígono a un rectángulo */
function recorta(P,[x0,z0,x1,z1]){const corta=(P,f)=>{const s=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],u=f(a),v=f(b);if(u>=0)s.push(a);if(u>=0!==v>=0){const t=u/(u-v);s.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});return s};
 for(const f of[p=>p[0]-x0,p=>x1-p[0],p=>p[1]-z0,p=>z1-p[1]])if(P.length)P=corta(P,f);return P}
/* textura propia que se repite: pendiente de las olas (R,G), manchas suaves (B) y malla de luz del fondo (A) */
function ruido(THREE){const N=256,d=new Uint8Array(N*N*4);let s=11;const z=()=>(s=(s*16807)%2147483647)/2147483647,O=[];for(let i=0;i<26;i++){const a=z()*6.283,k=2+z()*z()*15,x=Math.round(Math.cos(a)*k),y=Math.round(Math.sin(a)*k);if(x||y)O.push([x,y,z()*6.283,1/Math.hypot(x,y)**1.15])}
 const F=[];for(let i=0;i<14;i++)F.push([Math.round(z()*8-4),Math.round(z()*8-4),z()*6.283,.4+z()]);const T=6.28318/N;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){let gx=0,gy=0,b=0;for(const[x,y,f,a]of O){const c=Math.cos((x*i+y*j)*T+f)*a;gx+=c*x;gy+=c*y}for(const[x,y,f,a]of F)b+=Math.sin((x*i+y*j)*T+f+1.3*Math.sin((y*i-x*j)*T))*a;
  /* red de cáusticas: donde se juntan los pliegues hay luz */
  const u=i*T,v=j*T,p=u*3+1.1*Math.sin(v*2+.6*Math.sin(u*3)),q=v*3+1.1*Math.sin(u*2+1+.6*Math.sin(v*3)),c=Math.min(Math.abs(Math.sin(p*.5+q*.5)),Math.abs(Math.sin(p*.5-q*.5+.7)));
  const k=(j*N+i)*4;d[k]=128+gx*13;d[k+1]=128+gy*13;d[k+2]=Math.max(0,Math.min(255,128+b*17));d[k+3]=255*Math.pow(1-c,5)}
 const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
export function lago(THREE,{escena,luz,cielo,base,ancho,fondo,minimo,alLeer,alCargar}){
 let D=null,campo=null,estado=0,X0,Z0,W,H,NIV=0,grupo=null;const K=88937,XB=()=>ancho()/2,ZB=()=>fondo()/2;
 const u={uCampo:{value:null},uRect:{value:new THREE.Vector4()},uRuido:{value:null},uT:{value:0},uNivel:{value:0},uSol:{value:new THREE.Vector3(0,1,0)},uLuz:{value:new THREE.Vector3(1,1,1)},uSolC:{value:new THREE.Vector3(1,1,1)},uCal:{value:1},uLluvia:{value:0},uViento:{value:1},uOndas:{value:Array.from({length:8},()=>new THREE.Vector4(0,0,-99,0))},uNoche:{value:0},uTurbio:{value:0}};
 /* distancia con signo a la orilla y a la arena (m), en una rejilla de 2 m */
 function hacerCampo(){const C={p:2,x0:X0,z0:Z0},agua=D.agua.map(P=>recorta(P,[-XB(),Z0,X0+W,ZB()])).filter(P=>P.length>2),aren=D.arena.map(a=>a.p).filter(P=>P.length>2);
  C.x0=Math.max(-XB(),Math.min(X0,...agua.flatMap(P=>P.map(p=>p[0]))))-20;C.z1=Math.max(Z0+H,...agua.flatMap(P=>P.map(p=>p[1])))+20;C.w=X0+W-C.x0;C.h=C.z1-Z0;C.nx=Math.ceil(C.w/C.p)+1;C.nz=Math.ceil(C.h/C.p)+1;while(C.nx*C.nz>2.2e6){C.p*=1.25;C.nx=Math.ceil(C.w/C.p)+1;C.nz=Math.ceil(C.h/C.p)+1}
  const lienzo=document.createElement('canvas');lienzo.width=C.nx;lienzo.height=C.nz;const g=lienzo.getContext('2d',{willReadFrequently:true});
  const signo=L=>{g.fillStyle='#000';g.fillRect(0,0,C.nx,C.nz);g.fillStyle='#fff';for(const P of L){g.beginPath();P.forEach((p,i)=>{const x=(p[0]-C.x0)/C.p+.5,y=(p[1]-C.z0)/C.p+.5;i?g.lineTo(x,y):g.moveTo(x,y)});g.fill()}return g.getImageData(0,0,C.nx,C.nz).data};
  const mide=L=>{const s=signo(L),d=new Float32Array(C.nx*C.nz).fill(CAMPO);for(const P of L)for(let i=0;i<P.length;i++){const[a,b]=P[i],[c,e]=P[(i+1)%P.length],dx=c-a,dz=e-b,l=dx*dx+dz*dz;if(!l)continue;/* los lados del recorte no son orilla */if(Math.abs(a-c)<.01&&(Math.abs(a-X0-W)<.1||Math.abs(a+XB())<.1)||Math.abs(b-e)<.01&&(Math.abs(b-Z0)<.1||Math.abs(b-ZB())<.1))continue;
    for(let n=Math.max(1,Math.ceil(Math.sqrt(l)/60)),q=0;q<n;q++){const ax=a+dx*q/n,az=b+dz*q/n,bx=a+dx*(q+1)/n,bz=b+dz*(q+1)/n,i0=Math.max(0,Math.floor((Math.min(ax,bx)-CAMPO-C.x0)/C.p)),i1=Math.min(C.nx-1,Math.ceil((Math.max(ax,bx)+CAMPO-C.x0)/C.p)),j0=Math.max(0,Math.floor((Math.min(az,bz)-CAMPO-C.z0)/C.p)),j1=Math.min(C.nz-1,Math.ceil((Math.max(az,bz)+CAMPO-C.z0)/C.p)),ux=bx-ax,uz=bz-az,L2=ux*ux+uz*uz||1;
     for(let j=j0;j<=j1;j++)for(let k=i0;k<=i1;k++){const px=C.x0+k*C.p-ax,pz=C.z0+j*C.p-az;let t=(px*ux+pz*uz)/L2;t=t<0?0:t>1?1:t;const ex=px-ux*t,ez=pz-uz*t,m=Math.sqrt(ex*ex+ez*ez),o=j*C.nx+k;if(m<d[o])d[o]=m}}}
   for(let i=0;i<d.length;i++)if(s[i*4]<128)d[i]=-d[i];return d};
  C.a=mide(agua);C.s=aren.length?mide(aren):new Float32Array(C.nx*C.nz).fill(-CAMPO);C.agua=agua;return C}
 const lee=(A,x,z)=>{const C=campo,fx=(x-C.x0)/C.p,fz=(z-C.z0)/C.p;if(fx<0||fz<0||fx>=C.nx-1||fz>=C.nz-1)return-CAMPO;const i=fx|0,j=fz|0,a=fx-i,b=fz-j,k=j*C.nx+i;return(A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+C.nx]*(1-a)+A[k+C.nx+1]*a)*b};
 const orilla=(x,z)=>campo?lee(campo.a,x,z):-CAMPO,arena=(x,z)=>campo?lee(campo.s,x,z):-CAMPO;
 const enSector=(x,z)=>x>=X0&&x<=X0+W&&z>=Z0&&z<=Z0+H,dentro=(x,z)=>estado===2&&enSector(x,z)&&(x>XB()||z<-ZB());
 const crudo=(x,z)=>{const V=D.terrain.values,n=V[0].length,m=V.length,fx=Math.max(0,Math.min(n-1.001,(x-X0)/W*(n-1))),fz=Math.max(0,Math.min(m-1.001,(z-Z0)/H*(m-1))),i=fx|0,j=fz|0,a=fx-i,b=fz-j;return(V[j][i]*(1-a)+V[j][i+1]*a)*(1-b)+(V[j+1][i]*(1-a)+V[j+1][i+1]*a)*b-minimo()};
 function altura(x,z){const d=orilla(x,z);let y;if(d>0)y=NIV-hondura(d)-.02;else{const e=-d,r=NIV+e*.055;y=r+(Math.max(crudo(x,z),NIV+.12+Math.min(e,14)*.03)-r)*suave(2,17,e)}
  /* junto al pueblo se llega a la misma altura que tiene su borde */
  const f=x-XB();if(f<45&&z>-ZB()){const y0=base(XB()-.5,z);y=y0+(y-y0)*suave(0,45,f)}return y}
 /* material del suelo: foto aérea, arena con grano, franja mojada que va y viene, y luz ondulante en el fondo */
 function suelo(tx,tono){const m=new THREE.MeshLambertMaterial({map:tx,color:tono||0xffffff});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 vSuelo;\n'+s.vertexShader.replace('#include <project_vertex>','vSuelo=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
   s.fragmentShader='varying vec3 vSuelo;uniform sampler2D uCampo,uRuido;uniform vec4 uRect;uniform float uT,uCal,uLluvia;uniform vec3 uSolC;\n'+GLSL_AGUA+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {vec2 q=vSuelo.xz,c=campoEn(q);float lejos=length(vSuelo-cameraPosition);vec4 g1=texture2D(uRuido,q*.031),g2=texture2D(uRuido,q*.27),g3=texture2D(uRuido,q*1.9);float cerca=smoothstep(70.,8.,lejos);
 float ar=smoothstep(-1.6,1.4,c.g+(g1.b-.5)*3.);ar=max(ar,smoothstep(-9.,-1.,c.g)*step(0.,c.r));ar=max(ar,.55*smoothstep(-1.,1.5,c.r));
 vec3 tierra=vec3(.60,.455,.275)*(.82+.36*g1.b);tierra*=1.+cerca*((g2.b-.5)*.34+(g3.r-.5)*.42);
 diffuseColor.rgb=mix(diffuseColor.rgb*(1.+cerca*(g2.b-.5)*.5),tierra,ar*.94);
 float moja=smoothstep(-2.4,-.5,c.r+vaiven(q,uT));diffuseColor.rgb*=1.-.4*moja*step(c.r,.6)-.3*uLluvia*(1.-moja);
 if(c.r>-.2){float h=hondura(c.r);diffuseColor.rgb*=exp(-h*vec3(.62,.3,.46));
  if(uCal>.5&&lejos<60.){float a=texture2D(uRuido,q*.16+vec2(uT*.013,uT*.009)).a,b=texture2D(uRuido,q*.13-vec2(uT*.011,-uT*.012)+.37).a;diffuseColor.rgb+=min(a,b)*uSolC*.5*exp(-h*1.3)*smoothstep(.02,.3,h)*smoothstep(60.,25.,lejos);}}
 }`)};m.customProgramCacheKey=()=>'suelolago';return m}
 function aguaMat(extra={}){return new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),u,extra,ENTORNO,cielo&&{zenit:cielo.zenit,medio:cielo.medio,horizonte:cielo.horizonte,halo:cielo.halo,haciaSol:cielo.haciaSol,brilloC:cielo.brillo},{uAire:THREE.ShaderLib.lambert.uniforms.uAire}),transparent:true,fog:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
  vertexShader:`uniform float uT;varying vec3 vW;
 #include <fog_pars_vertex>
 void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=.016*sin(uT*.55+w.x*.19+w.z*.07)+.01*sin(uT*.83-w.z*.23);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`,
  fragmentShader:`uniform sampler2D uCampo,uRuido;uniform vec4 uRect,uOndas[8];uniform float uT,uCal,uLluvia,uViento,uNoche,brilloC,uTurbio;uniform vec3 uLuz,uSolC,uSol,zenit,medio,horizonte,halo,haciaSol;varying vec3 vW;
 #include <common>
 #include <fog_pars_fragment>
 ${GLSL_ENTORNO}${GLSL_AGUA}
 vec3 bovedaDe(vec3 r){float h=max(r.y,0.),s=max(dot(r,haciaSol),0.);vec3 c=mix(horizonte,medio,smoothstep(0.,.22,h));c=mix(c,zenit,smoothstep(.12,.85,h));c=mix(c,halo,brilloC*pow(s,6.)*.35*(1.-h));return pow(c,vec3(2.2))*1.7;}
 vec2 azar2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
 void main(){vec2 q=vW.xz,c=campoEn(q);float ola=vaiven(q,uT),d=c.r+ola*.55;if(d<-.12)discard;float p=hondura(d);vec3 aOjo=cameraPosition-vW;float lejos=length(aOjo);vec3 V=aOjo/lejos;
 /* tres capas de olas pequeñas que empuja el viento; lejos se aplanan para que no centelleen */
 vec2 v=vec2(uT*.017,uT*.011)*uViento,n=(texture2D(uRuido,q*.0123+v*.5).rg-.502)*.42;if(uCal>.5)n+=(texture2D(uRuido,q*.041-v.yx*.9).rg-.502)*.5;if(uCal>.5&&lejos<140.)n+=(texture2D(uRuido,q*.17+v*2.3).rg-.502)*.55*smoothstep(140.,30.,lejos);
 n*=(.2+.16*uViento)*(.35+.65*smoothstep(0.,1.1,p))*mix(1.,.42,smoothstep(60.,500.,lejos));
 /* ondas de quien se mueve en el agua */
 for(int i=0;i<8;i++){vec4 o=uOndas[i];float e=uT-o.z;if(o.w<=0.||e>5.||e<0.)continue;vec2 r=q-o.xy;float l=length(r),w=l-e*1.05;n+=r/max(l,.05)*sin(w*9.)*exp(-w*w*5.)*o.w*exp(-e*.8)*.5;}
 if(uLluvia>.5&&lejos<45.)for(int k=0;k<2;k++){vec2 g=q*(k==0?1.6:2.3)+float(k)*7.3,ce=floor(g),a=azar2(ce+floor(uT*1.4+azar2(ce).x));float e=fract(uT*1.4+azar2(ce).x);vec2 r=fract(g)-.25-a*.5;float l=length(r),w=l-e*.42;n+=r/max(l,.02)*sin(w*46.)*exp(-w*w*260.)*(1.-e)*.5*smoothstep(45.,12.,lejos);}
 vec3 N=normalize(vec3(-n.x,1.,-n.y)),R=reflect(-V,N);R.y=abs(R.y)+.004;R=normalize(R);float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);F=min(F,.86);
 vec3 ref=bovedaDe(R);if(uCal>.5&&uHay>0.&&lejos<190.)ref=mix(ref,entorno(vW,R,1.2+lejos*.012)*mix(1.,.9,uNoche),smoothstep(190.,95.,lejos));
 /* verde de embalse: claro donde se ve el fondo y oscuro donde cubre */
 vec3 cuerpo=mix(vec3(.034,.078,.050),vec3(.125,.165,.08),exp(-p*.55))*uLuz;/* el Guadalete baja turbio, entre verde y pardo */if(uTurbio>.5){cuerpo=vec3(.124,.122,.074)*(.92+.16*texture2D(uRuido,q*.006-v*.3).r)*uLuz;F*=.6;}
 ref*=uTurbio>.5?vec3(.86,.86,.70):vec3(.80,.86,.80);float a=1.-exp(-p*1.05);vec3 col=mix(cuerpo*a,ref,F);a=mix(a,1.,F);
 float br=max(dot(R,uSol),0.);col+=uSolC*(pow(br,420.)*7.+pow(br,70.)*.22)*(1.-uLluvia);
 /* encaje fino de espuma donde el agua se retira */
 float es=smoothstep(.42,.05,d)*smoothstep(-.1,.03,d)*smoothstep(.42,.66,texture2D(uRuido,q*.33+vec2(ola*.05)).b+.12)*smoothstep(80.,15.,lejos);col=mix(col,vec3(.62)*uLuz,es*.5);a=max(a,es*.5);
 gl_FragColor=vec4(col/max(a,.02),a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
 }`})}
 const plano=(x0,z0,an,al,nx,nz,[ux,uz,uw,uh],salta)=>{const P=new Float32Array((nx+1)*(nz+1)*3),U=new Float32Array((nx+1)*(nz+1)*2),N=new Float32Array(P.length),I=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+an*i/nx,z=z0+al*j/nz,k=j*(nx+1)+i,e=an/nx*.5;P.set([x,altura(x,z),z],k*3);U.set([(x-ux)/uw,1-(z-uz)/uh],k*2);const a=altura(x-e,z)-altura(x+e,z),b=altura(x,z-e)-altura(x,z+e),l=Math.hypot(a,2*e,b);N.set([a/l,2*e/l,b/l],k*3);if(i<nx&&j<nz&&!(salta&&salta(x,z,an/nx,al/nz)))I.push(k,k+nx+1,k+1,k+nx+1,k+nx+2,k+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();return g};
 const foto=f=>new THREE.TextureLoader().loadAsync('./data/'+f).then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}).catch(()=>null);
 /* caminos: una cinta pegada al terreno, de asfalto o de tierra */
 function caminos(){const L={asfalto:[],tierra:[]};for(const v of D.vias){if(/motorway|trunk|proposed|platform/.test(v.kind))continue;const an={primary:7,secondary:6.5,tertiary:6,unclassified:5,residential:5,service:3.6,track:2.8,footway:1.8,path:1.3,cycleway:2,pedestrian:3,living_street:4.5}[v.kind]||3,l=/track|path/.test(v.kind)?L.tierra:L.asfalto;
   const Q=[];for(let i=0;i<v.points.length-1;i++){const[a,b]=v.points[i],[c,d]=v.points[i+1],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/5));for(let k=0;k<n;k++)Q.push([a+(c-a)*k/n,b+(d-b)*k/n])}Q.push(v.points[v.points.length-1]);
   const S=Q.map((p,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/m*an/2,nz=(b[0]-a[0])/m*an/2;return[[p[0]+nx,p[1]+nz],p,[p[0]-nx,p[1]-nz]]});
   for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1];if(!dentro(a[1][0],a[1][1])||!dentro(b[1][0],b[1][1])||orilla(...a[1])>-1)continue;for(const k of[0,1])for(const p of[a[k],a[k+1],b[k],b[k],a[k+1],b[k+1]])l.push(p[0],altura(p[0],p[1])+.05,p[1])}}
  for(const[k,c]of[['asfalto',0x4b4a48],['tierra',0x9a8261]]){if(!L[k].length)continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L[k],3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));m.receiveShadow=true;m.userData.lago=1;grupo.add(m)}}
 async function cargar(){if(estado)return espera;estado=1;return espera=(async()=>{const r=await fetch('./data/lago.json');if(!r.ok)throw Error('sin datos del lago');D=await r.json();if(!D.terrain||!D.agua.length)throw Error('datos del lago incompletos');if(alLeer)alLeer(D);
   const[w,s,e,n]=D.bounds;X0=(w+5.81)*K;Z0=-(n-36.753)*111000;W=(e-w)*K;H=(n-s)*111000;NIV=D.nivel-minimo()+.12;{/* el centro, el de la arena dibujada en el mapa */const A=D.arena.map(q=>q.p).filter(P=>P.length>3).sort((a,b)=>b.length-a.length)[0];if(A){const X=A.map(p=>p[0]),Z=A.map(p=>p[1]);D.playa_centro=[(Math.min(...X)+Math.max(...X))/2,(Math.min(...Z)+Math.max(...Z))/2]}}campo=hacerCampo();
   const[f1,f2]=await Promise.all([foto('lago.jpg'),foto('playita.jpg')]);grupo=new THREE.Group();grupo.userData.lago=1;estado=2;
   const C=campo,med=new Uint16Array(C.nx*C.nz*2),hf=THREE.DataUtils.toHalfFloat;for(let i=0;i<C.nx*C.nz;i++){med[i*2]=hf(C.a[i]);med[i*2+1]=hf(C.s[i])}const t=new THREE.DataTexture(med,C.nx,C.nz,THREE.RGFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;u.uCampo.value=t;u.uRect.value.set(C.x0-C.p/2,C.z0-C.p/2,C.nx*C.p,C.nz*C.p);u.uRuido.value=u.uRuido.value||ruido(THREE);u.uNivel.value=NIV;
   /* suelo: todo el sector cada 10 m y, alrededor de la playa, cada 2,5 */
   const NX=D.terrain.width-1,NZ=D.terrain.height-1,[px,pz]=D.playa_centro,PX=Math.round((px-X0-190)/(W/NX))*(W/NX)+X0,PZ=Math.round((pz-Z0-160)/(H/NZ))*(H/NZ)+Z0,PW=Math.round(380/(W/NX))*(W/NX),PH=Math.round(320/(H/NZ))*(H/NZ),B=D.foto_playa,fx=(B[0]+5.81)*K,fz=-(B[3]-36.753)*111000,fw=(B[2]-B[0])*K,fh=(B[3]-B[1])*111000;
   const m1=new THREE.Mesh(plano(X0,Z0,W,H,NX,NZ,[X0,Z0,W,H],(x,z,a,b)=>x>=PX-.1&&x+a<=PX+PW+.1&&z>=PZ-.1&&z+b<=PZ+PH+.1||(x+a<XB()&&z>-ZB())),suelo(f1,f1?0:0x9a9468)),m2=new THREE.Mesh(plano(PX,PZ,PW,PH,152,128,f2?[fx,fz,fw,fh]:[X0,Z0,W,H]),suelo(f2||f1,f2||f1?0:0x9a9468));for(const m of[m1,m2]){m.receiveShadow=true;m.userData.lago=1;grupo.add(m)}
   /* lámina de agua: la parte del sector y la que asoma en el mapa del pueblo */
   const mt=aguaMat(),geos=[];for(const P of D.agua)for(const r of[[-XB(),-ZB(),X0,ZB()],[X0,Z0,X0+W,Math.max(Z0+H,Z0)]]){const q=recorta(P,r);if(q.length<3)continue;let ar=0;q.forEach((a,i)=>{const b=q[(i+1)%q.length];ar+=a[0]*b[1]-b[0]*a[1]});if(ar<0)q.reverse();const V=q.map(a=>new THREE.Vector2(a[0],a[1])),ix=THREE.ShapeUtils.triangulateShape(V,[]),p=[];for(const c of ix)for(const k of[c[0],c[2],c[1]])p.push(q[k][0],NIV,q[k][1]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geos.push(g)}
   /* unos metros de margen hacia tierra, para que el vaivén de la orilla tenga por dónde subir */
   const faja=[];for(const P of C.agua)P.forEach((a,i)=>{const b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05||l>300||!enSector(a[0],a[1]))return;let nx=-(b[1]-a[1])/l*2.5,nz=(b[0]-a[0])/l*2.5;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(orilla(mx+nx,mz+nz)>orilla(mx-nx,mz-nz)){nx=-nx;nz=-nz}const q=[[a[0],a[1]],[b[0],b[1]],[b[0]+nx,b[1]+nz],[a[0]+nx,a[1]+nz]];for(const k of[0,1,2,0,2,3])faja.push(q[k][0],NIV,q[k][1])});if(faja.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(faja,3));geos.push(g)}
   mt.side=THREE.DoubleSide;for(const g of geos){g.computeBoundingSphere();const m=new THREE.Mesh(g,mt);m.renderOrder=2;m.userData.lago=1;m.userData.agua=true;grupo.add(m);laminas.push(m)}
   caminos();escena.add(grupo);await alCargar(D,api);luz.ensuciar();return true})().catch(e=>{console.warn('Lago',e);estado=3;return false})}
 let espera=null,mira=0,turno=0,sueltas=0;const laminas=[],c1=new THREE.Color();
 let alturaFin=altura;const api={cargar,dentro,altura:(x,z)=>alturaFin(x,z),terreno:altura,/* explanadas de los edificios hechos a mano */pon(f){alturaFin=f},orilla,arena,laminas,get listo(){return estado===2},get datos(){return D},get nivel(){return NIV},get grupo(){return grupo},uniformes:u,
  /* metros de agua sobre el fondo en un punto (0 en tierra); también vale para la parte del lago que cae dentro del mapa del pueblo */
  /* piscina en la que se está bañando uno (piscinas.js) */pis:null,agua(x,z,soloLago){if(!soloLago&&api.pis&&api.pis.en){const h=api.pis.hondo(x,z);if(h>0)return h}if(api.rio){const h=api.rio.agua(x,z);if(h>0)return h}if(estado!==2)return 0;const C=campo;if(x<C.x0||z<C.z0||x>C.x0+C.w||z>C.z1)return 0;const d=orilla(x,z);return d>0?hondura(d):0},
  /* río y charcas del mapa del pueblo: la misma agua, tendida sobre su cauce y sin orilla transparente */
  cauces(polis,suelo){const P=[],C=7;for(const p of polis){const X=p.map(a=>a[0]),Z=p.map(a=>a[1]);for(let x=Math.floor(Math.min(...X)/C)*C;x<Math.max(...X);x+=C)for(let z=Math.floor(Math.min(...Z)/C)*C;z<Math.max(...Z);z+=C){const q=recorta(p,[x,z,x+C,z+C]);if(q.length<3)continue;let ar=0;q.forEach((a,i)=>{const b=q[(i+1)%q.length];ar+=a[0]*b[1]-b[0]*a[1]});if(Math.abs(ar)<.05)continue;const y=(a,b)=>{let m=1e9;for(const[i,j]of[[0,0],[7,0],[-7,0],[0,7],[0,-7]])m=Math.min(m,suelo(a+i,b+j));return m+.14};for(let k=1;k<q.length-1;k++)for(const t of[q[0],q[k],q[k+1]])P.push(t[0],y(t[0],t[1]),t[1])}}
   if(!P.length)return;u.uRuido.value=u.uRuido.value||ruido(THREE);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeBoundingSphere();const m=new THREE.Mesh(g,aguaMat({uCampo:{value:null},uRect:{value:new THREE.Vector4(0,0,1e-6,1e-6)}}));m.material.side=THREE.DoubleSide;m.renderOrder=2;m.userData.lago=1;escena.add(m);laminas.push(m);sueltas++;return m},
  /* el río del pueblo: su nivel y su fondo, donde los haya */rio:null,nivelEn(x,z){return api.pis&&api.pis.hondo(x,z)>0?api.pis.nivel():api.rio&&api.rio.agua(x,z)>0?api.rio.nivel(x,z):NIV},suelo(x,z){return api.pis&&api.pis.hondo(x,z)>0?api.pis.fondo(x,z):api.rio&&api.rio.agua(x,z)>0||estado!==2?(api.rio?api.rio.fondo(x,z):base(x,z)):alturaFin(x,z)},
  tiende(geos){u.uRuido.value=u.uRuido.value||ruido(THREE);const mt=aguaMat({uTurbio:{value:1},uCampo:{value:null},uRect:{value:new THREE.Vector4(0,0,1e-6,1e-6)}});mt.side=THREE.DoubleSide;for(const g of geos){const m=new THREE.Mesh(g,mt);m.renderOrder=2;m.userData.agua=true;m.userData.rio=1;escena.add(m);laminas.push(m)}sueltas+=geos.length},
  onda(x,z,f=.5){if(api.pis&&api.pis.en){api.pis.onda(x,z,f);return}const o=u.uOndas.value[turno++%8];o.set(x,z,u.uT.value,f)},
  /* ¿queda cerca del sector? se mira dos veces por segundo */
  cuadro(dt,x,z,nivel){mira-=dt;if(estado===0&&mira<=0){mira=.5;const dx=Math.max(1734-x,0,x-3958),dz=Math.max(-2331-z,0,z+111);if(Math.hypot(dx,dz)<750)cargar()}if(estado!==2&&!sueltas)return;
   u.uT.value=(u.uT.value+dt)%8000;const L=luz.estado();u.uCal.value=nivel;u.uSol.value.copy(L.hacia);u.uLluvia.value+=((L.hora==='lluvia'?1:0)-u.uLluvia.value)*Math.min(1,dt*2);u.uNoche.value=L.noche?1:0;u.uViento.value=L.hora==='lluvia'?1.7:L.hora==='amanecer'?.45:1;
   c1.copy(L.sol.color).multiplyScalar(L.sol.intensity*.42*Math.max(.12,L.hacia.y+.1));u.uSolC.value.set(c1.r,c1.g,c1.b);c1.copy(L.hemi.color).multiplyScalar(L.hemi.intensity*.36);u.uLuz.value.set(c1.r+u.uSolC.value.x*.6,c1.g+u.uSolC.value.y*.6,c1.b+u.uSolC.value.z*.6)}};
 return api}
