# 咖啡作物生长图（7 张：种子、发芽、幼苗、开花、青果、红果、采摘后）→ <品种>-s0..s5、<品种>-h
# 其他品种把红果按 VARIETY 颜色换色；干湿耕地 9 宫格 → soil-d0..8 / soil-w0..8（左上→右下）
# 用法：python3 -I tools/slice_crops.py <作物图> <耕地图> assets/farm tools/slice_soil-boxes.json
import sys, json, colorsys, numpy as np
from PIL import Image
from scipy import ndimage
CROP,SOIL,OUT,BOX=sys.argv[1:5]
def unbg(c,thr=225):
    near=c.min(2)>=thr; lab,_=ndimage.label(near)
    bg=np.isin(lab,list(set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}))
    return np.concatenate([c,np.where(bg,0,255)[...,None]],2).astype(np.uint8)
def shrink(t,art,k=2):
    sw,sh=max(2,round(t.width/art)),max(2,round(t.height/art)); p=np.asarray(t.resize((sw,sh),Image.BOX)).copy(); p[...,3]=np.where(p[...,3]>=128,255,0)
    return Image.fromarray(p,'RGBA').resize((sw*k,sh*k),Image.NEAREST)
# --- 作物 ---
A=np.asarray(Image.open(CROP).convert('RGB')).astype(int); rgba=unbg(A)
m=rgba[...,3]>0; lab,n=ndimage.label(ndimage.binary_closing(m,iterations=3)); sz=ndimage.sum(m,lab,range(1,n+1))
bx=sorted([(s[1].start,s[0].start,s[1].stop,s[0].stop) for i,s in enumerate(ndimage.find_objects(lab)) if sz[i]>3000]); assert len(bx)==7,len(bx)
stages=[shrink(Image.fromarray(rgba[y0:y1,x0:x1],'RGBA'),16.5) for x0,y0,x1,y1 in bx]
VAR={'arabica':None,'robusta':('#7a2236','#a8445a'),'cacao':('#e0a028','#f6cf5a'),'geisha':('#f08a2a','#ffd08a')}
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
def berries(img,col):
    a=np.asarray(img).astype(float); rgb=a[...,:3]/255
    hsv=np.apply_along_axis(lambda p:colorsys.rgb_to_hsv(*p),2,rgb)
    red=(a[...,3]>0)&((hsv[...,0]<.05)|(hsv[...,0]>.93))&(hsv[...,1]>.45)
    if col and red.any():
        L=a[...,:3]@[.3,.59,.11]; lo,hi=np.percentile(L[red],[5,95]); t=np.clip((L-lo)/max(1,hi-lo),0,1)[...,None]
        c,l=hx(col[0]),hx(col[1]); dark=c*.55; tgt=np.where(t<.5,dark+(c-dark)*t*2,c+(l-c)*(t*2-1))
        a[...,:3][red]=tgt[red]
    return Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA')
for v,col in VAR.items():
    for k in range(6): (berries(stages[k],col) if k==5 else stages[k]).save(f'{OUT}/{v}-s{k}.png')
    stages[6].save(f'{OUT}/{v}-h.png')
# --- 耕地 9 宫格 ---
S=np.asarray(Image.open(SOIL).convert('RGB')).astype(int); tb=json.load(open(BOX))
for pre,ids in [('soil-d',[1,2,3,7,8,9,13,14,15]),('soil-w',[20,21,22,26,27,28,32,33,34])]:
    for j,i in enumerate(ids):
        y0,x0,y1,x1=tb[i]; t=Image.fromarray(unbg(S[y0-3:y1+3,x0-3:x1+3],222),'RGBA'); t=t.crop(t.getbbox())
        p=np.asarray(t.resize((16,16),Image.BOX)).copy(); p[...,3]=np.where(p[...,3]>=110,255,0)
        Image.fromarray(p,'RGBA').resize((32,32),Image.NEAREST).save(f'{OUT}/{pre}{j}.png')
print('stages',[s.size for s in stages])
