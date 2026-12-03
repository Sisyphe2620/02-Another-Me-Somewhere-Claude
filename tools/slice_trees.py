# 野地树木切图：4×3 网格（5 圆树绿、3 秋色、4 松树），只留每格最大的一块，去掉红色杂点
# 用法：python3 -I tools/slice_trees.py <原图(透明底)> assets/farm
import sys, numpy as np
from PIL import Image
from scipy import ndimage
SRC,OUT=sys.argv[1:3]; W=40  # 输出宽度（2 倍像素图，游戏里约 20 逻辑像素再放大 1.25）
im=Image.open(SRC).convert('RGBA'); a=np.asarray(im).copy(); cw,ch=im.width//4,im.height//3
for k in range(12):
    r,c=divmod(k,4); cell=a[r*ch:(r+1)*ch,c*cw:(c+1)*cw].copy()
    m=cell[...,3]>128; lab,n=ndimage.label(m); sz=ndimage.sum(m,lab,range(1,n+1)); keep=lab==(np.argmax(sz)+1)
    keep=ndimage.binary_fill_holes(keep); cell[...,3]=np.where(keep,255,0)
    t=Image.fromarray(cell,'RGBA'); t=t.crop(t.getbbox()); h=round(t.height*W/2/t.width)
    p=np.asarray(t.resize((W//2,h),Image.BOX)).copy(); p[...,3]=np.where(p[...,3]>=128,255,0)
    Image.fromarray(p,'RGBA').resize((W,h*2),Image.NEAREST).save(f'{OUT}/tr{k}.png')
print('ok')
