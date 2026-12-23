# Cobertura visual y reconocimiento de Arcos 3D

## Objetivo
Organizar la búsqueda y el análisis de fotografías y vídeos de todo el ámbito del modelo: casco histórico, núcleo urbano, barrios, urbanizaciones, carreteras, caminos, diseminados, cortijos, fincas, embalse y paisaje.

## Unidad de trabajo
El ámbito inicial se divide en 16 sectores geográficos (cuadrícula 4 × 4) en `data/coverage-grid.json`. Es una partición operativa del rectángulo cartográfico del modelo, no una división administrativa ni una afirmación de que cada sector esté cubierto.

## Flujo por sector
1. Localizar fotografías, colecciones y vídeos públicos con contexto geográfico.
2. Registrar URL, autor, fecha, resolución declarada/verificada, licencia conocida y estado de acceso.
3. Distinguir ubicación confirmada, propuesta y desconocida. La geolocalización del fotógrafo no demuestra por sí sola la ubicación del objeto fotografiado.
4. Inspeccionar visualmente el recurso cuando sea posible. No marcarlo como inspeccionado por disponer solo de título o descripción.
5. Extraer observaciones: fachadas, plantas, tejados, huecos, balcones, pavimentos, mobiliario, vegetación, paisaje y relaciones espaciales.
6. Contrastar con Catastro, IGN, PNOA y OpenStreetMap.
7. Crear o actualizar geometría propia con método, fuente y confianza; mantener la fotografía original separada del modelo.
8. Actualizar el estado del sector y los contadores solo después de revisar los datos.

## Estados
- `unassessed`: todavía no se ha investigado el sector.
- `references_found`: hay recursos localizados, sin revisión visual completa.
- `partially_reviewed`: algunas referencias y elementos están revisados.
- `reviewed`: revisión sistemática terminada para el alcance definido; no significa precisión absoluta.
- `needs_more_references`: existen vacíos importantes.

## Derechos y uso de referencia
Una referencia puede estudiarse visualmente sin que ello autorice a publicarla, descargarla, redistribuirla o incorporarla como textura. Se conservarán procedencia y condiciones de acceso. El modelo final utilizará geometría y materiales propios y no reproducirá de forma sustancial obras protegidas.

## Criterios de calidad
- No inventar calles, fachadas, ubicaciones ni dimensiones.
- No convertir una descripción textual en inspección visual.
- No fijar una ubicación dudosa como confirmada.
- Separar medidas oficiales, observadas y estimadas.
- Registrar incertidumbre y conservar el dato original para poder revertir cambios.
- No interpretar los contadores iniciales a cero como ausencia real de fotografías; significan que aún no se ha hecho el recuento verificado.
