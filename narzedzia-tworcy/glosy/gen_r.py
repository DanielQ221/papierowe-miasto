# reakcje na uraz, osobno dla ręki, nogi, tułowia i głowy: gen_r.py część/ile ; po pięć postaci w pliku
import sys; a1,a2=int(sys.argv[1]),int(sys.argv[2]); sys.argv=['x','0','1']
from gen import *
os.makedirs(OUT+'r',exist_ok=True)
U={
 'reka': (1,["Au, moja ręka!","Oj, boli mnie ręka.","Oj, moje ramię.","Moja ręka..."],0),
 'noga': (1,["Oj, moja noga.","Au, moje kolano!","Nie mogę stanąć na nogę.","Boli mnie noga."],0),
 'tulow': (1,["Och, moje żebra.","Nie mogę złapać oddechu.","Och, mój brzuch.","Oj, mój bok."],0),
 'glowa': (1,["Oj, moja głowa.","Kręci mi się w głowie.","Au, głowa!"],0),
 'jek': (2,["Ach.","Och.","Auć.","Oj."],0),
 'wolanie': (1,["Pomocy! Nie mogę wstać!","Niech mi ktoś pomoże!","Proszę, wezwijcie karetkę!"],1),
 'zdziw': (1,["Co to było?","Ojej.","O rety."],0),
}
V=glosy()
for nr in range(20):
    if nr%a2!=a1 or os.path.exists(OUT+f'r{nr}.json'): continue
    L=[]
    for i in range(nr*5,nr*5+5):
        v=V[i]; R=random.Random(900+i)
        for k,(n,T,krz) in U.items():
            q=T[i%len(T):]+T[:i%len(T)]
            for t in q[:n]: L.append(((i,k,t),mow(t,v,krz)))
    o=zapisz(f'r/{nr}.mp3',L); s={}
    for (i,k,t),a,d in o: s.setdefault(i,{}).setdefault(k,[]).append([round(a,2),round(d,2),t])
    json.dump(s,open(OUT+f'r{nr}.json','w'),ensure_ascii=False); print(nr,flush=True)
