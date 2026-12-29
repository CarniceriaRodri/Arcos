# Rendimiento de Arcos 3D

Informe de la optimización del 29-12-2026. Todas las cifras son de un navegador sin pantalla que dibuja por programa, con las mismas siete vistas antes y después. **No son fotogramas por segundo del teléfono**: eso se mide con el panel técnico (☰ → Ajustes → Panel técnico → «Medir 10 s»).

Versión de antes: commit `b058f3a`. La versión jugable no ha cambiado.

## Auditoría: qué pesaba
1. Las sombras repetían casi todo el dibujo; en el Cabildo, más que la propia imagen.
2. Se dibujaba lo tapado por casas: en calles estrechas, casi todo.
3. Geometría sin índices y con decimales de sobra: 275 MB.
4. Calles y aceras con muchos más triángulos de los necesarios.
5. Coches lejanos con todo el detalle, ruedas incluidas.
6. Mapa de 8 MB con campos sin usar y decimales de fracción de milímetro.
7. Cada visita volvía a pedir unos 127 archivos.
8. Buscar qué casa se tocaba recorría todo el pueblo.

## Medidas
Triángulos de la imagen / de las sombras (en miles), y órdenes de dibujo. Las órdenes de después incluyen unas 28 cajas de consulta para saber qué está tapado.

| Vista | Triángulos antes | Triángulos después | Órdenes antes | Órdenes después |
|---|---|---|---|---|
| Casco | 774 / 612 | 403 / 254 | 260 | 230 |
| Cabildo | 571 / 684 | 353 / 314 | 209 | 172 |
| Corredera | 876 / 677 | 443 / 274 | 355 | 215 |
| Cuenca | 523 / 787 | 347 / 366 | 200 | 162 |
| Barrio | 835 / 502 | 424 / 144 | 367 | 259 |
| Mirador | 441 / 521 | 328 / 235 | 229 | 244 |
| Campo | 179 / 91 | 134 / 34 | 209 | 191 |

El mirador da más órdenes que antes: allí casi nada tapa a nada y las consultas cuestan sin ahorrar. Sus triángulos sí bajan.

| Otras | Antes | Después |
|---|---|---|
| Memoria de geometría | 275 MB | 84–92 MB |
| Memoria de JavaScript al empezar | 475 MB | 281–300 MB (oscila) |
| Materiales | 423 | 251 |
| Mapa (comprimido) | 2,13 MB | 1,11 MB |
| Carga en el laboratorio | 18,9 s | 12,4 s |
| Peticiones en la tercera visita | 127 | 3 |

## Qué se ha hecho
- **Dibujo:** todo lo fijo unido en celdas de 128 m, índices, normales y colores compactos (`ligera.js`, `compactar.js`, `casas.js`, `fachadas.js`, `materiales.js`).
- **Lo tapado no se dibuja:** consultas de oclusión de WebGL2 por celda (`visor.js`).
- **Distancia:** coches con tres niveles, piezas pequeñas fuera a más de 50 m (`calle.js`, `ligero.js`, `fachadas.js`).
- **Calles:** cintas que solo se dividen donde el terreno lo pide (`calzada.js`).
- **Sombras:** solo las dan las piezas que sobresalen; calles y terreno ya no (`luz.js`).
- **Tocar casas:** por celda, casa y triángulo (`apunta` en `ligera.js`).
- **Carga:** reintentos, caché por huella del contenido y uso sin conexión de lo ya visto (`salud.js`, `sw.js`, `scripts/huellas.py`), mapa aligerado (`scripts/calles.mjs`).
- **Móvil:** perfiles automático, económico, equilibrado y alto; resolución dinámica; recuperación si el teléfono quita la imagen (`calidad.js`, `salud.js`).
- **Panel técnico:** `tecnico.js`.

## Dependencias
Ninguna nueva. Se siguen usando three.js y el simplificador de meshoptimizer (ambos MIT), que ya estaban. Las ideas de three-mesh-bvh e instanced-mesh se han resuelto con código propio más corto porque el pueblo es fijo.

## Pruebas
Capturas de las siete vistas antes y después, noche y vista aérea; caché en primera y tercera visita, tras cambiar un archivo y sin conexión; toque en casas; prueba de carga previa a cada publicación.

## Límites físicos y golpes
- `limites.js`: personas, animales, motos y coches no entran en las fachadas. Personas tocando fachada: de 53 de 324 a entre 0 y 3. El protagonista, empujando contra paredes 3.150 fotogramas: ninguna vez dentro.
- `heridas.js` y `abolladuras.js`: golpes con marcas, vendas, medicinas, médico, abolladuras, avería y taller. A los niños no se les puede golpear.

## Lo que no está hecho
- Texturas comprimidas para la tarjeta gráfica (KTX2/Basis) ni atlas de texturas.
- Pueblo ya construido en archivos: calles y casas se siguen levantando en el teléfono al cargar, y eso es la mayor parte de la espera.
- Hilos aparte (web workers) para esa construcción.
- Descargar el pueblo por zonas: solo la Playita se carga al acercarse.
- Sombras en cascada.

## Sin comprobar
Fotogramas, memoria, caché y recuperación de la imagen en el teléfono real.
