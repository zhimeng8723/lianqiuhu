const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
let chromium;
try{({chromium}=require('playwright'));}
catch(error){if(error.code!=='MODULE_NOT_FOUND')throw error;}

test('station menus isolate input, browse maps and return control to the host dialog',{
  skip:!chromium && 'requires Playwright'
},async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']});
  t.after(()=>browser.close());
  const page=await browser.newPage({reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/*',route=>{
    const name=new URL(route.request().url()).pathname.slice(1);
    if(!name)return route.fulfill({contentType:'text/html',body:`
      <link rel="stylesheet" href="assets/ui.css">
      <link rel="stylesheet" href="assets/virtual-visor.css">
      <link rel="stylesheet" href="activities/orbital-lift/lift.css">
      <dialog id="lift-modal" data-orientation="landscape"><section class="lift"><header></header><div class="lift-view"></div></section></dialog>`});
    if(!/^(assets|activities\/orbital-lift|activities\/floor-battle\/vendor)\/[\w.-]+\.(js|css)$/.test(name))return route.abort();
    return route.fulfill({path:path.resolve(__dirname,'../..',name)});
  });
  await page.goto('http://localhost/');
  await page.evaluate(async()=>{
    const {mountWatch}=await import('./activities/orbital-lift/watch-panel.js');
    const {mountStationMenus}=await import('./activities/orbital-lift/station-menus.js');
    const surface=document.querySelector('dialog'),stage=surface.querySelector('.lift');
    surface.showModal();
    const run=new AbortController(),{signal}=run;
    const listen=(node,type,fn)=>node.addEventListener(type,fn,{signal});
    const state=window.state={cancels:0,enabled:false,resumes:0};
    surface.addEventListener('cancel',e=>{e.preventDefault();state.cancels++;});
    const host={surface,sound:{getEnabled:()=>state.enabled,setEnabled:v=>{state.enabled=v;}},
      audioContext:{async resume(){state.resumes++;}}};
    const keys=window.keys=new Set();
    const watch=mountWatch(stage,listen,keys,signal,()=>{},()=>menus.openSettings());
    const menus=mountStationMenus({stage,host,listen,signal,watch,reset:watch.reset,leave:()=>run.abort()});
    watch.enter(true);
    watch.update(0);
    keys.add('KeyW');
  });
  const action=name=>page.locator('[data-action="'+name+'"]');
  const settings=page.locator('.station-settings'),map=page.locator('.station-atlas');
  const cancel=()=>page.locator('dialog').dispatchEvent('cancel',{cancelable:true});
  await page.keyboard.press('Escape');
  assert.ok(await settings.isVisible());
  assert.equal(await page.evaluate(()=>window.keys.size),0);
  assert.equal(await page.locator('.lift').evaluate(el=>el.inert),true);
  await page.keyboard.press('m');
  assert.ok(!await map.isVisible());
  await action('music').click();
  assert.equal(await action('music').getAttribute('aria-checked'),'true');
  assert.equal(await page.evaluate(()=>window.state.enabled),true);
  await action('music').click();
  assert.deepEqual(await page.evaluate(()=>window.state),{cancels:0,enabled:false,resumes:1});
  await action('resume').click();
  assert.equal(await page.locator('.lift').evaluate(el=>el.inert),false);

  await page.keyboard.press('m');
  assert.ok(await map.isVisible());
  assert.match(await action('locate').innerText(),/S1 电梯到达厅/);
  const view=map.locator('.atlas-3d'),canvas=view.locator('canvas');
  const overview=map.locator('[data-chart=all]'),reset=view.locator('[data-atlas=reset]');
  const zoomed=()=>page.waitForFunction(()=>Number(document.querySelector('.atlas-3d').dataset.zoom)>1);
  // A device without a spare WebGL context can still browse the route chart.
  await canvas.evaluate(el=>{el.getContext=()=>null;});
  await overview.click();
  assert.ok(await map.locator('.atlas-chart svg').isVisible());
  await canvas.evaluate(el=>{delete el.getContext;});
  await overview.click();
  assert.ok(await canvas.isVisible());
  assert.equal(await view.locator('[data-focus]').count(),10);
  await canvas.click();
  await zoomed();
  await reset.click();
  await view.locator('[data-focus=R202]').click();
  await zoomed();
  assert.equal(await view.getAttribute('data-selection'),'R202');
  await view.locator('[data-atlas=detail]').click();
  assert.ok(!await canvas.isVisible());
  assert.equal(await map.locator('[data-chart=R202]').getAttribute('aria-pressed'),'true');
  await overview.click();
  assert.equal(Number(await view.getAttribute('data-zoom')),1);
  await canvas.press('ArrowRight');
  await canvas.press('=');
  await zoomed();
  await page.keyboard.press('m');
  assert.ok(!await map.isVisible());
  await page.keyboard.press('m');
  assert.ok(!await view.isVisible());
  for(const id of ['all','POWER','CARGO','R202','hangar','R88']){
    const button=map.locator('[data-chart="'+id+'"]');
    await button.click();
    assert.equal(await button.getAttribute('aria-pressed'),'true');
    assert.ok(await map.locator(id==='all'?'.atlas-3d canvas':'.atlas-chart svg').isVisible());
  }
  await action('locate').click();
  assert.equal(await map.locator('[data-chart=DOCK]').getAttribute('aria-pressed'),'true');
  await page.keyboard.press('m');
  assert.ok(!await map.isVisible());
  await action('map').click();
  await page.keyboard.press('Escape');
  assert.ok(!await map.isVisible() && !await settings.isVisible());

  // Some browsers send a cancel event directly to the outer dialog.
  await cancel();
  assert.ok(await settings.isVisible());
  await cancel();
  assert.ok(!await settings.isVisible());
  assert.equal(await page.evaluate(()=>window.state.cancels),0);
  await action('settings').click();
  await action('return-base').click();
  assert.equal(await page.locator('.station-overlay').count(),0);
  await cancel();
  assert.equal(await page.evaluate(()=>window.state.cancels),1);
  assert.deepEqual(errors,[]);
});
