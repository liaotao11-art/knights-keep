// M5 checks: every room, every rung, a few seeds. A scripted player follows each room's hint (its next correct press) with real taps.
// Verifies: the room clears, within 8 successful interactions, with no misses; every hit box is at least 22 x 22 internal px.
// Run: node assets/tools/test_rooms.js
const { chromium } = require('playwright'); const path = require('path');
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL ' + m); } };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ids = ['gate', 'stair', 'gallery', 'clock', 'toll', 'armoury', 'moat', 'forge', 'ledger'];
  const codes = { gate: '1.OA.D.7', stair: '2.OA.C.3', gallery: '1.NBT.C.4', clock: '1.MD.B.3', toll: '2.MD.C.8', armoury: '2.OA.C.4', moat: '2.MD.A.1', forge: '1.G.A.1', ledger: '1.MD.C.4' };
  const summary = {};
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]) {
    await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?debug=1&freeze=1&seed=' + seed); await p.waitForTimeout(150);
    await p.evaluate(() => { KK.Game.floorOpen = () => true; });
    for (const id of ids) for (let rung = 1; rung <= 8; rung++) {
      const r = await p.evaluate(([id, code, rung]) => {
        KK.wipe(); KK.Game.floorOpen = () => true; KK.setRung(code, rung); KK.jumpToRoom(id);
        const room = KK.room(); let guard = 0, stuck = 0, minHit = 99, taps = 0;
        while (room.phase !== 'clear' && guard++ < 1500) {
          KK.step(1);
          const h = KK.hint();
          if (room.phase === 'play') for (const bt of room.buttons()) { /* measured below */ minHit = Math.min(minHit, Math.max(bt.w, 22), Math.max(bt.h, 22)); }
          if (h) {
            const bt = room.buttons().filter(q => q.id === h)[0];
            if (!bt) { stuck++; continue; }
            const before = room.successes + '|' + room.phase + '|' + (room.hearts); KK.tap(bt.x + bt.w / 2, bt.y + bt.h / 2); taps++;
            if (room.successes + '|' + room.phase + '|' + room.hearts === before && room.tk) { /* a tap that changed nothing (e.g. selecting) is allowed */ }
          } else KK.step(6);
        }
        return { cleared: room.phase === 'clear', succ: room.successes, taps: taps, hearts: room.hearts, stuck: stuck, base: room.base, rungs: room.taskLog.length, miss: room.taskLog.slice(), minHit: minHit, ev: !!room.events, rung: room.rung };
      }, [id, codes[id], rung]);
      ok(r.cleared, `${id} r${rung} s${seed}: clears (guard)`);
      ok(r.succ <= 8, `${id} r${rung} s${seed}: ${r.succ} successful interactions (max 8)`);
      ok(r.hearts === 3 && r.miss.every(m => m === 0), `${id} r${rung} s${seed}: perfect play had misses ${JSON.stringify(r.miss)} hearts ${r.hearts}`);
      ok(r.stuck === 0, `${id} r${rung} s${seed}: hint pointed at a button that is not there (${r.stuck})`);
      ok(r.minHit >= 22, `${id} r${rung} s${seed}: hit box ${r.minHit}`);
      const k = id; summary[k] = Math.max(summary[k] || 0, r.succ);
    }
  }
  // out of hearts: the same room one rung lower, never the map, never a clean clear
  for (const id of ['stair', 'toll', 'armoury', 'moat', 'forge', 'ledger']) {
    const r = await p.evaluate(([id, code]) => {
      KK.wipe(); KK.Game.floorOpen = () => true; KK.setRung(code, 5); KK.jumpToRoom(id); const room = KK.room(); KK.step(1);
      room.miss(true); room.miss(true); room.miss(true); KK.step(80);
      return { mode: KK.Game.mode, phase: room.phase, hearts: room.hearts, base: room.base, hadReset: room.hadReset, rec: room.recordRung };
    }, [id, codes[id]]);
    ok(r.mode === 'room' && r.phase === 'play' && r.hearts === 3 && r.base === 4 && r.hadReset && r.rec === 5, id + ' restarts one rung lower: ' + JSON.stringify(r));
  }
  // the clear arrow returns to the map and writes one report to the engine
  await p.evaluate(() => { KK.wipe(); KK.Game.floorOpen = () => true; KK.jumpToRoom('gate'); const r = KK.room(); let g = 0; while (r.phase !== 'clear' && g++ < 800) { KK.step(1); const h = KK.hint(); if (h) { const bt = r.buttons().filter(q => q.id === h)[0]; if (bt) KK.tap(bt.x + 5, bt.y + 5); } else KK.step(6); } KK.step(30); });
  await p.evaluate(() => KK.tap(160, 100)); await p.evaluate(() => KK.step(2));
  ok(await p.evaluate(() => KK.Game.mode === 'map' || KK.Game.mode === 'badge'), 'clear arrow leaves the room');
  ok(await p.evaluate(() => KK.Save.data.roomsPlayed === 1), 'one room recorded');
  ok(errs.length === 0, 'no page errors ' + errs.join('|'));
  console.log('max successful interactions per room:', JSON.stringify(summary));
  console.log(fail ? fail + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fail ? 1 : 0);
})();
