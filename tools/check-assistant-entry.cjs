const assert=require("node:assert/strict");
const path=require("node:path");
const checkGuideControls=require("./check-guide-controls.cjs");

module.exports=async function checkAssistantEntry(browser,base,phone){
  const device=phone?"touch":"desktop";
  const viewport=phone?{width:844,height:390}:{width:1080,height:720};
  const context=await browser.newContext({viewport,hasTouch:phone,isMobile:phone});
  await context.addInitScript(()=>{
    Object.defineProperty(navigator,"gpu",{value:undefined});
    localStorage.setItem("lianqiu-tour-quality","low");
  });
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(60000);
  page.on("pageerror",error=>{errors.push(error.message);console.error(error.message);});
  page.on("console",message=>{if(message.type()==="error")console.error(message.text());});
  const press=target=>phone?target.tap():target.click();
  async function capture(name){
    if(process.env.ARCADE_CAPTURE_DIR)await page.screenshot({path:path.join(process.env.ARCADE_CAPTURE_DIR,device+"-"+name+".jpg")});
  }
  async function go(zone,label){
    await press(page.locator("#map-button"));
    await page.locator("#map-zone").selectOption(zone);
    await page.locator("#landmark-view").selectOption({label});
    await press(page.locator("#go-view"));
  }
  async function enter(scope,title,fold=false,instructions){
    const greeting=scope.locator('.game-assistant[data-presentation="greeting"] .game-assistant-intro').filter({hasText:title});
    await greeting.waitFor({timeout:120000});
    assert.doesNotMatch(await greeting.textContent(),/长按|问攻略/);
    assert.doesNotMatch(await scope.locator(".game-assistant-launcher").getAttribute("title"),/长按说话/);
    assert.equal(await scope.locator(".game-assistant").count(),1);
    if(fold){
      await capture("capsule-"+title);
      await press(scope.locator(".game-assistant-reveal"));
      await press(scope.locator(".game-assistant-launcher"));
    }else{
      // Slow software renderers can finish the intro before the next input frame.
      await press(scope.locator([
        '[data-presentation="greeting"] .game-assistant-intro',
        '[data-presentation="orb"] .game-assistant-launcher',
        '[data-presentation="stowed"] .game-assistant-reveal'
      ].join(",")));
      if(await scope.locator('.game-assistant[data-presentation="revealing"],.game-assistant[data-presentation="orb"]:not([inert])').count())
        await press(scope.locator(".game-assistant-launcher"));
    }
    const panel=scope.locator(".game-guide-window");
    await checkGuideControls(panel,instructions);
    await panel.locator("img").evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
    await panel.evaluate(node=>Promise.all(node.getAnimations().map(animation=>animation.finished)));
    await capture("panel-"+title);
    console.log(device,title,"passed");
    return panel;
  }
  async function leave(panel,label){
    await press(panel.getByRole("tab",{name:"快捷助手"}));
    await press(panel.getByRole("button",{name:label,exact:true}));
  }
  try{
    await page.goto(base+"/?playloopSound=0");
    await page.waitForSelector("#start:enabled, .loading-error",{timeout:90000});
    assert.ok(await page.locator("#start").isEnabled(),await page.locator(".loading-card").textContent());
    await press(page.locator("#start"));
    await press(page.locator("#glasses-toggle"));
    await page.locator("#arrival-visor").waitFor({state:"hidden"});
    console.log(device,"virtual park ready");
    if(phone)await page.setViewportSize({width:390,height:844});
    await go("C","南二门 · 太空电梯发射场");
    await press(page.locator("#lift-trial"));
    const lift=page.locator("#lift-modal");
    const basePanel=await enter(lift,"太空电梯发射场",true);
    await press(basePanel.getByRole("button",{name:"收起游戏助手"}));
    await press(lift.locator("[data-base=board]"));
    const ridePanel=await enter(lift,"太空电梯");
    await leave(ridePanel,"返回发射场");
    await leave(await enter(lift,"太空电梯发射场"),"返回南二门");
    await lift.waitFor({state:"hidden"});
    assert.equal(await lift.locator(".game-assistant").count(),0);
    if(phone)await page.setViewportSize(viewport);
    await go("D","樱花小镇 · 樱花灯会");
    const festival=page.locator("#sakura-town-modal");
    for(let round=0;round<2;round++){
      await press(page.locator("#sakura-town-trial"));
      const panel=await enter(festival,"樱花灯会",round===0,"八盏灯");
      assert.ok(await festival.locator("iframe").evaluate(frame=>frame.inert));
      await leave(panel,"返回樱花小镇");
      await festival.waitFor({state:"hidden"});
      assert.equal(await festival.locator(".game-assistant,iframe").count(),0);
    }
    await go("C","月亮桥桥心 · 怪兽试炼");
    await press(page.locator("#monster-trial"));
    const monster=page.locator("#monster-modal");
    await leave(await enter(monster.frameLocator("iframe"),"怪兽试炼",false,"积累进化能量"),"返回月亮桥");
    await monster.waitFor({state:"hidden"});
    assert.deepEqual(errors,[]);
  }catch(error){
    console.error(error.message);
    await capture("failure").catch(()=>{});
    throw error;
  }finally{await context.close();}
};
