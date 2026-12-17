// Optional browser regression. Use NODE_PATH and CHROME_PATH for an existing Playwright installation.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'artifacts','rain-blackout');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.glb':'model/gltf-binary','.png':'image/png','.svg':'image/svg+xml','.wav':'audio/wav','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
    res.writeHead(404);res.end();return;
  }
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
function watch(page) {
  const errors=[];
  page.on('pageerror',err=>{console.error(err);errors.push(err.message);});
  page.on('console',msg=>{
    if(msg.type()==='error'&&!msg.text().includes('404')){console.error(msg.text());errors.push(msg.text());}
  });
  return errors;
}
// Fixed render fixtures inspect all three environments without advancing a live save.
async function gallery(browser,base) {
  const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=watch(page);
  try {
    await page.route('**/review',route=>route.fulfill({contentType:'text/html; charset=utf-8',body:
      '<link rel="stylesheet" href="./assets/ui.css"><link rel="stylesheet" href="./activities/rain-blackout/style.css"><div class="rb-game"></div>'}));
    await page.goto(base+'/review');
    await page.evaluate(async()=>{
      const dir='./activities/rain-blackout/';
      const [{createDisplay},{createUI,defaults},{loadModels},{createGame,step}]=await Promise.all(
        ['display','interface','models','rules'].map(name=>import(dir+name+'.js')));
      const models=await loadModels(new AbortController().signal);
      const {beginMission,tickMission}=await import(dir+'missions.js');
      const {spawnSquad}=await import(dir+'ai.js');
      const {beginBossPattern,tickBoss,bossHint}=await import(dir+'boss.js');
      await models.preloadBoss();
      const ui=createUI(document.querySelector('.rb-game'),defaults,'高');
      const display=createDisplay(ui.canvas,models,{level:'high',mode:'high'},defaults);
      display.warm();
      const gl=ui.canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
      window.gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
      window.bench=async()=>{
        const game=createGame();
        step(game,{skip:true});ui.show('play',game);
        const times=[];
        let last=0;
        for(let i=0;i<300;i++){
          const t=await new Promise(requestAnimationFrame);
          if(i>=60)times.push(t-last);
          last=t;
          const view={yaw:.05*Math.sin(i*.025),pitch:.04,dx:0,dy:0,fire:i%80<45,right:i%120<60?1:-1,freeze:i===134};
          step(game,view);
          for(const e of game.events){display.event(e,game);ui.event(e,game);}
          ui.update(game,display.draw(game,1/60,view));
        }
        times.sort((a,b)=>a-b);
        return {frames:times.length,fps:1000*times.length/times.reduce((s,n)=>s+n,0),
          medianMs:times[120],p95Ms:times[227],...display.metrics()};
      };
      window.renderShot=(name,time)=>{
        display.reset();
        const game=createGame();
        const stage=name==='title'?'menu':name==='train'?'intro':name==='dawn'?'outro':'play';
        if(stage==='play')step(game,{skip:true});
        game.stage=stage==='menu'?'intro':stage;
        const platform=name==='boss'||name==='circles';
        game.mapId=['lab','escape'].includes(name)?1:platform||stage==='outro'?2:0;
        game.dialogue='';
        const p=game.player;
        p.weapon=game.mapId;p.energy=[32,7,5][p.weapon];
        if(platform) {
          p.z=10;p.pitch=.05;game.phase=name==='boss'?2:3;
          game.enemies=[{kind:'boss',id:12,x:0,y:0,z:-15,yaw:0,windup:0,hp:game.phase===2?3300:1250,maxHp:5250,phase:game.phase,radius:4.5,height:9}];
          game.mission=null;
          beginBossPattern(game,game.enemies[0]);
          for(let i=0;i<(game.phase===2?140:80);i++)tickBoss(game,game.enemies[0]);
          game.objective=bossHint(game);game.target=null;
        }
        if(name==='armor'||name==='weak') {
          game.enemies=[];spawnSquad(game,'aw',18,2.1);
          p.z=24;
          for(const [i,a] of game.enemies.entries()){
            a.z=16;a.x=i?2:0;a.yaw=0;
          }
          p.pitch=.03;
          game.target=null;game.objective='击破壁垒';
          if(name==='weak'){game.freeze=1.9;game.power=0;p.weapon=2;p.energy=5;p.charge=1;}
          else {p.weapon=1;p.energy=7;}
        } else if(name==='rail'||name==='rail-jump'||name==='rail-lock') {
          game.mapId=3;game.enemies=[];p.z=2.7;p.pitch=-.07;
          beginMission(game);
          game.mission.railDistance=name==='rail'?34:name==='rail-jump'?88:163;
          tickMission(game,null);
        } else if(['escort','lab','escape'].includes(name)) {
          game.terminalIndex=name==='escort'?1:name==='lab'?0:3;
          game.enemies=[];
          if(name==='escort'){p.x=-8;p.z=8;}
          if(name==='lab'){p.z=15;p.pitch=.04;}
          if(name==='escape'){p.z=-27;p.pitch=-.1;p.yaw=Math.PI;}
          beginMission(game);
          if(name==='escape')game.mission.wallZ=p.z+7;
          tickMission(game,null);
        } else if(stage==='play'&&!platform) {
          game.enemies.forEach((a,i)=>{a.z+=9;a.x*=.69;a.yaw=Math.atan2(-a.x,p.z-a.z);});
          game.target=null;
        }
        if(name==='stasis') {game.freeze=1.8;game.power=0;}
        game.elapsed=game.worldTime=game.time=stage==='outro'?18:time;
        ui.show(stage,game);
        const t=display.draw(game,1/60,{yaw:p.yaw,pitch:p.pitch,dx:0,dy:0},stage==='menu');
        if(stage!=='menu')ui.update(game,t);
        return display.metrics();
      };
      window.release=()=>display.dispose();
    });
    console.log(await page.evaluate(()=>window.gpu));
    for(const name of ['title','train','street','escort','armor','weak','lab','escape','rail','rail-jump','rail-lock','boss','circles','dawn','stasis']) {
      const metrics=await page.evaluate(name=>{
        for(let i=0;i<3;i++)window.renderShot(name,3);
        return window.renderShot(name,3);
      },name);
      console.log(name,metrics);
      await page.screenshot({path:path.join(out,name+'.jpg'),quality:93});
    }
    if(process.argv.includes('--bench'))console.log('1920×1080',await page.evaluate(()=>window.bench()));
    await page.evaluate(()=>window.release());
    assert.deepEqual(errors,[]);
  }finally{await page.close();}
}
async function tour(browser,base,phone) {
  const context=await browser.newContext({hasTouch:phone,isMobile:phone,viewport:phone?{width:844,height:390}:{width:1280,height:720},reducedMotion:'reduce'});
  const page=await context.newPage(),errors=watch(page);
  page.setDefaultTimeout(90000);
  const tap=selector=>phone?page.tap(selector):page.click(selector);
  const device=phone?'touch':'desktop';
  const snap=name=>page.screenshot({path:path.join(out,device+'-'+name+'.jpg'),quality:92});
  try {
    await page.addInitScript(()=>localStorage.setItem('lianqiu-tour-quality','low'));
    await page.goto(base+'/?playloopSound=0&debug=1');
    await tap('#start');await tap('#glasses-toggle');
    await tap('#map-button');await page.selectOption('#map-zone','G');
    await page.selectOption('#landmark-view',{label:'G2 二层横街 · 雨幕断电'});
    await tap('#go-view');
    console.log(device,'entered G2');
    await tap('#rain-trial');
    await tap('#rain-back');
    await page.waitForSelector('#rain-modal',{state:'hidden'});
    const resources=[];
    for(let i=0;i<(phone?2:5);i++) {
      await page.waitForSelector('#rain-trial');
      if(phone&&i===1)await page.setViewportSize({width:390,height:844});
      await tap('#rain-trial');
      await page.waitForSelector('.rb-menu');
      if(i===0) {
        await snap('menu');await tap('.rb-menu [data-action=options]');
        await tap('.rb-options [name=sound]');
        assert.equal(await page.evaluate(()=>PlayloopAudio.getEnabled()),true);
        await tap('.rb-options [name=sound]');
        await tap('.rb-pane [data-action=continue]');
      }
      await tap('.rb-menu [data-action=start]');
      await page.waitForSelector('.rb-film');
      if(phone)await tap('.rb-skip');else await page.keyboard.press('Space');
      await page.waitForSelector('.rb-hud');
      if(i===0)await snap('start');
      if(phone) {
        const session=await context.newCDPSession(page);
        const coords=async(sel,id)=>{
          const {x,y,width,height}=await page.locator(sel).boundingBox();
          return {x:x+width/2,y:y+height/2,id};
        };
        const fingers=await Promise.all([coords('.rb-stick',1),coords('[data-key=fire]',2),coords('[data-key=dash]',3)]);
        await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers});
        if(i)fingers[0].x+=25;else fingers[0].y-=25;
        await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:fingers});
        await page.waitForFunction(()=>JSON.parse(document.querySelector('.rb-game canvas').dataset.metrics).shots>0);
        await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await session.detach();
        await tap('[data-key=freeze]');
      } else {
        await page.mouse.down();await page.mouse.up();
        await page.keyboard.press('c');
        await page.keyboard.press('q');
      }
      await page.waitForFunction(()=>JSON.parse(document.querySelector('.rb-game canvas').dataset.metrics).freeze>0);
      const metrics=await page.locator('.rb-game canvas').evaluate(n=>JSON.parse(n.dataset.metrics));
      assert.equal(metrics.dash,1);assert.equal(metrics.mission,'relay');
      assert.ok(metrics.shots>=1);console.log(device,i,JSON.stringify(metrics));
      resources.push(metrics);
      if(i===0) {
        await snap('freeze');
        const session=phone?await context.newCDPSession(page):null;
        const fire=async down=>{
          if (!phone) return down?page.mouse.down():page.mouse.up();
          const {x,y,width,height}=await page.locator('[data-key=fire]').boundingBox();
          await session.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',
            touchPoints:down?[{id:1,x:x+width/2,y:y+height/2}]:[]});
        };
        const read=()=>page.locator('.rb-game canvas').evaluate(n=>JSON.parse(n.dataset.metrics));
        if(phone)await tap('[data-key="1"]');else await page.keyboard.press('2');
        await page.waitForSelector('.rb-reticle[data-weapon="1"]',{state:'attached',timeout:5000});
        const before=await read();
        await fire(true);
        await page.waitForFunction(t=>JSON.parse(document.querySelector('.rb-game canvas').dataset.metrics).seconds>=t+1.2,before.seconds,{timeout:6000});
        assert.equal((await read()).shots,before.shots+1);
        await fire(false);
        if(phone)await tap('[data-key="2"]');else await page.keyboard.press('3');
        await page.waitForSelector('.rb-reticle[data-weapon="2"]',{state:'attached',timeout:5000});
        await fire(true);
        await page.waitForSelector('.rb-reticle.charged',{state:'attached',timeout:6000});
        assert.equal((await read()).shots,before.shots+1);
        await snap('charged');
        await fire(false);
        await page.waitForFunction(shots=>JSON.parse(document.querySelector('.rb-game canvas').dataset.metrics).shots===shots,before.shots+2,{timeout:5000});
        await session?.detach();
        console.log(device,'shock and charge release verified');
      }
      if(phone)await tap('.rb-pause');else await page.keyboard.press('Escape');
      await page.waitForSelector('[data-mode=paused]');
      if(i===0) {
        await tap('.rb-pane [data-action=continue]');
        await page.waitForSelector('[data-mode=play]');
        if(phone)await tap('.rb-pause');else await page.keyboard.press('p');
        await page.waitForSelector('[data-mode=paused]');
      }
      if(i===1) {
        const assistant=page.locator('#rain-modal .game-assistant');
        await assistant.locator('.game-assistant-reveal:visible,.game-assistant-anchor:not([data-motion="stowing"]) .game-assistant-launcher:visible').first().waitFor();
        if(await assistant.locator('.game-assistant-reveal').isVisible())await tap('#rain-modal .game-assistant-reveal');
        // Wait for the greeting to fold before tapping. Its moving anchor can
        // otherwise leave the original touch point between down and up.
        await tap('#rain-modal .game-assistant-anchor[data-motion="idle"] .game-assistant-launcher');
        const exit=page.locator('#rain-modal .game-guide-window').getByRole('button',{name:'返回二层横街',exact:true});
        if(phone)await exit.tap();else await exit.click();
      } else await tap('.rb-pane [data-action=exit]');
      await page.waitForSelector('#rain-modal',{state:'hidden'});
      assert.equal(await page.locator('#rain-modal canvas,#rain-modal .rb-game').count(),0);
      assert.equal(await page.evaluate(()=>!!document.pointerLockElement),false);
    }
    assert.ok(resources.every(r=>r.geometries<=resources[0].geometries+1&&r.textures<=resources[0].textures+1));
    await tap('#glasses-toggle');
    await page.waitForSelector('#rain-trial',{state:'hidden'});
    assert.deepEqual(errors,[]);
  } catch(err){await snap('error').catch(()=>{});throw err;}
  finally {await context.close();}
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader','--use-angle=d3d11']});
    const base='http://127.0.0.1:'+server.address().port;
    if(process.argv.includes('--gallery')){await gallery(browser,base);return;}
    if(!process.argv.includes('--touch'))await tour(browser,base,false);
    if(!process.argv.includes('--desktop'))await tour(browser,base,true);
  } finally {await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
