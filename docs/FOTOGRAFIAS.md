# Fotografías: de la foto al modelo

Registro del trabajo de investigación fotográfica: qué fotos hay, dónde faltan y qué se ha corregido con ellas en el modelo.

## Cómo se usa una foto aquí
1. **Ficha** en `data/fotografias/catalogo.json` (nombre, autor, licencia, fecha, punto, zona, elementos, calidad). La imagen se queda en su sitio de origen: no se copian fotos ajenas al proyecto ni se pegan como textura.
2. **Cámara**: se marcan puntos que se reconocen en la foto y en el modelo y `ojo.js` calcula desde dónde se hizo, con qué giro y con qué objetivo. El error de cada punto sale en metros.
3. **Medida**: con la cámara puesta, un punto de la foto da la altura de una cornisa, el número de paños de una viga o el sitio de una puerta.
4. **Geometría**: se corrige el modelo. Si hay dato cartográfico (Catastro, IGN, OpenStreetMap), manda el dato; la foto completa lo que el mapa no dice.
5. **Comprobación**: ☰ → Ir a → «Fotos reales y modelo» enseña la foto, el modelo desde la misma cámara, la mezcla y, si la hay, la versión anterior. Los ajustes a mano se guardan y se pueden copiar.

## Catálogo (29-12-2026)
1387 fichas; 1368 son de Arcos; 10 duplicadas quitadas; 278 con el punto de la cámara; 34 con la cámara encajada.

| Zona | Fotos | Situadas | Encajadas |
|---|---|---|---|
| Sin situar | 306 | 0 | 0 |
| Santiscal y embalse | 247 | 11 | 0 |
| Guadalete, molinos y puentes | 195 | 71 | 1 |
| Santa María | 120 | 11 | 0 |
| Campo y pedanías | 108 | 57 | 0 |
| Palacios, conventos e iglesias | 75 | 7 | 0 |
| San Pedro | 64 | 7 | 0 |
| Miradores y peña | 56 | 1 | 0 |
| Plaza del Cabildo | 41 | 41 | 0 |
| Barriadas | 38 | 0 | 0 |
| Vistas de dron | 33 | 33 | 33 |
| Castillo de los Duques | 22 | 4 | 0 |
| Fiestas y gente | 15 | 3 | 0 |
| Callejas del casco | 14 | 14 | 0 |
| Murallas y puertas | 12 | 2 | 0 |
| Resto del pueblo | 11 | 11 | 0 |
| Históricas | 6 | 0 | 0 |
| Corredera y Cuesta de Belén | 3 | 3 | 0 |
| Barrio de Matrera | 2 | 2 | 0 |

**Lo peor cubierto:** solo 29 de las 459 calles con nombre tienen una foto situada. Barriadas, urbanizaciones, Corredera y barrio de Matrera casi no tienen fotos libres.

### Fuentes
- **Consultadas:** Wikimedia Commons (por su API y respetando sus límites) y las 58 fotos de dron del propio proyecto.
- **Localizadas y sin abrir desde este entorno:** repositorio del IAPH, álbum de Flickr citado en el proyecto, Archivo Histórico de la Biblioteca UPM, MIT Dome, Turismo de Arcos. Están apuntadas en `data/fotografias/revisadas.json`.
- **Excluidas:** las fotos del Pueblo Español de Barcelona (reproduce calles de Arcos, pero no es Arcos).

### Herramientas
- **COLMAP** (por `pycolmap`): reconstruyó 33 de las 58 fotos de dron, con 26 701 puntos, puestos después sobre el Catastro y el terreno. Error general de 2 a 3 m; en la plaza, unos 30 cm en vertical. Sirve para medir alturas, no para sacar mallas: faltan fotos a pie de calle.
- **Descartadas por ahora:** mallas densas, *gaussian splatting* y similares. Pesan demasiado para el móvil y no dan geometría limpia con tan pocas fotos.

## Lote 1: mejoras hechas
| Sitio | Qué se veía mal | Qué se ha corregido | Con qué |
|---|---|---|---|
| Castillo de los Duques | Bloques con almenas inventadas | Planta del Catastro, torres y lienzos con la altura medida | Dron 13, 16, 21 y 45 |
| Parador | Caja blanca | Fachada curva a la peña, dos pisos de balcones, terraza y cuerpo bajo | Dron 13, 21 y 45 |
| Borde de la peña | Muros blancos colgando por el cortado | Las casas asientan arriba y el tajo queda libre | Dron 16, 37 y 87 |
| Peña y laderas | Roca lisa y campo pastel | Arenisca en capas, matorral en las repisas, campo más oscuro, menos bruma | Dron 37 y 45 |
| San Pedro y Santa María | Piedra demasiado clara | Tono de la piedra | Dron 54 y 87 |
| Puerta de Matrera y plaza del Cananeo | No estaban, y una casa cortaba la calle | Puerta, trozo de muralla y fachada; la calle Torres pasa por la puerta y enlaza con Matrera Arriba | Commons |
| Calle Matrera Arriba | Calzada partida, con rayas negras y una casa en medio | Calle seguida, con sus aceras | Nota del autor y Catastro |
| Rejas y macetas del casco | Macetas en todas partes | Rejas con guardapolvo y repisa; macetas, pocas | Commons |
| Tejados | Teja o azotea se repartía al azar | Lo decide el color real de cada tejado en la ortofoto: pardo y ocre, teja; rojo oscuro, blanco y gris, azotea. Tonos nuevos medidos: almagra `#8a443e`, teja `#807163` y `#6f6459` | 116 tejados bien visibles en las fotos de dron y ortofoto PNOA |
| Río Guadalete | Cauce seco | Cauce calcado de la ortofoto, con agua turbia, orillas, cañaveral, árboles de ribera y nueve pasos | PNOA, IGN y fotos de 2026 |
| Puente de San Miguel | No estaba | Puente de hierro entero (ver abajo) | Commons |

### Puente de San Miguel
- **Publicado:** 62–63 m de luz, 10 m de altura máxima, 135 t, calzada de 4,50 m con dos andenes por dentro, tablero de hormigón armado, estribos del puente de 1868. Ingeniero, Juan Romero Carrasco; taller, La Artística Valenciana; 1920.
- **Contado en las fotos:** 12 paños por viga, aspas en los diez centrales, montantes y aspas calados, siete pórticos con cartelas en curva, farol colgado, barandilla de barras, rampa de cantería con pretil hacia el pueblo.
- **Comprobado:** con la foto «Puenta SanMiguel-OBRAS-IMG 20260131 133046» (El Pantera, CC BY-SA 4.0), diez puntos del puente y las torres de San Pedro y Santa María casan con la misma cámara: 0,35 m de error medio.
- **Supuesto:** el grueso de cada pieza, la separación exacta entre vigas y la altura del tablero (14 m sobre el origen del mapa, sacada de las rampas y de las fotos).
- **Aviso:** el puente se cerró en diciembre de 2024 y se desmontó el 7 de septiembre de 2026. En el juego está como fue, y su ficha lo cuenta.

### El río
El calado (1,9 m) es supuesto. El nivel del agua sale del modelo del terreno del IGN. De los demás pasos se conocen el sitio y la longitud, pero no hay fotos: su dibujo es genérico.

## Hasta dónde llega la precisión
- **Tejados:** se probó a medir casa por casa la altura y el color cruzando hasta nueve fotos de dron. Fuera de la plaza el encaje baila entre 3 y 6 m y las alturas salían contradictorias, así que **no se han aplicado**. Se usan los pisos del Catastro.
- **Ventanas:** en las fotos de dron una ventana ocupa de 3 a 10 píxeles y casi todas las calles quedan tapadas. Con eso no se puede copiar cada ventana. Las que son fieles a su foto: plaza del Cabildo, castillo, Parador, San Pedro, Santa María, Mayorazgo, plaza del Cananeo, Puerta de Matrera, Cuesta de Belén y Bulería. En las demás casas las ventanas siguen el número de plantas y el ancho de la fachada, y su sitio es supuesto.
- **Para clavarlas:** fotos de frente a pie de calle. `captura.html` convierte la foto de una fachada en sus medidas.

## Falta
- **Alturas del casco:** los cuatro archivos LiDAR que hay no lo cubren. El que falta es `PNOA_2024_AND_249-4071`.
- **A pie de calle:** Corredera, barriadas y urbanizaciones.
- Biblioteca Miguel Mancheño, portada del mercado de abastos, arcos de la calle Cuna, calles con escalones y bordes de ladrillo, columnas en las esquinas.
- Torre de Santa María: en las fotos mide unos 33 m y en el modelo, 29,5.
- **Calle Bulería (31-12-2026):** medida sobre un vídeo del autor. Se calculó el recorrido de la cámara (182 fotogramas, 39.000 puntos), se encajó en el Catastro y se sacaron las fachadas de frente. El largo de la calle se ajustó con cinco escalones de tejado o cambios de color que también son lindes en el Catastro: quedan a un metro de media, 2,6 como mucho. Deducido, sin verse en el vídeo: los primeros metros de la acera izquierda y la fachada crema más allá del 160. El vídeo no se sube. El método, en PROMPT_CALLE_REAL.md. Sentido único en toda la calle, confirmado por el autor el 31-12-2026: cuesta arriba hasta el cruce de Arriera; de ahí a Seguidilla se ha puesto en la misma marcha.
- **Resto de calles (31-12-2026):** a partir de lo medido en Bulería se han llevado a las casas blancas de fuera del casco las repisas con ménsula, los tejadillos de las rejas, los vuelos de los balcones, las cornisas, las rejillas de sótano y los chorretones; y a las calles, las aceras hasta la pared, el asfalto con sus marcas y algún bordillo amarillo. Es una deducción por parecido: en esas calles no hay nada medido. Los naranjos de Soleá, Tango y Bambera también son deducidos.
