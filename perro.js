/* Perros con esqueleto y con cara: andares, juegos y mimos calculados aquí.
   La mandíbula no viene en el modelo como hueso; se abre moviendo sus vértices (la lista son saltos entre índices), y la lengua es una cinta que se dobla. */
import {cuerpo,armar} from './humano.js';
const S=Math.sin,C=Math.cos,PI=Math.PI,E=2.5/32767;
const DATOS={p1:{boca:[2,5,1,1,1,1,1,1,1,1,1,1,1,1,1,1,254,14,101,1,1,1,1,1,1,1,68,1,1,1,1,1,40,5,1,1,1,1,1,1,1,1,1,1,1,1,1,1,359,1,2,2,1,1,68,1,1,1,1,1,713,7,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,1,4,1,1,1,1,1,1,1,1,1,1,1,1,1],bisagra:[5480,3950],largo:300,lengua:[.021,.075,.408,.335],ojo:[.0515,.478,.3015],oreja:'cae',plato:{z:.33,r:.105,cab:[.47,.24],lomo:[.37,-.05]}},
 p2:{boca:[2,1,1,1,1,1,1,1,1,1,1,3,2,1,1,1,1,2,119,1,1,458,1,1,1,21,1,1,1,1,7,4,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,90,1,1,7,2,4,1,1,1,1,1,1,1,1,1,3,2,1,1,1,1,1,1,1,2,1,1,1,2,3,1,1,1,1,1,1,1,1,3,1,2,1,1,1,2],bisagra:[8150,7250],largo:500,lengua:[.026,.115,.6,.6],ojo:[.052,.7145,.6035],oreja:'alta',plato:{z:.51,r:.15,cab:[.8,.5],lomo:[.62,.05]}}};
/* deformaciones añadidas a la malla: 0 boca abierta, 1 orejas atrás (o sueltas, en las que cuelgan) */
function gestos(THREE,g,D,j){if(g.morphAttributes.position)return;const p=g.attributes.position,n=p.count,A=new Float32Array(n*3),B=new Float32Array(n*3),[by,bz]=[D.bisagra[0]*E,D.bisagra[1]*E];let i=0;
 for(const s of D.boca){i+=s;const y=p.getY(i)-by,z=p.getZ(i)-bz,a=.46*Math.max(0,Math.min(1,z/(D.largo*E)));A[i*3+1]=y*C(a)-z*S(a)-y;A[i*3+2]=y*S(a)+z*C(a)-z}
 const cz=j.huesos.indexOf('Head');for(let k=0;k<n;k++){let de=0;for(let q=0;q<4;q++)if(j.si[k*4+q]===cz)de+=j.sw[k*4+q];if(de<140)continue;const x=p.getX(k),y=p.getY(k),z=p.getZ(k);
  if(D.oreja==='alta'){if(y<.795||z<.44||z>.56)continue;const w=Math.min(1,(y-.795)/.03),a=-.62*w,u=y-.795,v=z-.505;B[k*3+1]=u*C(a)-v*S(a)-u;B[k*3+2]=u*S(a)+v*C(a)-v;B[k*3]=Math.sign(x)*.012*w}
  else{if(y>.468||z>.3||z<.19||Math.abs(x)<.058)continue;const w=Math.min(1,(.468-y)/.05),a=.75*w,s=Math.sign(x),u=Math.abs(x)-.06,v=y-.468;B[k*3]=s*(u*C(a)-v*S(a)-u);B[k*3+1]=u*S(a)+v*C(a)-v}}
 g.morphAttributes.position=[new THREE.BufferAttribute(A,3),new THREE.BufferAttribute(B,3)];g.morphTargetsRelative=true}
const GESTOS=['sienta','rueda','olfatea','mimo','come','panza','lame','ladra','salta','gira','reverencia','pata','sacude','echada'];
export async function perro(THREE,id){const{j,g,mat}=await cuerpo(THREE,id),D=DATOS[id];gestos(THREE,g,D,j);
 const{grupo,dentro,H}=armar(THREE,{j,g,mat});let malla=null;dentro.traverse(o=>{if(o.isSkinnedMesh)malla=o});malla.updateMorphTargets();return anima(THREE,{j,grupo,dentro,H,malla,M:malla.morphTargetInfluences,D})}
/* andares, gestos y cara de cualquier perro con estos huesos; M: cuánto abre la boca y cuánto echa atrás las orejas */
export function anima(THREE,{j,grupo,dentro,H,malla,M,D,cara}){const n=k=>j.huesos.indexOf(k),h=k=>H[n(k)],base=H.map(b=>b.quaternion.clone()),qp=new THREE.Quaternion(),qr=new THREE.Quaternion(),X=new THREE.Vector3(1,0,0),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(0,0,1);
 let fase=Math.random()*6,t=Math.random()*9,m=0,colaF=0,gt=0,gAnt=null,pulso=9,mudo=false;
 /* cabeza: brillo en los ojos y lengua */
 const CAB=h('Head');if(!cara){cara=new THREE.Group();cara.matrixAutoUpdate=false;cara.matrix.copy(malla.skeleton.boneInverses[n('Head')]);CAB.add(cara)}
 const br=new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false});if(D.ojo)for(const s of[-1,1]){const o=new THREE.Mesh(new THREE.SphereGeometry(.0019,8,6),br);o.position.set(s*D.ojo[0]-.002,D.ojo[1]+.003,D.ojo[2]+.001);cara.add(o)}
 const[LA,LL,LY,LZ]=D.lengua,NL=9,NW=6,lg=new THREE.BufferGeometry(),lp=new Float32Array((NL+1)*(NW+1)*3),li=[];
 for(let i=0;i<NL;i++)for(let k=0;k<NW;k++){const a=i*(NW+1)+k;li.push(a,a+NW+1,a+1,a+1,a+NW+1,a+NW+2)}
 lg.setAttribute('position',new THREE.BufferAttribute(lp,3));lg.setIndex(li);
 const lengua=new THREE.Mesh(lg,new THREE.MeshPhongMaterial({color:'#d9747c',shininess:55,specular:'#6a4a4a',side:THREE.DoubleSide}));lengua.frustumCulled=false;lengua.visible=false;cara.add(lengua);
 /* sale: 0 a 1; cae: cuánto se dobla hacia abajo (negativo, hacia arriba); lado: se le va a un lado */
 const saca=(sale,cae,lado,abre)=>{lengua.visible=sale>.04;if(!lengua.visible)return;const L=LL*sale,by=D.bisagra[0]*E,bz=D.bisagra[1]*E,a=.46*abre,y0=LY-by,z0=LZ-bz;let y=by+y0*C(a)-z0*S(a),z=bz+y0*S(a)+z0*C(a),x=0,g=-a*.6;
  for(let i=0;i<=NL;i++){const u=i/NL,w=LA*(u<.75?1:Math.sqrt(Math.max(0,1-((u-.75)/.25)**2)))*(.86+.14*S(u*PI));for(let k=0;k<=NW;k++){const v=k/NW*2-1,q=(i*(NW+1)+k)*3;lp[q]=x+v*w;lp[q+1]=y+(v*v-.3)*.006*C(g);lp[q+2]=z-(v*v-.3)*.006*S(g)}
   g-=cae/NL*(u>.12?1:.2);y+=S(g)*L/NL;z+=C(g)*L/NL;x+=lado*L/NL*u}lg.attributes.position.needsUpdate=true;lg.computeVertexNormals()};
 const gira=(b,eje,a)=>{if(!b||!a)return;qp.identity();for(let p=b.parent;p&&p!==dentro;p=p.parent)qp.premultiply(p.quaternion);b.quaternion.premultiply(qp.clone().invert().multiply(qr.setFromAxisAngle(eje,a)).multiply(qp))};
 const K={},/* al comer: cuánto baja el cuello y cuánto levanta el hocico */CO=D.come||(D.oreja==='cae'?[1.35,.55,-.3]:[1.62,.3,-.42]),hY=j.reposo[n('L_Thigh')][1],hZ=j.reposo[n('L_Thigh')][2],bl=D.oreja==='cae'?.6:1;for(const k of GESTOS)K[k]=0;let ate=0,can=0,fel=0,boca=0,ore=0,alza=0;
 return{grupo,alto:j.alto,M,get fase(){return fase},/* a qué distancia y de qué tamaño se le pone el plato; bebe: a lengüetadas; ritmo: los pequeños, más deprisa */plato:D.plato,bebe:false,ritmo:D.oreja==='cae'?1.15:.88,gesto:null,atento:0,/* contento, de 0 a 1; sube: cuánto se levanta de manos al lamer */feliz:0,sube:0,alLadrar:null,
  animar(dt,v){t+=dt;const gz=this.gesto;if(gz!==gAnt){gAnt=gz;gt=0;pulso=9}else gt+=dt;for(const k of GESTOS)K[k]+=((gz===k?1:0)-K[k])*Math.min(1,dt*(k==='ladra'?11:6));
   const sen=Math.max(K.sienta,K.pata),tum=Math.max(K.rueda,K.panza),ole=K.olfatea,mim=K.mimo,com=K.come,lam=K.lame,lad=K.ladra,rev=K.reverencia,sac=K.sacude,ech=K.echada;
   ate+=((this.atento?1:0)-ate)*Math.min(1,dt*5);fel+=((this.feliz||0)-fel)*Math.min(1,dt*2.5);/* jadea más después de correr */can+=((v>2.2?1:0)-can)*Math.min(1,dt*(v>2.2?.8:.18));m+=((v>.1?1:0)-m)*Math.min(1,dt*6);
   const gal=Math.max(0,Math.min(1,(v-2.2)/1.4));fase+=dt*(gal>.5?v*3.6:Math.max(5,v*8))*(v>.1?1:.0);H.forEach((b,i)=>b.quaternion.copy(base[i]));
   /* ladridos: golpe de cabeza, boca y cuerpo a la vez que el sonido */if(gz==='ladra'){pulso+=dt;const c=[.42,.42,1.05][Math.floor(gt/.63)%3];if(pulso>c){pulso=0;mudo=this.alLadrar?this.alLadrar()===false:false}}/* si le toca estar callado, se queda atento sin mover la boca */const gol=mudo?0:lad*Math.max(0,1-pulso/.24);
   /* saltos de alegría: primero se alza de manos y luego brinca */const bri=K.salta,sf=gt*5.2,vue=bri*Math.max(0,S(sf)),enc=bri*Math.max(0,-S(sf))*.5;
   alza+=((gz==='lame'?this.sube||0:bri*.32*Math.max(0,S(sf+.6)))-alza)*Math.min(1,dt*(gz==='lame'?5:12));const ago=bl<1?0:com*.45,rot=alza-.36*rev-.3*ago;
   for(const[l,k]of[['L',0],['R',PI]]){const kg=l==='L'?0:PI*(1-.8*gal),a=fase+kg,b=a+PI*(gal>.5?.9:1),amp=1+.55*gal,sa=S(a),sb=S(b),pa=l==='R'?K.pata:0,pat=K.panza*S(t*7+k)*.35;
    gira(h(l+'_UpperArm'),X,-sa*.42*m*amp+.5*sen-(1.15+.18*S(t*4))*pa-.95*rev-.5*ago-bl*.5*vue-bl*.35*alza+(.7*bl+pat)*K.panza+.25*enc+.5*ech);
    gira(h(l+'_Forearm'),X,-Math.max(0,C(a))*.75*m-.55*pa+.1*rev+.25*ago-bl*.75*vue-(1.5*bl+pat)*K.panza-bl*.45*alza-.4*enc-2.15*ech);
    gira(h(l+'_Hand'),X,Math.max(0,C(a))*.6*m+.7*pa+bl*.8*vue+1.2*bl*K.panza+bl*.5*alza+.8*rev+1.5*ech);
    gira(h(l+'_Thigh'),X,-sb*.4*m*amp-1.15*sen+rot-(.55+pat)*K.panza+.45*vue-.4*enc-1.25*ech);
    gira(h(l+'_Calf'),X,Math.max(0,C(b))*.55*m+1.25*sen+(.9-pat)*K.panza+.25*vue+.75*enc+2.0*ech);
    gira(h(l+'_Foot'),X,-Math.max(0,C(b))*.4*m-.6*K.panza-.35*enc-.75*ech)}
   dentro.position.set(0,Math.abs(S(fase))*(.012+.05*gal)*m-(D.asiento||.07)*sen+vue*.3-enc*.06-(D.echada||.16)*ech,0);dentro.rotation.x=-.5*sen+S(fase)*.09*gal-rot;
   if(rot){/* gira sobre las patas de atrás */dentro.position.y+=hY*(1-C(rot))-hZ*S(rot);dentro.position.z=hZ*(1-C(rot))+hY*S(rot)}
   {const th=tum>.01?(K.rueda>K.panza?tum*(PI*.5+(gz==='rueda'?S(t*3.2)*1.5:0)):tum*(PI*.95+.16*S(t*4.4))):0,hc=D.tumba?D.tumba[0]:j.alto*.62;dentro.rotation.z=th+sac*.24*S(gt*34);dentro.position.x=hc*S(th);if(th)dentro.position.y+=tum*((D.tumba?D.tumba[1]:bl<1?.1:.14)-hc*C(th))}
   /* el cuello son dos huesos por encima de los hombros: así baja la cabeza hasta el suelo sin arrastrar las patas */const beb=this.bebe?1:0,rit=this.ritmo||1,boc=S(t*(beb?21:12)*rit),cu=S(fase*2)*.03*m+S(t*.6)*.05*(1-com)+(bl<1?1.1:.9)*ole+.4*sen+com*(beb?.02:.05)*boc-(this.aparta||0)*.42-ate*(1-com)*(1-lam)*.3-.12*mim-.55*rev-(bl<1?0:.1)*alza-.22*gol+(D.nuca??(bl<1?.35:1.0+.3*ate))*K.panza+(D.nuca||0)*K.rueda;gira(h('Neck1'),X,cu*.6+com*CO[0]);gira(h('Neck2'),X,cu*.4+com*CO[1]);
   gira(h('Neck1'),Y,(1-m)*(1-ate)*(1-com)*S(t*.45)*.35+.55*K.gira);
   /* ladea la cabeza al mirarte, respira, y el lomo acompaña a las patas */
   gira(CAB,Z,ate*(1-m)*(1-lam)*.3*Math.max(0,S(t*.8))**3+mim*.22*S(t*1.7)+.3*sac*S(gt*34+.9)+.12*lam*S(t*2.3));
   gira(CAB,X,com*CO[2]+can*.05*S(t*15)*(1-m)-.42*gol+lam*(.02-.15*S(t*17))-.18*fel*(1-com)*(1-lam)*(1-tum)+(D.nuca?.1:.4)*K.panza);gira(CAB,Y,.35*K.gira+.16*lam*S(t*1.9));
   gira(h('Spine1'),X,(.012+.02*can)*S(t*(2.4+7*can))*(1-m)+.1*gal*S(fase)*m);gira(h('Spine1'),Y,.07*S(fase)*m*(1-gal)+(.07*mim+.05*fel*(1-m))*S(t*15)+.42*K.gira);
   gira(h('Pelvis'),Z,.045*S(fase)*m*(1-gal)+(.05*mim+.04*fel*(1-m))*S(t*15+.6)-.2*sac*S(gt*34+1.6));dentro.position.y-=(D.agacha||.02)*com;
   {/* la cola dice cómo está: alta y deprisa si está contento */const c=Math.max(gz&&gz!=='olfatea'?.6:0,mim,fel,ate*.75),w=9-m*3+c*9,am=.32+.34*c;colaF+=dt*w;gira(h('Tail'),X,-.35*c+.12*gal-.3*rev);['Tail','Tail1','Tail2','Tail3'].forEach((n,i)=>gira(h(n),Y,S(colaF-i*.55)*am*(i?.5:1)+(i<2?.4*K.gira:0)))}
   /* la cara: boca abierta y lengua fuera de puro contento, jadeo, orejas atrás */
   const jad=Math.max(fel,can,tum*.8)*(1-com)*(1-ole),qb=Math.max(jad*(.62+.16*S(t*13)),gol,lam*.5,com*(beb?.3+.12*boc:.25+.25*boc));boca+=(qb-boca)*Math.min(1,dt*22);
   ore+=(Math.max(fel*.75,mim*.9,lam,gal*.6,K.panza,vue)-ore)*Math.min(1,dt*6);M[0]=boca;M[1]=D.oreja==='cae'?Math.max(0,.15*fel+.9*vue+.55*gal*Math.abs(S(fase))+.9*sac*Math.abs(S(gt*17))+.7*K.gira):ore;
   const lf=.5+.5*S(t*17);if(lam>.3)saca(.55+.55*lf,1.0-2.3*lf,.1*S(t*3),boca);else if(com>.3){const u=.5+.5*boc;beb?saca(.45+.55*u,1.7-2.3*(1-u),0,boca):saca(.12+.2*u,1.2,0,boca)}else saca(Math.max(0,(boca-.3)*1.7)*(1-lad),1.55+.12*S(t*13),.2*S(t*.23+1),boca)}}}
