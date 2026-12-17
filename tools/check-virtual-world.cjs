// Set NODE_PATH to a Playwright installation and CHROME_PATH for a nonstandard Chromium executable.
const {chromium}=require("playwright-core");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const base=process.env.TOUR_URL || "http://127.0.0.1:4173/";
const out=path.resolve(process.argv[2] || "artifacts/virtual-world");

async function check(browser,touch){
  const viewport=touch ? {width:844,height:390} : {width:1280,height:720};
  const device=touch ? "touch" : "desktop";
  const context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1,
    reducedMotion:touch ? "reduce" : "no-preference"});
  // Exercise the real WebGL fallback on the touch pass even on a WebGPU-capable desktop.
  if(touch)await context.addInitScript(()=>Object.defineProperty(navigator,"gpu",{value:undefined}));
  const page=await context.newPage(), errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",message=>{
    if(message.type()==="error" && /shader|pipeline|WebGL|WebGPU/i.test(message.text()))errors.push(message.text());
  });
  page.setDefaultTimeout(60000);
  const tap=async id=>touch ? page.locator(id).tap() : page.locator(id).click();
  const settled=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  async function toggle(){
    await tap("#glasses-toggle");
    await page.locator("#arrival-visor").waitFor({state:"hidden"});await settled();
  }
  async function go(zone,name){
    await tap("#map-button");await page.locator("#map-zone").selectOption(zone);
    await page.locator("#landmark-view").selectOption({label:name});await tap("#go-view");await settled();
  }
  async function scenic(name){
    const pose=await page.evaluate(()=>window.testTourPose);
    if(touch){await tap("#settings-button");await tap("#scenic-mode");}
    else await page.keyboard.press("h");
    await page.locator("body.scenic-idle").waitFor({timeout:10000});
    for(const selector of ["#map-button","#visor-overlay","#welcome-route",".visor-landmark-label:visible"]){
      assert.equal(await page.locator(selector).first().isVisible(),false,selector);
    }
    await page.screenshot({path:path.join(out,device+"-"+name+"-scenic.png")});
    if(touch){
      await page.touchscreen.tap(viewport.width/2,viewport.height/2);
      await tap("#leave-scenic");
    }else await page.keyboard.press("h");
    await page.locator("#map-button").waitFor();await settled();
    assert.deepEqual(await page.evaluate(()=>window.testTourPose),pose,"scenic mode preserves "+name);
  }
  async function pair(name){
    if(await page.locator("#glasses-toggle").getAttribute("aria-pressed")==="true")await toggle();
    await page.screenshot({path:path.join(out,device+"-"+name+"-before.png")});
    const before=await page.evaluate(()=>window.testTourPose);
    await toggle();await page.locator("#visor-overlay").waitFor();
    await page.locator("#more-button").waitFor({state:"hidden"});
    assert.equal(await page.locator("#flight, #virtual-flight").count(),0);
    await page.screenshot({path:path.join(out,device+"-"+name+"-after.png")});
    const after=await page.evaluate(()=>window.testTourPose);
    assert.ok(before && after);
    assert.deepEqual(after,before,"the visor preserves the camera and view range at "+name);
    console.log(device,name,await page.locator("#welcome-destination").innerText());
  }
  async function moveUntil(waitForArrival,sideways=false){
    const joystick=page.locator("#joystick");
    const client=touch ? await context.newCDPSession(page) : null;
    if(touch){
      const box=await joystick.boundingBox(), x=box.x+box.width/2, y=box.y+box.height/2;
      await client.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y}]});
      // Walk at partial deflection so a delayed touchEnd won't carry the
      // visitor past the ticket or the narrow turn at the foot of the stairs.
      const step=box.width*.14;
      await client.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[sideways ? {x:x+step,y} : {x,y:y-step}]});
    }else await page.keyboard.down(sideways ? "d" : "w");
    try{await waitForArrival();}
    catch(error){console.error("walk stopped",device,await page.evaluate(()=>window.testTourPose));throw error;}
    finally{
      if(touch){await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await client.detach();}
      else await page.keyboard.up(sideways ? "d" : "w");
    }
  }
  try{
    await page.goto(new URL("?playloopSound=0",base).href);
    await tap("#start");
    console.log(device,await page.locator("#quality-backend").textContent());
    // Observe the camera submitted by the real tour. All movement and transitions use player controls.
    await page.evaluate(()=>{
      const project=LakeRender.view;
      LakeRender.view=(cam,w,h)=>{
        if(typeof cam.glasses==="boolean")window.testTourPose={eye:[...cam.eye],yaw:cam.yaw,pitch:cam.pitch,far:cam.far};
        return project(cam,w,h);
      };
    });
    await tap("#settings-button");await tap('[data-view-distance="medium"]');await tap("#settings-button");
    await settled();await pair("c6");
    assert.equal(await page.locator("#welcome-destination").innerText(),"领取方块车票");
    await moveUntil(()=>page.waitForFunction(()=>!document.getElementById("collect-station-ticket").hidden));
    if(touch)await tap("#collect-station-ticket");else await page.keyboard.press("e");
    await page.waitForFunction(()=>document.getElementById("welcome-direction").textContent.includes("车票已领取"));
    await moveUntil(()=>page.waitForFunction(()=>{
      const [x,z]=Campus.welcomeRoute.toPlatform[2],eye=window.testTourPose.eye;
      return Math.hypot(eye[0]-x,eye[2]-z)<1.0;
    }));
    if(!await page.locator("#train-trial").isVisible())await moveUntil(()=>page.locator("#train-trial").waitFor(),true);
    await page.locator("#station-ride").waitFor();
    for(let visit=0;visit<2;visit++){
      if(touch)await tap("#train-trial");else await page.keyboard.press("f");
      await page.locator("#activity:not(.boarding)[open]").waitFor({timeout:18000});
      assert.equal(await page.locator("#visor-overlay").isVisible(),false);
      await tap("#activity-back");await page.locator("#activity").waitFor({state:"hidden"});
      await page.locator("#visor-overlay").waitFor();
    }
    console.log(device,"ticket, train and repeat entry passed");
    await go("C","月亮桥 · 桥面视角");await pair("moon-bridge");
    assert.equal(await page.locator("#welcome-destination").innerText(),"怪兽试炼");
    await scenic("moon-bridge");
    for(const [zone,name,tag] of [["B","水镇墨韵 · 临湖望三岛","ink"],["H","湖畔大奖赛 · 贝壳弯","harbor"],
      ["E","像素小镇 · 方块山与钟塔","pixel"],["A","屋顶花园 · 看夏云","garden"]]){
      await go(zone,name);
      await scenic(tag);
    }
    await go("H","H 区 · 跑跑卡丁车试炼");await pair("kart");
    await page.locator("#kart-trial").waitFor();
    if(touch){
      await page.setViewportSize({width:390,height:844});
      await page.locator('html[data-force-landscape="true"]').waitFor({state:"attached"});
      await tap("#map-button");await tap("#close-guide");
    }
    assert.deepEqual(errors,[]);
  }catch(error){
    console.error(device,errors,await page.evaluate(()=>({
      pose:window.testTourPose,activity:document.querySelector("#activity").className,opened:document.querySelector("#activity").open,
      trainVisible:!document.querySelector("#train-trial").hidden,route:document.querySelector("#welcome-route").textContent,
      control:document.querySelector("#controls").textContent,dialogs:[...document.querySelectorAll("dialog[open]")].map(el=>el.id)
    })));
    throw error;
  }finally{await context.close();}
}

(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:process.env.CHROME_PATH ? undefined : "chrome",executablePath:process.env.CHROME_PATH,
    args:["--enable-unsafe-swiftshader"]});
  try{
    if(process.env.TOUR_DEVICE!=="touch")await check(browser,false);
    if(process.env.TOUR_DEVICE!=="desktop")await check(browser,true);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
