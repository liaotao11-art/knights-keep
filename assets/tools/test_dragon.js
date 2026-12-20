// M6 checks: the dragon fight. Run: node assets/tools/test_dragon.js
const { chromium } = require('playwright'); const path = require('path');
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?debug=1&freeze=1&seed=3'); await p.waitForTimeout(150);
  const setup = () => p.evaluate(() => { KK.wipe(); ['breaker-of-stone', 'sword-of-twenty', 'keeper-of-the-gate', 'strider', 'hundred-league', 'sure-footed', 'hour-keeper', 'purse-bearer'].forEach(i => KK.Save.data.badges.push(i)); KK.Game.refreshArt(); KK.ROOMS.dragon.done = [false, false, false]; });
  const play = (until) => p.evaluate((until) => {                       // follow hints with real taps until a condition
    const r = KK.room(); let g = 0; const minHit = [99];
    while (g++ < 3000 && !(until === 'clear' ? r.phase === 'clear' : until === 'p1' ? r.done[0] : until === 'p2' ? r.done[1] : false)) {
      KK.step(1); const h = KK.hint(); if (r.phase === 'play') r.buttons().forEach(b => { minHit[0] = Math.min(minHit[0], Math.max(b.w, 22), Math.max(b.h, 22)); });
      if (h) { const bt = r.buttons().filter(q => q.id === h)[0]; if (bt) KK.tap(bt.x + bt.w / 2, bt.y + bt.h / 2); } else KK.step(4);
    }
    return { phase: r.phase, ph: r.ph, done: r.done.slice(), hearts: r.hearts, minHit: minHit[0] };
  }, until);
  // not reachable below eight badges
  await p.evaluate(() => { KK.wipe(); }); ok(!(await p.evaluate(() => KK.Game.enterRoom('dragon'))), 'the treasury is closed below 8 badges');
  // a whole fight, played perfectly
  await setup(); await p.evaluate(() => KK.jumpToRoom('dragon'));
  const r = await play('clear');
  ok(r.phase === 'clear', 'perfect play wins the fight'); ok(r.minHit >= 22, 'hit boxes >= 22 (' + r.minHit + ')');
  const sv = await p.evaluate(() => JSON.parse(JSON.stringify(KK.Save.data.dragon))); ok(sv.defeated && sv.wins === 1 && sv.bestPhase === 3 && sv.attempts === 1, 'victory saved ' + JSON.stringify(sv));
  await p.evaluate(() => KK.step(60)); await p.evaluate(() => KK.tap(160, 100)); await p.evaluate(() => KK.step(3));
  ok(await p.evaluate(() => KK.Game.mode === 'map'), 'the clear arrow returns to the open keep');
  ok(await p.evaluate(() => KK.Game.enterRoom('dragon') && KK.room().ph === 0), 'the dragon can be fought again, from Scales');
  // phase 1: undershoot regrows the hide by ten; three failures split the hide; overshoot costs a heart; >500 resets
  await setup(); await p.evaluate(() => KK.jumpToRoom('dragon'));
  const u = await p.evaluate(() => { const r = KK.room(); const H0 = r.H; const tap = id => { const b = r.buttons().filter(q => q.id === id)[0]; KK.tap(b.x + b.w / 2, b.y + b.h / 2); };
    tap('so'); tap('dragon'); KK.step(30); KK.step(40); const a = { H0: H0, H1: r.H, fails: r.fails, sc: r.scaffold, hp: r.hearts };
    for (let i = 0; i < 2; i++) { tap('so'); tap('dragon'); KK.step(70); } a.fails3 = r.fails; a.sc3 = r.scaffold; a.H3 = r.H; a.hp3 = r.hearts;
    r.load = [100, 100, 100, 100, 100, 100]; tap('dragon'); KK.step(30); a.hpOver = r.hearts; return a; });
  ok(u.H1 === u.H0 + 10 && u.hp === 3 && !u.sc, 'undershoot: hide +10, no heart, no scaffold yet ' + JSON.stringify(u));
  ok(u.fails3 === 3 && u.sc3 && u.hp3 === 3, 'third failed attempt splits the hide');
  ok(u.hpOver === 2, 'overshoot costs a heart');
  const roar = await p.evaluate(() => { const r = KK.room(); r.sub = 'pick'; r.H0 = 300; r.H = 495; r.load = [1]; const b = r.buttons().filter(q => q.id === 'dragon')[0]; KK.tap(b.x + 5, b.y + 5); KK.step(30); KK.step(40); KK.step(50); return r.H; });
  ok(roar === 300, 'hide past 500 resets to its starting value');
  // phase 2 and 3: hearts restart the current phase only
  await setup(); await p.evaluate(() => KK.jumpToRoom('dragon')); await play('p1');
  const rs = await p.evaluate(() => { const r = KK.room(); KK.step(70); r.miss(true); r.miss(true); r.miss(true); KK.step(80); return { ph: r.ph, done: r.done.slice(), hearts: r.hearts, mode: KK.Game.mode, phase: r.phase }; });
  ok(rs.ph === 1 && rs.done[0] && !rs.done[1] && rs.hearts === 3 && rs.mode === 'room' && rs.phase === 'play', 'out of hearts restarts phase 2 only: ' + JSON.stringify(rs));
  // breath: standing in the sequence costs a heart, standing outside it is a dodge
  const br = await p.evaluate(() => { const r = KK.room(); r.ks = r.seq[0] - 1; r.sub = 'pick'; const b = r.buttons().filter(q => q.id === 'dragon')[0]; KK.tap(b.x + 5, b.y + 5); KK.step(60); return { hp: r.hearts, dodges: r.dodges }; });
  ok(br.hp === 2 && br.dodges === 0, 'standing on a swept stone costs a heart ' + JSON.stringify(br));
  // hoard: a coin bigger than the lock comes back out, nothing is ever lost
  await p.evaluate(() => { KK.ROOMS.dragon.done = [true, true, false]; KK.jumpToRoom('dragon'); });
  const hd = await p.evaluate(() => { const r = KK.room(); r.vault.left = 3; r.vault.price = 3; const b = r.buttons().filter(q => q.id === 'c25')[0]; KK.tap(b.x + 5, b.y + 5); return { left: r.vault.left, coins: r.vault.coins.length, hearts: r.hearts }; });
  ok(hd.left === 3 && hd.coins === 0 && hd.hearts === 3, 'oversized coin bounces back, no cost ' + JSON.stringify(hd));
  ok(errs.length === 0, 'no page errors ' + errs.join('|'));
  console.log(fail ? fail + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fail ? 1 : 0);
})();
