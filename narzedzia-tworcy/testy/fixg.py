import json,glob
src=None
for f in glob.glob('/root/.claude/projects/-home-user/*.jsonl'):
    for l in open(f):
        if '# pasy, znaki w' not in l: continue
        try: m=json.loads(l)
        except: continue
        c=m.get('message',{}).get('content')
        if isinstance(c,list):
            for b in c:
                k=b.get('input',{}).get('command','') if b.get('type')=='tool_use' else ''
                if '# pasy, znaki w świecie' in k and 'const FAULT' in k and k.count('fixg')==0: src=k
i=src.index('\ng=[')+1; j=src.index("sub('game.js',g)")
ns={}; exec(src[i:j],ns); g=ns['g']
g[0]=("['stop', 3.6, -31.5, -7.5, 0], ['zakaz', 3.6, 8, -31, 0], ['uwaga', 3.6, 31, 7.5, 0], ['przejscie', 3.6, 7.5, 20, 0], ['przejscie', 3.6, -7.5, -20, 0], ","")
s=open('game.js').read(); bad=0
for a,b in g:
    n=s.count(a)
    if n!=1: print(n,a[:90]); bad=1; continue
    s=s.replace(a,b)
if not bad: open('game.js','w').write(s); print('ok')
