# 野地池塘切图：完整小池塘(43)、小水湾(45)、荷叶(22/24/23)、荷花(25/26)、芦苇(50/51)、水波纹(18)
# 池塘里的草按季节调成游戏草地中间色（冬天变雪），水面冬天偏冷偏浅
# 用法：python3 -I tools/slice_pond.py <水面素材图> assets/farm tools/slice_pond-boxes.json
import sys, json, colorsys, numpy as np
from PIL import Image
from scipy import ndimage
SRC,OUT,BOX=sys.argv[1:4]; boxes=json.load(open(BOX))
A=np.asarray(Image.open(SRC).convert('RGB')).astype(float)
def cut(i,pad=4):
    y0,x0,y1,x1=boxes[i]; y0,x0=max(0,y0-pad),max(0,x0-pad); c=A[y0:y1+pad,x0:x1+pad]
    near=c.min(2)>=226; lab,_=ndimage.label(near)
    bg=np.isin(lab,list(set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}))
    bg=ndimage.binary_dilation(bg,iterations=2)
    img=Image.fromarray(np.concatenate([c,np.where(bg,0,255)[...,None]],2).astype(np.uint8),'RGBA'); return img.crop(img.getbbox())
def shrink(t,w):
    h=max(2,round(t.height*w/t.width)); p=np.asarray(t.resize((w,h),Image.BOX)).copy(); p[...,3]=np.where(p[...,3]>=128,255,0)
    return Image.fromarray(p,'RGBA').resize((w*2,h*2),Image.NEAREST)
MID={'sp':(129,152,51),'su':(97,137,39),'au':(148,133,55),'wi':(211,220,227)}
def season(img,z):
    a=np.asarray(img).astype(float); rgb=a[...,:3]/255; out=a.copy()
    hsv=np.array([[colorsys.rgb_to_hsv(*p) for p in row] for row in rgb])
    grass=(a[...,3]>0)&(hsv[...,0]>.13)&(hsv[...,0]<.36)&(hsv[...,1]>.35)
    water=(a[...,3]>0)&(hsv[...,0]>.42)&(hsv[...,0]<.6)
    g=a[...,:3][grass]; m=g.mean(0)
    tgt=np.array(MID[z])
    if z=='wi':
        l=(g@[.3,.59,.11])/255; out[...,:3][grass]=np.clip(np.outer(.86+.18*(l-l.mean()),[235,242,247]),0,255)
        w=a[...,:3][water]; out[...,:3][water]=np.clip(w*.55+np.array([190,220,232])*.45,0,255)
    else: out[...,:3][grass]=np.clip(g*(tgt/m),0,255)
    return Image.fromarray(out.astype(np.uint8),'RGBA')
for name,i,w in [('pond0',43,56),('pond1',45,28)]:
    base=shrink(cut(i),w)
    for z in MID: season(base,z).save(f'{OUT}/{name}-{z}.png')
for name,i,w in [('lily0',22,9),('lily1',24,7),('lily2',23,5),('lotus0',25,9),('lotus1',26,8),('reed0',50,12),('reed1',51,12),('ripple',18,10)]:
    shrink(cut(i),w).save(f'{OUT}/{name}.png')
print('ok')
