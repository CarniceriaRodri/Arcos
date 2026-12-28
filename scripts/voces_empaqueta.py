"""Pasa las voces de scripts/voces.py a Opus y junta el índice. Uso: python3 voces_empaqueta.py SALIDA_DE_VOCES carpeta_voces"""
import sys,json,glob,os,subprocess
e,s=sys.argv[1:3];os.makedirs(s,exist_ok=True);I={}
for w in sorted(glob.glob(e+'/*.wav')):
    id=os.path.basename(w)[:-4]
    if not os.path.exists(e+f'/{id}.json'):continue
    subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-c:a','libopus','-b:a','20k','-ac','1','-application','audio','-map_metadata','-1',f'{s}/{id}.ogg'],check=True);I[id]=json.load(open(e+f'/{id}.json'))
json.dump(I,open(s+'/indice.json','w'),ensure_ascii=False,separators=(',',':'));print({f:os.path.getsize(s+'/'+f)//1024 for f in sorted(os.listdir(s))})
