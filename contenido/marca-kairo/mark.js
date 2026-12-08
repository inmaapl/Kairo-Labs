const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await p.goto('file://' + process.cwd() + '/kairo-marca.html'); await p.waitForTimeout(800);
  const box = await p.locator('#heroMark svg').boundingBox();
  await p.screenshot({ path: 'mark.png', clip: box });
  const w = await p.evaluate(()=>{const t=document.querySelectorAll('#heroMark text');return [t[0].getComputedTextLength(), t[1].getComputedTextLength()]});
  console.log(w); await b.close();
})();
