# 精灵之家 1-4 级建筑切图：透明底原图按列空隙切开，按游戏里的绘制宽度缩成 2 倍像素图
# 用法：python3 -I tools/slice_homes.py <原图> assets/farm
import sys, numpy as np
from PIL import Image
SRC,OUT=sys.argv[1:3]
W=[32,38,47,58]  # 与 farm.js HOME_W[1..4] 一致（逻辑像素）
im=Image.open(SRC).convert('RGBA'); a=np.asarray(im)
col=(a[...,3]>128).sum(0); runs=[]; s=None
for x,v in enumerate(col>2):
    if v and s is None: s=x
    if not v and s is not None: runs.append((s,x)); s=None
runs=[r for r in runs if r[1]-r[0]>40]; assert len(runs)==4, runs
for i,(x0,x1) in enumerate(runs):
    c=im.crop((x0,0,x1,im.height)); m=Image.fromarray(((np.asarray(c)[...,3]>128)*255).astype(np.uint8)); c=c.crop(m.getbbox())
    sw=W[i]; sh=round(c.height*sw/c.width)
    p=np.asarray(c.resize((sw,sh),Image.BOX)).copy(); p[...,3]=np.where(p[...,3]>=128,255,0)
    Image.fromarray(p,'RGBA').resize((sw*2,sh*2),Image.NEAREST).save(f'{OUT}/home{i+1}.png')
    print(f'home{i+1}',sw*2,sh*2)
