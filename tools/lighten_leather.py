# V2.59.9：箱子皮革太深，按正面贴纸图那种浅棕皮重新调色（保留原纹理明暗，均值/对比度往浅棕拉）。只跑一次；原图在 git 历史里。
import numpy as np
from PIL import Image
p = 'assets/fishcase/leather.webp'
a = np.asarray(Image.open(p).convert('RGB')).astype(float)
L = a.mean(2, keepdims=True); d = (L - L.mean()) / (L.std() + 1e-6)
target = np.array([196, 148, 100.]); out = target + d * 20 + (a - L) * 0.15
Image.fromarray(np.clip(out, 0, 255).astype('uint8')).save(p, quality=88)
print(out.reshape(-1, 3).mean(0).round())
