# 农场底边"草地厚度"条：取用户 PNG 一个重复周期，换成参考图底边的深橄榄绿，缩成 16 逻辑像素宽的可平铺图 edge.png
# 用法：python3 -I tools/slice_edge.py <底边PNG> assets/farm
import sys, numpy as np
from PIL import Image
SRC,OUT=sys.argv[1:3]
a=np.asarray(Image.open(SRC).convert('RGBA')).astype(int); al=a[...,3]>128
ys=np.where(al.any(1))[0]; y0,y1=ys[0],ys[-1]+1; band=a[y0:y1]; m=al[y0:y1]
top=np.array([np.argmax(m[:,x]) if m[:,x].any() else 999 for x in range(band.shape[1])])
peaks=[x for x in range(1,len(top)-1) if top[x]<=top[x-1] and top[x]<top[x+1] and top[x]==top.min()]
pk=[peaks[0]]+[p for p in peaks[1:] if p-pk[-1]>20] if False else None
cl=[];[cl.append(p) for p in peaks if not cl or p-cl[-1]>20]
period=int(round(np.median(np.diff(cl)))); x0=cl[0]-period//2
tile=band[:,x0:x0+period].copy(); tm=m[:,x0:x0+period]
L=tile[...,:3]@[.3,.59,.11]; dark=L<L[tm].mean()  # 深色实心 / 浅色亮边
DARK=np.array([94,116,54]); RIM=np.array([116,133,58])
tile[...,:3]=np.where(dark[...,None],DARK,RIM); tile[...,3]=np.where(tm,255,0)
W=16; H=max(3,round(tile.shape[0]*W/period))
t=Image.fromarray(tile.astype(np.uint8),'RGBA').resize((W,H),Image.NEAREST)
t.resize((W*2,H*2),Image.NEAREST).save(f'{OUT}/edge.png'); print('period',period,'h',tile.shape[0],'->',W,H)
