/* Niebla por altura: se espesa en el valle y se aclara en lo alto de la peña, y se tiñe del color del sol cuando se mira hacia él.
   Sustituye el cálculo de niebla de todos los materiales a la vez; no añade ninguna pasada de dibujo. */
/* [espesor en el fondo, m hasta que se aclara, cota del fondo, tope] y [dirección del sol, fuerza] y [color hacia el sol, -] */
export const NIEBLA=new Float32Array(12);
export function nieblaPorAltura(THREE){const C=THREE.ShaderChunk;
 C.fog_pars_vertex=C.fog_pars_vertex.replace('varying float vFogDepth;','varying float vFogDepth;varying vec3 vAire;');
 C.fog_vertex=C.fog_vertex.replace('vFogDepth = - mvPosition.z;','vFogDepth = - mvPosition.z;vAire=mvPosition.xyz;');
 C.fog_pars_fragment=C.fog_pars_fragment.replace('varying float vFogDepth;','varying float vFogDepth;varying vec3 vAire;uniform vec4 uAire[3];');
 C.fog_fragment=C.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',`
 {float lar=length(vAire);vec3 dir=vAire*mat3(viewMatrix)/max(lar,.001);
 /* cantidad de niebla que atraviesa la mirada, sumada con exactitud a lo largo de todo el rayo */
 float H=uAire[0].y,sube=dir.y*lar/H,capa=abs(sube)>.001?(1.-exp(-sube))/sube:1.;
 float tau=uAire[0].x*exp(-(cameraPosition.y-uAire[0].z)/H)*lar*capa;/* bancos de niebla: no es igual de espesa en todas partes */vec2 q=(cameraPosition+dir*lar).xz;tau*=1.+.38*sin(q.x*.0105+1.7*sin(q.y*.0063))*sin(q.y*.0141+q.x*.0037);
 float f=min(1.-exp(-tau),uAire[0].w);
 float s=max(dot(dir,uAire[1].xyz),0.);vec3 c=mix(fogColor,uAire[2].xyz,uAire[1].w*(s*s*s*.45+pow(s,24.)*.4));
 gl_FragColor.rgb=mix(gl_FragColor.rgb,c,1.-(1.-f)*(1.-fogFactor));}`);
 for(const s of Object.values(THREE.ShaderLib))if(s.uniforms&&s.uniforms.fogColor)s.uniforms.uAire={value:NIEBLA}}
