/* Santa María de la Asunción (torre y fachada de la plaza) modelada por código, sin usar fotos.
   Medidas sacadas a ojo de las fotos del proyecto: no son un levantamiento.
   Coordenadas en "píxeles de referencia": u de izquierda a derecha, v de arriba abajo; suelo en v=518.
   d = metros que sobresale respecto al muro de la fachada. P pone las primitivas. */
export function santaMaria(P0){
 /* EJE: el centro de la torre. En la foto lo de arriba sale corrido hacia la izquierda por la perspectiva; aquí todo el remate se vuelve a poner a plomo con el fuste */const EJE=345;let du=0;const P={};for(const k in P0)P[k]=k==='box'?(a,b,c,...z)=>P0.box(a+du,b,c+du,...z):(u,...z)=>P0[k](u+du,...z);
 const ocre='#b0926a',ocreC='#c2a67c',ocreO='#877052',gris='#85796a',grisC='#a2927b',grisO='#62584c',negro='#1d1a17',madera='#5a3b25',hierro='#24211f';
 const box=(u0,v0,u1,v1,c,d=0,f=.3)=>P.box(u0,v0,u1,v1,d,f,c);
 const arco=(u,base,an,al,c,d)=>P.arco(u,base,an,al,d,c);
 const cornisa=(u0,u1,v,g,c,d)=>{box(u0,v,u1,v+g,c,d+.35,.5);box(u0+2,v+g,u1-2,v+g+3,ocreO,d+.15,.3)};
 const pinaculo=(u,v,d)=>{box(u-4,v-4,u+4,v,grisC,d,.5);P.cono(u,v-4,3.5,15,d-.25,grisC);P.bola(u,v-20,2.5,d-.25,grisC)};
 const ventana=(u,base,an,al,d)=>{box(u-an/2-3,base-al-4,u+an/2+3,base+2,ocreC,d+.12);box(u-an/2,base-al,u+an/2,base,negro,d+.18,.1);box(u-.6,base-al,u+.6,base,madera,d+.22,.05)};
 const reja=(u0,u1,v,d)=>{box(u0,v,u1,v+2,hierro,d+.55,.08);box(u0,v+17,u1,v+19,grisC,d+.6,.65);for(let u=u0;u<=u1;u+=4)box(u,v,u+.7,v+17,hierro,d+.55,.05)};

 /* Ala izquierda: muro alto oscuro al fondo y cuerpo ocre delante */
 box(16,318,262,518,'#7d6a50',-1.2,6);box(128,362,262,518,ocre,0,6);box(16,412,140,518,ocre,.1,6);
 cornisa(16,262,315,5,grisC,-1.2);cornisa(128,262,357,5,ocreC,0);cornisa(16,140,408,5,ocreC,.1);
 arco(105,388,26,44,ocreC,-1.0);arco(105,386,18,36,negro,-.9);
 for(const u of[20,52,140,255]){box(u-6,318,u+6,518,ocreO,.35,.5);pinaculo(u,316,.3)}
 P.cupula(47,316,19,-1.5,grisC);
 ventana(191,437,15,31,0);reja(174,208,421,0);
 arco(247,506,18,46,ocreC,.1);arco(247,504,11,38,negro,.2);
 /* Ala derecha */
 box(434,343,645,518,ocre,0,6);box(440,312,590,343,'#a5875a',-.6,6);box(476,300,586,312,'#a5875a',-.6,6);
 cornisa(434,645,340,5,ocreC,0);cornisa(476,586,298,4,ocreC,-.6);cornisa(524,645,397,3,ocreC,0);
 arco(512,343,26,14,ocreO,-.45);
 for(const u of[490,546,580,614])ventana(u,u===490?417:397,19,u===490?33:30,0);
 reja(476,508,401,0);reja(526,634,381,0);
 ventana(590,451,13,19,0);ventana(505,481,13,15,0);
 for(const u of[488,620])box(u-5,300,u+5,343,ocreO,.2,.4);

 /* Torre: basamento ocre */
 box(280,358,420,518,ocre,.8,8);
 /* Fuste gris de piedra */
 box(278,141,412,358,gris,.7,8);
 for(let v=150;v<356;v+=9)box(278,v,412,v+.8,grisO,.72,.04);
 /* Portada: gran arco con reja */
 arco(358,520,74,97,ocreC,1.0);arco(358,519,64,90,ocreO,1.15);arco(358,518,55,88,negro,1.3);
 for(let u=334;u<=382;u+=6)box(u,458,u+1,518,hierro,1.38,.05);
 for(const u of[296,310,404,418])box(u-3,420,u+3,518,ocreC,1.05,.3);
 for(const u of[304,412]){P.disco(u,465,7,1.0,ocreC);P.disco(u,465,4,1.05,ocreO)}
 box(346,396,368,410,ocreO,1.2);
 cornisa(268,436,383,6,ocreC,.8);
 /* Balcón central, santos y ventanas laterales */
 box(312,297,390,383,ocreC,1.0,.3);
 arco(351,381,31,56,ocreO,1.1);arco(351,381,24,51,madera,1.2);box(350,345,352,381,negro,1.25,.04);
 reja(312,392,362,.9);
 for(const u of[303,401]){box(u-7,361,u+7,368,grisC,1.2,.5);P.cono(u,361,6.5,28,1.2,grisC);P.bola(u,330,4,1.2,grisC)}
 for(const u of[273,434])ventana(u,414,18,33,.85);
 /* Frontón, escudo y hornacina */
 box(308,291,394,297,ocreC,1.2,.5);P.fronton(351,291,86,14,1.2,ocreC);
 P.disco(346,267,17,.9,grisC);P.disco(346,267,11,1.0,grisO);P.disco(346,265,6,1.1,grisC);box(337,284,355,291,grisC,1.0);box(338,243,354,251,grisC,1.0);
 for(const u of[315,377]){box(u-2,258,u+2,291,grisC,.95,.2);P.bola(u,254,5,.9,grisC)}
 arco(345,234,20,34,grisC,.85);arco(345,232,13,28,grisO,.95);P.cono(345,232,4,18,1.05,ocreC);P.bola(345,212,3,1.05,ocreC);
 /* Reloj */
 for(const[u,v,r]of[[345,157,7],[330,176,5],[360,176,5],[331,192,6],[359,192,6],[345,197,6]])P.disco(u,v,r,.8,grisC);
 P.disco(345,174,16,.95,grisC);P.disco(345,174,10,1.05,'#e9e4d6');box(344.4,167,345.8,175,hierro,1.12,.04);box(345,173.4,351,174.8,hierro,1.12,.04);
 /* Torrecillas laterales */
 for(const u of[268,425]){box(u-11,300,u+11,518,u<300?'#a98a5c':'#a98a5c',1.1,1.4);for(const v of[300,345,383])cornisa(u-13,u+13,v,3,grisC,1.1);P.cupula(u,299,12,.5,grisC);pinaculo(u,287,.9)}
 /* Friso, repisas y balcón del campanario */
 du=EJE-334;cornisa(262,406,141,8,grisC,.8);
 box(264,113,404,141,'#76695a',.8,8.2);
 for(const u of[297,334,371]){P.bola(u,138,7,.95,grisC);box(u-13,122,u+13,127,grisC,1.3,.6)}
 for(const u of[270,315,353,398])box(u-5,116,u+5,138,grisC,.95,.2);
 cornisa(262,406,109,5,grisC,.8);
 /* Campanario: tres vanos (el central mayor) y pilastras */
 box(265,12,403,109,'#7b6e5e',.6,7.8);
 for(const[u,an,al,base]of[[302,17,58,107],[334,26,80,108],[366,17,58,107]]){
  arco(u,base,an+6,al+4,grisC,.66);arco(u,base,an,al,negro,.78);
  arco(u,base-(al>60?26:16),an*.55,an*.8,'#3e3428',.86);
  reja(u-an/2,u+an/2,base-19,.1);
 }
 for(const u of[268,278,289,315,353,379,390,400]){box(u-3,18,u+3,108,grisC,.95,.35);for(let v=28;v<104;v+=11)box(u-1.5,v,u+1.5,v+5,grisO,1.0,.1)}
 for(const u of[302,366]){P.disco(u,34,7,.75,grisC);P.disco(u,34,4,.82,grisO)}
 /* Remate plano */
 cornisa(262,406,9,6,grisC,.8);box(264,1,404,9,grisO,.9,8.4);box(261,0,407,3,grisC,1.1,8.8);
}
