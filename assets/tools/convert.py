#!/usr/bin/env python3
"""Knight's Keep sprite converter.
src/*.jpg (AI-generated pixel art, white bg) -> native-grid cells -> per-sprite palette -> 2x mode-pool -> sprites.json + PNG previews.
Usage: python3 convert.py            (run from the assets/ folder)
"""
import json, glob, os, collections
import numpy as np
from PIL import Image

GRID = {'knight':32,'pip':32,'stone_golem':32,'iron_golem':32,'granite_golem':32,
        'bess':21.3,'odo':21.3,'wick':21.3,'cinderhoard':13}
FACTOR = {'knight':2,'pip':2,'stone_golem':2,'iron_golem':2,'granite_golem':2,
          'bess':2,'odo':2,'wick':2,'cinderhoard':2}
NCOL = 24            # colours per sprite (per-sprite palettes keep the knight vivid)
RESAMPLE = {'wick':(27,33)}   # art not on a clean pixel grid: resample straight to the in-game size

def bbox(a):
    ys,xs = np.where(~(a.min(axis=2) > 235)); return xs.min(),ys.min(),xs.max()+1,ys.max()+1

def native(name):
    im = Image.open(f'src/{name}.jpg').convert('RGB'); a = np.array(im)
    x0,y0,x1,y1 = bbox(a); c = im.crop((x0,y0,x1,y1)); b = GRID[name]
    return c.resize((round(c.width/b), round(c.height/b)), Image.BOX)

def resample_sprite(name, size):
    im = Image.open(f'src/{name}.jpg').convert('RGB'); a = np.array(im)
    x0,y0,x1,y1 = bbox(a); c = im.crop((x0,y0,x1,y1))
    alpha = Image.fromarray(((np.array(c).min(axis=2) <= 215)*255).astype('uint8'))
    rgba = c.convert('RGBA'); rgba.putalpha(alpha)
    r = rgba.convert('RGBa').resize(size, Image.BOX).convert('RGBA')
    return np.array(r)

def quant(rgb_cells, n):
    strip = Image.fromarray(rgb_cells.reshape(1,-1,3).astype('uint8'))
    q = strip.quantize(colors=n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    return np.array(q.getpalette()[:n*3]).reshape(-1,3)

def main():
    os.makedirs('sprites',exist_ok=True)
    # hand-finished sprites listed in locked.txt (one name per line) are copied through untouched
    locked = set(open('locked.txt').read().split()) if os.path.exists('locked.txt') else set()
    prev = json.load(open('sprites.json'))['sprites'] if (locked and os.path.exists('sprites.json')) else {}
    CH = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
    sprites = {}
    for n in GRID:
        if n in locked and n in prev:
            sprites[n] = prev[n]; continue
        if n in RESAMPLE:
            a = resample_sprite(n, RESAMPLE[n]); op = a[:,:,3] >= 128
            pal = quant(a[:,:,:3][op], NCOL)
            h,w = op.shape; res = -np.ones((h,w),int)
            for y in range(h):
                for x in range(w):
                    if op[y,x]: res[y,x] = int(((pal-a[y,x,:3])**2).sum(axis=1).argmin())
            grid = res; nat_wh = [w,h]
        else:
            g = native(n); a = np.array(g); m = (a.min(axis=2) > 225); h,w = m.shape
            pal = quant(a[~m], NCOL)
            grid = -np.ones((h,w),int)
            for y in range(h):
                for x in range(w):
                    if not m[y,x]: grid[y,x] = int(((pal-a[y,x])**2).sum(axis=1).argmin())
            f = FACTOR[n]; H,W = -(-h//f), -(-w//f); res = -np.ones((H,W),int)
            lum = lambda i: pal[i].sum()
            for y in range(H):
                for x in range(W):
                    blk = grid[y*f:(y+1)*f, x*f:(x+1)*f].ravel(); op = [v for v in blk if v>=0]
                    if len(op) < (f*f+1)//2: continue
                    cnt = collections.Counter(op); top = max(cnt.values())
                    res[y,x] = min([v for v,c in cnt.items() if c==top], key=lum)
            nat_wh = [w,h]
        def png(gr,path):
            im = Image.new('RGBA',(gr.shape[1],gr.shape[0]),(0,0,0,0)); px = im.load()
            for y in range(gr.shape[0]):
                for x in range(gr.shape[1]):
                    if gr[y,x]>=0: px[x,y] = tuple(int(v) for v in pal[gr[y,x]])+(255,)
            im.save(path)
        png(grid,f'sprites/{n}_native.png'); png(res,f'sprites/{n}_half.png')
        sprites[n] = {'size':[res.shape[1],res.shape[0]], 'native':nat_wh,
            'palette':['#%02X%02X%02X'%tuple(int(v) for v in p) for p in pal],
            'rows':[''.join('.' if v<0 else CH[v] for v in r) for r in res]}
    json.dump({'transparent':'.','keys':CH,'sprites':sprites}, open('sprites.json','w'), indent=1)
    print({n:s['size'] for n,s in sprites.items()})

if __name__=='__main__': main()
