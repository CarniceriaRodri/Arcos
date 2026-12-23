#!/usr/bin/env python3
"""Importa fotogramas 4K georreferenciados al catálogo de Arcos 3D."""
import json
import math
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "photogrammetry"
IMAGE_DIR = OUT / "frames"


def current_bounds():
    """Lee la cobertura publicada en el último modelo municipal generado."""
    try:
        model = json.loads((ROOT / "data" / "map.json").read_text(encoding="utf-8"))
        west, south, east, north = model["bounds"]
        return west, south, east, north
    except (OSError, ValueError, KeyError, TypeError):
        return None


def finite_number(value):
    return isinstance(value, (int, float)) and math.isfinite(value)


def main(source):
    src = Path(source).resolve()
    package = json.loads(src.read_text(encoding="utf-8"))
    if package.get("schema_version") != 1 or not isinstance(package.get("frames"), list):
        raise ValueError("Se esperaba schema_version=1 y una lista frames")

    bounds = current_bounds()
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)
    records = []
    skipped = 0

    for index, frame in enumerate(package["frames"]):
        lat, lon = frame.get("lat"), frame.get("lon")
        if not (finite_number(lat) and finite_number(lon)):
            skipped += 1
            continue
        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            skipped += 1
            continue

        inside = bounds is None or (
            bounds[1] <= lat <= bounds[3] and bounds[0] <= lon <= bounds[2]
        )
        raw = frame.get("file")
        if not isinstance(raw, str):
            skipped += 1
            continue
        image = (src.parent / raw).resolve()
        if not image.is_file() or image.suffix.lower() not in (".jpg", ".jpeg"):
            skipped += 1
            continue
        try:
            image.relative_to(src.parent)
        except ValueError:
            skipped += 1
            continue

        ident = str(frame.get("id") or f"frame-{index:06d}")
        ident = ident.replace("/", "_").replace(chr(92), "_")
        name = f"{ident}.jpg"
        target = IMAGE_DIR / name
        shutil.copy2(image, target)

        records.append({
            "id": ident,
            "image": f"./data/photogrammetry/frames/{name}",
            "lat": float(lat),
            "lon": float(lon),
            "altitude_m": frame.get("absolute_altitude_m"),
            "timestamp_ms": frame.get("timestamp_ms"),
            "yaw_deg": frame.get("gimbal_yaw_deg"),
            "pitch_deg": frame.get("gimbal_pitch_deg"),
            "roll_deg": frame.get("gimbal_roll_deg"),
            "sharpness_score": frame.get("sharpness_score"),
            "blurred": bool(frame.get("blurred", False)),
            "source_video": package.get("source_video", ""),
            "camera": package.get("camera", {}),
            "category": "Fotogrametría 4K",
            "inside_coverage": inside,
        })

    output = {
        "schema_version": 1,
        "source": "Videosroldayan",
        "count": len(records),
        "skipped": skipped,
        "coverage_bounds": list(bounds) if bounds else None,
        "frames": records,
    }
    (ROOT / "data" / "photogrammetry.json").write_text(
        json.dumps(output, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"Importados {len(records)} fotogramas; omitidos {skipped}.")
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Uso: python scripts/import_photogrammetry.py paquete/frames.json")
    raise SystemExit(main(sys.argv[1]))
