/* Caídas con física real (Jolt Physics): quien recibe un golpe es un cuerpo rígido que rueda sobre el suelo.
   La librería (3 MB) se carga aparte, al empezar a pasear, para no frenar el arranque. */
export function fisica(){
 let J=null,mundo=null,bi=null,suelo=[];const vivos=new Set();
 import('./lib/jolt-physics.wasm-compat.js').then(m=>m.default()).then(Jolt=>{J=Jolt;
  const s=new J.JoltSettings(),par=new J.ObjectLayerPairFilterTable(2);par.EnableCollision(0,1);par.EnableCollision(1,1);
  const bp=new J.BroadPhaseLayerInterfaceTable(2,2);bp.MapObjectToBroadPhaseLayer(0,new J.BroadPhaseLayer(0));bp.MapObjectToBroadPhaseLayer(1,new J.BroadPhaseLayer(1));
  s.mObjectLayerPairFilter=par;s.mBroadPhaseLayerInterface=bp;s.mObjectVsBroadPhaseLayerFilter=new J.ObjectVsBroadPhaseLayerFilterTable(bp,2,par,2);
  mundo=new J.JoltInterface(s);J.destroy(s);bi=mundo.GetPhysicsSystem().GetBodyInterface()}).catch(e=>console.warn('Sin física',e));
 const crear=(hx,hy,hz,x,y,z,q,tipo,capa)=>{const medio=new J.Vec3(hx,hy,hz),pos=new J.RVec3(x,y,z),giro=new J.Quat(q.x,q.y,q.z,q.w),forma=new J.BoxShape(medio,.04,null),aj=new J.BodyCreationSettings(forma,pos,giro,tipo,capa);
  aj.mFriction=.8;aj.mRestitution=.15;const c=bi.CreateBody(aj);bi.AddBody(c.GetID(),J.EActivation_Activate);J.destroy(aj);J.destroy(medio);J.destroy(pos);J.destroy(giro);return c};
 const quitar=c=>{bi.RemoveBody(c.GetID());bi.DestroyBody(c.GetID())};
 const vec=(x,y,z,f)=>{const v=new J.Vec3(x,y,z);f(v);J.destroy(v)};
 return{
  get lista(){return !!mundo},
  /* medio: medias medidas del cuerpo; y: altura del suelo; q: orientación inicial; (ux,uz): dirección del golpe */
  lanzar({medio,x,y,z,q,ux,uz,fuerza=3}){if(!mundo||vivos.size>7)return null;const[hx,hy,hz]=medio;
   const losa=crear(4,.5,4,x,y-.5,z,{x:0,y:0,z:0,w:1},J.EMotionType_Static,0);suelo.push(losa);
   const c=crear(hx,hy,hz,x,y+hy+.02,z,q,J.EMotionType_Dynamic,1);
   vec(ux*fuerza,1.2,uz*fuerza,v=>bi.SetLinearVelocity(c.GetID(),v));vec(uz*fuerza*1.4,(Math.random()-.5)*2,-ux*fuerza*1.4,v=>bi.SetAngularVelocity(c.GetID(),v));
   const o={c,losa,hy,x,y,z,q:{x:q.x,y:q.y,z:q.z,w:q.w}};vivos.add(o);return o},
  /* libre(x0,z0,x,z): las paredes del mapa; si el cuerpo se mete en una, se le devuelve */
  paso(dt,libre){if(!vivos.size)return;mundo.Step(Math.min(dt,1/30),2);
   for(const o of vivos){const p=o.c.GetPosition(),px=p.GetX(),py=p.GetY(),pz=p.GetZ(),r=o.c.GetRotation();
    if(libre&&!libre(o.x,o.z,px,pz)){const v=new J.RVec3(o.x,py,o.z);bi.SetPosition(o.c.GetID(),v,J.EActivation_Activate);J.destroy(v);vec(0,0,0,w=>bi.SetLinearVelocity(o.c.GetID(),w))}else{o.x=px;o.z=pz}
    o.y=py;o.q.x=r.GetX();o.q.y=r.GetY();o.q.z=r.GetZ();o.q.w=r.GetW()}},
  soltar(o){if(!o||!vivos.delete(o))return;quitar(o.c);quitar(o.losa)}}}
