import json,struct,base64,os,io  # odczyt plików glTF
import numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class G:
    def __init__(s,p):
        b=open(p,'rb').read(); s.bin=None
        if b[:4]==b'glTF':
            n=struct.unpack('<I',b[12:16])[0]; s.d=json.loads(b[20:20+n]); s.bin=b[28+n:]
        else: s.d=json.loads(b)
        s.buf=[]
        for q in s.d['buffers']:
            u=q.get('uri'); s.buf.append(s.bin if u is None else base64.b64decode(u.split(',',1)[1]) if u.startswith('data:') else open(os.path.join(os.path.dirname(p),os.path.basename(u)),'rb').read())
        N=s.d['nodes']; s.par=[-1]*len(N)
        for i,n in enumerate(N):
            for c in n.get('children',[]): s.par[c]=i
        s.poz=[[np.array(n.get('translation',[0,0,0]),float),np.array(n.get('rotation',[0,0,0,1]),float),np.array(n.get('scale',[1,1,1]),float)] for n in N]
    def bv(s,i): v=s.d['bufferViews'][i]; o=v.get('byteOffset',0); return s.buf[v['buffer']][o:o+v['byteLength']],v.get('byteStride')
    def acc(s,i):
        a=s.d['accessors'][i]; t=CT[a['componentType']]; n=NC[a['type']]; c=a['count']
        if 'bufferView' not in a: return np.zeros((c,n))
        b,st=s.bv(a['bufferView']); o=a.get('byteOffset',0); w=np.dtype(t).itemsize*n
        if st and st!=w: r=np.stack([np.frombuffer(b,t,n,o+k*st) for k in range(c)])
        else: r=np.frombuffer(b,t,n*c,o).reshape(c,n)
        r=r.astype(float if t==np.float32 or a.get('normalized') else np.int64)
        if a.get('normalized'): r=r/np.iinfo(t).max
        return r
def kw(q):
    x,y,z,w=q/np.linalg.norm(q); return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def mac(t,q,s): m=np.eye(4); m[:3,:3]=kw(q)*s; m[:3,3]=t; return m
def swiat(g,poz=None):
    poz=poz or g.poz; W=[None]*len(poz)
    def f(i):
        if W[i] is None: m=mac(*poz[i]); p=g.par[i]; W[i]=m if p<0 else f(p)@m
        return W[i]
    return [f(i) for i in range(len(poz))]
