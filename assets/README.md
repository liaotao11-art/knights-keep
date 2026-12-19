# Knight's Keep character art

src/*.jpg        approved character art (build inputs only; never loaded at runtime)
tools/convert.py source art -> sprites.json (first cut). Run from this folder: python3 tools/convert.py
sprites.json     per-sprite palette + ASCII rows ('.' = transparent). Inline this into the SPRITES object in index.html.
sprites/*.png    previews: *_native.png (source grid) and *_half.png (in-game size)
locked.txt       optional: names of hand-finished sprites the converter must not overwrite
See the design spec, section "Approved character art", for sizes, hand-finish rules and runtime number plates.
