"""Al publicar: huella de cada fichero del sitio, para que el móvil solo vuelva a bajar lo que cambia (sw.js). Uso: huellas.py CARPETA"""
import sys,json,hashlib,pathlib
d=pathlib.Path(sys.argv[1]);r={}
for f in sorted(d.rglob('*')):
    n=f.relative_to(d).as_posix()
    if f.is_file() and not n.endswith('.html') and n not in('huellas.json','sw.js') and f.stat().st_size<25e6:r[n]=hashlib.sha256(f.read_bytes()).hexdigest()[:12]
(d/'huellas.json').write_text(json.dumps(r,ensure_ascii=False,separators=(',',':')));print(len(r),'ficheros con huella')
