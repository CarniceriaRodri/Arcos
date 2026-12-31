# Creador de personajes de Arcos 3D — prompt de trabajo mejorado

Versión depurada del encargo original (28-12-2026). Sirve de guía para seguir ampliando el editor: qué es, qué reglas cumple y cómo se comprueba.

## Objetivo
Un estudio de personajes al estilo de los juegos de simulación social: el jugador crea personas adultas, las cambia cuando quiera y las lleva a la calle, a casa, a la playa y a los vehículos. Todo se ve al momento en 3D. Nada de botones que no hacen nada.

## Reglas que no se negocian
1. **Geometría de verdad.** Los deslizadores mueven vértices y huesos (`personaje/cuerpo.js`); nunca se estira la textura.
2. **Un solo personaje, muchas piezas.** Cuerpo, pelo, barba, ropa y complementos comparten esqueleto. La ropa nace del cuerpo ya deformado, así que siempre encaja; lo tapado no se dibuja para que no asome.
3. **Libertad sin casillas.** La base femenina o masculina solo es el punto de partida. Identidad, pronombres y orientación nunca limitan ropa, peinado, barba, maquillaje ni carácter.
4. **Solo personajes adultos (18 a 95 años)** y siempre con ropa interior o bañador como mínimo: sin desnudos ni anatomía íntima. El amor y el coqueteo, solo entre adultos.
5. **Móvil de gama media primero** (Redmi Note 14 4G): menos de 25.000 triángulos y menos de 9 dibujados por personaje; se descarga solo al abrir el editor.
6. **Sin marcas, logotipos ni personas reales.** Dibujos, telas y peinados propios; cuerpos y gestos de Microsoft Rocketbox (MIT).
7. **Lo guardado se conserva** al salir del editor, al cerrar el juego y al volver otro día. Lo que llega por un enlace se revisa antes de usarse.

## Interfaz
Personaje arriba, opciones abajo, al alcance del pulgar. Ocho grupos; dentro de cada uno, apartados cortos:
Cuerpo · Cara · Piel · Pelo · Maquillaje · Ropa · Persona · Guardados.
Siempre a la vista: salir, deshacer, rehacer, ver el antes (manteniendo pulsado), al azar y guardar; restablecer (todo o solo el grupo), siempre con vuelta atrás. A un lado: cara, cuerpo entero, girar, luz y gestos. Tocar una parte del personaje abre su apartado.

## Estado
| Módulo | Hecho | Pendiente |
|---|---|---|
| Cuerpo | 40 deslizadores (tronco, brazos, piernas y músculo por zonas), edad, postura, 11 andares | Etapas infantiles con su propio modelo |
| Cara | 36 deslizadores, 10 puntos que se arrastran, ojos, cejas, dientes | — |
| Piel | Tonos, fantasía, subtono, bronceado, marcas, cicatrices, 13 tatuajes en 15 sitios, piercings, vello | Pintura corporal libre |
| Pelo | 44 peinados; melenas mechón a mechón (`personaje/mechas.js`) con 10 tipos de rizo (1 a 4C), tamaño, vueltas, inicio, encrespado y grosor; 10 largos por el sitio del cuerpo, que mandan en cualquier peinado y se conservan al cambiarlo; capas, puntas, raya, asimetría; 7 flequillos; 6 tintes, canas; 10 barbas | Movimiento con más física |
| Maquillaje | 14 looks; 6 estilos de sombra, 6 de delineador, 6 de labios, 4 de colorete; purpurina, piedras, pecas y lunar | — |
| Ropa | Prendas de arriba, encima, abajo, vestidos, calzado, complementos; 15 tejidos; armario propio | Anillos y más bolsos |
| Persona | Nombre, historia, identidad, pronombres, orientación, rasgos, gustos, miedos, metas | Que el carácter pese más en la vida diaria |
| Gestos | 26, de cuerpo y de cara | — |
| Guardado | 30 personajes, duplicar, deshacer, comparar, compartir por enlace | Copia en la nube |

## Cómo se comprueba cada cambio
1. Los dos cuerpos en los extremos de cada deslizador, de frente, perfil y espalda.
2. Cada prenda con un cuerpo delgado y otro grueso, quieto, andando y sentado: nada asoma.
3. Guardar, cerrar, volver a abrir: idéntico.
4. Calle, casa, coche, moto y playa con el personaje propio.
5. Tiempo de cada cambio en el móvil y triángulos por personaje.

## Repositorios revisados (28-12-2026)
De la lista de cabello, cuerpo y rostros no se ha copiado ningún archivo. Casi todo son fotos para entrenar modelos (K-Hairstyle, CelebAHairMask-HQ, Figaro, Halpe, MMPose, SFHQ…), no pelo ni cuerpos 3D. Hair20k sí trae mechones 3D, pero su licencia prohíbe redistribuirlos; Hairmony y Multiface son solo para investigación o uso no comercial. De la clasificación de Hairmony salen las ideas de qué debe poder elegirse (tipo de rizo, largo, raya, flequillo, capas, brillo). El pelo se genera aquí.

## Linda
Perrita de Arcos hecha aparte, con más detalle que los demás animales. La única que se puede adoptar.
- `scripts/linda/` esculpe la malla, el esqueleto, el color y la dirección del pelo y escribe `gente/linda.bin` y `gente/linda.webp` (necesita numpy, scipy, scikit-image, xatlas, trimesh y fast-simplification). No usa fotos: solo proporciones y colores tomados a ojo.
- `linda.js` le pone el pelo por capas y mechones, ojos con párpados, trufa, bigotes, dientes, uñas y arnés; las orejas pesan y rebotan. El pelo se simplifica solo con la distancia.
- `adopta.js` lleva su vida: sus tres calles, el saludo, ir a tu lado, coche, casa y «quédate aquí».
- `lindacasa.js`: todo lo de Linda dentro de casa (mimos, brazos, comidas, sofá, baño, cepillado, juguetes, camita) y su apartado en el móvil del juego. `ropita.js`: ropa cortada de su propia malla y accesorios prendidos al cuello o a la cabeza.
