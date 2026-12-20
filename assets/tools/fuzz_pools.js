#!/usr/bin/env node
// Fuzz test for the Combat Hall rune-pool generator (spec: 100,000 generations per rung, zero failures).
// Loads index.html in headless Chromium with ?debug=1 and calls KK.genPool with a seeded RNG, chaining each
// pool to the previous one so rule 6 is exercised. The verifier below is written independently of the game code.
// Usage: node assets/tools/fuzz_pools.js [count=100000]   (needs `playwright`)
const { chromium } = require('playwright');
const path = require('path');
const N = parseInt(process.argv[2] || '100000', 10);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?debug=1&freeze=1');
  const res = await p.evaluate(function (N) {
    const out = [];
    const TABLE = [null, { a: [2, 5], v: [1, 3] }, { a: [5, 10], v: [1, 5] }, { a: [10, 10], v: [1, 9] }, { a: [11, 15], v: [1, 10] },
      { a: [11, 20], v: [2, 9] }, { a: [11, 20], v: [2, 9] }, { a: [20, 50], v: [1, 60] }, { a: [20, 98], v: [1, 99] }];
    const subsets = (R) => { const s = []; for (let m = 1; m < 8; m++) { let t = 0, n = 0; for (let i = 0; i < 3; i++) if (m >> i & 1) { t += R[i]; n++; } s.push({ t, n }); } return s; };
    for (let rung = 1; rung <= 8; rung++) {
      const rng = KK.makeRng(1000 + rung); const fail = {}; const bump = (k) => fail[k] = (fail[k] || 0) + 1;
      let prev = null, repeats = 0, sameOnly = 0, overshootPossible = 0, pairForced = 0;
      for (let n = 0; n < N; n++) {
        let c; try { c = KK.genPool(rung, rng, prev); } catch (e) { bump('threw'); continue; }
        const A = c.A, R = c.runes, T = TABLE[rung], ss = subsets(R);
        if (R.length !== 3) bump('three runes');
        if (A < T.a[0] || A > T.a[1]) bump('armour range');
        if (R.some(v => v < T.v[0] || v > T.v[1])) bump('rune range');
        if (!ss.some(s => s.t === A)) bump('no exact solution');                              // every pool solvable
        if (rung <= 3 && R.some(v => v > A)) bump('rung1-3 rune exceeds A');                   // errorless opening
        if (rung >= 5 && R.some(v => v === A)) bump('rung5+ single rune equals A');
        if (rung >= 7 && R.filter(v => v > A).length !== 1) bump('rung7+ needs exactly one rune that overshoots alone');
        if (rung >= 7 && !ss.some(s => s.n === 2 && s.t === A)) bump('rung7+ no pair solution');
        if (rung >= 7 && ss.some(s => s.n === 3 && s.t === A)) bump('rung7+ tap-all wins');   // principle 3: loading everything must not solve it
        if (rung === 3 && !(R.some((a, i) => R.some((b2, j) => i < j && a + b2 === 10)))) bump('rung3 no make-ten pair');
        if (rung === 4 && R.filter(v => v === 10).length !== 1) bump('rung4 needs exactly one 10');
        if (prev && prev.A === A && prev.runes.slice().sort().join() === R.slice().sort().join()) bump('same pool twice in a row');
        if (prev) {                                                                            // not solved only by the last solution
          const keyOf = (S, tot) => { const k = []; for (let m = 1; m < 8; m++) { let t = 0; const v = []; for (let i = 0; i < 3; i++) if (m >> i & 1) { t += S[i]; v.push(S[i]); } if (t === tot) k.push(v.sort((a, b) => a - b).join('+')); } return k; };
          const pk = keyOf(prev.runes, prev.A), nk = keyOf(R, A);
          if (nk.every(k => pk.indexOf(k) >= 0)) bump('only solution is the previous golem\'s');
        }
        if (ss.some(s => s.t > A)) overshootPossible++;
        prev = c;
      }
      out.push({ rung, n: N, failures: fail, overshootReachable: overshootPossible });
    }
    return out;
  }, N);
  let bad = 0;
  for (const r of res) { const f = Object.keys(r.failures).length; bad += f; console.log('rung', r.rung, 'generations', r.n, f ? 'FAIL ' + JSON.stringify(r.failures) : 'ok, zero failures', ' pools where a swing can overshoot:', r.overshootReachable); }
  await b.close(); process.exit(bad ? 1 : 0);
})();
