// Title screen: shown at start for the player, one tap goes to the map, no errors. Run: node assets/tools/test_title.js
const { chromium } = require('playwright'); const path = require('path');
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?debug=1&title=1'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => KK.Game.mode === 'title'), 'title screen is the first screen');
  await p.evaluate(() => KK.step(120)); ok(errs.length === 0, 'title animates without errors');
  await p.mouse.click(30, 30); await p.waitForTimeout(100);
  ok(await p.evaluate(() => KK.Game.mode === 'map'), 'one tap anywhere goes to the map');
  await p.goto('file://' + path.resolve(__dirname, '../../index.html') + '?debug=1'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => KK.Game.mode === 'map'), 'debug skips the title unless ?title=1');
  ok(errs.length === 0, 'no page errors ' + errs.join()); await b.close(); console.log(fail ? fail + ' FAILED' : 'ALL PASS'); process.exit(fail ? 1 : 0);
})();
