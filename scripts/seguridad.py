"""Último paso antes de publicar: pone en cada página la política de seguridad (qué código puede ejecutarse y de dónde), con la huella
de los scripts que lleva dentro. Si alguien colara código ajeno, el navegador lo bloquearía. Uso: seguridad.py CARPETA VERSION"""
import sys,re,hashlib,base64,pathlib
d,ver=pathlib.Path(sys.argv[1]),re.sub(r'[^\w .:·-]','',sys.argv[2])[:40]
v=d/'version.js'
if v.exists():v.write_text(v.read_text().replace("'__VERSION__'.indexOf('__')===0?'local':'__VERSION__'",repr(ver)))
for f in [x for x in (d/'index.html',d/'captura.html') if x.exists()]:
    s=f.read_text()
    if 'Content-Security-Policy' in s:continue
    h=["'sha256-"+base64.b64encode(hashlib.sha256(x.encode()).digest()).decode()+"'" for a,x in re.findall(r'<script([^>]*)>(.*?)</script>',s,re.S) if 'src=' not in a and x.strip()]
    p="default-src 'self'; script-src 'self' "+' '.join(h)+" 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://raw.githubusercontent.com https://upload.wikimedia.org; media-src 'self' blob: https:; connect-src 'self' data: blob: https:; font-src 'self' data:; object-src 'none'; frame-src https://arcosdelafrontera.es https://www.arcosdelafrontera.es https://turismoarcos.es https://www.turismoarcos.es; base-uri 'none'; form-action 'none'"
    s=re.sub(r'(<meta charset="?utf-8"?>)',lambda m:m[1]+f'<meta http-equiv="Content-Security-Policy" content="{p}"><meta name="referrer" content="strict-origin-when-cross-origin">',s,count=1);assert 'Content-Security-Policy' in s,f;f.write_text(s);print(f.name,len(h),'scripts con huella')
