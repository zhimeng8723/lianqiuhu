const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

// Optional, like tools/check-rain-blackout.cjs. No server or GPU needed.
let chromium;
try { ({chromium} = require('playwright')); }
catch (error) { if (error.code !== 'MODULE_NOT_FOUND') throw error; }

test('touch controls leave space for captions and rotated safe areas', {
  skip: !chromium && 'requires Playwright'
}, async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
  t.after(()=>browser.close());
  const page = await browser.newPage({hasTouch:true,isMobile:true});
  await page.route('**/*',route=>{
    const file = new URL(route.request().url()).pathname.slice(1);
    if (!file) return route.fulfill({contentType:'text/html',body:`
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <link rel="stylesheet" href="ui.css"><link rel="stylesheet" href="style.css">
      <dialog id="rain-modal" data-orientation="landscape"><div class="rb-game"></div></dialog>`});
    if (!/^[\w-]+\.(js|css)$/.test(file)) return route.abort();
    return route.fulfill({path:path.resolve(__dirname,file==='ui.css'?'../../assets/ui.css':file)});
  });
  await page.goto('http://localhost/');
  await page.evaluate(async()=>{
    document.querySelector('#rain-modal').showModal();
    const {createUI,defaults} = await import('./interface.js');
    const {createGame,step} = await import('./rules.js');
    const {lines} = await import('./dialogue.js');
    const game = createGame();
    step(game,{skip:true});
    game.dialogue = lines.lift;
    game.interactable = true;
    const ui = createUI(document.querySelector('.rb-game'),defaults,'高');
    window.showScreen = mode=>{
      ui.show(mode,game);
      if (mode==='play') ui.update(game);
    };
  });
  for (const [width,height,left=0,right=0,bottom=0] of [
    [568,320], [667,375], [812,375,44,44,21], [390,844,47,34], [1024,768]
  ]) {
    await page.setViewportSize({width,height});
    const issues = await page.evaluate(({left,right,bottom})=>{
      document.documentElement.dataset.forceLandscape = String(innerWidth<innerHeight);
      const root = document.querySelector('.rb-game');
      for (const [edge,value] of Object.entries({left,right,bottom})) root.style.setProperty('--safe-'+edge,value+'px');
      const issues = [];
      function check(mode,selector) {
        window.showScreen(mode);
        const seen = [];
        for (const el of root.querySelectorAll(selector)) {
          if (!el.offsetWidth) continue;
          const label = el.dataset.key || el.dataset.action || el.dataset.difficulty || el.className || el.textContent;
          const rect = el.getBoundingClientRect();
          const rotated = innerWidth<innerHeight;
          if (rect.left<(rotated?bottom:left) || rect.top<(rotated?left:0) ||
              rect.right>innerWidth-(rotated?0:right) || rect.bottom>innerHeight-(rotated?right:bottom))
            issues.push([mode,label,'clipped']);
          if (el.matches('button,[data-key]') && Math.min(rect.width,rect.height)<44) issues.push([mode,label,'small']);
          const round = el.matches('.rb-touch > [data-key]');
          for (const [name,r,circle] of seen) {
            if (round && circle) {
              const dx = rect.x+rect.width/2 - (r.x+r.width/2);
              const dy = rect.y+rect.height/2 - (r.y+r.height/2);
              if (Math.hypot(dx,dy)>=(rect.width+r.width)/2) continue;
            }
            if (rect.left<r.right && rect.right>r.left && rect.top<r.bottom && rect.bottom>r.top)
              issues.push([mode,label,'overlaps',name]);
          }
          seen.push([label,rect,round]);
        }
      }
      check('menu','.rb-cover button');
      check('options','.rb-pane button,.rb-options label,.rb-guide');
      check('paused','.rb-pane button');
      check('intro','.rb-skip,.rb-pause,.rb-film h2');
      check('play','.rb-pause,.rb-touch [data-key],.rb-sub,.rb-objective,.rb-vitals,.rb-energy');
      if (root.querySelectorAll('.rb-touch [data-key]').length!==11 || !root.querySelector('.rb-sub').offsetWidth)
        issues.push('missing controls or captions');
      return issues;
    },{left,right,bottom});
    assert.deepEqual(issues,[],width+'x'+height+' '+JSON.stringify(issues));
  }
});
