// Optional real WebGL regression. Supply Playwright via NODE_PATH and Chrome via CHROME_PATH.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');

const root=path.resolve(__dirname,'..');
const screenshots=path.join(root,'artifacts','chime');
const base='http://localhost:4193/park/';
const url=base+'activities/thirteenth-chime/';

async function run(){
  fs.mkdirSync(screenshots,{recursive:true});
  const browser=await chromium.launch({
    ...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),
    args:['--enable-unsafe-swiftshader']
  });
  const errors=[];
  try{
    const page=await browser.newPage({viewport:{width:1100,height:680}});
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
    // Serve the actual static tree from a subdirectory. For the campaign run
    // only, substitute the player's controls with the fixture, not its state.
    let auto=false;
    await page.route('**/*',async route=>{
      const href=route.request().url();
      assert.ok(href.startsWith(base),href);
      const file=path.resolve(root,href.slice(base.length).split('?')[0]+(href.split('?')[0].endsWith('/')?'index.html':''));
      assert.ok(file.startsWith(root+path.sep));
      if(auto && href===url+'rules.js'){
        const body=fs.readFileSync(file,'utf8').replace('export function step(g,input={}) {',
          "import {nextInput} from './walkthrough.js';export function step(g) {const input=nextInput(g);");
        assert.ok(body.includes('nextInput(g)'));
        return route.fulfill({contentType:'text/javascript',body});
      }
      await route.fulfill({path:file});
    });
    const click=name=>page.locator('[data-do="'+name+'"]').first().click();
    const capture=async name=>page.screenshot({path:path.join(screenshots,name+'.png')});
    await page.goto(url);
    await page.waitForSelector('[data-do=start]');
    await capture('midnight');
    await click('start');
    await page.waitForSelector('[data-mode=play]');
    for(const [key,action] of [['a','record'],['d','interact']]){
      await page.keyboard.down(key);
      await page.keyboard.down('w');
      // A diagonal crossing lasts less than half a second. Poll on animation
      // frames so a slower browser's locator backoff cannot skip the plate.
      await page.waitForFunction(action=>document.querySelector('[data-do='+action+'].ready')!==null,action);
      await page.keyboard.up('w');
      await page.keyboard.up(key);
      await page.keyboard.press(action==='record'?'Space':'e');
      if(action==='record'){
        await page.waitForSelector('.tc-reverse');
        await capture('rewind');
        await page.locator('.tc-echo').filter({hasText:/1 \/ 1/}).waitFor();
      }
    }
    await page.waitForSelector('[data-do=next]');
    await click('next');
    await page.keyboard.press('Escape');
    await page.waitForSelector('[data-page=pause]');
    await click('back');
    // Advance the presentation clock 200 ms per frame. Physics still runs
    // every tick, including the 54 steps between each pair of takes.
    await page.addInitScript(()=>{
      localStorage.clear();
      const request=window.requestAnimationFrame.bind(window);
      let at=0;
      window.requestAnimationFrame=f=>request(()=>f(at+=200));
    });
    auto=true;
    await page.reload();
    await click('start');
    for(let i=0;i<12;i++){
      await page.waitForSelector('[data-mode=play]');
      await capture('puzzle-'+(i+1));
      const action=i===11?'final':'next';
      await page.waitForSelector('[data-do='+action+']');
      await click(action);
      console.log('Completed puzzle',i+1);
    }
    await page.waitForSelector('[data-mode=ending]');
    await page.waitForSelector('[data-page=ending]');
    await page.locator('.tc-sheet [data-do=chapters]').click();
    assert.equal(await page.locator('.tc-grid button:enabled').count(),12);
    await capture('records');
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}

run().catch(error=>{console.error(error);process.exitCode=1;});
