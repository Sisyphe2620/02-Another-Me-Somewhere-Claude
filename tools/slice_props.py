# 野地小物切图：石头/树桩/木头（白或棋盘格底，3 行×7）→ rk0-6 st0-6 lg0-6；灌木（透明底，23 个）→ bu0-22
# 用法：python3 -I tools/slice_props.py <石头树桩木头图> <灌木图> assets/farm
import sys, numpy as np
from PIL import Image
from scipy import ndimage
P1,P2,OUT=sys.argv[1:4]
def shrink(rgba,art):
    sw,sh=max(1,round(rgba.width/art)),max(1,round(rgba.height/art))
    p=np.asarray(rgba.resize((sw,sh),Image.BOX)).copy(); p[...,3]=np.where(p[...,3]>=128,255,0)
    return Image.fromarray(p,'RGBA').resize((sw*2,sh*2),Image.NEAREST)
def rows(boxes,tol):
    boxes=sorted(boxes,key=lambda b:(b[0]+b[2])/2); out=[]
    for b in boxes:
        if out and abs((b[0]+b[2])/2-out[-1][-1][4])<tol: out[-1].append(b+((b[0]+b[2])/2,))
        else: out.append([b+((b[0]+b[2])/2,)])
    return [sorted(r,key=lambda b:b[1]) for r in out]
# 1) 石头 树桩 木头：从边缘洪水填充去浅色底
im=Image.open(P1).convert('RGB'); a=np.asarray(im).astype(int)
near=a.min(2)>=222; lab,_=ndimage.label(near)
bg=np.isin(lab,list(set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}))
fg=~bg; lab,n=ndimage.label(ndimage.binary_closing(fg,iterations=2))
bx=[(s[0].start,s[1].start,s[0].stop,s[1].stop) for s in ndimage.find_objects(lab) if (s[0].stop-s[0].start)*(s[1].stop-s[1].start)>1500]
R=rows(bx,60); assert [len(r) for r in R]==[7,7,7],[len(r) for r in R]
rgba=np.concatenate([a,np.where(bg,0,255)[...,None]],2).astype(np.uint8)
for pre,row in zip(['rk','st','lg'],R):
    for i,(y0,x0,y1,x1,_) in enumerate(row):
        t=Image.fromarray(rgba[y0:y1,x0:x1],'RGBA'); shrink(t,12).save(f'{OUT}/{pre}{i}.png')
# 2) 灌木：透明底，按块切，丢掉红色杂点
im=Image.open(P2).convert('RGBA'); a=np.asarray(im).copy(); m=a[...,3]>128
lab,n=ndimage.label(m); sz=ndimage.sum(m,lab,range(1,n+1))
bx=[]
for i,s in enumerate(ndimage.find_objects(lab)):
    if sz[i]<2500: continue
    bx.append((s[0].start,s[1].start,s[0].stop,s[1].stop,i+1))
R=rows([b[:4] for b in bx],70); lid={b[:4]:b[4] for b in bx}
k=0
for row in R:
    for (y0,x0,y1,x1,_) in row:
        c=a[y0:y1,x0:x1].copy(); keep=ndimage.binary_fill_holes(lab[y0:y1,x0:x1]==lid[(y0,x0,y1,x1)]); c[...,3]=np.where(keep,255,0)
        shrink(Image.fromarray(c,'RGBA'),15).save(f'{OUT}/bu{k}.png'); k+=1
print('bushes',k,[len(r) for r in R])
