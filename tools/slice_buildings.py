# 农场小建筑切图（透明底一排 7 个：露水井、豆仓、阳光棱镜、光之瓶空/半/满、小树桩窝）
# 宽度对齐旧图，保证在格子里的大小不变；用法：python3 -I tools/slice_buildings.py <图> assets/farm
import sys, numpy as np
from PIL import Image
from scipy import ndimage
SRC,OUT=sys.argv[1:3]
rgba=np.asarray(Image.open(SRC).convert('RGBA')).copy(); bg=rgba[...,3]<128  # 透明底
rgba[...,3]=np.where(bg,0,255)
lab,n=ndimage.label(ndimage.binary_closing(~bg,iterations=3)); sz=ndimage.sum(~bg,lab,range(1,n+1))
bx=sorted([(s[1].start,s[0].start,s[1].stop,s[0].stop) for i,s in enumerate(ndimage.find_objects(lab)) if sz[i]>3000]); assert len(bx)==7,len(bx)
for (x0,y0,x1,y1),(name,W) in zip(bx,[('well',16),('silo',16),('prism',15),('jar0',14),('jar1',14),('jar2',14),('nest',22)]):
    t=Image.fromarray(rgba[y0:y1,x0:x1],'RGBA'); h=max(2,round(t.height*W/t.width))
    p=np.asarray(t.resize((W,h),Image.BOX)).copy(); p[...,3]=np.where(p[...,3]>=128,255,0)
    Image.fromarray(p,'RGBA').resize((W*2,h*2),Image.NEAREST).save(f'{OUT}/{name}.png'); print(name,W*2,h*2)
