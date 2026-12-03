# 踏脚石与石头广场切图（透明底，3 行：6 块大石、7 块小石、4 个广场＋1 段路缘），去红色杂点
# 输出：ss0-12 踏脚石（大→小）、x-plaza0-3 广场、x-curb 路缘、f-stone 地砖图标
# 用法：python3 -I tools/slice_stones.py <原图> assets/farm
import sys, numpy as np
from PIL import Image
from scipy import ndimage
SRC,OUT=sys.argv[1:3]
im=Image.open(SRC).convert('RGBA'); a=np.asarray(im).copy(); m=a[...,3]>128
lab,n=ndimage.label(m); sz=ndimage.sum(m,lab,range(1,n+1))
bx=[(s[0].start,s[1].start,s[0].stop,s[1].stop,i+1) for i,s in enumerate(ndimage.find_objects(lab)) if sz[i]>400]
bx.sort(key=lambda b:(b[0]+b[2])/2); rows=[]
for b in bx:
    cy=(b[0]+b[2])/2
    if rows and abs(cy-rows[-1][0][5])<90: rows[-1].append(b+(rows[-1][0][5],))
    else: rows.append([b+(cy,)])
rows=[sorted(r,key=lambda b:b[1]) for r in rows]; assert [len(r) for r in rows]==[6,7,5],[len(r) for r in rows]
def cut(b,art):
    y0,x0,y1,x1,i,_=b; c=a[y0:y1,x0:x1].copy(); keep=ndimage.binary_fill_holes(lab[y0:y1,x0:x1]==i); c[...,3]=np.where(keep,255,0)
    t=Image.fromarray(c,'RGBA'); sw,sh=max(2,round(t.width/art)),max(2,round(t.height/art))
    p=np.asarray(t.resize((sw,sh),Image.BOX)).copy(); p[...,3]=np.where(p[...,3]>=128,255,0)
    return Image.fromarray(p,'RGBA').resize((sw*2,sh*2),Image.NEAREST)
stones=[cut(b,19) for b in rows[0]+rows[1]]
for i,s in enumerate(stones): s.save(f'{OUT}/ss{i}.png')
for i,b in enumerate(rows[2][:4]): cut(b,8.5).save(f'{OUT}/x-plaza{i}.png')
cut(rows[2][4],10).save(f'{OUT}/x-curb.png')
# 规划面板图标：32×32 里摆三块石头
ic=Image.new('RGBA',(32,32))
for s,(x,y) in zip([stones[3],stones[8],stones[10]],[(2,3),(15,13),(4,20)]): ic.alpha_composite(s,(x,y))
ic.save(f'{OUT}/f-stone.png'); print([s.size for s in stones])
