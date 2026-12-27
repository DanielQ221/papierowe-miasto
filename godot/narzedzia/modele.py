import sys,json,base64,glob,struct,numpy as np,os
src,out=sys.argv[1],sys.argv[2]
def f32(s,n): return np.frombuffer(base64.b64decode(s),np.float32).reshape(-1,n)
def lin(c): return np.where(c<=.04045,c/12.92,((np.maximum(c,0)+.055)/1.055)**2.4)
class Glb:
    def __init__(s): s.b=bytearray(); s.j=dict(asset=dict(version='2.0',generator='Wonderdoodle eks'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],materials=[],accessors=[],bufferViews=[])
    def acc(s,a,typ,ct,tgt=None,mm=False):
        while len(s.b)%4: s.b.append(0)
        d=a.tobytes(); v=dict(buffer=0,byteOffset=len(s.b),byteLength=len(d)); 
        if tgt: v['target']=tgt
        s.j['bufferViews'].append(v); s.b+=d; q=dict(bufferView=len(s.j['bufferViews'])-1,componentType=ct,count=len(a),type=typ)
        if ct==5121 and typ=='VEC4' and tgt==34962 and not mm=='j': q['normalized']=True
        if mm is True: q['min']=np.atleast_1d(a.min(0)).tolist(); q['max']=np.atleast_1d(a.max(0)).tolist()
        s.j['accessors'].append(q); return len(s.j['accessors'])-1
    def mat(s,n,col=(1,1,1,1),r=.8,m=0,em=None,blend=False):
        for i,x in enumerate(s.j['materials']):
            if x['name']==n: return i
        q=dict(name=n,pbrMetallicRoughness=dict(baseColorFactor=list(col),roughnessFactor=r,metallicFactor=m))
        if em: q['emissiveFactor']=em
        if blend: q['alphaMode']='BLEND'
        s.j['materials'].append(q); return len(s.j['materials'])-1
    def prim(s,p,n,i,c=None,j=None,w=None,mat=0):
        u,inv=np.unique(i,return_inverse=True); p=p[u];n=n[u]; 
        A=dict(POSITION=s.acc(p.astype(np.float32),'VEC3',5126,34962,True),NORMAL=s.acc(n.astype(np.float32),'VEC3',5126,34962))
        if c is not None: 
            q=np.ones((len(u),4),np.float32); q[:,:3]=lin(c[u][:,:3]); q[:,3]=c[u][:,3] if c.shape[1]>3 else 1; A['COLOR_0']=s.acc((q*65535+.5).astype(np.uint16),'VEC4',5123,34962); s.j['accessors'][-1]['normalized']=True
        if j is not None:
            A['JOINTS_0']=s.acc(j[u].astype(np.uint8),'VEC4',5121,34962,'j'); A['WEIGHTS_0']=s.acc(w[u].astype(np.float32),'VEC4',5126,34962)
        return dict(attributes=A,indices=s.acc(inv.astype(np.uint32),'SCALAR',5125,34963),material=mat)
    def zapisz(s,f):
        while len(s.b)%4: s.b.append(0)
        s.j['buffers']=[dict(byteLength=len(s.b))]; J=json.dumps(s.j,separators=(',',':')).encode(); J+=b' '*(-len(J)%4)
        open(f,'wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(s.b))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(s.b),0x004E4942)+bytes(s.b))
def norm(n): return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6)
spis={'ludzie':[],'auta':{}}; rest=None
for f in sorted(glob.glob(src+'/ludzie*.txt')):
    for l in open(f):
        if not l.startswith('@@'): continue
        r=json.loads(l[2:]); g=Glb(); K=r['kosci']; c=r['cz'][0]; p,n,col,s,w=f32(c['p'],3),f32(c['n'],3),f32(c['c'],3),f32(c['s'],4),f32(c['w'],4); i=np.frombuffer(base64.b64decode(c['i']),np.uint32); w=w/np.maximum(w.sum(1,keepdims=True),1e-6)
        me=g.prim(p,norm(n),i,col,s,w,g.mat('postac',r=.72)); g.j['meshes'].append(dict(name='cialo',primitives=[me]))
        N=g.j['nodes']; 
        for q,b in enumerate(K): N.append(dict(name='k%d'%q,translation=b[1:4],rotation=[0,0,0,1],scale=b[8:11]))
        for q,b in enumerate(K):
            ch=[t for t,x in enumerate(K) if x[0]==q]
            if ch: N[q]['children']=ch
        ib=np.array(r['inv'],np.float32); g.j['skins']=[dict(joints=list(range(len(K))),inverseBindMatrices=g.acc(ib,'MAT4',5126),skeleton=0)]
        N.append(dict(name='Cialo',mesh=0,skin=0)); N.append(dict(name=r['n'],scale=[r['skala']]*3,children=[0,len(N)-1])); g.j['scenes'][0]['nodes']=[len(N)-1]
        g.zapisz(f"{out}/modele/ludzie/{r['n']}.glb"); spis['ludzie'].append(dict(id=r['n'],im=r['im'],kind=r.get('kind',''),skala=round(r['skala'],3),h=round(float(p[:,1].max()*r['skala']),2),b0=K[0][1:4]))
def klasa(m,c):
    if m==35: return 'lakier'
    if m in(100,101): return 'metal'
    if m==102: return 'guma'
    if m==0 and c[0]>.97 and c[1]>.9 and .6<c[2]<.8: return 'swiatlo'
    if m==0 and .6<c[0]<.92 and c[1]<.25 and c[2]<.22: return 'stop'
    if m==0 and c[0]>.95 and .55<c[1]<.7 and c[2]<.3: return 'kier'
    return 'reszta'
MT=dict(lakier=dict(r=.28,m=.25),metal=dict(r=.25,m=.85),guma=dict(r=.9),swiatlo=dict(r=.2),stop=dict(r=.3),kier=dict(r=.3),reszta=dict(r=.62),szyba=dict(col=(.12,.17,.19,.55),r=.05,m=.1,blend=True),ciemne=dict(col=(.01,.01,.012,1),r=.9))
for f in sorted(glob.glob(src+'/auta*.txt')):
    for l in open(f):
        if not l.startswith('@@'): continue
        r=json.loads(l[2:]); g=Glb(); K=r['kosci']; W=[None]*len(K); par=[b[0] for b in K]
        for q,b in enumerate(K): W[q]=np.array(b[1:4])+(W[par[q]] if par[q]>=0 else 0)
        parts={}
        def dod(b,mat,p,n,i,c): parts.setdefault(b,{}).setdefault(mat,[]).append((p,n,i,c))
        for c in r['cz']:
            p=f32(c['p'],3); i=np.frombuffer(base64.b64decode(c['i']),np.uint32)
            if 'n' in c: n=norm(f32(c['n'],3))
            else:
                n=np.zeros_like(p); t=i.reshape(-1,3); fn=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]); 
                for a in range(3): np.add.at(n,t[:,a],fn)
                n=norm(n)
            if 's' in c:
                col=f32(c['c'],3); m=np.frombuffer(base64.b64decode(c['m']),np.float32); s=f32(c['s'],4)[:,0].astype(int); t=i.reshape(-1,3); kl=np.array([klasa(int(a),b) for a,b in zip(m[t[:,0]],col[t[:,0]])]); bt=s[t[:,0]]
                for b in np.unique(bt):
                    for k in np.unique(kl):
                        e=t[(bt==b)&(kl==k)]
                        if len(e): dod(int(b),k,p-W[b],n,e.ravel(),col)
            else:
                b=c['k'] if c['k']>=0 else 0; pp=p+np.array(c['poz']); dod(b,'szyba' if c['op']<1 else 'ciemne',pp,n,i,None)
        N=g.j['nodes']; ids=[]
        naz={}
        kol=sorted([b for b in range(1,len(K)) if par[b]<0],key=lambda b:(-W[b][2],-W[b][0]))
        for b in kol: naz[b]='kolo%d'%kol.index(b)
        for b in range(1,len(K)):
            if b not in naz: naz[b]='czesc%d'%b
        naz[0]='nadwozie'
        KOD=dict(reszta=0,guma=.2,metal=.4,lakier=.6,swiatlo=.8,stop=1.,kier=.1,ciemne=.0)
        def zloz(L):   # [(materiał, p, n, i, c, przesunięcie)] -> dwie powierzchnie: nadwozie i szyby
            pr=[]
            for sz in (False,True):
                Q=[x for x in L if (x[0]=='szyba')==sz]
                if not Q: continue
                P_=[];N_=[];C_=[];I_=[];o=0
                for k,p,n,i,c,w in Q:
                    u,inv=np.unique(i,return_inverse=True); P_.append(p[u]+w); N_.append(n[u]); q=np.zeros((len(u),4),np.float32); q[:,:3]=c[u] if c is not None else (.12,.17,.19) if k=='szyba' else (.03,.03,.035); q[:,3]=1 if k=='szyba' else KOD[k]; C_.append(q); I_.append(inv.ravel()+o); o+=len(u)
                pr.append(g.prim(np.concatenate(P_),np.concatenate(N_),np.concatenate(I_),np.concatenate(C_),mat=g.mat('szyba',**MT['szyba']) if sz else g.mat('nadwozie',r=.5)))
            return pr
        cal=[]
        for b,ms in parts.items():
            L=[(k,)+x+(0,) for k,l in sorted(ms.items()) for x in l]
            if not naz[b].startswith('kolo'): cal+=[(k,)+x+(W[b],) for k,l in sorted(ms.items()) for x in l]
            g.j['meshes'].append(dict(name=naz[b],primitives=zloz(L))); N.append(dict(name=naz[b],mesh=len(g.j['meshes'])-1,translation=W[b].tolist())); ids.append(len(N)-1)
        g.j['meshes'].append(dict(name='cale',primitives=zloz(cal))); N.append(dict(name='cale',mesh=len(g.j['meshes'])-1)); ids.append(len(N)-1)
        N.append(dict(name=r['n'],children=ids)); g.j['scenes'][0]['nodes']=[len(N)-1]; g.zapisz(f"{out}/modele/auta/{r['n']}.glb")
        A=np.concatenate([x[0]+W[b] for b,ms in parts.items() for L in ms.values() for x in L])
        bod=np.concatenate([x[0]+W[0] for L in parts[0].values() for x in L])
        spis['auta'][r['n']]=dict(kola=[[round(float(v),3) for v in W[b]] for b in kol],seat=r.get('seat'),L=r.get('L'),mn=[round(float(v),2) for v in bod.min(0)],mx=[round(float(v),2) for v in bod.max(0)],drzwi=[[naz[b]]+[round(float(v),2) for v in W[b]] for b in range(1,len(K)) if par[b]>=0],dane=r.get('dane'),top=None)
# ruchy: szukanie okresu i zapis co 1/30 s
R={}
for l in open(src+'/ruchy.txt'):
    if not l.startswith('@@'): continue
    r=json.loads(l[2:]); d=f32(r['d'],75); fps=r['fps']; n=r['n']; petla=n in('stoi','idzie','trucht','biegnie','macha','cieszy','tanczy','spada','plynie','wodaStoi','siedzi'); T=len(d)
    if n in('idzie','trucht','biegnie','cieszy','tanczy','macha','stoi'):
        lo=int(.3*fps); hi=len(d)-2; e=[np.abs(d[k:k+min(20,len(d)-k)]-d[:min(20,len(d)-k)]).mean() for k in range(lo,hi)]; e=np.array(e); m=e.min(); k=next(i for i in range(len(e)) if e[i]<=m*1.6+1e-4 and (i==0 or e[i]<=e[i-1]) and (i+1==len(e) or e[i]<=e[i+1])); T=k+lo; print(n,'okres',T/fps,'blad',round(float(e[k]),4),'v',r['v'])
    idx=np.arange(0,T+1e-6,2); q=d[np.minimum(idx.astype(int),len(d)-1)].copy()
    if petla and n not in('siedzi',): 
        h=min(6,len(q)//4)
        # domknięcie pętli
        for a in range(h): 
            t=(a+1)/h; q[len(q)-h+a]=q[len(q)-h+a]*(1-t)+ (q[0] if a==h-1 else q[len(q)-h+a]*(1-t*.0)+0*q[0])*t if a==h-1 else q[len(q)-h+a]
    R[n]=dict(v=r['v'],petla=int(petla),len=round((len(q)-1)/30,4),d=base64.b64encode(q.astype(np.float32).tobytes()).decode())
json.dump(dict(kosci=18,fps=30,ruchy=R),open(out+'/modele/ruchy.json','w')); json.dump(spis,open(out+'/modele/spis.json','w'),ensure_ascii=False,indent=0)
for a,b in spis['auta'].items(): print(a,b['mn'],b['mx'],'kola',len(b['kola']),b['kola'][0],b['seat'],[d[0] for d in b['drzwi']])
print([ (x['id'],x['im'],x['kind'],x['h'],[round(v,2) for v in x['b0']]) for x in spis['ludzie']][:40])
