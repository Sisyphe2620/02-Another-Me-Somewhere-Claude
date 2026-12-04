# 铁轨与路边景物切图
# 用法：python3 -I tools/slice_roadside.py <铁轨图> <树灌木草栅栏图> <小物件图> assets/roadside
# 杂边（不透明的红/黄色）在物体外面就删，在描边里面（信号灯红灯、黄黑条纹）就保留
import sys, numpy as np
from PIL import Image
from scipy import ndimage
RAIL,P1,P2,OUT=sys.argv[1:5]
def clean_sheet(path):
    a=np.asarray(Image.open(path).convert('RGBA')).copy(); r,g,b,al=[a[...,i].astype(int) for i in range(4)]
    junk=((r>170)&(g<90)&(b<90))|((r>200)&(g>200)&(b<120)); solid=al>200
    return a,solid,junk
def items(path,names,merge=10,minpx=2500):
    a,solid,junk=clean_sheet(path); core=solid&~junk
    lab,n=ndimage.label(ndimage.binary_closing(core,iterations=merge)); sz=ndimage.sum(core,lab,range(1,n+1))
    bx=[(s,i+1) for i,s in enumerate(ndimage.find_objects(lab)) if sz[i]>minpx]
    cy=lambda s:(s[0].start+s[0].stop)/2; bx.sort(key=lambda t:cy(t[0])); rows=[]
    for t in bx:
        if rows and abs(cy(t[0])-cy(rows[-1][0][0]))<110: rows[-1].append(t)
        else: rows.append([t])
    flat=[t for row in rows for t in sorted(row,key=lambda t:t[0][1].start)]
    assert len(flat)==len(names),(len(flat),[len(r) for r in rows])
    for (s,i),name in zip(flat,names):
        reg=ndimage.binary_fill_holes(ndimage.binary_closing(lab[s]==i,iterations=2))
        keep=reg&solid[s]
        edge=ndimage.binary_dilation(~keep,iterations=3)&junk[s]; keep&=~edge   # 贴着透明处的杂边也去掉
        c=a[s].copy(); c[...,3]=np.where(keep,255,0); c[...,:3]=np.where(keep[...,None],c[...,:3],0)
        t=Image.fromarray(c,'RGBA'); t=t.crop(t.getbbox()); t=t.resize((round(t.width*.6),round(t.height*.6)),Image.LANCZOS)
        t.save(f'{OUT}/{name}.webp',quality=88)
items(P1,['tree0','tree1','tree2','tree3','tree4','tree5','bush0','bush1','bush2','bush3','bush4','bush5','grass0','grass1','grass2','grass3','grass4','grass5','fence0','fence1','fence2'],merge=4)
items(P2,['crossing','crossing-on','signal','milestone','pole','busstop','lantern','mailbox','scarecrow','windmill','cat','sheep0','sheep1','sign'],merge=8,minpx=1500)
# 铁轨：取中段 4 个枕木周期，保证左右能接上
a=np.asarray(Image.open(RAIL).convert('RGBA')); al=a[...,3]>128; ys=np.where(al.any(1))[0]
P=219; x0=P*3; strip=Image.fromarray(a[ys[0]:ys[-1]+1,x0:x0+P*4],'RGBA')
H=64; strip.resize((round(strip.width*H/strip.height),H),Image.LANCZOS).save(f'{OUT}/rail.webp',quality=90)
print('rail',round(strip.width*H/strip.height),H)
