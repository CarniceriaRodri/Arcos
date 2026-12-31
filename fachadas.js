/* Detalle de las fachadas cercanas: se construye por zonas de 48 m alrededor de quien pasea y se retira al alejarse.
   Sobre la pared básica se monta una "piel" de 22 cm con los huecos abiertos de verdad, así que puertas y ventanas tienen fondo.
   Cada casa saca su carácter (carpintería, rejas, zócalo, persianas…) de su propia semilla y de si está en el casco. */
const CELDA=48,CERCA=64,LEJOS=96,PIEL=.22;
export const celdaDe=(x,z)=>Math.floor(x/CELDA)+','+Math.floor(z/CELDA);
export function fachadas(THREE,{escena,muros,material,alTerminar}){
 const c=new THREE.Color(),memo=new Map(),col=h=>{let v=memo.get(h);if(!v){c.set(h);memo.set(h,v=[c.r*65535,c.g*65535,c.b*65535])}return v};
 /* cada zona se va haciendo a ratos de 4 ms, para no dar tirones */
 function* construir(lista){const P=[],N=[],C=[],/* caras en tres grupos: lo que sobresale y da sombra, lo demás y lo menudo (barrotes y listones de menos de 4,5 cm) */S=[],X=[],Z=[];let wa=[0,0],wx=0,wz=0;
  const v3=(p,n,k)=>{P.push(p[0],p[1],p[2]);N.push(n[0]*127,n[1]*127,n[2]*127,0);C.push(k[0],k[1],k[2])};
  const cara=(a,b,d,e,n,k)=>{const o=P.length/3;v3(a,n,k);v3(b,n,k);v3(d,n,k);v3(e,n,k);const sale=v=>(v[0]-wa[0])*wx+(v[2]-wa[1])*wz,q=Math.max(sale(a),sale(b),sale(d),sale(e))>PIEL+.12,l1=(b[0]-a[0])**2+(b[1]-a[1])**2+(b[2]-a[2])**2,l2=(d[0]-b[0])**2+(d[1]-b[1])**2+(d[2]-b[2])**2;(q?S:Math.min(l1,l2)<.002?Z:X).push(o,o+1,o+2,o,o+2,o+3)};
  for(const w of lista){yield;wa=w.a;wx=w.nx;wz=w.nz;const s=w.seed,r=k=>((s>>>(k%23))%89)/89,{ux,uz,nx,nz}=w,casco=w.casco;
   const F=[nx,0,nz],I=[-ux,0,-uz],D=[ux,0,uz],U=[0,1,0],B=[0,-1,0],p=(x,y,q)=>[w.a[0]+ux*x+nx*q,y,w.a[1]+uz*x+nz*q];
   const frente=(x0,x1,y0,y1,q,k)=>{if(x1-x0>.004&&y1-y0>.004)cara(p(x0,y0,q),p(x1,y0,q),p(x1,y1,q),p(x0,y1,q),F,k)};
   /* caja apoyada en la pared, sin cara trasera; q0 y q1 = de dónde a dónde sale */
   const caja=(x0,x1,y0,y1,q0,q1,k,tapa=true)=>{frente(x0,x1,y0,y1,q1,k);cara(p(x0,y0,q0),p(x0,y0,q1),p(x0,y1,q1),p(x0,y1,q0),I,k);cara(p(x1,y0,q1),p(x1,y0,q0),p(x1,y1,q0),p(x1,y1,q1),D,k);
    if(tapa){cara(p(x0,y1,q1),p(x1,y1,q1),p(x1,y1,q0),p(x0,y1,q0),U,k);cara(p(x0,y0,q0),p(x1,y0,q0),p(x1,y0,q1),p(x0,y0,q1),B,k)}};
   const barra=(x,y0,y1,q,g,k)=>{frente(x-g,x+g,y0,y1,q+g,k);cara(p(x-g,y0,q-g),p(x-g,y0,q+g),p(x-g,y1,q+g),p(x-g,y1,q-g),I,k);cara(p(x+g,y0,q+g),p(x+g,y0,q-g),p(x+g,y1,q-g),p(x+g,y1,q+g),D,k)};
   const blanco=col(w.blanco),madera=col(casco||w.plaza?['#4a3022','#5b2a20','#2f4434','#3b2a1e'][s%4]:['#f1efe8','#5a3a26','#8b9093','#f1efe8','#4a3022'][s%5]),claro=!casco&&[0,2,3].includes(s%5);
   const hierro=col(!casco&&r(4)<.35?'#e6e5e0':'#1f2022'),recerco=col(w.albero?'#cf9a3c':w.plaza?'#d9cfb8':casco&&r(6)<.3?'#bfa77e':w.blanco),conRecerco=w.albero||w.plaza||(casco&&r(6)<.3);
   const zoc=r(9)<.62?col((casco?['#b7a586','#a8a196','#c9a35f','#b7a586']:['#80695e','#8f8a82','#a09a90','#6f7a80'])[(s>>>5)%4]):null,vidrio=col('#22333f'),vidrio2=col('#2b3d4a'),encendido=col('#33333f'),alf=col(r(12)<.4?'#a5583c':'#e6e1d5');
   const bajante=r(14)<.35,aire=!casco&&r(17)<.3,e0=w.e0?PIEL:0,e1=w.e1?PIEL:0,y1=w.alero;
   /* piel de la pared, vano a vano (en las cuestas cada vano tiene su altura) */
   /* barriadas blancas de pisos y casas nuevas: remates sacados de la calle Bulería (repisas, tejadillos, vuelos de balcón, rejillas y chorretones) */
   const barrio=!casco&&!w.plaza&&r(7)<.62,sucio=col('#dedad0'),sucio2=col('#d3cec2'),chorros=(x,y,z)=>{if((z+s)%5>2)return;for(let q=0;q<4;q++){const d=(((z*7+q*13+s)%17)/17-.5)*.7,l=.35+((z*3+q*5+s)%11)/11*.9,g=.012+((z+q*3)%5)*.006;frente(x+d-g,x+d+g,y-l,y,PIEL+.004,q%2?sucio:sucio2)}};
   const nk=w.vanos.length;
   w.vanos.forEach((v,i)=>{const X0=v.x0-(i?0:e0),X1=v.x1+(i===nk-1?e1:0),H=v.huecos;
    if(!H.length)frente(X0,X1,w.low,y1,PIEL,blanco);
    else{let y=w.low;const an=Math.max(...H.map(h=>h.an)),xi=v.x-an/2,xd=v.x+an/2;frente(X0,xi,w.low,y1,PIEL,blanco);frente(xd,X1,w.low,y1,PIEL,blanco);
     for(const h of H){frente(xi,xd,y,h.y,PIEL,blanco);const a=v.x-h.an/2,b=v.x+h.an/2,t=h.y+h.al;if(h.an<an-.01){frente(xi,a,h.y,t,PIEL,blanco);frente(b,xd,h.y,t,PIEL,blanco)}y=t}
     frente(xi,xd,y,y1,PIEL,blanco)}
    /* zócalo, interrumpido en las puertas */
    if(zoc){const pu=H.find(h=>h.t===2||h.t===5||h.t===6),z1=v.base+.85,q=PIEL+.025;const zo=(m,n)=>{frente(m,n,w.low,z1,q,zoc);cara(p(m,z1,q),p(n,z1,q),p(n,z1,PIEL),p(m,z1,PIEL),U,zoc)};if(pu){zo(X0,v.x-pu.an/2-(conRecerco?.15:0));zo(v.x+pu.an/2+(conRecerco?.15:0),X1)}else{zo(X0,X1)}}
    for(const h of H){const a=v.x-h.an/2,b=v.x+h.an/2,y0=h.y,t=y0+h.al,m=v.x,z=(s+i*7+h.f*13)%31,FO=.085;
     /* mochetas, dintel y vierteaguas: el grosor del muro */
     cara(p(a,y0,PIEL),p(a,y0,0),p(a,t,0),p(a,t,PIEL),D,blanco);cara(p(b,y0,0),p(b,y0,PIEL),p(b,t,PIEL),p(b,t,0),I,blanco);cara(p(a,t,0),p(b,t,0),p(b,t,PIEL),p(a,t,PIEL),B,blanco);cara(p(a,y0,PIEL),p(b,y0,PIEL),p(b,y0,0),p(a,y0,0),U,alf);
     if(conRecerco){const q=PIEL+.03;caja(a-.15,a,y0-(h.t===2||h.t>4?0:.02),t+.15,PIEL,q,recerco,false);caja(b,b+.15,y0-(h.t===2||h.t>4?0:.02),t+.15,PIEL,q,recerco,false);caja(a,b,t,t+.15,PIEL,q,recerco);if(casco&&h.t<5)caja(a-.2,b+.2,t+.15,t+.21,PIEL,PIEL+.09,recerco)}
     /* local comercial: el escaparate lo pone locales.js */if(h.t===6){frente(a,b,y0,t,.02,col('#20262b'));continue}
     if(h.t===2){/* puerta de tablero con cuarterones, montante y llamador */
      const ct=al2=>y0+al2*h.al,dos=h.an>1.05,g=.045;frente(a,b,y0,t,FO,madera);
      for(const x of[a+g,b-g])caja(x-g,x+g,y0,t,FO,FO+.05,madera,false);caja(a,b,t-.08,t,FO,FO+.05,madera);
      const osc=col(claro?'#cfcdc6':'#2a1a11'),tb=dos?[[a+.12,m-.05],[m+.05,b-.12]]:[[a+.14,b-.14]];
      if(z%3===0){frente(a+.1,b-.1,ct(.80),t-.1,FO+.012,vidrio);caja(a,b,ct(.78),ct(.80),FO,FO+.05,madera)}
      for(const[x0,x1]of tb)for(const[l0,l1]of z%3===0?[[.05,.28],[.33,.75]]:[[.05,.26],[.31,.60],[.65,.93]]){frente(x0,x1,ct(l0),ct(l1),FO+.008,osc);caja(x0+.05,x1-.05,ct(l0)+.05,ct(l1)-.05,FO,FO+.035,madera)}
      if(dos)barra(m,y0,ct(z%3?.96:.77),FO+.03,.018,osc);const la=col('#b08d3c');caja(m+(dos?.07:h.an*.32),m+(dos?.12:h.an*.32+.05),ct(.44),ct(.49),FO+.03,FO+.08,la);
      caja(a-.1,b+.1,v.base-.25,y0+.03,0,PIEL+.16,col('#a9a294'));
      /* número de la casa */frente(b+.22,b+.38,y0+1.65,y0+1.81,PIEL+.012,col('#f6f5ee'));frente(b+.27,b+.33,y0+1.68,y0+1.78,PIEL+.016,col('#24406e'));
      if(barrio){const x=a-.3,k=col('#b9bcbd');caja(x-.07,x+.07,y0+1.3,y0+1.54,PIEL,PIEL+.03,k);frente(x-.045,x+.045,y0+1.35,y0+1.45,PIEL+.034,col('#4a4e50'));if(z%3)for(let q=0;q<2;q++)caja(b+.2,b+.55,y0+1.02+q*.14,y0+1.14+q*.14,PIEL,PIEL+.05,col('#c7c9c8'))}
      if(r(3)<.4){const x=a-.38,f=col('#1c1c1c');caja(x-.02,x+.02,y0+2.5,y0+2.54,PIEL,PIEL+.3,f);caja(x-.09,x+.09,y0+2.18,y0+2.44,PIEL+.16,PIEL+.34,col('#ffe9b0'));caja(x-.12,x+.12,y0+2.44,y0+2.5,PIEL+.13,PIEL+.37,f)}
      continue}
     if(h.t===5){/* cochera */const ch=col(['#9aa0a3','#6d4a33','#e3e1da','#5f6b62'][z%4]),li=col(['#7f8588','#533624','#c3c1b9','#48534b'][z%4]);frente(a,b,y0,t,FO,ch);
      if(z%2)for(let q=1;q<11;q++)frente(a,b,y0+q*h.al/11-.012,y0+q*h.al/11+.012,FO+.006,li);else for(let q=1;q<9;q++)frente(a+q*h.an/9-.01,a+q*h.an/9+.01,y0,t,FO+.006,li);continue}
     if(h.t===4){/* cierro acristalado sobre repisa moldurada */
      const q1=PIEL+.42,x0=a-.18,x1=b+.18,Y0=y0-.12,Y1=t+.08;caja(x0-.08,x1+.08,Y0-.1,Y0,PIEL,q1+.07,blanco);caja(x0-.02,x1+.02,Y0-.2,Y0-.1,PIEL,q1-.06,blanco);caja(x0,x1,Y0,Y1,PIEL,q1-.03,h.luz?encendido:vidrio2,false);
      const g=.035,ns=3;for(let q=0;q<=ns;q++)barra(x0+g+(x1-x0-2*g)*q/ns,Y0,Y1,q1-.03,g,madera);for(const f of[0,.34,.96])caja(x0,x1,Y0+(Y1-Y0)*f,Y0+(Y1-Y0)*f+.06,PIEL,q1+.005,madera);
      caja(x0-.08,x1+.08,Y1,Y1+.08,PIEL,q1+.08,blanco);cara(p(x0-.06,Y1+.08,q1+.06),p(x1+.06,Y1+.08,q1+.06),p(x1-.05,Y1+.3,PIEL),p(x0+.05,Y1+.3,PIEL),[nx*.6,.8,nz*.6],col('#a5583c'));continue}
     /* ventana o puerta de balcón: cristal, marco, hojas y persiana */
     frente(a,b,y0,t,FO,h.luz?encendido:z%2?vidrio:vidrio2);const g=.032;if(z%5<2)frente(a+.05,m-.04,y0+.05,t-.05,FO+.004,col(z%2?'#c9c5ba':'#8f9698'));/* visillo */
     for(const x of[a+g,b-g])barra(x,y0,t,FO+.02,g,madera);barra(m,y0,t,FO+.024,g*1.15,madera);caja(a,b,y0,y0+.07,FO,FO+.05,madera);caja(a,b,t-.07,t,FO,FO+.05,madera);
     if(casco||!claro){frente(a,b,y0+h.al*.64,y0+h.al*.64+.045,FO+.045,madera);if(z%4===0){/* postigos entornados */for(const[x0,x1]of[[a+.06,m-.04],[m+.04,b-.06]])frente(x0,x1,y0+.08,t-.08,FO+.03,madera)}}
     else{const baja=[0,.25,.45,.7,1][z%5]*(h.al-.14)+.14,pe=col(['#e2dfd6','#c9c6bd','#d8d2c0'][s%3]),li=col('#a9a59b');caja(a,b,t-.16,t,FO,FO+.1,pe);if(baja>.2){frente(a+.03,b-.03,t-baja,t-.16,FO+.06,pe);for(let y=t-.24;y>t-baja;y-=.13)frente(a+.03,b-.03,y,y+.014,FO+.064,li)}}
     if(h.t===3){/* balcón: losa moldurada y barandilla de barrotes */
      const x0=a-.42,x1=b+.42,q1=PIEL+.62,yl=y0-.04;caja(x0,x1,yl-.1,yl,PIEL,q1,blanco);caja(x0+.07,x1-.07,yl-.17,yl-.1,PIEL,q1-.1,blanco);if(barrio){caja(x0+.13,x1-.13,yl-.28,yl-.17,PIEL,q1-.2,blanco);caja(x0+.26,x1-.26,yl-.38,yl-.28,PIEL,q1-.34,blanco);caja(x0+.42,x1-.42,yl-.48,yl-.38,PIEL,q1-.47,blanco);chorros(m,yl-.48,z)}
      const n=Math.round((x1-x0)/.135),qb=q1-.06;for(let q=0;q<=n;q++)barra(x0+.05+(x1-x0-.1)*q/n,yl,yl+1,qb,q%n?.009:.018,hierro);
      for(const l of[x0+.05,x1-.05])for(let q=1;q<4;q++)barra(l,yl,yl+1,PIEL+q*.13,.009,hierro);
      for(const[Y,g2]of[[yl+.09,.012],[yl+1,.022]]){caja(x0+.03,x1-.03,Y-g2,Y+g2,qb-g2,qb+g2,hierro);for(const l of[x0+.05,x1-.05])caja(l-g2,l+g2,Y-g2,Y+g2,PIEL,qb,hierro)}
      if(!casco&&z%7===0){const to=col(['#3f6650','#b5652f','#d8cdb0'][s%3]);cara(p(x0,t-.25,q1+.25),p(x1,t-.25,q1+.25),p(x1,t+.2,PIEL+.02),p(x0,t+.2,PIEL+.02),[nx*.45,.89,nz*.45],to);frente(x0,x1,t-.42,t-.25,q1+.25,to)}
      if(z%5===1)for(const x of[x0+.25,x1-.3]){caja(x-.1,x+.1,yl,yl+.2,q1-.32,q1-.13,col('#a65532'));caja(x-.16,x+.16,yl+.2,yl+.36,q1-.38,q1-.08,col('#33492a'))}
     }else{
      caja(a-.07,b+.07,y0-.055,y0+.005,PIEL-.02,PIEL+.055,alf);
      if(h.f===0||casco&&h.t===1&&(s+i*3+h.f)%5<2){/* reja: volada en el casco, a paño fuera */
       const vol=casco||r(19)<.35,q=vol?PIEL+.17:PIEL-.05,x0=vol?a-.07:a+.02,x1=vol?b+.07:b-.02,Y0=vol?y0-.08:y0+.02,Y1=vol?t+.08:t-.02,n=Math.max(4,Math.round((x1-x0)/.14));
       for(let i2=0;i2<=n;i2++)barra(x0+(x1-x0)*i2/n,Y0,Y1,q,.009,hierro);for(const f of vol?[0,.33,.67,1]:[.12,.5,.88])caja(x0,x1,Y0+(Y1-Y0)*f-.011,Y0+(Y1-Y0)*f+.011,q-.012,q+.013,hierro,false);
       if(vol){for(const x of[x0,x1])for(const f of[0,.33,.67,1])caja(x-.01,x+.01,Y0+(Y1-Y0)*f-.01,Y0+(Y1-Y0)*f+.01,PIEL,q,hierro);if(casco&&(s+i*5)%10<7){/* la reja de Arcos: guardapolvo moldurado arriba y repisa con su ménsula abajo, como en la calle Escribanos */
         caja(x0-.03,x1+.03,Y1,Y1+.07,PIEL,q+.05,blanco);caja(x0-.09,x1+.09,Y1+.07,Y1+.13,PIEL,q+.11,blanco);caja(x0-.14,x1+.14,Y1+.13,Y1+.19,PIEL,q+.16,blanco);cara(p(x0-.14,Y1+.19,q+.16),p(x1+.14,Y1+.19,q+.16),p(x1+.02,Y1+.33,PIEL),p(x0-.02,Y1+.33,PIEL),[nx*.6,.8,nz*.6],blanco);
         caja(x0-.1,x1+.1,Y0-.1,Y0-.01,PIEL,q+.09,blanco);caja(x0-.04,x1+.04,Y0-.17,Y0-.1,PIEL,q+.03,blanco);caja(x0+.03,x1-.03,Y0-.3,Y0-.17,PIEL,q-.06,blanco)}else{caja(x0-.04,x1+.04,Y0-.09,Y0-.01,PIEL,q+.04,blanco);if(barrio){caja(x0-.08,x1+.08,Y1+.02,Y1+.09,PIEL,q+.05,blanco);caja(x0-.03,x1+.03,Y1+.09,Y1+.14,PIEL,q-.02,blanco);caja(x0+.03,x1-.03,Y0-.16,Y0-.09,PIEL,q-.03,blanco);caja(m-h.an*.27,m+h.an*.27,Y0-.36,Y0-.16,PIEL,PIEL+.06,blanco);chorros(m,Y0-.36,z)}}}
      }else if(barrio&&h.f>0&&z%4!==1&&z%7<5){/* repisa con su ménsula, como en Bulería */caja(a-.2,b+.2,y0-.09,y0-.02,PIEL,PIEL+.15,blanco);caja(a-.13,b+.13,y0-.16,y0-.09,PIEL,PIEL+.1,blanco);caja(m-h.an*.26,m+h.an*.26,y0-.36,y0-.16,PIEL,PIEL+.055,blanco);chorros(m,y0-.36,z)}
      else if(aire&&z%4===1){const x=b+.55<X1-.1?b+.55:m,Y=b+.55<X1-.1?y0+.1:y0-.78,k=col('#e4e4df'),g3=col('#3c4144');caja(x-.4,x+.4,Y,Y+.55,PIEL+.03,PIEL+.33,k);chorros(x,Y,z+3);const O=p(x-.1,Y+.275,PIEL+.335);for(let q=0;q<8;q++){const f=A=>p(x-.1+Math.cos(A)*.21,Y+.275+Math.sin(A)*.21,PIEL+.335);X.push(P.length/3,P.length/3+1,P.length/3+2);v3(O,F,g3);v3(f(q*Math.PI/4),F,g3);v3(f((q+1)*Math.PI/4),F,g3)}}
      else if(z%9===2&&casco){caja(m-.3,m+.3,y0+.005,y0+.16,PIEL-.02,PIEL+.15,col('#a65532'));caja(m-.34,m+.34,y0+.16,y0+.3,PIEL-.04,PIEL+.18,col('#33492a'));for(const d of[-.2,.02,.21])caja(m+d-.05,m+d+.05,y0+.29,y0+.37,PIEL+.02,PIEL+.13,col(['#c8262b','#d9467a','#e8e2da'][s%3]))}}
    }});
   const X0=w.vanos[0].x0-e0,X1=w.vanos[nk-1].x1+e1;
   if(barrio){/* cornisa de tres vuelos bajo el alero */const y=w.inclinado?y1-.1:w.techo-.08;caja(X0,X1,y-.22,y,PIEL,PIEL+.17,blanco);caja(X0,X1,y-.38,y-.22,PIEL,PIEL+.1,blanco);caja(X0,X1,y-.48,y-.38,PIEL,PIEL+.05,blanco);/* rejillas de sótano donde la calle cae */if(r(18)<.5)for(const v of w.vanos){if(v.huecos.some(h=>h.f===0&&h.t!==0)||v.base-w.low<.5||(v.x*3+s|0)%3)continue;const y=v.base+.16;frente(v.x-.42,v.x+.42,y,y+.5,PIEL+.012+(zoc?.03:0),col('#1f2123'));for(let q=0;q<6;q++)frente(v.x-.4,v.x+.4,y+.03+q*.08,y+.065+q*.08,PIEL+.022+(zoc?.03:0),col('#3a3d40'))}}
   /* cantos de la piel donde no hay otra pared que siga */
   if(!w.e0)cara(p(X0,w.low,0),p(X0,w.low,PIEL),p(X0,y1,PIEL),p(X0,y1,0),I,blanco);if(!w.e1)cara(p(X1,w.low,PIEL),p(X1,w.low,0),p(X1,y1,0),p(X1,y1,PIEL),D,blanco);
   if(w.inclinado){/* bocatejas del alero y canalón */
    const te=col(w.teja),te2=col(w.teja2),n=Math.round((X1-X0)/.25),pa=(X1-X0)/n;caja(X0,X1,y1-.1,y1-.01,PIEL,PIEL+.1,blanco);
    for(let q=0;q<n;q++){const x=X0+(q+.5)*pa,g=pa*.36,A=[p(x-g,y1,PIEL+.24),p(x-g*.6,y1+.075,PIEL+.24),p(x+g*.6,y1+.075,PIEL+.24),p(x+g,y1,PIEL+.24)],Z=[p(x-g,y1+.16,-.12),p(x-g*.6,y1+.235,-.12),p(x+g*.6,y1+.235,-.12),p(x+g,y1+.16,-.12)],k=(s+q*7)%5<2?te2:te;
     cara(A[0],A[3],A[2],A[1],F,te2);cara(A[0],A[1],Z[1],Z[0],[I[0]*.7,.7,I[2]*.7],k);cara(A[1],A[2],Z[2],Z[1],[nx*.3,.95,nz*.3],k);cara(A[2],A[3],Z[3],Z[2],[D[0]*.7,.7,D[2]*.7],k)}
    cara(p(X0,y1-.005,PIEL+.2),p(X1,y1-.005,PIEL+.2),p(X1,y1+.13,-.05),p(X0,y1+.13,-.05),[nx*.3,.95,nz*.3],te2);
    if(!casco&&r(16)<.5)caja(X0,X1,y1-.1,y1,PIEL+.2,PIEL+.31,col('#b4b8b8'));
   }else{caja(X0-.03,X1+.03,y1-.02,y1+.06,-.12,PIEL+.05,blanco);if(casco||r(13)<.5){caja(X0,X1,w.techo-.02,w.techo+.06,PIEL,PIEL+.1,blanco);caja(X0,X1,w.techo-.08,w.techo-.02,PIEL,PIEL+.05,blanco)}}
   if(bajante&&X1-X0>3){const x=X1-.2,k=col(casco?w.blanco:'#b9bdbd');barra(x,w.low,w.inclinado?y1-.05:w.techo,PIEL+.06,.042,k)}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(N),4,true));g.setAttribute('color',new THREE.BufferAttribute(new Uint16Array(C),3,true));
  const ns=S.length,nx_=ns+X.length,nt=nx_+Z.length,I=P.length>196605?new Uint32Array(nt):new Uint16Array(nt);I.set(S);I.set(X,ns);I.set(Z,nx_);g.setIndex(new THREE.BufferAttribute(I,1));const m=new THREE.Mesh(g,material);/* en el mapa de sombras solo entra lo que sobresale: la pared ya la da la casa */let ver=nt;m.onBeforeShadow=()=>g.setDrawRange(0,ns);m.onAfterShadow=()=>g.setDrawRange(0,ver);m.userData.menudo=si=>{ver=si?nt:nx_;g.setDrawRange(0,ver)};m.castShadow=m.receiveShadow=true;m.userData.detalle=true;m.matrixAutoUpdate=false;g.computeBoundingSphere();return m}
 const vivas=new Map();let pendiente=false,obra=null;
 const lejania=(k,x,z)=>{const[i,j]=k.split(',').map(Number),dx=Math.max(i*CELDA-x,0,x-(i+1)*CELDA),dz=Math.max(j*CELDA-z,0,z-(j+1)*CELDA);return Math.hypot(dx,dz)};
 const RY=new THREE.Raycaster();return{vivas,/* a qué distancia queda la fachada con relieve, si la hay ahí */toca(o,d,l){RY.set(o,d);RY.far=l;let m=null;for(const v of vivas.values())for(const h of RY.intersectObject(v,false))if(m===null||h.distance<m)m=h.distance;return m},/* una zona cuyas paredes han cambiado se vuelve a hacer */rehaz(k){const m=vivas.get(k);if(m){escena.remove(m);m.geometry.dispose()}vivas.delete(k);if(obra&&obra.k===k)obra=null},cuadro(x,z){/* de una en una, primero la más próxima */
  for(const[k,m]of vivas)if(x===null||lejania(k,x,z)>LEJOS){if(m){escena.remove(m);m.geometry.dispose()}vivas.delete(k)}
  if(x===null){obra=null;return}for(const[k,m]of vivas)if(m){const si=lejania(k,x,z)<50;if(m.userData.si!==si){m.userData.si=si;m.userData.menudo(si)}}let mejor=null,dm=CERCA;const i0=Math.floor(x/CELDA),j0=Math.floor(z/CELDA);
  for(let i=i0-2;i<=i0+2;i++)for(let j=j0-2;j<=j0+2;j++){const k=i+','+j;if(vivas.has(k)||!muros.has(k))continue;const d=lejania(k,x,z);if(d<dm){dm=d;mejor=k}}
  if(!obra&&mejor)obra={k:mejor,g:construir(muros.get(mejor))};
  if(obra){const t=performance.now();do{const q=obra.g.next();if(q.done){if(lejania(obra.k,x,z)<LEJOS){vivas.set(obra.k,q.value);escena.add(q.value);pendiente=true}else q.value.geometry.dispose();obra=null}}while(obra&&performance.now()-t<4)}
  else if(pendiente){pendiente=false;if(alTerminar)alTerminar()}}}}
