# 秋天、冬天的地面配色：从树木精灵图取色（秋天取 tr5-7 橘黄树，冬天草地取 tr8-11 松树绿），
# 把春天版素材里的绿色按亮度映射到"深-中-浅"三档上；花、石头、水等非绿色像素不动。
# 生成：gn-au/gn-wi、gp-au*（斑纹）、gw*-au/gt*-au（小草落叶）、pond*-au/pond*-wi（池塘的草）
# 用法：python3 -I tools/recolor_seasons.py assets/farm   （输出调色板给 farm.js 的 TONES）
import sys, glob, os, colorsys, numpy as np
from PIL import Image
D=sys.argv[1]
def pal(names):
    px=[]
    for n in names:
        a=np.asarray(Image.open(f'{D}/{n}.png').convert('RGBA')).reshape(-1,4); a=a[a[:,3]>0][:,:3].astype(float)
        hsv=np.array([colorsys.rgb_to_hsv(*(p/255)) for p in a]); keep=(hsv[:,1]>.35)&(a@[.3,.59,.11]>70); px.append(a[keep])
    p=np.concatenate(px); l=p@[.3,.59,.11]; q=np.percentile(l,[0,33,66,100])
    return [p[(l>=q[i])&(l<=q[i+1])].mean(0) for i in range(3)]  # dark, mid, light
AU=pal(['tr5','tr6','tr7']); PINE=pal(['tr8','tr9','tr10','tr11'])
WI=[PINE[0]*.5+PINE[1]*.5, PINE[1]*.5+PINE[2]*.5, PINE[2]]  # 冬天草：松树绿稍提亮
def green_mask(a):
    rgb=a[...,:3]/255; hsv=np.apply_along_axis(lambda p:colorsys.rgb_to_hsv(*p),2,rgb)
    return (a[...,3]>0)&(hsv[...,0]>.12)&(hsv[...,0]<.40)&(hsv[...,1]>.2)
def ramp(l,P):  # l: 0..1 → 深/中/浅之间插值
    l=np.clip(l,0,1)[...,None]; lo=P[0]+(P[1]-P[0])*np.clip(l*2,0,1); return np.where(l<.5,lo,P[1]+(P[2]-P[1])*np.clip(l*2-1,0,1))
def recolor(src,dst,P,water_ice=False):
    a=np.asarray(Image.open(src).convert('RGBA')).astype(float); m=green_mask(a)
    if m.any():
        L=a[...,:3]@[.3,.59,.11]; lo,hi=np.percentile(L[m],[5,95]); t=(L-lo)/max(1,hi-lo)
        a[...,:3][m]=ramp(t,P)[m]
    if water_ice:
        rgb=a[...,:3]/255; hsv=np.apply_along_axis(lambda p:colorsys.rgb_to_hsv(*p),2,rgb)
        w=(a[...,3]>0)&(hsv[...,0]>.42)&(hsv[...,0]<.6); a[...,:3][w]=a[...,:3][w]*.6+np.array([200,226,236])*.4
    Image.fromarray(np.clip(a,0,255).astype(np.uint8),'RGBA').save(dst)
hexs=lambda P:['#%02x%02x%02x'%tuple(int(round(v)) for v in c) for c in P]
for z,P in [('au',AU),('wi',WI)]:
    Image.new('RGBA',(32,32),tuple(int(round(v)) for v in P[1])+(255,)).save(f'{D}/gn-{z}.png')
    for f in glob.glob(f'{D}/pond?-sp.png'): recolor(f,f.replace('-sp.png',f'-{z}.png'),P,water_ice=(z=='wi'))
for f in sorted(glob.glob(f'{D}/gp-sp?.png')): recolor(f,f.replace('gp-sp','gp-au'),AU)
for f in glob.glob(f'{D}/gw*.png')+glob.glob(f'{D}/gt*.png'):
    if f.endswith('-au.png'): continue
    recolor(f,f.replace('.png','-au.png'),AU)
print('AU dark/mid/light',hexs(AU)); print('WI dark/mid/light',hexs(WI))
