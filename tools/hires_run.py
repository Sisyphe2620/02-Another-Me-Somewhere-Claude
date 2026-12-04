# V2.56.0 高清重切：python3 tools/hires_run.py tools/slice_xxx.py <原参数...>；把切图脚本里"BOX 缩小再 NEAREST 放大 2 倍"换成直接缩到 4 倍大小。重切后要重跑 recolor_seasons.py，并按尺寸变化更新 js/farm-hires.js 的 FARM_HIRES 表
# 高清重切：把各切图脚本里"BOX 缩小 → NEAREST 放大 2 倍"的两步换成"直接缩到 4 倍大小"
import sys, runpy
from PIL import Image
orig=Image.Image.resize
busy=[False]
def resize(self,size,resample=None,*a,**k):
    if busy[0]: return orig(self,size,resample,*a,**k)
    busy[0]=True
    try:
        if resample==Image.BOX: return orig(self,(size[0]*4,size[1]*4),Image.BOX)
        if resample==Image.NEAREST and self.size==(size[0]*2,size[1]*2): return self.copy()
        return orig(self,size,resample,*a,**k)
    finally: busy[0]=False
Image.Image.resize=resize
script=sys.argv[1]; sys.argv=sys.argv[1:]
runpy.run_path(script,run_name='__main__')
