"""Voces de Arcos 3D en «arcolí», el idioma inventado del pueblo. Guía: docs/VOCES.md
Motor: kokoro-onnx (MIT; modelo Kokoro-82M, Apache 2.0) con fonemas directos. Interpretación: WORLD (pyworld, MIT).
Uso: python3 voces.py MODELO.onnx VOCES.bin SALIDA [ids…]   → SALIDA/<id>.wav y <id>.json"""
import sys,json,os,re,zlib
import numpy as np,soundfile as sf,pyworld as pw
from scipy.ndimage import gaussian_filter1d as suaviza
FS=24000;PASO=5.0
# ---------------------------------------------------------------- reparto
# m: mezcla de timbres; hz: tono medio; fo: tamaño de la voz (1 = el del timbre); v: velocidad; r: melodía; a: aire; e: brío; j: vocal de la risa; jr: golpes/s; jl: golpes de la carcajada
VOZ={
'h1':dict(m={'am_onyx':.55,'em_alex':.45},hz=98,fo=.97,v=.9,r=.8,a=.03,e=.9,j='o',jr=4.2,jl=6),
'h2':dict(m={'em_santa':.5,'am_puck':.5},hz=126,fo=.99,v=1.08,r=1.35,a=.02,e=1.15,j='a',jr=4.8,jl=11),
'h3':dict(m={'am_puck':.45,'pm_alex':.55},hz=150,fo=1.04,v=1.12,r=1.35,a=.03,e=1.1,j='a',jr=5.4,jl=9),
'h4':dict(m={'am_michael':.5,'em_alex':.5},hz=124,fo=1.02,v=.9,r=.85,a=.16,e=.8,j='e',jr=4.9,jl=5),
'h5':dict(m={'bm_george':.5,'am_fenrir':.5},hz=109,fo=.98,v=.98,r=1.1,a=.05,e=1.,j='e',jr=3.6,jl=5),
'm1':dict(m={'ef_dora':.55,'af_bella':.45},hz=218,fo=1.01,v=1.06,r=1.25,a=.03,e=1.1,j='a',jr=5.3,jl=9),
'm2':dict(m={'pf_dora':.55,'af_kore':.45},hz=188,fo=.97,v=1.03,r=1.3,a=.02,e=1.2,j='a',jr=8.,jl=17),
'm3':dict(m={'if_sara':.5,'af_heart':.5},hz=232,fo=1.03,v=.92,r=1.,a=.18,e=.8,j='i',jr=5.8,jl=7),
'm4':dict(m={'bf_emma':.5,'ef_dora':.5},hz=202,fo=.99,v=.95,r=.88,a=.06,e=.92,j='e',jr=5.,jl=5),
'n1':dict(m={'af_sky':.5,'am_puck':.2,'ef_dora':.3},hz=285,fo=1.17,v=1.1,r=1.25,a=.05,e=1.1,j='a',jr=7.2,jl=12,nino=1),
'n2':dict(m={'af_sky':.4,'ef_dora':.6},hz=318,fo=1.2,v=1.05,r=1.3,a=.06,e=1.,j='i',jr=6.6,jl=10,nino=1),
# voces para el protagonista
'ym':dict(m={'am_eric':.5,'pm_alex':.5},hz=118,fo=1.,v=1.,r=1.1,a=.04,e=1.,j='a',jr=4.6,jl=8),
'yf':dict(m={'af_sarah':.45,'ff_siwis':.55},hz=208,fo=1.,v=1.,r=1.1,a=.05,e=1.,j='a',jr=5.2,jl=8),
'ym2':dict(m={'bm_lewis':.5,'am_onyx':.5},hz=88,fo=.95,v=.93,r=1.,a=.05,e=.95,j='o',jr=4.1,jl=7),
'ym3':dict(m={'am_liam':.5,'am_echo':.5},hz=143,fo=1.05,v=1.1,r=1.25,a=.04,e=1.05,j='e',jr=5.6,jl=9),
'ym4':dict(m={'am_santa':.5,'hm_omega':.5},hz=112,fo=1.,v=.86,r=1.05,a=.12,e=.85,j='e',jr=4.2,jl=6,tz=.022),
'yf2':dict(m={'af_nova':.5,'bf_alice':.5},hz=170,fo=.965,v=.96,r=1.05,a=.1,e=.98,j='o',jr=4.6,jl=7),
'yf3':dict(m={'af_jessica':.5,'jf_alpha':.5},hz=246,fo=1.05,v=1.03,r=1.15,a=.12,e=.9,j='i',jr=6.2,jl=9),
'yf4':dict(m={'bf_lily':.5,'hf_beta':.5},hz=188,fo=1.,v=.86,r=1.05,a=.14,e=.85,j='i',jr=4.8,jl=6,tz=.024)}
# emoción: st semitonos, r melodía, v velocidad, a aire, tz temblor, br brillo (dB en agudos), g volumen (dB), cae/sube al final (semitonos)
EMO={'saludo':dict(st=1.6,r=1.25,v=1.),'adios':dict(st=.6,r=1.15,v=.96),'charla':dict(),'pregunta':dict(st=.8,r=1.15,fin=5),'si':dict(st=.5,r=1.1),'no':dict(st=-.4,r=1.1,fin=-2),
'alegre':dict(st=2.8,r=1.5,v=1.08,br=2,g=1.5),'enfado':dict(st=2.2,r=1.35,v=1.14,br=5,g=2.5,fin=-2),'pena':dict(st=-1.2,r=.65,v=.8,a=.2,tz=.035,br=-4,g=-2.5,fin=-3),
'sorpresa':dict(st=4.2,r=1.6,v=1.02,br=2,g=1.5,fin=3),'bajito':dict(v=.98,susurro=1,g=-7),'carino':dict(st=-.8,r=.95,v=.86,a=.2,br=-3,g=-3,fin=-1.5),
'llama':dict(st=3,r=1.35,v=1.,br=3,g=2.5,fin=2),'chiste':dict(st=1.4,r=1.3,g=.5),'telefono':dict(st=.8,r=1.1,fin=3),'casa':dict(st=1,r=1.15,fin=3),'tema':dict(st=.4,r=1.1),'murmura':dict(st=-1.5,r=.6,v=1.1,a=.12,br=-6,g=-7)}
# ---------------------------------------------------------------- idioma
FIJAS=dict(hola=['olira','boléi'],adios=['navéo','talúmo'],si=['yeba','ayeba'],no=['nuco','ti nuco'],gracias=['mirlasi'],que=['kelo'],amigo=['tirano'.replace('tirano','lomaro')],casa=['darela'],fiesta=['fiyumba'],comida=['ñamolo'],pueblo=['arkolai'],guapo=['shularo'],ay=['ailá'],todos=['toluma'],vaya=['voyála'])
FIJAS['no']=['noku','ti noku']
ON=['b','d','f','g','k','l','m','n','p','r','s','t','v','y','ch','sh','ñ','bl','dr','fl','tr','pl'];PE=[7,7,4,5,8,10,10,8,6,9,8,9,4,4,3,3,2,2,2,2,2,2];VO=['a','e','i','o','u','ai','ei'];PV=[30,22,18,22,10,3,2];CO=['','n','s','l','r'];PC=[70,10,8,7,5]
class Lengua:
    def __init__(s,sem=5):
        from wordfreq import zipf_frequency as z
        r=np.random.default_rng(sem);p=lambda x:np.array(x)/sum(x);s.pal=[]
        def suena(w):return re.sub('ch','ch',w).replace('k','c')
        while len(s.pal)<260:
            n=r.choice([1,2,3,4],p=[.12,.44,.34,.10]);w=''.join((r.choice(ON,p=p(PE)) if i or r.random()<.85 else '')+r.choice(VO,p=p(PV))+(r.choice(CO,p=p(PC)) if i==n-1 or r.random()<.35 else '') for i in range(n))
            if len(w)<2 or w in s.pal or re.search(r'(.)\1',w):continue
            if any(z(q,l)>1.2 for q in{w,suena(w),w.replace('k','qu'),w.replace('ñ','n'),w.replace('v','b'),w.replace('sh','ch')} for l in('es','en','pt','it','fr') ):continue
            if re.search('put|kul|kak|mier|polla|kon[oñ]|kabr|jod|fol|maric|nazi|tet|pis|pen|nig|fak|shit',w):continue
            s.pal.append(w)
def silabas(w):
    w=w.lower();t=re.findall(r'(?:ch|sh|[bfgkpt][lr]|dr|[bdfgkhlmnprstvyñ])?[aeiouáéíóú](?:[iu](?![́]))?(?:[nslr](?![aeiouáéíóú]))?',w);return t if ''.join(t)==w else [w]
FO={'ch':'ʧ','sh':'ʃ','ñ':'ɲ','y':'ʝ','r':'ɾ','g':'ɡ','h':'x','á':'a','é':'e','í':'i','ó':'o','ú':'u'}
def fonemas(w):
    S=silabas(w);ac=next((i for i,q in enumerate(S) if re.search('[áéíóú]',q)),None)
    if ac is None:ac=len(S)-1 if len(S)==1 or re.search('[lr]$',S[-1]) else len(S)-2
    o=''
    for i,q in enumerate(S):
        for a,b in FO.items():q=q.replace(a,b)
        if i:q=re.sub('^b(?=[aeiou])','β',q);q=re.sub('^d(?=[aeiou])','ð',q)
        o+=('ˈ' if i==ac else '')+q
    return o
# ---------------------------------------------------------------- WORLD
def abre(x):
    x=x.astype(np.float64);f0,t=pw.harvest(x,FS,f0_floor=65,f0_ceil=620,frame_period=PASO);f0=pw.stonemask(x,f0,t,FS);return f0,pw.cheaptrick(x,f0,t,FS),pw.d4c(x,f0,t,FS)
def cierra(f0,sp,ap):return pw.synthesize(np.ascontiguousarray(f0,dtype=np.float64),np.ascontiguousarray(np.maximum(sp,1e-16),dtype=np.float64),np.ascontiguousarray(np.clip(ap,1e-6,1-1e-9),dtype=np.float64),FS,PASO)
def tamano(sp,k):
    if abs(k-1)<.004:return sp
    n=sp.shape[1];i=np.arange(n)/k;a=np.minimum(i.astype(int),n-2);w=np.minimum(i-a,1);L=np.log(sp+1e-16);return np.exp(L[:,a]*(1-w)+L[:,a+1]*w)
def estira(M,n):
    i=np.linspace(0,len(M)-1,n);a=np.minimum(i.astype(int),len(M)-2);w=i-a;return M[a]*(1-w)+M[a+1]*w if M.ndim==1 else M[a]*(1-w[:,None])+M[a+1]*w[:,None]
HZ=np.linspace(0,FS/2,pw.get_cheaptrick_fft_size(FS)//2+1)
class Persona:
    def __init__(s,k,id):
        s.k=k;s.id=id;s.c=c=VOZ[id];s.r=np.random.default_rng(zlib.crc32(id.encode()));s.est=sum(k.get_voice_style(n)*p for n,p in c['m'].items())
        x=s.crudo('mˈala lˈemo nˈidu, tˈoma lˈuna.',1.);f0,_,_=abre(x);s.base=np.median(f0[f0>0]);s.voc=s.vocales()
    def crudo(s,f,v):
        x,_=s.k.create(f,voice=s.est.astype(np.float32),speed=float(np.clip(v,.6,1.7)),is_phonemes=True);return x
    def vocales(s):
        """envolventes de cada vocal, sacadas de la propia voz"""
        o={}
        for v in'aeiou':
            x=s.crudo(f'xˈ{v}ː, xˈ{v}ː, xˈ{v}ː.',.8);f0,sp,ap=abre(x);e=np.log(sp.sum(1)+1e-12);ok=np.where((f0>0)&(e>np.percentile(e[f0>0],55)))[0];o[v]=(tamano(sp[ok],s.c['fo']),ap[ok],float(np.median(sp[ok].sum(1))))
        return o
    def frase(s,texto,signo,emo,ph=None):
        c=s.c;E=dict(st=0,r=1,v=1,a=0,tz=0,br=0,g=0,fin=0);E.update(EMO[emo]);dado=ph;ph=' '.join(fonemas(w) if w!=',' else ',' for w in texto).replace(' ,',',')
        ph={'¿':'','¡':''}.get(signo[0],'')+ph+signo[-1];ph=dado or ph;x=s.crudo(ph,c['v']*E['v']);f0,sp,ap=abre(x);n=len(f0);v=f0>0
        if v.sum()<8:return None
        lf=np.log(np.where(v,f0,1));md=np.median(lf[v]);t=np.linspace(0,1,n);obj=np.log(c['hz'])+E['st']*np.log(2)/12
        g=obj+(lf-md)*c['r']*E['r']*1.0+E['fin']*np.log(2)/12*np.clip((t-.68)/.32,0,1)**1.4
        E['tz']=max(E['tz'],c.get('tz',0));g+=E['tz']*np.sin(np.arange(n)*PASO/1000*2*np.pi*5.8+s.r.random()*6)*np.clip(t*3,0,1)+suaviza(s.r.normal(size=n),3)*(.008+E['tz']*.5)
        f=np.where(v,np.exp(np.clip(g,obj-.5,obj+.85)),0);sp=tamano(sp,c['fo']);br=E['br']+(c['e']-1)*8;sp=sp*10**(br*np.clip((HZ-900)/2600,-.3,1)/10);a=min(.75,c['a']+E['a']);ap=ap+(1-ap)*a*np.clip(HZ/2800,.05,1)
        if E.get('susurro'):f=f*0;ap=ap*0+1;sp=sp*10**(-9*np.clip((900-HZ)/900,0,1)/10)*10**(4*np.clip((HZ-1500)/2500,0,1)/10)
        if E['tz']>.03:sp=sp*(1-.35*np.clip(suaviza(s.r.normal(size=n),5)*3,0,1))[:,None]**2
        return cierra(f,sp,ap)
    # ---- sonidos sin palabras, cuadro a cuadro
    def pista(s):return dict(f=[],sp=[],ap=[])
    def suelta(s,P,n,v,f,am,aire=0,ruido=False,seg=None):
        """n cuadros de la vocal v (mezcla 'a','ae'…), con tono f (curva), fuerza am (curva 0-1)"""
        q=[s.voc[z] for z in v];o=0
        for i,(S,A,m) in enumerate(q):
            j=(s.r.integers(len(S))+np.cumsum(s.r.integers(0,3,n))*1)%len(S);w=1/len(q);o=o+w*suaviza(S[j]/m,2,axis=0)
            if not i:ap=suaviza(A[j],2,axis=0)
        am=np.asarray(am)*np.ones(n)
        if ruido:o=o*10**(-14*np.clip((700-HZ)/700,0,1)/10)*10**(5*np.clip((HZ-1200)/2500,0,1)/10);ap=ap*0+1;f=np.zeros(n)
        else:o=o*10**((np.clip(am,0,1)-1)*9*np.clip((HZ-700)/2500,0,1)[:,None].T/10*np.ones((1,1))) if False else o;ap=ap+(1-ap)*min(.9,aire+s.c['a'])*np.clip(HZ/2500,.06,1)
        P['f'].append(np.asarray(f)*np.ones(n));P['sp'].append(o*(am[:,None]**2+1e-9));P['ap'].append(ap)
    def calla(s,P,n):P['f'].append(np.zeros(n));P['sp'].append(np.full((n,len(HZ)),1e-14));P['ap'].append(np.ones((n,len(HZ))))
    def fin(s,P):
        f,sp,ap=np.concatenate(P['f']),np.concatenate(P['sp']),np.concatenate(P['ap']);L=suaviza(np.log(sp+1e-14),s.liso if hasattr(s,'liso') else .9,axis=0);return cierra(f,np.exp(L)*1e-3,ap)
    def inspira(s,P,ms=260,am=.16,v='a'):n=int(ms/PASO);t=np.linspace(0,1,n);s.suelta(P,n,v,0,am*np.sin(np.pi*t**1.5)**1.2,ruido=True)
    def risa(s,golpes,curva,tandas=1,fuerza=1.,ini=True,ritmo=1.):
        """pauta de las risas de referencia: golpe = soplo + vocal corta; el tono sigue la curva medida; la fuerza decae en cada tanda"""
        c=s.c;P=s.pista();r=s.r;T=1000/(c['jr']*ritmo);hz=c['hz']
        if ini:s.inspira(P,170,.1)
        k0=0;tot=sum(max(2,round(golpes*(1-.22*b))) for b in range(tandas))
        for b in range(tandas):
            n=max(2,round(golpes*(1-.22*b)))
            for i in range(n):
                u=i/max(1,n-1);d=T*(1+.16*u)*(1+r.normal()*.05);so=int(d*(.36 if c['jr']<7 else .26)/PASO);vo=max(7,int(d*(.52 if c['jr']<7 else .66)/PASO));re=max(1,int(d/PASO)-so-vo);F=np.interp(u,np.linspace(0,1,len(curva)),curva)*hz*(1-.07*b)*(1+r.normal()*.025);am=fuerza*(1-.62*u**1.2)*(1-.18*b)*(1+r.normal()*.08);am=max(.12,am)
                t=np.linspace(0,1,vo);v=c['j'] if r.random()<.75 else {'a':'ae','o':'oa','e':'ea','i':'ie'}[c['j']]
                s.suelta(P,so,v,0,am*(.075+.05*r.random())*np.linspace(.4,1,so),ruido=True);s.suelta(P,vo,v,F*(1.03+.05*np.sin(np.pi*t)-.13*t),am*np.minimum(1,t*vo/3.5)*(1-.75*np.clip((t-.45)/.55,0,1)**1.4),aire=.1+.4*u*u);s.calla(P,re) if re>3 else s.suelta(P,re,v,0,am*.1,ruido=True)
            if b<tandas-1:s.calla(P,8);s.inspira(P,330,.3*fuerza);s.calla(P,4)
        n=int(260/PASO);s.suelta(P,n,c['j'],0,.17*np.linspace(1,0,n)**1.3,ruido=True);return s.fin(P)
    def llanto(s,n=3,fuerza=1.):
        c=s.c;P=s.pista();r=s.r;hz=c['hz']
        for i in range(n):
            for j in range(r.integers(2,5)):m=int(r.integers(12,19));s.suelta(P,m,'e',0,.2*np.sin(np.pi*np.linspace(0,1,m))**.8,ruido=True);s.calla(P,int(r.integers(4,8)))
            m=int((560+r.random()*420)/PASO);t=np.linspace(0,1,m);vib=1+.045*np.sin(np.arange(m)*PASO/1000*2*np.pi*(6.2+r.random()))*np.clip(t*3,0,1);F=hz*(1.75-.62*t**.8)*(1-.05*i)*vib*(1+suaviza(r.normal(size=m),2)*.05);am=fuerza*(.85-.1*i)*np.minimum(1,t*9)*(1-t**3)*(1-.45*np.clip(np.sin(np.arange(m)*PASO/1000*2*np.pi*7.4),0,1)*np.clip(t*2,0,1))
            s.suelta(P,m,'ua' if i%2 else 'a',F,am,aire=.3);s.calla(P,int(r.integers(10,22)))
        # sorber
        for j in range(2):m=int(r.integers(20,30));s.suelta(P,m,'i',0,.26*np.linspace(.15,1,m)**2,ruido=True);s.calla(P,16)
        return s.fin(P)
    def sollozo(s):
        c=s.c;P=s.pista();r=s.r
        for j in range(3):m=14;s.suelta(P,m,'e',0,.24*np.sin(np.pi*np.linspace(0,1,m)),ruido=True);s.calla(P,6)
        m=70;t=np.linspace(0,1,m);s.suelta(P,m,'u',c['hz']*(1.4-.4*t)*(1+.05*np.sin(np.arange(m)*.2)),.5*np.minimum(1,t*8)*(1-t)**.7,aire=.45);return s.fin(P)
    def suspiro(s):
        P=s.pista();s.inspira(P,380,.14);s.calla(P,8);m=170;t=np.linspace(0,1,m);s.suelta(P,m,'a',s.c['hz']*(1.22-.42*t),.5*np.minimum(1,t*10)*(1-t)**1.1,aire=.62);return s.fin(P)
    def susto(s):
        P=s.pista();m=26;s.suelta(P,m,'a',0,.4*np.linspace(.2,1,m)**1.4,ruido=True);s.calla(P,5);m=62;t=np.linspace(0,1,m);s.suelta(P,m,'a',s.c['hz']*(2.05-.55*t),.95*np.minimum(1,t*16)*(1-t)**.5,aire=.12);return s.fin(P)
    def boca(s,P,m,F,am):
        """«mmm»: la voz por la nariz"""
        s.suelta(P,m,'u',F,am,aire=.04);P['sp'][-1]=P['sp'][-1]*10**(-26*np.clip((HZ-330)/900,0,1)/10)*3
    def duda(s,v):
        P=s.pista();m=120 if v else 90;t=np.linspace(0,1,m);s.boca(P,m,s.c['hz']*((1.02-.16*t) if v else (.92+.1*np.sin(np.pi*t*1.3)+.22*t*t)),.75*np.minimum(1,t*9)*np.minimum(1,(1-t)*7));return s.fin(P)
    def asiente(s,v):
        P=s.pista();h=s.c['hz']
        for i,(m,a,b) in enumerate([(26,1.,.98),(44,1.08,1.34 if v else .92)]):
            t=np.linspace(0,1,m);am=.75*np.minimum(1,t*7)*np.minimum(1,(1-t)*5)
            if v:s.boca(P,m,h*(a+(b-a)*t),am)
            else:s.suelta(P,m,'a',h*(a+(b-a)*t),am,aire=.08)
            if not i:s.suelta(P,9,'a',0,.16,ruido=True)
        return s.fin(P)
    def fastidio(s):
        P=s.pista();m=44;t=np.linspace(0,1,m);s.suelta(P,m,'u',0,.5*np.sin(np.pi*t**.7),ruido=True);m=96;t=np.linspace(0,1,m);s.suelta(P,m,'uo',s.c['hz']*(1.12-.34*t),.55*np.minimum(1,t*8)*(1-t)**.8,aire=.3);return s.fin(P)
    def tararea(s,sem):
        s.liso=4.;x=s._tararea(sem);del s.liso;return x
    def _tararea(s,sem):
        """melodía inventada, por la nariz o con «la», en modo frigio"""
        r=np.random.default_rng(zlib.crc32((s.id+str(sem)).encode()));P=s.pista();E=[0,1,4,5,7,8,10,12];g=int(r.integers(2,5));pul=60000/r.integers(88,118)/2/PASO
        N=[]
        for i in range(12):g=int(np.clip(g+r.choice([-2,-1,-1,1,1,2]),0,7));N.append((g,r.choice([1,1,2,3] if i<11 else [4])))
        N[-1]=(0,4);u=None
        for i,(g,d) in enumerate(N):
            m=int(d*pul);t=np.linspace(0,1,m);F=s.c['hz']*1.02*2**(E[g]/12)*(1+.012*np.sin(np.arange(m)*PASO/1000*2*np.pi*5.4)*np.clip((t-.3)*2,0,1))
            if u is not None:k=min(9,m);F[:k]=u+(F[:k]-u)*np.linspace(0,1,k)
            u=F[-1];am=.62*np.minimum(1,.4+t*m/14)*np.minimum(1,(1-t)*m/14+.4);s.boca(P,m,F,am) if sem==0 else s.suelta(P,m,'a',F,am*.7,aire=.18)
        return s.fin(P)
def limpia(x,g):
    x=x-x.mean();e=np.sqrt(suaviza(x**2,240));u=np.where(e>e.max()*.012)[0];x=x[max(0,u[0]-240):u[-1]+900];e=np.sqrt(np.convolve(x**2,np.ones(1200)/1200,'same'));act=e[e>e.max()*.22];x=x*(10**((-20+g)/20)/np.sqrt(np.mean(act**2)));p=np.abs(x).max();x=np.tanh(x*.9)/.9 if p>.85 else x;m=np.abs(x).max();x=x*min(1,.92/m);k=min(200,len(x)//4);x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k)**1.5;return x
def repertorio(L,p):
    """frases de una persona: cada cual tiene sus muletillas, elegidas por su nombre"""
    r=np.random.default_rng(zlib.crc32(('f'+p.id).encode()));c=p.c;W=lambda n:[L.pal[i] for i in r.choice(len(L.pal),n,replace=False)];F=lambda k:FIJAS[k][r.integers(len(FIJAS[k]))].split();q=[]
    lar=lambda a,b:W(int(r.integers(a,b+1)))
    for i in range(3):q.append(('saludo',F('hola')+([',']+(F('amigo') if i else W(1))),'!'))
    for i in range(2):q.append(('adios',F('adios')+[',']+lar(1,2),'!' if i else '.'))
    for i in range(6):a=lar(2,4);b=lar(2,3);q.append(('charla',a+([',']+b if i%2 else [])+([] if i%3 else F(['casa','fiesta','comida','pueblo','fiesta','comida'][i])),'.'))
    for i in range(4):q.append(('pregunta',(F('que') if i%2 else [])+lar(2,3),'?'))
    for i in range(2):q.append(('si',F('si')+[',']+lar(1,3),'.'));q.append(('no',F('no')+[',']+lar(1,3),'.'))
    for i in range(3):q.append(('alegre',(F('vaya')+[','] if i==1 else [])+lar(2,4),'!'))
    for i in range(3):q.append(('enfado',(F('no')+[','] if i==1 else [])+lar(2,4),'!'))
    for i in range(3):q.append(('pena',(F('ay')+[','] if i!=1 else [])+lar(2,3),'…'))
    for i in range(3):q.append(('sorpresa',(F('vaya') if i%2 else F('que'))+(lar(1,2) if i else []),'!' if i%2 else '?'))
    for i in range(2):q.append(('bajito',lar(3,4),'.'));q.append(('murmura',lar(3,5),'…'))
    if not c.get('nino'):
        for i in range(2):q.append(('carino',(F('guapo')+[','] if i else [])+lar(2,3),'…'))
    for i in range(2):q.append(('llama',(F('hola') if i else [])+F('todos'),'!'))
    return q
def de_verdad(k,id,sal,lengua):
    """las mismas voces, en español (con seseo) o en inglés: solo frases; risas y llantos son los de siempre"""
    import frases as Q;p=Persona(k,id);c=p.c;r=np.random.default_rng(zlib.crc32((lengua+id).encode()));B,TE,SU=(Q.ES,Q.TEMAS_ES,Q.SUYAS_ES) if lengua=='es' else (Q.EN,Q.TEMAS_EN,Q.SUYAS_EN);T=[]
    def fon(t):
        f=k.tokenizer.phonemize(t,'es' if lengua=='es' else 'en-us')
        return f.replace('θ','s') if lengua=='es' else f
    L=[(e,B[e][i]) for e,n in Q.CUANTAS.items() if not(e=='carino' and c.get('nino')) for i in r.permutation(len(B[e]))[:n]]+[('charla',t) for t in SU.get(id,[])]+[('tema:'+t,f[int(r.integers(len(f)))]) for t,f in TE.items()]
    for e,t in L:
        if c['hz']<160:t=t.replace('guapa sonrisa','sonrisa')
        em='tema' if e.startswith('tema:') else e;x=p.frase([],'.',em,fon(t))
        if x is not None:T.append((e,limpia(x,EMO[em].get('g',0)),''))
    guarda(T,id,sal)
def guarda(T,id,sal):
    hue=np.zeros(int(.12*FS));o=[hue];pos=.12;J={}
    for e,x,t in T:J.setdefault(e,[]).append([round(pos,3),round(len(x)/FS,3)]+([t] if t else []));o+=[x,hue];pos+=len(x)/FS+.12
    y=np.concatenate(o);sf.write(f'{sal}/{id}.wav',y.astype(np.float32),FS);json.dump(J,open(f'{sal}/{id}.json','w'),ensure_ascii=False);print(id,'%.1f s'%(len(y)/FS),flush=True)
def persona(k,L,id,sal,solo=False):
    p=Persona(k,id);T=[];c=p.c;H=not c.get('nino') and c['hz']<160;CU=[1.24,1.18,1.1,1.02,.96,.88] if H else [1.35,1.66,1.6,1.44,1.3,1.22]
    if c.get('nino'):CU=[1.2,1.42,1.38,1.25,1.15]
    if id=='m2':CU=[1.5,1.62,1.72,1.7,1.52,1.45,1.28]
    if solo:
        x,_=sf.read(f'{sal}/{id}.wav');J0=json.load(open(f'{sal}/{id}.json'));T=[(e,x[int(q[0]*FS):int((q[0]+q[1])*FS)],q[2]) for e,l in J0.items() for q in l if len(q)>2]
    for emo,t,s in [] if solo else repertorio(L,p):
        x=p.frase(t,s,emo)
        if x is not None:T.append((emo,limpia(x,EMO[emo].get('g',0)),' '.join(t).replace(' ,',',')))
    n=c['jl'];N=[('risa',lambda:p.risa(3,CU[:4],fuerza=.8,ini=False),-2),('risa',lambda:p.risa(4,CU,fuerza=.85),-2),('carcajada',lambda:p.risa(n,CU),1),('carcajada',lambda:p.risa(max(4,round(n*.7)),CU,tandas=2 if c['e']>=1 else 1),1),('llanto',lambda:p.llanto(3),-1),('sollozo',p.sollozo,-5),('suspiro',p.suspiro,-6),('suspiro',p.suspiro,-7),('susto',p.susto,0),('duda',lambda:p.duda(0),-6),('duda',lambda:p.duda(1),-6),('asiente',lambda:p.asiente(0),-5),('asiente',lambda:p.asiente(1),-6),('fastidio',p.fastidio,-4),('tararea',lambda:p.tararea(0),-8),('tararea',lambda:p.tararea(1),-9)]
    for e,f,g in N:T.append((e,limpia(f(),g),''))
    hue=np.zeros(int(.12*FS));o=[hue];pos=.12;J={}
    for e,x,t in T:J.setdefault(e,[]).append([round(pos,3),round(len(x)/FS,3)]+([t] if t else []));o+=[x,hue];pos+=len(x)/FS+.12
    y=np.concatenate(o);sf.write(f'{sal}/{id}.wav',y.astype(np.float32),FS);json.dump(J,open(f'{sal}/{id}.json','w'),ensure_ascii=False);print(id,'%.1f s'%(len(y)/FS),{a:len(b) for a,b in J.items()},flush=True)
if __name__=='__main__':
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    m,v,sal=sys.argv[1:4];os.makedirs(sal,exist_ok=True);op=ort.SessionOptions();op.intra_op_num_threads=int(os.environ.get('HILOS','2'));k=Kokoro.from_session(ort.InferenceSession(m,op),v);L=Lengua()
    print(' '.join(L.pal[:40]))
    so='--sonidos' in sys.argv;le=next((a[2:] for a in sys.argv if a in('--es','--en')),None);sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
    if le:
        for id in [a for a in sys.argv[4:] if a in VOZ] or VOZ:de_verdad(k,id,sal,le)
        sys.exit()
    for id in [a for a in sys.argv[4:] if a in VOZ] or VOZ:persona(k,L,id,sal,so)
