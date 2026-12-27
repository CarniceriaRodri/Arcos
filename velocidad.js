/* Desenfoque de movimiento: solo al conducir deprisa, suave y hacia los bordes; el centro y el vehículo quedan nítidos.
   Copia lo ya dibujado y lo estira desde el punto al que se mira. Si no se corre, no hace nada. */
export function velocidad(THREE,renderer){let copia=null,fuerza=0;const tam=new THREE.Vector2(),cero=new THREE.Vector2();
 const u={t:{value:null},k:{value:0}},m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D t;uniform float k;varying vec2 v;void main(){vec2 c=v-vec2(.5,.56);float r=length(c*vec2(.95,.8)),b=smoothstep(.24,.62,r);if(b<=0.)discard;
  float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 s=vec3(0.);for(int i=0;i<7;i++)s+=texture2D(t,v-c*k*b*(float(i)+g)/7.).rgb;gl_FragColor=vec4(s/7.,b);}`}));
 m.frustumCulled=false;const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);sc.add(m);
 return{get fuerza(){return fuerza},pintar(dt,vel){const meta=Math.max(0,Math.min(1,(Math.abs(vel||0)-8.5)/9));fuerza+=(meta-fuerza)*Math.min(1,dt*3);if(fuerza<.03)return;
  renderer.getDrawingBufferSize(tam);if(!copia||copia.image.width!==tam.x||copia.image.height!==tam.y){if(copia)copia.dispose();copia=new THREE.FramebufferTexture(tam.x,tam.y);copia.minFilter=copia.magFilter=THREE.LinearFilter;u.t.value=copia}
  renderer.copyFramebufferToTexture(cero,copia);u.k.value=fuerza*.10;const a=renderer.autoClear;renderer.autoClear=false;renderer.render(sc,cam);renderer.autoClear=a}}}
