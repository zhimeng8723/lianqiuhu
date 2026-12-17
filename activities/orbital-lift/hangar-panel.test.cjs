const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
let chromium;
try{({chromium}=require('playwright'));}
catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error;}

test('selecting a hull or berth only inspects it and fit changes stay with each fighter',{
  skip:!chromium && 'requires Playwright'
},async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  const root=path.resolve(__dirname,'../..');
  await page.route('**/*',route=>{
    const name=new URL(route.request().url()).pathname.slice(1);
    if(!name)return route.fulfill({contentType:'text/html',body:`
      <link rel="stylesheet" href="assets/ui.css">
      <link rel="stylesheet" href="activities/orbital-lift/lift.css">
      <main id="lift-modal" tabindex="-1"></main>`});
    if(!/^(activities|assets|game-assistant)\/[\w./-]+\.(js|css|jpg)$/.test(name))return route.abort();
    return route.fulfill({path:path.resolve(root,name)});
  });
  await page.goto('http://localhost/');
  await page.evaluate(async()=>{
    const {start}=await import('./activities/orbital-lift/hangar.js');
    window.LakeOrientation={delta:(x,y)=>[x,y]};
    // Real ray picking without a GPU. Stop before the game frame is loaded.
    const run=new AbortController();
    const host={surface:document.querySelector('main'),sound:{getEnabled:()=>false},selectFighter(){},
      drawHangar(scene,camera){
        camera.aspect=innerWidth/innerHeight;
        camera.updateProjectionMatrix();camera.updateMatrixWorld();
        window.drawn=true;
      }};
    start({host,level:{},signal:run.signal,finish:()=>run.abort()});
  });
  await page.waitForFunction(()=>window.drawn);
  const launch=page.locator('[data-deck=launch]'),hp=page.locator('.deck-panel dd').first();
  assert.equal(await launch.isVisible(),false);
  assert.equal(await page.locator('[data-deck=fit]').count(),0);
  await page.mouse.dblclick(640,380);
  await page.locator('.deck-panel').waitFor({timeout:3000});
  assert.equal(await hp.textContent(),'90');
  await page.click('[data-slot=armor]');
  await page.click('[data-part=reinforced]');
  assert.equal(await hp.textContent(),'125');
  await page.click('[data-berth=missile]');
  assert.equal(await hp.textContent(),'110');
  await page.keyboard.press('1');
  assert.equal(await hp.textContent(),'125');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('thunder-wing.loadouts.v1')).bullet.armor),'reinforced');
  assert.equal(await launch.isVisible(),true);
  assert.equal(await page.locator('.wing-mission').count(),0);
  await page.click('[data-deck=walk]');
  await page.keyboard.press('e');
  assert.equal(await launch.isVisible(),true);
  assert.equal(await page.locator('.wing-mission').count(),0);
});
