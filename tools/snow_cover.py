# 冬天积雪版素材：给野地树、灌木、石头、树桩、木头的"朝上"部分盖一层厚雪，输出 <名字>-snow.png（和原图同尺寸）
# 规则：每一团叶子/石头的上沿（轮廓线下面）往下铺一层不规则的雪，雪的下沿带一点淡蓝阴影；树干（棕色）不盖
# 用法：python3 -I tools/snow_cover.py assets/farm
import sys, os, numpy as np, colorsys
from PIL import Image
D=sys.argv[1]
names=[f'tr{i}' for i in range(12)]+[f'bu{i}' for i in range(23)]+[f'{p}{i}' for p in ('rk','st','lg') for i in range(7)]
SNOW=np.array([248,251,255]);MID=np.array([226,236,246]);SH=np.array([196,212,232])
for n in names:
    p=f'{D}/{n}.png'
    if not os.path.exists(p): continue
    a=np.asarray(Image.open(p).convert('RGBA')).astype(float); H,W=a.shape[:2]
    op=a[...,3]>128; rgb=a[...,:3]; L=rgb@[.3,.59,.11]
    hsv=np.apply_along_axis(lambda q:colorsys.rgb_to_hsv(*(q/255)),2,rgb)
    outline=op&(L<70)
    trunk=op&(hsv[...,0]>.02)&(hsv[...,0]<.11)&(hsv[...,1]>.35)&(hsv[...,2]<.62) if n[:2] in('tr','bu') else np.zeros_like(op)
    base=max(4,round(H*(.15 if n.startswith('tr') else .2)))   # 雪层厚度（像素）
    cover=np.zeros_like(op); leafy=n[:2] in ('tr','bu')
    foliage=(hsv[...,0]>.1)&(hsv[...,0]<.45)&(hsv[...,1]>.25)  # 绿色叶子（秋天橙叶另算）
    foliage|=(n[:2]=='tr')&(hsv[...,0]>.04)&(hsv[...,0]<.12)&(hsv[...,1]>.55)&(hsv[...,2]>.7)
    rng=np.random.default_rng(abs(hash(n))%2**32)
    wob=(np.sin(np.arange(W)/W*np.pi*(5+rng.random()*3)+rng.random()*6)*.35+1)
    for x in range(W):
        t=int(base*wob[x]); col=op[:,x]; y=0
        while y<H:
            # 找到一段"上面是空的或是轮廓线"的叶子/石面，往下盖 t 像素
            top=col[y] and not outline[y,x] and (y==0 or not op[y-1,x] or outline[y-1,x] and (leafy or not op[max(0,y-6):y-1,x].all()))  # 石头树桩只认外轮廓，不认表面的纹路线
            # 叶子团内部：上面两格明显更暗（团与团之间的阴影缝），说明这里是一团叶子的顶面
            inner=leafy and col[y] and y>=3 and not outline[y,x] and not trunk[y,x] and foliage[y,x] and L[y,x]-L[y-3,x]>22 and not cover[y-1,x]
            if top or inner:
                k=0;tt=t if top else int(t*.55)
                while y+k<H and k<tt and op[y+k,x] and not outline[y+k,x]:
                    cover[y+k,x]=True;k+=1
                y+=k
            y+=1
    cover&=~trunk
    # 只留每团上半部分：内部团块（上方紧贴轮廓线的）雪薄一半
    out=a.copy()
    # 雪的颜色：上亮下暗，下沿一圈阴影
    below=np.zeros_like(cover); below[:-1]=cover[:-1]&~cover[1:]
    out[...,:3]=np.where(cover[...,None],SNOW,out[...,:3])
    out[...,:3]=np.where((below&op)[...,None],SH,out[...,:3])
    edge2=np.zeros_like(cover); edge2[:-2]=cover[:-2]&~cover[2:]&~below[:-2]
    out[...,:3]=np.where((edge2&op)[...,None],MID,out[...,:3])
    Image.fromarray(out.astype(np.uint8),'RGBA').save(f'{D}/{n}-snow.png')
print('ok')
