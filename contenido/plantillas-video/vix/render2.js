const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const dir=__dirname, fps=30, only=process.argv[2];
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
  await p.addInitScript(`window.WORDS=${fs.readFileSync(dir+'/words.json')};window.RMS=${fs.readFileSync(dir+'/rms.json')};`);
  await p.goto('file://'+dir+'/v2.html'); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(800);
  const dur=35.5; const times=only?only.split(',').map(Number):[...Array(Math.round(dur*fps)).keys()].map(i=>i/fps);
  fs.mkdirSync(dir+'/frames2',{recursive:true}); let i=0;
  for(const t of times){ await p.evaluate(async t=>{await window.render(t)},t);
    await p.screenshot({path: only?`${dir}/c2_${t}.png`:`${dir}/frames2/f${String(i).padStart(4,'0')}.jpg`, type: only?'png':'jpeg', quality: only?undefined:90}); i++; }
  await b.close();
})();
