# 农场草地第二版切图：花草/斑纹 overlay 图 + 过渡图取三档颜色
# 用法：python3 -I tools/slice_grass2.py <花草图> <过渡图> assets/farm tools/slice_grass2-boxes.json（boxes 是花草图里每个精灵的框，按图重新检测）
import numpy as np, colorsys, sys, json
from PIL import Image
from scipy import ndimage
SRC,TR,OUT,BOX=sys.argv[1:5]
A=np.asarray(Image.open(SRC).convert('RGB')).astype(float)
boxes=json.load(open(BOX))
def pixelize(rgba, art, k=2):
    w,h=rgba.size; sw,sh=max(1,round(w/art)),max(1,round(h/art))
    p=np.asarray(rgba.resize((sw,sh),Image.BOX)).astype(float)  # PIL 自己按透明度加权
    al2=p[...,3:4]/255; rgb=p[...,:3]
    alpha=np.where(al2>=.45,255,0)[...,0]
    out=np.concatenate([rgb,alpha[...,None]],2).astype(np.uint8)
    return Image.fromarray(out,'RGBA').resize((sw*k,sh*k),Image.NEAREST)
def cut(y0,x0,y1,x1,patch=False):
    y0,x0=max(0,y0-6),max(0,x0-6); c=A[y0:y1+6,x0:x1+6]; near=c.min(2)>=238
    lab,_=ndimage.label(near); edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(edge))
    if patch: bg|=(c.max(2)-c.min(2))<14
    bg=ndimage.binary_dilation(bg,iterations=2)  # 吃掉边缘混了白底的一圈
    img=Image.fromarray(np.concatenate([c,np.where(bg,0,255)[...,None]],2).astype(np.uint8),'RGBA'); return img.crop(img.getbbox())
def hsv_map(img,f):
    a=np.asarray(img.convert('RGBA')).astype(float)/255; out=a.copy()
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            if a[y,x,3]==0: continue
            out[y,x,:3]=f(*a[y,x,:3])
    return Image.fromarray((out*255).astype(np.uint8),'RGBA')
def tint(z):
    def f(r,g,b):
        h,s,v=colorsys.rgb_to_hsv(r,g,b)
        if z=='su': return colorsys.hsv_to_rgb((h+.03)%1,min(1,s*1.08),v*.9)
        if z=='au':
            if .12<h<.45: h-=.065 if h>.2 else .03  # 只把绿色往橄榄黄推
            return colorsys.hsv_to_rgb(h%1,s*.95,v*.97)
        if z=='wi':
            l=.35*r+.5*g+.15*b; t=.80+.18*l; return (t*.93,t*.97,t)
        return (r,g,b)
    return f
Z=['sp','su','au','wi']
ART=8.5
B=lambda i:boxes[i]
GROUPS={'gp':[4,0,1,2,3],
 'gw':[5,6,7,8,9,10,11,12,13,15,16,17,18,19,20,21],
 'gl':[22,23,24,25,26,27,28,30,31,32,33,14],
 'gt':[34,35,36,37,29,43,44,45,46,47],
 'gx':[38,39,40,41,42,48,49,50,51,52]}
man={}
for key,ids in GROUPS.items():
    man[key]=len(ids)
    for n,i in enumerate(ids):
        sp=pixelize(cut(*B(i),patch=(key=='gp')),ART)
        if key=='gp':
            for z in Z: hsv_map(sp,tint(z)).save(f'{OUT}/gp-{z}{n}.png')
        elif key in ('gw','gt'):
            sp.save(f'{OUT}/{key}{n}.png'); hsv_map(sp,tint('au')).save(f'{OUT}/{key}{n}-au.png')
        else: sp.save(f'{OUT}/{key}{n}.png')
# 过渡图三档颜色：按亮度聚类取均值
T=np.asarray(Image.open(TR).convert('RGB')).astype(float).reshape(-1,3)
T=T[(T.max(1)-T.min(1))>30]; L=.3*T[:,0]+.59*T[:,1]+.11*T[:,2]
tones=[T[L>160].mean(0),T[(L>105)&(L<=160)].mean(0),T[L<=105].mean(0)]
pal={}
for z in Z:
    f=tint(z); pal[z]=['#%02x%02x%02x'%tuple(int(round(v*255)) for v in f(*(t/255))) for t in tones]
    Image.new('RGBA',(32,32),pal[z][1]).save(f'{OUT}/gn-{z}.png')
print(json.dumps({'count':man,'tones':pal}))
