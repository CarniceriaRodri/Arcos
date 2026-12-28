# Arcos 3D
Visor 3D móvil de Arcos de la Frontera generado desde datos geográficos públicos.

## Primera versión
- Edificios y calles descargados desde OpenStreetMap (Overpass).
- Escena 3D navegable, controles táctiles, zoom, vista aérea y ciclo día/noche.
- GitHub Actions descarga los datos semanalmente y publica GitHub Pages.

## Activar la web
En GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Después ejecuta el workflow "Construir y publicar Arcos 3D" desde Actions.

URL prevista: https://carniceriarodri.github.io/Arcos/

## Fuentes
- © OpenStreetMap contributors — ODbL: https://www.openstreetmap.org/copyright
- Catastro INSPIRE: https://www.catastro.hacienda.gob.es/webinspire/
- IGN/CNIG: https://centrodedescargas.cnig.es/

## Pendiente
La primera versión no inventa las 206 fotos de fachada ni su orientación: hay que localizar una fuente pública que permita reutilizar esas imágenes con sus metadatos. La elevación de terreno actual es una aproximación visual; la integración del MDT05 del IGN requiere incorporar el mosaico oficial. Las alturas ausentes de OSM se estiman a 8 m.

**Tiempo real:** hora de España, sol y luna calculados en el propio dispositivo, y nubes, lluvia, viento y temperatura actuales de [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0).
**Casas de El Santiscal:** huellas del Instituto Geográfico Nacional (CC BY 4.0) a través de [Overture Maps](https://overturemaps.org/) (ODbL); piscinas localizadas en la ortofoto PNOA.
