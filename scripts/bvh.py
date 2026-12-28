import re,sys,numpy as np
def lee(f):
    t=open(f).read().split('MOTION');J=[];pila=[];cur=None
    for l in t[0].split('\n'):
        w=l.split()
        if not w:continue
        if w[0] in('ROOT','JOINT'):J.append(dict(n=w[1],p=pila[-1] if pila else -1,o=None,c=[]));cur=len(J)-1
        elif w[0]=='End':J.append(dict(n=J[cur]['n']+'_fin',p=cur,o=None,c=[]));cur=len(J)-1
        elif w[0]=='{':pila.append(cur)
        elif w[0]=='}':pila.pop();cur=pila[-1] if pila else None
        elif w[0]=='OFFSET':J[pila[-1]]['o']=np.array(list(map(float,w[1:4])))
        elif w[0]=='CHANNELS':J[pila[-1]]['c']=w[2:]
    L=t[1].strip().split('\n');M=np.array([list(map(float,x.split())) for x in L[2:]]);return J,M
def rot(e,a):
    a=np.radians(a);c,s=np.cos(a),np.sin(a);z=np.zeros_like(a);o=np.ones_like(a)
    r={'X':[[o,z,z],[z,c,-s],[z,s,c]],'Y':[[c,z,s],[z,o,z],[-s,z,c]],'Z':[[c,-s,z],[s,c,z],[z,z,o]]}[e]
    return np.moveaxis(np.array(r),2,0)
def fk(J,M):
    F=len(M);k=0;R=[None]*len(J);P=[None]*len(J)
    for i,j in enumerate(J):
        r=np.repeat(np.eye(3)[None],F,0);t=np.repeat(j['o'][None],F,0).copy()
        for c in j['c']:
            v=M[:,k];k+=1
            if c.endswith('position'):t[:,'XYZ'.index(c[0])]+=v
            else:r=r@rot(c[0],v)
        if j['p']<0:R[i]=r;P[i]=t
        else:R[i]=R[j['p']]@r;P[i]=P[j['p']]+np.einsum('fij,fj->fi',R[j['p']],t)
    return R,P
if __name__=='__main__':
    for f in sys.argv[1:]:
        J,M=lee(f);R,P=fk(J,M);ix={j['n']:i for i,j in enumerate(J)};g=lambda n:P[ix[n]]
        h=g('Hips');ch=g('Spine1');ax=ch-h;ax/=np.linalg.norm(ax,axis=1)[:,None];sh=g('LeftArm')-g('RightArm');fr=np.cross(ax,sh);fr/=np.linalg.norm(fr,axis=1)[:,None]*-1
        lw=g('LeftHand')-g('LeftArm');rw=g('RightHand')-g('RightArm');print(f[-10:],len(M),'desplaz',(h[-1]-h[0]).round(1),'eje medio',ax.mean(0).round(2),'frente',(-fr).mean(0).round(2))
        a=np.einsum('fi,fi->f',lw,ax);b=np.einsum('fi,fi->f',rw,ax);print('  mano L a lo largo',[int(v) for v in a[::60]]);print('  mano R a lo largo',[int(v) for v in b[::60]])
