const {test}=require('node:test');
const assert=require('node:assert/strict');

function element() {
  const listeners=new Map(), captures=new Set(), attributes=new Map();
  return {attributes,style:{removeProperty(){},setProperty(){}},addEventListener(type,fn){listeners.set(type,fn);},
    emit(type,event={}){listeners.get(type)?.({target:this,currentTarget:this,preventDefault(){},...event});},
    setAttribute(name,value){attributes.set(name,value);},setPointerCapture(id){captures.add(id);},
    hasPointerCapture(id){return captures.has(id);},releasePointerCapture(id){captures.delete(id);}};
}

function inputHarness(t) {
  const elements=new Map(), root={classList:{toggle(){}},querySelector(name){
    if(!elements.has(name)) elements.set(name,element()); return elements.get(name);
  }};
  global.window=element(); window.LakeOrientation={delta:(x,y)=>[x,y]};
  global.document=element(); global.matchMedia=()=>element();
  const controller=new AbortController();
  t.after(()=>{controller.abort(); delete global.window; delete global.document; delete global.matchMedia;});
  return {root,signal:controller.signal,canvas:root.querySelector('canvas')};
}

test('auto-run follows heading and releases on manual input, map, loss of focus and phase changes',async t=>{
  const {bindInput}=await import('./input.js');
  const {root,signal}=inputHarness(t),controls=bindInput(root,signal);
  const run=root.querySelector('.lr-run'), stick=root.querySelector('.lr-stick');
  const toggle=()=>window.emit('keydown',{code:'KeyV'});
  controls.activate('flight'); toggle();
  assert.equal(controls.sample()[1],0);
  controls.activate('ground'); toggle();
  assert.equal(controls.sample()[1],-1);
  controls.face(Math.PI/2);
  assert.equal(controls.sample()[0],1);
  window.emit('keydown',{code:'KeyS'});
  assert.equal(controls.sample()[0],-1);
  window.emit('keyup',{code:'KeyS'});
  for(const cancel of [()=>window.emit('blur'),()=>controls.activate(false),()=>controls.activate('swim')]) {
    controls.activate('ground'); toggle();
    assert.equal(run.attributes.get('aria-pressed'),'true');
    cancel();
    assert.equal(run.attributes.get('aria-pressed'),'false');
    assert.equal(controls.sample()[0],0);
  }
  run.emit('pointerdown',{pointerType:'touch',button:0,timeStamp:100});
  run.emit('click',{pointerType:'touch',detail:1,timeStamp:150});
  assert.equal(controls.sample()[0],1);
  stick.emit('pointerdown',{pointerId:2,pointerType:'touch',button:0,clientX:30,clientY:40});
  assert.equal(controls.sample()[0],0);
});

test('flight and glide retain mouse lock and accept mouse and touch look',async t=>{
  const {bindInput}=await import('./input.js');
  const {root,signal,canvas}=inputHarness(t), controls=bindInput(root,signal);
  canvas.requestPointerLock=()=>{document.pointerLockElement=canvas;};
  document.exitPointerLock=()=>{document.pointerLockElement=null;};
  controls.activate('flight');
  canvas.emit('pointerdown',{button:0,pointerType:'mouse',pointerId:1,clientX:0,clientY:0});
  document.emit('pointerlockchange');
  document.emit('mousemove',{movementX:20,movementY:10});
  assert.ok(controls.yaw>0); assert.ok(controls.pitch<0);
  controls.activate('glide');
  assert.equal(document.pointerLockElement,canvas);
  document.exitPointerLock(); document.emit('pointerlockchange');
  const previous=controls.yaw;
  canvas.emit('pointerdown',{button:0,pointerType:'touch',pointerId:2,clientX:0,clientY:0});
  canvas.emit('pointermove',{pointerId:2,clientX:20,clientY:0});
  assert.ok(controls.yaw>previous);
  controls.activate(false);
  assert.equal(document.pointerLockElement,null);
});

test('rotated touch stick, view drag and firing are independent and clear on rotation',async t=>{
  const {bindInput}=await import('./input.js');
  const {root,signal,canvas}=inputHarness(t);
  window.innerWidth=390; window.innerHeight=844;
  window.LakeOrientation.delta=(x,y)=>[y,-x];
  const controls=bindInput(root,signal), stick=root.querySelector('.lr-stick'), fire=root.querySelector('.lr-fire');
  const contact=(pointerId,clientX=0,clientY=0)=>({button:0,pointerType:'touch',pointerId,clientX,clientY});
  controls.activate('ground');
  stick.emit('pointerdown',contact(2));
  stick.emit('pointermove',contact(2,30));
  fire.emit('pointerdown',contact(3));
  fire.emit('pointermove',contact(3,0,10));
  assert.ok(controls.yaw>0);
  canvas.emit('pointerdown',contact(4));
  const yaw=controls.yaw;
  fire.emit('pointermove',contact(3,0,20));
  assert.equal(controls.yaw,yaw);
  canvas.emit('pointermove',contact(4,0,20));
  assert.ok(controls.yaw>yaw);
  const input=controls.sample();
  assert.ok(input[1]<-.9); assert.equal(input[2],1); assert.equal(controls.firePress,1);
  canvas.emit('lostpointercapture',contact(4));
  const before=controls.yaw;
  fire.emit('pointermove',contact(3,0,25));
  assert.ok(controls.yaw>before); assert.equal(controls.firing,true);
  window.emit('pointercancel',contact(3));
  const after=controls.sample();
  assert.ok(after[1]<-.9); assert.equal(after[2],0);
  fire.emit('pointerdown',contact(5));
  assert.equal(controls.firing,true);
  window.innerWidth=844; window.innerHeight=390;
  window.emit('resize');
  assert.ok(controls.sample().slice(0,3).every(value=>value===0));
  assert.equal(stick.hasPointerCapture(2),false); assert.equal(fire.hasPointerCapture(5),false);
});

test('touch sensitivity follows aim settings and a quick tap is sampled once',async t=>{
  const {bindInput}=await import('./input.js');
  const {root,signal,canvas}=inputHarness(t), controls=bindInput(root,signal,{touchSensitivity:aim=>aim?.5:2});
  const contact={button:0,pointerType:'touch',pointerId:2,clientX:0,clientY:0};
  controls.activate('ground');
  canvas.emit('pointerdown',contact);
  canvas.emit('pointermove',{...contact,clientX:10});
  assert.ok(Math.abs(controls.yaw-.08)<1e-8);
  const aim=root.querySelector('.lr-aim');
  aim.emit('pointerdown',{...contact,pointerId:3,timeStamp:10,isPrimary:false});
  aim.emit('click',{...contact,pointerId:3,timeStamp:20,detail:1});
  assert.equal(aim.attributes.get('aria-pressed'),'true');
  canvas.emit('pointermove',{...contact,clientX:20});
  assert.ok(Math.abs(controls.yaw-.09)<1e-8);
  root.querySelector('.lr-fire').emit('pointerdown',{...contact,pointerId:3});
  window.emit('pointerup',{...contact,pointerId:3});
  assert.equal(controls.firing,true); assert.equal(controls.firePress,1);
  assert.equal(controls.sample()[2],1); assert.equal(controls.sample()[2],0);
  window.emit('blur');
  assert.equal(controls.aim,false);
  assert.equal(aim.attributes.get('aria-pressed'),'false');
});

for(const pointerType of ['mouse','touch']) test(pointerType+' burst follows the recoiling sight through hit detection',async t=>{
  const {bindInput}=await import('./input.js');
  const {newRound,stepRound}=await import('./rules.js');
  const {GROUND}=await import('./flight.js');
  const {MAX_PITCH}=await import('./rifle.js');
  const {root,canvas,signal}=inputHarness(t), controls=bindInput(root,signal);
  const arena={bounds:{minX:-100,maxX:100,minZ:-100,maxZ:100},radius:100,
    perimeter:[[-100,-100],[100,-100],[100,100],[-100,100]],rally:[0,0],rallySites:[[0,0]],lootSites:[[0,0]],
    heightAt:()=>0,floorAt:()=>0,contains:()=>true,nearest:(x,z)=>[x,z]};
  const world=newRound(arena,2,'recoil'), [shooter,target]=world.players;
  Object.assign(shooter,{stage:GROUND,weapons:[2,0],loaded:[6,0]});
  Object.assign(target,{stage:GROUND,z:-45});
  controls.activate('ground');
  const button=pointerType==='mouse'?canvas:root.querySelector('.lr-fire');
  button.emit('pointerdown',{button:0,pointerType,pointerId:1,clientX:0,clientY:0});
  controls.setViewKick({yaw:.01,pitch:.02});
  function shoot() {
    const input=controls.sample().slice(0,5); // Regular remote input has no action flags.
    assert.equal(input[2],1);
    stepRound(world,arena,[input]);
    return [shooter.yaw,shooter.pitch];
  }
  assert.deepEqual(shoot(),[0,0]);
  assert.equal(shooter.hit,1,'the first round leaves before its own recoil');
  assert.deepEqual(shoot(),[controls.yaw,controls.pitch]);
  assert.equal(shooter.hit,0,'the follow-up clears the target');
  controls.setViewKick(null);
  assert.deepEqual(shoot(),[0,0]);
  assert.equal(shooter.hit,1,'the recovered sight hits again');
  controls.face(Math.PI-.001);
  controls.setViewKick({yaw:.02,pitch:MAX_PITCH+.02});
  const [, , ,yaw,pitch]=controls.sample();
  assert.ok(yaw>=-Math.PI && yaw<0);
  assert.equal(pitch,MAX_PITCH);
});

test('HUD weapon slots use the existing select commands only on land',async t=>{
  const {bindInput}=await import('./input.js');
  const {SELECT_FIRST,SELECT_SECOND}=await import('./commands.js');
  const {root,signal}=inputHarness(t), controls=bindInput(root,signal);
  const secondary=root.querySelector('.lr-secondary');
  const touch={button:0,pointerType:'touch',timeStamp:10};

  controls.activate('ground');
  window.emit('keydown',{code:'Digit1'});
  assert.equal(controls.sample()[SELECT_FIRST],1);
  secondary.emit('pointerdown',touch);
  assert.equal(controls.sample()[SELECT_SECOND],1);
  secondary.emit('click',{...touch,timeStamp:20,detail:1});
  assert.equal(controls.sample()[SELECT_SECOND],0);

  controls.activate('swim');
  window.emit('keydown',{code:'Digit2'});
  secondary.emit('click');
  assert.equal(controls.sample()[SELECT_SECOND],0);
});

test('a grenade is held on selection and a fresh mouse press throws without firing the gun',async t=>{
  const {bindInput}=await import('./input.js');
  const {SELECT_FIRST,THROW_FRAG,THROW_SMOKE}=await import('./commands.js');
  const {root,signal,canvas}=inputHarness(t), controls=bindInput(root,signal);
  const mouse={button:0,pointerType:'mouse',pointerId:1};
  controls.activate('ground');
  controls.setThrowableAvailability(true,true);
  canvas.emit('pointerdown',mouse);
  assert.equal(controls.sample()[2],1);
  window.emit('keydown',{code:'KeyG'});
  assert.equal(controls.equippedThrowable,THROW_FRAG);
  let command=controls.sample();
  assert.equal(command[2],0);
  assert.equal(command[THROW_FRAG],0);
  window.emit('pointerup',mouse);
  canvas.emit('pointerdown',mouse);
  command=controls.sample();
  assert.equal(command[2],0);
  assert.equal(command[THROW_FRAG],1);
  assert.equal(command[THROW_SMOKE],0);
  assert.equal(controls.equippedThrowable,0);
  command=controls.sample();
  assert.equal(command[2],0);
  assert.equal(command[THROW_FRAG],0);
  window.emit('pointerup',mouse);
  root.querySelector('.lr-frag').emit('click');
  assert.equal(controls.equippedThrowable,THROW_FRAG);
  window.emit('keydown',{code:'Digit1'});
  assert.equal(controls.equippedThrowable,0);
  assert.equal(controls.sample()[SELECT_FIRST],1);
  canvas.emit('pointerdown',mouse);
  assert.equal(controls.sample()[2],1);
});

test('touch can switch throwables, cancel a throw, and retry without firing the gun',async t=>{
  const {bindInput}=await import('./input.js');
  const {THROW_FRAG,THROW_SMOKE}=await import('./commands.js');
  const {root,signal}=inputHarness(t), controls=bindInput(root,signal);
  const fire=root.querySelector('.lr-fire'), touch={button:0,pointerType:'touch',pointerId:3};
  controls.activate('ground');
  controls.queue(THROW_FRAG);
  assert.equal(controls.equippedThrowable,0);
  controls.setThrowableAvailability(true,true);
  controls.queue(THROW_FRAG);
  assert.equal(controls.equippedThrowable,THROW_FRAG);
  controls.queue(THROW_FRAG);
  assert.equal(controls.equippedThrowable,0);
  controls.queue(THROW_FRAG);
  controls.queue(THROW_SMOKE);
  assert.equal(controls.equippedThrowable,THROW_SMOKE);
  let command=controls.sample();
  assert.equal(command[THROW_FRAG],0);
  assert.equal(command[THROW_SMOKE],0);
  fire.emit('pointerdown',touch);
  window.emit('pointercancel',touch);
  assert.equal(controls.equippedThrowable,THROW_SMOKE);
  assert.equal(controls.sample()[THROW_SMOKE],0);
  fire.emit('pointerdown',touch);
  window.emit('pointerup',touch);
  command=controls.sample();
  assert.equal(command[2],0);
  assert.equal(command[THROW_SMOKE],1);
  assert.equal(command[THROW_FRAG],0);
  assert.equal(controls.sample()[THROW_SMOKE],0);
  root.querySelector('.lr-smoke').emit('click');
  controls.setThrowableAvailability(true,false);
  assert.equal(controls.equippedThrowable,0);
  root.querySelector('.lr-frag').emit('pointerdown',{...touch,timeStamp:10});
  root.querySelector('.lr-frag').emit('click',{...touch,timeStamp:20,detail:1});
  assert.equal(controls.equippedThrowable,THROW_FRAG);
  fire.emit('pointerdown',touch);
  window.emit('pointerup',touch);
  command=controls.sample();
  assert.equal(command[2],0);
  assert.equal(command[THROW_FRAG],1);
  controls.activate('swim');
  controls.queue(THROW_FRAG);
  assert.equal(controls.equippedThrowable,0);
});
