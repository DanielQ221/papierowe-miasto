# okrzyki z budowy: gen_b.py część/ile
import sys; a1,a2=int(sys.argv[1]),int(sys.argv[2]); sys.argv=['x','0','1']
from gen import *
os.makedirs(OUT+'b',exist_ok=True)
BK={
 'malo': (3,["Brakuje piachu!","Piach się skończył! Betoniarka stoi!","Szefie, gdzie ten piasek?","Dawajcie piach, bo nie ma z czego mieszać!","Halo! Zostało na dwie łopaty!"]),
 'duzo': (3,["Stop, stop! Za dużo piachu!","Hola, hola! Już się nie mieści!","Wystarczy! Kto to teraz przerzuci?","To miała być kupka, a nie cała plaża!","Za dużo! Połowa na trawie!"]),
 'cofaj': (3,["Cofaj, cofaj!","Jeszcze metr! Dobra, stój!","Dawaj do tyłu, prosto!","Uwaga na nogi, wywrotka jedzie!"]),
 'jest': (2,["No, nareszcie jest piach!","Pięknie, starczy do wieczora!","Jest piasek! To jedziemy dalej!"]),
 'zamawia': (2,["Zaraz będzie, już dzwonię po wywrotkę!","Spokojnie, piasek już jedzie!","Wiem, wiem! Wywrotka stoi w korku!"]),
 'tempo': (3,["Panowie, tempo, tempo!","Beton nie będzie na nas czekał!","Ładnie to robicie, tak trzymać!","Kaski zapięte? To do roboty!","Do piętnastej ma stać ta ściana!"]),
 'odzew': (3,["Się robi, szefie!","Już niosę!","Zaraz, zaraz, ręce mam zajęte!","Robi się!","Moment, tylko dopiję kawę!"]),
 'gotowa': (3,["Zaprawa gotowa, bierz taczkę!","Zabieraj, bo zastygnie!","Dawaj taczkę, leję!"]),
 'dosyp': (2,["Za rzadka ta zaprawa, dosyp piachu!","Jeszcze dwie łopaty i będzie dobrze!","Za gęsta, dolej wody!"]),
 'zapelna': (2,["Dość! Bo się przeleje!","Za dużo piachu w betoniarce!","Stop, bęben już pełny!"]),
 'robota': (3,["Podaj poziomicę!","Kto mi zabrał kielnię?","Krzywo! Jeszcze raz!","Pion trzyma!","Ile jeszcze pustaków?","Ale dziś słońce grzeje!","Nogi mi odpadają od tej łopaty.","Równo, od sznurka!"]),
 'pomoc': (2,["O, dzięki za pomoc!","Masz krzepę!","Dobra robota!","Możesz u nas zostać na stałe!"]),
}
CICHE={'odzew','robota','pomoc','jest'}
V=glosy(); W=[35,41,42,47,48,55,62,66,10,24]
for nr,i in enumerate(W):
    if nr%a2!=a1 or os.path.exists(OUT+f'b{i}.json'): continue
    v=V[i]; R=random.Random(500+i); L=[]
    for k,(n,T) in BK.items():
        T=list(T); q=T[nr%len(T):]+T[:nr%len(T)]
        for t in q[:n]: L.append(((k,t),mow(t,v,k not in CICHE)))
    o=zapisz(f'b/{i}.mp3',L); s={}
    for (k,t),a,d in o: s.setdefault(k,[]).append([round(a,2),round(d,2),t])
    json.dump(s,open(OUT+f'b{i}.json','w'),ensure_ascii=False); print(i,flush=True)
