import numpy as np, colorsys, sys
from PIL import Image
from scipy import ndimage
SRC=sys.argv[1]; OUT=sys.argv[2]
im=Image.open(SRC).convert('RGB'); A=np.asarray(im).astype(float)
ART=4.2  # 源图一个像素点≈4.2 px
def pixelize(rgba, art=ART, k=2):
    w,h=rgba.size; sw,sh=max(1,round(w/art)),max(1,round(h/art))
    a=np.asarray(rgba).astype(float); al=a[...,3:4]/255
    pre=Image.fromarray(np.concatenate([a[...,:3]*al,a[...,3:]],2).astype(np.uint8),'RGBA').resize((sw,sh),Image.BOX)
    p=np.asarray(pre).astype(float); al2=p[...,3:4]/255
    rgb=np.where(al2>0,p[...,:3]/np.maximum(al2,1e-6),0)
    alpha=np.where(al2>=.5,255,0)[...,0]
    rgb=np.clip(rgb,0,255)
    for _ in range(2):  # 去掉白底混出来的浅色毛边（只剥最外一圈的浅灰白点）
        tr=alpha==0; pad=np.pad(tr,1,constant_values=True)
        edge=(alpha>0)&(pad[:-2,1:-1]|pad[2:,1:-1]|pad[1:-1,:-2]|pad[1:-1,2:])
        mx=rgb.max(2); sat=mx-rgb.min(2)
        br=(mx>185)&(alpha>0); bp=np.pad(br,1)
        nb=sum(np.roll(np.roll(bp,dy,0),dx,1)[1:-1,1:-1] for dy in (-1,0,1) for dx in (-1,0,1) if dy or dx)
        alpha=np.where(edge&(mx>185)&(sat<70)&((sat>=22)|(nb<4)),0,alpha)
    out=np.concatenate([rgb,alpha[...,None]],2).astype(np.uint8)
    return Image.fromarray(out,'RGBA').resize((sw*k,sh*k),Image.NEAREST)
def cut(x0,y0,x1,y1):
    c=A[y0:y1,x0:x1]; near=c.min(2)>=236
    lab,_=ndimage.label(near); edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(edge))
    # 斑纹本身很淡，再用饱和度兜底
    bg|=(c.max(2)-c.min(2))<14
    rgba=np.concatenate([c,np.where(bg,0,255)[...,None]],2).astype(np.uint8)
    img=Image.fromarray(rgba,'RGBA'); return img.crop(img.getbbox())
# 季节调色（以春天为准）
def season(img,z):
    a=np.asarray(img.convert('RGBA')).astype(float)/255; out=a.copy()
    for y in range(a.shape[0]):
        for x in range(a.shape[1]):
            r,g,b,al=a[y,x]
            if al==0: continue
            h,s,v=colorsys.rgb_to_hsv(r,g,b)
            if z=='su': h+=.03; s=min(1,s*1.08); v*=.9
            elif z=='au': h-=.085; s*=.95; v*=.97
            elif z=='wi':
                l=.35*r+.5*g+.15*b; t=.80+.18*l
                out[y,x,:3]=(t*.93,t*.97,t*1.0); continue
            out[y,x,:3]=colorsys.hsv_to_rgb(h%1,s,v)
    return Image.fromarray((out*255).astype(np.uint8),'RGBA')
Z=['sp','su','au','wi']
# 1) 底色：中档纯色块，取中心
mean=A[150:270,290:410].reshape(-1,3).mean(0).round().astype(np.uint8); base=Image.new('RGBA',(32,32),tuple(mean)+(255,))  # 纯色，不会有接缝
# 2) 斑纹 6 团
PATCH=[(45,430,270,615),(290,430,520,615),(545,430,775,615),(800,430,1015,615),(1045,430,1255,615),(1270,430,1465,615)]
patches=[pixelize(cut(*b),art=6.5) for b in PATCH]
# 3) 小草小花（逐个连通块）
sat=(A.max(2)-A.min(2))>25; fg=ndimage.binary_closing(sat,iterations=3); fg=ndimage.binary_dilation(fg,iterations=3)
lab,n=ndimage.label(fg); plants=[]
for s in ndimage.find_objects(lab):
    if s[0].start<690: continue
    if (s[0].stop-s[0].start)*(s[1].stop-s[1].start)<400: continue
    plants.append((s[0].start//100,s[1].start,s))
plants.sort()
for z in Z:
    season(base,z).save(f'{OUT}/gn-{z}.png')
    for i,p in enumerate(patches): season(p,z).save(f'{OUT}/gp-{z}{i}.png')
for i,(_,_,s) in enumerate(plants):
    pixelize(cut(s[1].start-4,s[0].start-4,s[1].stop+4,s[0].stop+4)).save(f'{OUT}/gf{i}.png')
print('patches',[p.size for p in patches]); print('plants',len(plants),[Image.open(f'{OUT}/gf{i}.png').size for i in range(len(plants))])
