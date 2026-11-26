// node tests/fresh.js — 0.11d: every page load is a new person; only what was left for the next person survives
const { chromium } = require('playwright'); const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '../index.html');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/fonts\.g/, (r) => r.abort());
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
  await p.keyboard.press('Escape'); await p.waitForTimeout(800);
  // person 1 does things
  await p.evaluate(() => {
    Journey.begin(); const s = Journey.state(); s.name = 'person one'; s.kept['1993'] = ['T-1996-guest']; Journey.answer('1996', 'my first chat room'); Journey.save();
    const pet = TSKit.state('toys.pet', {}); pet.data.name = 'biscuit'; pet.data.fed = 9; pet.save();
    localStorage.setItem('thirdspace.shelf.v1', JSON.stringify([{ id: 'L-1', sid: 'someone-else', era: '1996', kind: 'memory', line: 'i was here first' }]));
    localStorage.setItem('thirdspace.left.v1', JSON.stringify({ note: 'hi from the last person', read: false }));
    localStorage.setItem('thirdspace.whimsy.v1', JSON.stringify({ left: 'psst', count: 50, found: { cat: 1 } }));
  });
  ok(await p.evaluate(() => Journey.state().name === 'person one'), 'person one has a session');
  // a refresh is a new person
  await p.reload(); await p.waitForTimeout(300);
  ok(await p.evaluate(() => !!document.getElementById('boot')), 'the boot-up plays again');
  await p.keyboard.press('Escape'); await p.waitForTimeout(800);
  ok(await p.evaluate(() => { const s = Journey.state(); return !s.name && !Object.keys(s.kept || {}).length && !(s.mine || []).length; }), 'the journey starts empty');
  ok(await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('thirdspace.kit.toys.pet') || '{}'); return !d.name; }), 'the pet has no name yet');
  ok(await p.evaluate(() => { const w = JSON.parse(localStorage.getItem('thirdspace.whimsy.v1')); return w.left === 'psst' && !w.found; }), 'the note hidden in 1996 survives; the little things found do not');
  ok(await p.evaluate(() => (JSON.parse(localStorage.getItem('thirdspace.shelf.v1')) || []).length === 1), 'what someone left on the shelf survives');
  await p.evaluate(() => setEra('1993')); await p.waitForTimeout(3200);
  ok(await p.evaluate(() => !!document.querySelector('.jy-sheet')), 'the welcome card shows again');
  await p.evaluate(() => { Journey.free(); setEra('2030'); }); await p.waitForTimeout(1800); if (await p.$('#threshold .th-skip')) { await p.click('#threshold .th-skip'); await p.waitForTimeout(1200); } await p.evaluate(() => Future.stage('pq')); await p.waitForTimeout(600);
  ok(/someone who sat here before you left a note/.test(await p.textContent('#fu-give')), 'the human web offers the previous person’s note');
  await p.evaluate(() => document.querySelector('[data-a=readprev]').click()); ok(/hi from the last person/.test(await p.textContent('#fu-give')), 'it can be read');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('thirdspace.left.v1')).read === true), 'and is marked read for the next person');
  // #keep keeps everything
  await p.evaluate(() => { Journey.state().name = 'keeper'; Journey.save(); });
  await p.goto(URL + '#keep'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(800);
  ok(await p.evaluate(() => Journey.state().name === 'keeper'), '#keep keeps the session for troubleshooting');
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
})();
