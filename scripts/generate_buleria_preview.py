#!/usr/bin/env python3
"""Genera una primera vista 3D exploratoria desde la tesela LiDAR 248-4072.
No clasifica el terreno: la superficie es el retorno más bajo de cada celda de 1 m.
Los LAZ originales no se modifican.
"""
import json, math, urllib.request
from pathlib import Path
import numpy as np
import laspy
import trimesh
from scipy.interpolate import NearestNDInterpolator
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT=Path("data/lidar")
OUT=ROOT/"preview-buleria"
OUT.mkdir(parents=True,exist_ok=True)
URL="https://github.com/CarniceriaRodri/Arcos/releases/download/Lidar/PNOA_2024_AND_248-4072_H30_NPC02.LAZ"
LAZ=Path("work_lidar/PNOA_2024_AND_248-4072_H30_NPC02.LAZ")
LAZ.parent.mkdir(parents=True,exist_ok=True)
if not LAZ.exists():
    req=urllib.request.Request(URL,headers={"User-Agent":"Arcos3D-preview"})
    with urllib.request.urlopen(req) as src, open(LAZ,"wb") as dst:
        while True:
            b=src.read(1024*1024)
            if not b: break
            dst.write(b)

# Punto de referencia publicado para Calle Bulería, transformado a EPSG:25830.
CX,CY=248051.366,4071026.614
# Recorte local de trabajo alrededor de la referencia UTM de Calle Bulería.
# Se limita a la tesela 248-4072; los originales LAZ permanecen intactos.
XMIN_TILE,YMIN_TILE=248000.0,4071000.0
XMAX_TILE,YMAX_TILE=248600.0,4071600.0
CELL=2.0
chunks=[]
with laspy.open(LAZ) as reader:
    header=reader.header
    crs=header.parse_crs()
    if crs is None or crs.to_epsg()!=25830:
        raise RuntimeError(f"CRS inesperado: {crs}")
    for chunk in reader.chunk_iterator(500_000):
        x=np.asarray(chunk.x); y=np.asarray(chunk.y); z=np.asarray(chunk.z)
        keep=(x>=XMIN_TILE)&(x<=XMAX_TILE)&(y>=YMIN_TILE)&(y<=YMAX_TILE)
        if np.any(keep):
            chunks.append(np.column_stack((x[keep],y[keep],z[keep])).astype(np.float32))
if not chunks:
    raise RuntimeError("No hay puntos en el recorte; revisar coordenadas de referencia.")
pts=np.concatenate(chunks)
# Conservamos todos los puntos del recorte para calcular la superficie.
all_crop=pts
# Nube visual ligera: muestreo determinista solo para exportar PLY.
rng=np.random.default_rng(20261225)
cloud_pts=all_crop if len(all_crop)<=450_000 else all_crop[rng.choice(len(all_crop),450_000,replace=False)]
z=cloud_pts[:,2]
norm=np.clip((z-np.percentile(z,2))/(np.percentile(z,98)-np.percentile(z,2)+1e-6),0,1)
rgba=(plt.get_cmap("terrain")(norm)*255).astype(np.uint8)
trimesh.points.PointCloud(cloud_pts, colors=rgba).export(OUT/"buleria_lidar_points.ply")

# Superficie exploratoria del recorte de Calle Bulería con celdas de 2 m.
# No se denomina DTM porque aún no hay clasificación del terreno.
xmin,xmax=XMIN_TILE,XMAX_TILE
ymin,ymax=YMIN_TILE,YMAX_TILE
nx=ny=int((XMAX_TILE-XMIN_TILE)/CELL)+1
ix=np.clip(((all_crop[:,0]-xmin)/CELL).astype(int),0,nx-1)
iy=np.clip(((all_crop[:,1]-ymin)/CELL).astype(int),0,ny-1)
grid=np.full((ny,nx),np.nan,dtype=np.float32)
np.minimum.at(grid,(iy,ix),all_crop[:,2])
valid=np.isfinite(grid)
if valid.sum()<100:
    raise RuntimeError(f"Cobertura insuficiente: {int(valid.sum())} celdas con datos de {nx*ny}. Revisar coordenadas y contenido LAZ.")
yy,xx=np.mgrid[0:ny,0:nx]
interp=NearestNDInterpolator(np.column_stack((xx[valid],yy[valid])),grid[valid])
filled=interp(xx,yy).astype(np.float32)
vertices=np.column_stack((xmin+xx.ravel()*CELL,ymin+yy.ravel()*CELL,filled.ravel()))
faces=[]
for j in range(ny-1):
    base=j*nx
    for i in range(nx-1):
        a=base+i; b=a+1; c=a+nx; d=c+1
        faces.append((a,c,b)); faces.append((b,c,d))
mesh=trimesh.Trimesh(vertices=vertices,faces=np.asarray(faces,dtype=np.int64),process=False)
mesh.export(OUT/"buleria_surface_preview.glb")
# Imagen cenital del modelo de alturas.
fig,ax=plt.subplots(figsize=(9,9))
im=ax.imshow(filled,origin="lower",extent=[xmin,xmax,ymin,ymax],cmap="terrain")
ax.scatter([CX],[CY],c="red",s=18,label="Referencia Calle Bulería")
ax.set_title("Arcos 3D · LiDAR PNOA 2024 · superficie preliminar")
ax.set_xlabel("UTM Este (m)"); ax.set_ylabel("UTM Norte (m)"); ax.legend()
fig.colorbar(im,ax=ax,label="Cota observada (m)")
fig.tight_layout(); fig.savefig(OUT/"buleria_surface_preview.png",dpi=150); plt.close(fig)
report={
 "status":"preview-generated",
 "sourceTile":"PNOA_2024_AND_248-4072_H30_NPC02.LAZ",
 "crs":"EPSG:25830",
 "referenceUtm":{"easting":CX,"northing":CY},
 "crop":{"mode":"buleria-reference-window","cellSizeMeters":CELL,"bounds":[xmin,ymin,xmax,ymax]},
 "croppedPointCount":int(len(all_crop)),
 "exportedPointCount":int(len(cloud_pts)),
 "heightRangeMeters":[float(z.min()),float(z.max())],
 "surfaceValidCells":int(valid.sum()),
 "surfaceGridCells":int(nx*ny),
 "outputs":["buleria_lidar_points.ply","buleria_surface_preview.glb","buleria_surface_preview.png"],
 "limitations":[
  "Se genera la tesela completa 248-4072; la referencia de Calle Bulería cae dentro de ella, pero no se ha delimitado todavía el semicírculo completo.",
  "La superficie usa el punto de menor cota por celda, sin clasificación suelo/edificios; no es un DTM certificado ni debe usarse aún para ajustar fachadas."
  "El PLY es una muestra visual limitada a 450.000 puntos; los LAZ originales permanecen intactos."
 ]
}
(OUT/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
print(json.dumps(report,ensure_ascii=False,indent=2))

# Pipeline de vista preliminar Arcos 3D.

# Reejecución tras corregir el cálculo de superficie.

# Reintento: procesar tesela completa 248-4072.
