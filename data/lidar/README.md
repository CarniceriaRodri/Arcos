# Datos LiDAR de Arcos 3D

Los cuatro archivos originales PNOA 2024 se conservan como assets de la release [Lidar](https://github.com/CarniceriaRodri/Arcos/releases/tag/Lidar). No se duplican en el historial Git.

## Catálogo

- `catalog.json`: identificadores, nombres, tamaños y enlaces de descarga.
- Tamaño total declarado: 189.311.939 bytes (aprox. 180,5 MiB).
- Formato: LAZ.

## Antes de generar geometría

No asumir el sistema de referencia ni los límites de cada tesela por el nombre del archivo. Inspeccionar primero las cabeceras LAZ y registrar CRS, bounds, escala, offset, formato de punto y densidad. Mantener intactos los originales.

## Productos derivados previstos

1. Nube de puntos unificada y georreferenciada.
2. Clasificación de terreno, edificios y vegetación cuando la clasificación de origen lo permita.
3. MDT y MDS.
4. Alturas y geometría de edificios.
5. Exportación optimizada para el visor web y la futura APK (GLB/3D Tiles).

La conversión pesada debe realizarse fuera del navegador y no en el teléfono. El visor y la APK descargarán productos derivados por zona; el móvil podrá conservar copias selectivas para trabajar sin conexión.
