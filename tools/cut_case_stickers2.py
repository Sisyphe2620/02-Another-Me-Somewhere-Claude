# V2.59.32 第二批箱子贴纸：16 个徽章（253b0209）→ case-st13..28，12 个酒店/车站标签（bd86b23f）→ case-st29..40
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
U = '/mnt/user-data/uploads/'; O = 'assets/fishcase/'
def cut(src, count, start, ero=28):
    a = np.asarray(Image.open(U + src).convert('RGB')).astype(int)
    fg = (a.min(2) < 246) | ((a.max(2) - a.min(2)) > 10)
    fg = nd.binary_fill_holes(nd.binary_opening(fg, iterations=2))
    seeds, n = nd.label(nd.binary_erosion(fg, iterations=ero)); sz = nd.sum(fg, seeds, range(1, n + 1))
    keep = [i + 1 for i in np.argsort(sz)[::-1][:count]]; seeds = np.where(np.isin(seeds, keep), seeds, 0)
    _, (iy, ix) = nd.distance_transform_edt(seeds == 0, return_indices=True); lab = np.where(fg, seeds[iy, ix], 0)
    objs = nd.find_objects(lab); items = [(objs[i - 1], i) for i in keep]
    rowh = a.shape[0] / (4 if count == 16 else 3)
    items.sort(key=lambda t: (int((t[0][0].start + t[0][0].stop) / 2 // rowh), t[0][1].start))
    for k, (sl, i) in enumerate(items, start):
        pad = 4; y0, y1 = max(0, sl[0].start - pad), sl[0].stop + pad; x0, x1 = max(0, sl[1].start - pad), sl[1].stop + pad
        m = Image.fromarray(((lab[y0:y1, x0:x1] == i) * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
        im = Image.fromarray(a[y0:y1, x0:x1].astype('uint8')).convert('RGBA'); im.putalpha(m)
        s = 320 / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        im.save(O + f'case-st{k}.webp', quality=88); print(k, im.size)
cut('253b0209-image.png', 16, 13)
cut('bd86b23f-image.png', 12, 29)
