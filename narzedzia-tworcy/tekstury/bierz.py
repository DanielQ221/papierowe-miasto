import subprocess,glob,os,re
P=__import__('os').environ.get('ROB','/tmp')+'/polyhaven'
W="asphalt_02 aerial_asphalt_01 dirt sand_01 park_dirt forrest_ground_01 leaves_forest_ground leafy_grass brown_mud_dry red_brick concrete_pavers_02 square_concrete_pavers concrete_tiles_02 cobblestone_floor_08 castle_wall_varriation cliff_side aerial_rocks_02 clay_roof_tiles_02 clay_roof_tiles_03 roof_09 grey_roof_tiles brown_planks_03 brown_planks_07 blue_painted_planks bark_brown_02 beige_wall_002 blue_plaster_weathered concrete_wall_008".split()
by={};brak=[]
for w in W:
    f=0
    for l in glob.glob(P+'/l_*.txt'):
        L=[x.strip() for x in open(l) if x.startswith(w+'/1k/')]
        if L:
            q=[x for x in L if re.search(r'_(diff|diffuse|col|color|col_1|ao)_1k\.jpg$',x)]; by.setdefault(os.path.basename(l)[2:-4],[]).extend(q); f=1
            if not any('_ao_' in x for x in q) or len(q)<2: print(w,[os.path.basename(x) for x in L])
            break
    if not f: brak.append(w)
print('brak',brak); pr=[]
for r,L in by.items(): pr.append((r,subprocess.Popen(['git','-C',f'{P}/{r}','checkout','HEAD','--',*L],stderr=subprocess.PIPE)))
for r,q in pr: e=q.communicate(timeout=100)[1]; print(r,q.returncode,len(by[r]),e.decode()[:150])
