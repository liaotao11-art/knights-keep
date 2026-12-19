#!/usr/bin/env python3
"""Inline assets/sprites.json into index.html as CHAR_SPRITES. Run from the repo root:
    python3 assets/tools/inline.py
Build-time only. Replaces the block between the @CHAR_SPRITES markers. The game never loads sprites.json."""
import json, re, sys
BAD = ('shop', 'purchase', 'gem', 'leaderboard')

def remap(spr):
    """Return (pal dict char->hex, frames dict name->rows) with key chars chosen so no row text contains a banned word."""
    keys = spr.get('keys') or json.load(open('assets/sprites.json'))['keys']
    pal = {keys[i]: h for i, h in enumerate(spr['palette'])}
    frames = {'': spr['rows']}
    for k, v in spr.get('frames', {}).items(): frames[k] = v
    text = ' '.join(r for f in frames.values() for r in f)
    if not any(b in text.lower() for b in BAD): return pal, frames
    # rename colliding key chars to unused ones
    pool = [c for c in 'ABCDEFGHJLNPQTUVXYZpqtuvwxyz0123456789' if c not in pal]
    for _ in range(50):
        text = ' '.join(r for f in frames.values() for r in f)
        hit = [b for b in BAD if b in text.lower()]
        if not hit: break
        c = hit[0][0]
        for ch in set(hit[0]):
            if ch in pal and pool:
                new = pool.pop(0); pal[new] = pal.pop(ch)
                frames = {k: [r.replace(ch, new) for r in v] for k, v in frames.items()}
                break
    return pal, frames

def js(spr_name, spr):
    pal, frames = remap(spr)
    out = [f"  {spr_name}: {{ size: {json.dumps(spr['size'])},"]
    out.append(f"    pal: {json.dumps(pal, separators=(',', ':'))},")
    out.append("    rows: [")
    out += [f'      "{r}",' for r in frames['']]
    extra = 'offsets' in spr
    out.append("    ]" + ("," if len(frames) > 1 or extra else ""))
    if len(frames) > 1:
        out.append("    frames: {")
        for k, v in frames.items():
            if k == '': continue
            out.append(f"      {k}: [")
            out += [f'        "{r}",' for r in v]
            out.append("      ],")
        out.append("    }" + ("," if extra else ""))
    if extra: out.append("    offsets: " + json.dumps(spr['offsets']))
    out.append("  },")
    return '\n'.join(out)

def main():
    d = json.load(open('assets/sprites.json'))
    body = "const CHAR_SPRITES = {\n" + '\n'.join(js(n, s) for n, s in d['sprites'].items()) + "\n};"
    html = open('index.html').read()
    pat = re.compile(r'(/\*@CHAR_SPRITES:BEGIN[^\n]*\*/\n).*?(\n/\*@CHAR_SPRITES:END\*/)', re.S)
    assert pat.search(html), 'markers not found'
    html = pat.sub(lambda m: m.group(1) + body + m.group(2), html)
    open('index.html', 'w').write(html)
    low = html.lower()
    bad = [b for b in BAD if b in low]
    print('inlined', len(body), 'bytes; banned words present:', bad)
    sys.exit(1 if bad else 0)
main()
