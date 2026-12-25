#!/usr/bin/env python3
"""Inspecciona cabeceras LAZ PNOA sin alterar los originales."""
import json, os, urllib.request
from pathlib import Path
import laspy

ROOT=Path("data/lidar")
ROOT.mkdir(parents=True,exist_ok=True)
release=json.load(urllib.request.urlopen("https://api.github.com/repos/CarniceriaRodri/Arcos/releases/tags/Lidar"))
rows=[]
for asset in release.get("assets",[]):
    if not asset["name"].lower().endswith((".laz",".las")):
        continue
    path=Path("work_lidar")/asset["name"]
    path.parent.mkdir(parents=True,exist_ok=True)
    if not path.exists() or path.stat().st_size != asset["size"]:
        print("Descargando",asset["name"],asset["size"])
        req=urllib.request.Request(asset["browser_download_url"],headers={"User-Agent":"Arcos3D-LiDAR-inspector"})
        with urllib.request.urlopen(req) as src, open(path,"wb") as dst:
            while True:
                block=src.read(1024*1024)
                if not block: break
                dst.write(block)
    with laspy.open(path) as reader:
        h=reader.header
        crs=h.parse_crs()
        rows.append({
            "file":asset["name"],"sizeBytes":asset["size"],
            "pointCount":int(h.point_count),
            "pointFormat":int(h.point_format.id),
            "version":str(h.version),
            "crs":crs.to_string() if crs else None,
            "bounds":{"min":[float(v) for v in h.mins],"max":[float(v) for v in h.maxs]},
            "scale":[float(v) for v in h.scales],
            "offset":[float(v) for v in h.offsets],
            "vlrCount":len(h.vlrs),"evlrCount":len(h.evlrs)
        })
        print(asset["name"],rows[-1])
result={"dataset":"PNOA 2024 Andalucía","release":release.get("html_url"),"tiles":rows,
        "totalPoints":sum(x["pointCount"] for x in rows),
        "status":"headers-inspected"}
(ROOT/"inspection.json").write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf-8")
print("Inspección guardada en",ROOT/"inspection.json")
