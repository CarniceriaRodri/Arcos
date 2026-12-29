/* El ritmo del pueblo: cuánta gente y cuántos coches hay en la calle según la hora y el día, y cuándo duerme cada cual. */
const TABLA=[.2,.12,.07,.06,.06,.08,.18,.5,.8,.92,1,1,1,1,.8,.5,.55,.8,.95,1,1,.85,.55,.34];
/* fin de semana: la noche se alarga */
export function aforo(h,dia=new Date().getDay()){h=((h%24)+24)%24;const i=Math.floor(h),a=TABLA[i],b=TABLA[(i+1)%24];let v=a+(b-a)*(h-i);if((dia===5||dia===6)&&h>=21.5||(dia===6||dia===0)&&h<4)v=Math.min(1,v+.28);return v}
export const ninos=h=>h>=8&&h<21.7;
/* 0 = todo el mundo despierto, 1 = todos en la cama. "nino" se acuesta antes; a primera hora de la tarde hay quien echa la siesta */
export function sueno(h,nino){const a=nino?21.8:23.2,b=nino?22.8:25,c=nino?7.5:6.3,d=nino?9:8.3,x=h<12?h+24:h;if(x>=a&&x<=24+d)return x<b?(x-a)/(b-a):x>24+c?Math.max(0,(24+d-x)/(d-c)):1;return h>15.3&&h<17?.25:0}
export const PARTE={amanecer:8,mediodia:13,tarde:18.5,noche:23.3,lluvia:17};
