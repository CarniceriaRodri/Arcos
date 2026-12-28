"""Convierte capturas reales de nadadores (CMU Graphics Lab, sujetos 125 y 126) a los huesos de las personas del juego:
   busca un ciclo limpio, lo cierra para que se repita sin salto y lo guarda compacto."""
import sys,json,struct,numpy as np
sys.path.insert(0,__file__.rsplit('/',1)[0]);from bvh import lee,fk
D=sys.argv[1]+'/data/' if len(sys.argv)>1 else 'cmu-mocap/data/';G='gente/'
def bin_(f):
    b=open(G+f+'.bin','rb').read();n=struct.unpack('<I',b[:4])[0];j=json.loads(b[4:4+n]);T=dict(uint16='<u2',int16='<i2',int8='i1',uint8='u1',float32='<f4')
    for k,t,o,c in j['v']:j[k]=np.frombuffer(b,T[t],c,4+n+o)
    return j
def q2m(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def m2q(m):
    t=np.trace(m)
    if t>0:s=np.sqrt(t+1)*2;q=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4]
    else:
        i=int(np.argmax(np.diag(m)));j,k=(i+1)%3,(i+2)%3;s=np.sqrt(1+m[i,i]-m[j,j]-m[k,k])*2;q=[0]*4;q[i]=s/4;q[j]=(m[j,i]+m[i,j])/s;q[k]=(m[k,i]+m[i,k])/s;q[3]=(m[k,j]-m[j,k])/s
    q=np.array(q);return q/np.linalg.norm(q)
def entre(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
B='Bip01_';MAPA={'Bip01':'Hips',B+'Pelvis':'Hips',B+'Spine':'LowerBack',B+'Spine1':'Spine',B+'Spine2':'Spine1',B+'Neck':'Neck',B+'Head':'Head'}
for l,s in(('L','Left'),('R','Right')):
    for a,b in(('Clavicle','Shoulder'),('UpperArm','Arm'),('Forearm','ForeArm'),('Hand','Hand'),('Thigh','UpLeg'),('Calf','Leg'),('Foot','Foot'),('Toe0','ToeBase')):MAPA[B+l+'_'+a]=s+b
SIG={'UpperArm':('Forearm','ForeArm'),'Forearm':('Hand','Hand'),'Thigh':('Calf','Leg'),'Calf':('Foot','Foot')}
def clip(f,modelo,ini,fin,n,pitch=0,nombre=''):
    J,M=lee(D+f);M=M[::2]  # 60 por segundo
    R,P=fk(J,M);ix={j['n']:i for i,j in enumerate(J)};H=modelo['huesos'];rep=modelo['reposo'];pad=modelo['padres']
    # ciclo: el tramo que mejor se repite entre ini y fin segundos
    F=np.concatenate([R[ix[k]].reshape(len(M),-1)*w for k,w in(('Hips',1),('LeftArm',1.5),('RightArm',1.5),('LeftForeArm',1),('RightForeArm',1),('LeftUpLeg',.7),('RightUpLeg',.7),('LeftLeg',.5),('RightLeg',.5),('Spine1',1))],1)
    mejor=(1e9,)
    for a in range(int(len(M)*.3),int(len(M)*.75)):
        for L in range(int(ini*60),int(fin*60)):
            if a+L+4>=len(M):break
            d=np.linalg.norm(F[a]-F[a+L])+np.linalg.norm(F[a+4]-F[a+L+4])+.0*L
            if d<mejor[0]:mejor=(d,a,L)
    d,a,L=mejor
    # orientación: cabeza hacia +z
    ax=(P[ix['Neck']]-P[ix['Hips']])[a:a+L].mean(0);th=np.arctan2(ax[0],ax[2]);Ry=np.array([[np.cos(th),0,-np.sin(th)],[0,1,0],[np.sin(th),0,np.cos(th)]]);inc=np.arctan2(ax[1],np.hypot(ax[0],ax[2]));gx=inc-pitch;Rx=np.array([[1,0,0],[0,np.cos(gx),-np.sin(gx)],[0,np.sin(gx),np.cos(gx)]]);W=Rx@Ry
    esc=1/np.linalg.norm(J[ix['LeftLeg']]['o'])*np.linalg.norm(np.array(rep[H.index(B+'L_Calf')][:3])-np.array(rep[H.index(B+'L_Thigh')][:3]))
    off={}
    for i,h in enumerate(H):
        c=h.split('_')[-1];Q=np.eye(3)
        if c in SIG:
            l=h.split('_')[1];s={'L':'Left','R':'Right'}[l];u=np.array(rep[H.index(B+l+'_'+SIG[c][0])][:3])-np.array(rep[i][:3]);v=J[ix[s+SIG[c][1]]]['o'];Q=entre(u,v)
        elif c=='Hand':s=1 if '_L_' in h else -1;Q=entre(np.array([.39*s,-.845,.365]),np.array([s,0,0.]))
        off[i]=Q@q2m(rep[i][3:7])
    hip=P[ix['Hips']];med=hip[a:a+L].mean(0);qs=[];ps=[];ant=None
    def mundo(t):return [W@R[ix[MAPA[h]]][t]@off[i] for i,h in enumerate(H)]
    for k in range(n+1):
        x=k/n*L;t=int(x);fr=x-t;w=0
        q=[]
        def pose(t0):
            A=mundo(min(len(M)-1,t0));r=[]
            for i in range(len(H)):
                m=A[i] if pad[i]<0 else A[pad[i]].T@A[i];r.append(m2q(m))
            return np.array(r)
        def mez(p,q,w):
            s=np.sign((p*q).sum(1))[:,None];s[s==0]=1;z=p*(1-w)+q*s*w;return z/np.linalg.norm(z,axis=1)[:,None]
        z=mez(pose(a+t),pose(a+t+1),fr);h=hip[a+t]*(1-fr)+hip[min(len(M)-1,a+t+1)]*fr
        # cierre: en el último 22 % se funde con lo que venía antes del principio
        c=max(0,(k/n-.78)/.22);c=c*c*(3-2*c)
        if c>0:
            z2=mez(pose(max(0,a+t-L)),pose(max(0,a+t-L+1)),fr);z=mez(z,z2,c);h=h*(1-c)+(hip[max(0,a+t-L)])*c
        if ant is not None:
            s=np.sign((ant*z).sum(1))[:,None];s[s==0]=1;z=z*s
        ant=z;qs.append(z);ps.append(W@(h-med)*esc)
    print(nombre,f,'error',round(d,3),'inicio',a,'ciclo',round(L/60,2),'s  inclinación',round(np.degrees(inc),1),'sube y baja',np.ptp(np.array(ps),0).round(3))
    return dict(n=nombre,dur=L/60,q=np.array(qs),p=np.array(ps))
if __name__=='__main__':
    for s in 'fm':
        mo=bin_('base_'+s);C=[clip('126/126_11.bvh',mo,1.2,3.6,40,.05,'crol'),clip('126/126_02.bvh',mo,1.4,3.4,40,.17,'espalda'),clip('126/126_04.bvh',mo,1,2.6,32,.12,'braza'),clip('126/126_08.bvh',mo,1.2,2.8,36,.06,'mariposa')]
        q=np.concatenate([c['q'].reshape(-1) for c in C]);p=np.concatenate([c['p'].reshape(-1) for c in C]);q=np.round(np.clip(q,-1,1)*32767).astype('<i2').tobytes();p=p.astype('<f4').tobytes()
        r=(-len(q))%4;v=[['q','int16',0,len(q)//2],['p','float32',len(q)+r,len(p)//4]];j=json.dumps(dict(clips=[[c['n'],round(c['dur'],3),len(c['q'])] for c in C],v=v),separators=(',',':')).encode();j+=b' '*((-len(j))%4)
        open(G+'nada_'+s+'.bin','wb').write(struct.pack('<I',len(j))+j+q+b'\0'*r+p)
