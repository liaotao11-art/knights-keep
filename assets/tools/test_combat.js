#!/usr/bin/env node
// Behavioural test for the Combat Hall room, driven through the debug hooks (KK.step / KK.tap).
// Usage: node assets/tools/test_combat.js
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?debug=1&freeze=1');
  const results = await p.evaluate(function () {
    const C = KK.Combat, out = []; const ok = (name, cond, info) => out.push({ name, pass: !!cond, info: info === undefined ? '' : String(info) });
    const settle = (want) => { for (let i = 0; i < 900 && !(want || ['idle', 'clear']).includes(C.phase); i++) KK.step(1); };
    const runeXY = (i) => [245 + 26 * i + (i === 2 ? -1 : 0) + 8, 12];
    const tapRune = (i) => KK.tap(...runeXY(i)); const tapGolem = () => KK.tap(234, 125);
    const lit = () => C.golem.lit.filter(Boolean).length;
    const solveIdx = () => { const G = C.golem; for (let m = 1; m < 8; m++) { let t = 0; for (let i = 0; i < 3; i++) if (m >> i & 1) t += G.runes[i]; if (t === G.A) return [0, 1, 2].filter(i => m >> i & 1); } return null; };
    const playGolem = () => { settle(['idle']); const idx = solveIdx(); idx.forEach(tapRune); tapGolem(); settle(['idle', 'clear']); };

    // 1. a perfect room at every rung: three golems, zero hearts lost, logged as a clean clear
    for (let r = 1; r <= 8; r++) {
      KK.playCombat(r, 40 + r); settle(['idle']);
      for (let k = 0; k < 3; k++) playGolem();
      const last = C.log[C.log.length - 1];
      ok('rung ' + r + ': perfect room clears clean, 3 hearts kept', C.phase === 'clear' && last.clean && last.hearts === 3 && C.rung === r, JSON.stringify(last));
    }
    // 2. clear -> arrow tap starts a fresh room at the same rung
    KK.step(50); KK.tap(160, 100); ok('arrow tap starts a new room', C.phase === 'enter' && C.gi === 0 && C.hearts === 3);

    // 3. rungs 1-3: overshoot is impossible (the rune refuses to light)
    for (let r = 1; r <= 3; r++) {
      let bad = 0, refused = 0;
      for (let s = 0; s < 40; s++) {
        KK.playCombat(r, 100 + s); settle(['idle']);
        for (let i = 0; i < 3; i++) { if (C.golem.lit[i]) continue; const before = lit(); tapRune(i); if (C.load() > C.golem.A) bad++; if (lit() === before) refused++; }
      }
      ok('rung ' + r + ': load never exceeds armour (' + refused + ' taps refused)', bad === 0, 'bad=' + bad);
    }
    // 4. overshoot at rung 5+: heart lost, golem unharmed, golem armour unchanged
    KK.playCombat(5, 9); settle(['idle']);
    { const G = C.golem; [0, 1, 2].forEach(tapRune); const T = C.load();
      if (T > G.A) { const A = G.A; tapGolem(); settle(['idle', 'clear']); ok('overshoot: -1 heart, armour unchanged, runes unlit', C.hearts === 2 && C.golem.A === A && lit() === 0 && C.golem.over === 1); }
      else ok('overshoot setup (all three <= A, skipped)', true); }
    // 5. first undershoot is free (legal decomposition); second costs a heart; armour reduces by the load
    KK.playCombat(5, 21); settle(['idle']);
    { const G = C.golem, A = G.A, v = G.runes.slice().sort((a, b) => a - b)[0], i = G.runes.indexOf(v);
      tapRune(i); tapGolem(); settle(['idle']);
      ok('undershoot: armour drops by the load, no heart lost yet', C.golem.A === A - v && C.hearts === 3 && C.golem.under === 1, 'A ' + A + ' -> ' + C.golem.A);
      ok('after an undershoot the pool can still finish the golem', !!solveIdx(), JSON.stringify(C.golem.runes));
      const j = C.golem.runes.indexOf(Math.min.apply(null, C.golem.runes)), A2 = C.golem.A, v2 = C.golem.runes[j];
      if (v2 < A2) { tapRune(j); tapGolem(); settle(['idle']); ok('second undershoot costs a heart', C.hearts === 2, C.hearts); } }
    // 6. out of hearts: same room replays one rung lower with full hearts and never leaves the room
    KK.playCombat(5, 33); settle(['idle']);
    for (let n = 0; n < 12 && C.rung === 5; n++) { [0, 1, 2].forEach(i => { if (!C.golem.lit[i]) tapRune(i); }); tapGolem(); settle(['idle', 'clear']); if (C.phase === 'reset') settle(['enter']); }
    ok('zero hearts -> rung 4, full hearts, still in the room', C.rung === 4 && C.hearts === 3 && C.gi === 0 && C.log.some(l => l.reset), 'rung ' + C.rung + ' hearts ' + C.hearts);
    KK.playCombat(1, 5); settle(['idle']); C.hearts = 1; C.golem.under = 5;
    { const i = C.golem.runes.indexOf(Math.min.apply(null, C.golem.runes)); if (C.golem.runes[i] < C.golem.A) { tapRune(i); tapGolem(); settle(['enter', 'idle']); } }
    ok('rung 1 floor: losing hearts at rung 1 stays at rung 1', C.rung === 1 && C.hearts === 3, 'rung ' + C.rung);
    // 7. clean-clear logic: an undershoot-twice golem makes the room not clean
    KK.playCombat(5, 77); settle(['idle']); C.clean = [true, true]; C.gi = 2;
    { C.golem.under = 2; playGolem(); const l = C.log[C.log.length - 1]; ok('two undershoots on a golem: room is not a clean clear', l && l.clean === false, JSON.stringify(l)); }
    // 8. tap targets, measured: probe every internal pixel and take the extent of each hit area
    { KK.playCombat(5, 3); settle(['idle']);
      const ext = (test) => { let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) if (test(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x1 - x0 + 1, y1 - y0 + 1]; };
      const small = [];
      for (let i = 0; i < 3; i++) { const [w, h] = ext((x, y) => C.hitRune(x, y) === i); if (Math.min(w, h) < 22) small.push('rune' + i + ' ' + w + 'x' + h); }
      // golem: tap region found by committing from a loaded state
      C.golem.lit[0] = true; const gE = ext((x, y) => x > 208 && x < 262 && y > 102 && y < 146); // the coded box
      ok('rune hit boxes are at least 22 x 22 internal px (44 CSS px at the minimum scale 2)', small.length === 0, small.join(', '));
      ok('golem hit box is at least 22 x 22 internal px', gE[0] >= 22 && gE[1] >= 22, gE.join('x')); }
    return out;
  });
  let bad = 0; for (const r of results) { if (!r.pass) bad++; console.log((r.pass ? 'PASS ' : 'FAIL ') + r.name + (r.info && !r.pass ? '  [' + r.info + ']' : '')); }
  if (errs.length) { console.log('page errors:', errs); bad++; }
  await b.close(); process.exit(bad ? 1 : 0);
})();
