#!/usr/bin/env python3
"""Construye el índice SRE-Arcos a partir de data/map.json sin duplicar geometrías."""
import argparse
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAP_PATH = ROOT / "data" / "map.json"
INDEX_PATH = ROOT / "data" / "spatial-index.json"


def load_json(path):
    with path.open(encoding="utf-8") as stream:
        return json.load(stream)


def build_index(model, previous=None):
    center = model.get("center")
    if not isinstance(center, list) or len(center) != 2:
        raise ValueError("map.json debe contener center=[latitud,longitud]")
    lat0, lon0 = map(float, center)
    if not (-90 <= lat0 <= 90 and -180 <= lon0 <= 180):
        raise ValueError("Centro geográfico fuera de rango")

    # Conservar anclajes manuales y observaciones; regenerar solo los derivados.
    previous = previous or {}
    anchors = [a for a in previous.get("anchors", [])
               if not a.get("id", "").startswith("generated:building:")]
    sources = {s["id"]: s for s in previous.get("sources", []) if "id" in s}
    sources.update({
        "catastro-inspire": {
            "id": "catastro-inspire", "provider": "Dirección General del Catastro",
            "dataset": "INSPIRE Buildings", "url": "https://www.catastro.hacienda.gob.es/webinspire/",
            "license": "Consultar condiciones oficiales del conjunto INSPIRE",
            "method": "Huella y atributos publicados por Catastro"
        },
        "openstreetmap": {
            "id": "openstreetmap", "provider": "OpenStreetMap contributors",
            "dataset": "OpenStreetMap buildings", "url": "https://www.openstreetmap.org/copyright",
            "license": "ODbL 1.0", "method": "Huella y etiquetas OSM"
        }
    })

    generated = []
    seen = set()
    for building in model.get("buildings", []):
        points = building.get("points") or []
        if len(points) < 3:
            continue
        xs = [float(p[0]) for p in points]
        zs = [float(p[1]) for p in points]
        x, z = sum(xs) / len(xs), sum(zs) / len(zs)
        lat = lat0 - z / 111000.0
        lon = lon0 + x / (111000.0 * math.cos(math.radians(lat0)))
        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            continue
        source = "catastro-inspire" if "Catastro" in building.get("source", "") else "openstreetmap"
        raw_id = str(building.get("id", ""))
        if not raw_id:
            continue
        anchor_id = "generated:building:" + raw_id
        if anchor_id in seen:
            continue
        seen.add(anchor_id)
        generated.append({
            "id": anchor_id,
            "kind": "architecture",
            "label": "Edificio " + raw_id,
            "description": "Anclaje derivado del centroide de la huella; no equivale a una fachada identificada.",
            "status": "proposed",
            "confidence": 0.85 if source == "catastro-inspire" else 0.65,
            "position": {"lat": round(lat, 7), "lon": round(lon, 7)},
            "geometry_ref": "building:" + raw_id,
            "related_anchor_ids": [],
            "source_ids": [source],
            "tags": {
                "generated": True,
                "building_source": building.get("source", "unknown"),
                "height_m": float(building["height"]) if building.get("height") is not None else 0
            }
        })

    result = {
        "schema_version": 1,
        "crs": {
            "geographic": "EPSG:4326",
            "metric": "EPSG:25830",
            "local_frame": "visor-local; transformación derivada del centro de cobertura"
        },
        "coverage": {
            "name": model.get("coverage", {}).get("name", "Arcos de la Frontera y entorno"),
            "scope": "municipality_and_surroundings",
            "bounds_wgs84": model.get("bounds")
        },
        "anchors": anchors + generated,
        "observations": previous.get("observations", []),
        "sources": list(sources.values())
    }
    return result


def validate(index):
    if index.get("schema_version") != 1:
        raise ValueError("Versión de esquema no admitida")
    ids = [a.get("id") for a in index.get("anchors", [])]
    if len(ids) != len(set(ids)):
        raise ValueError("Hay IDs de anclaje duplicados")
    source_ids = {s.get("id") for s in index.get("sources", [])}
    for anchor in index.get("anchors", []):
        p = anchor.get("position", {})
        if not (-90 <= p.get("lat", 999) <= 90 and -180 <= p.get("lon", 999) <= 180):
            raise ValueError("Coordenadas inválidas en " + str(anchor.get("id")))
        if not set(anchor.get("source_ids", [])).issubset(source_ids):
            raise ValueError("Fuente no declarada en " + str(anchor.get("id")))
        if anchor.get("status") not in {"unresolved", "ambiguous", "proposed", "auto_confirmed", "user_confirmed"}:
            raise ValueError("Estado inválido en " + str(anchor.get("id")))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Valida el índice existente sin modificarlo")
    args = parser.parse_args()
    if args.check:
        index = load_json(INDEX_PATH)
        validate(index)
        print(f"SRE-Arcos válido: {len(index.get('anchors', []))} anclajes")
        return
    model = load_json(MAP_PATH)
    previous = load_json(INDEX_PATH) if INDEX_PATH.exists() else {}
    index = build_index(model, previous)
    validate(index)
    INDEX_PATH.parent.mkdir(parents=True, exist_ok=True)
    INDEX_PATH.write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")) + "\\n", encoding="utf-8")
    print(f"SRE-Arcos generado: {len(index['anchors'])} anclajes; "
          f"{len(index['observations'])} observaciones preservadas")


if __name__ == "__main__":
    main()
