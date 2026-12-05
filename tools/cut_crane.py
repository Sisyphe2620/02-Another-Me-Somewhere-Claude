# 纸鹤指路素材切图（V2.59.8）：浅灰底贴纸图 → 透明 webp，保留原图白边，不再加白边。
# 三连扇翅图按三等分格切，三帧用同一个外框裁，身体位置不动。
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
U = '/mnt/user-data/uploads/'; O = 'assets/crane/'
def alpha(a):
    bg = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), 0)
    fg = np.abs(a - bg).max(2) > 14
    fg = nd.binary_fill_holes(nd.binary_opening(fg, iterations=2))
    lab, n = nd.label(fg); sz = nd.sum(fg, lab, range(1, n + 1))
    fg = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > 2000])
    m = Image.fromarray((fg * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
    return np.asarray(m)
def save(rgb, al, box, name, h=180):
    im = Image.fromarray(np.dstack([rgb, al]).astype('uint8'), 'RGBA').crop(box)
    im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    im.save(O + name + '.webp', quality=90); print(name, im.size)
def bbox(al, pad=4):
    ys, xs = np.nonzero(al > 8); return (xs.min() - pad, ys.min() - pad, xs.max() + pad + 1, ys.max() + pad + 1)
# 三连：翅膀向上 / 平展 / 向下
a = np.asarray(Image.open(U + '5b340f69-image.png').convert('RGB')).astype(int)
w = a.shape[1] // 3; cells = [a[:, i * w:(i + 1) * w] for i in range(3)]
als = [alpha(c) for c in cells]
bs = [bbox(x) for x in als]; box = (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))
for c, al, n in zip(cells, als, ['flap-up', 'flap-mid', 'flap-down']): save(c, al, box, n)
for src, n in [('3b5fd541', 'glide'), ('eb57f18d', 'rest')]:
    a = np.asarray(Image.open(U + src + '-image.png').convert('RGB')).astype(int); al = alpha(a); save(a, al, bbox(al), n)
