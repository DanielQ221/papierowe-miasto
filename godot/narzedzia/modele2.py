# Wnętrza, towary, zwierzęta, stroje, rower i łodzie z poprzedniej gry -> GLB. Uruchomienie: python3 narzedzia/modele2.py katalog_eksportu katalog_gry co
import sys,json,base64,glob,os,re,numpy as np
ZR,OUT,CO=sys.argv[1],sys.argv[2],sys.argv[3].split(',')
kod=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'modele.py')).read(); exec(kod[:kod.index("spis={'ludzie'")].replace('src,out=sys.argv[1],sys.argv[2]',''))
S=.554   # metry na jednostkę poprzedniej gry
def linie(w):
    for f in sorted(glob.glob(ZR+'/'+w)):
        for l in open(f):
            if l.startswith('@@'): yield json.loads(l[2:])
def u32(s): return np.frombuffer(base64.b64decode(s),np.uint32)
def zm(n): 
    t=str.maketrans('ąćęłńóśźżĄĆĘŁŃÓŚŹŻ','acelnoszzACELNOSZZ'); return re.sub('[^a-z0-9]','',n.translate(t).lower())
SIED=('krzeslo','krzesloRzez','krzesloWys','fotel','fotelBuj','fotelKoc','fotelNowy','fotelfr','sofa','sofaDuza','sofaKoc','sofaSkora','lawkas','lawaDrew','hoker','pufa','lozkoPoj','lozkosz')
def siedzisko(k,x,z,q):   # wysokość siedziska: najwyższy poziomy trójkąt pod środkiem mebla
    p=f32(k['p'],3); t=p[u32(k['i']).reshape(-1,3)]; h=q*np.pi/2; naj=[]
    for wp in(0,.1,.2,-.1):
        px,pz=x+np.sin(h)*wp,z+np.cos(h)*wp; a,b,c=t[:,0],t[:,1],t[:,2]; d=(b[:,2]-c[:,2])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,2]-c[:,2]); ok=np.abs(d)>1e-7; d=np.where(ok,d,1); u=((b[:,2]-c[:,2])*(px-c[:,0])+(c[:,0]-b[:,0])*(pz-c[:,2]))/d; v=((c[:,2]-a[:,2])*(px-c[:,0])+(a[:,0]-c[:,0])*(pz-c[:,2]))/d; m=ok&(u>=0)&(v>=0)&(u+v<=1); y=(u*a[:,1]+v*b[:,1]+(1-u-v)*c[:,1])[m]; y=y[y<2.0]
        if len(y): naj.append(y.max())
    return round(float(np.median(naj))*S,3) if naj else 0
def kat(k): os.makedirs(f'{OUT}/modele/{k}',exist_ok=True)
def prosty(k,nazwa,plik,s=S):
    g=Glb(); g.j['meshes'].append(dict(name=nazwa,primitives=[g.prim(f32(k['p'],3)*s,norm(f32(k['n'],3)),u32(k['i']),f32(k['c'],3),mat=g.mat('gladki',r=.7))])); g.j['nodes'].append(dict(name=nazwa,mesh=0)); g.j['scenes'][0]['nodes']=[0]; g.zapisz(plik)
if 'wnetrza' in CO:
    kat('wnetrza'); J={}
    for r in list(linie('pokoje_*.txt'))+list(linie('wlasne_*.txt')):
        n=zm(r['n']); prosty(r['k'],n,f'{OUT}/modele/wnetrza/{n}.glb'); r2=lambda x: round(x*S,3)
        J[n]=dict(w=r2(r['w']),d=r2(r['d']),sciana=r['wall'],lam=r.get('lam'),podloga=r['floor'],okno=r.get('curt') or '#c98a5a',rzeczy=[[i[0],r2(i[1]),r2(i[2]),i[3] if len(i)>3 else 0]+([i[5]] if len(i)>5 else ([siedzisko(r['k'],i[1],i[2],i[3] if len(i)>3 else 0)] if i[0] in SIED else [])) for i in r['items']],npc=[[p[0],r2(p[1]),r2(p[2]),p[3] or 0] for p in (r.get('npc') or [])],bryly=[[r2(b[0]),r2(b[1]),r2(b[2]),r2(b[3]),round(b[4],4),r2(b[5])] for b in r['br']],rowery=[[r2(a) for a in q] for q in (r.get('rowery') or [])])
    for n in('dom','nieruchomosci','budowa','klub','straz'): J.pop(n,None); os.path.exists(f'{OUT}/modele/wnetrza/{n}.glb') and os.remove(f'{OUT}/modele/wnetrza/{n}.glb')
    json.dump(J,open(f'{OUT}/modele/wnetrza.json','w'),ensure_ascii=False,indent=0); print('wnętrza',len(J),list(J))
if 'towary' in CO:
    kat('towary'); J={}
    for r in linie('towary*.txt'): prosty(r['k'],r['n'],f"{OUT}/modele/towary/{r['n']}.glb"); J[r['n']]=[r['im'],r['cena'],r['e']]
    json.dump(J,open(f'{OUT}/modele/towary.json','w'),ensure_ascii=False,indent=0); print('towary',J)
if 'tapety' in CO:
    from PIL import Image; import io
    J={}
    for r in linie('tapety.txt'): Image.open(io.BytesIO(base64.b64decode(r['im'].split(',')[1]))).convert('RGB').save(f"{OUT}/tex/wn_{r['n']}.webp",quality=88); J[r['n']]=round(r['f'],3)
    json.dump(J,open(f'{OUT}/tex/wn.json','w')); print(J)
def postac(r,plik):
    g=Glb(); K=r['kosci']; c=r['cz'][0]; w=f32(c['w'],4); w=w/np.maximum(w.sum(1,keepdims=True),1e-6)
    g.j['meshes'].append(dict(name='cialo',primitives=[g.prim(f32(c['p'],3),norm(f32(c['n'],3)),u32(c['i']),f32(c['c'],3),f32(c['s'],4),w,g.mat('postac',r=.72))])); N=g.j['nodes']
    for q,b in enumerate(K): N.append(dict(name='k%d'%q,translation=b[1:4],rotation=[0,0,0,1],scale=b[8:11]))
    for q,b in enumerate(K):
        ch=[t for t,x in enumerate(K) if x[0]==q]
        if ch: N[q]['children']=ch
    g.j['skins']=[dict(joints=list(range(len(K))),inverseBindMatrices=g.acc(np.array(r['inv'],np.float32),'MAT4',5126),skeleton=0)]
    N.append(dict(name='Cialo',mesh=0,skin=0)); N.append(dict(name=r['n'],scale=[r['skala']]*3,children=[0,len(N)-1])); g.j['scenes'][0]['nodes']=[len(N)-1]; g.zapisz(plik)
if 'stroje' in CO:
    kat('stroje'); n=0
    for r in linie('stroje_*.txt'): postac(r,f"{OUT}/modele/stroje/{r['n']}.glb"); n+=1
    print('stroje',n)
if 'zwierzeta' in CO:
    kat('zwierzeta'); J={}
    for r in linie('zw_*.txt'):
        n=r['n']; q=dict(n=n,skala=1.0,kosci=r['kosci'],inv=r['inv'],cz=[dict(p=r['p'],n=r['nn'],c=r['c'],s=r['s'],w=r['w'],i=r['i'])]); postac(q,f'{OUT}/modele/zwierzeta/{n}.glb'); R={}
        for m in r['ruchy']:
            d=f32(m['d'],10).reshape(m['ile'],-1,10); dt=m['dt']; w=m['n']
            if w in('stoi','je','lezy','siad','leci'):   # pętla: początek miesza się z dalszym ciągiem nagrania
                M=max(4,m['ile']//4); L=m['ile']-1-M; o=d[:L+1].copy()
                for i in range(M):
                    t=i/M; a=d[L+i].copy(); b=d[i]; sg=np.sign((a[:,:4]*b[:,:4]).sum(1,keepdims=True)); sg[sg==0]=1; a[:,:4]*=sg; x=a*(1-t)+b*t; x[:,:4]/=np.linalg.norm(x[:,:4],axis=1,keepdims=True); o[i]=x
                o[L]=o[0]; k=3 if w!='leci' else 1; idx=list(range(0,L,k))+[L]; o=o[idx]; cz=[round(i*dt,4) for i in idx]
            else: o=d.copy(); o[-1]=o[0]; cz=[round(i*dt,4) for i in range(m['ile'])]
            R[w]=dict(v=round(m['v'],3),t=cz,d=base64.b64encode(o.astype(np.float16).tobytes()).decode())
        J[n]=dict(im=r['im'],gat=r['gat'],ptak=int(r['ptak']),wys=r['wys'],dl=r['dl'],sz=r['sz'],kosci=len(r['kosci']),ruchy=R)
    json.dump(J,open(f'{OUT}/modele/zwierzeta.json','w'),ensure_ascii=False); print('zwierzęta',list(J),os.path.getsize(f'{OUT}/modele/zwierzeta.json'))
if 'rower' in CO:
    r=next(linie('rower.txt')); g=Glb(); K=r['kosci']; c=r['cz'][0]; W=[]
    for b in K: pass
    P={}
    def sw(q): 
        if q in P: return P[q]
        a=K[q]; P[q]=np.array(a[1:4])+(sw(a[0]) if a[0]>=0 else 0); return P[q]
    p,n,col=f32(c['p'],3),norm(f32(c['n'],3)),f32(c['c'],3); i=u32(c['i']).reshape(-1,3); s=f32(c['s'],4)[:,0].astype(int); NZ={0:'rama',5:'widelec',1:'kolo_p',3:'kolo_t',6:'korba',7:'pedal_l',8:'pedal_p'}; N=g.j['nodes']; id={}; ib=np.array(r['inv'],np.float32).reshape(-1,4,4)
    for q in NZ:
        e=i[s[i[:,0]]==q]; w=dict(name=NZ[q]); par=K[q][0]; w['translation']=(sw(q)-(sw(par) if par>=0 else 0)).tolist()
        if len(e): g.j['meshes'].append(dict(name=NZ[q],primitives=[g.prim(p-sw(q),n,e.ravel(),col,mat=g.mat('rower',r=.45))])); w['mesh']=len(g.j['meshes'])-1
        id[q]=len(N); N.append(w)
    for q in NZ:
        ch=[id[t] for t in NZ if K[t][0]==q]
        if ch: N[id[q]]['children']=ch
    N.append(dict(name='rower',children=[id[0]])); g.j['scenes'][0]['nodes']=[len(N)-1]; g.zapisz(f'{OUT}/modele/auta/rower.glb')
    if r.get('kask'):
        k=r['kask'][0]; m=(np.array(r['kaskm'],np.float32).reshape(4,4).T) if 0 else np.array(k['mat'],np.float32).reshape(4,4).T; m2=np.array(r['kaskm'],np.float32).reshape(4,4).T; m=m2@m; q=f32(k['p'],3); q=(m[:3,:3]@q.T).T+m[:3,3]; h=Glb(); h.j['meshes'].append(dict(name='kask',primitives=[h.prim(q,norm((m[:3,:3]@f32(k['n'],3).T).T),u32(k['i']),f32(k['c'],3),mat=h.mat('kask',r=.4))])); h.j['nodes'].append(dict(name='kask',mesh=0)); h.j['scenes'][0]['nodes']=[0]; h.zapisz(f'{OUT}/modele/auta/kask.glb')
    A=json.load(open(f'{OUT}/modele/ruchy.json')); d=f32(r['jazda']['d'],75).copy(); d[-1]=d[0]; A['ruchy']['rower']=dict(v=4.0,petla=1,len=round((len(d)-1)/30,4),d=base64.b64encode(d.astype(np.float32).tobytes()).decode()); json.dump(A,open(f'{OUT}/modele/ruchy.json','w')); print('rower: postać',r['jazda']['skala'],r['jazda']['poz'],'obrys',p.min(0),p.max(0),'koła',sw(1),sw(3))
if 'lodzie' in CO:
    for r in linie('lodzie.txt'):
        g=Glb(); pr=[]
        for sz in (0,1):
            Q=[c for c in r['cz'][:1] if (c['op']<1)==bool(sz)]
            if not Q: continue
            P_,N_,C_,I_,o=[],[],[],[],0
            for c in Q: p=f32(c['p'],3); P_.append(p); N_.append(norm(f32(c['n'],3))); C_.append(f32(c['c'],3)); I_.append(u32(c['i'])+o); o+=len(p)
            pr.append(g.prim(np.concatenate(P_),np.concatenate(N_),np.concatenate(I_),np.concatenate(C_),mat=g.mat('szyba',(.6,.8,.85,.4),.05,.1,blend=True) if sz else g.mat('lodz',r=.35)))
        g.j['meshes'].append(dict(name=r['n'],primitives=pr)); g.j['nodes'].append(dict(name=r['n'],mesh=0)); g.j['scenes'][0]['nodes']=[0]; g.zapisz(f"{OUT}/modele/auta/{r['n']}.glb"); print(r['n'])
