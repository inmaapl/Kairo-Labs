const { chromium } = require('playwright');
(async () => {
  const dir = __dirname, fps = 30, only = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto('file://' + dir + '/video.html');
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  const dur = await p.evaluate(() => window.DUR);
  const times = only ? only.split(',').map(Number) : [...Array(Math.round(dur*fps)).keys()].map(i=>i/fps);
  let i=0;
  for (const t of times) {
    await p.evaluate((t) => window.render(t), t);
    await p.screenshot({ path: only ? `${dir}/check_${t}.png` : `${dir}/frames/f${String(i).padStart(4,'0')}.jpg`, type: only?'png':'jpeg', quality: only?undefined:92 });
    i++;
  }
  await b.close();
})();
