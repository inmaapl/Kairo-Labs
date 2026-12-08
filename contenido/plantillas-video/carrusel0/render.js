const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = path.dirname(process.argv[1]);
  const foto = process.argv[2] || '';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  await p.goto('file://' + dir + '/slides.html' + (foto ? '?foto=' + encodeURIComponent('file://' + foto) : ''));
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
  for (let i = 1; i <= 7; i++) {
    const s = p.locator('#s' + i);
    const over = await s.evaluate((n) => [...n.querySelectorAll('*')].some((c) => c.scrollWidth > c.clientWidth + 2 && getComputedStyle(c).overflow !== 'visible') || n.scrollHeight > n.clientHeight + 2);
    await s.screenshot({ path: `${dir}/out/viralix-presentacion-${i}.jpg`, type: 'jpeg', quality: 92 });
    console.log(i, over ? 'DESBORDA' : 'ok');
  }
  await b.close();
})();
