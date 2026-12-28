/* Lo que pasa ahora mismo en el cielo de Arcos: hora de aquí, sitio exacto del sol y de la luna (con su fase) y el tiempo que hace.
   Sol y luna se calculan en el móvil. El tiempo (nubes, lluvia, viento y temperatura) viene de Open-Meteo.com, datos CC BY 4.0; solo se pide el de Arcos. */
const LAT=36.7485,LON=-5.8064,R=Math.PI/180,sen=Math.sin,cos=Math.cos;
function aHorizonte(ra,dec,d){const th=(280.16+360.9856235*d+LON)*R,H=th-ra,f=LAT*R,alt=Math.asin(sen(f)*sen(dec)+cos(f)*cos(dec)*cos(H)),az=Math.atan2(sen(H),cos(H)*sen(f)-Math.tan(dec)*cos(f));return{alto:alt/R,rumbo:(az/R+180+360)%360}}
const ecu=(l,b)=>{const e=23.4397*R;return[Math.atan2(sen(l)*cos(e)-Math.tan(b)*sen(e),cos(l)),Math.asin(sen(b)*cos(e)+cos(b)*sen(e)*sen(l))]},dias=ms=>ms/864e5-10957.5;
export function sol(ms){const d=dias(ms),M=(357.5291+.98560028*d)*R,l=M+(1.9148*sen(M)+.02*sen(2*M)+.0003*sen(3*M))*R+(102.9372+180)*R;return{...aHorizonte(...ecu(l,0),d),l}}
export function luna(ms){const d=dias(ms),L=(218.316+13.176396*d)*R,M=(134.963+13.064993*d)*R,F=(93.272+13.22935*d)*R,l=L+6.289*R*sen(M),b=5.128*R*sen(F),s=sol(ms),ang=Math.acos(Math.max(-1,Math.min(1,cos(b)*cos(l-s.l))));return{...aHorizonte(...ecu(l,b),d),luz:(1-cos(ang))/2,crece:sen(l-s.l)>0}}
export const direccion=({rumbo,alto})=>[sen(rumbo*R)*cos(alto*R),sen(alto*R),-cos(rumbo*R)*cos(alto*R)];
/* la hora de España, aunque el móvil esté puesto en otra */
let fmt=null;export function hora(ms=Date.now()){try{fmt=fmt||new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});const[h,m]=fmt.format(ms).split(':').map(Number);return h+m/60}catch(e){const d=new Date(ms);return d.getHours()+d.getMinutes()/60}}
export const reloj=(h=hora())=>`${Math.floor(h)}:${String(Math.floor(h%1*60+.001)).padStart(2,'0')}`;
/* el tiempo: se pide al empezar y cada cuarto de hora; si no hay red, vale lo último durante tres horas y, si no, cielo despejado */
const CL='arcos-tiempo-real',URL_='https://api.open-meteo.com/v1/forecast?latitude='+LAT+'&longitude='+LON+'&current=temperature_2m,weather_code,cloud_cover,precipitation,wind_speed_10m,wind_direction_10m&timezone=Europe%2FMadrid';
export const tiempo={listo:false,nubes:.12,lluvia:0,tormenta:false,niebla:0,viento:8,rumboV:270,grados:null,codigo:0,cuando:0};
const lee=c=>{const k=c.weather_code|0;Object.assign(tiempo,{listo:true,codigo:k,nubes:Math.max(0,Math.min(1,(c.cloud_cover??0)/100)),tormenta:k>=95,niebla:k===45||k===48?1:0,viento:c.wind_speed_10m??8,rumboV:c.wind_direction_10m??270,grados:Math.round(c.temperature_2m*10)/10,
 /* 0 = no llueve; llovizna, lluvia y chaparrón, según el código y los litros */lluvia:(k>=51&&k<=67||k>=80&&k<=82||k>=95)?Math.max(k<56?.3:k>=65&&k<=67||k===82||k>=95?.95:.6,Math.min(1,(c.precipitation||0)/3)):0});if(tiempo.lluvia)tiempo.nubes=Math.max(.85,tiempo.nubes)};
try{const g=JSON.parse(localStorage.getItem(CL));if(g&&Date.now()-g.t<108e5){lee(g.c);tiempo.cuando=g.t}}catch(e){}
let pide=false;export async function consulta(){if(pide||Date.now()-tiempo.cuando<9e5||document.hidden)return false;pide=true;try{const r=await fetch(URL_,{referrerPolicy:'no-referrer',signal:AbortSignal.timeout?AbortSignal.timeout(9000):undefined});if(!r.ok)throw r.status;const j=await r.json();if(!j.current)throw 0;lee(j.current);tiempo.cuando=Date.now();try{localStorage.setItem(CL,JSON.stringify({t:tiempo.cuando,c:j.current}))}catch(e){}return true}catch(e){tiempo.cuando=Date.now()-84e4;/* otro intento al minuto */return false}finally{pide=false}}
export const dibujo=noche=>{const t=tiempo;return t.tormenta?'⛈️':t.lluvia?'🌧️':t.niebla?'🌫️':t.nubes>.8?'☁️':t.nubes>.45?(noche?'☁️':'🌥️'):t.nubes>.15?(noche?'🌙':'🌤️'):noche?'🌙':'☀️'};
/* mezcla de dos horas de la paleta */
const mc=(a,b,k)=>{let o=0;for(const s of[16,8,0]){const x=a>>s&255,y=b>>s&255;o|=Math.round(x+(y-x)*k)<<s}return o};export const mezcla=(A,B,k)=>{const o={};for(const n in A){const a=A[n],b=B[n];o[n]=Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*k):typeof a==='number'&&/^(sol|cielo|suelo|zenit|medio|horizonte|halo|foto|niebla)$/.test(n)?mc(a,b,k):typeof a==='number'?a+((b??0)-a)*k:a}return o};
const paso=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
/* luz y colores que tocan en este momento */
export function paleta(HORAS,ms=Date.now()){const s=sol(ms),l=luna(ms),t=tiempo,h=hora(ms),alba=h<12,cero=HORAS.noche,bajo=alba?HORAS.amanecer:HORAS.tarde;let H=s.alto<2?mezcla({...cero},bajo,paso(-9,2,s.alto)):mezcla(bajo,HORAS.mediodia,paso(9,30,s.alto));
 const noche=1-paso(-8,-2,s.alto);H.lampara=noche>.5?1:0;H.mojado=0;const N={...HORAS.lluvia,lampara:H.lampara},gris=noche>.02?mezcla(N,{...HORAS.noche,sol:0x8a97b8,fuerza:.5,relleno:1.9,zenit:0x141a28,medio:0x1c2333,horizonte:0x2b3345,niebla:0x222a3a,brillo:0,aire:HORAS.lluvia.aire},noche):N;
 const c=t.nubes,k=Math.max(t.lluvia?.8+.2*t.lluvia:0,paso(.55,1,c)*.72),lamp=H.lampara;H=mezcla(H,gris,k);H.lampara=lamp;H.fuerza*=1-.35*c;H.mojado=t.lluvia?1:0;if(t.niebla){H.aire=[.06,26,.97,.2]}
 /* alumbra el sol; de noche, la luna según lo llena que esté */const conLuna=s.alto<-3,foco=conLuna?(l.alto>4?l:{rumbo:140,alto:42}):{rumbo:s.rumbo,alto:Math.max(s.alto,2.5)};if(conLuna){const q=l.alto>4?l.luz:0;H.fuerza*=.35+.8*q;H.relleno*=.8+.25*q}H.rumbo=foco.rumbo;H.alto=foco.alto;
 const nombre=t.lluvia?'lluvia':noche>.5?'noche':alba&&s.alto<14?'amanecer':s.alto>27||h>11&&h<16.5?'mediodia':'tarde';
 return{H,nombre,noche,oscuro:1-paso(-7,4,s.alto),sol:s,luna:l,nubes:c,h}}
