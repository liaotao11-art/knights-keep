// M3/M4 checks: engine, save, map, badge scene. Run: node assets/tools/test_engine.js
const { chromium } = require('playwright'); const path = require('path');
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const url = 'file://' + path.resolve(__dirname, '../../index.html') + '?debug=1&freeze=1&seed=7';
  await p.goto(url);
  const C = '1.OA.C.6', DAY = 86400000, T0 = Date.UTC(2027, 0, 1);
  const rec = (clean, day, base) => p.evaluate(([c, d, r]) => KK.skills.recordRoom('combat', r || KK.skills.rungOf('1.OA.C.6'), c, d), [clean, day, base]);
  const sk = () => p.evaluate(c => JSON.parse(JSON.stringify(KK.Save.data.skills[c])), C);
  let s = await sk(); ok(s.rung === 2 && s.repr === 'concrete', 'fresh combat skill starts at rung 2, concrete');
  // promotion at rungs 1-2: 3 of last 4 clean
  await rec(true, T0); await rec(true, T0); s = await sk(); ok(s.rung === 2, 'rung 2: 2 clean is not enough');
  await rec(true, T0);
  s = await sk(); ok(s.rung === 3, 'promoted to rung 3 after 3 clean'); ok(s.recent.length === 0, 'recent window resets on rung change');
  // demotion: 3 consecutive non-clean, one step only
  for (let i = 0; i < 3; i++) await rec(false, T0);
  s = await sk(); ok(s.rung === 2, 'demoted one step after 3 non-clean');
  for (let i = 0; i < 6; i++) await rec(false, T0); s = await sk(); ok(s.rung === 2, 'combat floor is rung 2');
  // rung never drops more than one step per room
  await p.evaluate(c => KK.setRung(c, 6), C); let worst = 0;
  for (let i = 0; i < 30; i++) { const before = (await sk()).rung; await rec(i % 3 !== 0, T0); const after = (await sk()).rung; worst = Math.max(worst, before - after); }
  ok(worst <= 1, 'no room drops a rung by more than one step');
  // rung 3 needs 6 of 7
  await p.evaluate(c => KK.setRung(c, 3), C);
  for (let i = 0; i < 4; i++) await rec(true, T0); s = await sk(); ok(s.rung === 3, 'rung 3: 4 clean is not enough');
  await rec(true, T0); await rec(true, T0); await rec(true, T0); s = await sk(); ok(s.rung === 4, 'rung 3: promoted at 6 of 7');
  // repr fading
  await p.evaluate(c => KK.setRung(c, 4), C); s = await sk(); ok(s.repr === 'mixed', 'rung 4 -> mixed');
  await p.evaluate(c => KK.setRung(c, 6), C); s = await sk(); ok(s.repr === 'symbolic', 'rung 6 -> symbolic');
  // first badge in a room: 3 clean clears at the target, any day
  await p.evaluate(c => { KK.wipe(); KK.setRung(c, 3); }, C);
  const badges = () => p.evaluate(() => KK.Save.data.badges.slice());
  await rec(true, T0); await rec(true, T0); ok(!(await badges()).length, 'no first badge after 2 clears');
  await rec(true, T0); ok((await badges()).indexOf('breaker-of-stone') >= 0, 'first badge after 3 clean clears on one day');
  // later badge (sword-of-twenty, rung 6) stays strict: 5 clean on 3 distinct days
  await p.evaluate(c => { KK.setRung(c, 6); }, C);
  for (let i = 0; i < 6; i++) await rec(true, T0); ok((await badges()).indexOf('sword-of-twenty') < 0, 'no later badge from one day of clears');
  await rec(true, T0 + DAY); ok((await badges()).indexOf('sword-of-twenty') < 0, 'no later badge on two days');
  await rec(true, T0 + 2 * DAY); ok((await badges()).indexOf('sword-of-twenty') >= 0, 'later badge on the third distinct day');
  // save round trip, corrupt, unknown, missing
  const rt = await p.evaluate(() => { KK.Save.persist(); const raw = localStorage.getItem('knights-keep-v1'); return raw && JSON.parse(raw).v; });
  ok(rt === 1, 'saved under knights-keep-v1');
  const keys = await p.evaluate(() => Object.keys(localStorage)); ok(keys.length === 1 && keys[0] === 'knights-keep-v1', 'only one storage key');
  await p.evaluate(() => localStorage.setItem('knights-keep-v1', '{not json')); await p.evaluate(() => { KK.Save.persist = () => {}; }); await p.reload(); await p.waitForTimeout(150);
  ok(await p.evaluate(() => KK.Save.data.badges.length === 0 && KK.Save.data.skills['1.OA.C.6'].rung === 2), 'corrupt save -> fresh start');
  await p.evaluate(() => localStorage.setItem('knights-keep-v1', JSON.stringify({ v: 99, badges: ['x'] }))); await p.evaluate(() => { KK.Save.persist = () => {}; }); await p.reload(); await p.waitForTimeout(150);
  ok(await p.evaluate(() => KK.Save.data.badges.length === 0), 'unknown version -> fresh start');
  await p.evaluate(() => localStorage.setItem('knights-keep-v1', JSON.stringify({ v: 1, badges: ['breaker-of-stone', 'bogus'], skills: { '1.OA.C.6': { rung: 5, repr: 'mixed' }, 'zzz': { rung: 3 } } }))); await p.evaluate(() => { KK.Save.persist = () => {}; }); await p.reload(); await p.waitForTimeout(150);
  const L = await p.evaluate(() => ({ r: KK.Save.data.skills['1.OA.C.6'].rung, z: !!KK.Save.data.skills.zzz, n: Object.keys(KK.Save.data.skills).length, cur: KK.CURRICULUM.length }));
  ok(L.r === 5 && !L.z, 'valid data kept, unknown code dropped'); ok(L.n === L.cur, 'missing codes created');
  // storage throwing / cleared mid-session
  await p.evaluate(() => { Storage.prototype.setItem = function () { throw new Error('quota'); }; Storage.prototype.getItem = function () { throw new Error('denied'); }; });
  await p.evaluate(() => { KK.skills.recordRoom('combat', 1, true, Date.now()); KK.Save.persist(); KK.draw(); });
  ok(errs.length === 0, 'storage throwing does not crash'); 
  // map: floors unlock by badge count
  await p.evaluate(() => { KK.Save.persist = () => {}; }); await p.reload(); await p.waitForTimeout(150);
  const need = await p.evaluate(() => KK.Game.floorOpen ? [0, 1, 2, 3].map(f => KK.Game.floorOpen(f)) : null);
  ok(!need || (need[0] && !need[1] && !need[2] && !need[3]), 'only the ground floor is open at 0 badges');
  // full room through the engine -> map
  await p.evaluate(() => { KK.wipe(); KK.jumpToRoom('combat'); KK.step(1); });
  ok(await p.evaluate(() => KK.Game.mode === 'room'), 'jumpToRoom enters the room');
  await p.evaluate(() => KK.grantBadge('breaker-of-stone')); await p.evaluate(() => KK.step(5));
  ok(await p.evaluate(() => KK.Game.mode === 'badge'), 'grantBadge shows the award scene');
  await p.evaluate(() => KK.tap(160, 90)); await p.evaluate(() => KK.step(3));
  ok(await p.evaluate(() => KK.Game.mode === 'map'), 'tap skips the scene back to the map');
  ok(await p.evaluate(() => KK.Save.data.badges.includes('breaker-of-stone')), 'badge persisted in save');
  ok(errs.length === 0, 'no page errors: ' + errs.join('|'));
  console.log(fail ? fail + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fail ? 1 : 0);
})();
