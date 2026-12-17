const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

const tourSource = fs.readFileSync(require.resolve("../assets/tour.js"), "utf8");

function tourHarness({reducedMotion=true, propReady=true, touch=false, enter=true, huntSave, storage=new Map(), pixelEntry, bootModules} = {}) {
  function target() {
    const listeners = new Map();
    return {
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      },
      fire(type, properties = {}) {
        const event = { target: this, timeStamp: 0, preventDefault() {}, stopPropagation() {}, ...properties };
        for (const fn of listeners.get(type) || []) fn(event);
      }
    };
  }

  const elements = new Map(), timers = [], stationCues = [], visorCaptures = [];
  const document = {
    ...target(),
    pointerLockElement: null,
    createTextNode: text => ({textContent: text}),
    createElement() {
      const attributes = new Map();
      return {
        ...target(), dataset: {}, children: [],
        classList: {add() {}, remove() {}, toggle() {}}, style: {setProperty() {}},
        querySelector: () => ({}), querySelectorAll: () => [],
        setAttribute(name, value) { attributes.set(name, value); },
        getAttribute(name) { return attributes.get(name); },
        contains(element) { return element === this || this.children.some(child => child.contains?.(element)); },
        add(option) { this.children.push(option); },
        append(...children) { this.children.push(...children); },
        replaceChildren(...children) { this.children = children; },
        get childElementCount() { return this.children.length; },
        setPointerCapture() {}, hasPointerCapture() { return false; },
        click() { this.fire("click"); },
        focus() { document.activeElement = this; }
      };
    },
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, this.createElement());
      return elements.get(id);
    },
    exitPointerLock() { this.pointerLockElement = null; }
  };
  document.body = document.createElement();
  document.documentElement = document.createElement();
  const get = id => document.getElementById(id);
  const qualityMenu=get("quality-menu");
  for(const [value,label] of Object.entries({auto:"自动",low:"流畅",balanced:"均衡",high:"高画质",ray:"极高画质"})){
    const option=get("quality-"+value);
    option.dataset.quality=value;
    option.textContent=label;
    option.closest=selector=>selector==="[data-quality]"?option:null;
    qualityMenu.append(option);
  }
  qualityMenu.querySelectorAll=()=>qualityMenu.children;
  get("chat-compose").hidden = get("more-panel").hidden = get("settings-panel").hidden = get("quality-menu").hidden = true;
  get("vehicle-panel").hidden = true;
  const viewDistanceOptions = get("view-distance-options");
  viewDistanceOptions.append(...["near","medium","far","max"].map(preset => {
    const button = get("view-distance-"+preset);
    button.dataset.viewDistance = preset;
    button.closest = selector => selector === "[data-view-distance]" ? button : null;
    return button;
  }));
  viewDistanceOptions.querySelectorAll = () => viewDistanceOptions.children;
  const rates = get("frame-rate-options");
  for (const value of ["30","45","60","0"]) {
    const button = get("frame-rate-"+value);
    button.dataset.frameRate = value;
    button.closest = selector => selector === "[data-frame-rate]" ? button : null;
    rates.append(button);
  }
  rates.querySelectorAll = () => rates.children;
  get("settings-panel").append(get("music-toggle"), get("quality"), get("quality-menu"), rates, viewDistanceOptions);
  get("hud").hidden = true;
  get("arrival-visor").hidden = true;
  Object.assign(get("scene"),{width:1280,height:720});
  get("visor-reality").getContext = () => ({drawImage: scene => visorCaptures.push(scene)});
  get("visor-prop").naturalWidth=propReady ? 1774 : 0;
  get("visor-sweep").getContext=()=>({
    clearRect(){},drawImage(){},save(){},restore(){},translate(){},rotate(){},transform(){},
    fill(){},clip(){},resetTransform(){},createLinearGradient(){return {addColorStop(){}};}
  });
  get("open-table").hidden = true;
  const canvas = get("scene-input");
  let lockRequests = 0;
  Object.assign(canvas, {
    requestPointerLock() { lockRequests++; },
    setPointerCapture() {},
    hasPointerCapture: () => false
  });
  const window = {...target()}, media = {...target(), matches: touch};
  window.pixelEntry = pixelEntry;
  window.vehicleRules = require("../assets/tour-vehicles.js");
  window.expoRules = require("../assets/expo-rides.js");
  window.vehicleArt = require("../assets/vehicle-models.js");
  window.startVehicleAudio = require("../assets/vehicle-audio.js").startVehicleAudio;
  const context = vm.createContext({
    document, window, Path2D:class {}, URLSearchParams, AbortController, Option: class {}, location: {search: ""}, performance: {now:()=>0},
    localStorage: {
      getItem: key => key === "lianqiu-photo-hunt-v1" && huntSave ? JSON.stringify(huntSave) : storage.get(key) ?? null,
      setItem: (key,value) => storage.set(key,value)
    },
    ParkMusic: {start() {},suspend() {},openEffects() {},playStationCue:cue=>stationCues.push(cue)},
    LakeOrientation: {delta: (x,y) => [x,y]},
    matchMedia: query => query === "(prefers-reduced-motion: reduce)" ? {matches:reducedMotion} : media,
    setTimeout(fn, ms) { const timer={fn,ms}; timers.push(timer); return timer; },
    clearTimeout(timer) { if (timer) timer.cancelled = true; },
    requestAnimationFrame: () => 1
  });
  vm.runInContext(fs.readFileSync(require.resolve("../activities/sakura-town/runtime/assets/park-art.js"), "utf8"),context);
  for (const script of ["renderer","render-settings","spatial-lod","urban-quarter","plan","architecture","sakura-district","plaza-station","station-halls","fountain-court","island","campus","pixel-villagers"]) {
    vm.runInContext(fs.readFileSync(require.resolve("../assets/" + script + ".js"), "utf8"), context);
  }
  vm.runInContext(fs.readFileSync(require.resolve("../assets/sunglasses.js"),"utf8").replace("export function","function"),context);
  // Run the real input handlers without starting the graphics backend or frame loop.
  let source = tourSource;
  if (bootModules) {
    window.bootModules = bootModules;
    source = source.replace(/import\("\.\/[^"]+"\)/g, "window.bootModules");
  }
  if (pixelEntry) source = source.replace(/import\('\.\.\/activities\/minecraft(?:-moba)?\/index\.js\?v=guest-rooms'\)/g, "Promise.resolve(window.pixelEntry)");
  vm.runInContext(source.replace("  initialize();", `  sunglasses=createSunglassesTransition(visorReality,get("visor-sweep"),get("visor-prop"));
  vehicleRules=window.vehicleRules;
  expoRules=window.expoRules;
  vehicleArt=window.vehicleArt;
  startVehicleAudio=window.startVehicleAudio;
  if(!window.bootModules){
    backend="WebGL 2";
    settings=LakeRender.controller(backend,preference,touchInput.matches);
    updateQuality();
  }
  let frameTimeMs=0;
  window.tour = {initialize,Campus,LakeRender,walk,camera,poses,visitorPose,appendMessage,updateTableButton,updateTrialButtons,guideViewpoints,updateDistrictNotice,
    renderSettings:()=>settings,rainTrial,
    districtPoint: (x,z) => { player.x=x; player.z=z; },
    walkFrom: (x,z) => resumeWalking([x,z],walkingSurface(x,z),0,0),
    installTourPark: mock => {park=mock;namesCanvas.hidden=true;},
    drawNames,drawMap,
    stepVehicle:dt=>{if(vehicle) advanceVehicle(dt);},
    districtStops: stops, mapPoint, visitDistrict: id => place(stops.find(stop=>stop.id===id)),
    walkD7: () => {
      for(let depth=-7;depth<=3.5;depth+=.1) stepTo(...Campus.floorBattleLobby.point(0,depth));
      updateTrialButtons();
    },
    installKart: start => {kartTrial.load=()=>({start});},
    installParkHandoff: (stop,rejoin) => {
      park={stop};get('presence').hidden=false;
      connectPark=async()=>{await closingPark;rejoin();};
    },
    drawTourFrame: (includeObjects=false,advanceMs=0) => {
      let rendered;
      renderer={frame(view,trains,time,visitors,treasure,pulse,benchmark,objects){rendered=includeObjects ? objects : view;},reset(){}};
      mapTime=time;
      frameTimeMs+=advanceMs;
      frame(frameTimeMs);
      return rendered;
    },
    mountCfTest: (nativeRenderer,target,crop,signal) => {
      renderer=nativeRenderer;backend="WebGL 2";settings=LakeRender.controller(backend,preference,false);
      const scene={solid:[],canopy:[],distantCanopy:[]};
      saveCfDistrictSource(scene,[]);
      return mountCfCampus(target,crop,signal,()=>{});
    },
    mountRoyaleTest: (nativeRenderer,target,signal) => {
      renderer=nativeRenderer;backend="WebGL 2";settings=LakeRender.controller(backend,preference,false);
      return mountRoyaleCampus(target,signal,()=>{});
    },
    visitTrial: id => {
      const spot = Campus.viewpoints.find(view => id === "train-snake"
        ? view.zone === "C" && view.platformView : view.activityId === id);
      place(Campus.stops.find(stop => stop.id === spot.zone),spot);
      updateTrialButtons();
    },
    visitSpiderGarden: () => {
      const spot = Campus.viewpoints.find(view => view.name === "山顶聚落 · 屋顶花园");
      const [x,z] = Campus.tablePositions["spider-table"];
      const yaw = Math.atan2(x-spot.view[0],spot.view[1]-z);
      place(Campus.stops.find(stop => stop.id === spot.zone), {...spot,yaw});
    }};`), context);
  if (enter) get("start").fire("click");
  return {document, window, context, get, canvas, timers, media, stationCues, visorCaptures, lockRequests: () => lockRequests, ...window.tour};
}

test("the WebGL fallback shares the pending campus build and waits for the texture atlas",async t=>{
  const {loadParkTextures}=require("../assets/park-textures.js");
  const bootModules={loadParkTextures,addWelcomeMarks(){},buildStationWelcomeModels:()=>({}),buildVirtualLandmarks:()=>[],
    createVisorDisplay(){},createVisorLabels(){},createSunglassesTransition(){}};
  const {initialize,Campus,LakeRender,context,get,media,renderSettings}=tourHarness({enter:false,bootModules});
  const events=[],textures=[];
  const scene={solid:[],town:{virtual:[],real:[]},canopy:[],distantCanopy:[]};
  get("scene").replaceWith=()=>{};
  Campus.build=()=>{events.push("build");return {plants:[]};};
  LakeRender.prepare=()=>scene;
  const previousImage=globalThis.Image;
  t.after(()=>{
    if(previousImage===undefined)delete globalThis.Image;
    else globalThis.Image=previousImage;
  });
  globalThis.Image=class {
    decode(){
      const pending=Promise.withResolvers();
      textures.push({...pending,src:this.src});
      return pending.promise;
    }
  };
  Object.assign(context,{
    navigator:{gpu:{}},cancelAnimationFrame(){},setTimeout:queueMicrotask,buildPixelVillagerModels:()=>({}),
    CyberDistrict:{waterfrontAtlas(city,portrait){events.push("atlas");return {city,portrait};}},
    LakeGPU:{async create(canvas,source){
      events.push("pipelines");
      source.load();
      throw Error("simulated GPU initialization failure");
    }},
    LakeGL:{async create(canvas,source){
      events.push("fallback");
      assert.equal(await source.load(),scene);
      return {registerModels(){},reset(){},dispose(){},firstFrame(){events.push("first frame");}};
    }}
  });
  const ready=initialize();
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(events,["pipelines","build"]);
  assert.equal(textures.length,6);
  for(const t of textures)t.src.endsWith(".svg")?t.reject(Error("missing portrait")):t.resolve();
  await ready;
  assert.deepEqual(events,["pipelines","build","atlas","fallback","first frame"]);
  assert.ok(scene.inkLandscape.src.endsWith("/assets/ink-mountains.webp?v=2"));
  assert.ok(scene.cityAtlas.city.src.endsWith("/assets/cyber-waterfront.webp"));
  assert.equal(scene.cityAtlas.portrait,null);
  assert.equal(get("start").disabled,false);
  assert.equal(get("quality-backend").textContent,"WebGL 2 · 均衡");

  // Losing the device must not repeat the startup decision.
  context.navigator={hardwareConcurrency:2,deviceMemory:2};
  globalThis.Image=class {async decode(){}};
  media.matches=true;
  const original=renderSettings();
  await initialize(true,true);
  assert.notEqual(renderSettings(),original);
  assert.equal(renderSettings().coarse,false);
  assert.equal(renderSettings().level,"balanced");
});

for (const touch of [false,true]) test("F rides board only on foot in the visor, pause, return and reboard ("+(touch?"touch":"keyboard")+")", () => {
  const {get,document,window,canvas,guideViewpoints,visitorPose,drawTourFrame,camera,walk}=tourHarness({touch});
  const button=get("expo-board"), change=get("expo-camera"), exit=get("mode-action");
  const key=code=>window.fire("keydown",{target:canvas,code});
  const act=(element,code)=>{
    if(!touch){key(code);return;}
    const tap={pointerType:"touch",pointerId:4,clientX:310,clientY:235};
    element.fire("pointerdown",tap);
    element.fire("pointerup",tap);
    element.fire("click",{detail:1});
  };
  const step=()=>drawTourFrame(false,50);
  assert.ok(!guideViewpoints().some(v=>v.expoRide));
  get("glasses-toggle").click();
  const views=guideViewpoints();
  assert.equal(views.filter(v=>v.expoRide).length,4);
  get("guide").close=()=>{};
  for(const kind of ["balloon","boat"]){
    const index=views.findIndex(v=>v.expoRide?.kind===kind);
    get("landmark-view").value=String(index);
    get("go-view").click();
    assert.equal(button.hidden,false);
    const start=visitorPose(), walking=camera(), range=get("view-distance-value").textContent;
    get("glasses-toggle").click();
    assert.ok(button.hidden);
    button.click();
    assert.equal(camera().expoRide,undefined);
    get("glasses-toggle").click();
    key("KeyW");
    act(button,"KeyF");
    assert.ok(button.hidden && !change.hidden && !exit.hidden);
    assert.ok(get("joystick").hidden && get("vehicle-button").hidden);
    const ride=step().expoRide;
    assert.equal(ride.site.kind,kind);
    assert.match(exit.textContent,kind==="boat" ? /码头/ : /地面/);
    const before=visitorPose();
    for(let i=0;i<14;i++)step();
    assert.notDeepEqual(visitorPose(),before);
    const pose=visitorPose(), yaw=camera().yaw;
    canvas.fire("pointerdown",{pointerId:2,button:0,clientX:100,clientY:90});
    canvas.fire("pointermove",{pointerId:2,clientX:150,clientY:110});
    assert.notEqual(camera().yaw,yaw);
    const outside=ride.outside;
    act(change,"KeyV");
    assert.equal(ride.outside,!outside);
    assert.deepEqual(visitorPose(),pose);
    get("guide").open=true;
    step();
    key("Escape");
    assert.deepEqual(visitorPose(),pose);
    get("guide").open=false;
    act(exit,"Escape");
    walk(.2);
    assert.deepEqual(visitorPose(),start);
    assert.deepEqual(camera().eye,walking.eye);
    assert.equal(camera().yaw,walking.yaw);
    assert.equal(get("view-distance-value").textContent,range);
    assert.ok(!button.hidden && change.hidden && exit.hidden);
    assert.equal(document.activeElement,canvas);
    assert.equal(get("joystick").hidden,!touch);
    act(button,"KeyE");
    assert.equal(camera().expoRide.elapsedS,0);
    get("glasses-toggle").click();
    assert.ok(button.hidden && change.hidden && exit.hidden);
    assert.deepEqual(visitorPose(),start);
    get("glasses-toggle").click();
    assert.equal(button.hidden,false);
    act(button,"KeyF");
    const again=camera().expoRide;
    again.elapsedS=again.durationS-.03;
    step();step();
    assert.equal(camera().expoRide,undefined);
    assert.deepEqual(visitorPose(),start);
    assert.equal(button.hidden,false);
  }
});

test("tapping actual expo models boards nearby rides, but drags and distant taps do not",()=>{
  const {get,canvas,guideViewpoints,camera,districtPoint,drawTourFrame}=tourHarness({touch:true});
  Object.assign(canvas,{clientWidth:844,clientHeight:390,
    getBoundingClientRect:()=>({left:0,top:0,width:844,height:390})});
  get("guide").close=()=>{};
  get("glasses-toggle").click();
  const tap={button:0,pointerType:"touch",pointerId:7,clientX:422,clientY:195};
  for(const [i,view] of guideViewpoints().entries()){
    if(!view.expoRide)continue;
    get("landmark-view").value=String(i);
    get("go-view").click();
    canvas.fire("pointerdown",tap);
    canvas.fire("pointermove",{...tap,clientX:438});
    canvas.fire("pointerup",tap);
    canvas.fire("lostpointercapture",tap);
    assert.ok(!camera().expoRide);
    canvas.fire("pointerdown",tap);
    canvas.fire("pointerup",tap);
    assert.equal(camera().expoRide?.site.id,view.guideTarget);
    get("mode-action").click();
    districtPoint(view.view[0]-35,view.view[1]);
    drawTourFrame();
    assert.equal(get("expo-board").hidden,true);
    canvas.fire("pointerdown",tap);
    canvas.fire("pointerup",tap);
    canvas.fire("lostpointercapture",tap);
    assert.ok(!camera().expoRide);
  }
});

test("Astra drives in both worlds and exits instantly at speed without leaking held keys", () => {
  const {window,get,canvas,visitorPose,camera,drawTourFrame,installTourPark}=tourHarness();
  const models=[];
  installTourPark({setTourVehicle:kind=>models.push(kind),visitors:()=>[]});
  const key = code => window.fire("keydown",{target:canvas,code});
  const frame = () => drawTourFrame(true,50);
  const start=visitorPose();
  key("Digit1");
  const car=frame().find(o=>o.model==="astraLive");
  assert.deepEqual([...car.position],Array.from(start.slice(0,3)));
  assert.notDeepEqual(camera().eye,car.position);
  key("KeyW");
  for (let i=0;i<12;i++) frame();
  assert.notDeepEqual(visitorPose(),start);
  assert.ok(camera().wheelSpin.every(angle=>angle>0));
  assert.ok(camera().kart[0]>0);
  assert.equal(get("mode-action").disabled,false);
  assert.equal(get("mode-action").textContent,"下车");
  get("go-view").click();
  assert.deepEqual(models,["astra"]);
  get("glasses-toggle").click();
  assert.equal(get("glasses-toggle").getAttribute("aria-pressed"),"true");
  assert.ok(frame().some(o=>o.model==="astraLive"));
  key("KeyW");
  key("KeyD");
  key("ShiftLeft");
  frame();
  assert.ok(camera().kart[3]>0);
  assert.doesNotMatch(get("vehicle-value").textContent,/^0 km/);
  const exitPose=visitorPose();
  key("KeyE");
  assert.deepEqual(models,["astra",undefined]);
  assert.deepEqual(visitorPose(),exitPose);
  assert.equal(camera().kart,undefined);
  assert.ok(!frame().some(o=>o.model==="astraLive"));
  assert.deepEqual(visitorPose(),exitPose);
  assert.equal(get("vehicle-button").hidden,false);
  get("vehicle-button").click();
  get("drive-astra").click();
  key("KeyS");
  frame();frame();
  assert.match(get("vehicle-value").textContent,/^R /);
  key("Escape");
  assert.equal(get("vehicle-gauge").hidden,true);
  assert.deepEqual(models,["astra",undefined,"astra",undefined]);
});

test("only local driving starts engine or rotor audio, and leaving stops every loop", () => {
  const {window,get,canvas,context,stepVehicle,installTourPark,drawTourFrame}=tourHarness({touch:true});
  const sources=[];
  const param=()=>({value:0,setTargetAtTime(value){this.value=value;}});
  const node=()=>({connect(target){this.firstOutput??=target;return target;}});
  const source=()=>({...node(),frequency:param(),playbackRate:param(),
    start(){sources.push(this);},stop(){this.stopped=true;}});
  const output={context:{
    currentTime:1, sampleRate:8000,
    createGain:()=>({...node(),gain:param()}),
    createBiquadFilter:()=>({...node(),frequency:param(),Q:param()}),
    createBuffer:(_,length)=>({getChannelData:()=>new Float32Array(length)}),
    createOscillator:source, createBufferSource:source
  }};
  context.ParkMusic.openEffects=()=>output;
  installTourPark({setTourVehicle(){},visitors:()=>[{vehicle:"helicopter",id:2,position:[0,32,0],yaw:0}]});
  drawTourFrame();
  assert.equal(sources.length,0);

  const key=code=>window.fire("keydown",{target:canvas,code});
  key("Digit1");
  const [engine,noise]=sources, idle=engine.frequency.value;
  assert.ok(idle>0 && noise.loop);
  key("KeyW");
  for(let i=0;i<13;i++) stepVehicle(.05);
  assert.ok(engine.frequency.value>idle);
  const tyres=noise.firstOutput.firstOutput.gain;
  assert.equal(tyres.value,0);
  get("vehicle-drift").fire("pointerdown",{button:0,pointerId:7});
  key("KeyD");
  stepVehicle(.05);
  assert.ok(tyres.value>0);
  key("KeyE");
  assert.ok(engine.stopped && noise.stopped);

  get("vehicle-button").click();
  get("fly-helicopter").click();
  const rotor=sources.at(-1), hover=rotor.playbackRate.value;
  assert.ok(rotor.loop && hover>0 && !rotor.stopped);
  get("vehicle-up").fire("pointerdown",{button:0,pointerId:8});
  stepVehicle(.05);
  assert.ok(rotor.playbackRate.value>hover);
  window.fire("blur");
  assert.equal(rotor.playbackRate.value,hover);
  get("mode-action").click();
  assert.ok(rotor.stopped);
  for(let i=0;i<150;i++) stepVehicle(.05);
  assert.equal(sources.length,3);
});

test("touch driver can drift, brake and tap out while moving beside a remote static Astra", () => {
  const {get,window,canvas,drawTourFrame,camera,installTourPark}=tourHarness({touch:true});
  installTourPark({setTourVehicle(){},visitors:()=>[{vehicle:"astra",id:3,position:[0,0,0],yaw:.4}]});
  get("vehicle-button").click();
  get("drive-astra").click();
  const frame=()=>drawTourFrame(true,50);
  window.fire("keydown",{target:canvas,code:"KeyW"});
  for (let i=0;i<13;i++) frame();
  const drift=get("vehicle-drift");
  assert.equal(drift.hidden,false);
  drift.fire("pointerdown",{button:0,pointerId:7});
  window.fire("keydown",{target:canvas,code:"KeyD"});
  for (let i=0;i<4;i++) frame();
  const objects=frame();
  assert.ok(objects.some(o=>o.model==="astraLive") && objects.some(o=>o.model==="astra"));
  assert.ok(camera().wheelSpin[2]>camera().wheelSpin[3]);
  drift.fire("pointerup",{pointerId:7});
  get("vehicle-brake").fire("pointerdown",{button:0,pointerId:8});
  for(let i=0;i<4;i++) frame();
  assert.ok(camera().kart[0]<0);
  assert.doesNotMatch(get("vehicle-value").textContent,/^0 km/);
  get("mode-action").click();
  assert.equal(get("vehicle-pedals").hidden,true);
  assert.equal(get("vehicle-gauge").hidden,true);
});

test("pilot input tilts only the local helicopter and blur arrests its momentum", () => {
  const {window,canvas,drawTourFrame,visitorPose,installTourPark}=tourHarness();
  const peer={vehicle:"helicopter",id:3,position:[10,32,10],yaw:0};
  installTourPark({setTourVehicle(){},visitors:()=>[peer]});
  const frame=()=>drawTourFrame(true,50);
  for(const code of ["Digit2","KeyW","KeyD","Space"]) window.fire("keydown",{target:canvas,code});
  for(let i=0;i<20;i++) frame();
  const objects=frame(), body=objects.find(o=>o.id==="local:helicopter");
  assert.ok(Math.hypot(...body.tilt)>.3);
  assert.equal(body.tilt,objects.find(o=>o.id==="local:helicopter:rotor").tilt);
  assert.equal(objects.find(o=>o.id==="pv:3").tilt,undefined);
  const before=visitorPose();
  window.fire("blur");
  const stopped=frame();
  assert.deepEqual(visitorPose(),before);
  assert.equal(Math.hypot(...stopped.find(o=>o.id==="local:helicopter").tilt),0);
});

test("touch controls clear on blur, parachuting cannot be skipped and the next takeoff works", () => {
  const {get,window,visitorPose,drawTourFrame,installTourPark,stepVehicle}=tourHarness({touch:true});
  const models=[];
  installTourPark({setTourVehicle:kind=>models.push(kind),visitors:()=>[]});
  get("glasses-toggle").click();
  get("vehicle-button").click();
  get("fly-helicopter").click();
  assert.equal(get("vehicle-pedals").hidden,false);
  assert.equal(get("joystick").hidden,false);
  assert.equal(get("jump").hidden,true);
  const before=visitorPose();
  const rise=get("vehicle-up");
  rise.fire("pointerdown",{button:0,pointerId:2});
  stepVehicle(.05);
  const high=visitorPose();
  assert.ok(high[1]>before[1]);
  window.fire("blur");
  stepVehicle(.05);
  assert.deepEqual(visitorPose(),high);
  const objects=drawTourFrame(true);
  for(const name of ["helicopter","helicopterRotor"]) assert.ok(objects.some(o=>o.model===name));
  get("mode-action").click();
  assert.deepEqual(visitorPose(),high);
  assert.ok(drawTourFrame(true).some(o=>o.model==="parachute"));
  assert.equal(get("vehicle-pedals").hidden,true);
  get("glasses-toggle").click();
  get("go-view").click();
  get("mode-action").click();
  stepVehicle(.05);
  assert.ok(visitorPose()[1]<high[1] && visitorPose()[1]>high[1]-1);
  assert.deepEqual(models,["helicopter","parachute"]);
  for(let i=0;i<150;i++) stepVehicle(.05);
  assert.equal(get("jump").hidden,false);
  assert.equal(get("mode-action").hidden,true);
  assert.deepEqual(models,["helicopter","parachute",undefined]);
  get("fly-helicopter").click();
  assert.ok(drawTourFrame(true).some(o=>o.model==="helicopter"));
});

test("remote tour vehicles have their own poses and local-only rotor motion", () => {
  const {installTourPark,drawTourFrame,get}=tourHarness();
  const position=[12,35,10], yaw=.5;
  const peers=["astra","helicopter","parachute"].map((vehicle,id)=>({vehicle,id,position,yaw}));
  installTourPark({visitors:()=>peers});
  const frame=()=>drawTourFrame(true,50);
  const first=frame();
  for(const peer of peers) {
    const model=first.find(o=>o.model===peer.vehicle);
    assert.deepEqual(model.position,position);
    assert.equal(model.yaw,yaw);
  }
  get("glasses-toggle").click();
  const rotor=objs=>objs.find(o=>o.model==="helicopterRotor").yaw;
  assert.notEqual(rotor(first),rotor(frame()));
  peers.length=0;
  assert.ok(!frame().some(o=>o.id?.startsWith("pv:")));
});

test("minimap reuses the static map while markers move, independently of the guide and resolution", () => {
  const {get,document,drawMap,districtPoint,installTourPark}=tourHarness();
  const bases=[], visitors=[], moves=[], position=[12,0,17];
  installTourPark({visitors:()=>[{position}]});
  const context=()=>({
    beginPath(){},closePath(){},fill(){},stroke(){},moveTo(){},lineTo(){},arc(){},setLineDash(){},
    clearRect(){},fillRect(){},strokeText(){},fillText(){},save(){},restore(){},translate(){},rotate(){},setTransform(){}
  });
  const background=context();
  let fills=0;
  background.fillRect=()=>fills++;
  const createElement=document.createElement;
  document.createElement=tag=>tag==="canvas" ? {getContext:()=>background} : createElement(tag);
  const ctx={...context(),drawImage:base=>bases.push(base),arc:x=>visitors.push(x),translate:x=>moves.push(x)};
  const map=Object.assign(get("map"),{width:320,height:156,getContext:()=>ctx});
  drawMap(map);
  districtPoint(100,120);
  position[0]+=10;
  drawMap(map);
  assert.equal(fills,1);
  assert.equal(bases.length,2);
  assert.equal(bases[0],bases[1]);
  assert.ok(visitors[1]>visitors[0]);
  assert.notEqual(moves[0],moves[2]); // The player and compass are drawn in that order.

  const guide=Object.assign(get("guide-map"),{clientWidth:720,clientHeight:500,getContext:context});
  get("landmark-view").value="";
  drawMap(guide,true);
  assert.match(guide.getAttribute("aria-label"),/园区建筑/);
  drawMap(map);
  assert.equal(fills,1);
  map.width=480;
  drawMap(map);
  assert.equal(fills,2);
  assert.equal(bases.at(-1).width,480);
  assert.notEqual(visitors.at(-1),visitors.at(-2));
});

test("looking up keeps visitor names clear of the helicopter tail and parachute", () => {
  const {get,drawNames}=tourHarness(), labels=[];
  const ctx={clearRect(){},fillRect(){},measureText:()=>({width:60}),fillText:(_,x,y)=>labels.push(y)};
  Object.assign(get("visitor-names"),{hidden:false,clientWidth:900,clientHeight:550,getContext:()=>ctx});
  const pitch=1.05, camera={eye:[0,0,0],pitch,yaw:0};
  const visitors=["helicopter","parachute"].map(vehicle=>({vehicle,name:"游客",
    position:[0,36*Math.sin(pitch),-36*Math.cos(pitch)]}));
  drawNames(camera,visitors,100);
  assert.equal(labels.length,2);
  for(const y of labels) assert.ok(y<210 && y>0);
});

test("virtual district notices resist boundary crossings and reset when leaving", () => {
  const {get,districtPoint,districtStops,updateDistrictNotice,mapPoint} = tourHarness();
  const c=districtStops.find(stop=>stop.id==="C"), d=districtStops.find(stop=>stop.id==="D");
  districtPoint(...c.view);
  get("glasses-toggle").click();
  const notice=get("district-notice");
  // The rail crosses the C/D sky blend east of the midpoint between the stations.
  const nearBoundary=mapPoint([910,665]);
  districtPoint(...nearBoundary);
  updateDistrictNotice(2);
  assert.equal(notice.hidden,true);
  districtPoint(...d.view);
  updateDistrictNotice(.7);
  districtPoint(...c.view);
  updateDistrictNotice(.1);
  districtPoint(...d.view);
  updateDistrictNotice(.7);
  assert.equal(notice.hidden,true);
  updateDistrictNotice(.6);
  assert.match(notice.textContent,/进入 D 区/);
  assert.equal(notice.hidden,false);
  districtPoint(...nearBoundary);
  updateDistrictNotice(3);
  assert.equal(notice.hidden,true);
  get("glasses-toggle").click();
  assert.equal(notice.hidden,true);
});

test("a complete virtual train loop announces each rendered district once and keeps the next station", () => {
  const {get,drawTourFrame,districtStops}=tourHarness();
  get("ride").click();
  get("glasses-toggle").click();
  const notice=get("district-notice"), destination=get("welcome-destination"), status=get("welcome-distance");
  const announced=[], arrivals=[];
  let previousNotice, stopped=true;
  for(let tick=0;tick<5000 && arrivals.length<8;tick++){
    drawTourFrame(false,50);
    const text=notice.hidden ? null : notice.textContent;
    if(text && text!==previousNotice){
      const zone=text.match(/进入 ([A-H]) 区/)[1];
      announced.push(zone);
      assert.equal(status.textContent,"下一站");
      assert.equal(destination.textContent,districtStops.find(stop=>stop.id===zone).station);
    }
    previousNotice=text;
    const atStation=status.textContent==="停靠中";
    if(atStation && !stopped)arrivals.push(districtStops.find(stop=>stop.station===destination.textContent).id);
    stopped=atStation;
  }
  assert.deepEqual(arrivals,["D","E","F","G","H","A","B","C"]);
  assert.deepEqual(announced,arrivals);
});

test("walking shares its blended district with the visor and notice even when G station is closer", () => {
  const {document,get,drawTourFrame,districtPoint,mapPoint}=tourHarness({touch:true});
  let festival;
  document.body.classList.toggle=(name,enabled)=>{if(name==="festival-visor")festival=enabled;};
  get("glasses-toggle").click();
  assert.equal(drawTourFrame(false,50).atmosphere.cyberView,1);
  const [x,z]=mapPoint([843.5,613.7]);
  districtPoint(x,z);
  const blend=drawTourFrame(false,50).atmosphere;
  assert.ok(blend.cyberView>0 && blend.spring>0);
  assert.equal(festival,false);
  assert.equal(get("district-notice").hidden,true);
  for(let i=0;i<32;i++)drawTourFrame(false,50);
  assert.equal(festival,true);
  assert.match(get("district-notice").textContent,/进入 D 区/);
  get("glasses-toggle").click();
  assert.equal(festival,false);
  assert.equal(get("district-notice").hidden,true);
  assert.equal(drawTourFrame(false,50).atmosphere,undefined);
});

test("teleporting on foot or skipping a station discards the previous sky without an entry notice", () => {
  const {get,drawTourFrame,visitTrial}=tourHarness();
  get("glasses-toggle").click();
  assert.equal(drawTourFrame(false,50).atmosphere.cyberView,1);
  visitTrial("sakura-town");
  const sky=drawTourFrame(false,50).atmosphere;
  assert.equal(sky.spring,1);
  assert.equal(sky.cyberView,0);
  assert.equal(get("district-notice").hidden,true);
  get("ride").click();
  drawTourFrame(false,50);
  get("next-station").click();
  assert.equal(drawTourFrame(false,50).atmosphere.pixelClouds,1);
  assert.equal(get("district-notice").hidden,true);
});

for (const touch of [false,true]) {
  test(`E villagers pause for a conversation and restore walking (${touch ? "touch" : "keyboard"})`,()=>{
    const {get,canvas,window,document,drawTourFrame,camera,walk,lockRequests,visitDistrict}=tourHarness({touch});
    const button=get("talk-villager"), dialog=get("villager-dialog");
    const key=code=>window.fire("keydown",{target:canvas,code});
    const tap=element=>{
      const pointer={pointerId:3,pointerType:"touch",button:0,clientX:554,clientY:350};
      element.fire("pointerdown",pointer);
      element.fire("pointerup",pointer);
    };
    dialog.showModal=()=>{dialog.open=true;};
    dialog.close=()=>{dialog.open=false;dialog.fire("close");};
    Object.assign(canvas,{clientWidth:1200,clientHeight:710,
      getBoundingClientRect:()=>({left:0,top:0,width:1200,height:710})});
    get("glasses-toggle").click();
    visitDistrict("E");
    const carpenter=()=>drawTourFrame(true,50).find(o=>o.model==="villager-carpenter");
    const initial=carpenter(), before=camera();
    assert.ok(initial && !button.hidden);
    assert.match(get("villager-prompt").textContent,/阿栗/);
    key("KeyH");
    assert.ok(carpenter() && button.hidden);
    key("KeyE");
    assert.ok(!dialog.open);
    key("KeyH");
    key("KeyW");
    if(touch)tap(canvas);
    else {
      document.pointerLockElement=canvas;
      key("KeyE");
    }
    assert.equal(dialog.open,true);
    assert.equal(document.pointerLockElement,null);
    assert.equal(lockRequests(),0);
    const stopped=carpenter();
    assert.ok(button.hidden);
    assert.notDeepEqual(camera(),before);
    const greeting=get("villager-line").textContent;
    tap(get("villager-directions"));
    assert.match(get("villager-line").textContent,/方境/);
    tap(get("villager-story"));
    assert.match(get("villager-line").textContent,/钟伯/);
    key("KeyD");
    key("KeyH");
    get("glasses-toggle").click();
    assert.deepEqual(carpenter(),stopped);
    get("villager-bye").click();
    assert.equal(document.activeElement,canvas);
    walk(.1);
    assert.deepEqual(camera(),before);
    assert.notDeepEqual(carpenter().position,stopped.position);
    tap(button);
    assert.equal(dialog.open,true);
    assert.equal(get("villager-line").textContent,greeting);
    dialog.close();
    get("glasses-toggle").click();
    assert.equal(carpenter(),undefined);
    assert.ok(button.hidden);
    key("KeyE");
    assert.equal(dialog.open,false);
  });
}

test("both E games retain solo park presence and wait for GOBE shutdown before rejoining", async () => {
  for (const id of ['minecraft','minecraft-moba']) {
    let activity, stops=0, rejoins=0;
    const park=Promise.withResolvers(), game=Promise.withResolvers();
    const {get,visitTrial,installParkHandoff,window,canvas}=tourHarness({
      pixelEntry:{start(options){activity=options;return {closed:game.promise};}}
    });
    const modal=get('pixel-game-modal');
    modal.showModal=()=>{modal.open=true;};
    modal.close=()=>{modal.open=false;};
    get('glasses-toggle').click();
    visitTrial(id);
    installParkHandoff(()=>{stops++;return park.promise;},()=>{rejoins++;});
    window.fire('keydown',{code:'KeyF',target:canvas});
    await new Promise(setImmediate);
    assert.equal(stops,0);
    const handoff=activity.host.enterDuelRoom();
    assert.equal(stops,1);
    park.resolve();
    await handoff;
    activity.finish({status:'exit'});
    assert.equal(rejoins,0);
    game.resolve();
    await new Promise(setImmediate);
    assert.equal(rejoins,1);
    assert.equal(modal.open,false);
  }
});

test("kart matching leaves the park only on request and restores it after the race client closes", async () => {
  const {get,window,canvas,visitTrial,installParkHandoff,installKart,drawTourFrame,visitorPose}=tourHarness();
  get("glasses-toggle").click();
  visitTrial("kart-race");
  const pose=visitorPose(), park=Promise.withResolvers(), game=Promise.withResolvers();
  let activity, stops=0, rejoins=0, matched=0;
  installParkHandoff(()=>{stops++;return park.promise;},()=>{rejoins++;});
  installKart(options=>{
    activity=options;
    return {
      stepFrame:()=>({camera:{},parkPose:[1,2,3,4]}),
      get closed(){assert.ok(options.signal.aborted); return game.promise;}
    };
  });
  window.fire("keydown",{code:"KeyE",target:canvas});
  await new Promise(setImmediate);
  assert.equal(stops,0);
  drawTourFrame();
  assert.deepEqual(visitorPose(),pose,"racing never replaces the visitor's position");
  const match=async()=>{await activity.host.enterDuelRoom(); matched++;};
  const ready=Promise.all([match(),match()]);
  await new Promise(setImmediate);
  assert.equal(stops,1);
  assert.equal(matched,0);
  park.resolve();
  await ready;
  activity.finish({status:"exit"});
  activity.finish({status:"exit"});
  await new Promise(setImmediate);
  assert.equal(rejoins,0);
  assert.deepEqual(visitorPose(),pose);
  game.resolve();
  await new Promise(setImmediate);
  assert.equal(rejoins,1);
});

test("offline kart players can cancel and reenter without a park connection", async () => {
  const {get,visitTrial,installKart}=tourHarness({touch:true});
  get("presence").hidden=true;
  get("glasses-toggle").click();
  visitTrial("kart-race");
  const closing=Promise.withResolvers();
  let activity, ready=false;
  installKart(options=>{activity=options;return {closed:closing.promise};});
  const enter=async()=>{
    const pointer={pointerId:3,pointerType:"touch",clientX:554,clientY:350};
    get("kart-trial").fire("pointerdown",pointer);
    get("kart-trial").fire("pointerup",pointer);
    await new Promise(setImmediate);
    return activity;
  };
  const first=await enter();
  await first.host.enterDuelRoom();
  first.finish({status:"exit"});
  const next=await enter();
  assert.notEqual(next,first);
  const matching=next.host.enterDuelRoom().then(()=>{ready=true;});
  await new Promise(setImmediate);
  assert.equal(ready,false);
  closing.resolve();
  await matching;
  next.finish({status:"exit"});
  assert.equal(get("presence").hidden,true);
});

test("D7 does not expose a floor-battle entrance", () => {
  const {get,guideViewpoints,walkD7,window,canvas} = tourHarness();
  get("glasses-toggle").click();
  walkD7();
  assert.equal(guideViewpoints().some(view => view.activityId === "floor-battle"), false);
  window.fire("keydown",{code:"KeyF",target:canvas});
  const html = fs.readFileSync(require.resolve("../index.html"), "utf8");
  assert.doesNotMatch(html, /id="floor-battle-(?:trial|modal)"/);
});
test("the CF trial uses the active high-quality campus renderer and restores its canvas", () => {
  const storage=new Map([["lianqiu-tour-quality","high"]]);
  const {get,mountCfTest}=tourHarness({storage});
  const canvas=get("scene"), neighbor={};
  const controller=new AbortController(), calls=[];
  const home={insertBefore(node,next){assert.equal(next,neighbor);node.parentNode=this;}};
  const target={prepend(node){assert.equal(node,canvas);node.parentNode=this;}};
  Object.assign(canvas,{parentNode:home,nextSibling:neighbor,width:1750,height:1050});
  const renderer={reset(){},registerDistrict(geometry){calls.push(geometry);},frame(camera,trains){calls.push({camera,trains});}};
  const view=mountCfTest(renderer,target,source=>source,controller.signal);
  assert.equal(view.quality.level,"high");
  assert.equal(canvas.parentNode,target);
  assert.equal(calls[0],view.geometry);
  const rendered=view.draw(view.pose,100);
  assert.equal(rendered.width,1750);
  assert.equal(calls[1].camera.district,true);
  assert.equal(calls[1].trains.length,0);
  controller.abort();
  assert.equal(canvas.parentNode,home);
  assert.equal(storage.get("lianqiu-tour-quality"),"high");
});

test("cropped campus colour and activity depth use the same tree budget without mutating the saved district",()=>{
  const storage=new Map([["lianqiu-tour-quality","low"]]);
  const {get,mountCfTest,LakeRender,renderSettings}=tourHarness({storage});
  const signal=new AbortController();
  const canvas=get("scene"),target={prepend(){}};
  Object.assign(canvas,{parentNode:{insertBefore(){}},width:1080,height:600});
  const plant=x=>({kind:"city",pose:[x,0,-2,0,1,1,1,0]});
  const buffer=data=>({count:data.length/10});
  const campus=LakeRender.upload({solid:[],canopy:[],distantCanopy:[],occluders:[],plants:{groups:[],data:[]},
    water:{data:[]},train:{data:[]}},buffer);
  let district,original;
  const renderer={reset(){},registerDistrict(section){
    original=section.plants.groups[0];
    district=LakeRender.upload(section,buffer,campus);
  }};
  const view=mountCfTest(renderer,target,source=>({...source,plants:[plant(2),plant(50),plant(145)]}),signal.signal);
  const camera={eye:[0,1,0],yaw:0,pitch:0,district:true};
  campus.updateRegions(camera,renderSettings().tier,false);
  const calls=[],group=view.geometry.plants.groups[0];
  district.campus([],camera.eye,view.quality.foliage,()=>{},null,{view:LakeRender.view(camera,1080,600),
    drawPlants:(mesh,first,count)=>calls.push([mesh.count,first,count])});
  assert.deepEqual(calls,[[group.mid.length/10,0,1],[group.far.length/10,1,1]]);
  assert.deepEqual([2,50,145].map(x=>group.levelAt(x*x,view.quality.foliage)),["mid","far",null]);
  assert.equal(group.levelAt(145**2,0),"far");
  assert.equal(original.levelAt(4,view.quality.foliage),"near");
  signal.abort();
});

test("Royale inherits virtual-world ground distance and keeps full aerial coverage at the active tour quality", () => {
  const storage=new Map([["lianqiu-tour-quality","high"]]);
  const {get,mountRoyaleTest}=tourHarness({storage});
  get("glasses-toggle").fire("click");
  const canvas=get("scene"), neighbor={};
  const home={insertBefore(node,next){assert.equal(next,neighbor);node.parentNode=this;}};
  const target={prepend(node){assert.equal(node,canvas);node.parentNode=this;}};
  Object.assign(canvas,{parentNode:home,nextSibling:neighbor,width:1750,height:1050,clientWidth:1000,clientHeight:600});
  const cameras=[], renderer={reset(){},frame(camera){cameras.push(camera);}};
  for(const [preset,meters] of [["near",100],["medium",200],["far",500],["max",3400]]) {
    get("view-distance-options").fire("click",{target:get("view-distance-"+preset)});
    const controller=new AbortController();
    const view=mountRoyaleTest(renderer,target,controller.signal);
    assert.equal(view.quality.level,"high");
    assert.equal(view.quality.label,"高画质");
    assert.equal(view.overview.eye[1],137);
    assert.equal(canvas.parentNode,target);
    assert.equal(view.draw(view.overview,100).width,1750);
    assert.equal(cameras.at(-1).district,undefined);
    assert.equal(cameras.at(-1).far,3400);
    assert.equal(cameras.at(-1).aerial,true);
    const flight=view.draw({...view.overview,far:meters},150);
    assert.equal(flight.far,3400);
    assert.ok(flight.aerialFarPlane);
    const ground=view.draw(view.pose,200);
    assert.equal(ground.far,meters);
    assert.equal(ground.aerialFarPlane,undefined);
    assert.equal(cameras.at(-1).far,meters);
    controller.abort();
    assert.equal(canvas.parentNode,home);
    assert.equal(storage.get("lianqiu-tour-quality"),"high");
  }
});

test("tour frame cap defaults to 45 on touch and keeps fractional refresh intervals",()=>{
  for (const hz of [60,90,120]) {
    const {get,drawTourFrame}=tourHarness({touch:true,storage:new Map([["lianqiu-tour-frame-rate","invalid"]])});
    assert.equal(get("frame-rate-45").getAttribute("aria-pressed"),"true");
    let frames=0;
    for (let i=0;i<hz;i++) if (drawTourFrame(false,1000/hz)) frames++;
    assert.equal(frames,45);
    assert.ok(drawTourFrame(false,1000));
    assert.equal(drawTourFrame(false,5),undefined);
  }
});

test("low touch tours idle at 24 fps, wake on input and preserve the chosen limit",()=>{
  for(const hz of [60,90,120]){
    const storage=new Map([["lianqiu-tour-quality","low"],["lianqiu-tour-frame-rate","45"]]);
    const {get,drawTourFrame,canvas,window}=tourHarness({touch:true,storage});
    const second=()=>{
      let frames=0;
      for(let i=0;i<hz;i++)if(drawTourFrame(false,1000/hz))frames++;
      return frames;
    };
    assert.equal(second(),45);
    second();second();
    assert.equal(second(),24);
    assert.equal(get("frame-rate-45").getAttribute("aria-pressed"),"true");
    assert.ok(drawTourFrame(false,50));
    canvas.fire("pointerdown",{button:0,pointerId:3,clientX:10,clientY:10});
    assert.ok(drawTourFrame(false,1),"touch wakes on the next tick");
    assert.equal(second(),45);
    canvas.fire("lostpointercapture",{pointerId:3});
    second();second();second();
    assert.equal(second(),24);
    window.fire("keydown",{target:canvas,code:"KeyW"});
    assert.ok(drawTourFrame(false,1),"keyboard wakes without waiting for an idle frame");
    assert.equal(second(),45);
    window.fire("keyup",{target:canvas,code:"KeyW"});
    assert.equal(storage.get("lianqiu-tour-frame-rate"),"45");
  }
});

test("idle pacing only applies to stationary low touch views, including aerial views",()=>{
  const count=(tour,seconds)=>Array.from({length:seconds*60},()=>tour.drawTourFrame(false,1000/60)).filter(Boolean).length;
  for(const [touch,level] of [[true,"balanced"],[false,"low"],[true,"low"]]){
    const storage=new Map([["lianqiu-tour-quality",level],["lianqiu-tour-frame-rate","0"]]);
    const tour=tourHarness({touch,storage});
    tour.get("aerial").click();
    count(tour,3);
    assert.equal(count(tour,1),touch && level==="low"?24:60);
    tour.canvas.fire("wheel",{deltaY:20});
    assert.ok(tour.drawTourFrame(false,1));
    assert.equal(count(tour,1),60);
    tour.get("ride").click();
    assert.equal(count(tour,4),240);
  }
});

test("desktop starts uncapped and frame rate changes apply immediately and persist",()=>{
  const storage=new Map();
  const {get,drawTourFrame}=tourHarness({storage});
  assert.equal(get("frame-rate-0").getAttribute("aria-pressed"),"true");
  for (const rate of [30,45,60,0]) {
    get("frame-rate-options").fire("click",{target:get("frame-rate-"+rate)});
    assert.equal(get("frame-rate-"+rate).getAttribute("aria-pressed"),"true");
    let frames=0;
    for (let i=0;i<120;i++) if (drawTourFrame(false,1000/120)) frames++;
    assert.equal(frames,rate || 120);
  }
  assert.equal(tourHarness({touch:true,storage}).get("frame-rate-value").textContent,"不限");
});

test("automatic quality stays fixed through frame rate changes, world switches and manual overrides",()=>{
  const key="lianqiu-tour-quality",storage=new Map([[key,"auto"]]);
  const {get,drawTourFrame,poses,context,renderSettings}=tourHarness({storage});
  context.devicePixelRatio=2;
  const size=()=>Array.from(renderSettings().size({clientWidth:1920,clientHeight:1080}));
  const checkAuto=()=>{
    assert.equal(get("quality-backend").textContent,"WebGL 2 · 均衡");
    assert.equal(get("quality-choice").textContent,"自动");
    assert.equal(get("quality-auto").getAttribute("aria-pressed"),"true");
    assert.equal(storage.get(key),"auto");
    assert.deepEqual(size(),[1600,900]);
  };
  const select=mode=>{
    get("settings-button").click();
    get("quality").click();
    get("quality-menu").fire("click",{target:get("quality-"+mode)});
    get("settings-button").click();
  };
  checkAuto();
  for(let i=0;i<500;i++)drawTourFrame(false,80);
  checkAuto();
  get("glasses-toggle").click();
  for(let i=0;i<1000;i++)drawTourFrame(false,16);
  checkAuto();
  assert.equal(poses()[0].far,200);
  select("high");
  assert.equal(get("quality-choice").textContent,"高画质");
  assert.equal(storage.get(key),"high");
  assert.deepEqual(size(),[2560,1440]);
  context.navigator={hardwareConcurrency:2,deviceMemory:2};
  select("auto");
  checkAuto();
});

test("settings suspend walking and reopen with the quality choices collapsed", () => {
  const {document,window,get,canvas,walk,camera} = tourHarness();
  const settings = get("settings-button"), panel = get("settings-panel");
  const quality = get("quality"), choices = get("quality-menu");
  const eye = camera().eye;
  const forward = {code:"KeyW",target:canvas};
  window.fire("keydown",forward);
  settings.fire("click");
  assert.equal(panel.hidden,false);
  assert.equal(settings.getAttribute("aria-expanded"),"true");
  window.fire("keydown",forward);
  walk(.1);
  assert.deepEqual(camera().eye,eye);
  document.fire("pointerdown",{target:get("music-toggle")});
  quality.fire("click");
  assert.equal(choices.hidden,false);
  document.fire("keydown",{key:"Escape",target:quality});
  assert.equal(choices.hidden,true);
  assert.equal(panel.hidden,false);
  assert.equal(document.activeElement,quality);
  document.fire("keydown",{key:"Escape",target:quality});
  assert.equal(panel.hidden,true);
  assert.equal(document.activeElement,settings);
  walk(.1);
  assert.deepEqual(camera().eye,eye);
  window.fire("keydown",forward);
  walk(.1);
  assert.notDeepEqual(camera().eye,eye);

  settings.fire("click");
  quality.fire("click");
  get("more-button").fire("click");
  assert.equal(panel.hidden,true);
  assert.equal(choices.hidden,true);
  assert.equal(get("more-panel").hidden,false);
  settings.fire("click");
  assert.equal(get("more-panel").hidden,true);
  assert.equal(panel.hidden,false);
  assert.equal(choices.hidden,true);
  document.fire("pointerdown",{target:canvas});
  assert.equal(panel.hidden,true);
  assert.equal(settings.getAttribute("aria-expanded"),"false");
});

test("treasure hunt opens from more and returns focus to its menu button", () => {
  const html = fs.readFileSync(require.resolve("../index.html"), "utf8");
  assert.match(html, /id="more-panel"[\s\S]*?id="hunt-button"[\s\S]*?<\/div>/);
  const {get,document} = tourHarness();
  const hunt = get("hunt"), more = get("more-button"), panel = get("more-panel");
  hunt.showModal = () => { hunt.open = true; };
  more.fire("click");
  assert.equal(panel.hidden,false);
  get("hunt-button").fire("click");
  assert.equal(hunt.open,true);
  assert.equal(panel.hidden,true);
  assert.equal(more.getAttribute("aria-expanded"),"false");
  hunt.fire("close");
  assert.equal(document.activeElement,more);
});

test("view distance settings apply to the rendered camera and are restored across visits", () => {
  const key = "lianqiu-tour-view-distance", virtualKey = "lianqiu-virtual-view-distance";
  const storage = new Map([[key,"constructor"],[virtualKey,"__proto__"]]);
  const {get,poses} = tourHarness({storage});
  const toggleSettings = () => get("settings-button").fire("click");
  const toggleGlasses = () => get("glasses-toggle").fire("click");
  const select = preset => get("view-distance-options").fire("click",{target:get("view-distance-"+preset)});
  const displayed = () => get("view-distance-value").textContent;
  const far = () => poses()[0].far;
  assert.equal(far(),undefined);
  assert.equal(displayed(),"全景");
  assert.equal(get("view-distance-max").getAttribute("aria-pressed"),"true");
  toggleSettings();
  select("near");
  assert.equal(far(),100);
  assert.equal(displayed(),"100 米");
  assert.equal(get("view-distance-near").getAttribute("aria-pressed"),"true");
  assert.equal(get("view-distance-max").getAttribute("aria-pressed"),"false");
  assert.equal(storage.get(key),"near");
  toggleSettings();

  get("aerial").fire("click");
  assert.ok(far() > 1060 && far() < 3400);
  get("mode-action").fire("click");
  assert.equal(far(),100);
  toggleGlasses();
  assert.equal(far(),200);
  toggleSettings();
  assert.equal(displayed(),"200 米");
  assert.equal(get("view-distance-medium").getAttribute("aria-pressed"),"true");
  assert.equal(get("view-distance-near").getAttribute("aria-pressed"),"false");
  select("max");
  assert.equal(far(),undefined);
  assert.equal(displayed(),"全景");
  select("far");
  assert.equal(far(),500);
  assert.equal(displayed(),"500 米");
  assert.equal(storage.get(virtualKey),"far");
  assert.equal(storage.get(key),"near");
  toggleSettings();
  toggleGlasses();
  assert.equal(far(),100);
  assert.equal(displayed(),"100 米");
  assert.equal(get("view-distance-near").getAttribute("aria-pressed"),"true");

  const reopened = tourHarness({storage});
  assert.equal(reopened.poses()[0].far,100);
  assert.equal(reopened.get("view-distance-near").getAttribute("aria-pressed"),"true");
  reopened.get("glasses-toggle").fire("click");
  assert.equal(reopened.poses()[0].far,500);
  assert.equal(reopened.get("view-distance-far").getAttribute("aria-pressed"),"true");
});

test("virtual world limits sight and restores the normal tour on exit", () => {
  const {document,window,canvas,walk,camera,poses,get,drawTourFrame}=tourHarness({
    reducedMotion:false,enter:false,huntSave:{clue:2,found:[1]}
  });
  const visor=get("arrival-visor"), toggle=get("glasses-toggle");
  const finishSweep=()=>{drawTourFrame();drawTourFrame();drawTourFrame(false,1200);};
  toggle.fire("click");
  assert.equal(visor.hidden,true);
  get("start").fire("click");
  const eye=camera().eye;
  assert.equal(poses()[0].far,undefined);
  assert.equal(poses()[4].id,2);
  assert.equal(get("hunt-button").hidden,false);
  assert.equal(get("aerial").hidden,false);
  assert.equal(get("more-button").hidden,false);
  assert.equal(get("hud").hidden,false);
  assert.equal(get("welcome-route").hidden,true);
  toggle.fire("click");
  toggle.fire("click");
  assert.equal(visor.hidden,false);
  assert.equal(toggle.disabled,true);
  assert.equal(visor.dataset.direction,"enter");
  assert.equal(visor.dataset.lensPreview,"pending");
  assert.equal(poses()[0].glasses,false);
  assert.equal(get("welcome-route").hidden,true);
  window.fire("keydown",{code:"KeyW",target:canvas});
  walk(.1);
  assert.deepEqual(camera().eye,eye);
  finishSweep();
  assert.equal(get("glasses-label").textContent,"退出虚拟世界");
  assert.equal(poses()[0].far,200);
  assert.equal(poses()[4],null);
  assert.equal(get("hunt-button").hidden,true);
  assert.equal(get("aerial").hidden,true);
  assert.equal(get("more-button").hidden,true);
  assert.equal(get("more-panel").hidden,true);
  assert.equal(drawTourFrame().glasses,true);
  assert.equal(visor.hidden,true);
  assert.equal(toggle.disabled,false);
  assert.equal(document.activeElement,canvas);
  assert.match(get("welcome-direction").textContent,/青色导引/);
  get("hunt-button").fire("click");
  assert.equal(get("hunt-photo").src,undefined);
  toggle.fire("click");
  assert.equal(visor.dataset.direction,"exit");
  assert.equal(poses()[0].glasses,true);
  finishSweep();
  assert.equal(drawTourFrame().glasses,false);
  assert.equal(get("welcome-route").hidden,true);
  assert.equal(get("glasses-label").textContent,"进入虚拟世界");
  assert.equal(poses()[0].far,undefined);
  assert.equal(poses()[4].id,2);
  assert.equal(get("hunt-button").hidden,false);
  assert.equal(get("aerial").hidden,false);
  assert.equal(get("more-button").hidden,false);
  assert.deepEqual(camera().eye,eye);

  toggle.fire("click");
  assert.equal(visor.dataset.direction,"enter");
  finishSweep();
  assert.equal(drawTourFrame().glasses,true);
  assert.equal(visor.hidden,true);
});

test("neither world exposes free flight controls or hints", () => {
  const html = fs.readFileSync(require.resolve("../index.html"), "utf8");
  assert.doesNotMatch(html,/id="(?:virtual-)?flight"|自由飞行|双击空格/);
});

test("entering the virtual world from the aerial tour restores the ground camera", () => {
  const {camera,poses,get}=tourHarness();
  const ground=camera();
  get("aerial").fire("click");
  assert.equal(get("mode-action").textContent,"回到地面");
  assert.ok(camera().eye[1]>150);
  assert.equal(poses()[0].far,undefined);

  get("glasses-toggle").fire("click");
  assert.equal(poses()[0].far,200);
  assert.equal(get("mode-action").hidden,true);
  assert.deepEqual(camera(),ground);
  get("aerial").fire("click");
  assert.deepEqual(camera(),ground);
});

test("a visor tap works without a synthesized click and consumes its compatibility click only once", () => {
  const {get}=tourHarness({touch:true});
  const toggle=get("glasses-toggle");
  const pointer={pointerType:"touch",pointerId:9,isPrimary:true,clientX:40,clientY:30};
  toggle.fire("pointerdown",{...pointer,timeStamp:100});
  toggle.fire("pointerup",{...pointer,timeStamp:125});
  assert.equal(toggle.getAttribute("aria-pressed"),"true");
  toggle.fire("click",{detail:1,timeStamp:135});
  assert.equal(toggle.getAttribute("aria-pressed"),"true");

  toggle.fire("pointerdown",{...pointer,timeStamp:400});
  toggle.fire("pointerup",{...pointer,clientX:78,timeStamp:440});
  toggle.fire("click",{detail:1,timeStamp:450});
  assert.equal(toggle.getAttribute("aria-pressed"),"true");
  toggle.fire("click",{detail:0,timeStamp:460});
  assert.equal(toggle.getAttribute("aria-pressed"),"false");
  toggle.fire("pointerdown",{...pointer,isPrimary:false,timeStamp:650});
  toggle.fire("pointerup",{...pointer,isPrimary:false,timeStamp:685});
  assert.equal(toggle.getAttribute("aria-pressed"),"true");
});

test("putting on the visor while riding keeps the train seat and look direction", () => {
  const {get,camera}=tourHarness();
  get("ride").fire("click");
  const seat=camera();
  for(const enabled of [true,false,true]){
    get("glasses-toggle").fire("click");
    assert.equal(get("glasses-toggle").getAttribute("aria-pressed"),String(enabled));
    assert.deepEqual(camera(),seat);
    assert.equal(get("rail-trip").hidden,false);
  }
});

test("the C6 lens previews the station while the real tour still owns the world state", () => {
  const {get,poses,drawTourFrame,stationCues,visorCaptures}=tourHarness({reducedMotion:false});
  const visor=get("arrival-visor"), toggle=get("glasses-toggle"), ticket=get("collect-station-ticket");
  toggle.fire("click");
  assert.equal(visor.dataset.lensPreview,"pending");
  assert.equal(drawTourFrame().glasses,false);
  assert.equal(visor.dataset.lensPreview,"captured");
  assert.deepEqual(visorCaptures,[get("scene")]);
  assert.equal(drawTourFrame().glasses,true);
  assert.equal(visor.dataset.lensPreview,"true");
  assert.equal(poses()[0].glasses,false);
  assert.equal(toggle.dataset.active,undefined);
  assert.equal(ticket.hidden,true);
  assert.ok(drawTourFrame(true).some(object=>object.model==="c6-station-sign"));
  assert.equal(drawTourFrame(false,600).far,200);
  assert.equal(poses()[0].glasses,false);
  drawTourFrame(false,500);
  assert.equal(poses()[0].glasses,true);
  drawTourFrame();
  assert.equal(visor.hidden,true);
  assert.equal(get("visor-reality").width,1);
  assert.deepEqual(stationCues,["visor"]);
});

test("a missing sunglasses sprite completes the switch and releases input",()=>{
  const {get,canvas,document,drawTourFrame,poses}=tourHarness({reducedMotion:false,propReady:false});
  get("glasses-toggle").click();
  drawTourFrame();
  assert.equal(poses()[0].glasses,true);
  assert.equal(get("arrival-visor").hidden,true);
  assert.equal(get("glasses-toggle").disabled,false);
  assert.equal(document.activeElement,canvas);
});

test("leaving during the lens sweep releases both canvases and allows a fresh capture",()=>{
  const {get,window,drawTourFrame,poses,visorCaptures}=tourHarness({reducedMotion:false});
  const toggle=get("glasses-toggle");
  toggle.click();drawTourFrame();drawTourFrame();drawTourFrame(false,640);
  window.fire("pagehide");
  assert.equal(poses()[0].glasses,false);
  assert.equal(get("arrival-visor").hidden,true);
  assert.equal(get("visor-sweep").width,1);
  assert.equal(get("visor-reality").width,1);
  toggle.click();drawTourFrame();drawTourFrame();drawTourFrame(false,1100);
  assert.equal(poses()[0].glasses,true);
  assert.equal(visorCaptures.length,2);
});

test("the lens previews the H rooftop in place and the target follows actual trial entrances",()=>{
  const {get,drawTourFrame,poses,visitTrial,camera}=tourHarness({reducedMotion:false});
  const toggle=get("glasses-toggle");
  const complete=()=>drawTourFrame(false,1100);
  toggle.fire("click");drawTourFrame();drawTourFrame();complete();
  visitTrial("kart-race");
  assert.equal(get("welcome-destination").textContent,"跑跑卡丁车试炼");
  assert.equal(get("welcome-distance").textContent,"0 米");
  const rooftop=camera();
  toggle.fire("click");
  assert.equal(drawTourFrame().glasses,true);
  assert.equal(drawTourFrame().glasses,false);
  assert.equal(poses()[0].glasses,true);
  complete();
  assert.deepEqual(camera(),rooftop);
  assert.equal(get("welcome-route").hidden,true);
  toggle.fire("click");
  assert.equal(drawTourFrame().glasses,false);
  assert.equal(drawTourFrame().glasses,true);
  assert.equal(poses()[0].glasses,false);
  complete();
  assert.deepEqual(camera(),rooftop);
  assert.equal(get("welcome-destination").textContent,"跑跑卡丁车试炼");
  visitTrial("monster-rise");
  assert.equal(get("welcome-destination").textContent,"怪兽试炼");
});

for (const touch of [false,true]) {
  test(`C6 ticket requires walking to it in glasses and stays claimed (${touch ? "touch" : "keyboard"})`, () => {
    const {window,get,canvas,walk,drawTourFrame,stationCues}=tourHarness({touch});
    const toggle=get("glasses-toggle"), ticket=get("collect-station-ticket");
    const collectByKey=()=>window.fire("keydown",{code:"KeyE",target:canvas});
    toggle.fire("click");
    ticket.fire("click");
    collectByKey();
    assert.equal(ticket.hidden,true);
    assert.deepEqual(stationCues,["visor"]);
    if (touch) {
      const joystick=get("joystick");
      joystick.getBoundingClientRect=()=>({left:0,top:0,width:82,height:82});
      joystick.setPointerCapture=()=>{};
      joystick.hasPointerCapture=()=>false;
      joystick.fire("pointerdown",{button:0,pointerId:1,clientX:41,clientY:0});
      for (let i=0;i<26;i++) walk(.05);
      joystick.fire("lostpointercapture",{pointerId:1});
    } else {
      window.fire("keydown",{code:"KeyW",target:canvas});
      for (let i=0;i<34;i++) walk(.05);
      window.fire("keyup",{code:"KeyW"});
    }
    drawTourFrame();
    assert.equal(ticket.hidden,false);
    toggle.fire("click");
    assert.equal(ticket.hidden,true);
    ticket.fire("click");
    assert.deepEqual(stationCues,["visor"]);
    toggle.fire("click");
    assert.equal(ticket.hidden,false);
    if (touch) ticket.fire("click");
    else collectByKey();
    assert.equal(ticket.hidden,true);
    assert.match(get("welcome-direction").textContent,/车票已领取/);
    assert.deepEqual(stationCues,["visor","visor","ticket"]);
    const claimed=drawTourFrame(true,1000/45);
    assert.ok(claimed.some(object=>object.model==="c6-station-sign-claimed"));
    assert.ok(!claimed.some(object=>object.model==="c6-station-ticket"));
    toggle.fire("click");
    assert.equal(drawTourFrame(true,1000/45).length,0);
    toggle.fire("click");
    ticket.fire("click");
    assert.equal(ticket.hidden,true);
    assert.equal(stationCues.filter(cue=>cue==="ticket").length,1);
  });
}

test("trial entries disappear at the same locations when leaving the virtual world", () => {
  const {camera,get,guideViewpoints,visitTrial}=tourHarness();
  const trials=[
    ["train-snake","train-trial"],
    ["monster-rise","monster-trial"],
    ["yugong","yugong-trial"],
    ["minecraft","minecraft-trial"],
    ["minecraft-moba","minecraft-moba-trial"],
    ["sakura-town","sakura-town-trial"],
    ["orbital-lift","lift-trial"],
    ["cf-trial","cf-trial"],
    ["rain-blackout","rain-trial"],
    ["lake-royale","royale-trial"]
  ];
  const toggle=()=>get("glasses-toggle").fire("click");
  for (const [id,button] of trials) {
    toggle();
    visitTrial(id);
    const location=camera();
    assert.equal(get(button).hidden,false,id);
    if(id!=="train-snake") assert.ok(guideViewpoints().some(view=>view.activityId===id),id);
    toggle();
    assert.equal(get(button).hidden,true,id);
    assert.ok(!guideViewpoints().some(view=>view.activityId===id),id);
    assert.deepEqual(camera(),location);
  }
  visitTrial("train-snake");
  assert.equal(get("station-ride").hidden,false);
  assert.equal(get("train-trial").hidden,true);
});

test("approaching the south gate keeps mouse lock until the player enters", () => {
  const {document,window,canvas,get,visitTrial,districtPoint,updateTrialButtons}=tourHarness();
  const modal=get("lift-modal");
  modal.showModal=()=>{modal.open=true;};
  modal.close=()=>{modal.open=false;};
  get("glasses-toggle").click();
  visitTrial("orbital-lift");
  districtPoint((860-900)*.86,(854-580)*.86);
  updateTrialButtons();
  assert.equal(get("lift-trial").hidden,true);
  const pointer={pointerId:1,pointerType:"mouse",button:0,clientX:400,clientY:300};
  canvas.fire("pointerdown",pointer);
  canvas.fire("pointerup",pointer);
  document.pointerLockElement=canvas;
  document.fire("pointerlockchange");
  districtPoint((887-900)*.86,(854-580)*.86);
  updateTrialButtons();
  assert.equal(get("lift-trial").hidden,false);
  assert.equal(document.pointerLockElement,canvas);
  window.fire("keydown",{code:"KeyF",target:canvas});
  assert.equal(modal.open,true);
  assert.equal(document.pointerLockElement,null);
  get("lift-back").click();
  assert.equal(modal.open,false);
  assert.equal(get("lift-trial").hidden,false);
});

test("the rain campaign receives the resolved preset and leaves the tour in auto mode",async()=>{
  const {get,visitTrial,rainTrial,renderSettings}=tourHarness();
  const modal=get("rain-modal");
  modal.showModal=()=>{modal.open=true;};
  modal.close=()=>{modal.open=false;};
  get("glasses-toggle").click();
  visitTrial("rain-blackout");
  let activity;
  rainTrial.load=async()=>({start(options){activity=options;}});
  get("rain-trial").click();
  await new Promise(setImmediate);
  assert.deepEqual({...activity.host.quality},{mode:"balanced",level:"balanced"});
  activity.finish({status:"exit"});
  assert.equal(renderSettings().mode,"auto");
  assert.equal(renderSettings().level,"balanced");
});

for (const touch of [true,false]) test("rain campaign cancels loading and restores G2 twice, touch="+touch, () => {
  const {window,canvas,get,camera,visitTrial}=tourHarness({touch});
  const modal=get("rain-modal"), button=get("rain-trial");
  modal.showModal=()=>{modal.open=true;};
  modal.close=()=>{modal.open=false;};
  get("glasses-toggle").click();
  visitTrial("rain-blackout");
  const before=camera();
  for (const code of ["KeyF","KeyE"]) {
    if (touch) {
      const tap={pointerType:"touch",pointerId:3,clientX:32,clientY:32};
      button.fire("pointerdown",tap);
      button.fire("pointerup",tap);
    } else window.fire("keydown",{code,target:canvas});
    assert.equal(modal.open,true);
    get("rain-back").click();
    assert.equal(modal.open,false);
    assert.deepEqual(camera(),before);
    assert.equal(button.hidden,false);
  }
});

test("gate transfer cancels while loading and restores the original pose on repeat entry", () => {
  const {window,canvas,camera,get,visitTrial}=tourHarness();
  const modal=get("lift-modal");
  modal.showModal=()=>{modal.open=true;};
  modal.close=()=>{modal.open=false;};
  get("glasses-toggle").click();
  visitTrial("orbital-lift");
  const before=camera();
  for(const code of ["KeyF","KeyE"]){
    window.fire("keydown",{code,target:canvas});
    assert.equal(modal.open,true);
    get("lift-back").click();
    assert.equal(modal.open,false);
    assert.deepEqual(camera(),before);
    assert.equal(get("lift-trial").hidden,false);
  }
});

for(const touch of [false,true])test(`south gate sign is the only transfer point (${touch?"touch":"keyboard"})`,()=>{
  const {get,camera,guideViewpoints,visitTrial}=tourHarness({touch});
  const modal=get("lift-modal");
  modal.showModal=()=>{modal.open=true;};
  modal.close=()=>{modal.open=false;};
  get("glasses-toggle").click();
  const entries=guideViewpoints().filter(v=>v.activityId==="orbital-lift" || v.activityId==="south-lift");
  assert.equal(entries.length,1);
  assert.equal(entries[0].name,"南二门 · 太空电梯发射场");
  visitTrial("orbital-lift");
  const before=camera();
  for(const id of ["lift-sign","lift-trial"]){
    get(id).click();
    assert.ok(modal.open);
    get("lift-back").click();
    assert.equal(modal.open,false);
    assert.deepEqual(camera(),before);
  }
  get("glasses-toggle").click();
  assert.ok(get("lift-trial").hidden);
});

test("pressing F opens the nearby trial immediately with the mouse locked and can be used again after exit", () => {
  const {document,window,canvas,get,media,visitTrial} = tourHarness();
  const trial = get("cf-trial"), modal = get("cf-modal");
  let openings = 0;
  modal.showModal = () => { modal.open = true; openings++; };
  modal.close = () => { modal.open = false; };
  const key = {code:"KeyF",target:canvas};

  get("glasses-toggle").click();
  visitTrial("cf-trial");
  const pointer = {pointerId:1,pointerType:"mouse",button:0,clientX:400,clientY:300};
  canvas.fire("pointerdown",pointer);
  canvas.fire("pointerup",pointer);
  document.pointerLockElement = canvas;
  document.fire("pointerlockchange");

  window.fire("keydown",{...key,ctrlKey:true});
  assert.equal(openings,0);
  assert.equal(document.pointerLockElement,canvas);

  window.fire("keydown",key);
  assert.equal(openings,1);
  assert.equal(document.pointerLockElement,null);
  modal.fire("cancel");
  assert.equal(modal.open,false);
  assert.equal(document.activeElement,trial);
  window.fire("keydown",{...key,target:trial,repeat:true});
  assert.equal(openings,1);
  window.fire("keyup",key);

  window.fire("keydown",{...key,target:trial});
  assert.equal(openings,2);
  modal.fire("cancel");
  media.matches = true;
  media.fire("change");
  window.fire("keydown",key);
  assert.equal(openings,2);
  trial.click();
  assert.equal(openings,3);
  modal.fire("cancel");
});

test("walk jump rises in place, publishes height, lands and ignores held Space", () => {
  const {window,canvas,walk,camera,visitorPose,media,get} = tourHarness();
  const eyeY = camera().eye[1], floor = visitorPose()[1];
  const space = {code: "Space", target: canvas};
  window.fire("keydown",space);
  walk(.34);
  assert.ok(camera().eye[1] > eyeY + .7);
  assert.ok(visitorPose()[1] > floor + .7);
  walk(.34);
  assert.equal(camera().eye[1],eyeY);
  window.fire("keydown",{...space,repeat:true});
  walk(.1);
  assert.equal(camera().eye[1],eyeY);
  get("open-chat").fire("click");
  window.fire("keydown",space);
  walk(.1);
  assert.equal(camera().eye[1],eyeY);
  get("close-chat").fire("click");
  media.matches = true;
  media.fire("change");
  assert.equal(get("jump").hidden,false);
  get("jump").fire("pointerdown",{button:0,pointerType:"touch",isPrimary:false});
  walk(.34);
  assert.ok(camera().eye[1] > eyeY + .7);
});

test("walking steps onto the southwest road shoulder and settles after stopping", () => {
  const {window,canvas,walk,walkFrom,camera,visitorPose,Campus} = tourHarness();
  walkFrom(-388.14,218.19);
  const low = visitorPose()[1], deck = Campus.surface(-388.14,218.69);
  assert.ok(deck-low > .7 && deck-low < .8);
  window.fire("keydown",{code:"KeyS",target:canvas});
  walk(.05);
  assert.ok(Math.abs(visitorPose()[1]-deck)<.001);
  window.fire("keyup",{code:"KeyS"});
  walk(.1);
  assert.equal(camera().eye[1],visitorPose()[1]+1.7);
  window.fire("keydown",{code:"KeyW",target:canvas});
  walk(.05);
  assert.ok(Math.abs(visitorPose()[1]-low)<.001);
});

for (const touch of [false,true]) test(`jump clears the northwest road edge without stacking height (${touch?"touch":"keyboard"})`, () => {
  const {window,canvas,get,walk,walkFrom,camera,visitorPose,Campus} = tourHarness({touch});
  walkFrom(-17.38,-245.3);
  const low = visitorPose()[1];
  if (touch) {
    const joystick=get("joystick");
    joystick.getBoundingClientRect=()=>({left:0,top:0,width:82,height:82});
    joystick.fire("pointerdown",{button:0,pointerId:1,clientX:41,clientY:82});
  } else window.fire("keydown",{code:"KeyS",target:canvas});
  walk(.1);
  assert.ok(visitorPose()[2]<-244.9,"cannot walk under the raised deck");
  if (touch) get("jump").fire("pointerdown",{button:0,pointerType:"touch",isPrimary:false});
  else window.fire("keydown",{code:"Space",target:canvas});
  for (let i=0;i<10;i++) walk(.034);
  const [x,peak,z] = visitorPose(), deck = Campus.surface(x,z);
  assert.ok(z>-244.5 && deck>low+1.1);
  assert.ok(peak>deck && peak<low+1.5);
  assert.equal(camera().eye[1],peak+1.7);
  if (touch) get("joystick").fire("lostpointercapture",{pointerId:1});
  else window.fire("keyup",{code:"KeyS"});
  walk(.2);
  assert.equal(visitorPose()[1],deck);
  assert.equal(camera().eye[1],deck+1.7);
  window.fire("keydown",{code:"KeyW",target:canvas});
  for (let i=0;i<8;i++) walk(.05);
  assert.ok(Math.abs(visitorPose()[1]-low)<.001,"can step back down");
});

test("sprinting jumps still stop at a high road edge and open water", () => {
  const {window,canvas,walk,walkFrom,visitorPose} = tourHarness();
  for (const [x,z,code] of [[-340.33,227.29,"KeyW"],[-383.28,226.49,"KeyS"]]) {
    walkFrom(x,z);
    const floor=visitorPose()[1];
    for (const key of [code,"ShiftLeft","Space"]) window.fire("keydown",{code:key,target:canvas});
    for (let i=0;i<14;i++) walk(.055);
    assert.ok(Math.abs(visitorPose()[2]-z)<.5);
    assert.equal(visitorPose()[1],floor);
  }
});

test("click locks walk view, Escape releases it and opening chat cancels a pending lock", () => {
  const {document,window,canvas,get,camera,lockRequests} = tourHarness();
  const pointer = {pointerId:1,pointerType:"mouse",button:0,clientX:400,clientY:300};
  function clickScene() {
    canvas.fire("pointerdown",pointer);
    canvas.fire("pointerup",pointer);
    canvas.fire("lostpointercapture",pointer);
  }
  clickScene();
  assert.equal(lockRequests(),1);
  document.pointerLockElement = canvas;
  document.fire("pointerlockchange");
  assert.match(get("controls").textContent,/Esc 解锁/);
  const yaw = camera().yaw;
  document.fire("mousemove",{movementX:60,movementY:10});
  assert.ok(camera().yaw > yaw);
  window.fire("keydown",{code:"Escape",target:canvas});
  document.fire("pointerlockchange");
  assert.equal(document.pointerLockElement,null);
  clickScene();
  assert.equal(lockRequests(),2);
  get("open-chat").fire("click");
  document.pointerLockElement = canvas;
  document.fire("pointerlockchange");
  assert.equal(document.pointerLockElement,null);
});

test("the roof garden table releases walk mouse lock and rejects a late lock", () => {
  const {document,window,canvas,get,walk,visitSpiderGarden,updateTableButton,lockRequests} = tourHarness();
  const button = get("open-table");
  const pointer = {pointerId:1,pointerType:"mouse",button:0,clientX:400,clientY:300};
  function clickScene() {
    canvas.fire("pointerdown",pointer);
    canvas.fire("pointerup",pointer);
    canvas.fire("lostpointercapture",pointer);
  }
  function walkUntilTable(visible) {
    const key = {code:visible ? "KeyW" : "KeyS",target:canvas};
    window.fire("keydown",key);
    for (let step = 0; step < 50 && button.hidden === visible; step++) {
      walk(.04);
      updateTableButton();
    }
    window.fire("keyup",key);
    assert.equal(button.hidden,!visible);
  }

  visitSpiderGarden();
  clickScene();
  assert.equal(lockRequests(),1);
  document.pointerLockElement = canvas;
  document.fire("pointerlockchange");
  assert.match(get("controls").textContent,/Esc 解锁/);

  walkUntilTable(true);
  assert.equal(button.textContent,"蜘蛛纸牌");
  assert.equal(document.pointerLockElement,null);
  assert.match(get("controls").textContent,/E 打开牌桌/);
  clickScene();
  assert.equal(lockRequests(),1);

  walkUntilTable(false);
  assert.match(get("controls").textContent,/点击画面锁定鼠标/);
  clickScene();
  assert.equal(lockRequests(),2);
  walkUntilTable(true);
  document.pointerLockElement = canvas;
  document.fire("pointerlockchange");
  assert.equal(document.pointerLockElement,null);
});

for (const virtual of [false,true]) {
  test(`double Space stays on foot in the ${virtual ? "virtual" : "real"} world`, () => {
    const {window,canvas,get,camera,walk,lockRequests} = tourHarness();
    if (virtual) get("glasses-toggle").click();
    const eyeY = camera().eye[1];
    for (const timeStamp of [100,300]) {
      window.fire("keydown",{code:"Space",target:canvas,timeStamp});
      window.fire("keyup",{code:"Space",target:canvas});
      walk(.2);
      assert.ok(camera().eye[1] > eyeY);
    }
    walk(.3);
    assert.equal(camera().eye[1],eyeY);
    assert.equal(lockRequests(),0);
    assert.equal(get("mode-action").hidden,true);
    assert.doesNotMatch(get("controls").textContent,/飞行/);
  });
}

test("double Space preserves an existing walk mouse lock", () => {
  const {document,window,canvas,get,lockRequests} = tourHarness();
  const pointer = {pointerId:1,pointerType:"mouse",button:0,clientX:400,clientY:300};
  canvas.fire("pointerdown",pointer);
  canvas.fire("pointerup",pointer);
  canvas.fire("lostpointercapture",pointer);
  document.pointerLockElement = canvas;
  document.fire("pointerlockchange");
  const space = {code:"Space",target:canvas};
  window.fire("keydown",{...space,timeStamp:100});
  window.fire("keyup",space);
  window.fire("keydown",{...space,timeStamp:300});
  assert.equal(lockRequests(),1);
  assert.equal(document.pointerLockElement,canvas);
  assert.match(get("controls").textContent,/鼠标转向.*Esc 解锁/);
  window.fire("keydown",{code:"Escape",target:canvas});
  assert.equal(document.pointerLockElement,null);
  assert.match(get("controls").textContent,/空格跳跃/);
});

test("Escape cancels a pending walk mouse lock", () => {
  const {document,window,canvas,get,lockRequests} = tourHarness();
  const pointer = {pointerId:1,pointerType:"mouse",button:0,clientX:400,clientY:300};
  canvas.fire("pointerdown",pointer);
  canvas.fire("pointerup",pointer);
  assert.equal(lockRequests(),1);
  window.fire("keydown",{code:"Escape",target:canvas});
  document.pointerLockElement = canvas;
  document.fire("pointerlockchange");
  assert.equal(document.pointerLockElement,null);
  assert.match(get("controls").textContent,/空格跳跃/);
});

test("incoming chat is put in the room log with its composer closed and can expire", () => {
  const {appendMessage,get,timers} = tourHarness();
  appendMessage({name:"湖畔",body:"<b>原样显示</b>",self:false});
  const [line] = get("chat-log").children;
  assert.equal(get("chat-compose").hidden,true);
  assert.equal(line.children[0].textContent,"湖畔");
  assert.equal(line.children[1].textContent,"<b>原样显示</b>");
  assert.ok(Object.hasOwn(line.dataset,"recent"));
  timers.find(timer => timer.ms > 1000).fn();
  assert.ok(!Object.hasOwn(line.dataset,"recent"));
  assert.equal(get("chat-log").children[0],line);
});

test("the bridge viewpoint guides visitors toward the arch ahead, not the nearer gate behind", () => {
  const {get,guideViewpoints}=tourHarness();
  get("glasses-toggle").click();
  const views=guideViewpoints();
  get("guide").close=()=>{};
  get("landmark-view").value=String(views.findIndex(v=>v.name==="月亮桥 · 桥面视角"));
  get("go-view").click();
  assert.equal(get("welcome-destination").textContent,"怪兽试炼");
  assert.equal(get("welcome-distance").textContent,"53 米");
  get("landmark-view").value=String(views.findIndex(v=>v.name==="霓虹水岸 · 临湖鸟瞰"));
  get("go-view").click();
  assert.equal(get("welcome-destination").textContent,"霓虹水岸 · 临湖鸟瞰");
  assert.equal(get("welcome-direction").textContent,"");
});

test("changing viewpoints dismisses district notices and close orbits zoom from their initial distance",()=>{
  const {get,guideViewpoints,districtPoint,districtStops,updateDistrictNotice,canvas,camera,poses}=tourHarness();
  get("glasses-toggle").click();
  districtPoint(...districtStops.find(s=>s.id==="H").view);
  updateDistrictNotice(2);
  assert.equal(get("district-notice").hidden,false);
  const views=guideViewpoints(), spot=views.find(v=>v.name==="像素小镇 · 方块山与钟塔");
  get("guide").close=()=>{};
  get("landmark-view").value=String(views.indexOf(spot));
  get("go-view").click();
  assert.equal(get("district-notice").hidden,true);
  updateDistrictNotice(2);
  assert.equal(get("district-notice").hidden,true);
  const distance=()=>{
    const [x,y,z]=camera().eye;
    return Math.hypot(x-spot.target[0],y-spot.targetAltitude,z-spot.target[1]);
  };
  const start=distance();
  canvas.fire("wheel",{deltaY:100});
  assert.ok(distance()>start && distance()<1.2*start);
  assert.ok(Math.abs(poses()[0].focusDistance-distance())<1e-6);
  canvas.fire("wheel",{deltaY:-100});
  assert.ok(Math.abs(distance()-start)<1e-6);
});

for(const touch of [false,true]){
  test(`scenic mode preserves the camera and suppresses hidden prompts (${touch ? "touch" : "keyboard"})`,()=>{
    const {get,window,canvas,document,walk,camera,poses,drawTourFrame,timers}=tourHarness({touch});
    const key=code=>window.fire("keydown",{target:canvas,code});
    const tap=button=>{
      const pointer={pointerType:"touch",button:0,pointerId:5,clientX:120,clientY:90};
      button.fire("pointerdown",pointer);
      button.fire("pointerup",pointer);
    };
    key("KeyH");
    assert.equal(poses()[0].glasses,false);
    get("glasses-toggle").click();
    const before=camera();
    key("KeyW");
    if(touch){
      get("settings-button").click();
      tap(get("scenic-mode"));
    }else key("KeyH");
    assert.equal(get("settings-panel").hidden,true);
    assert.equal(get("leave-scenic").hidden,false);
    assert.equal(poses()[0].welcomeTrail,"scenic");
    assert.equal(poses()[0].glasses,true);
    assert.equal(drawTourFrame(true).length,0);
    walk(.05);
    assert.deepEqual(camera(),before);
    key("Enter");
    assert.equal(get("chat-compose").hidden,true);
    if(touch){
      const timer=timers.find(t=>t.ms===2600);
      timer.fn();
      tap(canvas);
      assert.ok(timer.cancelled);
      tap(get("leave-scenic"));
    }else{
      const timer=timers.find(t=>t.ms===2600);
      timer.fn();
      document.fire("mousemove",{timeStamp:4000});
      assert.ok(timer.cancelled);
      key("Escape");
    }
    assert.equal(get("leave-scenic").hidden,true);
    assert.equal(document.activeElement,canvas);
    assert.equal(poses()[0].welcomeTrail,"train");
    assert.deepEqual(camera(),before);
    assert.ok(drawTourFrame(true,1000/45).some(object=>object.model==="c6-station-ticket"));
    get("glasses-toggle").click();
    assert.equal(get("scenic-mode").hidden,true);
  });
}
