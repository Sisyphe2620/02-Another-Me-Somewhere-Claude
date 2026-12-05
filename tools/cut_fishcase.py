# 旅行箱钓鱼场素材切图（V2.59.0）：白底贴纸图 → 一张张透明 webp。
# 背景和贴纸白边颜色几乎一样，所以按"非白的画"找每个贴纸，再统一外扩一圈干净的白边（不叠第二层白边：原图白边被这一圈覆盖）。
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
U = '/mnt/user-data/uploads/'; O = 'assets/fishcase/'
GAP = 8
def cut(src, names, border, maxside=640, rows=None):
    im = Image.open(U + src).convert('RGB'); a = np.asarray(im).astype(int)
    art = (a.min(2) < 232) | ((a.max(2) - a.min(2)) > 22)
    art = nd.binary_opening(art, iterations=1)
    grp = nd.binary_dilation(art, iterations=GAP)
    lab, n = nd.label(grp)
    objs = nd.find_objects(lab)
    items = []
    for i, sl in enumerate(objs):
        m = lab[sl] == i + 1
        if (art[sl] & m).sum() < 800: continue
        items.append((sl, i + 1))
    # 行优先排序：按中心 y 分行
    items.sort(key=lambda t: (t[0][0].start + t[0][0].stop) / 2)
    rowsL = []
    for it in items:
        cy = (it[0][0].start + it[0][0].stop) / 2
        if rowsL and abs(cy - rowsL[-1][0]) < (it[0][0].stop - it[0][0].start) * 0.5: rowsL[-1][1].append(it)
        else: rowsL.append([cy, [it]])
    ordered = [it for _, r in rowsL for it in sorted(r, key=lambda t: t[0][1].start)]
    assert len(ordered) == len(names), (src, len(ordered), len(names))
    outs = []
    for (sl, k), name in zip(ordered, names):
        pad = border + 4
        y0, y1, x0, x1 = max(0, sl[0].start - pad), min(a.shape[0], sl[0].stop + pad), max(0, sl[1].start - pad), min(a.shape[1], sl[1].stop + pad)
        mine = (lab[y0:y1, x0:x1] == k) & art[y0:y1, x0:x1]
        mine = nd.binary_fill_holes(nd.binary_closing(mine, iterations=3))
        d = nd.distance_transform_edt(~mine)
        alpha = np.clip(border + 0.5 - d, 0, 1)
        rgb = np.asarray(im)[y0:y1, x0:x1].copy()
        rgb[~mine] = 255
        out = Image.fromarray(np.dstack([rgb, (alpha * 255).astype(np.uint8)]), 'RGBA')
        outs.append((name, out.crop(out.split()[-1].getbbox())))
    s = min(1, maxside / max(max(o.size) for _, o in outs))      # 同一张图里所有贴纸用同一个缩放，保持彼此的大小比例
    for name, out in outs:
        if s < 1: out = out.resize((round(out.width * s), round(out.height * s)), Image.LANCZOS)
        out.save(O + name + '.webp', quality=92)
        print(name, out.size)
cut('91c3ea79-image.png', [f'tree{i}' for i in range(1, 9)] + [f'pine{i}' for i in range(1, 5)], 12, 420)
cut('781e2232-image.png', [f'bush{i}' for i in range(1, 13)], 10, 320)
cut('81ee0280-image.png', ['bushA', 'bushB', 'bushF', 'flowers1', 'flowers2', 'grass', 'mushroom', 'rock1', 'rock2', 'stump', 'sign'], 12, 360)
cut('019d2c59-image.png', ['reed1', 'reed2', 'reed3', 'reed4'], 16, 420)
cut('08afe174-image.png', ['tent', 'fire', 'lantern'], 16, 640)
cut('b41e4ba7-image.png', ['fisher1', 'fisher2', 'fisher3'], 14, 640)
# 平铺贴图
Image.open(U + '98dd6e03-image.png').convert('RGB').save(O + 'ground.webp', quality=90)
Image.open(U + '7a4784be-image.png').convert('RGB').resize((362, 1086), Image.LANCZOS).save(O + 'pier.webp', quality=90)
Image.open(U + '9ca70287-image.png').convert('RGB').resize((1024, 1024), Image.LANCZOS).save(O + 'leather.webp', quality=88)
Image.open(U + '8ed7bb1a-image.png').convert('RGB').resize((1536, 576), Image.LANCZOS).save(O + 'lining.webp', quality=88)
im = Image.open(U + 'de6704bf-image.png').convert('RGB'); a = np.asarray(im).astype(int)
nw = np.where((a.min(2) < 235).any(1))[0]; nx = np.where((a.min(2) < 235).any(0))[0]
im.crop((nx[0], nw[0], nx[-1] + 1, nw[-1] + 1)).save(O + 'stickers.webp', quality=90)
print('strip', nx[0], nw[0], nx[-1], nw[-1])
