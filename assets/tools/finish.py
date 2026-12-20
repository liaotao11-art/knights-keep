#!/usr/bin/env python3
"""Hand-finish pass for Knight's Keep sprites. Run from the assets/ folder AFTER convert.py:
    python3 tools/finish.py
Writes the hand-drawn knight (3 frames) and cleaned golems into sprites.json and lists them in locked.txt,
so a later convert.py run copies them through untouched. Idempotent."""
import json, os, collections

KEYS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'

# ---------------------------------------------------------------- knight (hand drawn)
KNIGHT_PAL = {
 'K':'#1A162C','S':'#DCE6F4','s':'#98AAC6','d':'#566686','B':'#2E70E0','b':'#1A44A0',
 'R':'#E64038','r':'#A42020','G':'#FFCE40','g':'#CE9218','W':'#FFFFFF','n':'#8A5A32',
 # shield quarters get their own keys so play can start them pewter and light them per badge
 '1':'#FFCE40','2':'#3CAA58','3':'#E64038','4':'#2E70E0',
 # one charge pixel per quarter, on keys of their own so a quarter and its charge can be re-lit together
 '5':'#CE9218','6':'#1F7A3C','7':'#A42020','8':'#1A44A0'}

W, H = 23, 27
def canvas(w=W, h=H): return [['.']*w for _ in range(h)]
def put(c, y, x, s):
    for i, ch in enumerate(s):
        if ch != ' ' and 0 <= y < len(c) and 0 <= x+i < len(c[0]): c[y][x+i] = ch
def rows(c): return [''.join(r) for r in c]

def knight_body(c, bob=0):
    """Everything above the legs. bob shifts the whole upper body down by 1 (idle frame 2).
    Head and plume sit at x offset hx so the helm is centred on the torso (centre column 13)."""
    b = bob; hx = 1
    # plume: curls back (left) past the shoulder
    put(c,0+b,10+hx,"KKKK")
    put(c,1+b, 8+hx,"KRRRRRK")
    put(c,2+b, 6+hx,"KRRRRRRRrK")
    put(c,3+b, 4+hx,"KRRrrRRRrrK")
    put(c,4+b, 3+hx,"KRrrKKKKKK")
    put(c,5+b, 3+hx,"KrrK")
    put(c,6+b, 4+hx,"KrK")
    put(c,7+b, 5+hx,"KK")
    # great helm: single dark eye slit, no glint
    put(c,4+b,10+hx,"KKKKK")
    put(c,5+b, 8+hx,"KSSSsssdK")
    put(c,6+b, 7+hx,"KSSSSsssddK")
    put(c,7+b, 7+hx,"KSSSsssssdK")
    put(c,8+b, 7+hx,"KSsKKKKKKdK")
    put(c,9+b, 7+hx,"KSsKKKKKKdK")
    put(c,10+b,7+hx,"KSSssssssdK")
    put(c,11+b,7+hx,"KSsdsdsdsdK")
    put(c,12+b,8+hx,"KSssssddK")
    put(c,13+b,9+hx,"KKKKKKK")
    # torso: tabard blue, red chevron, brown belt with gold buckle
    put(c,14+b, 8,"KsSKBBBBKsK")
    put(c,15+b, 8,"KsKBRBBRBKK")
    put(c,16+b, 8,"KdKBBRRBBKK")
    put(c,17+b, 8,"KKBBBBBBBsK")
    put(c,18+b, 9,"KBBBBBBdK")
    put(c,19+b, 9,"KnnnGGnnK")
    put(c,20+b, 9,"KBBBBBBbK")
    put(c,21+b, 9,"KBBBBBbbK")
    # sword arm + short sword held point-up on the right (blade at x20..22)
    put(c,15+b,17,"KsK")
    put(c,17+b,17,"KSK")
    put(c,18+b,17,"KssK")
    for y in range(8,17): put(c,y+b,20,"KSK")
    put(c,7+b,20,"KWK")
    put(c,6+b,21,"K")
    put(c,17+b,19,"KGGGK")
    put(c,18+b,20,"KgK")
    put(c,19+b,20,"KGK")
    put(c,20+b,20,"KKK")
    # heater shield on the left arm: four quarters, one charge each
    sh = ["KKKKKKKK","K111222K","K151262K","K111222K","K333444K","K373484K","K333444K",".K3344K.","..K34K..","...KK..."]
    for i, r in enumerate(sh): put(c,14+i+b,0,r)

def legs(c, pose):
    if pose == 'idle':
        put(c,22,9,"KdddddddK")
        put(c,23,9,"KdsKKKsdK")
        put(c,24,9,"KdsK.KsdK")
        put(c,25,9,"KKKK.KKKK")   # filled below
        put(c,25,8,"KnnnK.KnnnK")
        put(c,26,8,"KKKKK.KKKKK")
    elif pose == 'walk':
        put(c,22,9,"KdddddddK")
        put(c,23,8,"KdsK..KdsK")
        put(c,24,7,"KdsK....KdsK")
        put(c,25,6,"KnnnK....KnnnK")
        put(c,26,6,"KKKKK....KKKKK")

def build_knight():
    idle = canvas(); knight_body(idle); legs(idle,'idle')
    idle2 = canvas(); knight_body(idle2, bob=1); legs(idle2,'idle')
    walk = canvas(); knight_body(walk); legs(walk,'walk')
    # strike: 30 wide; sword arm thrust out to the right
    s = canvas(30, H)
    # same body (shifted nowhere), then replace the sword with an extended one
    tmp = canvas(); knight_body(tmp); legs(tmp,'walk')
    for y in range(H):
        for x in range(W):
            if tmp[y][x] != '.': s[y][x] = tmp[y][x]
    # erase raised sword
    for y in range(5, 22):
        for x in range(19 if y < 14 else 17, 23): s[y][x] = '.'
    put(s,15,17,"KsK"); put(s,16,17,"KsK"); put(s,17,17,"KSK")
    put(s,16,17,"KKKKKKKKKKKKKK") ; put(s,17,17,"KsGGSSSSSSSSSSSK")
    put(s,18,17,"KKGgKKKKKKKKKKKKK")
    put(s,16,17,"KKKKKKKKKKKKKKKKK")
    put(s,15,19,"KGK"); put(s,19,19,"KGK"); put(s,14,19,"KKK"); put(s,20,19,"KKK")
    return {'idle':rows(idle),'idle2':rows(idle2),'walk':rows(walk),'strike':rows(s)}

# ---------------------------------------------------------------- golems (cleaned + hand-redrawn)
def hexrgb(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def lum(h): r,g,b = hexrgb(h); return 0.3*r+0.59*g+0.11*b

GOLEM_TONES = {   # outline, shade, mid, base, light  (picked from each converter palette, ordered dark to light)
 'stone_golem':  ['#2D2C31','#4D5054','#6B7275','#A8A99D','#DADACA'],
 'iron_golem':   ['#232A37','#3B4E62','#587E8E','#7C98A8','#B9D1DB'],
 'granite_golem':['#2B2A35','#79626A','#A38484','#D09894','#E6CDC6'],
}
EYE = {'stone_golem':('#FFFFFF','#2D2C31'), 'iron_golem':('#5CF0F0','#1B3A52'), 'granite_golem':('#FFFFFF','#2B2A35')}

def finish_golem(name, spr):
    tones = GOLEM_TONES[name]; pal = spr['palette']; old = spr['rows']
    glint, dark = EYE[name]
    out_pal = tones + [glint, dark]            # keys 0..4 tones, 5 glint, 6 eye
    # map every converter colour to the nearest tone by luminance
    amap = {}
    for i, p in enumerate(pal):
        amap[KEYS[i]] = min(range(5), key=lambda t: abs(lum(tones[t]) - lum(p)))
    g = [['.' if ch == '.' else KEYS[amap[ch]] for ch in r] for r in old]
    h, w = len(g), len(g[0])
    # fill the transparent hole the converter left inside the body
    for y in range(h):
        xs = [x for x in range(w) if g[y][x] != '.']
        if not xs: continue
        for x in range(min(xs), max(xs)+1):
            if g[y][x] == '.' and any(g[y][a] != '.' for a in range(0,x)) and any(g[y][a] != '.' for a in range(x+1,w)):
                g[y][x] = '3'
    # blank the belly: plain body colour where the renderer draws its 13x7 number plate (x4..16, y7..13)
    for y in range(7, 14):
        for x in range(4, 17):
            if g[y][x] != '.': g[y][x] = '3'
    # clean the head so the eyes read: flat base across the face band, then two 2x2 eyes
    for y in range(4, 7):
        for x in range(5, 15):
            if g[y][x] != '.': g[y][x] = '3'
    for ex in (6, 12):
        g[5][ex], g[5][ex+1] = '5', '6'     # glint + pupil
        g[6][ex], g[6][ex+1] = '6', '6'
    if name == 'iron_golem':                # glowing cyan eyes: no dark pupil
        for ex in (6, 12):
            g[5][ex], g[5][ex+1] = '5', '5'; g[6][ex], g[6][ex+1] = '5', '6'
    spr['palette'] = out_pal
    spr['rows'] = [''.join(r) for r in g]
    return spr

def main():
    d = json.load(open('sprites.json'))
    sp = d['sprites']
    k = build_knight()
    sp['knight'] = {'size':[W,H], 'native':sp['knight']['native'],
        'palette':[KNIGHT_PAL[c] for c in KNIGHT_PAL], 'keys':''.join(KNIGHT_PAL),
        'rows':k['idle'], 'frames':{'idle2':k['idle2'],'walk':k['walk'],'strike':k['strike']}}
    for n in ('stone_golem','iron_golem','granite_golem'):
        if 'keys' not in sp[n]: sp[n] = finish_golem(n, sp[n])
        sp[n]['keys'] = '0123456'
    json.dump(d, open('sprites.json','w'), indent=1)
    names = set(open('locked.txt').read().split()) if os.path.exists('locked.txt') else set()
    names |= {'knight', 'stone_golem', 'iron_golem', 'granite_golem'}
    open('locked.txt','w').write('\n'.join(sorted(names)) + '\n')

if __name__ == '__main__': main()
