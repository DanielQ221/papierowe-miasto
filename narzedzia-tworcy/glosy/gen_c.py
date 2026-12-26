# okrzyki z pościgu i ulicy: gen_c.py część/ile
import sys; a1,a2=int(sys.argv[1]),int(sys.argv[2]); sys.argv=['x','0','1']
from gen import *
os.makedirs(OUT+'c',exist_ok=True)
POL={
 'stoj': (3,["Stój! Policja!","Stać! Nie uciekaj!","Zatrzymaj się natychmiast!","Ręce do góry!","Policja! Stój, bo i tak cię złapię!"]),
 'mamgo': (3,["Mam go!","Jest pan zatrzymany!","Koniec zabawy, pojedziesz z nami!","Spokojnie, ręce za plecy.","No i po ucieczce."]),
 'gonimy': (3,["Skradziony samochód ucieka w stronę centrum!","Widzę go, jadę za nim!","Zajedź mu drogę od przodu!","Uwaga, porzucił auto i ucieka pieszo!","Nie zgub go, skręca!"]),
 'brawo': (2,["Dziękujemy za pomoc!","Świetna robota!","Bez ciebie by nam uciekł!","Tak się współpracuje z policją!"]),
}
ZLO={
 'ucieka': (3,["Nie złapiecie mnie!","Z drogi!","Szybciej, szybciej!","O nie, policja!","Dajcie mi spokój!"]),
 'zlapany': (3,["Dobra, dobra, poddaję się!","Puśćcie mnie, to nie ja!","No nie, prawie się udało!","Już nie będę, obiecuję!","Au! Nie tak mocno!"]),
}
LUD={
 'poscig': (3,["Patrz, jaki pościg!","Łapcie złodzieja!","Tam pobiegł, tam!","Ale pędzą!","Dobrze, że policja czuwa!","To jak w filmie!"]),
 'budowa2': (2,["Ciekawe, co tu powstanie.","Znowu budują, hałas od rana!","Szybko im idzie, wczoraj były tylko fundamenty.","Oby zrobili też parking."]),
 'ploty': (4,["Słyszałaś, że ukradli auto spod sklepu?","Piekarnia ma dziś świeże bułki.","Moja córka zdała na prawo jazdy!","Kupiłem nową wędkę, w sobotę jadę nad jezioro.","Trzeba wyjść wcześniej, bo na moście korek.","Kot sąsiadki znowu siedzi na drzewie.","Wczoraj karetka jeździła całą noc.","Zapisałem się na siłownię, zobaczymy na jak długo.","W domu wszyscy zdrowi, dziękuję.","Ten film był świetny, musisz go zobaczyć!","Podobno robią nowy plac zabaw.","Nie uwierzysz, kogo spotkałam w parku!"]),
 'zgoda': (2,["No proszę!","Coś takiego!","A widzisz, mówiłam!","I bardzo dobrze.","Ja też tak uważam.","Opowiadaj dalej!"]),
}
CICHE={'budowa2','ploty','zgoda','brawo'}
V=glosy(); P=[34,37,40,46,51,58,2,9,17,25]; Z=[50,54,57,59,61]; L0=[63,65,67,68,69,70,0,1,4,6,8,10,90,92,91,93]
def pasuje(t,v):
    zen=v.get('p')=='k'
    if re.search(r'Słyszałaś|mówiłam|spotkałam',t): return zen
    if re.search(r'Kupiłem|Zapisałem',t): return not zen
    return True
import re
for nr,(i,B) in enumerate([(i,POL) for i in P]+[(i,ZLO) for i in Z]+[(i,LUD) for i in L0]):
    if nr%a2!=a1 or os.path.exists(OUT+f'c{i}.json'): continue
    v=V[i]; R=random.Random(700+i); L=[]
    for k,(n,T) in B.items():
        T=[t for t in T if pasuje(t,v)]; q=T[nr%len(T):]+T[:nr%len(T)]
        for t in q[:n]: L.append(((k,t),mow(t,v,k not in CICHE)))
    o=zapisz(f'c/{i}.mp3',L); s={}
    for (k,t),a,d in o: s.setdefault(k,[]).append([round(a,2),round(d,2),t])
    json.dump(s,open(OUT+f'c{i}.json','w'),ensure_ascii=False); print(i,flush=True)
