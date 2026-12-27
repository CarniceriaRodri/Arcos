/* Oclusión ambiental en pantalla (SSAO): oscurece rincones, huecos, el pie de las paredes y los bajos de los coches.
   Solo al pasear: se dibuja la profundidad de lo cercano a media resolución, se mide y se multiplica sobre la imagen. */
export function oclusion(THREE,renderer,escena,camara,luces){
 const ALCANCE=70,cam=new THREE.PerspectiveCamera(),fondo=new THREE.Vector2();cam.layers.set(0);
 const prof=new THREE.WebGLRenderTarget(2,2,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});prof.depthTexture=new THREE.DepthTexture(2,2,THREE.UnsignedIntType);
 const luz=new THREE.WebGLRenderTarget(2,2,{depthBuffer:false});
 const plano=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),sc=new THREE.Scene(),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);plano.frustumCulled=false;sc.add(plano);
 const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',u={tP:{value:prof.depthTexture},tL:{value:luz.texture},px:{value:new THREE.Vector2()},pr:{value:new THREE.Vector4()},cf:{value:new THREE.Vector2()},fuerza:{value:1},
  /* rayos de sol: mapa de sombras, matriz de cámara, dirección y color */tS:{value:null},mS:{value:new THREE.Matrix4()},mC:{value:new THREE.Matrix4()},sol:{value:new THREE.Vector4()},halo:{value:new THREE.Vector3()}};
 const LINEAL='uniform sampler2D tP;uniform vec2 px,cf;uniform vec4 pr;varying vec2 v;float zz(vec2 p){float d=texture2D(tP,p).r;return cf.x*cf.y/(cf.y-d*(cf.y-cf.x));}';
 const medir=new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,depthTest:false,depthWrite:false,toneMapped:false,fragmentShader:'precision highp sampler2D;\n#include <packing>\nuniform sampler2D tS;uniform mat4 mS,mC;uniform vec4 sol;\n'+LINEAL+`
 /* aire iluminado entre la cámara y lo que se ve: 9 puntos del rayo, cada uno al sol o a la sombra */
 float rayos(vec3 P,float giro){if(sol.w<=0.)return 0.;float l=length(P),L=min(l,55.);vec3 d=P/l,o=(mC*vec4(0.,0.,0.,1.)).xyz,w=mat3(mC)*d;float s=0.;
  for(int i=0;i<9;i++){float t=(float(i)+giro)/9.;vec4 q=mS*vec4(o+w*L*t,1.);vec2 e=abs(q.xy-.5);s+=max(e.x,e.y)>.5||q.z>1.?1.:step(q.z-.0015,unpackRGBAToDepth(texture2D(tS,q.xy)));}
  float c=max(dot(w,sol.xyz),0.);return s/9.*(L/55.)*(.10+.9*c*c*c)*sol.w;}
 vec3 pos(vec2 p){float z=zz(p);return vec3((p*2.-1.)*pr.xy*z,-z);}
 void main(){vec3 P=pos(v);float giro0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),ray=rayos(P,giro0);if(-P.z>cf.y*.97){gl_FragColor=vec4(1.,ray,0.,1.);return;}
 /* normal con el vecino más próximo en profundidad, para no manchar los bordes */
 vec3 a=pos(v+vec2(px.x,0.))-P,b=P-pos(v-vec2(px.x,0.)),c=pos(v+vec2(0.,px.y))-P,d=P-pos(v-vec2(0.,px.y));
 vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
 float giro=6.2832*giro0,oc=0.;
 for(int i=0;i<10;i++){float t=(float(i)+.5)/10.,R=mix(.12,1.7,t*t),g=giro+float(i)*2.399963;
  vec2 q=v+vec2(cos(g),sin(g))*min(R/(-P.z),.22)/pr.xy*.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;
  vec3 w=pos(q)-P;float l=length(w);oc+=max(0.,dot(w/max(l,1e-4),N)-.12)*(1.-smoothstep(.7,2.4,l));}
 float ao=1.-clamp(oc/10.*2.3,0.,.72);gl_FragColor=vec4(mix(ao,1.,smoothstep(cf.y*.5,cf.y*.92,-P.z)),ray,0.,1.);}`});
 const juntar=new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,depthTest:false,depthWrite:false,toneMapped:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.SrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,blendEquation:THREE.AddEquation,
  fragmentShader:'precision highp sampler2D;\n'+LINEAL.replace('varying','uniform sampler2D tL;uniform vec3 halo;varying')+`void main(){float z=zz(v),k=0.;vec2 s=vec2(0.);for(int x=0;x<4;x++)for(int y=0;y<4;y++){vec2 q=v+(vec2(float(x),float(y))-1.5)*px;float w=exp(-abs(zz(q)-z)*6./max(1.,z*.12))+1e-4;s+=texture2D(tL,q).rg*w;k+=w;}
  s/=k;gl_FragColor=vec4(halo*s.g,s.r);}`});
 const prof2=new THREE.MeshBasicMaterial({color:0,side:THREE.DoubleSide,fog:false});let t0=0,activa=true;
 return{get activa(){return activa},apagar(){activa=false},encender(){activa=true},
  /* rótulos, flechas y transparencias no cuentan: van en otra capa */
  apartar(){escena.traverse(o=>{const m=o.material;if(o.isSprite||(m&&!Array.isArray(m)&&(m.transparent||m.depthTest===false)))o.layers.set(1)})},
  pintar(t){if(!activa)return;if(t-t0>1500){t0=t;this.apartar()}
   renderer.getDrawingBufferSize(fondo);const w=Math.ceil(fondo.x/2),h=Math.ceil(fondo.y/2);if(prof.width!==w||prof.height!==h){prof.setSize(w,h);luz.setSize(w,h);u.px.value.set(1/w,1/h)}
   cam.fov=camara.fov;cam.aspect=camara.aspect;cam.near=Math.max(.15,camara.near);cam.far=ALCANCE;cam.updateProjectionMatrix();cam.position.copy(camara.position);cam.quaternion.copy(camara.quaternion);cam.updateMatrixWorld();
   const e=Math.tan(cam.fov*Math.PI/360);u.pr.value.set(e*cam.aspect,e,0,0);u.cf.value.set(cam.near,cam.far);const m=luces.sol.shadow;u.tS.value=m.map&&m.map.texture;u.mS.value.copy(m.matrix);u.mC.value.copy(cam.matrixWorld);u.sol.value.set(luces.hacia.x,luces.hacia.y,luces.hacia.z,m.map?luces.rayos:0);const c=luces.halo;u.halo.value.set((c>>16&255)/255,(c>>8&255)/255,(c&255)/255);
   const niebla=escena.fog,auto=renderer.autoClear,sm=renderer.shadowMap.enabled;escena.fog=null;escena.overrideMaterial=prof2;renderer.setRenderTarget(prof);renderer.clear();renderer.render(escena,cam);escena.overrideMaterial=null;escena.fog=niebla;
   plano.material=medir;renderer.setRenderTarget(luz);renderer.render(sc,oc);renderer.setRenderTarget(null);renderer.autoClear=false;plano.material=juntar;renderer.render(sc,oc);renderer.autoClear=auto}}}
