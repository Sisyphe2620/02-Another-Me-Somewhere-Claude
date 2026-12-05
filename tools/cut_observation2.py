# 双层观景车厢（T-14，V2.59.56）：用户图自带透明底和白边，裁到外框、缩 0.7 倍（每层约 170 像素高，放得下原来的家具）。
# 挂钩、木底架、车底位置按原 observation.webp 的量法算，写进 train-data.js 的 CAR_UPGRADES。
from PIL import Image
im=Image.open('/mnt/user-data/uploads/1fbc73fc-image.png').convert('RGBA');x0,y0,x1,y1=im.getchannel("A").point(lambda v:255 if v>8 else 0).getbbox();K=.7
im=im.crop((x0,y0,x1,y1));im=im.resize((round(im.width*K),round(im.height*K)),Image.LANCZOS);im.save('assets/train/observation-2.webp',quality=90)
print(im.size,(x0,y0,x1,y1))
