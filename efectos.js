/* Efectos: fuego volumétrico, humo, chorro de aire, rayo láser y tela.
   El fuego es THREE.Fire, de mattatz (licencia MIT, en lib/fuego/LICENSE), puesto al día para esta versión de Three.js y con viento y fuerza regulables.
   El ruido «simplex» que usa es de Ashima Arts (MIT). Lo demás es propio. */
const GLSL=`
uniform float fuerza;uniform vec2 viento;
uniform float time;
uniform float seed;
uniform mat4 invModelMatrix;
uniform vec3 scale;
uniform vec4 noiseScale;
uniform float magnitude;
uniform float lacunarity;
uniform float gain;
uniform sampler2D fireTex;
varying vec3 vWorldPos;
vec3 mod289(vec3 x) {
return x - floor(x * (1.0 / 289.0)) * 289.0;
}
vec4 mod289(vec4 x) {
return x - floor(x * (1.0 / 289.0)) * 289.0;
}
vec4 permute(vec4 x) {
return mod289(((x * 34.0) + 1.0) * x);
}
vec4 taylorInvSqrt(vec4 r) {
return 1.79284291400159 - 0.85373472095314 * r;
}
float snoise(vec3 v) {
const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
vec3 i  = floor(v + dot(v, C.yyy));
vec3 x0 = v - i + dot(i, C.xxx);
vec3 g = step(x0.yzx, x0.xyz);
vec3 l = 1.0 - g;
vec3 i1 = min(g.xyz, l.zxy);
vec3 i2 = max(g.xyz, l.zxy);
vec3 x1 = x0 - i1 + C.xxx;
vec3 x2 = x0 - i2 + C.yyy;
vec3 x3 = x0 - D.yyy;
i = mod289(i); 
vec4 p = permute(permute(permute( 
i.z + vec4(0.0, i1.z, i2.z, 1.0))
+ i.y + vec4(0.0, i1.y, i2.y, 1.0)) 
+ i.x + vec4(0.0, i1.x, i2.x, 1.0));
float n_ = 0.142857142857;
vec3  ns = n_ * D.wyz - D.xzx;
vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
vec4 x_ = floor(j * ns.z);
vec4 y_ = floor(j - 7.0 * x_);
vec4 x = x_ * ns.x + ns.yyyy;
vec4 y = y_ * ns.x + ns.yyyy;
vec4 h = 1.0 - abs(x) - abs(y);
vec4 b0 = vec4(x.xy, y.xy);
vec4 b1 = vec4(x.zw, y.zw);
vec4 s0 = floor(b0) * 2.0 + 1.0;
vec4 s1 = floor(b1) * 2.0 + 1.0;
vec4 sh = -step(h, vec4(0.0));
vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
vec3 p0 = vec3(a0.xy, h.x);
vec3 p1 = vec3(a0.zw, h.y);
vec3 p2 = vec3(a1.xy, h.z);
vec3 p3 = vec3(a1.zw, h.w);
vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
p0 *= norm.x;
p1 *= norm.y;
p2 *= norm.z;
p3 *= norm.w;
vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
m = m * m;
return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
float turbulence(vec3 p) {
float sum = 0.0;
float freq = 1.0;
float amp = 1.0;
for(int i = 0; i < OCTAVAS; i++) {
sum += abs(snoise(p * freq)) * amp;
freq *= lacunarity;
amp *= gain;
}
return sum;
}
vec4 samplerFire (vec3 p, vec4 scale) {
vec2 st = vec2(sqrt(dot(p.xz, p.xz)), p.y);
if(st.x <= 0.0 || st.x >= 1.0 || st.y <= 0.0 || st.y >= 1.0) return vec4(0.0);
p.y -= (seed + time) * scale.w;
p *= scale.xyz;
st.y += sqrt(st.y) * magnitude * turbulence(p);
if(st.y <= 0.0 || st.y >= 1.0) return vec4(0.0);
return texture2D(fireTex, st);
}
vec3 localize(vec3 p) {
return (invModelMatrix * vec4(p, 1.0)).xyz;
}
void main() {
vec3 rayPos = vWorldPos;
vec3 rayDir = normalize(rayPos - cameraPosition);
float rayLen = (0.0288*20./float(PASOS)) * length(scale.xyz);
vec4 col = vec4(0.0);
for(int i = 0; i < PASOS; i++) {
rayPos += rayDir * rayLen;
vec3 lp = localize(rayPos);lp.xz-=viento*pow(clamp(lp.y+.5,0.,1.),1.6);
lp.y = (lp.y + 0.5) / max(.05, fuerza);
lp.xz *= 2.0 / mix(.55, 1., fuerza);
col += samplerFire(lp, noiseScale);
}
col.rgb *= 20. / float(PASOS) * 1.15;col.rgb = min(col.rgb, vec3(1.));col.a = min(1., max(col.r, max(col.g, col.b))) * .82;
gl_FragColor = col;
}`;
const VERT=`varying vec3 vWorldPos;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);vWorldPos=(modelMatrix*vec4(position,1.0)).xyz;}`;
export function efectos(THREE,{escena,ligero=()=>false}){
 let tex=null;const fuegoTex=()=>tex||(tex=(()=>{const t=new THREE.TextureLoader().load('./lib/fuego/Fire.png');t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t})());
 const lienzo=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
 let nube=null,brasa=null;const nubeT=()=>nube||(nube=lienzo(128,(g,n)=>{for(let i=0;i<26;i++){const x=n/2+(Math.random()-.5)*n*.5,y=n/2+(Math.random()-.5)*n*.5,r=n*(.1+Math.random()*.17),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,n,n)}})),brasaT=()=>brasa||(brasa=lienzo(32,(g,n)=>{const q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(.3,'#ffd27a');q.addColorStop(1,'rgba(255,90,0,0)');g.fillStyle=q;g.fillRect(0,0,n,n)}));
 /* bocanadas: cada una con su vida, su sitio y su velocidad */
 function bocanadas(n,o){const L=[],G=new THREE.Group();escena.add(G);for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:o.brasa?brasaT():nubeT(),color:o.c,transparent:true,opacity:0,depthWrite:false,blending:o.brasa?THREE.AdditiveBlending:THREE.NormalBlending,rotation:Math.random()*6}));if(o.brasa)s.layers.set(1);G.add(s);L.push({s,t:Math.random()*o.vida,p:new THREE.Vector3(),v:new THREE.Vector3(),viva:false})}
  return{G,echa:true,turno:0,cuadro(dt,nace){let quedan=0;this.turno=Math.min(n,this.turno+n*dt/o.vida);for(const q of L){q.t+=dt;if(q.t>o.vida||!q.viva){q.viva=false;q.s.material.opacity=0;/* salen de una en una, no todas de golpe */if(!this.echa||this.turno<1)continue;this.turno--;q.t=Math.random()*Math.min(dt,o.vida*.5);q.viva=true;nace(q.p,q.v)}quedan++;q.p.addScaledVector(q.v,dt);const k=q.t/o.vida;q.s.position.copy(q.p);q.s.scale.setScalar(o.de+(o.a-o.de)*k);q.s.material.opacity=o.op*Math.sin(Math.PI*Math.min(1,k*1.02)**.6);q.s.material.rotation+=dt*.5}return quedan},quita(){G.removeFromParent();for(const q of L)q.s.material.dispose()}}}
 function fuego(alto=2,ancho=1.5){const m=new THREE.ShaderMaterial({defines:{PASOS:ligero()?11:18,OCTAVAS:ligero()?2:3},uniforms:{fireTex:{value:fuegoTex()},time:{value:0},seed:{value:Math.random()*19},invModelMatrix:{value:new THREE.Matrix4()},scale:{value:new THREE.Vector3(1,1,1)},noiseScale:{value:new THREE.Vector4(1,2,1,.3)},magnitude:{value:1.3},lacunarity:{value:2},gain:{value:.5},fuerza:{value:1},viento:{value:new THREE.Vector2()}},vertexShader:VERT,fragmentShader:GLSL,transparent:true,depthWrite:false,side:THREE.FrontSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
  const o=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),m);o.scale.set(ancho,alto,ancho);o.renderOrder=5;const u=m.uniforms;return{o,cuadro(dt,fuerza=1,vx=0,vz=0){u.time.value+=dt*1.25;u.fuerza.value=fuerza;u.viento.value.set(vx,vz);o.visible=fuerza>.04;o.updateMatrixWorld();u.invModelMatrix.value.copy(o.matrixWorld).invert();u.scale.value.copy(o.scale)},quita(){o.geometry.dispose();m.dispose();o.removeFromParent()}}}
 /* rayo: núcleo blanco, halo de color que late y chispas a lo largo */
 const matRayo=c=>new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(c)},t:{value:0},a:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float t,a;varying vec2 u;void main(){float d=abs(u.x-.5)*2.;float n=.82+.18*sin(u.y*60.-t*70.)*sin(u.y*23.+t*31.);float nu=smoothstep(.2,.05,d),ha=exp(-d*d*7.)*n;vec3 k=mix(c*1.25,vec3(1.),nu);float f=(ha*.95+nu)*a*smoothstep(1.,.55,d);gl_FragColor=vec4(k*f,f);}',transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide});
 const X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3(),M=new THREE.Matrix4();function rayo(c,ancho=.16){const m=matRayo(c),o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);o.frustumCulled=false;o.renderOrder=6;o.matrixAutoUpdate=false;escena.add(o);return{o,/* cinta que siempre mira a la cámara */pon(a,b,cam,dt,k=1){m.uniforms.t.value+=dt;m.uniforms.a.value=k;Y.copy(b).sub(a);const l=Y.length()||.01;Y.divideScalar(l);Z.copy(cam).sub(a).normalize();X.crossVectors(Y,Z).normalize();Z.crossVectors(X,Y);M.makeBasis(X.multiplyScalar(ancho),Y.multiplyScalar(l),Z);M.setPosition((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);o.matrix.copy(M);o.matrixWorldNeedsUpdate=true},quita(){o.geometry.dispose();m.dispose();o.removeFromParent()}}}
 /* tela de araña: dibujo radial para donde se pega el hilo */
 let telaT=null;const tela=()=>telaT||(telaT=lienzo(256,(g,n)=>{g.translate(n/2,n/2);g.strokeStyle='rgba(250,250,255,.95)';g.lineCap='round';const R=13,L=[];for(let i=0;i<R;i++)L.push(n*(.33+Math.random()*.15));for(let i=0;i<R;i++){const a=i*Math.PI*2/R;g.lineWidth=2.4;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*L[i],Math.sin(a)*L[i]);g.stroke()}for(let k=1;k<7;k++){g.lineWidth=1.7;for(let i=0;i<R;i++){const j=(i+1)%R,a=i*Math.PI*2/R,b=a+Math.PI*2/R,r=L[i]*k/7.2,s=L[j]*k/7.2,c=(r+s)/2*.82,e=(a+b)/2;g.beginPath();g.moveTo(Math.cos(a)*r,Math.sin(a)*r);g.quadraticCurveTo(Math.cos(e)*c,Math.sin(e)*c,Math.cos(b)*s,Math.sin(b)*s);g.stroke()}}}));
 return{fuego,bocanadas,rayo,tela,humo:n=>bocanadas(n,{c:'#4a4643',vida:2.6,de:.5,a:2.1,op:.42}),vapor:n=>bocanadas(n,{c:'#eef3f6',vida:1.9,de:.35,a:1.7,op:.5}),aire:n=>bocanadas(n,{c:'#f3fbff',vida:.4,de:.05,a:.6,op:.5}),brasas:n=>bocanadas(n,{brasa:1,c:'#ffb35a',vida:1.3,de:.075,a:.02,op:1})}}
