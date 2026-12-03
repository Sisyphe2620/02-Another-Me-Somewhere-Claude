# 木栅栏/花架/花箱等庭院小物切图（透明底，去掉红/黄半透明杂边）
# 用法：python3 -I tools/slice_fence.py <原图> assets/farm tools/slice_fence-boxes.json
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
SRC,OUT,BOX=sys.argv[1:4]; boxes=json.load(open(BOX))
a=np.asarray(Image.open(SRC).convert('RGBA')).astype(int); r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
junk=((r>170)&(g<90)&(b<90))|((r>200)&(g>200)&(b<120))
M=ndimage.binary_opening((al>200)&~junk,iterations=1)
# 编号 → (文件名, 游戏里宽度/逻辑像素)
PICK={2:('fence',6),13:('x-arch2',22),15:('x-sign2',16),16:('x-rope',18),17:('x-lamp',11),18:('x-wisteria',30),
      11:('x-picket',20),10:('x-stonewall',15),1:('x-logfence',15),33:('x-rail',18),35:('x-bunting',20),
      36:('x-planter0',20),37:('x-planter1',14),38:('x-planter2',9),21:('dock',22)}
for i,(name,W) in PICK.items():
    y0,x0,y1,x1=boxes[i]; c=a[y0:y1,x0:x1].copy(); m=M[y0:y1,x0:x1]
    lab,n=ndimage.label(ndimage.binary_closing(m,iterations=2)); sz=ndimage.sum(m,lab,range(1,n+1))
    keep=np.isin(lab,[k+1 for k in range(n) if sz[k]>40])&m
    holes=ndimage.binary_fill_holes(keep)&~keep; hl,hn=ndimage.label(holes); hs=ndimage.sum(holes,hl,range(1,hn+1))
    keep|=np.isin(hl,[k+1 for k in range(hn) if hs[k]<60])&(al[y0:y1,x0:x1]>120)  # 只补小洞，镂空保留
    c[...,3]=np.where(keep,255,0); t=Image.fromarray(c.astype(np.uint8),'RGBA'); t=t.crop(t.getbbox())
    h=max(2,round(t.height*W/t.width)); p=np.asarray(t.resize((W,h),Image.BOX)).copy(); p[...,3]=np.where(p[...,3]>=128,255,0)
    Image.fromarray(p,'RGBA').resize((W*2,h*2),Image.NEAREST).save(f'{OUT}/{name}.png')
print('ok')
