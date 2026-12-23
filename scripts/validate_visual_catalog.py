#!/usr/bin/env python3
"""Validación ligera del catálogo visual y la cuadrícula de cobertura."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def load(path):
    return json.loads(path.read_text(encoding="utf-8"))

def main():
    catalog = load(ROOT / "data/reference-media/catalog.json")
    coverage = load(ROOT / "data/coverage-grid.json")
    items = catalog.get("items", [])
    ids = [item.get("id") for item in items]
    if not all(ids) or len(ids) != len(set(ids)):
        raise SystemExit("Catálogo: IDs vacíos o duplicados")
    for item in items:
        if not item.get("url") or not item.get("type"):
            raise SystemExit(f"Catálogo: recurso incompleto: {item.get('id')}")
    if coverage.get("crs") != "EPSG:4326":
        raise SystemExit("Cobertura: CRS inesperado")
    tiles = coverage.get("tiles", [])
    expected = coverage.get("grid", {}).get("rows", 0) * coverage.get("grid", {}).get("columns", 0)
    tile_ids = [tile.get("id") for tile in tiles]
    if len(tiles) != expected or len(tile_ids) != len(set(tile_ids)):
        raise SystemExit("Cobertura: cuadrícula incompleta o IDs duplicados")
    allowed = set(coverage.get("statuses", []))
    for tile in tiles:
        if tile.get("status") not in allowed:
            raise SystemExit(f"Cobertura: estado no válido en {tile.get('id')}")
        b = tile.get("bounds_wgs84", [])
        if len(b) != 4 or not (b[0] < b[2] and b[1] < b[3]):
            raise SystemExit(f"Cobertura: límites incorrectos en {tile.get('id')}")
    print(f"Catálogo válido: {len(items)} recursos; cobertura válida: {len(tiles)} sectores")

if __name__ == "__main__":
    main()
