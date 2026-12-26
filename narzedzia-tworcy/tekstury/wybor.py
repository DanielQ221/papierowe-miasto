import subprocess,sys,glob,os
P=__import__('os').environ.get('ROB','/tmp')+'/polyhaven'
W="asphalt_02 asphalt_04 clean_asphalt asphalt_track aerial_asphalt_01 leafy_grass grass_ground sparse_grass withered_grass grass_path_2 aerial_grass_rock forest_leaves_02 leaves_forest_ground forest_ground_04 forrest_ground_01 dirt brown_mud_dry dirt_floor park_dirt farm_soil sand_01 coast_sand_01 concrete_pavers concrete_pavers_02 pavement_02 pavement_04 square_concrete_pavers concrete_tiles_02 rock_ground cliff_side aerial_rocks_02 beige_wall_001 clay_plaster blue_plaster_weathered beige_wall_002 red_brick red_brick_03 brick_wall_10 large_red_bricks clay_roof_tiles_02 clay_roof_tiles_03 roof_tiles_14 roof_09 grey_roof_tiles roof_07 distressed_painted_planks brown_planks_03 brown_planks_07 green_rough_planks blue_painted_planks stone_wall_05 medieval_blocks_02 castle_wall_varriation cobblestone_floor_04 cobblestone_floor_08 bark_brown_02 bark_brown_01 bark_willow concrete_wall_008 concrete_wall_006 concrete_floor_worn_001 brushed_concrete".split()
G={}
for l in glob.glob(P+'/l_*.txt'):
    r=os.path.basename(l)[2:-4]
    for x in open(l):
        x=x.strip()
        if x.startswith('previews/'):G[x[9:-5]]=r
by={}
for w in W:
    if w in G: by.setdefault(G[w],[]).append(f'previews/{w}.webp')
    else: print('brak',w)
for r,L in by.items(): subprocess.run(['git','-C',f'{P}/{r}','checkout','HEAD','--',*L],check=False,timeout=50)
from PIL import Image,ImageDraw
n=11;S=190;im=Image.new('RGB',(n*S,-(-len(W)//n)*S));d=ImageDraw.Draw(im)
for i,w in enumerate(W):
    if w not in G: continue
    try:a=Image.open(f'{P}/{G[w]}/previews/{w}.webp').convert('RGB').resize((S-4,S-4))
    except Exception as e: print(w,e);continue
    im.paste(a,(i%n*S,i//n*S)); d.rectangle((i%n*S,i//n*S,i%n*S+S-5,i//n*S+13),fill='black'); d.text((i%n*S+3,i//n*S+1),w,fill='white')
im.save(P+'/spis.jpg',quality=85)
