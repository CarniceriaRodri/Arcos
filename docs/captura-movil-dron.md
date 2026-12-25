# Captura móvil y dron — Arcos 3D

Este documento define la integración funcional de la futura APK Android con el proyecto web y los datos LiDAR existentes.

## Objetivo

Una sola ficha de zona/fachada debe poder reunir capturas nuevas y material previo, sin importar si procede de móvil, dron, cámara, vídeo o sensor LiDAR.

## Entradas admitidas

- Fotografías: JPG/JPEG, PNG, HEIC (con conversión cuando sea necesaria).
- Vídeo: MP4/MOV y formatos compatibles con el decodificador Android.
- Fotogramas extraídos de vídeos, con referencia al vídeo original y al instante de captura.
- Nubes de puntos: LAZ/LAS, PLY, E57 y formatos que pueda convertir el servicio de procesamiento.
- Modelos: GLB/GLTF, OBJ y PLY.

## Flujo de trabajo

1. Crear proyecto o seleccionar zona, calle, edificio y fachada.
2. Importar archivos existentes desde el almacenamiento Android, USB o nube.
3. Capturar nuevas fotos/vídeos con la cámara o importar vuelos de dron.
4. Leer EXIF, GPS, fecha, orientación y metadatos de cámara cuando existan; nunca inventar los datos ausentes.
5. Extraer fotogramas de vídeo con muestreo configurable y detección de desenfoque/duplicados.
6. Registrar procedencia, archivo original, hash, fecha y relación con cada fachada.
7. Reconstruir en un motor de procesamiento externo o local ligero; el móvil supervisa, revisa y ajusta.
8. Alinear con LiDAR y cartografía mediante CRS comprobado, puntos de control y ajuste manual/AR.
9. Previsualizar, versionar y aprobar antes de publicar en el modelo maestro.

## Trabajo de campo

- GPS para aproximación, no como garantía centimétrica.
- ARCore/seguimiento visual para posicionamiento relativo y superposición de fachada.
- Ajustes manuales X/Y/Z, giro, escala y altura.
- Descarga selectiva de productos LiDAR/3D por zona para uso sin conexión.
- Sincronización posterior cuando vuelva la conectividad.

## Protección de datos y del modelo

- No sobrescribir originales.
- Guardar capturas, reconstrucciones y ajustes como versiones separadas.
- No publicar automáticamente cambios en el modelo maestro.
- Mantener un registro de procedencia y de las transformaciones aplicadas.
