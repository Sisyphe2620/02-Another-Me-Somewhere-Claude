# 习惯花园盆栽切图（V2.59.64）：一张图 5 个阶段一排，白底 → 透明（四边灌水，碰到贴纸灰边停）。
# 每个阶段是一块连通贴纸，按 x 排序；小碎片（星星、光点）并入最近的一块。
# 5 张放进同样大小的画布、底部居中对齐，这样游戏里按同一比例画，花盆大小不跳。
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
U = '/mnt/user-data/uploads/'
JOBS = {'crane': 'e703a114', 'moonbell': '9c8008c6', 'gear': '5263bdbb', 'cloud': '10cac581', 'teacup': 'dedc77af', 'starlamp': '4fb64954'}
for name, src in JOBS.items():
    a = np.asarray(Image.open(U + src + '-image.png').convert('RGB')).astype(int)
    near = (a.min(2) >= 200) & (a.max(2) - a.min(2) < 20)   # 白边和浅灰外框也一起去掉，和原来的贴纸一致
    lab, n = nd.label(near); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(edge))
    lab, n = nd.label(fg); sizes = nd.sum(fg, lab, range(1, n + 1)); cen = nd.center_of_mass(fg, lab, range(1, n + 1))
    big = sorted([k + 1 for k in range(n) if sizes[k] > fg.size * .01], key=lambda k: cen[k - 1][1])
    assert len(big) == 5, (name, len(big))
    bx = [cen[k - 1][1] for k in big]; owner = np.zeros_like(lab)
    for k in range(1, n + 1):
        if sizes[k - 1] < 30: continue
        j = int(np.argmin([abs(cen[k - 1][1] - x) for x in bx])); owner[lab == k] = j + 1
    al = Image.fromarray((fg * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7)); al = np.asarray(al)
    crops = []
    for j in range(5):
        m = owner == j + 1; ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        rgba = np.dstack([a, np.where(nd.binary_dilation(m, iterations=2), al, 0)]).astype('uint8')[y0:y1, x0:x1]
        crops.append(Image.fromarray(rgba, 'RGBA'))
    W = max(c.width for c in crops); H = max(c.height for c in crops); k = 420 / H
    for j, c in enumerate(crops):
        cv = Image.new('RGBA', (W, H)); cv.paste(c, ((W - c.width) // 2, H - c.height))
        cv.resize((round(W * k), 420), Image.LANCZOS).save('assets/habits/%s-%d.webp' % (name, j), quality=90)
    print(name, round(W * k), 420)
