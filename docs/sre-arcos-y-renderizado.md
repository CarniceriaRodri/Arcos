# SRE-Arcos y renderizado eficiente

## Objetivo

Construir un índice espacial estable para todo el término municipal de Arcos de la Frontera y su entorno. El índice relaciona los datos geográficos con elementos reconocibles y permite enriquecer el modelo 3D sin convertir las fotografías o los vídeos en texturas copiadas.

## Principios

1. **Una referencia espacial canónica.** Las coordenadas geográficas se conservan en WGS84 (EPSG:4326); las operaciones métricas y geometrías de trabajo se expresan en ETRS89 / UTM zona 30N (EPSG:25830). Las coordenadas locales del visor son una transformación de presentación, nunca el identificador geográfico.
2. **Procedencia explícita.** Cada geometría, medida o atributo registra fuente, fecha de adquisición y método. No se mezclan medidas oficiales, observaciones y estimaciones como si tuvieran la misma precisión.
3. **Confianza y revisión.** Los elementos pueden estar pendientes, propuestos, confirmados automáticamente o confirmados por una persona. Una observación nueva no desplaza silenciosamente un anclaje confirmado.
4. **Capas reversibles.** La base cartográfica se conserva. Los refinamientos visuales y geométricos se guardan como observaciones versionadas.
5. **Cobertura completa.** El índice no se limita al casco antiguo: contempla núcleo urbano, barrios, urbanizaciones, pedanías, carreteras, caminos, fincas, cortijos, campo, embalse y paisaje.
6. **Renderizado adaptativo.** El nivel de detalle depende de distancia, tamaño proyectado en pantalla y presupuesto de rendimiento.

## Tipos de anclaje

- `terrain`: cimas, lomas, vaguadas, cauces y puntos de control del relieve.
- `urban`: plazas, cruces, esquinas, intersecciones y manzanas.
- `architecture`: edificios, torres, fachadas y elementos singulares.
- `infrastructure`: carreteras, puentes, rotondas, caminos y pasos.
- `rural_natural`: embalse, parcelas, cortijos, olivares, arbolado y lindes.

## Ciclo de una observación

`captura → metadatos → candidatos espaciales → contraste geométrico/visual → revisión → observación versionada → mejora del modelo`

Estados permitidos: `unresolved`, `ambiguous`, `proposed`, `auto_confirmed`, `user_confirmed`.

La confianza no debe ser una cifra opaca: se acompaña de evidencias (GPS, relieve, orientación, silueta, distancias, continuidad del recorrido y correspondencias visuales). GPS por sí solo no confirma una fachada.

## Separación de datos

- **Base territorial:** Catastro, IGN, PNOA y OpenStreetMap, conservando las condiciones de licencia y atribución.
- **Anclajes:** referencias espaciales estables que enlazan lugares y geometrías.
- **Observaciones:** fotografías y vídeos usados como evidencia, con sus derechos y metadatos.
- **Modelo derivado:** geometría, materiales y elementos procedurales creados por el proyecto.
- **Apariencia temporal:** iluminación, nubosidad, estación, vegetación estacional y estado del agua.

Los vídeos públicos pueden estudiarse como documentación visual. No se extraen ni publican fotogramas, texturas o audio sin permiso o licencia compatible. Los clips propios o autorizados podrán incorporarse como observaciones.

## Estrategia de rendimiento

- Instanciar elementos repetidos (árboles, farolas, bancos y señales) cuando compartan geometría/material.
- Agrupar mallas estáticas por material y tesela espacial, no fusionar toda la ciudad en un único objeto.
- Aplicar frustum culling y carga por teselas; evitar descargar/renderizar el municipio completo al entrar.
- LOD por tamaño proyectado y distancia: lejos, silueta/volumen; medio, fachadas y cubierta; cerca, detalles selectivos.
- Limitar sombras dinámicas a una zona próxima al observador y usar sombras simplificadas en el resto.
- Reducir pixel ratio y resolución de sombras en móviles cuando sea necesario.
- Cargar ortofoto y modelos bajo demanda, con caché y límites de memoria.
- Mantener geometría y materiales reutilizables; evitar una textura por edificio.
- Medir FPS, tiempo de carga, memoria, número de llamadas de dibujo y triángulos antes de aumentar detalle.

## Umbrales iniciales, ajustables tras medir

| Parámetro | Perfil móvil | Perfil escritorio |
|---|---:|---:|
| Pixel ratio máximo | 1.5 | 2.0 |
| LOD cercano | 0–80 m | 0–120 m |
| LOD medio | 80–250 m | 120–400 m |
| LOD lejano | >250 m | >400 m |
| Sombras de alta calidad | Solo entorno cercano | Zona cercana |
| Carga geográfica | Teselas visibles + margen | Teselas visibles + margen |

Estos valores son puntos de partida, no garantías de rendimiento. Se ajustarán con mediciones en dispositivos reales.

## Próximos pasos técnicos

1. Validar y versionar el contrato del índice espacial.
2. Generar anclajes iniciales desde datos existentes, sin inventar puntos.
3. Añadir teselado espacial y metadatos de procedencia a la generación cartográfica.
4. Separar progresivamente la lógica del visor en módulos.
5. Incorporar LOD, instanciación y carga bajo demanda.
6. Añadir comparación y aprobación de refinamientos visuales.

## Compatibilidad

La primera implementación conserva `data/map.json` y el visor actual. El índice espacial es una capa adicional; no sustituye la fuente cartográfica ni obliga a descargar librerías nuevas en tiempo de ejecución.
