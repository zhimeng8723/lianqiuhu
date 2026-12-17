const test = require('node:test');
const assert = require('node:assert/strict');

let bindInput, defaults, duration, saveBest;
test.before(async () => {
  ({bindInput} = await import('./input.js'));
  ({defaults,duration,saveBest} = await import('./interface.js'));
});

class Element extends EventTarget {
  constructor(key) {
    super();
    this.dataset = {key};
    this.style = {setProperty(name,value) { this[name]=value; }};
    this.captures = new Set();
    this.clientWidth = 100;
  }
  closest() { return this; }
  setAttribute(key,value) { this[key]=value; }
  setPointerCapture(id) { this.captures.add(id); }
  hasPointerCapture(id) { return this.captures.has(id); }
  releasePointerCapture(id) { this.captures.delete(id); }
  emit(name,data={}) {
    const event = new Event(name,{cancelable:true});
    for(const [key,value] of Object.entries(data)) Object.defineProperty(event,key,{value});
    this.dispatchEvent(event);
    return event;
  }
}

function fixture(t,{coarse=false,rotated=false}={}) {
  const win=new Element(), doc=new Element(), root=new Element(), abort=new AbortController();
  const nodes = {};
  for(const key of ['canvas','stick','fire','aim','freeze','dash','1']) nodes[key]=new Element(key==='canvas'?undefined:key);
  root.querySelector = selector=>({'canvas':nodes.canvas,'.rb-stick':nodes.stick,'[data-key="aim"]':nodes.aim})[selector];
  win.LakeOrientation = {delta:(x,y)=>rotated?[y,-x]:[x,y]};
  const globals = {window:win,document:doc,matchMedia:query=>({matches:coarse&&query==='(pointer:coarse)'})};
  t.after(()=>abort.abort());
  for(const [name,value] of Object.entries(globals)) {
    const previous=Object.getOwnPropertyDescriptor(globalThis,name);
    globalThis[name]=value;
    t.after(()=>{if(previous) Object.defineProperty(globalThis,name,previous); else delete globalThis[name];});
  }
  const calls = {locks:0,pauses:0,skips:0};
  nodes.canvas.requestPointerLock=()=>{calls.locks++;};
  doc.exitPointerLock=()=>{doc.pointerLockElement=null;};
  const settings = {...defaults};
  const input=bindInput(root,abort.signal,{
    settings,
    pause(){calls.pauses++;input.enable(false,false);},
    skip(){calls.skips++;}
  });
  const touch = (type,key,id,x=0,y=0)=>{
    const target=nodes[key];
    root.emit(type,{target,pointerType:'touch',pointerId:id,clientX:x,clientY:y});
    if(type==='pointerup'||type==='pointercancel') target.releasePointerCapture(id);
  };
  input.enable(true,true);
  return {win,doc,input,abort,calls,touch,settings,...nodes};
}

test('a tap between ticks survives a render frame and is consumed exactly once', t=>{
  const {win,canvas,input}=fixture(t);
  canvas.emit('mousedown',{button:0});
  win.emit('mouseup',{button:0});
  input.endFrame();
  assert.equal(input.pending(),true);
  assert.equal(input.read().fire,true);
  assert.equal(input.pending(),false);
  assert.equal(input.read().fire,false);
  win.emit('keydown',{code:'KeyQ'});
  win.emit('keyup',{code:'KeyQ'});
  assert.equal(input.pending(),true);
  assert.equal(input.read().freeze,true);
  assert.equal(input.read().freeze,undefined);
});

test('dash is a single edge for either Control key or C, including between renders', t=>{
  const {win,input}=fixture(t);
  for(const code of ['ControlLeft','ControlRight','KeyC']) {
    const ctrlKey=code!=='KeyC';
    assert.ok(win.emit('keydown',{code,ctrlKey}).defaultPrevented);
    win.emit('keydown',{code:'KeyD',ctrlKey});
    input.endFrame();
    assert.equal(input.pending(),true);
    const first=input.read();
    assert.equal(first.dash,true);
    assert.equal(first.right,1);
    win.emit('keydown',{code,ctrlKey,repeat:true});
    win.emit('keyup',{code});
    win.emit('keyup',{code:'KeyD'});
    assert.equal(input.pending(),false);
    assert.equal(input.read().dash,undefined);
  }
  win.emit('keydown',{code:'KeyC',ctrlKey:true});
  assert.equal(input.read().dash,undefined);
});

test('touch dash coexists with a rotated stick and held fire and respects cancellation', t=>{
  const {touch,input}=fixture(t,{coarse:true,rotated:true});
  touch('pointerdown','stick',1);
  touch('pointermove','stick',1,0,-40);
  touch('pointerdown','fire',2);
  input.read();
  touch('pointerdown','dash',3);
  touch('pointerup','dash',3);
  assert.equal(input.pending(),true);
  const first=input.read();
  assert.ok(first.fire&&first.dash);
  assert.equal(first.right,-1);
  touch('pointerdown','dash',4);
  touch('pointercancel','dash',4);
  const second=input.read();
  assert.equal(second.dash,undefined);
  assert.equal(second.fire,true);
  assert.equal(second.right,-1);
});

test('cutscene canvas clicks do not skip, while deliberate keyboard skips remain available', t=>{
  const {win,canvas,input,calls}=fixture(t);
  input.enable(true,false);
  canvas.emit('mousedown',{button:0});
  canvas.emit('mousedown',{button:2});
  assert.equal(calls.skips,0);
  for(const code of ['Space','Enter','KeyE']) {
    win.emit('keydown',{code});
    win.emit('keydown',{code,repeat:true});
    win.emit('keyup',{code});
  }
  assert.equal(calls.skips,3);
  input.enable(true,true);
  assert.equal(input.read().fire,false);
});

test('held movement repeats while keyboard actions and equipment are edges', t=>{
  const {win,canvas,input,calls}=fixture(t);
  input.enable(true,false);
  win.emit('keydown',{code:'Space'});
  win.emit('keydown',{code:'Space',repeat:true});
  canvas.emit('mousedown',{button:0});
  assert.equal(calls.skips,1);
  input.enable(true,true);
  assert.equal(input.read().fire,false);
  for(const code of ['KeyW','ShiftLeft','KeyR','Digit1','Space']) win.emit('keydown',{code});
  const first=input.read();
  assert.equal(first.forward,1);
  assert.equal(first.sprint,true);
  assert.equal(first.reload,true);
  assert.equal(first.weapon,0);
  assert.equal(first.jump,true);
  win.emit('keydown',{code:'KeyR',repeat:true});
  const next=input.read();
  assert.equal(next.reload,undefined);
  assert.equal(next.jump,undefined);
  assert.equal(next.weapon,undefined);
  assert.equal(next.forward,1);
  win.emit('keyup',{code:'KeyW'});
  assert.equal(input.read().forward,0);
});

test('a map cut keeps pointer lock but discards held keys, contacts and buffered actions', t=>{
  const {win,doc,input,canvas,calls,touch,stick}=fixture(t);
  doc.pointerLockElement=canvas;
  doc.emit('pointerlockchange');
  win.emit('keydown',{code:'KeyW'});
  win.emit('keydown',{code:'KeyQ'});
  canvas.emit('mousedown',{button:0});
  touch('pointerdown','stick',1);
  touch('pointermove','stick',1,45,0);
  input.enable(true,false);
  assert.equal(stick.hasPointerCapture(1),false);
  assert.equal(doc.pointerLockElement,canvas);
  win.emit('keydown',{code:'Space'});
  win.emit('keydown',{code:'KeyC'});
  touch('pointerdown','fire',2);
  assert.equal(calls.skips,1);
  input.enable(true,true);
  win.emit('keydown',{code:'KeyW',repeat:true});
  assert.equal(input.pending(),false);
  const frame=input.read();
  assert.equal(frame.forward,0);
  assert.equal(frame.right,0);
  assert.ok(!frame.jump&&!frame.dash&&!frame.freeze&&!frame.fire);
  win.emit('keyup',{code:'KeyW'});
  win.emit('keydown',{code:'KeyW'});
  assert.equal(input.read().forward,1);
});

test('without pointer lock, both mouse buttons work together and view deltas expire per frame', t=>{
  const {win,doc,input,canvas,settings}=fixture(t);
  canvas.requestPointerLock=()=>{throw new Error('unsupported');};
  input.capture();
  input.face({yaw:1,pitch:0});
  doc.emit('mousemove',{movementX:40,movementY:8});
  assert.equal(input.view.yaw,1);
  canvas.emit('mousedown',{button:2});
  canvas.emit('mousedown',{button:0});
  doc.emit('mousemove',{movementX:10,movementY:5});
  const frame=input.read();
  assert.ok(frame.aim&&frame.fire&&frame.yaw<1&&frame.pitch<0);
  assert.equal(input.read().fire,true);
  assert.equal(input.view.dx,10);
  assert.equal(input.view.dy,5);
  input.endFrame();
  assert.deepEqual(input.view,{yaw:frame.yaw,pitch:frame.pitch,dx:0,dy:0});
  win.emit('mouseup',{button:0});
  settings.sensitivity=2;
  doc.emit('mousemove',{movementX:10,movementY:0});
  assert.ok(Math.abs(frame.yaw-input.view.yaw-2*(1-frame.yaw))<1e-9);
  const released=input.read();
  assert.ok(released.aim&&!released.fire);
  win.emit('mouseup',{button:2});
  assert.equal(input.read().aim,false);
});

test('lost lock pauses once, late acquisition is released while paused, and abort unbinds input', t=>{
  const {win,doc,input,calls,canvas,abort}=fixture(t);
  input.capture();
  assert.equal(calls.locks,1);
  doc.pointerLockElement=canvas;
  doc.emit('pointerlockchange');
  doc.emit('mousemove',{movementX:7,movementY:4});
  assert.equal(input.view.dx,7);
  win.emit('keydown',{code:'KeyW'});
  doc.exitPointerLock();
  doc.emit('pointerlockchange');
  doc.emit('pointerlockchange');
  assert.equal(calls.pauses,1);
  assert.equal(input.read().forward,0);
  doc.pointerLockElement=canvas;
  doc.emit('pointerlockchange');
  assert.equal(doc.pointerLockElement,null);
  input.enable(true,true);
  doc.pointerLockElement=canvas;
  doc.emit('pointerlockchange');
  abort.abort();
  assert.equal(doc.pointerLockElement,null);
  win.emit('blur');
  assert.equal(calls.pauses,1);
});

for(const own of [true,false]) {
  test('lock resolves after abort and '+(own?'releases its canvas':'preserves the next canvas'), async t=>{
    const {doc,input,canvas,abort}=fixture(t);
    let grant;
    canvas.requestPointerLock=()=>new Promise(resolve=>{grant=resolve;});
    input.capture();
    abort.abort();
    const owner=own?canvas:new Element();
    doc.pointerLockElement=owner;
    grant();
    await Promise.resolve();
    assert.equal(doc.pointerLockElement,own?null:owner);
  });
}

test('loss of focus or visibility prevents held and queued inputs leaking into resume', t=>{
  const {win,doc,input,calls,canvas,touch,fire}=fixture(t);
  for(const loseFocus of [()=>win.emit('blur'),()=>{doc.hidden=true;doc.emit('visibilitychange');}]) {
    win.emit('keydown',{code:'KeyD'});
    win.emit('keydown',{code:'Digit3'});
    win.emit('keydown',{code:'KeyQ'});
    win.emit('keydown',{code:'KeyC'});
    canvas.emit('mousedown',{button:2});
    touch('pointerdown','fire',3);
    loseFocus();
    assert.equal(fire.hasPointerCapture(3),false);
    input.enable(true,true);
    const resumed=input.read();
    assert.ok(!resumed.fire&&!resumed.aim&&!resumed.freeze&&!resumed.dash);
    assert.equal(resumed.right,0);
    assert.equal(resumed.weapon,undefined);
  }
  assert.equal(calls.pauses,2);
});

test('portrait touch rotates stick and drag independently and resize releases all contacts', t=>{
  const {win,input,calls,touch,stick,fire,canvas,aim}=fixture(t,{coarse:true,rotated:true});
  input.capture();
  assert.equal(calls.locks,0);
  touch('pointerdown','stick',1);
  touch('pointermove','stick',1,55,0);
  touch('pointerdown','aim',2);
  touch('pointerup','aim',2);
  touch('pointerdown','fire',3);
  touch('pointermove','fire',3,0,8);
  const first=input.read();
  assert.ok(first.sprint&&first.aim&&first.fire);
  assert.equal(first.forward,1);
  assert.equal(first.right,0);
  assert.ok(first.yaw<0);
  touch('pointerdown','canvas',4);
  touch('pointermove','canvas',4,14,0);
  assert.ok(input.view.pitch>0);
  assert.equal(input.read().fire,true);
  win.emit('resize');
  for(const node of [stick,fire,canvas]) assert.equal(node.captures.size,0);
  assert.equal(aim['aria-pressed'],'false');
  const reset=input.read();
  assert.ok(!reset.aim&&!reset.fire&&!reset.sprint);
  assert.equal(reset.forward,0);
  assert.equal(input.view.dx,0);
});

test('a look contact takes priority over fire dragging and releasing it does not jump the view', t=>{
  const {input,touch}=fixture(t,{coarse:true});
  touch('pointerdown','fire',1);
  touch('pointerdown','canvas',2);
  touch('pointermove','fire',1,60,0);
  assert.equal(input.view.dx,0);
  touch('pointermove','canvas',2,15,0);
  assert.equal(input.view.dx,15);
  assert.equal(input.read().fire,true);
  touch('pointerup','canvas',2);
  touch('pointermove','fire',1,63,0);
  assert.equal(input.view.dx,18);
  assert.equal(input.read().fire,true);
  touch('pointerup','fire',1);
  assert.equal(input.read().fire,false);
});

test('touch taps are latched, cancelled actions are dropped and synthetic mouse events are ignored', t=>{
  const {input,touch,canvas}=fixture(t,{coarse:true});
  touch('pointerdown','fire',1);
  touch('pointerup','fire',1);
  assert.equal(input.read().fire,true);
  canvas.emit('mousedown',{button:0,sourceCapabilities:{firesTouchEvents:true}});
  assert.equal(input.read().fire,false);
  touch('pointerdown','freeze',2);
  touch('pointercancel','freeze',2);
  assert.equal(input.pending(),false);
  touch('pointerdown','1',3);
  touch('pointerup','1',3);
  const frame=input.read();
  assert.equal(frame.freeze,undefined);
  assert.equal(frame.weapon,1);
  assert.equal(input.read().weapon,undefined);
});

test('best scores are independent by difficulty, persisted as strings and only improve', ()=>{
  const scores=new Map([['rain-blackout.v1.standard','18000']]);
  const storage={getItem:key=>scores.get(key)??null,setItem:(key,value)=>scores.set(key,value)};
  assert.equal(saveBest(storage,'standard',{score:250}),250);
  assert.equal(saveBest(storage,'standard',{score:99}),250);
  assert.equal(saveBest(storage,'story',{score:75}),75);
  assert.equal(saveBest(storage,'standard',{score:400}),400);
  assert.equal(scores.get('rain-blackout.v1.standard'),'18000');
  assert.equal(scores.get('rain-blackout.v2.standard'),'400');
  assert.equal(scores.get('rain-blackout.v2.story'),'75');
  for(const damaged of ['invalid','Infinity','-1']) {
    scores.set('rain-blackout.v2.extreme',damaged);
    assert.equal(saveBest(storage,'extreme',{score:100}),100);
    assert.equal(scores.get('rain-blackout.v2.extreme'),'100');
  }
});

test('storage errors still allow completion and duration floors fractional seconds', ()=>{
  const unavailable=()=>{throw new Error('storage blocked');};
  assert.equal(saveBest({getItem:unavailable},'story',{score:230}),null);
  assert.equal(saveBest({getItem:()=>null,setItem:unavailable},'story',{score:230}),null);
  assert.equal(duration(0),'00:00');
  assert.equal(duration(59.99),'00:59');
  assert.equal(duration(60),'01:00');
  assert.equal(duration(610.2),'10:10');
});
