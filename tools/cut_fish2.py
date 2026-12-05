# V2.59.38 鱼换成用户新出的一套（淡水鱼、同一画风）。文件名不变（存档里记的是文件名），只换图和中文名。
# 原图是浅灰白底 + 白色贴纸边：按"非白的画"找出鱼，再统一外扩一圈干净的白边，裁好缩到最长边 480。
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
U = '/mnt/user-data/uploads/'; O = 'assets/fish/'
MAP = {'9d180b31': 'golden-koi', '5381a4b0': 'cloud-goldfish', '5a108be5': 'arctic-char', '4ac5645b': 'striped-perch', '04c8e88a': 'star-fish', '1cad7ca9': 'koi',
       'bbdbaf4f': 'sakura-trout', '36e48ec1': 'mushroom-catfish', '902ec974': 'maple-carp', '43e8c808': 'flying-fish', '9618f28b': 'sea-bream', 'a4d30030': 'ice-fish',
       '7a88fc4d': 'lantern-fish', '30b7f08d': 'rainbow-angel', '1be4624a': 'star-ray', 'a482941b': 'gem-puffer'}
for src, name in MAP.items():
    im = Image.open(U + src + '-image.png').convert('RGB'); a = np.asarray(im).astype(int)
    art = (a.min(2) < 225) | ((a.max(2) - a.min(2)) > 28); art = nd.binary_opening(art, iterations=2)
    lab, n = nd.label(nd.binary_dilation(art, iterations=6)); sz = nd.sum(art, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > sz.max() * 0.002]) & art   # 鱼 + 旁边的小星星
    keep = nd.binary_fill_holes(nd.binary_closing(keep, iterations=4))
    B = max(8, round(max(im.size) * 0.018)); edge = nd.binary_dilation(keep, iterations=B)
    rgb = np.where(keep[..., None], a, 255)   # 白边部分统一纯白
    alpha = Image.fromarray((edge * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
    out = Image.fromarray(rgb.astype('uint8')).convert('RGBA'); out.putalpha(alpha)
    ys, xs = np.nonzero(edge); out = out.crop((xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3))
    s = 480 / max(out.size); out = out.resize((round(out.width * s), round(out.height * s)), Image.LANCZOS)
    out.save(O + name + '.webp', quality=88); print(name, out.size)
