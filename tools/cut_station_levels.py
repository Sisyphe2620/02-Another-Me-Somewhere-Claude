# 车站 1 级（-a 简陋）/ 2 级（-b 翻新扩建）切图（V2.59.62）：白底 → 透明（从四边灌水，碰到贴纸外圈灰边就停），
# 裁到外框、缩到宽 900（和原来的 station-NN.webp 一样宽）。站名牌自动找：奶油色的最大一块横牌 = main；另有小挂牌 = next。
# 结果打印成 STATION_SIGNS 的 JSON 片段（键 'NNa' / 'NNb'），贴进 train-data.js。
import json, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
U = '/mnt/user-data/uploads/'
JOBS = [('01a','39570a29'),('02a','803f1429'),('03a','46a74b1d'),('04a','a9e98567'),('05a','95a9f39d'),('06a','c310b082'),('12a','494bc6a8'),
        ('03b','29ccd309'),('01b','e5952122'),('02b','0dcf4c57'),('04b','3b9a3e13'),('05b','7d7c99bb'),('06b','159899d6'),('12b','08403e83'),
        ('07a','6a099b33'),('08a','ca03189f'),('09a','616870fc'),('10a','bb9fd0d4'),('11a','845ed43a'),('07b','47ab0bc7'),('10b','92d02af5'),('09b','869184bb'),('11b','3246917b'),('08b','84f854b7')]
NEXT_OK = {'02a','07a','07b','08a','11a','11b'}   # 这些站有小挂牌，自动找；02b 的挂牌手量
MANUAL_NEXT = {'02b': (1648, 492, 78, 68)}
def cut(key, src):
    a = np.asarray(Image.open(U + src + '-image.png').convert('RGB')).astype(int)
    near = (a.min(2) >= 236) & (a.max(2) - a.min(2) < 14)
    lab, n = nd.label(near); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge)); fg = ~bg
    x0, y0, x1, y1 = Image.fromarray((fg * 255).astype('uint8')).getbbox(); W, H = x1 - x0, y1 - y0
    al = Image.fromarray((fg * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7))
    im = Image.fromarray(a.astype('uint8')).convert('RGBA'); im.putalpha(al); im = im.crop((x0, y0, x1, y1))
    im = im.resize((900, round(im.height * 900 / im.width)), Image.LANCZOS); im.save('assets/stations/station-%s-%s.webp' % (key[:2], key[2]), quality=90)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    cream = fg & (r > 222) & (g > 195) & (b > 145) & (r - b > 15) & (r - b < 95) & (r - g < 45)
    cream = nd.binary_fill_holes(nd.binary_closing(cream, iterations=3)); cream = nd.binary_opening(cream, iterations=3); lab, n = nd.label(cream); objs = nd.find_objects(lab)
    cands = []
    for k, sl in enumerate(objs):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start; area = (lab[sl] == k + 1).sum()
        fill = area / (w * h)
        if fill > .45 and area > .002 * W * H: cands.append((area, w, h, sl))
    cands.sort(key=lambda c: -c[0])
    pct = lambda sl: [round((sl[1].start - x0) / W * 100, 2), round((sl[0].start - y0) / H * 100, 2), round((sl[1].stop - sl[1].start) / W * 100, 2), round((sl[0].stop - sl[0].start) / H * 100, 2)]
    main = next((c for c in cands if c[1] > .15 * W and c[1] / c[2] > 1.6), None) or next(c for c in cands if c[1] / c[2] > 1.4)
    res = {'main': pct(main[3])}
    if key in MANUAL_NEXT:
        bx, by, bw, bh = MANUAL_NEXT[key]; res['next'] = [round((bx - x0) / W * 100, 2), round((by - y0) / H * 100, 2), round(bw / W * 100, 2), round(bh / H * 100, 2)]
    for c in cands if key in NEXT_OK else []:
        if c is main: continue
        if .04 * W < c[1] < .13 * W and 1.1 < c[1] / c[2] < 2.8 and c[0] > .0015 * W * H: res['next'] = pct(c[3]); break
    return res
out = {}
for k, s in JOBS: out[k] = cut(k, s); print(k, out[k])
json.dump(out, open('/tmp/signs.json', 'w'))
