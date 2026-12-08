const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const dir=__dirname, fps=30, only=process.argv[2];
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
  await p.addInitScript(`window.WORDS=${fs.readFileSync(dir+'/words.json')};window.NF=${fs.readdirSync(dir+'/fr').length};`);
  await p.goto('file://'+dir+'/ad.html'); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(1000);
  const dur=24.6; const times=only?only.split(',').map(Number):[...Array(Math.round(dur*fps)).keys()].map(i=>i/fps);
  fs.mkdirSync(dir+'/out',{recursive:true}); let i=0;
  for(const t of times){ await p.evaluate(async t=>{await window.render(t)},t);
    await p.screenshot({path: only?`${dir}/k_${t}.png`:`${dir}/out/f${String(i).padStart(4,'0')}.jpg`, type: only?'png':'jpeg', quality: only?undefined:90}); i++; }
  await b.close();
})();
