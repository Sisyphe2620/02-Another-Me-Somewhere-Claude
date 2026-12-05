# V2.59.29 箱子贴图：皮革（无缝方图）→ case-leather.webp；12 张旅行贴纸 → case-st1..12.webp（保留原图的奶白边，背景抠透明）
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
U = '/mnt/user-data/uploads/'; O = 'assets/fishcase/'
Image.open(U + '849e948d-image.png').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(O + 'case-leather.webp', quality=88)
a = np.asarray(Image.open(U + 'a8da6ba8-image.png').convert('RGB')).astype(int)
fg = (a.min(2) < 246) | ((a.max(2) - a.min(2)) > 10)          # 贴纸（含奶白边）和纯白背景分开
fg = nd.binary_fill_holes(nd.binary_opening(fg, iterations=2))
# 有几张贴纸边挨得很近会连在一起：先腐蚀出 12 个"种子"，再把每个前景像素分给最近的种子
seeds, n = nd.label(nd.binary_erosion(fg, iterations=28)); sz = nd.sum(fg, seeds, range(1, n + 1))
keep = [i + 1 for i in np.argsort(sz)[::-1][:12]]; seeds = np.where(np.isin(seeds, keep), seeds, 0)
_, (iy, ix) = nd.distance_transform_edt(seeds == 0, return_indices=True); lab = np.where(fg, seeds[iy, ix], 0)
objs = nd.find_objects(lab); items = [(objs[i - 1], i) for i in keep]
items.sort(key=lambda t: (round((t[0][0].start + t[0][0].stop) / 2 / 330), t[0][1].start))
assert len(items) == 12, len(items)
for k, (sl, i) in enumerate(items, 1):
    pad = 4; y0, y1 = max(0, sl[0].start - pad), sl[0].stop + pad; x0, x1 = max(0, sl[1].start - pad), sl[1].stop + pad
    m = Image.fromarray(((lab[y0:y1, x0:x1] == i) * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    rgb = Image.fromarray(a[y0:y1, x0:x1].astype('uint8')); im = rgb.convert('RGBA'); im.putalpha(m)
    s = 360 / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save(O + f'case-st{k}.webp', quality=90); print(k, im.size)
# V2.59.30 箱盖内衬：Image.open(U + '1e49ea96-image.png').resize((1200, 800)) → case-lining.webp
