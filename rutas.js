/* Rutas de paseo por parques y plazas con Recast Navigation: se calcula la zona pisable y por ella un camino. */
export function rutas(THREE){
 let core=null,gen=null;const hechos=new Map();
 Promise.all([import('@recast-navigation/core'),import('@recast-navigation/generators')]).then(async([c,g])=>{await c.init();core=c;gen=g}).catch(e=>console.warn('Sin rutas',e));
 const crear=(P,libre)=>{const X=P.map(p=>p[0]),Z=P.map(p=>p[1]),x0=Math.min(...X),z0=Math.min(...Z),x1=Math.max(...X),z1=Math.max(...Z),lado=Math.max(1,Math.max(x1-x0,z1-z0)/90);
  const dentro=(x,z)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)r=!r}return r};
  /* suelo en losetas: solo las que caen dentro del parque y no pisan un edificio */
  const v=[],t=[];for(let x=x0;x<x1;x+=lado)for(let z=z0;z<z1;z+=lado){const cx=x+lado/2,cz=z+lado/2;if(!dentro(cx,cz)||(libre&&!libre(cx,cz,cx,cz)))continue;
   const n=v.length/3;v.push(x,0,z, x,0,z+lado, x+lado,0,z+lado, x+lado,0,z);t.push(n,n+1,n+2,n,n+2,n+3)}
  if(!t.length)return null;const r=gen.generateSoloNavMesh(v,t,{cs:.4,ch:.2,walkableRadius:1,walkableHeight:5,walkableClimb:2});
  return r.success?new core.NavMeshQuery(r.navMesh):null};
 return{
  get lista(){return !!core},
  /* lista de puntos [x,z] de a hasta b dentro del parque P, o null */
  camino(P,a,b,libre){if(!core)return null;let q=hechos.get(P);if(q===undefined){q=crear(P,libre);hechos.set(P,q)}if(!q)return null;
   const r=q.computePath({x:a[0],y:0,z:a[1]},{x:b[0],y:0,z:b[1]},{halfExtents:{x:4,y:4,z:4}});
   return r.success&&r.path.length>1?r.path.slice(1).map(p=>[p.x,p.z]):null}}}
