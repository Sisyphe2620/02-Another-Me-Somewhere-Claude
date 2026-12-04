# 地下剖面第二版切图：泥土/草皮（第二张）、5 间房（第三张）、梯子/拱门/横梁/井口（第一张）；去红色半透明杂边
# 用法：python3 -I tools/slice_colony.py <一整套图> <泥土草皮图> <房间图> assets/farm tools/slice_colony-boxes.json
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
P1,P2,P3,OUT,BOX=sys.argv[1:6]; B=json.load(open(BOX))
def load(p):
    a=np.asarray(Image.open(p).convert('RGBA')).astype(int); r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
    m=ndimage.binary_opening((al>200)&~((r>170)&(g<90)&(b<90)),iterations=1); return a,m
def piece(a,m,box,inset=0):
    y0,x0,y1,x1=box; c=a[y0:y1,x0:x1].copy(); mm=m[y0:y1,x0:x1]
    lab,n=ndimage.label(mm); sz=ndimage.sum(mm,lab,range(1,n+1)); keep=lab==(np.argmax(sz)+1)
    keep=ndimage.binary_fill_holes(keep)&(c[...,3]>200)&~((c[...,0]>170)&(c[...,1]<90)&(c[...,2]<90)); c[...,3]=np.where(keep,255,0); c[...,:3]=np.where(keep[...,None],c[...,:3],0); t=Image.fromarray(c.astype(np.uint8),'RGBA')
    t=t.crop(t.getbbox()); return t.crop((inset,inset,t.width-inset,t.height-inset)) if inset else t
def save(t,w,name,h=None):
    h=h or max(2,round(t.height*w/t.width)); p=np.asarray(t.resize((w,h),Image.BOX)).copy(); p[...,3]=np.where(p[...,3]>=128,255,0)
    Image.fromarray(p,'RGBA').resize((w*2,h*2),Image.NEAREST).save(f'{OUT}/{name}.png')
a1,m1=load(P1); a2,m2=load(P2); a3,m3=load(P3)
# 房间：顺序 休息、办公、活动、储藏、空 → 26×16 逻辑像素
for name,box in zip(['rest','office','play','store','empty'],B['rooms']): save(piece(a3,m3,box),26,'cr2-'+name,16)
# 泥土：浅、深两块，去掉外框描边后做成 32×32 平铺块
for name,box in zip(['cl2-dirt','cl2-dirt2'],B['soil'][:2]): save(piece(a2,m2,box,inset=30),32,name,32)
save(piece(a2,m2,B['soil'][2]),56,'cl2-turf')
for name,i,w in [('cl2-ladder',8,6),('cl2-arch',9,10),('cl2-beam',10,12),('cl2-shaft',11,16)]: save(piece(a1,m1,B['parts'][i]),w,name)
print('ok')
