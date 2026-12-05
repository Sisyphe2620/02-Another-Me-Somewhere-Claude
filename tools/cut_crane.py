# 纸鹤指路素材切图（V2.59.8，V2.59.10 修三连切法）：浅灰底贴纸图 → 透明 webp，保留原图白边，不再加白边。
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
# 三连：翅膀向上 / 平展 / 向下。V2.59.10：不再死切三等分（平展那帧的翅膀尖伸进了左边一格），
# 改成按连通块分给三只鹤，每帧只留自己的那块；外框按各格原点对齐，身体位置不动
a = np.asarray(Image.open(U + '5b340f69-image.png').convert('RGB')).astype(int)
w = a.shape[1] // 3; al_all = alpha(a); lab, n = nd.label(al_all > 8)
cents = nd.center_of_mass(al_all > 8, lab, range(1, n + 1)); sizes = nd.sum(al_all > 8, lab, range(1, n + 1))
PADX = w // 2; ap = np.pad(a, ((0, 0), (PADX, PADX), (0, 0)), mode='edge'); frames = []
for i in range(3):
    ids = [k + 1 for k, (cy, cx) in enumerate(cents) if sizes[k] > 2000 and int(cx // w) == i]
    m = np.where(np.isin(lab, ids), al_all, 0); mp = np.pad(m, ((0, 0), (PADX, PADX)))
    x0 = i * w; frames.append((ap[:, x0:x0 + w + 2 * PADX], mp[:, x0:x0 + w + 2 * PADX]))
bs = [bbox(f[1], 16) for f in frames]; box = (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))
for (c, al), nme in zip(frames, ['flap-up', 'flap-mid', 'flap-down']): save(c, al, box, nme)
for src, n in [('3b5fd541', 'glide'), ('eb57f18d', 'rest')]:
    a = np.asarray(Image.open(U + src + '-image.png').convert('RGB')).astype(int); al = alpha(a); save(a, al, bbox(al), n)
