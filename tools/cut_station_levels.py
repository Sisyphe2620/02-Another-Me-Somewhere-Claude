# 车站 1 级（-a 简陋）/ 2 级（-b 翻新）切图（V2.59.59）：白底 → 透明（从四边灌水，碰到贴纸外圈灰边就停），
# 裁到外框、缩到宽 900（和原来的 station-NN.webp 一样宽）。招牌位置用原图像素量好后换算成百分比，登记到 STATION_SIGNS 'NNa'/'NNb'。
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
def cut(src, out, signs):
    a = np.asarray(Image.open(src).convert('RGB')).astype(int)
    near = (a.min(2) >= 236) & (a.max(2) - a.min(2) < 14)
    lab, n = nd.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    al = Image.fromarray(((~bg) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7))
    im = Image.fromarray(a.astype('uint8')).convert('RGBA'); im.putalpha(al)
    x0, y0, x1, y1 = Image.fromarray(((~bg) * 255).astype('uint8')).getbbox()
    im = im.crop((x0, y0, x1, y1)); k = 900 / im.width
    im = im.resize((900, round(im.height * k)), Image.LANCZOS); im.save(out, quality=90)
    W, H = x1 - x0, y1 - y0
    res = {kk: [round((bx - x0) / W * 100, 2), round((by - y0) / H * 100, 2), round(bw / W * 100, 2), round(bh / H * 100, 2)] for kk, (bx, by, bw, bh) in signs.items()}
    print(out, im.size, res); return res
U = '/mnt/user-data/uploads/'
# 招牌在原图里的矩形 [x, y, 宽, 高]（量的是奶油色牌面内部）
S1 = {'main': (520, 470, 370, 95)}
S2 = {'main': (512, 495, 370, 70), 'next': (1262, 712, 90, 48)}
cut(U + '3ede02ea-image.png', 'assets/stations/station-01-a.webp', S1)
cut(U + '90a44bcc-image.png', 'assets/stations/station-01-b.webp', S1)
cut(U + '4143e57b-image.png', 'assets/stations/station-02-a.webp', S2)
cut(U + 'de0a6d51-image.png', 'assets/stations/station-02-b.webp', S2)
