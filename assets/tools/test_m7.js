// M7 checks: audio, narration, demonstrations, reduced motion, parent view, mute, seal, forgiving taps. Run: node assets/tools/test_m7.js
const { chromium } = require('playwright'); const path = require('path');
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const STUBS = () => {
  window.__osc = 0; window.__ctx = 0; window.__spoken = [];
  const node = () => new Proxy(function () {}, { get: (t, k) => k === 'then' ? undefined : (k in t ? t[k] : node()), apply: () => node(), set: () => true });
  window.AudioContext = function () { window.__ctx++; return { currentTime: 0, sampleRate: 8000, state: 'suspended', destination: {}, resume() { this.state = 'running'; return Promise.resolve(); },
    createGain: node, createBiquadFilter: node, createBufferSource: node, createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }), createOscillator: () => { window.__osc++; return node(); } }; };
  Object.defineProperty(window, 'speechSynthesis', { value: { speak(u) { window.__spoken.push(u.text); }, cancel() {} }, configurable: true }); window.SpeechSynthesisUtterance = function (t) { this.text = t; };
};
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.addInitScript(STUBS);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const url = 'file://' + path.resolve(__dirname, '../../index.html') + '?debug=1&seed=4';
  await p.goto(url); await p.waitForTimeout(200);
  const E = (f, a) => p.evaluate(f, a);
  // ---- audio ----
  ok(await E(() => window.__ctx === 0), 'no AudioContext before a gesture');
  await p.mouse.click(640, 400); await p.waitForTimeout(100);
  ok(await E(() => window.__ctx === 1), 'AudioContext created on the first touch');
  let n0 = await E(() => window.__osc); await E(() => KK.Sfx.play('success')); ok((await E(() => window.__osc)) - n0 === 4, 'success is four notes');
  n0 = await E(() => window.__osc); await E(() => KK.Sfx.play('fanfare')); ok((await E(() => window.__osc)) - n0 === 8, 'fanfare is eight notes');
  n0 = await E(() => window.__osc); await E(() => { KK.Save.data.settings.mute = true; KK.Sfx.play('success'); }); ok((await E(() => window.__osc)) === n0, 'muted: silent');
  await E(() => { KK.Save.data.settings.mute = false; });
  // ---- mute toggle on the map persists ----
  await E(() => { KK.wipe(); }); await p.mouse.click(1192, 48); await E(() => KK.Game.mode);
  ok(await E(() => KK.Save.data.settings.mute === true && JSON.parse(localStorage.getItem('knights-keep-v1')).settings.mute === true), 'map mute toggle persists in the save');
  await p.mouse.click(1192, 48); ok(await E(() => KK.Save.data.settings.mute === false), 'and toggles back');
  // ---- narration: first three visits, then off; Pip speaks on tap ----
  await E(() => { KK.wipe(); KK.Game.floorOpen = () => true; window.__spoken.length = 0; });
  for (let i = 1; i <= 5; i++) { await E(() => { KK.jumpToRoom('gate'); KK.Game.toMap(); }); }
  ok((await E(() => window.__spoken.length)) === 3, 'narration reads on the first three visits only (' + (await E(() => window.__spoken.length)) + ')');
  await E(() => { KK.Save.data.settings.narrate = false; window.__spoken.length = 0; KK.jumpToRoom('stair'); }); ok((await E(() => window.__spoken.length)) === 0, 'narration off: silent');
  await E(() => { KK.Save.data.settings.narrate = true; KK.jumpToRoom('gate'); KK.step(2); window.__spoken.length = 0; }); await p.mouse.click(185 * 4, 14 * 4);
  ok(await E(() => window.__spoken.length === 1 && KK.Help.until > KK.state.frame), 'tapping Pip reads the goal and points at the next move');
  // ---- demonstrations ----
  const rooms = ['combat', 'gate', 'gallery', 'stair', 'clock', 'toll', 'armoury', 'moat', 'forge', 'ledger'];
  await E(() => { KK.wipe(); KK.Game.floorOpen = () => true; });
  for (const id of rooms) {
    const r = await E(([id]) => {
      KK.enterWithDemo(id); const started = KK.Demo.on; let g = 0; while (KK.Demo.on && g++ < 4000) KK.step(1);
      const s = KK.Save.data; return { started: started, ended: !KK.Demo.on, seen: s.rooms[id].demoSeen, played: s.roomsPlayed, phase: KK.room().phase, cleanSkill: Object.values(s.skills).every(k => k.lastSeen === 0 && k.recent.length === 0), taps: g };
    }, [id]);
    ok(r.started && r.ended && r.seen === 1 && r.played === 0 && r.cleanSkill && r.phase !== 'clear', `${id}: demo plays by itself, ends, records nothing (${r.taps} ticks)`);
  }
  await E(() => { KK.enterWithDemo('gate'); KK.step(5); }); await p.mouse.click(640, 300);
  ok(await E(() => !KK.Demo.on && KK.Save.data.rooms.gate.demoSeen === 2), 'any tap skips the demo');
  await E(() => { KK.enterWithDemo('gate'); KK.step(5); KK.Demo.finish(); }); await E(() => KK.enterWithDemo('gate'));
  ok(await E(() => !KK.Demo.on && KK.Save.data.rooms.gate.demoSeen === 3), 'no demo after the third time');
  // the stair demo lets one stone crumble so the rule is visible
  await E(() => { KK.wipe(); KK.Game.floorOpen = () => true; KK.enterWithDemo('stair'); let g = 0; while (KK.Demo.on && g++ < 3000) KK.step(1); });
  // ---- reduced motion ----
  const rm = await E(() => { KK.setReduced(true); KK.jumpToRoom('gate'); const r = KK.room(); r.burst(100, 100); const n = r.fx.length; KK.setReduced(false); r.fx = []; r.burst(100, 100); return [n, r.fx.length]; });
  ok(rm[0] === 2 && rm[1] === 10, 'reduced motion cuts particles by three quarters or more ' + rm);
  // ---- forgiving taps ----
  await E(() => { KK.wipe(); KK.Game.floorOpen = () => true; KK.jumpToRoom('gate'); KK.step(2); });
  const mt = await E(() => { const r = KK.room(), b = r.buttons()[0], w = Math.max(b.w, 22), cx = b.x + b.w / 2, cy = b.y + b.h / 2; const before = r.successes;
    KK.tap(cx + w / 2 + 3, cy); const near = r.successes - before; const b2 = r.buttons().filter(q => q.id !== 'pan')[0]; const before2 = r.successes; KK.tap(b2.x + Math.max(b2.w, 22) + 30, 60); return [near, r.successes - before2]; });
  ok(mt[0] === 1 && mt[1] === 0, 'a tap 3 px outside a target counts, a stray tap far away does not ' + mt);
  // ---- parent view ----
  await E(() => { KK.wipe(); KK.Game.mode = 'map'; KK.state.scene = 'game'; });
  await p.mouse.move(48, 40); await p.mouse.down(); await p.waitForTimeout(600); await p.mouse.up();
  ok(await E(() => !KK.Parent.open), 'a short press on the shield does not open the parent view');
  await p.mouse.move(48, 40); await p.mouse.down(); await p.waitForTimeout(2400);
  ok(await E(() => KK.Parent.open), 'a two-second hold on the shield opens it'); await p.mouse.up();
  const pv = await E(() => { const t = document.getElementById('parent').innerText; const bs = Array.from(document.querySelectorAll('#parent button')).map(b => b.getBoundingClientRect()); return { t: t, minH: Math.min.apply(null, bs.map(r => r.height)), minW: Math.min.apply(null, bs.map(r => r.width)), paused: KK.state.paused }; });
  ok(!/%|score|rung|\bstars?\b|minutes/i.test(pv.t), 'no score, percentage, rung or time total shown'); ok(/just starting/.test(pv.t) && /1\.OA\.C\.6/.test(pv.t), 'standards listed in words');
  ok(pv.minH >= 44 && pv.minW >= 44, 'parent buttons are at least 44 px (' + pv.minH + ' x ' + pv.minW + ')'); ok(pv.paused, 'the game is paused behind it');
  const clicks = async t => { await p.getByRole('button', { name: t }).first().click(); };
  await clicks('Speed seal'); ok(await E(() => KK.Save.data.settings.speedSeal === true), 'speed seal toggles on'); await clicks('Speed seal');
  await E(() => { KK.Save.data.badges.push('strider'); }); await clicks('Reset all progress'); ok(await E(() => KK.Save.data.badges.length === 1), 'reset needs a second tap');
  await clicks('Tap again to erase everything'); ok(await E(() => KK.Save.data.badges.length === 0), 'reset after confirm');
  await clicks('Copy save to clipboard'); await p.waitForTimeout(300); ok(await E(() => /Copied|Could not/.test(document.getElementById('parent-msg').textContent)), 'export responds');
  await clicks('Close'); ok(await E(() => !KK.Parent.open && !KK.state.paused), 'closing resumes the game');
  // ---- seal ----
  await E(() => { KK.wipe(); KK.Game.floorOpen = () => true; KK.Save.data.settings.speedSeal = true; KK.jumpToRoom('gate'); const r = KK.room(); let g = 0; while (r.phase !== 'clear' && g++ < 900) { KK.step(1); const h = KK.hint(); if (h) { const bt = r.buttons().filter(q => q.id === h)[0]; if (bt) KK.tap(bt.x + 5, bt.y + 5); } else KK.step(4); } KK.step(30); });
  const px = await E(() => { const c = document.querySelector('canvas').getContext('2d').getImageData(160, 72, 1, 1).data; return Array.from(c); });
  ok(px[0] > 200 && px[1] > 150 && px[2] < 120, 'gold seal drawn after a quick clear (cosmetic) ' + px);
  ok(errs.length === 0, 'no page errors ' + errs.join('|'));
  console.log(fail ? fail + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fail ? 1 : 0);
})();
