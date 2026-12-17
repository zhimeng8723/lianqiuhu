const assert=require("node:assert/strict");
const checkGuideControls=require("./check-guide-controls.cjs");

// Drive the published viewpoints and walk the last few metres to each unmarked table.
const tables=[
  ["D","VIP 岛 · 喷泉前看主入口","gomoku-table","返回喷泉棋桌","#restart-button"],
  ["A","山顶聚落 · 屋顶花园","spider-table","返回花园牌桌","#settings-button"]
];

module.exports=async function checkLandmarks(browser,base,phone) {
  const viewport=phone?{width:844,height:390}:{width:1100,height:700};
  const context=await browser.newContext({viewport,hasTouch:phone,isMobile:phone,reducedMotion:"reduce"});
  const page=await context.newPage(), errors=[];
  const tap=locator=>phone?locator.tap():locator.click();
  page.setDefaultTimeout(45000);
  page.on("pageerror",error=>errors.push(error.message));
  async function openDistrict(zone) {
    await tap(page.locator("#map-button"));
    await page.locator("#map-zone").selectOption(zone);
  }
  async function go(zone,label) {
    await openDistrict(zone);
    await page.locator("#landmark-view").selectOption({label});
    await tap(page.locator("#go-view"));
  }
  async function openAssistant(scope) {
    const handle=scope.locator(".game-assistant");
    await handle.locator('.game-assistant-reveal:visible,.game-assistant-anchor:not([data-motion="stowing"]) .game-assistant-launcher:visible').first().waitFor();
    if(await handle.locator(".game-assistant-reveal").isVisible()) await tap(handle.locator(".game-assistant-reveal"));
    await tap(handle.locator(".game-assistant-launcher"));
  }
  async function leave(modal,scope,label) {
    await openAssistant(scope);
    await tap(scope.locator(".game-guide-window").getByRole("button",{name:label,exact:true}));
    await modal.waitFor({state:"hidden"});
    assert.equal(await modal.locator("iframe").count(),0);
  }
  try {
    await page.goto(base+"/?playloopSound=0");
    await tap(page.locator("#start"));
    for(const [zone,label,id,exit,control] of tables) {
      await go(zone,label);
      const dx=await page.evaluate(({label,id})=>{
        const spot=Campus.viewpoints.find(v=>v.name===label);
        const [x,z]=id==="gomoku-table"?Campus.gomokuPosition:Campus.tablePositions[id];
        const turn=Math.atan2(x-spot.view[0],spot.view[1]-z)-spot.yaw;
        return Math.atan2(Math.sin(turn),Math.cos(turn))/.005;
      },{label,id});
      await page.mouse.move(viewport.width/2,viewport.height/2);
      await page.mouse.down();await page.mouse.move(viewport.width/2+dx,viewport.height/2);await page.mouse.up();
      const enter=page.locator("#open-table"),modal=page.locator("#table-modal");
      const game=modal.frameLocator("iframe");
      if(phone) {
        const stick=await page.locator("#joystick").boundingBox();
        const session=await context.newCDPSession(page),x=stick.x+stick.width/2,y=stick.y+stick.height/2;
        await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
        await session.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x,y:y-stick.height*.38}]});
        await enter.waitFor();
        await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await session.detach();
      } else {
        await page.keyboard.down("w");await enter.waitFor();await page.keyboard.up("w");
      }
      for(let round=0;round<2;round++) {
        await tap(enter);await game.locator(control).waitFor();
        if(round===0 && id==="gomoku-table") {
          await tap(game.locator("#board .cell").nth(20));await tap(game.locator(control));
          await game.locator("#game-dialog[open]").waitFor();
        }
        if(id==="spider-table") {
          await tap(game.locator(control));await game.locator("#modal[open]").waitFor();
          if(round===1) {
            await tap(game.locator("#fullscreen-button"));
            await page.waitForFunction(()=>document.fullscreenElement?.classList.contains("table-stage"));
          }
        }
        await leave(modal,modal,exit);await enter.waitFor();
      }
      console.log(phone?"touch":"desktop",id,"passed");
    }
    await go("C","中央站站厅");
    await page.locator("#station-ride").waitFor();
    await page.locator("#train-trial").waitFor({state:"hidden"});
    const glasses=page.locator("#glasses-toggle");
    const trials=[
      ["C","中央站站厅 · 方块小火车","#train-trial","#activity","返回上车站台","沿立方体"],
      ["C","月亮桥桥心 · 怪兽试炼","#monster-trial","#monster-modal","返回月亮桥","积累进化能量"],
      ["E","山顶工地 · 愚公移山","#yugong-trial","#yugong-modal","返回山顶","长按方块"],
      ["G","六角厅广场 · CF 试炼","#cf-trial","#cf-modal","返回六角厅广场","人机或联机"],
      ["G","G11 临轨广场 · 联机吃鸡试炼","#royale-trial","#royale-modal","返回临轨广场","创建房间邀请好友"]
    ];
    for(const [zone,label,button,dialog,exit,answer] of trials) {
      await openDistrict(zone);
      assert.ok(!(await page.locator("#landmark-view option").allTextContents()).includes(label));
      await tap(page.locator("#close-guide"));
      await tap(glasses);
      await go(zone,label);
      const enter=page.locator(button),modal=page.locator(dialog);
      const inline=dialog==="#cf-modal" || dialog==="#royale-modal";
      const game=inline ? modal : modal.frameLocator("iframe");
      for(let round=0;round<2;round++) {
        await tap(enter);
        if(dialog==="#monster-modal") {
          await game.locator("#hud").waitFor();
          assert.equal(await game.locator("video").count(),0);
        }
        if(dialog==="#cf-modal") {
          const solo=game.locator('[data-mode="solo"]:enabled,[data-mode="bot"]:enabled');
          await solo.waitFor();
          if(round===1) await tap(solo);
        }
        if(dialog==="#royale-modal") {
          await game.getByRole("button",{name:"创建房间"}).waitFor();
          await game.getByRole("textbox",{name:"房间号"}).waitFor();
          await game.getByRole("button",{name:"加入房间"}).waitFor();
        }
        await openAssistant(game);
        await checkGuideControls(game.locator(".game-guide-window"),answer);
        if(inline) {
          const stage=game.locator(".cf-stage,.lr-stage");
          assert.equal(await stage.evaluate(node=>node.inert),true);
          if(phone) await tap(game.getByRole("button",{name:"收起游戏助手"}));
          else {
            await page.keyboard.press("Escape");
            await game.locator(".game-assistant-reveal").waitFor();
          }
          assert.equal(await stage.evaluate(node=>node.inert),false);
          if(phone) assert.equal(await stage.evaluate(node=>node.contains(document.activeElement)),true);
        } else {
          await tap(game.getByRole("button",{name:"收起游戏助手"}));
        }
        await leave(modal,game,exit);await enter.waitFor();
        assert.equal(await page.locator("#location-name").textContent(),label.replace(" · 方块小火车",""));
      }
      await tap(glasses);
      await enter.waitFor({state:"hidden"});
      console.log(phone?"touch":"desktop",label,"passed");
    }
    if(phone) {
      await page.setViewportSize({width:390,height:844});
      await page.locator('html[data-force-landscape="true"]').waitFor({state:"attached"});
      await tap(glasses);
      for(const [zone,label,button,dialog,exit] of trials.slice(-2)) {
        await go(zone,label);
        await tap(page.locator(button));
        const modal=page.locator(dialog);
        await leave(modal,modal,exit);
        console.log("portrait touch",label,"passed");
      }
    }
    assert.deepEqual(errors,[]);
  } finally {await context.close();}
};
