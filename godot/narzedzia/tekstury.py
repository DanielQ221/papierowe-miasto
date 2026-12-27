import sys,numpy as np
from PIL import Image
D,G=sys.argv[1:3]
M=dict(asfalt='asphalt_02',asfalt2='asphalt_04',tynk='white_stucco',tynk2='painted_plaster_wall',cegla='brick_wall_006',dachowka='clay_roof_tiles_02',piasek='coast_sand_01',trawa='leafy_grass',skala='rock_face_03',klif='cliff_side',chodnik='concrete_pavers_02',beton='concrete_pavement_02',deski='weathered_planks',palma='palm_tree_bark',papa='grey_roof_01',kamien='sandstone_blocks_08',sciezka='grass_path_2',kora='pine_bark')
avg={}
for k,a in M.items():
    c=Image.open(f'{D}/{a}_d.jpg').convert('RGB').resize((1024,1024),3); ao=np.asarray(Image.open(f'{D}/{a}_a.jpg').convert('L').resize((1024,1024),3),float)/255
    A=np.asarray(c,float)*(.55+.45*ao[...,None]); c=Image.fromarray(np.clip(A,0,255).astype('uint8')); s=1024 if k in('asfalt','chodnik','piasek','trawa','skala','klif','dachowka','deski') else 512
    c.resize((s,s),3).save(f'{G}/tex/{k}_k.webp',quality=90)
    n=np.asarray(Image.open(f'{D}/{a}_n.jpg').convert('RGB').resize((512,512),3)); r=np.asarray(Image.open(f'{D}/{a}_r.jpg').convert('L').resize((512,512),3))
    Image.fromarray(np.dstack([n[...,0],n[...,1],r])).save(f'{G}/tex/{k}_n.webp',quality=92); avg[k]=(np.asarray(c,float).mean((0,1))/255).round(3).tolist()
print(avg)
W=Image.new('RGB',(6*256,3*256))
for i,k in enumerate(M): W.paste(Image.open(f'{G}/tex/{k}_k.webp').resize((256,256)),((i%6)*256,(i//6)*256))
W.save(f'{D}/ark.jpg')
