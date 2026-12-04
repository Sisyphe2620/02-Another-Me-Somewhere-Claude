# 三个品种作物（3 行×7：种子、发芽、幼苗、开花、青果、成熟、采摘后），白底 → robusta/cacao/geisha -s0..s5、-h
# 缩放比例与阿拉比卡一致（ART=16.5）
# 用法：python3 -I tools/slice_crops2.py <图> assets/farm
import sys, numpy as np
from PIL import Image
from scipy import ndimage
SRC,OUT=sys.argv[1:3]
A=np.asarray(Image.open(SRC).convert('RGB')).astype(int)
near=A.min(2)>=215; lab,_=ndimage.label(near)
bg=np.isin(lab,list(set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}))
bg=ndimage.binary_dilation(bg,iterations=3)  # 吃掉混了浅灰底的一圈
rgba=np.concatenate([A,np.where(bg,0,255)[...,None]],2).astype(np.uint8)
m=~bg; lab,n=ndimage.label(ndimage.binary_closing(m,iterations=3)); sz=ndimage.sum(m,lab,range(1,n+1))
bx=[(s[0].start,s[1].start,s[0].stop,s[1].stop) for i,s in enumerate(ndimage.find_objects(lab)) if sz[i]>1500]
bx.sort(key=lambda b:(b[2]+b[0])/2); rows=[]
for b in bx:
    cy=(b[0]+b[2])/2
    if rows and abs(cy-rows[-1][0][4])<110: rows[-1].append(b+(rows[-1][0][4],))
    else: rows.append([b+(cy,)])
rows=[sorted(r,key=lambda b:b[1]) for r in rows]; assert [len(r) for r in rows]==[7,7,7],[len(r) for r in rows]
# 按阿拉比卡成株宽度（40 逻辑像素=20 美术像素）定比例：每行用自己第 6 张（成熟）的宽度
for v,row in zip(['robusta','cacao','geisha'],rows):
    ART=(row[5][3]-row[5][1])/20
    for k,(y0,x0,y1,x1,_) in enumerate(row):
        t=Image.fromarray(rgba[y0:y1,x0:x1],'RGBA'); sw,sh=max(2,round(t.width/ART)),max(2,round(t.height/ART))
        p=np.asarray(t.resize((sw,sh),Image.BOX)).copy(); p[...,3]=np.where(p[...,3]>=128,255,0)
        Image.fromarray(p,'RGBA').resize((sw*2,sh*2),Image.NEAREST).save(f'{OUT}/{v}-'+('h' if k==6 else f's{k}')+'.png')
print('ok')
