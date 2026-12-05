# 撸猫撸狗动画帧切图（V2.59.51）：白底贴纸图（3x2 六帧）→ 透明 webp。
# 去掉白边（只留角色本体，和原来的 assets/pets 一致），丢掉动作线、感叹号这些小碎块。
# 六帧用同一个相对格子的外框裁，脚底对齐、身体位置不动；按第 1 帧和原有姿势图同高来定缩放。
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
def frames(src, out, ref_h):
    a = np.asarray(Image.open(src).convert('RGB')).astype(int)
    H, W = a.shape[:2]; cw, ch = W // 3, H // 2
    mx, mn = a.max(2), a.min(2)
    fg = ~((mn > 190) & (mx - mn < 22))            # 白底、白边、浅灰外框都算背景
    fg = nd.binary_opening(fg, iterations=1)
    lab, n = nd.label(fg); sz = nd.sum(fg, lab, range(1, n + 1)); cen = nd.center_of_mass(fg, lab, range(1, n + 1))
    cells = []
    for r in range(2):
        for c in range(3):
            ids = [k + 1 for k in range(n) if sz[k] > 6000 and int(cen[k][1] // cw) == c and int(cen[k][0] // ch) == r]
            m = nd.binary_fill_holes(np.isin(lab, ids))[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw]
            cells.append((a[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw], m))
    boxes = [(xs.min(), ys.min(), xs.max(), ys.max()) for _, m in cells for ys, xs in [np.nonzero(m)]]
    x0 = min(b[0] for b in boxes) - 4; y0 = min(b[1] for b in boxes) - 4; x1 = max(b[2] for b in boxes) + 5; y1 = max(b[3] for b in boxes) + 5
    k = ref_h / (boxes[0][3] - boxes[0][1] + 1)
    for i, (rgb, m) in enumerate(cells):
        al = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
        im = Image.fromarray(np.dstack([rgb, np.asarray(al)]).astype('uint8'), 'RGBA').crop((x0, y0, x1, y1))
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        im.save(out + str(i + 1) + '.webp', quality=90); print(out + str(i + 1), im.size)
U = '/mnt/user-data/uploads/'
frames(U + 'c8f6baff-image.png', 'assets/pets/cat-pet', 174)    # PET-C1 小猫被摸头，第 1 帧和 cat-happy 同高
frames(U + '0664223c-image.png', 'assets/pets/dog-belly', 143)  # PET-D2 小狗翻肚皮，第 1 帧和 dog-lie 同高
