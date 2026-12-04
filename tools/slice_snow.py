# 冬天雪堆精灵图：只留不透明像素（周围半透明杂色噪点全部丢掉），按块切开，统一像素大小缩小
# 输出 snow0..N（从大到小排序），脚本打印每档数量
# 用法：python3 -I tools/slice_snow.py <雪堆图> assets/farm
import sys, numpy as np
from PIL import Image
from scipy import ndimage
SRC,OUT=sys.argv[1:3]
a=np.asarray(Image.open(SRC).convert('RGBA')).copy(); m=a[...,3]>=200
m=ndimage.binary_opening(m,iterations=1); lab,n=ndimage.label(m); sz=ndimage.sum(m,lab,range(1,n+1))
items=[]
for i,s in enumerate(ndimage.find_objects(lab)):
    if sz[i]<600: continue
    keep=ndimage.binary_fill_holes(lab[s]==i+1); c=a[s].copy(); c[...,3]=np.where(keep,255,0)
    items.append((sz[i],Image.fromarray(c,'RGBA')))
items.sort(key=lambda t:-t[0]); ART=11
for k,(_,t) in enumerate(items):
    sw,sh=max(2,round(t.width/ART)),max(2,round(t.height/ART)); p=np.asarray(t.resize((sw,sh),Image.BOX)).copy(); p[...,3]=np.where(p[...,3]>=128,255,0)
    Image.fromarray(p,'RGBA').resize((sw*2,sh*2),Image.NEAREST).save(f'{OUT}/snow{k}.png')
print(len(items),[Image.open(f'{OUT}/snow{k}.png').size for k in range(len(items))])
