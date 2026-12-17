"use strict";

(() => {
  const get = (id) => document.getElementById(id);
  const canvas = get("scene-input"), status = get("status"), startButton = get("start"), hud = get("hud");
  const intro = get("intro"), visor = get("arrival-visor"), welcomeCard = get("welcome-route");
  const glassesButton=get("glasses-toggle"), glassesLabel=get("glasses-label");
  const stationTicketButton=get("collect-station-ticket"), visorReality=get("visor-reality");
  let wearingGlasses=false, welcomeTrainPlayed=false;
  let stationTicketClaimed=false, stationTicketClaimSeconds=-Infinity;
  let visorDisplay, landmarkLabels=[], selectLabels, drawVisorLabels, drawGateSign;
  let sunglasses, sweepStartedMs;
  const qualitySelect=get("quality"), qualityLabel=get("quality-backend"), qualityMenu=get("quality-menu");
  const qualityOptions=[...qualityMenu.querySelectorAll("[data-quality]")];
  const guide = get("guide"), rideButton = get("ride"), aerialButton = get("aerial"), joystick = get("joystick");
  const modeAction = get("mode-action"), controls = get("controls");
  const jumpButton = get("jump");
  const moreButton = get("more-button"), morePanel = get("more-panel");
  const vehicleButton = get("vehicle-button"), vehiclePanel = get("vehicle-panel");
  const vehiclePedals = new Map();
  let vehicle, vehicleRules, vehicleArt, tourModels;
  let startVehicleAudio, vehicleAudio;
  const expoBoard = get("expo-board"), expoCamera = get("expo-camera");
  let expoRide, expoRules;
  const settingsButton = get("settings-button"), settingsPanel = get("settings-panel");
  const scenicButton = get("scenic-mode"), restoreButton = get("leave-scenic");
  let scenic = false, scenicTimer, lastScenicMouseMs = -Infinity;
  const viewDistanceOptions = get("view-distance-options"), viewDistanceValue = get("view-distance-value");
  const viewDistanceButtons = [...viewDistanceOptions.querySelectorAll("[data-view-distance]")];
  const touchInput = matchMedia("(pointer:coarse)");
  const frameRateOptions = get("frame-rate-options");
  const frameRateButtons = [...frameRateOptions.querySelectorAll("[data-frame-rate]")];
  const frameRateKey = "lianqiu-tour-frame-rate";
  let frameIntervalMs = 0, nextFrameMs = 0;
  const idleDelayMs = 2000, idleIntervalMs = 1000/24;
  let stillSinceMs, lastTourView, idleLimited = false;
  const { stops, buildings, buildingAt, terrainLabels, avenues, guideRoutes, shorelines, rail, bridges, surface, distance, railLength, trainPoint, mapPoint, ground } = Campus;
  const startView = Campus.viewpoints.find(view => view.spawn);
  const stationWelcome = Campus.welcomeRoute;
  const stationEntranceFloor = surface(...startView.view);
  const stationTicketFloor = surface(stationWelcome.ticket[0],stationWelcome.ticket[2]);
  const virtualViewpoints = Campus.viewpoints.filter(view => view.eyeAltitude === undefined || view.virtualOnly);
  const normalViewpoints = Campus.viewpoints.filter(view => !view.virtualOnly);
  const viewDistancePresets = {
    near: 100,
    medium: 200,
    far: 500,
    max: undefined
  };
  const tourViewDistanceKey = "lianqiu-tour-view-distance";
  const virtualViewDistanceKey = "lianqiu-virtual-view-distance";
  const home = stops.find(stop => stop.id === startView.zone), keys = new Set();
  // Descriptions follow the direction of travel from each departure station.
  const railNotes = {
    A: "离开临湖拱窗，列车转向水镇。留意水边低矮的木屋和屋群之间的支浜。",
    B: "沿南岸驶向中央站。经过滨水桥时，可以抬头看看从轨道上方跨过的桥面。",
    C: "离开中央站后沿湖向西，沿途能看到跨湖步桥和彩虹桥的拱肋。",
    D: "从大学院落驶向森林小镇，沿途的街坊渐渐让位给树林与坡地。",
    E: "列车绕过园区西端，驶入广场站的红砖拱门。下车后向东可平层走到站前广场，向西下楼可到入口步桥。",
    F: "从广场小镇向东，沿线可见红砖建筑、塔楼和红豆站一带的城市街区。",
    G: "驶向贝壳站时，可向湖湾一侧寻找白色贝壳顶和连接两岸的桥。",
    H: "列车沿湖开往孔桥站。看到屋顶花园下方的一排拱窗，就快进站了。"
  };
  const params = new URLSearchParams(location.search);
  const debugEnabled=params.get("debug")==="1";
  const preview = params.get("playloopPreview") === "1";
  const player = { x: startView.view[0], z: startView.view[1], yaw: startView.yaw, pitch: startView.pitch };
  const orbit = { yaw: -.4, pitch: -.82, distance: 790, center:[0,8,0], zoom:1 };
  const stick = { x: 0, y: 0, pointer: null };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi,v));
  const nearest = (point, key = "view") => stops.reduce((a,b) => distance(a[key],point) < distance(b[key],point) ? a : b);
  const wrap = (offset) => ((offset % railLength) + railLength) % railLength;
  let renderer, landmark, mode = "intro", time = 0, previous = 0, animation = 0, mapTime = -1;
  const districtBlend = LakeRender.createDistrictBlend();
  let announcedDistrict, pendingDistrict, pendingDistrictSeconds = 0, districtNoticeSeconds = 0;
  let currentStop = home, trainOffset = home.offset + 16, nextStation = null, wait = 0;
  let trainSpeed = 0;
  let rideLook = 0, ridePitch = -.055, drag = null, started = false, exitAtNext = false, contextLost = false;
  let walkFloor = surface(player.x,player.z), walkHeight = walkFloor + 1.7;
  const stepUpMeters = .85, jumpDurationSeconds = .68, jumpPeakMeters = 1.45;
  const walkClearanceMeters = 1.7, maxStrideMeters = .3;
  let jumpElapsedSeconds = null, jumpStartY = 0, lockRequest = null, walkLocked = false;
  const onlineButton = get("online-start"), retryButton = get("online-retry");
  const nameInput = get("nickname"), namesCanvas = get("visitor-names");
  const chat = get("chat"), chatButton = get("open-chat"), chatLog = get("chat-log"), messageInput = get("chat-message");
  const chatCompose = get("chat-compose");
  function randomVisitorName() {
    const places = ["湖畔","柳岸","月桥","竹林","云间","花港","溪头","松湾"];
    const animals = ["白鹭","小鹿","水獭","翠鸟","松鼠","海鸥","雨燕","青蛙"];
    const pick = words => words[Math.floor(Math.random() * words.length)];
    const number = Math.floor(Math.random() * 10000).toString().padStart(4,"0");
    return pick(places) + pick(animals) + number;
  }
  const suggestedName = randomVisitorName();
  const visitorNameKey = "lianqiu-visitor-name-v2";
  nameInput.value = suggestedName;
  try {
    const saved = localStorage.getItem(visitorNameKey);
    const legacy = localStorage.getItem("lianqiu-visitor-name");
    nameInput.value = saved || (legacy !== "游客" && legacy) || suggestedName;
  } catch {}
  let park, onlineGeneration = 0, closingPark = Promise.resolve(), lastGuideDraw = 0;
  let nextNamesDraw = 0, scrollChat = 0, chatReturnFocus;

  function chatNotice(message) {
    get("chat-error").textContent = message;
    if (message && chatCompose.hidden) chatButton.dataset.unread = "";
  }

  function appendMessage({name, body, self}) {
    const line = document.createElement("p"), author = document.createElement("b");
    author.textContent = self ? name + "（我）" : name;
    line.append(author, document.createTextNode(body));
    line.dataset.recent = "";
    chatLog.append(line);
    if (chatLog.childElementCount > 80) chatLog.firstElementChild.remove();
    setTimeout(() => { delete line.dataset.recent; }, 14000);
    if (!scrollChat) scrollChat = requestAnimationFrame(() => {
      scrollChat = 0;
      chatLog.scrollTop = chatLog.scrollHeight;
    });
  }

  function openChat() {
    closeMore();
    closeSettings();
    suspendInput();
    chatReturnFocus = document.activeElement;
    delete chatButton.dataset.unread;
    chatCompose.hidden = false;
    chatButton.setAttribute("aria-expanded","true");
    chatLog.scrollTop = chatLog.scrollHeight;
    messageInput.focus();
  }

  function closeChat(restoreFocus = false) {
    if (chatCompose.hidden) return;
    chatCompose.hidden = true;
    chatButton.setAttribute("aria-expanded","false");
    chatLog.scrollTop = chatLog.scrollHeight;
    if (restoreFocus) (chatReturnFocus === canvas ? canvas : chatButton).focus();
    chatReturnFocus = null;
  }

  chatButton.addEventListener("click", () => {
    if (chatCompose.hidden) openChat();
    else closeChat(true);
  });
  get("close-chat").addEventListener("click", () => closeChat(true));
  chat.addEventListener("keydown", e => {
    if (e.key !== "Escape" || e.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    e.stopPropagation();
    closeChat(true);
  });
  get("chat-form").addEventListener("submit", e => {
    e.preventDefault();
    chatNotice("");
    try {
      park.sendChat(messageInput.value);
      messageInput.value = "";
    } catch (error) { chatNotice(error.message); }
    messageInput.focus();
  });

  function drawNames(cam, visitors, now) {
    if (namesCanvas.hidden || now < nextNamesDraw) return;
    nextNamesDraw = now + 80;
    const w = namesCanvas.clientWidth, h = namesCanvas.clientHeight;
    if (!w || !h) return;
    if (namesCanvas.width !== w || namesCanvas.height !== h) {
      namesCanvas.width = w;
      namesCanvas.height = h;
    }
    const ctx = namesCanvas.getContext("2d"), view = LakeRender.view(cam,w,h);
    ctx.clearRect(0,0,w,h);
    ctx.font = "600 13px system-ui";
    ctx.textAlign = "center";
    for (const {position, name, speech, vehicle} of visitors) {
      const labelHeight = vehicle === "helicopter" ? 4 : vehicle === "parachute" ? 6.1 : 2.05;
      const delta = position.map((v,i) => v - view.eye[i] + (i === 1 ? labelHeight : 0));
      const depth = LakeRender.dot(delta,view.forward);
      if (depth < view.near || depth > 55 || LakeRender.dot(delta,delta) > view.far**2) continue;
      const x = (1 + LakeRender.dot(delta,view.right)*view.fx/depth)*w/2;
      // Looking up from the ground projects the tail and canopy above the mast.
      const overhead = (vehicle === "helicopter" ? 6.2 : vehicle === "parachute" ? 3.6 : 0) * Math.abs(view.forward[1]);
      const y = (1 - (LakeRender.dot(delta,view.up)+overhead)*view.fy/depth)*h/2;
      if (x < 0 || x > w || y < 0 || y > h) continue;
      const width = ctx.measureText(name).width + 12;
      ctx.fillStyle = "#143b35de";
      ctx.fillRect(x-width/2,y-16,width,20);
      ctx.fillStyle = "#fff8e8";
      ctx.fillText(name,x,y-1);
      if (speech) {
        const width = Math.min(w, ctx.measureText(speech).width + 16);
        const left = clamp(x - width/2, 0, w - width);
        const above = y >= 49;
        const top = above ? y - 49 : y + 13;
        const edge = above ? top + 24 : top;
        const tip = clamp(x, left + 6, left + width - 6);
        ctx.fillStyle = "#fff8e8";
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(left,top,width,24,7);
        else ctx.rect(left,top,width,24);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tip-4,edge);
        ctx.lineTo(tip,edge + (above ? 5 : -5));
        ctx.lineTo(tip+4,edge);
        ctx.fill();
        ctx.fillStyle = "#143b35";
        ctx.fillText(speech,left+width/2,top+16,Math.max(1,width-12));
      }
    }
  }

  let actionTouch;
  // Project world-space bounds, including the rotated phone viewport.
  function hitSceneBox(event, centerX, floor, centerZ, halfWidth, height, nearZ, farZ) {
    const bounds = canvas.getBoundingClientRect(), w = canvas.clientWidth, h = canvas.clientHeight;
    const [px,py] = LakeOrientation.delta(event.clientX-bounds.left-bounds.width/2,event.clientY-bounds.top-bounds.height/2);
    const v = LakeRender.view(camera(),w,h);
    const xs = [], ys = [];
    for (const x of [-halfWidth,halfWidth]) for (const y of [0,height]) for (const z of [nearZ,farZ]) {
      const offset = [centerX+x-v.eye[0],floor+y-v.eye[1],centerZ+z-v.eye[2]];
      const dot = axis => axis.reduce((sum,n,i)=>sum+n*offset[i],0);
      const depth = dot(v.forward);
      if (depth <= .1) continue;
      xs.push(dot(v.right)*v.fx*w/(2*depth)); ys.push(-dot(v.up)*v.fy*h/(2*depth));
    }
    return px>=Math.min(...xs) && px<=Math.max(...xs) && py>=Math.min(...ys) && py<=Math.max(...ys);
  }
  function hitExpoRide(event) {
    const site=nearbyExpoRide();
    if (!site) return false;
    const [x,y,z]=site.berth;
    if (site.kind==="balloon") {
      const s=site.size;
      return hitSceneBox(event,x,y,z,1.4*s,4*s,-1.4*s,1.4*s) ||
        hitSceneBox(event,x,y+4*s,z,4.7*s,16*s,-4.7*s,4.7*s);
    }
    const eastWest=Math.abs(Math.cos(site.yaw))>.5;
    const width=eastWest ? 7.8 : 2, depth=eastWest ? 2 : 7.8;
    return hitSceneBox(event,x,y,z,width,2.87,-depth,depth) ||
      hitSceneBox(event,x,y+2.87,z,1,2.6,-1,1);
  }
  // After a joystick gesture some browsers deliver a complete tap without synthesizing click.
  // Opening or closing a dialog on pointerup can redirect the synthesized click
  // to a different button (or the map underneath). A new press always wins.
  let releasedTap;
  document.addEventListener("pointerdown",() => { releasedTap=null; },true);
  document.addEventListener("click",event=>{
    if (!releasedTap || !event.detail || releasedTap.button.contains(event.target)) return;
    const {x,y,timeMs}=releasedTap;
    releasedTap=null;
    if (event.timeStamp-timeMs<700 && Math.hypot(event.clientX-x,event.clientY-y)<10) {
      event.preventDefault();
      event.stopPropagation();
    }
  },true);
  function bindTourAction(button,activate) {
    button.addEventListener("pointerdown",event=>{
      if(event.pointerType==="touch")
        actionTouch={button,id:event.pointerId,x:event.clientX,y:event.clientY};
    });
    button.addEventListener("pointercancel",event=>{
      if(actionTouch?.id===event.pointerId)actionTouch=null;
    });
    button.addEventListener("pointerup",event=>{
      if(actionTouch?.button!==button || actionTouch.id!==event.pointerId)return;
      const {x,y}=actionTouch;
      actionTouch=null;
      releasedTap={button,x:event.clientX,y:event.clientY,timeMs:event.timeStamp};
      if(Math.hypot(event.clientX-x,event.clientY-y)<10)activate(event);
    });
    button.addEventListener("click",event=>{
      // Some browsers do not report coordinates for the original button's click.
      if(event.detail && releasedTap?.button===button && event.timeStamp-releasedTap.timeMs<700)return;
      activate(event);
    });
  }
  const village=PixelVillagers.create(Campus);
  const talkButton=get("talk-villager"), conversation=get("villager-dialog");
  const questions=[get("villager-directions"),get("villager-story")];
  let speaker;
  function nearbyVillager() {
    if (wearingGlasses && mode==="walk" && !scenic && !tourInputBlocked())
      return village.nearby(player.x,player.z,walkFloor);
  }
  function updateTalkButton() {
    const villager=nearbyVillager();
    talkButton.hidden=!villager;
    if (villager) {
      const prompt=get("villager-prompt"), text="和"+villager.name+"交谈";
      if (prompt.textContent!==text) prompt.textContent=text;
    }
  }
  function talkToVillager() {
    const villager=nearbyVillager();
    if (!villager) return;
    suspendInput();
    speaker=villager;
    get("villager-name").textContent=speaker.name;
    get("villager-trade").textContent=speaker.trade;
    get("villager-line").textContent=speaker.greeting;
    questions.forEach((button,i)=>{
      button.textContent=speaker.questions[i][0];
      button.setAttribute("aria-pressed","false");
    });
    conversation.showModal();
    resetTiming();
  }
  bindTourAction(talkButton,talkToVillager);
  questions.forEach((button,i)=>bindTourAction(button,()=>{
    if (!speaker) return;
    get("villager-line").textContent=speaker.questions[i][1];
    for (const option of questions) option.setAttribute("aria-pressed",String(option===button));
  }));
  // Wait for the native click before dismissing the modal so a touch cannot
  // focus the world toggle that reappears under the finger.
  get("villager-bye").addEventListener("click",()=>conversation.close());
  conversation.addEventListener("close",()=>{
    speaker=undefined;
    resetTiming();
    if (!tourInputBlocked()) canvas.focus();
  });

  const moonSpan = bridges.find(bridge => bridge.kind === 'avenue');
  const monsterView = Campus.viewpoints.find(spot => spot.activityId === "monster-rise");
  const bridgeCenter = monsterView.view;
  const mineView = Campus.viewpoints.find(spot => spot.activityId === 'yugong');
  const mineTrial = mineView && {id:'yugong', viewpoint:mineView, landmark:mineView.name, center:mineView.target,
    floor:surface(...mineView.target), radius:6, load:() => import('../activities/yugong/index.js?v=landmark-assistants')};
  const mineButton = get('yugong-trial');
  const pixelTrials = [
    {id:'minecraft', load:() => import('../activities/minecraft/index.js?v=guest-rooms')},
    {id:'minecraft-moba', load:() => import('../activities/minecraft-moba/index.js?v=guest-rooms')}
  ].map(({id,load}) => {
    const viewpoint = Campus.viewpoints.find(spot => spot.activityId === id);
    return {id,load,viewpoint,center:viewpoint.target,floor:surface(...viewpoint.target),
      radius:5,button:get(id+'-trial')};
  });
  const gardenView = Campus.viewpoints.find(spot => spot.activityId === 'plant-vs-zoo');
  const gardenTrial = {id:'plant-vs-zoo', viewpoint:gardenView, center:gardenView.view,
    floor:surface(...gardenView.view), radius:5, load:() => import('../activities/plant-vs-zoo/index.js')};
  const gardenButton = get('garden-trial');
  const sakuraView=Campus.viewpoints.find(spot=>spot.activityId==='sakura-town');
  const sakuraTrial={id:'sakura-town',viewpoint:sakuraView,center:sakuraView.target,floor:surface(...sakuraView.target),radius:8,
    load:()=>import('../activities/sakura-town/index.js?v=cherry-boughs-1')};
  const sakuraButton=get('sakura-town-trial');
  const liftView=Campus.viewpoints.find(spot=>spot.activityId==="orbital-lift");
  const liftButton=get("lift-trial"),liftSign=get("lift-sign");
  const liftTrial={id:"orbital-lift",viewpoint:liftView,center:liftView.target,
    floor:surface(...liftView.target),radius:15,
    async load(){
      const entry=await import("../activities/orbital-lift/base.js");
      await entry.loadStyles();
      return entry;
    }};
  const nearbyLift=()=>nearLandmark(liftTrial);
  const blocksSign=(x,z,virtual=wearingGlasses)=>virtual && Math.abs(x-liftTrial.center[0])<2.85 && Math.abs(z-liftTrial.center[1])<.5;
  function insideMineMarker(x,z,virtual=wearingGlasses) {
    return virtual && mineView && Math.abs(x-mineView.target[0]+.2)<1.22 && Math.abs(z-mineView.target[1])<.96;
  }
  const cfView = Campus.viewpoints.find(spot => spot.activityId === "cf-trial");
  const cfTrial = {id:'cf-trial', viewpoint:cfView, terrain:{surface,buildingAt}, landmark:cfView.name, center:cfView.view, floor:surface(...cfView.view), radius:5,
    level:{...Campus.cfCourse, winRounds:5},
    load:() => import('../activities/cf-trial/index.js?v=g-campus-5&landscape=1')};
  const cfButton = get('cf-trial');
  const rainView = Campus.viewpoints.find(spot => spot.activityId === 'rain-blackout');
  const rainTrial = {id:'rain-blackout', viewpoint:rainView, center:rainView.view, floor:surface(...rainView.view),
    radius:5, load:() => import('../activities/rain-blackout/index.js')};
  const rainButton = get('rain-trial');
  const bridgeView = Campus.viewpoints.find(spot => spot.activityId === "bridge-siege");
  const bridgeTrial = bridgeView && {id:'bridge-siege', viewpoint:bridgeView, terrain:{surface,buildingAt}, landmark:bridgeView.name, center:bridgeView.view, floor:surface(...bridgeView.view), radius:3.5,
    level:{...Campus.bridgeCourse, winRounds:3},
    load:() => import('../activities/bridge-siege/index.js?v=north-bridgehead-1&landscape=1')};
  const bridgeButton = get('bridge-trial');
  const monsterTrial = {id:'monster-rise', viewpoint:monsterView, landmark:moonSpan.name, center:bridgeCenter,
    floor:surface(...bridgeCenter), radius:moonSpan.width/2+1, axis:moonSpan.axis,
    load:() => import('../activities/monster-rise/index.js?v=native1')};
  const royaleView = Campus.viewpoints.find(spot => spot.activityId === 'lake-royale');
  const royaleTrial = {id:'lake-royale', viewpoint:royaleView, landmark:royaleView.name, center:royaleView.view,
    floor:surface(...royaleView.view), radius:6, level:{center:Campus.royaleArenaCenter,arenaRadius:64},
    terrain:{surface,buildingAt,isWater:Campus.isWater,bounds:{minX:-807,maxX:807,minZ:-294,maxZ:294}}, load:() => import('../activities/lake-royale/index.js?v=g11-plaza-1')};
  const royaleButton = get('royale-trial');
  const kartView = Campus.viewpoints.find(spot => spot.activityId === 'kart-race');
  const kartTrial = kartView && {id:'kart-race', viewpoint:kartView, landmark:kartView.name, center:kartView.view,
    floor:surface(...kartView.view), radius:12,
    load:() => import('../activities/kart-race/index.js')};
  const kartButton = get('kart-trial');
  let kartRun = null, kartGame = null, kartModelsCache = null, kartModelsTask = null;
  function ensureTourModels() {
    if (tourModels) return;
    tourModels = vehicleArt.buildTourModels(Lake3D.Mesh,kartModelsCache);
    renderer?.registerModels?.(tourModels);
  }
  function ensureKartModels() {
    if (kartModelsCache || kartModelsTask) return;
    kartModelsTask = import('../activities/kart-race/models.js')
      .then(({ buildKartModels }) => {
        kartModelsCache = buildKartModels(Lake3D.Mesh);
        renderer?.registerModels?.(kartModelsCache);
      })
      .catch(() => { kartModelsTask = null; });
  }
  function projectWorldPoint(cam, pos, w, h) {
    const view = LakeRender.view(cam, w, h);
    const delta = [pos[0] - view.eye[0], pos[1] - view.eye[1], pos[2] - view.eye[2]];
    const depth = LakeRender.dot(delta, view.forward);
    if (depth < view.near) return null;
    const x = (1 + LakeRender.dot(delta, view.right) * view.fx / depth) * w / 2;
    const y = (1 - LakeRender.dot(delta, view.up) * view.fy / depth) * h / 2;
    if (x < -40 || x > w + 40 || y < -40 || y > h + 40) return null;
    return { x, y, depth };
  }
  async function openKart() {
    if (kartRun || tourInputBlocked() || !nearLandmark(kartTrial)) return;
    const run = kartRun = new AbortController();
    const returnPose = {...player}, floor = walkFloor, height = walkHeight;
    const header = get('map-button').closest?.('header');
    let restoreOnline = false;
    function enterDuelRoom() {
      if (signal.aborted) return;
      if (!get('presence').hidden) {
        restoreOnline = true;
        disconnectPark();
      }
      return closingPark;
    }
    function finish(result, unloading = false) {
      if (kartRun !== run) return;
      kartRun = null;
      const game = kartGame;
      kartGame = null;
      run.abort();
      if (game?.closed) closingPark = Promise.allSettled([closingPark, game.closed]);
      hud.hidden = false;
      if (header) header.hidden = false;
      if (restoreOnline) {
        if (unloading) window.addEventListener('pageshow', e => { if (e.persisted && started) connectPark(); }, { once: true });
        else connectPark();
      } else if (park && park.ready && !park.closed && !unloading) {
        chat.hidden = chatButton.hidden = namesCanvas.hidden = false;
      }
      Object.assign(player, returnPose);
      walkFloor = floor;
      walkHeight = height;
      setMode('walk');
      ParkMusic.suspend(false);
      if (result?.status === 'error') controls.textContent = '卡丁车试炼载入失败，可在此处重试。';
      if (result?.status === 'completed' && result.reason) controls.textContent = result.reason;
      kartButton.focus();
    }
    const { signal } = run;
    window.addEventListener('pagehide', () => finish({ status: 'exit' }, true), { signal });
    closeChat(); suspendInput(); closeMore(); closeSettings(); ParkMusic.suspend(true);
    hud.hidden = true;
    if (header) header.hidden = true;
    namesCanvas.hidden = true;
    try {
      const entry = await kartTrial.load();
      if (signal.aborted) return;
      kartGame = entry.start({
        host: {
          campus: Campus,
          Mesh: Lake3D.Mesh,
          sound: window.PlayloopAudio,
          playerName: nameInput.value.trim() || suggestedName,
          registerModels: models => {
            kartModelsCache = models;
            renderer?.registerModels?.(models);
          },
          enterDuelRoom,
          projectPoint: projectWorldPoint,
        },
        level: { center: kartTrial.center },
        signal,
        finish,
      });
    } catch {
      finish({ status: 'error' });
    }
  }
  bindTourAction(kartButton,openKart);
  const tables = [
    {id:'gomoku-table', landmark:'VIP 岛正门喷泉', label:'五子棋', center:Campus.gomokuPosition,
      load:() => import('../activities/gomoku-table/index.js?v=landmark-assistants')},
    {id:'spider-table', landmark:'A 区屋顶花园入口', label:'蜘蛛纸牌', center:Campus.tablePositions?.['spider-table'],
      load:() => import('../activities/spider-table/index.js?v=landmark-assistants')},
  ].filter(table => table.center).map(table => ({...table, floor:surface(...table.center), radius:4}));
  const monsterButton = get('monster-trial'), tableButton = get('open-table');
  let landmarkRun;
  function nearLandmark(trial) {
    return trial && (wearingGlasses || !trial.viewpoint?.virtualOnly) && started && mode === 'walk' && Math.abs(walkFloor-trial.floor)<1 &&
      Math.hypot(player.x-trial.center[0],player.z-trial.center[1])<=trial.radius &&
      (!trial.contains || trial.contains(player.x,player.z));
  }
  const findNearbyTable = () => tables.find(nearLandmark);
  const nearbyExpoRide = () => Campus.expoRides.find(nearLandmark);
  function updateTableButton() {
    const table = findNearbyTable();
    // Pointer lock sends clicks to the scene even when they appear over the HUD.
    if (table && (walkLocked || lockRequest)) {
      lockRequest = null;
      walkLocked = false;
      if (document.pointerLockElement === canvas) document.exitPointerLock();
    }
    if (table && tableButton.textContent !== table.label) tableButton.textContent = table.label;
    const hidden = !table;
    if (tableButton.hidden !== hidden) {
      tableButton.hidden = hidden;
      if (mode === "walk") updateWalkControls();
    }
  }
  let cfDistrictSource, cfDistrictGeometry, bridgeDistrictSource, bridgeDistrictGeometry, royaleCampusGeometry, campusViewLost, monsterTrees;
  function sliceDistrictSource(prepared, plants, boundary) {
    const xs=boundary.map(p=>p[0]), zs=boundary.map(p=>p[1]);
    const left=Math.min(...xs), right=Math.max(...xs), top=Math.min(...zs), bottom=Math.max(...zs);
    const nearby=({min,max})=>max[0]>=left && min[0]<=right && max[2]>=top && min[2]<=bottom;
    return {solid:prepared.solid.concat(prepared.town?.real || []).filter(nearby),canopy:prepared.canopy.filter(nearby),
      distantCanopy:prepared.distantCanopy.filter(nearby),plants};
  }
  function saveCfDistrictSource(prepared, plants) {
    cfDistrictSource=sliceDistrictSource(prepared,plants,Campus.cfCourse.sceneBoundary);
    cfDistrictGeometry=null;
  }
  function saveDistrictSources(prepared, plants) {
    saveCfDistrictSource(prepared,plants);
    bridgeDistrictSource=sliceDistrictSource(prepared,plants,Campus.bridgeCourse.sceneBoundary);
    bridgeDistrictGeometry=null;
  }
  function prepareDistrictGeometry(source, crop, boundary, name) {
    const geometry=crop(source,boundary);
    LakeSpatial.distantSolids(geometry.solid,48);
    geometry.occluders=geometry.solid.map(cell=>({min:cell.min,max:cell.max,faces:LakeSpatial.occluders(cell)})).filter(cell=>cell.faces.length);
    geometry.plants=LakeSpatial.plants(geometry.plants);
    renderer.registerDistrict(geometry,name);
    return geometry;
  }
  // Match the activity's depth meshes to the colour pass without changing
  // cached geometry that a later visit may reuse at a different quality.
  function campusDepthGeometry(geometry) {
    const limits=settings.tier.treeLimits;
    if (!limits) return geometry;
    const {plants}=geometry;
    const groups=plants.groups.map(group=>group.tree
      ? {...group,levelAt:(distanceSq,range)=>group.levelAt(distanceSq,range,limits)}
      : group);
    return {...geometry,plants:{...plants,groups}};
  }
  function mountCfCampus(target,crop,signal,onLost) {
    signal.throwIfAborted();
    if (!cfDistrictGeometry) {
      cfDistrictGeometry=prepareDistrictGeometry(cfDistrictSource,crop,Campus.cfCourse.sceneBoundary,"cf");
      cfDistrictSource=null;
    }
    return {...mountNativeCampus(target,signal,onLost,{far:currentViewDistance(),district:true}),
      geometry:campusDepthGeometry(cfDistrictGeometry),footprints:buildings.filter(lot=>lot.zone==="G").map(lot=>lot.outline)};
  }
  function mountBridgeCampus(target,crop,signal,onLost) {
    signal.throwIfAborted();
    if (!bridgeDistrictGeometry) {
      bridgeDistrictGeometry=prepareDistrictGeometry(bridgeDistrictSource,crop,Campus.bridgeCourse.sceneBoundary,"bridge");
      bridgeDistrictSource=null;
    }
    const boundary = Campus.bridgeCourse.boundary;
    const xs = boundary.map(p => p[0]), zs = boundary.map(p => p[1]);
    const left = Math.min(...xs) - 24, right = Math.max(...xs) + 24;
    const top = Math.min(...zs) - 24, bottom = Math.max(...zs) + 24;
    const nearby = ({min,max}) => max[0]>=left && min[0]<=right && max[2]>=top && min[2]<=bottom;
    const {data,groups}=bridgeDistrictGeometry.plants;
    const geometry = {
      solid: bridgeDistrictGeometry.solid.filter(nearby),
      canopy: bridgeDistrictGeometry.canopy.filter(nearby),
      plants:{data,groups:groups.map(group=>({...group,cells:group.cells.filter(nearby)})).filter(group=>group.cells.length)},
    };
    return {...mountNativeCampus(target,signal,onLost,{far:currentViewDistance(),district:"bridge"}),geometry:campusDepthGeometry(geometry)};
  }
  function mountRoyaleCampus(target,signal,onLost) {
    const spot=Campus.viewpoints.find(view=>view.zone==="G" && view.eyeAltitude!==undefined);
    const [x,z]=spot.view, native=get("scene");
    const framing=spot.minAspect ? Math.min(1,native.clientWidth/(native.clientHeight*spot.minAspect)) : 1;
    const overview={eye:[x,spot.eyeAltitude,z],yaw:spot.yaw,aerial:true,
      pitch:Math.atan2((spot.targetAltitude??7)-spot.eyeAltitude,distance(spot.view,spot.target)),zoom:spot.zoom*framing};
    const viewDistanceMeters=currentViewDistance()??LakeRender.defaultFar, campus=mountNativeCampus(target,signal,onLost);
    return {...campus,geometry:campusDepthGeometry(royaleCampusGeometry),overview,
      draw(camera,now){
        const view=campus.draw({...camera,far:camera.aerial?LakeRender.defaultFar:viewDistanceMeters},now);
        if(camera.aerial) view.aerialFarPlane=LakeRender.distantPlane(view,view.height,1,LakeRender.aerialDetail.farErrorPixels);
        return view;
      }};
  }
  function mountNativeCampus(target,signal,onLost,options={}) {
    signal.throwIfAborted();
    const activeRenderer=renderer, native=get("scene"), parent=native.parentNode, next=native.nextSibling;
    const level=settings.level, quality={level,backend,label:level==="ray"?"极高画质":qualityNames[level],foliage:settings.tier.foliage};
    const pose=camera();
    const startedAt=performance.now(), initialTime=time;
    activeRenderer.reset();
    target.prepend(native);
    campusViewLost=onLost;
    signal.addEventListener("abort",()=>{
      campusViewLost=null;
      parent.insertBefore(native,next);
      resetTiming();
    },{once:true});
    return {quality,pose,
      draw(camera,now){
        const view={...camera,...options};
        activeRenderer.profile?.beginFrame(now);
        activeRenderer.frame(view,[],initialTime+(now-startedAt)/1000);
        activeRenderer.profile?.endFrame();
        return {...LakeRender.view(view,native.width,native.height),width:native.width,height:native.height};
      }};
  }
  async function enterLandmark(trial,modal,button,backButton) {
    if (tourInputBlocked() || !nearLandmark(trial)) return;
    const switchesFromPark = pixelTrials.includes(trial);
    const run = landmarkRun = new AbortController();
    const returnPose = {...player}, floor = walkFloor, height = walkHeight;
    let restoreOnline = trial === royaleTrial && !get('presence').hidden;
    let game;
    function finish(result, unloading = false) {
      if (landmarkRun !== run) return;
      landmarkRun = null;
      run.abort();
      if ((trial === royaleTrial || trial === cfTrial || trial === bridgeTrial) && game?.closed) closingPark = game.closed;
      if (switchesFromPark && game?.closed)
        closingPark = Promise.allSettled([closingPark,game.closed]);
      modal.close();
      Object.assign(player,returnPose); walkFloor=floor; walkHeight=height;
      setMode("walk"); ParkMusic.suspend(false);
      if (result?.status === 'error') controls.textContent = '载入失败，可在此处再次进入。';
      if ((trial === royaleTrial || trial === cfTrial || trial === bridgeTrial) && result?.reason) controls.textContent = result.reason;
      if (restoreOnline) {
        if (unloading) window.addEventListener('pageshow',e => { if (e.persisted) connectPark(); },{once:true});
        else connectPark();
      }
      if (trial === monsterTrial && result?.status === 'completed') controls.textContent = '怪兽试炼完成 · 破坏得分 '+result.score;
      if (trial === cfTrial && result?.status === 'completed') controls.textContent = 'CF 试炼结束 · 得分 '+result.score;
      if (trial === rainTrial && result?.status === 'completed') controls.textContent = '雨幕断电 · 全区复电 · 得分 '+result.score;
      if (trial === bridgeTrial && result?.status === 'completed') controls.textContent = '攻守桥试炼结束 · 击杀 '+result.score;
      if (trial === mineTrial && result?.status === 'completed') controls.textContent = '愚公移山完工 · 累计移山方块 '+result.score;
      if (trial === sakuraTrial && result?.status === 'completed') controls.textContent = '樱花灯会 · 八盏灯已点亮';
      if (result?.saved === false) controls.textContent = '本次移山进度未能保存。';
      button.focus();
    }
    const cancel = () => game?.leave ? game.leave() : finish({status:'exit'});
    const {signal} = run;
    modal.addEventListener('cancel',event => {
      event.preventDefault();
      if (trial===rainTrial && game?.pause) game.pause();
      else cancel();
    },{signal});
    backButton.addEventListener('click',cancel,{signal});
    window.addEventListener('pagehide',() => finish({status:'exit'},true),{signal});
    closeChat(); suspendInput(); closeMore(); ParkMusic.suspend(true);
    modal.showModal();
    try {
      if (trial === royaleTrial) {
        disconnectPark();
        await closingPark;
        if (signal.aborted) return;
      }
      // Unlock sound during the entry gesture, before loading the activity.
      let audioContext;
      const AudioDevice=window.AudioContext||window.webkitAudioContext;
      if((trial===liftTrial || trial===monsterTrial && window.PlayloopAudio.getEnabled()) && AudioDevice){
        try{
          audioContext=new AudioDevice();
          audioContext.resume().catch(()=>{});
          signal.addEventListener('abort',()=>audioContext.close().catch(()=>{}),{once:true});
        }catch{}
      }
      async function enterDuelRoom() {
        if (signal.aborted) return;
        const wasOnline = !get('presence').hidden;
        if (!switchesFromPark || wasOnline) {
          restoreOnline = wasOnline;
          disconnectPark();
        }
        await closingPark;
      }
      const entry = await trial.load();
      const onCampusLost=()=>finish({status:"error",reason:"画面上下文中断，可在广场重新进入。"});
      if (!signal.aborted) game = entry.start({host:{surface:modal,terrain:trial.terrain,sound:window.PlayloopAudio,audioContext,
        // Pass the resolved preset so the activity keeps the same quality.
        ...(trial===rainTrial ? {quality:{mode:settings.level,level:settings.level}} : {}),
        ...(trial===monsterTrial ? {quality:{mode:settings.mode,level:settings.level,size:canvas=>settings.size(canvas)},
          viewDistance:currentViewDistance()??LakeRender.defaultFar,
          mountCampusView(){
            const campus=mountNativeCampus(modal,signal,onCampusLost,{
              glasses:wearingGlasses,far:currentViewDistance(),welcomeTrail:"scenic"
            });
            return {sun:LakeRender.sun,trees:monsterTrees,partKey:Lake3D.Mesh.partKey,draw:camera=>campus.draw(camera,performance.now())};
          }} : {}),
        ...(trial===cfTrial ? {enterDuelRoom,mountCampusView:(target,crop,trialSignal)=>mountCfCampus(target,crop,trialSignal,onCampusLost)} : {}),
        ...(trial===bridgeTrial ? {enterDuelRoom,mountCampusView:(target,crop,trialSignal)=>mountBridgeCampus(target,crop,trialSignal,onCampusLost)} : {}),
        ...(switchesFromPark ? {enterDuelRoom} : {}),
        ...(trial===royaleTrial ? {mountCampusView:(target,trialSignal)=>mountRoyaleCampus(target,trialSignal,onCampusLost)} : {}),
        ...(trial===liftTrial ? {mountBase:(target,create)=>{
          const release=renderer.registerDistrict(create,"launch");
          signal.addEventListener("abort",release,{once:true});
          return mountNativeCampus(target,signal,onCampusLost,{district:"launch",launchVista:0});
        }} : {}),
        playerName:nameInput.value.trim() || suggestedName},
        level:{center:trial.center,...trial.level,axis:trial.axis,yaw:Math.PI-player.yaw},signal,finish});
    } catch { finish({status:'error'}); }
  }
  const openCF = () => enterLandmark(cfTrial,get('cf-modal'),cfButton,get('cf-back'));
  bindTourAction(cfButton,openCF);
  const openRain = () => enterLandmark(rainTrial,get('rain-modal'),rainButton,get('rain-back'));
  bindTourAction(rainButton,openRain);
  const openBridge = () => enterLandmark(bridgeTrial,get('bridge-modal'),bridgeButton,get('bridge-back'));
  if(bridgeButton)bindTourAction(bridgeButton,openBridge);
  bindTourAction(monsterButton,() => enterLandmark(monsterTrial,get('monster-modal'),monsterButton,get('monster-cancel')));
  bindTourAction(royaleButton,() => enterLandmark(royaleTrial,get('royale-modal'),royaleButton,get('royale-back')));
  const openMine = () => enterLandmark(mineTrial,get('yugong-modal'),mineButton,get('leave-yugong'));
  bindTourAction(mineButton,openMine);
  for (const trial of pixelTrials) bindTourAction(trial.button,() => {
    const modal = get('pixel-game-modal');
    modal.setAttribute('aria-label',trial.viewpoint.name);
    enterLandmark(trial,modal,trial.button,get('pixel-game-back'));
  });
  bindTourAction(gardenButton,() => enterLandmark(gardenTrial,get('garden-modal'),gardenButton,get('garden-back')));
  const nearbySakura=()=>nearLandmark(sakuraTrial);
  const openSakura=()=>enterLandmark(sakuraTrial,get('sakura-town-modal'),sakuraButton,get('sakura-town-back'));
  bindTourAction(sakuraButton,openSakura);
  const openLift=()=>enterLandmark(liftTrial,get("lift-modal"),liftButton,get("lift-back"));
  bindTourAction(liftSign,openLift);
  bindTourAction(liftButton,openLift);
  function openTable() {
    const table = findNearbyTable();
    if (!table) return;
    const modal = get('table-modal');
    modal.setAttribute('aria-label',table.landmark+' · '+table.label);
    enterLandmark(table,modal,tableButton,get('leave-table'));
  }
  bindTourAction(tableButton,openTable);

  const centralPlatform = Campus.viewpoints.find(spot => spot.zone === 'C' && spot.platformView);
  const stationTrial = {
    id: 'train-snake',
    station: centralPlatform,
    floor: surface(...centralPlatform.view),
    radius: 8,
    load: () => import('../activities/train-snake/index.js?v=direct-return-1')
  };
  const trialButton = get("train-trial"), stationRideButton = get("station-ride"), activity = get("activity");
  const visorTargets=[];
  function addVisorTarget(id,name,zone,point,floor,yaw,radius,kind="activity"){
    if(!point || !Number.isFinite(floor))return;
    const target={id,name,zone,position:[point[0],floor,point[1]],yaw,radius,kind};
    visorTargets.push(target);
    return target;
  }
  const trainTarget=addVisorTarget(stationTrial.id,"方块小火车",home.id,centralPlatform.view,stationTrial.floor,centralPlatform.yaw,stationTrial.radius);
  for(const site of Campus.expoRides){
    addVisorTarget(site.id,site.viewpoint.name.split(" · ").at(-1),"F",site.center,site.floor,site.viewpoint.yaw,site.radius,"ride");
  }
  const landmarkTrials=[gardenTrial,monsterTrial,bridgeTrial,cfTrial,rainTrial,royaleTrial,kartTrial,mineTrial,...pixelTrials,sakuraTrial,liftTrial].filter(Boolean);
  for(const trial of landmarkTrials){
    const view=trial.viewpoint;
    addVisorTarget(trial.id,view.name.split(" · ").at(-1),view.zone,trial.center,trial.floor,view.yaw,trial.radius);
  }
  for(const table of tables){
    const stop=nearest(table.center);
    addVisorTarget(table.id,table.label,stop.id,table.center,table.floor,stop.yaw,table.radius);
  }
  for(const stop of stops){
    const point=stop===home ? stationWelcome.toPlatform[1] : stop.platform;
    addVisorTarget("station-"+stop.id,stop.station,stop.id,point,surface(...point),stop.yaw,2,"station");
  }
  const ticketTarget={id:"station-ticket",name:"领取方块车票",zone:home.id,kind:"ticket",position:stationWelcome.ticket};
  let activeVisorTarget;
  const back = get("activity-back"), loading = get("activity-loading");
  let activeTrial, trialGame, boarding, trialReturn;
  const ease = n => n * n * (3 - 2 * n);

  function boardingCamera() {
    const seat = camera();
    const t = ease(clamp((boarding.ride - .5) / 1.45, 0, 1));
    if (!t || boarding.reduced) return seat;
    const {position:[x,y,z], yaw} = trainPoint(trainOffset);
    const forwardX = Math.sin(yaw), forwardZ = -Math.cos(yaw);
    // Swing out of the cab and frame the nose from the platform side.
    const eye = [
      seat.eye[0] + (x + forwardX*10 - forwardZ*4.5 - seat.eye[0])*t,
      seat.eye[1] + (y + 3.4 - seat.eye[1])*t,
      seat.eye[2] + (z + forwardZ*10 + forwardX*4.5 - seat.eye[2])*t
    ];
    const aim = Math.atan2(-forwardX*6 + forwardZ*4.5, forwardZ*6 + forwardX*4.5);
    const arc = Math.atan2(Math.sin(aim-seat.yaw), Math.cos(aim-seat.yaw));
    return {eye, yaw:seat.yaw + arc*t, pitch:seat.pitch + (-.18-seat.pitch)*t};
  }

  function advanceBoarding(dt) {
    boarding.ride += dt;
    const hold = boarding.reduced ? .16 : 2;
    if (!boarding.ready || boarding.ride < hold) {
      loading.hidden = boarding.ready || boarding.ride < 3;
      return;
    }
    boarding.reveal = Math.min(1, boarding.reveal + dt / (boarding.reduced ? .28 : 2.25));
    const t = boarding.reveal;
    const mix = ease(clamp(t / .55, 0, 1));
    activity.style.setProperty("--board-mix", String(mix));
    trialGame.reveal(boarding.reduced ? 1 : ease(clamp((t - .18) / .82, 0, 1)));
    if (t === 1) {
      boarding = null;
      activity.classList.remove("boarding");
      document.body.classList.remove("boarding-trial");
      back.textContent = "返回站台";
      back.setAttribute("aria-label","返回上车站台");
      ParkMusic.suspend(true);
      resetTiming();
      trialGame.play();
    }
  }

  function nearStationPlatform(radius = stationTrial.radius) {
    return started && mode === "walk" && Math.abs(walkFloor - stationTrial.floor) < 1.5 &&
      distance(stationTrial.station.view, [player.x, player.z]) <= radius;
  }

  function nearTrial(radius) {
    return wearingGlasses && nearStationPlatform(radius);
  }

  const trialEntries = [
    {button:trialButton, nearby:() => nearTrial()},
    {button:gardenButton, nearby:() => nearLandmark(gardenTrial)},
    {button:cfButton, nearby:() => nearLandmark(cfTrial)},
    {button:rainButton, nearby:() => nearLandmark(rainTrial)},
    {button:bridgeButton, nearby:() => nearLandmark(bridgeTrial)},
    {button:monsterButton, nearby:() => nearLandmark(monsterTrial)},
    {button:royaleButton, nearby:() => nearLandmark(royaleTrial)},
    {button:mineButton, nearby:() => nearLandmark(mineTrial)},
    ...pixelTrials.map(trial => ({button:trial.button, nearby:() => nearLandmark(trial)})),
    {button:sakuraButton, nearby:nearbySakura},
    {button:liftButton, nearby:nearbyLift},
    {button:kartButton, nearby:() => nearLandmark(kartTrial)}
  ];
  function updateTrialButtons() {
    if(!nearbyLift())liftSign.hidden=true;
    const site=nearbyExpoRide();
    expoBoard.hidden=!site;
    if(site && expoBoard.dataset.site!==site.id){
      expoBoard.dataset.site=site.id;
      get("expo-site").textContent=site.viewpoint.name;
      get("expo-action").textContent=site.kind==="balloon" ? "乘热气球升空" : "乘船游湖";
    }
    stationRideButton.hidden = !nearStationPlatform();
    for (const entry of trialEntries) entry.button.hidden = !entry.nearby();
  }

  const flagMotion=matchMedia("(prefers-reduced-motion: reduce)");
  let besideTrial=false, rippleStartSeconds=-Infinity;
  function trialFlagPulse() {
    const near=nearTrial(stationTrial.radius+(besideTrial ? 1.5 : 0));
    if(near && !besideTrial) rippleStartSeconds=time;
    besideTrial=near;
    if(flagMotion.matches) return -1;
    const progress=(time-rippleStartSeconds)/1.35;
    return near && progress<1 ? Math.sin(Math.PI*progress) : 0;
  }

  function finishTrial(result = {status: 'exit'}) {
    if (!activeTrial) return;
    const keepRiding = !!boarding;
    if (wearingGlasses && !keepRiding && trialGame && result.status !== 'error') welcomeTrainPlayed = true;
    boarding = null;
    activeTrial.abort();
    activeTrial = trialGame = null;
    activity.close();
    activity.classList.remove("boarding");
    document.body.classList.remove("boarding-trial");
    clearInput();
    resetTiming();
    ParkMusic.suspend(false);
    if (!keepRiding) {
      currentStop=trialReturn.station;
      Object.assign(player,trialReturn.pose);
      walkFloor=trialReturn.floor;walkHeight=trialReturn.height;landmark=trialReturn.landmark;
      setMode("walk");
    }
    trialReturn=null;
    if (result.status === 'error') controls.textContent = '小游戏载入失败，列车将继续游览。';
    if (result.status === 'completed') controls.textContent = '方块小火车 · 本次得分 ' + result.score;
    if (!keepRiding && nearTrial()) { trialButton.hidden=false;trialButton.focus(); }
    else if (keepRiding) modeAction.focus();
    else canvas.focus();
  }

  async function beginBoardingTrial() {
    const controller = activeTrial = new AbortController();
    const {signal} = controller;
    boarding = {ride:0, reveal:0, ready:false, reduced:matchMedia("(prefers-reduced-motion: reduce)").matches};
    loading.hidden = true;
    back.textContent = "继续乘车游览";
    back.setAttribute("aria-label","继续乘车游览");
    activity.style.setProperty("--board-mix", "0");
    activity.classList.add("boarding");
    document.body.classList.add("boarding-trial");
    activity.showModal();
    try {
      const entry = await stationTrial.load();
      if (signal.aborted) return;
      trialGame = entry.start({
        host: {surface:get("activity-surface"), sound:window.PlayloopAudio,
          ready() { boarding.ready = true; loading.hidden = true; }},
        level: currentStop.id, signal,
        finish: result => { if (!signal.aborted) finishTrial(result); }
      });
    } catch {
      if (!signal.aborted) finishTrial({status:'error'});
    }
  }
  bindTourAction(trialButton,() => {
    if (!tourInputBlocked() && nearTrial()) boardTrain(home,true);
  });
  bindTourAction(stationRideButton,() => {
    if (!tourInputBlocked() && nearStationPlatform()) boardTrain(home);
  });
  bindTourAction(back,() => finishTrial(trialGame?.result()));
  activity.addEventListener("cancel", event => { event.preventDefault(); finishTrial(trialGame?.result()); });
  window.addEventListener("pagehide", () => finishTrial());

  const hunt = get("hunt"), huntButton = get("hunt-button"), collectButton = get("collect-treasure");
  const treasures = [
    [683,619,"彩虹桥纪念章"],
    [485.5,654,"星塔纪念章"],
    [1150,616,"贝壳纪念章"]
  ].map(([mapX,mapZ,name],index) => {
    const [x,z] = mapPoint([mapX,mapZ]);
    return {id:index+1, name, position:[x,surface(x,z)+.035,z], yaw:.32};
  });
  const huntKey = "lianqiu-photo-hunt-v1";
  let clue, found = new Set();

  function restoreHunt() {
    try {
      const saved = JSON.parse(localStorage.getItem(huntKey));
      const target = treasures.find(t => t.id === saved?.clue);
      if (target && Array.isArray(saved.found)) {
        clue = target;
        found = new Set(saved.found.filter(id => treasures.some(t => t.id === id)));
      }
    } catch {}
    updateHuntButton();
  }

  function updateHuntButton() {
    huntButton.querySelector("span").textContent = !clue ? "寻宝" : found.has(clue.id) ? "寻宝手记" : "藏宝照片";
  }

  function saveHunt() {
    try { localStorage.setItem(huntKey,JSON.stringify({clue:clue.id,found:[...found]})); } catch {}
    updateHuntButton();
  }

  function nextClue() {
    if (found.size === treasures.length) found.clear();
    const remaining = treasures.filter(t => !found.has(t.id) && t !== clue);
    clue = remaining[Math.floor(Math.random()*remaining.length)];
    saveHunt();
  }

  function showClue() {
    if (wearingGlasses || (!hunt.open && tourInputBlocked())) return;
    if (!clue) nextClue();
    const collected = found.has(clue.id), complete = found.size === treasures.length;
    get("hunt-title").textContent = collected ? "寻得" + clue.name : "藏宝照片";
    get("hunt-count").textContent = "已寻得 " + found.size + " / " + treasures.length;
    get("hunt-photo").src = "./assets/clues/print-" + clue.id + ".jpg";
    get("hunt-note").textContent = complete ? "三枚园区纪念章，集齐了！" : collected ? "宝箱里的纪念章已收入手记。" : "认出照片里的风景，步行到宝箱旁拾取纪念章。";
    get("hunt-action").textContent = complete ? "再玩一轮" : collected ? "领取下一张照片" : "收起照片";
    if (!hunt.open) {
      closeChat();
      closeMore();
      suspendInput();
      hunt.showModal();
    }
  }

  function visibleTreasure(glasses=wearingGlasses) {
    return !glasses && clue && !found.has(clue.id) ? clue : null;
  }

  function canCollect() {
    const treasure = visibleTreasure();
    if (mode !== "walk" || !treasure) return false;
    const [x,y,z] = treasure.position;
    return Math.hypot(player.x-x,player.z-z) <= 2.6 && Math.abs(walkFloor-y) < .9;
  }

  huntButton.addEventListener("click",() => { closeMore(); showClue(); });
  get("close-hunt").addEventListener("click",() => hunt.close());
  get("hunt-action").addEventListener("click",() => {
    if (!found.has(clue.id)) { hunt.close(); return; }
    nextClue();
    showClue();
  });
  collectButton.addEventListener("click",() => {
    if (!canCollect() || tourInputBlocked()) return;
    found.add(clue.id);
    collectButton.hidden = true;
    saveHunt();
    showClue();
  });
  hunt.addEventListener("close",() => { resetTiming(); (moreButton.hidden ? canvas : moreButton).focus(); });

  function disconnectPark() {
    ++onlineGeneration;
    if (park) closingPark = Promise.resolve(park.stop());
    park = null;
    closeChat();
    chatLog.replaceChildren();
    messageInput.value = "";
    chatNotice("");
    delete chatButton.dataset.unread;
    chat.hidden = chatButton.hidden = namesCanvas.hidden = true;
    get("presence").hidden = true;
    get("visitor-key").hidden = true;
  }

  function visitorPose() {
    if (vehicle) return [vehicle.x,vehicle.y,vehicle.z,vehicle.yaw];
    if (expoRide) return expoRules.passengerPose(expoRide);
    if (mode === "ride") {
      const { eye: [x,y,z], yaw } = camera();
      return [x,y-1.7,z,yaw];
    }
    return [player.x,feetY(),player.z,player.yaw];
  }

  function spreadAtEntrance(visitors = []) {
    const occupied = (x,z) => visitors.some(({position:p}) =>
      Math.hypot(p[0]-x,p[2]-z) < 1 && Math.abs(p[1]-walkFloor) < 1);
    if (visitors.length && !occupied(player.x,player.z)) return;
    const angle = Math.random()*2*Math.PI;
    for (let i=0; i<12; i++) {
      const a = angle + i*Math.PI/6;
      const x = startView.view[0] + 3.8*Math.sin(a), z = startView.view[1] + 3.8*Math.cos(a);
      const floor = landingFloor(x,z);
      if (floor === null || Math.abs(floor-walkFloor) > .6 || occupied(x,z)) continue;
      player.x=x; player.z=z;
      player.yaw=Math.atan2(startView.target[0]-x,z-startView.target[1]);
      walkFloor=floor; walkHeight=floor+1.7;
      break;
    }
  }

  async function connectPark(arrival) {
    disconnectPark();
    const generation = onlineGeneration;
    get("presence").hidden = false;
    retryButton.hidden = true;
    const update = (message, retry = false, error) => {
      if (generation !== onlineGeneration) return;
      const code = Number(error?.code || error?.status);
      get("online-count").textContent = message + (code ? "（" + code + "）" : "");
      retryButton.hidden = !retry;
      get("visitor-key").hidden = retry;
      if (retry) {
        closeChat();
        chat.hidden = chatButton.hidden = namesCanvas.hidden = true;
      }
    };
    update("正在连接园区…");
    try {
      const [{ OnlinePark }] = await Promise.all([import("../multiplayer/park.js?vehicles=1"), closingPark]);
      if (generation !== onlineGeneration) return;
      park = new OnlinePark({
        pose: visitorPose, status: update, name: nameInput.value.trim() || suggestedName,
        onChat: appendMessage, onChatError: chatNotice,
        onArrival: visitors => {
          if (visitors.length && arrival && mode === "walk" && !tourInputBlocked() &&
              visitorPose().every((n,i) => n === arrival[i])) spreadAtEntrance(visitors);
        },
      });
      park.setTourVehicle(vehicle?.kind);
      await park.start();
      if (generation === onlineGeneration && park.ready && !park.closed) {
        if (!kartRun) chat.hidden = chatButton.hidden = namesCanvas.hidden = false;
        nameInput.value = park.name;
        try { localStorage.setItem(visitorNameKey, park.name); } catch {}
      }
    } catch (error) {
      if (generation !== onlineGeneration) return;
      if (park) closingPark = Promise.resolve(park.stop());
      update(error.status === 401 ? "暂时无法获取游客凭证" : "暂时无法联机", true, error);
    }
  }

  let settings,backend,requestId=0,preference="auto";
  let tourViewDistancePreset = "max";
  let virtualViewDistancePreset = "medium";
  let flightTest,flightTestControls;
  const qualityNames={high:"高画质",balanced:"均衡",low:"流畅"};
  try {preference=localStorage.getItem("lianqiu-tour-quality")||"auto";} catch {}
  try {
    const savedTour = localStorage.getItem(tourViewDistanceKey);
    if (Object.hasOwn(viewDistancePresets,savedTour)) tourViewDistancePreset = savedTour;
    const savedVirtual = localStorage.getItem(virtualViewDistanceKey);
    if (Object.hasOwn(viewDistancePresets,savedVirtual)) virtualViewDistancePreset = savedVirtual;
  } catch {}
  function selectFrameRate(value) {
    const rate = frameRateButtons.some(button => button.dataset.frameRate === value)
      ? Number(value) : touchInput.matches ? 45 : 0;
    frameIntervalMs = rate ? 1000 / rate : 0;
    stillSinceMs = undefined;
    nextFrameMs = 0;
    get("frame-rate-value").textContent = rate ? rate + " 帧/秒" : "不限";
    for (const button of frameRateButtons) {
      button.setAttribute("aria-pressed",String(button.dataset.frameRate === String(rate)));
    }
  }
  let savedFrameRate;
  try { savedFrameRate = localStorage.getItem(frameRateKey); } catch {}
  selectFrameRate(savedFrameRate);
  frameRateOptions.addEventListener("click",event => {
    const button = event.target.closest("[data-frame-rate]");
    if (!button) return;
    selectFrameRate(button.dataset.frameRate);
    try { localStorage.setItem(frameRateKey,button.dataset.frameRate); } catch {}
  });
  function updateQuality(){
    const selected=qualityOptions.find(option=>option.dataset.quality===settings.mode);
    get("quality-choice").textContent=selected.textContent;
    for(const option of qualityOptions){
      if(option.dataset.quality==="ray"){
        option.hidden=!settings.supportsUltra;
        option.title=settings.supportsRayTracing?"屏幕空间光线追踪 · 湖面反射与接触阴影":"高精度湖面倒影 · 更远的建筑与植被细节";
      }
      option.setAttribute("aria-pressed",String(option===selected));
    }
    qualityLabel.textContent=backend+(settings.mode==="auto"?" · "+qualityNames[settings.level]:"");
  }
  function resetTiming(){
    previous=0;nextFrameMs=0;renderer?.reset();
    stillSinceMs=lastTourView=undefined;
    renderer?.profile?.reset();
    districtBlend.reset();
  }
  function closeQualityMenu(){qualityMenu.hidden=true;qualitySelect.setAttribute("aria-expanded","false");}
  function closeMore(restoreFocus = false) {
    for (const [button,panel] of [[moreButton,morePanel],[vehicleButton,vehiclePanel]]) {
      if (panel.hidden) continue;
      panel.hidden = true;
      button.setAttribute("aria-expanded","false");
      if (restoreFocus) button.focus();
    }
  }
  function closeSettings(restoreFocus = false) {
    if (settingsPanel.hidden) return;
    closeQualityMenu();
    settingsPanel.hidden = true;
    settingsButton.setAttribute("aria-expanded","false");
    if (restoreFocus) settingsButton.focus();
  }
  for (const [button,panel,close] of [
    [moreButton,morePanel,closeMore],
    [vehicleButton,vehiclePanel,closeMore],
    [settingsButton,settingsPanel,closeSettings]
  ]) {
    button.addEventListener("click", () => {
      if (!panel.hidden) { close(true); return; }
      closeMore();
      closeSettings();
      closeChat();
      suspendInput();
      if (panel === settingsPanel) updateViewDistance();
      if (panel === vehiclePanel) get("vehicle-warning").hidden = true;
      panel.hidden = false;
      panel.scrollTop = 0;
      button.setAttribute("aria-expanded","true");
    });
    const dismissOutside = event => {
      if (!panel.hidden && !button.contains(event.target) && !panel.contains(event.target)) close();
    };
    document.addEventListener("pointerdown",dismissOutside);
    document.addEventListener("focusin",dismissOutside);
  }
  document.addEventListener("pointerdown",event => {
    if (!chatButton.contains(event.target) && !chat.contains(event.target)) closeChat();
  });
  document.addEventListener("keydown",event => {
    if (event.key !== "Escape" || (morePanel.hidden && vehiclePanel.hidden && settingsPanel.hidden)) return;
    event.preventDefault();
    event.stopPropagation();
    if (settingsPanel.hidden) closeMore(true);
    else if (qualityMenu.hidden) closeSettings(true);
    else { closeQualityMenu(); qualitySelect.focus(); }
  });
  qualitySelect.addEventListener("click",()=>{
    qualityMenu.hidden=!qualityMenu.hidden;
    qualitySelect.setAttribute("aria-expanded",String(!qualityMenu.hidden));
  });
  qualityMenu.addEventListener("click",e=>{
    const option=e.target.closest("[data-quality]");
    if(!option || !settings)return;
    preference=option.dataset.quality;settings.select(preference);
    try{localStorage.setItem("lianqiu-tour-quality",preference);}catch{}
    resetTiming();updateQuality();closeQualityMenu();qualitySelect.focus();
  });
  function activeViewDistancePreset() {
    return wearingGlasses ? virtualViewDistancePreset : tourViewDistancePreset;
  }
  function cameraFocusDistance() {
    return mode === "aerial" ? orbit.distance : expoRide?.site.focusDistance;
  }
  function currentViewDistance() {
    const distanceMeters = viewDistancePresets[activeViewDistancePreset()];
    const focusDistance = cameraFocusDistance();
    if (!focusDistance || distanceMeters === undefined) return distanceMeters;
    // Keep the orbit target or the balloon's clock tower in view without changing the saved range.
    const clearDistanceMeters = Math.ceil(focusDistance / .75 / 10) * 10;
    return Math.min(LakeRender.defaultFar,clearDistanceMeters + distanceMeters);
  }
  function updateViewDistance() {
    const activePreset = activeViewDistancePreset();
    const distanceMeters = currentViewDistance();
    viewDistanceValue.textContent = distanceMeters === undefined ? "全景" : distanceMeters + " 米";
    for (const button of viewDistanceButtons) {
      button.setAttribute("aria-pressed",String(button.dataset.viewDistance === activePreset));
    }
  }
  viewDistanceOptions.addEventListener("click",event => {
    const preset = event.target.closest("[data-view-distance]")?.dataset.viewDistance;
    if (!Object.hasOwn(viewDistancePresets,preset) || preset === activeViewDistancePreset()) return;
    if (wearingGlasses) virtualViewDistancePreset = preset;
    else tourViewDistancePreset = preset;
    const storageKey = wearingGlasses ? virtualViewDistanceKey : tourViewDistanceKey;
    try {localStorage.setItem(storageKey,preset);} catch {}
    updateViewDistance();
    resetTiming();
  });
  updateViewDistance();
  function poses(){
    const view={...(boarding ? boardingCamera() : camera()),far:currentViewDistance(),glasses:wearingGlasses && !boarding,
      focusDistance:cameraFocusDistance(),welcomeTrail:scenic ? "scenic" : welcomeTrail()};
    return [view,[0,1,2,3].map(i=>trainPoint(trainOffset-i*11.65)),time,park?.visitors(),visibleTreasure(),trialFlagPulse()];
  }
  function finishFlightTest(message,results){
    if(!flightTest)return;
    const {inert,hidden,focus}=flightTest;
    flightTest=null;
    for(const element of inert)element.inert=false;
    for(const element of hidden)element.hidden=false;
    resetTiming();suspendInput();
    flightTestControls.show(message,false,results);
    focus?.focus({preventScroll:true});
  }
  function toggleFlightTest(create){
    if(flightTest){finishFlightTest("固定航线已取消");return;}
    if(contextLost || boarding || landmarkRun || !visor.hidden){
      flightTestControls.show("等当前操作结束后再开始");return;
    }
    const high=LakeRender.controller(backend,"high",touchInput.matches);
    const run=create({mapPoint,trainPoint,size:high.size(get("scene")),tier:high.tier,timeSeconds:time,far:currentViewDistance()});
    const inert=[canvas,hud,get("map-button").closest("header")].filter(element=>!element.inert);
    const hidden=[intro,namesCanvas].filter(element=>!element.hidden);
    flightTest={run,inert,hidden,focus:document.activeElement};
    closeMore();closeSettings();closeChat();suspendInput();
    for(const element of inert)element.inert=true;
    for(const element of hidden)element.hidden=true;
    flightTestControls.show("准备固定航线",true);
  }
  function renderFlightTest(now,profile){
    if(!flightTest)return false;
    try{
      profile.beginFrame(now);
      const {run}=flightTest,next=run.step(now);
      if(!next){finishFlightTest("固定航线测试完成",run.results);return false;}
      if(next.changed){renderer.reset();profile.reset();}
      const message=`${next.index+1}/${next.total} ${next.name} · ${next.measuring?"采集":"预热"}`;
      if(message!==flightTest.message){flightTest.message=message;flightTestControls.show(message,true);}
      renderer.frame(...next.args);
      profile.endFrame(next.observer);
      return true;
    }catch(error){
      console.error(error);
      finishFlightTest("固定航线测试中断");
      return false;
    }
  }
  async function initialize(recovering=false,preferGL=false){
    const id=++requestId;
    campusViewLost?.();
    finishFlightTest("渲染设备已重置，固定航线已取消");
    cancelVisor();
    contextLost=true;cancelAnimationFrame(animation);suspendInput();
    closeMore();closeSettings();qualitySelect.disabled=true;startButton.disabled=true;onlineButton.disabled=true;
    const loadingCard=get("loading-card"), loadingDetail=get("loading-detail");
    loadingCard.hidden=false;
    loadingCard.classList.remove("loading-error");
    status.textContent=recovering?"正在恢复三维画面…":"正在准备园区…";
    loadingDetail.textContent="首次进入需要一点时间，请稍候";
    if(preview)window.PlayloopPreview={ready:false};
    renderer?.dispose();renderer=null;
    try {
      // Allow the loading state to paint before building the campus on the main thread.
      await new Promise(resolve=>setTimeout(resolve,0));
      if(id!==requestId)return;
      const [{addWelcomeMarks,buildStationWelcomeModels},{buildVirtualLandmarks,visibleLabels,projectGateSign},{createVisorDisplay,createVisorLabels},{createSunglassesTransition},rides,rules,art,sounds,{loadParkTextures}]=await Promise.all([
        import("./welcome-marks.js?v=hologram-2"),import("./virtual-world.js?v=expo-rides-2"),import("./virtual-visor.js?v=scenic-1"),import("./sunglasses.js"),
        import("./expo-rides.js"),
        import("./tour-vehicles.js?v=4"),import("./vehicle-models.js?v=3"),import("./vehicle-audio.js"),
        import("./park-textures.js?v=1")]);
      if(id!==requestId)return;
      // Decode textures while the browser compiles shaders and we build the campus.
      let paintings=loadParkTextures();
      expoRules=rides;
      vehicleRules=rules;
      vehicleArt=art;
      startVehicleAudio=sounds.startVehicleAudio;
      sunglasses=createSunglassesTransition(visorReality,get("visor-sweep"),get("visor-prop"));
      // Start building once the backend has submitted its shaders. A WebGPU
      // fallback reuses the same geometry and never repeats the atlas work.
      let prepared,visorModels;
      const campus={garden:true,pixelClouds:true,load:()=>prepared??=buildScene()};
      async function buildScene(){
        // Give the browser a chance to dispatch the pending compilation jobs.
        await new Promise(resolve=>setTimeout(resolve,0));
        if(id!==requestId)throw new DOMException("Tour replaced","AbortError");
        let scene=Campus.build({alternateTown:true,partition:true});
        scene.welcomeTrails={train:new Lake3D.Mesh(48)};
        addWelcomeMarks(scene.virtualMarks,scene.welcomeTrails,Campus);
        landmarkLabels=buildVirtualLandmarks(scene.virtualMarks,Campus,visorTargets);
        visorModels={...buildStationWelcomeModels(Lake3D.Mesh),...buildPixelVillagerModels(Lake3D.Mesh)};
        selectLabels=visibleLabels;drawGateSign=projectGateSign;
        drawVisorLabels=createVisorLabels(get("visor-overlay"),landmarkLabels);
        visorDisplay=createVisorDisplay(Campus,visorTargets,get("visor-map"));
        const plants=scene.plants;
        scene=LakeRender.prepare(scene);
        monsterTrees=new Set();
        for(const layer of [scene.solid,scene.town.virtual]){
          for(const cell of layer)if(cell.part?.startsWith("t"))monsterTrees.add(cell.part);
        }
        for(const stream of [scene.plants,scene.festival,scene.garden,scene.virtualTrees]){
          for(const group of stream?.groups??[])for(const cell of group.cells){
            if(cell.parts && !cell.realOnly)for(const key of cell.parts)monsterTrees.add(key);
          }
        }
        const {city,portrait,...textures}=await paintings;
        paintings=null;
        if(id!==requestId)throw new DOMException("Tour replaced","AbortError");
        Object.assign(scene,textures);
        scene.cityAtlas=city?CyberDistrict.waterfrontAtlas(city,portrait):null;
        saveDistrictSources(scene,plants);
        const {solid,canopy,distantCanopy,water}=scene;
        royaleCampusGeometry={solid:solid.concat(scene.town.real),canopy,distantCanopy,water,plants:scene.plants};
        status.textContent="正在点亮三维场景…";
        loadingDetail.textContent="正在准备画面，即将进入";
        return scene;
      }
      const debug=debugEnabled?await import("./render-debug.js?v=5"):null;
      if(id!==requestId)return;
      for(const name of (preferGL||!navigator.gpu?["WebGL 2"]:["WebGPU","WebGL 2"])){
        let candidate;
        try {
          const target=document.createElement("canvas");target.id="scene";get("scene").replaceWith(target);
          // Only a successful first frame commits the preset. Device recovery
          // keeps it even if the renderer falls back to a different backend.
          const local=LakeRender.controller(name,preference,settings?.coarse??touchInput.matches,
            matchMedia("(any-pointer:fine)").matches,settings?.autoLevel);
          const lost=()=>{
            if(id===requestId&&renderer===candidate)initialize(true,name==="WebGPU"&&recovering);
          };
          candidate=await (name==="WebGPU"?LakeGPU:LakeGL).create(target,campus,local,lost,debug);
          if(id!==requestId){candidate.dispose();return;}
          candidate.registerModels(visorModels);
          await candidate.firstFrame(...poses());
          if(id!==requestId){candidate.dispose();return;}
          if(kartModelsCache)candidate.registerModels(kartModelsCache);
          if(tourModels)candidate.registerModels(tourModels);
          renderer=candidate;settings=local;backend=name;
          prepared=visorModels=null;
          break;
        } catch(error){
          candidate?.dispose();
          if(id!==requestId)return;
          if(name==="WebGL 2")throw error;
          // A failure building the campus affects both backends.
          if(prepared)await prepared;
          if(id!==requestId)return;
          console.warn("WebGPU initialization:",error);
        }
      }
      resetTiming();updateQuality();contextLost=false;startButton.disabled=false;onlineButton.disabled=false;qualitySelect.disabled=false;
      flightTestControls=debug && !preview?renderer.profile.addFlightTest(()=>toggleFlightTest(debug.createFlightBenchmark)):null;
      status.textContent="";loadingCard.hidden=true;
      if(preview)previewReady();
      if(document.visibilityState==="visible")animation=requestAnimationFrame(frame);
    }catch(error){
      if(id!==requestId)return;
      disconnectPark();console.error(error);hud.hidden=true;get("intro").hidden=false;
      document.body.classList.remove("playing");
      status.textContent="无法绘制三维场景。请开启浏览器图形加速后重新载入。";
      loadingDetail.textContent="检查浏览器设置后，刷新页面重试。";
      loadingCard.classList.add("loading-error");
    }
  }

  function arrival(view) {
    return wearingGlasses && view.virtualArrival || view;
  }

  function place(stop,spot) {
    if (wearingGlasses ? spot?.eyeAltitude !== undefined && !spot.virtualOnly : spot?.virtualOnly) spot = undefined;
    landmark = spot;
    const view=arrival(spot || stop);
    [player.x,player.z] = view.view;
    player.yaw = view.yaw;
    player.pitch = view.pitch ?? -.012;
    walkFloor = walkingSurface(player.x,player.z);
    walkHeight = walkFloor + 1.7;
    currentStop = stop;
    if (view.platformView || view.showTrain) {
      trainOffset=stop.offset;
      wait=8;
    }
    if (spot?.eyeAltitude !== undefined) {
      const [x,z]=spot.target, horizontal=distance(spot.view,spot.target), targetY=spot.targetAltitude ?? 7;
      orbit.center=[x,targetY,z];
      orbit.distance=Math.hypot(horizontal,spot.eyeAltitude-targetY);
      orbit.initialDistance=orbit.distance;
      orbit.yaw=spot.yaw;
      orbit.pitch=Math.atan2(targetY-spot.eyeAltitude,horizontal);
      orbit.zoom=spot.zoom;
      setMode("aerial",true);
      return;
    }
    setMode("walk",true);
  }

  function cancelVisor() {
    if (visor.hidden) return;
    visor.hidden = true;
    delete visor.dataset.direction;
    delete visor.dataset.lensPreview;
    sweepStartedMs=undefined;
    sunglasses?.clear();
    glassesButton.disabled = false;
  }

  function nearStationEntrance() {
    return mode === "walk" && Math.abs(walkFloor-stationEntranceFloor)<1 &&
      distance([player.x,player.z],startView.view)<18;
  }

  function canCollectStationTicket() {
    const [x,,z]=stationWelcome.ticket;
    return wearingGlasses && mode === "walk" && !stationTicketClaimed && !tourInputBlocked() &&
      Math.abs(walkFloor-stationTicketFloor)<.65 && Math.hypot(player.x-x,player.z-z)<2.35;
  }

  function updateStationTicket() {
    stationTicketButton.hidden = !canCollectStationTicket();
  }

  function collectStationTicket() {
    if (!canCollectStationTicket()) return false;
    stationTicketClaimed = true;
    stationTicketClaimSeconds = time;
    updateStationTicket();
    updateWelcomeRoute();
    if (document.activeElement === stationTicketButton) canvas.focus();
    ParkMusic.playStationCue("ticket");
    return true;
  }

  function drawStationWelcome(virtual, objects) {
    const [doorX,doorZ]=stationWelcome.toPlatform[1];
    const nearby=virtual && mode==="walk" && Math.hypot(player.x-doorX,player.z-doorZ)<38 &&
      Math.abs(walkFloor-stationEntranceFloor)<5;
    if (!nearby) return;
    const {sign,ticket,yaw}=stationWelcome;
    const motion=!flagMotion.matches, elapsed=time-stationTicketClaimSeconds;
    const ticketFlying=motion && elapsed<.82;
    if(!welcomeTrainPlayed)objects.push({model:stationTicketClaimed && !ticketFlying ? "c6-station-sign-claimed" : "c6-station-sign",
      id:"c6-sign", position:sign, yaw});
    if (!stationTicketClaimed || ticketFlying) {
      const bob=motion ? Math.sin(time*3.4)*.10 : 0;
      let position=[ticket[0],ticket[1]+bob,ticket[2]];
      if (ticketFlying) {
        const progress=elapsed/.82, travel=progress*progress;
        position=position.map((value,i)=>value+(sign[i]-value)*travel);
        position[1]+=Math.sin(progress*Math.PI)*.67;
      }
      objects.push({model:"c6-station-ticket",id:"c6-ticket",position,yaw:yaw+(motion ? time*1.65 : .17)});
    }
  }

  function setVisibleDistrict(zone,announce) {
    announcedDistrict = stops.find(stop => stop.id === zone);
    pendingDistrict = undefined;
    pendingDistrictSeconds = 0;
    document.body.classList.toggle("festival-visor",zone === "D");
    mapTime = -1;
    const notice = get("district-notice");
    notice.hidden = !announce;
    districtNoticeSeconds = announce ? 3 : 0;
    if (announce) {
      const name = announcedDistrict.virtualName || announcedDistrict.name;
      notice.textContent = `进入 ${zone} 区 · ${name.split(" · ")[0]}`;
    }
  }

  function resetDistrictNotice() {
    districtBlend.reset();
    setVisibleDistrict(wearingGlasses ? LakeRender.districtAt({...camera(),glasses:true}) : null,false);
  }

  function setGlasses(enabled) {
    if(scenic)setScenic(false);
    wearingGlasses = enabled;
    if (vehicle?.kind === "astra") vehicle.y = vehicleTerrain.driveFloor(vehicle.x,vehicle.z,vehicle.y);
    if (vehicle?.kind === "parachute") vehicle.landing = null;
    scenicButton.hidden = !enabled;
    if(!enabled && mode==="walk" && Campus.harborFloor(player.x,player.z,walkFloor)!==undefined){
      const base=surface(player.x,player.z,walkFloor);
      if(base===null || Math.abs(base-walkFloor)>.62)landAt(camera());
      else {walkFloor=base;walkHeight=base+1.7;}
    }
    if (enabled) {
      closeMore();
      leaveAerial();
      landmark??=landmarkTrials.find(nearLandmark)?.viewpoint;
    }
    resetDistrictNotice();
    document.body.classList.toggle("virtual-world",enabled);
    if (!enabled && landmark?.virtualOnly) {leaveAerial();landmark = undefined;}
    glassesButton.dataset.active = String(enabled);
    glassesButton.setAttribute("aria-pressed",String(enabled));
    glassesLabel.textContent = enabled ? "退出虚拟世界" : "进入虚拟世界";
    updateViewDistance();
    renderer?.reset();
    updateWorldActions();
    updateTrialButtons();
    updateCard();
  }

  function toggleGlasses() {
    if (tourInputBlocked() || preview) return;
    if (expoRide) leaveExpoRide();
    const enabled = !wearingGlasses;
    if (vehicle?.kind === "astra") {
      const floor = vehicleTerrain.driveFloor(vehicle.x,vehicle.z,vehicle.y,enabled);
      if (floor === null || Math.abs(floor-vehicle.y)>.62) {
        vehicle.switchBlockedUntil = time+2;
        updateVehicleGauge();
        return;
      }
    }
    const station = enabled && nearStationEntrance();
    suspendInput();
    if (station) {
      ParkMusic.playStationCue("visor");
    }
    if (flagMotion.matches) {
      setGlasses(enabled);
      canvas.focus();
      return;
    }
    visor.dataset.direction = enabled ? "enter" : "exit";
    visor.dataset.lensPreview = "pending";
    visor.hidden = false;
    updateStationTicket();
    glassesButton.disabled = true;
  }

  function advanceSunglasses(now,phase,entering) {
    if (phase==="pending") {
      if (sunglasses?.capture(get("scene"))) {
        visor.dataset.lensPreview="captured";
        return;
      }
    } else {
      visor.dataset.lensPreview="true";
      sweepStartedMs??=now;
      const progress=Math.min(1,(now-sweepStartedMs)/(entering ? 1100 : 760));
      sunglasses.draw(entering ? progress : 1-progress,entering);
      if (progress<1) return;
    }
    setGlasses(entering);
    cancelVisor();
    updateStationTicket();
    canvas.focus();
  }

  function startTour(online) {
    started = true;
    ParkMusic.start();
    restoreHunt();
    intro.hidden = true;
    hud.hidden = false;
    get("place-details").open = false;
    document.body.classList.add("playing");
    place(home,startView);
    canvas.focus();
    if (online) {
      spreadAtEntrance();
      connectPark(visitorPose());
    }
  }

  function updateWorldActions() {
    updateTalkButton();
    huntButton.hidden = wearingGlasses;
    vehicleButton.hidden = mode !== "walk";
    moreButton.hidden = wearingGlasses || !!vehicle;
    aerialButton.hidden = wearingGlasses || mode === "aerial";
    expoCamera.hidden = !expoRide;
    collectButton.hidden = !canCollect();
    updateStationTicket();
  }

  function setMode(next,relocated = false) {
    if(scenic && next!==mode)setScenic(false);
    resetTiming();
    closeChat();
    lockRequest = null;
    walkLocked = false;
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    if (next !== mode && touchInput.matches) get("place-details").open = false;
    mode = next;
    if (next !== "expo") expoRide = null;
    if (vehicle) {
      if (next !== "vehicle") vehicle = null;
      if (!vehicle || vehicle.kind === "parachute") {
        vehicleAudio?.stop();
        vehicleAudio = undefined;
      }
      park?.setTourVehicle(vehicle?.kind);
    }
    if (relocated && wearingGlasses) resetDistrictNotice();
    updateViewDistance();
    jumpElapsedSeconds = null;
    clearInput();
    if (next !== "ride") exitAtNext = false;
    rideButton.hidden = next === "ride";
    updateWorldActions();
    updateTrialButtons();
    const returnFocus = next === "walk" && document.activeElement === modeAction;
    modeAction.hidden = next === "walk" || vehicle?.kind === "parachute";
    modeAction.disabled = false;
    get("vehicle-gauge").hidden = !vehicle;
    get("landmark-card").hidden = !!vehicle;
    get("go-view").disabled = !!vehicle;
    get("go-view-label").textContent = vehicle ? "步行时可前往" : "前往此处";
    if (returnFocus) canvas.focus();
    updateTouchControls();
    if (next === "walk") updateWalkControls();
    else controls.textContent = next === "aerial" ? "拖动环视 · 滚轮缩放" : "拖动观察窗外风景";
    updateCard();
    mapTime = -1;
  }

  function welcomeTrail() {
    if(!welcomeTrainPlayed)return "train";
  }

  function updateWelcomeRoute(cam) {
    welcomeCard.hidden=!wearingGlasses || scenic || !!vehicle;
    if(welcomeCard.hidden){activeVisorTarget=undefined;return;}
    const {eye,yaw}=cam || camera(), [x,,z]=eye;
    const write=(id,value)=>{const el=get(id);if(el.textContent!==value)el.textContent=value;};
    if(expoRide){
      activeVisorTarget=undefined;
      welcomeCard.dataset.destination="expo";
      const [phase,value]=expoRules.progress(expoRide);
      write("welcome-destination",phase);
      write("welcome-distance",value);
      write("welcome-direction","拖动环视 · 行程结束后自动返回");
      return;
    }
    // An observation point is often across the lake from the subject. Use its
    // name instead of directing visitors to an unrelated activity below them.
    if(mode!=="walk"){
      const riding=mode==="ride";
      const area=riding ? (wait>0 ? currentStop : nextStation) : landmark;
      activeVisorTarget=undefined;
      welcomeCard.dataset.destination="explore";
      write("welcome-destination",riding ? area.station : area?.virtualName || area?.name || "练秋湖");
      write("welcome-distance",riding ? (wait>0 ? "停靠中" : "下一站") : "观景");
      write("welcome-direction","");
      return;
    }
    const meters=({position:p})=>Math.hypot(x-p[0],walkFloor-p[1],z-p[2]);
    const stationDistance=distance([x,z],stationWelcome.toPlatform[1]), stage=welcomeTrail();
    const goalId=landmark?.activityId || landmark?.guideTarget;
    let target, hint, destination;
    if(stage && !goalId && !nearbyLift() && stationDistance<48){
      destination=stage;
      if(stationTicketClaimed || nearTrial()){
        target=trainTarget;hint=stationTicketClaimed ? "车票已领取 · 沿青色导引下楼，到站台登车。" : "在站台选择方块小火车，开始试炼。";
      }else{
        target=ticketTarget;hint="沿青色导引进站，在楼梯口领取方块车票。";
      }
    }else{
      let best=Infinity;
      const forwardX=Math.sin(yaw), forwardZ=-Math.cos(yaw);
      for(const point of visorTargets){
        const d=meters(point);
        const [px,py,pz]=point.position;
        const arrived=d<=point.radius && Math.abs(walkFloor-py)<1;
        const facing=((px-x)*forwardX+(pz-z)*forwardZ)/Math.max(.1,d);
        const goal=point.id===goalId;
        if(!arrived && !goal && (d>Math.min(65,currentViewDistance()??65) || facing<.35))continue;
        // Actual entry prompts take priority over the selected map destination,
        // followed by nearby gates ahead. A small bias stabilizes close ties.
        const cost=(arrived ? d-200 : goal ? -100 : d+22*(1-facing))-(point===activeVisorTarget ? 2 : 0);
        if(cost<best){best=cost;target=point;}
      }
      if(!target){
        activeVisorTarget=undefined;
        welcomeCard.dataset.destination="explore";
        const area=landmark ? currentStop : announcedDistrict || currentStop;
        write("welcome-destination",landmark?.virtualName || landmark?.name || area.virtualName || area.station);
        write("welcome-distance",area.id+" 区");
        write("welcome-direction","");
        return;
      }
      destination=target.id;
      hint=target.kind==="station" ? "沿青色站牌前往车站。"
        : target.id==="orbital-lift" ? (nearbyLift() ? "点击指示牌前往太空电梯发射场。" : "前往南二门，步行靠近路旁的发射场指示牌。")
        : meters(target)<=target.radius && Math.abs(walkFloor-target.position[1])<1
          ? "" : target.kind==="ride" ? "走近后，点击热气球或汽船即可乘坐。"
          : target.id==="sakura-town" ? "沿花街前往描金牌楼，在门前进入灯会。" : "前往金色光环，在入口开始游玩。";
    }
    activeVisorTarget=target;
    welcomeCard.dataset.destination=destination;
    write("welcome-destination",target.name);
    write("welcome-distance",Math.round(meters(target))+" 米");
    write("welcome-direction",hint);
  }

  function updateCard() {
    updateWelcomeRoute();
    if (expoRide) {
      const {site,outside}=expoRide;
      const balloon=site.kind==="balloon";
      get("location-label").textContent=balloon ? "F 区 · 热气球" : "F 区 · 明轮汽船";
      get("location-name").textContent=site.viewpoint.name.split(" · ").at(-1);
      get("location-note").textContent=site.viewpoint.note;
      get("rail-trip").hidden=true;
      get("expo-camera-label").textContent=outside ? (balloon ? "吊篮视角" : "船头视角") : "跟随视角";
      controls.textContent="拖动环视 · V 切换视角 · E 或 Esc 提前返回";
      modeAction.textContent=balloon ? "回到地面" : "返回码头";
      return;
    }
    if (vehicle) {
      const car = vehicle.kind === "astra", heli = vehicle.kind === "helicopter";
      controls.textContent = car ? "W / S 前进倒车 · A / D 转向 · Shift 漂移 · 空格刹车 · E 下车" :
        heli ? "W / S 前后飞行 · A / D 转向 · 空格上升 · Q 下降 · E 跳伞" : "已开伞 · W / S 滑行 · A / D 转向 · 落地自动收伞";
      updateVehicleGauge();
      return;
    }
    const riding = mode === "ride";
    const stopped = riding && wait > 0;
    const view = riding && !stopped ? nextStation : currentStop;
    const detail = landmark && (mode === "walk" || (mode === "aerial" && landmark.eyeAltitude !== undefined)) ? landmark : view;
    get("location-label").textContent = riding
      ? (stopped ? "环湖小火车 · 停靠中" : currentStop.station + " → " + nextStation.station)
      : mode === "aerial" ? "空中导览" : view.id + " 区 · 步行导览";
    get("location-name").textContent = riding ? (stopped ? view.station : "下一站 · " + view.station)
      : (wearingGlasses && detail.virtualName) || detail.name;
    get("location-note").textContent = riding
      ? (stopped ? "本站可下车游览，列车稍后开往" + nextStation.station + "。" : exitAtNext ? "已预约在" + nextStation.station + "下车。" : railNotes[currentStop.id])
      : (wearingGlasses && detail.virtualNote) || detail.note;
    get("rail-trip").hidden = !riding;
    if (riding) get("rail-progress").value = stopped ? 0 : legProgress();
    modeAction.textContent = riding ? (stopped ? "在此下车" : exitAtNext ? "取消预约" : "下一站下车")
      : mode === "aerial" ? "回到地面" : "";
  }

  function boardExpoRide() {
    const site=nearbyExpoRide();
    if (!site || scenic || tourInputBlocked()) return;
    // Leave the walking pose, floor and selected landmark intact for the return.
    expoRide=expoRules.board(site);
    setMode("expo");
    canvas.focus();
  }

  function switchExpoCamera() {
    if (!expoRide || tourInputBlocked()) return;
    clearInput();
    expoRide.outside=!expoRide.outside;
    expoRide.look=expoRide.tilt=0;
    resetTiming();
    updateCard();
    canvas.focus();
  }

  function leaveExpoRide() {
    setMode("walk");
    canvas.focus();
  }

  function boardTrain(station, playTrial = false) {
    if (activeTrial || vehicle || expoRide) return;
    if (mode === "ride") {
      if (wait > 0) disembark();
      else {
        exitAtNext = !exitAtNext;
        updateCard();
      }
      return;
    }
    currentStop = station ?? nearest(mapPosition(),"rail");
    if (playTrial) trialReturn = {station:currentStop,pose:{...player},floor:walkFloor,height:walkHeight,landmark};
    landmark = undefined;
    trainOffset = currentStop.offset;
    nextStation = stops[(stops.indexOf(currentStop)+1) % stops.length];
    rideLook = 0;
    ridePitch = -.035;
    trainSpeed = 0;
    wait = playTrial ? .35 : 3;
    setMode("ride",true);
    if (playTrial) beginBoardingTrial();
  }

  function disembark() {
    const platformView=Campus.viewpoints.find(spot=>spot.zone===currentStop.id && spot.platformView);
    if (platformView) { place(currentStop,platformView); return; }
    if (currentStop.id === "A" || currentStop.id === "F") { place(currentStop); return; }
    const view = currentStop.platform;
    place(currentStop, {view, yaw: Math.atan2(currentStop.view[0]-view[0],view[1]-currentStop.view[1]),
      name:currentStop.station, note:"沿站台出站，可步行探索周边，也可以打开地图选择观景点。"});
  }

  function openAerial() {
    if (vehicle || wearingGlasses || tourInputBlocked()) return;
    if (mode === "ride") landAt(camera());
    orbit.yaw = -.42;
    orbit.pitch = -.96;
    orbit.center = [0,8,0];
    orbit.zoom = 1;
    orbit.distance = canvas.clientWidth < canvas.clientHeight ? 2050 : 1060;
    setMode("aerial");
    modeAction.focus();
  }

  function leaveAerial() {
    if (mode !== "aerial") return;
    if (landmark?.eyeAltitude !== undefined) landAt(camera());
    else setMode("walk");
  }

  function walkingSurface(x,z,fromHeight,virtual=wearingGlasses,clearanceMeters){
    const base=surface(x,z,fromHeight,clearanceMeters);
    const circuit=virtual ? Campus.harborFloor(x,z,fromHeight,clearanceMeters) : undefined;
    return circuit===undefined ? base : Math.max(base ?? -Infinity,circuit);
  }

  function landingFloor(x,z,fromHeight,margin=.35,virtual=wearingGlasses) {
    if (blocksSign(x,z,virtual) || insideMineMarker(x,z,virtual)) return null;
    if (Campus.floorBattleLobby.contains(x,z)) return null;
    if (virtual && (Campus.pixelTownBlocks(x,z,margin) || Campus.sakuraTownBlocks(x,z,margin) ||
        Campus.frontlineBlocks(x,z,margin))) return null;
    if (Math.abs(x) >= 807 || Math.abs(z) >= 294) return null;
    const floor=walkingSurface(x,z,fromHeight,virtual), building=buildingAt(x,z,margin,floor);
    return building && building.style !== "roof-garden" ? null : floor;
  }

  function findLanding(x,z,yaw) {
    const fallback = nearest([x,z]);
    let point = [x,z], floor = landingFloor(x,z);
    // Search outwards from the point below the camera when over water or a roof.
    const limit = distance(point,fallback.view);
    for (let radius = 2; floor === null && radius < limit; radius += radius < 20 ? 2 : 5) {
      for (let i = 0; i < 24; i++) {
        const angle = yaw + i*Math.PI/12;
        const candidate = [x+Math.sin(angle)*radius,z-Math.cos(angle)*radius];
        floor = landingFloor(...candidate);
        if (floor !== null) { point = candidate; break; }
      }
    }
    if (floor === null) { point = fallback.view; floor = surface(...point); }
    return {point,floor};
  }

  function landAt({eye, yaw, pitch}) {
    const {point,floor}=findLanding(clamp(eye[0],-806,806),clamp(eye[2],-293,293),yaw);
    resumeWalking(point,floor,yaw,pitch);
  }

  function resumeWalking(point,floor,yaw,pitch) {
    [player.x,player.z] = point;
    player.yaw = yaw;
    player.pitch = clamp(pitch,-1.15,1.05);
    walkFloor = floor;
    walkHeight = floor + 1.7;
    currentStop = nearest(point);
    landmark = undefined;
    setMode("walk");
  }

  const vehicleTerrain = {
    findLanding, landingFloor,
    wheelFloor:walkingSurface,
    driveFloor:(x,z,y,virtual) => landingFloor(x,z,y,1.1,virtual),
    flightFloor(x,z) {
      const floor = walkingSurface(x,z) ?? Math.max(0,ground(x,z));
      const building = buildingAt(x,z,1.2);
      return floor + (building && building.style !== "roof-garden" ? 30 : 5);
    }
  };

  function boardVehicle(kind) {
    closeMore();
    if (mode !== "walk" || tourInputBlocked() || scenic) return;
    const floor = kind === "astra" ? vehicleTerrain.driveFloor(player.x,player.z,walkFloor) : walkFloor;
    if (floor === null || Math.abs(floor-walkFloor) > .62) {
      vehicleButton.click();
      get("vehicle-warning").hidden = false;
      return;
    }
    ensureTourModels();
    vehicle = vehicleRules.board(kind,player,floor);
    landmark = undefined;
    setMode("vehicle");
    vehicleAudio = startVehicleAudio(vehicle,ParkMusic.openEffects());
    canvas.focus();
  }

  function leaveVehicle() {
    if (!vehicle || tourInputBlocked()) return;
    if (vehicle.kind === "helicopter") {
      vehicleRules.deployParachute(vehicle);
      setMode("vehicle");
      canvas.focus();
    } else if (vehicle.kind === "astra") {
      finishVehicle();
    }
  }

  function finishVehicle() {
    const {x,y,z,yaw}=vehicle;
    resumeWalking([x,z],y,yaw,-.055);
    canvas.focus();
  }

  function updateVehicleGauge() {
    const {kind,speed,x,y,z} = vehicle;
    const car = kind === "astra";
    const name = time < vehicle.switchBlockedUntil ? "请先驶离此处再切换" :
      car ? "ASTRA 63" : kind === "helicopter" ? "直升机 · 离地" : vehicle.landing ? "自动滑向陆地" : "降落伞 · 离地";
    const title = get("vehicle-name");
    if (title.textContent !== name) title.textContent = name;
    const value = car ? (speed < 0 ? "R " : "") + Math.round(Math.abs(speed)*3.6) + " km/h" :
      Math.max(0,Math.round(y-(walkingSurface(x,z) ?? 0))) + " m";
    const gauge = get("vehicle-value");
    if (gauge.textContent !== value) gauge.textContent = value;
    const label = car ? "下车" : "跳伞";
    if (modeAction.textContent !== label) modeAction.textContent = label;
  }

  function advanceVehicle(dt) {
    const held = key => Number(keys.has(key));
    const up = keys.has("Space") || vehiclePedals.has("vehicle-up");
    const down = keys.has("KeyQ") || vehiclePedals.has("vehicle-down");
    const input = {
      throttle:held("KeyW")+held("ArrowUp")-held("KeyS")-held("ArrowDown")-stick.y,
      turn:held("KeyD")+held("ArrowRight")-held("KeyA")-held("ArrowLeft")+stick.x,
      brake:keys.has("Space") || vehiclePedals.has("vehicle-brake"),
      drift:keys.has("ShiftLeft") || keys.has("ShiftRight") || vehiclePedals.has("vehicle-drift"),
      lift:Number(up)-Number(down), looking:!!drag
    };
    const landed = vehicleRules.advance(vehicle,dt,input,vehicleTerrain);
    vehicleAudio?.update(vehicle,input);
    if (landed) finishVehicle();
    else updateVehicleGauge();
  }

  function lockFailed(request) {
    if (!request || request !== lockRequest) return;
    lockRequest = null;
    updateWalkControls("拖动视角 · 点击画面重试锁定");
  }

  function requestViewLock() {
    if (lockRequest || findNearbyTable()) return;
    const request = {};
    lockRequest = request;
    try {
      canvas.requestPointerLock()?.catch(() => lockFailed(request));
    } catch {
      lockFailed(request);
    }
  }

  function lookAroundWalk(dx,dy) {
    stillSinceMs=undefined;
    player.yaw += dx*.005;
    player.pitch = clamp(player.pitch-dy*.004,-1.15,1.05);
  }

  function stepTo(x,z) {
    if (wearingGlasses && village.nearby(x,z,walkFloor,.85) && !village.nearby(player.x,player.z,walkFloor,.85)) return;
    if (insideMineMarker(x,z)) return;
    if(blocksSign(x,z) && !blocksSign(player.x,player.z))return;
    if (wearingGlasses && Campus.pixelTownBlocks(x,z,.35) && !Campus.pixelTownBlocks(player.x,player.z,.35)) return;
    if (wearingGlasses && Campus.sakuraTownBlocks(x,z,.35) && !Campus.sakuraTownBlocks(player.x,player.z,.35)) return;
    if (wearingGlasses && Campus.frontlineBlocks(x,z,.35) && !Campus.frontlineBlocks(player.x,player.z,.35)) return;
    if (Math.abs(x)>=807 || Math.abs(z)>=294) return;
    const lot=buildingAt(x,z,.35,walkFloor);
    if (lot && lot.style!=="roof-garden") return;
    const floor=walkingSurface(x,z,walkFloor,wearingGlasses,walkClearanceMeters);
    const reachY=jumpElapsedSeconds===null ? walkFloor+stepUpMeters : feetY();
    if (floor===null || floor>reachY || walkFloor-floor>jumpPeakMeters) return;
    player.x=x;
    player.z=z;
    walkFloor=floor;
    return true;
  }

  function jump() {
    if (mode !== "walk" || tourInputBlocked() || jumpElapsedSeconds !== null) return;
    jumpStartY = walkFloor;
    jumpElapsedSeconds = 0;
  }

  function feetY() {
    if (jumpElapsedSeconds === null) return walkFloor;
    // Keep the arc in world space when the ground changes under the player.
    const progress = jumpElapsedSeconds / jumpDurationSeconds;
    return Math.max(walkFloor,jumpStartY+4*jumpPeakMeters*progress*(1-progress));
  }

  function walkStride(dx,dz,dt) {
    if (jumpElapsedSeconds !== null) jumpElapsedSeconds += dt;
    if (dx || dz) {
      const moved = stepTo(player.x+dx,player.z+dz);
      // Try the full stride first, then slide along a blocked diagonal.
      if (!moved && dx && dz && !stepTo(player.x+dx,player.z)) stepTo(player.x,player.z+dz);
    }
    if (jumpElapsedSeconds !== null && jumpElapsedSeconds >= jumpDurationSeconds/2 && feetY() <= walkFloor) {
      jumpElapsedSeconds = null;
      walkHeight = walkFloor+1.7;
    }
  }

  function walk(dt) {
    const held = (key) => Number(keys.has(key));
    player.yaw += (held("ArrowRight")-held("ArrowLeft"))*dt*1.72;
    const forward = held("KeyW")+held("ArrowUp")-held("KeyS")-held("ArrowDown")-stick.y;
    const side = held("KeyD")-held("KeyA")+stick.x;
    const magnitude = Math.hypot(forward,side);
    const belt=Campus.escalatorVelocity(player.x,player.z);
    if (belt) stepTo(player.x+belt[0]*dt,player.z+belt[1]*dt);
    const speed = (keys.has("ShiftLeft") || keys.has("ShiftRight")) ? 22 : stick.pointer !== null ? 13 : 10;
    const stride = dt * speed / Math.max(1,magnitude);
    const dx = (Math.sin(player.yaw)*forward + Math.cos(player.yaw)*side)*stride;
    const dz = (-Math.cos(player.yaw)*forward + Math.sin(player.yaw)*side)*stride;
    // Sample stairs and narrow barriers even during a sprint at low frame rates.
    const steps = Math.max(1,Math.ceil(Math.hypot(dx,dz)/maxStrideMeters));
    for (let i=0;i<steps;i++) walkStride(dx/steps,dz/steps,dt/steps);
    walkHeight += (walkFloor+1.7-walkHeight)*Math.min(1,dt*13);
    if (!magnitude && !belt) return;
    if (landmark && distance(landmark.view,[player.x,player.z])>19) {
      landmark=undefined;
      updateCard();
    }
    const nearby = nearest([player.x,player.z]);
    if (nearby !== currentStop && !landmark) {
      currentStop = nearby;
      updateCard();
    }
  }

  function moveTrain(dt) {
    if (mode !== "ride") {
      const view=landmark || currentStop;
      if ((view.platformView || view.showTrain) && wait>0) { wait=Math.max(0,wait-dt); return; }
      trainOffset = wrap(trainOffset + dt*16);
      return;
    }
    if (wait > 0) {
      wait = Math.max(0,wait-dt);
      if (wait === 0) updateCard();
      return;
    }
    const remaining = wrap(nextStation.offset-trainOffset);
    const braking = 5;
    trainSpeed = Math.min(24,trainSpeed + 3.6*dt,Math.sqrt(2*braking*remaining));
    const step = trainSpeed*dt;
    if (step < remaining) {
      trainOffset = wrap(trainOffset + step);
      get("rail-progress").value = legProgress();
      return;
    }
    arriveAtStation();
  }

  function legProgress() {
    return wrap(trainOffset-currentStop.offset) / wrap(nextStation.offset-currentStop.offset);
  }

  function arriveAtStation(skipped = false) {
    trainOffset = nextStation.offset;
    currentStop = nextStation;
    nextStation = stops[(stops.indexOf(currentStop)+1)%stops.length];
    trainSpeed = 0;
    wait = 5;
    if (skipped && wearingGlasses) resetDistrictNotice();
    if (exitAtNext) disembark();
    else updateCard();
  }

  function camera() {
    if (expoRide) return expoRules.camera(expoRide,canvas.clientWidth < canvas.clientHeight);
    if (vehicle) return vehicleRules.chaseCamera(vehicle,canvas.clientWidth < canvas.clientHeight);
    if (speaker) {
      const dx=speaker.x-player.x, dz=speaker.z-player.z, distance=Math.hypot(dx,dz);
      const feet=speaker.floor+speaker.lift;
      return {eye:[player.x,walkHeight,player.z],yaw:Math.atan2(dx,-dz),
        pitch:Math.atan2(feet+1.12-walkHeight,distance),zoom:Math.max(.65,distance*.54)};
    }
    if (mode === "intro") {
      const narrow = canvas.clientWidth < canvas.clientHeight;
      const [x,z] = mapPoint([570,599]);
      return { eye: [x,ground(x,z)+12.6,z], yaw: (narrow ? 1.26 : 1.22) + Math.sin(time*.13)*.028, pitch: narrow ? -.10 : -.113 };
    }
    const framing=landmark?.minAspect ? Math.min(1,canvas.clientWidth/(canvas.clientHeight*landmark.minAspect)) : 1;
    if (mode === "aerial") {
      const horizontal = Math.cos(orbit.pitch)*orbit.distance;
      return {
        eye: [orbit.center[0]-Math.sin(orbit.yaw)*horizontal, orbit.center[1]-Math.sin(orbit.pitch)*orbit.distance, orbit.center[2]+Math.cos(orbit.yaw)*horizontal],
        orbitZone: landmark?.zone,
        harborFocus: landmark?.zone==="H" && landmark.virtualOnly ? orbit.center : undefined,
        expoFocus: landmark?.zone==="F" && landmark.virtualOnly ? orbit.center : undefined,
        frontlineFocus: landmark?.zone==="G" && landmark.virtualOnly ? orbit.center : undefined,
        yaw: orbit.yaw, pitch: orbit.pitch, zoom: (orbit.zoom ?? 1)*framing,
      };
    }
    if (mode === "ride") {
      const [x,y,z] = trainPoint(trainOffset+6.8).position;
      const behind = trainPoint(trainOffset+1).position, ahead = trainPoint(trainOffset+13).position;
      const yaw = Math.atan2(ahead[0]-behind[0],behind[2]-ahead[2]);
      return { eye: [x,y+2.48,z], yaw: yaw+rideLook, pitch: ridePitch };
    }
    const eyeY = jumpElapsedSeconds === null ? walkHeight : feetY()+1.7;
    return { eye: [player.x,eyeY,player.z], yaw: player.yaw, pitch: player.pitch, zoom: (landmark?.zoom ?? 1)*framing };
  }

  function mapPosition() {
    if (expoRide) return [expoRide.position[0],expoRide.position[2]];
    if (vehicle) return [vehicle.x,vehicle.z];
    if (mode !== "ride") return [player.x,player.z];
    const [x,,z] = trainPoint(trainOffset).position;
    return [x,z];
  }

  function updateDistrictNotice(dt,cam) {
    if (!wearingGlasses) return;
    const notice = get("district-notice");
    if (districtNoticeSeconds > 0) {
      districtNoticeSeconds = Math.max(0,districtNoticeSeconds-dt);
      if (!districtNoticeSeconds) notice.hidden = true;
    }
    // Sample the rendered seat/orbit camera independently of route destinations.
    const zone = LakeRender.districtAt(cam || {...camera(),glasses:true},announcedDistrict?.id);
    if (!zone || zone === announcedDistrict?.id) {
      pendingDistrict = undefined;
      pendingDistrictSeconds = 0;
      return;
    }
    if (pendingDistrict !== zone) { pendingDistrict = zone; pendingDistrictSeconds = 0; }
    pendingDistrictSeconds += dt;
    const holdSeconds = mode === "ride" ? .4 : 1.2;
    if (pendingDistrictSeconds >= holdSeconds) setVisibleDistrict(zone,true);
  }

  function drawMapBase(target, w, h, detailed) {
    const ctx = target.getContext("2d");
    if (detailed) {
      const density = Math.min(window.devicePixelRatio || 1,2);
      target.width = Math.round(w*density);
      target.height = Math.round(h*density);
      ctx.setTransform(target.width/w,0,0,target.height/h,0,0);
    }
    const zone = detailed && districtDetail && selectedStop.id;
    const lots = zone ? buildings.filter(b => b.zone === zone) : [];
    const focus = zone && stops.find(s => s.id === zone);
    const labels = [...lots,...terrainLabels.filter(p => zone ? p.zone===zone : p.overview)].filter(p => p.code);
    const points = zone ? [...lots.flatMap(b => b.outline),...labels.map(p => p.center),focus.rail,arrival(selectedView()).view] : [];
    const xs = points.map(p => p[0]), zs = points.map(p => p[1]);
    const bounds = zone ? [Math.min(...xs)-17,Math.min(...zs)-17,Math.max(...xs)+17,Math.max(...zs)+17] : [-735,-274,785,270];
    const scale = Math.min((w-14)/(bounds[2]-bounds[0]),(h-12)/(bounds[3]-bounds[1]));
    const project = ([x,z]) => [w/2+(x-(bounds[0]+bounds[2])/2)*scale,h/2+(z-(bounds[1]+bounds[3])/2)*scale];
    function trace(points, closed, append = false) {
      if (!append) ctx.beginPath();
      for (const [i,p] of points.entries()) ctx[i ? "lineTo" : "moveTo"](...project(p));
      if (closed) ctx.closePath();
    }
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = "#efe2c4";
    ctx.fillRect(0,0,w,h);
    ctx.beginPath();
    for (const outline of shorelines) trace(outline,true,true);
    ctx.fillStyle = "#86c6c4";
    ctx.fill("evenodd");
    if(detailed && zone==="H") {
      trace(Campus.hRoofOutline,true);
      ctx.fillStyle="#d8d2be";
      ctx.fill();
    }
    ctx.strokeStyle = "#c6baa6";
    ctx.lineWidth = Math.max(.9,8*scale);
    ctx.beginPath();
    for (const road of avenues) trace(road,false,true);
    ctx.stroke();
    if (detailed) {
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const {kind,points,width,mapColor,overview,dashed} of guideRoutes) {
        if (!zone && kind!=="main" && !overview) continue;
        ctx.lineWidth = Math.max(.85,width*scale);
        ctx.strokeStyle = mapColor;
        if (dashed) ctx.setLineDash([3,2]);
        trace(points,false);
        ctx.stroke();
        if (dashed) ctx.setLineDash([]);
      }
    }
    for (const lot of buildings) {
      trace(lot.outline,true);
      ctx.fillStyle = zone && lot.zone !== zone ? "#d7cdb7" : lot.style==="roof-garden" ? "#92a277" : "#c79575";
      ctx.fill();
    }
    ctx.strokeStyle = "#fffaf0";
    ctx.lineWidth = 1.7;
    for (const b of bridges) {
      if (b.kind==="southStreet") continue;
      trace(b.path,false);
      ctx.stroke();
    }
    trace(rail,true);
    ctx.setLineDash([3,3]);
    ctx.strokeStyle = "#b5603c";
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    if (detailed) {
      const labelSize = zone ? 11 : 10;
      ctx.font = `600 ${labelSize}px system-ui`;
      ctx.strokeStyle = "#fff5df";
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.fillStyle = "#432d23";
      for (const lot of labels) {
        const [x,y] = project(lot.center);
        ctx.strokeText(lot.code,x,y);
        ctx.fillText(lot.code,x,y);
      }
    }
    ctx.font = "12px system-ui";
    for (const stop of stops) {
      if (zone && stop !== focus) continue;
      const [x,y] = project(stop.rail);
      if (detailed) {
        const pin = pins.get(stop);
        pin.style.left = (100*x/w) + "%";
        pin.style.top = (100*y/h) + "%";
        continue;
      }
      ctx.beginPath();
      ctx.arc(x,y,8,0,Math.PI*2);
      ctx.fillStyle = "#fff6e0";
      ctx.fill();
      ctx.strokeStyle = "#8a5a3c";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = "#6b4430";
      ctx.fillText(stop.id,x,y+.4);
    }
    if (detailed) target.setAttribute("aria-label",zone ? `${zone} 区楼号与道路图，${labels.map(b => b.code).join("、")}` : "园区建筑、道路与八站铁路总图");
    return project;
  }

  let miniMapBase;
  function drawMap(target, detailed = false) {
    const ctx = target.getContext("2d");
    const w = detailed ? target.clientWidth : target.width, h = detailed ? target.clientHeight : target.height;
    let project;
    if (detailed) {
      project = drawMapBase(target,w,h,true);
    } else {
      // The small map always covers the same area. Keep its projection with the cached pixels.
      if (!miniMapBase || miniMapBase.canvas.width !== w || miniMapBase.canvas.height !== h) {
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        miniMapBase = {canvas,project:drawMapBase(canvas,w,h,false)};
      }
      project = miniMapBase.project;
      ctx.drawImage(miniMapBase.canvas,0,0);
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.font = "12px system-ui";
    }
    for (const {position:[vx,,vz]} of park?.visitors() ?? []) {
      const [px,py] = project([vx,vz]);
      ctx.beginPath();
      ctx.arc(px,py,detailed ? 4.5 : 5,0,Math.PI*2);
      ctx.fillStyle = "#17766e";
      ctx.fill();
      ctx.strokeStyle = "#fff6df";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    const [x,y] = project(mapPosition());
    const yaw = vehicle ? vehicle.yaw : mode === "ride" ? trainPoint(trainOffset).yaw : player.yaw;
    if (detailed) {
      const [sx,sy] = project(arrival(selectedView()).view);
      const marker = get("destination-marker"), position = get("position-marker");
      marker.style.left = sx + "px";
      marker.style.top = sy + "px";
      position.style.left = x + "px";
      position.style.top = y + "px";
      position.style.transform = "translate(-50%,-50%) rotate(" + yaw + "rad)";
    } else {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(yaw);
      ctx.beginPath();
      ctx.moveTo(0,-8);
      ctx.lineTo(5,5);
      ctx.lineTo(0,3);
      ctx.lineTo(-5,5);
      ctx.closePath();
      ctx.strokeStyle = "#4a3428";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#5dc3e8";
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(w-25,21);
    ctx.rotate(Campus.guideNorthRad);
    ctx.fillStyle = "#634935";
    ctx.beginPath();
    ctx.moveTo(0,-11);
    ctx.lineTo(4,7);
    ctx.lineTo(0,4);
    ctx.lineTo(-4,7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#634935";
    ctx.fillText("N",w-13,11);
  }

  const zoneSelect = get("map-zone"), viewSelect = get("landmark-view");
  const pins = new Map();
  let selectedStop = home, districtDetail = false;

  function guideViewpoints() {
    return wearingGlasses ? virtualViewpoints : normalViewpoints;
  }

  function selectedView() {
    return viewSelect.value === "" ? selectedStop : guideViewpoints()[Number(viewSelect.value)];
  }

  function refreshGuide() {
    const view=selectedView();
    get("guide-description").textContent = (wearingGlasses && view.virtualNote) || view.note;
    get("map-detail").textContent = districtDetail ? "返回全园图" : "查看分区详图";
    get("map-detail").setAttribute("aria-pressed",String(districtDetail));
    for (const [stop,pin] of pins) {
      pin.hidden = districtDetail && stop !== selectedStop;
      pin.setAttribute("aria-pressed",String(stop === selectedStop));
    }
    drawMap(get("guide-map"),true);
  }

  function selectDistrict(stop,spot) {
    selectedStop = stop;
    zoneSelect.value = stop.id;
    viewSelect.replaceChildren(new Option((wearingGlasses && stop.virtualName) || stop.name,""));
    const viewpoints = guideViewpoints();
    for (const [i,view] of viewpoints.entries()) {
      if (view.zone === stop.id) viewSelect.add(new Option(wearingGlasses && view === stationTrial.station
        ? view.name + " · 方块小火车" : (wearingGlasses && view.virtualName) || view.name,String(i)));
    }
    const index = viewpoints.indexOf(spot);
    viewSelect.value = index < 0 ? "" : String(index);
    refreshGuide();
  }

  for (const stop of stops) {
    const title = stop.id + " 区 · " + stop.station;
    zoneSelect.add(new Option(title,stop.id));
    const pin = document.createElement("button");
    pin.type = "button";
    pin.textContent = stop.id;
    pin.title = title;
    pin.dataset.station = stop.station;
    pin.setAttribute("aria-label",title);
    pin.addEventListener("click",() => selectDistrict(stop));
    get("map-pins").append(pin);
    pins.set(stop,pin);
  }
  zoneSelect.addEventListener("change",() => selectDistrict(stops.find(s => s.id === zoneSelect.value)));
  viewSelect.addEventListener("change",refreshGuide);
  get("map-detail").addEventListener("click",() => { districtDetail = !districtDetail; refreshGuide(); });
  get("go-view").addEventListener("click",() => {
    if (vehicle) return;
    const spot = selectedView();
    guide.close();
    place(selectedStop,spot === selectedStop ? undefined : spot);
    canvas.focus();
  });
  window.addEventListener("resize",() => { if (guide.open) refreshGuide(); });

  function openGuide() {
    if (guide.open) return;
    closeMore();
    closeSettings();
    closeChat();
    suspendInput();
    districtDetail = false;
    guide.showModal();
    selectDistrict(vehicle ? nearest(mapPosition()) : mode === "ride" ? nearest(mapPosition(),"rail") : currentStop,landmark);
  }

  function clearInput() {
    keys.clear();
    for (const [id,pointer] of vehiclePedals) {
      const button = get(id);
      if (button.hasPointerCapture(pointer)) button.releasePointerCapture(pointer);
    }
    vehiclePedals.clear();
    actionTouch = null;
    const dragPointer = drag?.id, stickPointer = stick.pointer;
    drag = null;
    stick.pointer = null;
    stick.x = stick.y = 0;
    if (dragPointer !== undefined && canvas.hasPointerCapture(dragPointer)) canvas.releasePointerCapture(dragPointer);
    if (stickPointer !== null && joystick.hasPointerCapture(stickPointer)) joystick.releasePointerCapture(stickPointer);
    joystick.style.setProperty("--dx","0px");
    joystick.style.setProperty("--dy","0px");
  }

  function suspendInput() {
    clearInput();
    if (vehicle?.kind === "helicopter") vehicleRules.holdHover(vehicle);
    vehicleAudio?.update();
    lockRequest = null;
    if (mode === "walk" && document.pointerLockElement === canvas) document.exitPointerLock();
  }

  function showScenicControls() {
    clearTimeout(scenicTimer);
    document.body.classList.remove("scenic-idle");
    scenicTimer=setTimeout(()=>{
      if(stick.pointer===null)document.body.classList.add("scenic-idle");
    },2600);
  }

  function setScenic(enabled) {
    if(scenic===enabled || (enabled && (!wearingGlasses || tourInputBlocked())))return;
    suspendInput();
    scenic=enabled;
    document.body.classList.toggle("scenic-mode",enabled);
    restoreButton.hidden=!enabled;
    if(enabled)showScenicControls();
    else {
      clearTimeout(scenicTimer);
      document.body.classList.remove("scenic-idle");
    }
    mapTime=-1;
    canvas.focus();
  }

  function updateTouchControls() {
    const walkingWithTouch = mode === "walk" && touchInput.matches;
    jumpButton.hidden = !walkingWithTouch;
    joystick.hidden = !(walkingWithTouch || vehicle && touchInput.matches);
    get("vehicle-pedals").hidden = !touchInput.matches || !vehicle || vehicle.kind === "parachute";
    get("vehicle-drift").hidden = get("vehicle-brake").hidden = vehicle?.kind !== "astra";
    get("vehicle-up").hidden = get("vehicle-down").hidden = vehicle?.kind !== "helicopter";
  }

  function updateWalkControls(look) {
    const unlockedHint = findNearbyTable() ? "拖动视角 · E 打开牌桌" : "点击画面锁定鼠标";
    controls.textContent = "WASD 移动 · 空格跳跃 · Shift 加速 · " +
      (look ?? (walkLocked ? "鼠标转向 · Esc 解锁" : unlockedHint));
  }

  function tourInputBlocked() {
    return !!flightTest || !started || contextLost || !visor.hidden || guide.open || hunt.open || conversation.open || activity.open ||
      landmarkRun || kartRun || !chatCompose.hidden || !morePanel.hidden || !vehiclePanel.hidden || !settingsPanel.hidden;
  }

  touchInput.addEventListener("change",() => {
    suspendInput();
    updateTouchControls();
  });
  jumpButton.addEventListener("pointerdown",e => { if (e.button === 0) jump(); });
  jumpButton.addEventListener("click",e => { if (e.detail === 0) jump(); });
  bindTourAction(get("drive-astra"),()=>boardVehicle("astra"));
  bindTourAction(get("fly-helicopter"),()=>boardVehicle("helicopter"));
  for (const id of ["vehicle-brake","vehicle-drift","vehicle-up","vehicle-down"]) {
    const button=get(id);
    button.addEventListener("pointerdown",event=>{
      if (!vehicle || button.hidden || event.button !== 0 || vehiclePedals.has(id) || tourInputBlocked()) return;
      button.setPointerCapture(event.pointerId);
      vehiclePedals.set(id,event.pointerId);
    });
    const release=event=>{
      if (vehiclePedals.get(id) === event.pointerId) vehiclePedals.delete(id);
    };
    for(const type of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(type,release);
  }

  startButton.addEventListener("click",() => startTour(false));
  onlineButton.addEventListener("click",() => startTour(true));
  bindTourAction(glassesButton,toggleGlasses);
  bindTourAction(scenicButton,()=>{ closeSettings(); setScenic(true); });
  bindTourAction(restoreButton,()=>setScenic(false));
  bindTourAction(stationTicketButton,collectStationTicket);
  retryButton.addEventListener("click",() => connectPark());
  window.addEventListener("pagehide",() => {
    if (conversation.open) conversation.close();
    finishFlightTest("页面已离开，固定航线已取消");
    cancelVisor();
    const online = !get("presence").hidden;
    disconnectPark();
    if (online) window.addEventListener("pageshow",e => { if (e.persisted && started) connectPark(); },{once:true});
  });
  get("map-button").addEventListener("click",openGuide);
  get("close-guide").addEventListener("click",() => guide.close());
  get("next-station").addEventListener("click",() => arriveAtStation(true));
  rideButton.addEventListener("click",() => {
    closeMore(true);
    boardTrain();
    modeAction.focus();
  });
  aerialButton.addEventListener("click",() => {
    closeMore(true);
    openAerial();
  });
  bindTourAction(expoBoard,boardExpoRide);
  bindTourAction(expoCamera,switchExpoCamera);
  bindTourAction(modeAction,() => {
    if (expoRide && !tourInputBlocked()) leaveExpoRide();
    else if (vehicle) leaveVehicle();
    else if (mode === "ride") boardTrain();
    else if (mode === "aerial") leaveAerial();
  });
  document.addEventListener("pointerlockchange",() => {
    if (document.pointerLockElement === canvas) {
      const requested = lockRequest;
      lockRequest = null;
      if (requested && mode === "walk" && !tourInputBlocked() && !findNearbyTable()) {
        walkLocked = true;
        drag = null;
        canvas.focus();
        updateWalkControls();
      } else if (!walkLocked) document.exitPointerLock();
    } else if (walkLocked) {
      walkLocked = false;
      clearInput();
      updateWalkControls();
    }
  });
  document.addEventListener("pointerlockerror",() => lockFailed(lockRequest));
  document.addEventListener("mousemove",e => {
    if(scenic && !document.pointerLockElement && !drag && e.timeStamp-lastScenicMouseMs>250) {
      lastScenicMouseMs=e.timeStamp;
      showScenicControls();
    }
    if (document.pointerLockElement !== canvas || tourInputBlocked()) return;
    if (walkLocked) lookAroundWalk(e.movementX,e.movementY);
  });

  const moveKeys = ["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","ShiftLeft","ShiftRight"];
  window.addEventListener("keydown",(e) => {
    if (e.defaultPrevented || e.isComposing) return;
    if (flightTest && e.code === "Escape") { e.preventDefault();finishFlightTest("固定航线已取消");return; }
    if (tourInputBlocked()) return;
    const sceneFocused = e.target === canvas || e.target === document.body;
    if(wearingGlasses && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey &&
       (e.code==="KeyH" || scenic && e.code==="Escape")){
      e.preventDefault();
      setScenic(!scenic);
      return;
    }
    if(scenic && ["KeyE","KeyF","Enter"].includes(e.code))return;
    if (!scenic && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) {
      if (expoRide && ["KeyV","KeyE","Escape"].includes(e.code)) {
        e.preventDefault();
        if (e.code === "KeyV") switchExpoCamera();
        else leaveExpoRide();
        return;
      }
      if ((e.code === "KeyF" || e.code === "KeyE") && (sceneFocused || e.target === expoBoard) && nearbyExpoRide()) {
        e.preventDefault();
        boardExpoRide();
        return;
      }
      if (vehicle && (e.code === "KeyE" || e.code === "Escape")) {
        e.preventDefault();
        leaveVehicle();
        return;
      }
      if (mode === "walk" && sceneFocused && (e.code === "Digit1" || e.code === "Digit2")) {
        e.preventDefault();
        boardVehicle(e.code === "Digit1" ? "astra" : "helicopter");
        return;
      }
    }
    if (e.code==="KeyE" && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey &&
        (sceneFocused || e.target===talkButton) && nearbyVillager()) {
      e.preventDefault();
      talkToVillager();
      return;
    }
    if (e.code === "KeyE" && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey &&
        sceneFocused && collectStationTicket()) {
      e.preventDefault();
      return;
    }
    if (e.code === "Enter" && !e.repeat && sceneFocused && !chatButton.hidden) {
      e.preventDefault();
      openChat();
      return;
    }
    if (e.code === "KeyF" && !touchInput.matches && !e.repeat &&
        !e.ctrlKey && !e.altKey && !e.metaKey) {
      const entry = trialEntries.find(entry => entry.nearby() && (sceneFocused || e.target === entry.button));
      if (!entry) return;
      e.preventDefault();
      entry.button.click();
      return;
    }
    if (e.code === "KeyE" && !e.repeat && findNearbyTable()) { openTable(); return; }
    if (e.code === "KeyE" && !e.repeat && nearLandmark(cfTrial)) { openCF(); return; }
    if (e.code === "KeyE" && !e.repeat && nearLandmark(rainTrial)) { openRain(); return; }
    if (e.code === "KeyE" && !e.repeat && nearLandmark(bridgeTrial)) { openBridge(); return; }
    if (e.code === "KeyE" && !e.repeat && nearLandmark(mineTrial)) { openMine(); return; }
    if (e.code === "KeyE" && !e.repeat && nearbySakura()) { openSakura(); return; }
    if (e.code === "KeyE" && !e.repeat && nearbyLift()) { openLift(); return; }
    if (e.code === "KeyE" && !e.repeat && nearLandmark(kartTrial)) { openKart(); return; }
    if (mode === "walk" && e.code === "Escape" && (walkLocked || lockRequest)) { suspendInput(); return; }
    if (mode === "walk" && e.code === "Space" && sceneFocused) {
      e.preventDefault();
      if (!e.repeat) jump();
      return;
    }
    const vehicleKey = vehicle && (e.code === "KeyQ" || e.code === "Space");
    if (!moveKeys.includes(e.code) && !vehicleKey) return;
    keys.add(e.code);
    e.preventDefault();
  });
  window.addEventListener("keyup",(e) => {
    keys.delete(e.code);
  });
  window.addEventListener("blur",suspendInput);
  window.addEventListener("lakeorientationchange",suspendInput);

  canvas.addEventListener("pointerdown",(e) => {
    if (tourInputBlocked() || e.button !== 0 || drag || document.pointerLockElement === canvas) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove",(e) => {
    if (drag?.id !== e.pointerId) return;
    const [dx,dy] = LakeOrientation.delta(e.clientX-drag.x, e.clientY-drag.y);
    drag.moved += Math.hypot(dx,dy);
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (expoRide) {
      expoRide.look += dx*.005;
      expoRide.tilt = clamp(expoRide.tilt-dy*.004,-1.2,1.2);
    } else if (vehicle) {
      vehicle.look = clamp(vehicle.look+dx*.006,-Math.PI,Math.PI);
      vehicle.elevation = clamp(vehicle.elevation+dy*.004,.08,1.2);
    } else if (mode === "aerial") {
      orbit.yaw += dx*.006;
      orbit.pitch = clamp(orbit.pitch-dy*.004,-1.48,landmark?.eyeAltitude!==undefined ? -.10 : -.27);
    } else if (mode === "ride") {
      rideLook = clamp(rideLook+dx*.005,-1.6,1.6);
      ridePitch = clamp(ridePitch-dy*.004,-.55,.5);
    } else lookAroundWalk(dx,dy);
  });
  canvas.addEventListener("pointerup",event => {
    if (drag?.id !== event.pointerId || drag.moved >= 8 || tourInputBlocked()) return;
    if(scenic){showScenicControls();return;}
    const v=nearbyVillager();
    if (v && hitSceneBox(event,v.x,v.floor+v.lift,v.z,.48,2.68,-.45,.45)) talkToVillager();
    else if (hitExpoRide(event)) boardExpoRide();
    else if (mode === "walk" && !touchInput.matches && event.pointerType === "mouse") {
      canvas.focus();
      requestViewLock();
    }
  });
  canvas.addEventListener("lostpointercapture",(e) => { if (drag?.id === e.pointerId) drag = null; });
  canvas.addEventListener("wheel",(e) => {
    if (mode !== "aerial" || tourInputBlocked()) return;
    stillSinceMs=undefined;
    e.preventDefault();
    if(landmark?.eyeAltitude!==undefined){
      // Close orbits can start just a few dozen meters from their subject.
      const factor=Math.exp(clamp(e.deltaY*.0015,-.3,.3));
      orbit.distance=clamp(orbit.distance*factor,orbit.initialDistance*.55,orbit.initialDistance*2.5);
    }else orbit.distance = clamp(orbit.distance+e.deltaY*.72,270,2300);
  },{ passive:false });

  function moveStick(e) {
    if (stick.pointer !== e.pointerId) return;
    const box = joystick.getBoundingClientRect();
    const [dx,dy] = LakeOrientation.delta(e.clientX-(box.left+box.width/2), e.clientY-(box.top+box.height/2));
    const radius = box.width*.33, limit = Math.max(radius,Math.hypot(dx,dy));
    stick.x = dx/limit;
    stick.y = dy/limit;
    joystick.style.setProperty("--dx",`${stick.x*radius}px`);
    joystick.style.setProperty("--dy",`${stick.y*radius}px`);
  }
  joystick.addEventListener("pointerdown",(e) => {
    if (stick.pointer !== null || tourInputBlocked()) return;
    stick.pointer = e.pointerId;
    joystick.setPointerCapture(e.pointerId);
    moveStick(e);
  });
  joystick.addEventListener("pointermove",moveStick);
  joystick.addEventListener("lostpointercapture",(e) => {
    if (stick.pointer !== e.pointerId) return;
    stick.pointer = null;
    stick.x = stick.y = 0;
    if(scenic)showScenicControls();
    joystick.style.setProperty("--dx","0px");
    joystick.style.setProperty("--dy","0px");
  });

  // Slow the whole tour loop while watching scenery. Keep advancing time for
  // water, trains and other visitors, and wake before skipping an input frame.
  function trackTourView(view,nowMs) {
    const last=lastTourView;
    if(!last || view.yaw!==last.yaw || view.pitch!==last.pitch || view.zoom!==last.zoom ||
       view.glasses!==last.glasses || view.far!==last.far ||
       view.eye.some((v,i)=>Math.abs(v-last.eye[i])>.0001))stillSinceMs=nowMs;
    lastTourView=view;
  }
  function frameDue(nowMs) {
    const canIdle=touchInput.matches && settings.level==="low" && started && (mode==="walk" || mode==="aerial") &&
      !flightTest && !boarding && !kartRun && !vehicle && !expoRide && !speaker && visor.hidden &&
      jumpElapsedSeconds===null && !keys.size && !drag && stick.pointer===null;
    if(canIdle)stillSinceMs??=nowMs;
    else stillSinceMs=lastTourView=undefined;
    const idle=canIdle && nowMs-stillSinceMs>=idleDelayMs;
    if(idle!==idleLimited){idleLimited=idle;nextFrameMs=0;}
    const intervalMs=idle?Math.max(idleIntervalMs,frameIntervalMs):frameIntervalMs;
    if (!intervalMs) return true;
    if (nowMs + 0.1 < nextFrameMs) return false;
    // Keep fractional intervals (45 fps on 60 Hz), dropping missed frames after stalls.
    if (!nextFrameMs || nowMs - nextFrameMs >= intervalMs) nextFrameMs = nowMs;
    nextFrameMs += intervalMs;
    return true;
  }
  function frame(now) {
    if (landmarkRun || !frameDue(now)) { animation=requestAnimationFrame(frame);return; }
    const profile=renderer.profile;
    if(renderFlightTest(now,profile)){animation=requestAnimationFrame(frame);return;}
    profile?.beginFrame(now);
    const elapsed = previous ? (now-previous)/1000 : 0;
    const dt = Math.min(.055,elapsed);
    previous = now;
    if (kartRun && kartGame) {
      time += dt;
      moveTrain(dt);
      const out = kartGame.stepFrame(dt, now);
      const trains = [0,1,2,3].map(i=>trainPoint(trainOffset-i*11.65));
      renderer.frame(out.camera, trains, time, [], null, 0, undefined, out.dynamicObjects || []);
    } else if (boarding) {
      time += dt;
      moveTrain(dt);
      advanceBoarding(Math.min(.5, elapsed));
      if (boarding && boarding.reveal < .55) renderer.frame(...poses());
    } else if (!guide.open && !hunt.open && !activity.open) {
      time += dt;
      if (visor.hidden) {
        if (mode === "walk" && !conversation.open) walk(dt);
        if (vehicle && !tourInputBlocked()) advanceVehicle(dt);
        if (expoRide && !tourInputBlocked() && expoRules.advance(expoRide,dt)) leaveExpoRide();
      }
      updateTrialButtons();
      updateTableButton();
      updateStationTicket();
      collectButton.hidden = !canCollect();
      moveTrain(dt);
      const args = poses();
      if (started && visor.hidden && args[0].glasses) {
        if (expoRide || vehicle || mode === "walk" || mode === "ride") {
          args[0].atmosphere = districtBlend.sample(args[0],dt,mode);
        }
        updateDistrictNotice(dt,args[0]);
      }
      const allVisitors = args[3] || [];
      let dynamicObjects = [];
      if (expoRide?.site.kind==="boat" && expoRide.elapsedS>1 && expoRide.elapsedS<expoRide.durationS-1) {
        const [x,,z]=expoRide.position;
        dynamicObjects.push({model:"expo-wake",id:"expo-wake",position:[x,.018*Math.sin(expoRide.elapsedS*8),z],yaw:expoRide.yaw});
      }
      if (vehicle) {
        const {kind,x,y,z,yaw} = vehicle;
        const model = kind === "astra" ? "astraLive" : kind;
        vehicleArt.addVehicle(dynamicObjects,model,"local:"+kind,[x,y,z],yaw,time,vehicle,flagMotion.matches);
      }
      let walkVisitors = allVisitors;
      if (allVisitors.some(v => v.vehicle)) {
        walkVisitors = [];
        for (const v of allVisitors) {
          if (!v.vehicle) { walkVisitors.push(v); continue; }
          if (["astra","helicopter","parachute"].includes(v.vehicle)) ensureTourModels();
          else ensureKartModels();
          vehicleArt.addVehicle(dynamicObjects,v.vehicle,"pv:"+v.id,v.position,v.yaw,time);
        }
      }
      if (expoRide?.outside) {
        const [x,y,z,yaw]=expoRules.passengerPose(expoRide);
        walkVisitors=[...walkVisitors,{id:"local-expo",position:[x,y,z],yaw}];
      }
      const lensPreview = visor.dataset.lensPreview;
      const entering = visor.dataset.direction === "enter";
      const showLensPreview = lensPreview === "captured" || lensPreview === "true";
      const sceneCamera = showLensPreview ? {...args[0],glasses:entering,
        far:viewDistancePresets[entering ? virtualViewDistancePreset : tourViewDistancePreset]} : args[0];
      if(stillSinceMs!==undefined)trackTourView(sceneCamera,now);
      if(!scenic)drawStationWelcome(sceneCamera.glasses,dynamicObjects);
      village.draw(dynamicObjects,dt,sceneCamera,speaker,!scenic && mode==="walk" && visor.hidden);
      updateTalkButton();
      const treasure=showLensPreview ? visibleTreasure(entering) : args[4];
      renderer.frame(sceneCamera, args[1], args[2], walkVisitors, treasure, args[5], undefined, dynamicObjects);
      if(sceneCamera.glasses && selectLabels && !scenic){
        const w=canvas.clientWidth,h=canvas.clientHeight;
        const view=LakeRender.view(sceneCamera,w,h);
        if(nearbyLift() && visor.hidden)drawGateSign(liftSign,liftTrial,view,w,h);else liftSign.hidden=true;
        const guided=welcomeCard.dataset.destination==="train";
        const labels=visor.hidden && settingsPanel.hidden && mode==="walk"
          ? selectLabels(landmarkLabels,view,w<=760 || h<=500 ? 1 : 2,activeVisorTarget?.id,
            {width:w,height:h,occluded:renderer.labelOccluded,guided})
          : [];
        drawVisorLabels(labels,activeVisorTarget?.id);
      }
      if (args[3] && !scenic) drawNames(args[0],args[3],now);
      if (!scenic && started && (mapTime < 0 || time-mapTime > .16)) {
        if(wearingGlasses){
          updateWelcomeRoute(sceneCamera);
          const radarView = expoRide ? {...sceneCamera,eye:expoRide.position} :
            vehicle ? {...sceneCamera,eye:[vehicle.x,vehicle.y,vehicle.z],yaw:vehicle.yaw} : sceneCamera;
          visorDisplay?.drawRadar(radarView,activeVisorTarget,allVisitors);
        }else drawMap(get("map"));
        mapTime = time;
      }
      if (lensPreview) advanceSunglasses(now,lensPreview,entering);
    } else if (guide.open && park && now-lastGuideDraw > 500) {
      drawMap(get("guide-map"),true);
      lastGuideDraw=now;
    }
    profile?.endFrame();
    animation = requestAnimationFrame(frame);
  }

  document.addEventListener("visibilitychange",() => {
    if(document.visibilityState!=="visible"){
      finishFlightTest("页面切到后台，固定航线已取消");
      cancelVisor();
    }
    resetTiming();
    if (document.visibilityState === "visible" && !contextLost && renderer) {
      animation = requestAnimationFrame(frame);
    } else {
      cancelAnimationFrame(animation);
      suspendInput();
    }
  });
  window.addEventListener("resize",()=>finishFlightTest("视口已变化，固定航线已取消"));
  guide.addEventListener("close",resetTiming);
  let previewListener=false;
  function previewReady() {
    document.body.inert = true;
    startButton.hidden = true;
    onlineButton.hidden = true;
    get("intro").querySelector(".hint").hidden = true;
    nameInput.closest("label").hidden = true;
    window.PlayloopPreview = { ready: true };
    const origin = params.get("playloopPreviewParent");
    if (window !== window.parent && /^https?:\/\/[^/]+$/.test(origin || "")) {
      const ready = () => parent.postMessage({ type: "playloop:preview-ready" },origin);
      if(!previewListener)window.addEventListener("message",(e) => {
        if (window.PlayloopPreview?.ready && e.source === parent && e.origin === origin && e.data?.type === "playloop:preview-request") ready();
      });
      previewListener=true;
      ready();
    }
  }
  initialize();
})();
