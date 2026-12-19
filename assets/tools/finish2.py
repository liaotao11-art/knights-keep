#!/usr/bin/env python3
"""Hand-finish pass 2: Pip, Wick, Bess, Odo and Cinderhoard. Run from assets/ after finish.py:
    python3 tools/finish2.py
Each sprite is marked "finished" in sprites.json (and listed in locked.txt) so a re-run is a no-op and
convert.py never overwrites it. Extra frames/parts live under "frames"; "offsets" says where a part sits."""
import json

KEYS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'

def grid(rows): return [list(r) for r in rows]
def out(g): return [''.join(r) for r in g]
def setp(g, x, y, c):
    if 0 <= y < len(g) and 0 <= x < len(g[0]): g[y][x] = c
def put(g, x, y, rows):
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch != ' ': setp(g, x + i, y + j, ch)
def fill(g, x0, y0, x1, y1, c, opaque_only=False):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if 0 <= y < len(g) and 0 <= x < len(g[0]) and (not opaque_only or g[y][x] != '.'): g[y][x] = c
def addcol(spr, hexc):
    """Return the key char for a colour, appending it to the sprite's palette if it is new."""
    hexc = hexc.upper()
    if hexc in spr['palette']: return KEYS[spr['palette'].index(hexc)]
    spr['palette'].append(hexc); return KEYS[len(spr['palette']) - 1]

# ------------------------------------------------------------------ Pip (redrawn whole, 12 x 15)
PIP_PAL = {'K':'#2A231E','C':'#D4A334','c':'#A87826','F':'#F8C29A','P':'#E8806A','T':'#D4A334','t':'#A87826',
           'N':'#7B5020','B':'#654526','Y':'#FFEA80','O':'#FF8E28','W':'#FFFFFF','g':'#8D6A2B'}
PIP = [
 "...KKKKK....",
 "..KCCCCCK...",
 ".KCCCCCCCK..",
 "KCCcCCCCCCK.",
 "KcKKKKKKKKK.",
 ".K.KFFFFFK..",
 "...KFFFKFK..",
 "...KPFFFPK..",
 "....KFFFK...",
 "...KTTTTTKK.",
 "..KTTTTTTKYK",
 "..KTNNNNTKYK",
 "..KTTTTTTKKK",
 "...KtttttK..",
 "...KBBKBBK..",
 "...KKKKKKK..",
]
# Eyes read at 1 px: a single K pixel facing right, plus rosy cheek pixels. Lantern lit: Y core, O glow frame.
def pip_frames():
    base = grid(PIP)
    glow = grid(PIP)
    put(glow, 10, 9, ["O"]); put(glow, 11, 10, ["O"]); put(glow, 11, 11, ["O"]); put(glow, 10, 12, ["Y"])
    put(glow, 11, 9, ["O"])
    return base, glow

# ------------------------------------------------------------------ helpers for moving a region
def moved(rows, x0, y0, x1, y1, dx, dy, fillc='.'):
    g = grid(rows); chunk = []
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if g[y][x] != '.': chunk.append((x, y, g[y][x]))
            g[y][x] = fillc
    for x, y, c in chunk: setp(g, x + dx, y + dy, c)
    return g

def main():
    d = json.load(open('sprites.json')); sp = d['sprites']
    done = set(open('locked.txt').read().split()) if True else set()
    # -------- Pip
    if not sp['pip'].get('finished'):
        base, glow = pip_frames()
        sp['pip'] = {'size': [12, 16], 'native': sp['pip']['native'], 'finished': True,
                     'palette': list(PIP_PAL.values()), 'keys': ''.join(PIP_PAL),
                     'rows': out(base), 'frames': {'glow': out(glow)}}
    # -------- Wick: glasses, plus a reaction pose (the chit hand lifts)
    w = sp['wick']
    if not w.get('finished'):
        K = addcol(w, '#2D1E1E'); L = addcol(w, '#DCE8F0'); l = addcol(w, '#9CB8D0')
        g = grid(w['rows'])
        for x0 in (10, 15):   # two round lenses with a bridge, 4 x 3 each, frame K, glint L, tint l
            put(g, x0, 6, [K * 4]); put(g, x0, 7, [K + L + l + K]); put(g, x0, 8, [K * 4])
        put(g, 14, 7, [K])
        rows = out(g)
        react = out(moved(rows, 19, 9, 26, 18, 0, -3))
        w.update({'rows': rows, 'frames': {'react': react}, 'finished': True})
    # -------- Bess: forge flare (2 frames); hammer and anvil edge cleaned
    b = sp['bess']
    if not b.get('finished'):
        K = addcol(b, '#2D1D1D'); Y = addcol(b, '#FFD860'); O = addcol(b, '#FF8E28'); W = addcol(b, '#FFF4C0')
        S = addcol(b, '#5A6357'); s = addcol(b, '#7C877E')
        g = grid(b['rows'])
        # anvil face: a clean 2-tone steel top with a dark outline edge (x20..31, y29..31)
        fill(g, 21, 29, 30, 29, s, True); fill(g, 20, 30, 31, 31, S, True)
        fill(g, 20, 32, 31, 32, K, True)
        rows = out(g)
        # forge flare: hot pixels are the orange/ember ones; frame 2 brightens them and adds a glow row above the forge
        hot = {KEYS[i] for i, h in enumerate(b['palette']) if h in ('#D35C2C', '#A34C28')} | {O}
        g2 = grid(rows)
        for y in range(len(g2)):
            for x in range(len(g2[0])):
                if g2[y][x] in hot and x >= 22 and y >= 24: g2[y][x] = Y
        put(g2, 25, 23, [O + Y + O]); put(g2, 26, 22, [Y]); put(g2, 24, 24, [O])
        b.update({'rows': rows, 'frames': {'flare': out(g2)}, 'finished': True})
    # -------- Bess: a proper two-eyed face (brows, eyes, blush, nose, mouth), applied to every frame
    b = sp['bess']
    if not b.get('face'):
        Ek = addcol(b, '#2E1E1E'); Pk = addcol(b, '#E8806A')
        sk, sh, hair, hd, lip = KEYS[0], KEYS[2], KEYS[6], KEYS[9], KEYS[3]
        FACE = [hd + hair * 8 + hd,
                sh + sk + hd * 2 + sk * 2 + hd * 2 + sk + sh,
                sh + sk * 2 + Ek + sk * 2 + Ek + sk * 2 + sh,
                sh + Pk + sk + Ek + sk * 2 + Ek + sk + Pk + sh,
                sh + sk * 3 + lip * 2 + sk * 3 + sh,
                sh * 2 + sk * 6 + sh * 2]
        def face(rows):
            g = grid(rows); put(g, 8, 6, FACE); return out(g)
        b['rows'] = face(b['rows'])
        b['frames'] = {k: face(v) for k, v in b['frames'].items()}
        b['face'] = True
    # -------- Odo: orb and coin cleaned; open-palm and change-counting poses
    o = sp['odo']
    if not o.get('finished'):
        K = addcol(o, '#1D1E1F'); Bl = addcol(o, '#B7CFD7'); Wh = addcol(o, '#F0FAFF'); Dl = addcol(o, '#8FB0BE')
        G = addcol(o, '#FFCE40'); Gs = addcol(o, '#CE9218'); Gy = addcol(o, '#FFEA80')
        g = grid(o['rows'])
        fill(g, 0, 6, 8, 13, '.')                              # clear the old blobby orb
        ORB = [" KKKK ", "KBWBBK", "KWBBDK", "KBBBDK", "KBBDDK", " KKKK "]
        orb = [r.replace('B', Bl).replace('W', Wh).replace('D', Dl) for r in ORB]
        orb = [r.replace('K', K) for r in orb]
        base = grid(out(g)); put(base, 1, 6, orb)               # orb floating above the open palm
        COIN = [" KK ", "KGyK", "KGsK", " KK "]
        coin = [r.replace('G', G).replace('y', Gy).replace('s', Gs).replace('K', K) for r in COIN]
        put(base, 25, 17, coin)                                 # gold coin pinched above the other hand
        palm = grid(out(g)); put(palm, 25, 17, coin)            # palm pose: orb gone, palm stays out
        count = grid(out(g)); put(count, 3, 9, coin); put(count, 25, 17, coin)   # change-counting: coin rests on the palm
        o.update({'rows': out(base), 'frames': {'palm': out(palm), 'count': out(count)}, 'finished': True})
    # -------- Cinderhoard: blank flank plaque, claw+coin as an animated part, two smoke frames
    c = sp['cinderhoard']
    if not c.get('finished'):
        g = grid(c['rows']); H, Wd = len(g), len(g[0])
        red = KEYS[7]
        # blank the plaque area (15 x 9 at x43..57, y28..36) with deterministic flank shading
        shade = [KEYS[7], KEYS[7], KEYS[8], KEYS[7], KEYS[6]]
        for y in range(28, 37):
            for x in range(43, 58):
                if g[y][x] != '.': g[y][x] = shade[(x * 3 + y * 5) % 5]
        # smoke: remove the baked puffs near the nostril (cream pixels x4..12, y12..22)
        cream = KEYS[0]
        for y in range(12, 23):
            for x in range(4, 13):
                if g[y][x] == cream: g[y][x] = '.'
        # claw + coin: lift out region x2..14, y23..33 as a separate part; back-fill the hole from below
        X0, Y0, X1, Y1 = 2, 23, 11, 33
        part = [['.'] * (X1 - X0 + 1) for _ in range(Y1 - Y0 + 1)]
        for y in range(Y0, Y1 + 1):
            for x in range(X0, X1 + 1):
                part[y - Y0][x - X0] = g[y][x]
        for y in range(Y0, Y1 + 1):
            for x in range(X0, X1 + 1): g[y][x] = '.'     # the part is drawn back over this hole
        # smoke part sprites (pale puffs rising from the nostril), 2 frames
        sm = addcol(c, '#D8D0C0'); sd = addcol(c, '#A89E94')
        s0 = [" . ", ".sS.", " Ss.", ".S. ", " s  "]
        def smoke(rows): return [r.replace('S', sm).replace('s', sd) for r in rows]
        smoke0 = [r.ljust(4, ' ').replace(' ', '.') for r in smoke([" s  ", ".Ss.", " Ss.", "s.S.", " .s ", "    "])]
        smoke1 = [r.ljust(4, ' ').replace(' ', '.') for r in smoke(["  s ", " sS.", ".Ss.", " .Ss", "s. . ", "     "])]
        smoke0 = [r[:4].ljust(4, '.') for r in smoke0]; smoke1 = [r[:4].ljust(4, '.') for r in smoke1]
        c.update({'rows': out(g), 'finished': True,
                  'frames': {'claw': [''.join(r) for r in part], 'smoke0': smoke0, 'smoke1': smoke1},
                  'offsets': {'claw': [X0, Y0], 'smoke0': [6, 14], 'smoke1': [6, 14]}})
    json.dump(d, open('sprites.json', 'w'), indent=1)
    names = set(open('locked.txt').read().split()) | {'pip', 'wick', 'bess', 'odo', 'cinderhoard'}
    open('locked.txt', 'w').write('\n'.join(sorted(names)) + '\n')

if __name__ == '__main__': main()
