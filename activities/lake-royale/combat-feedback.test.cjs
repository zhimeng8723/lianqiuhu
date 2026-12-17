const test=require('node:test');
const assert=require('node:assert/strict');

test('CF firearm names and firing intervals are paired with Royale loot and damage',async()=>{
  const {cfFirearms,weapons}=await import('./rifle.js');
  const {DROP,GUN,lootName}=await import('./loot.js');
  const {STEP_MS}=await import('./timing.js');
  const {STEP_MS:CF_STEP_MS}=await import('../cf-trial/rules.js');
  const names=['双持冲锋枪','AK-47','AWM','M4A1'];
  const stats=[
    [0,26,14,43,15],
    [1,24,17,83,26],
    [2,5,22,140,61],
    [2,10,19,120,45]
  ];
  for(let gun=1;gun<weapons.length;gun++) {
    const {name,ammoType,magazine,reload,interval,range,damage}=weapons[gun];
    assert.equal(name,names[gun-1]);
    assert.equal(name,cfFirearms[gun].name);
    assert.equal(lootName({type:GUN,value:gun}),name);
    assert.deepEqual([ammoType,magazine,reload,range,damage],stats[gun-1]);
    assert.equal(interval*STEP_MS,cfFirearms[gun].fireTicks*CF_STEP_MS);
  }
  assert.equal(lootName({type:DROP}),'空投箱 · AWM');
  assert.equal(cfFirearms[3].scopeFov,22);
  assert.ok(cfFirearms.filter(weapon=>weapon?.scopeFov).length===1);
});

test('holding and releasing fire follows the CF cadence for each gun',async()=>{
  const {useRifle,weapons}=await import('./rifle.js');
  const {STEP_MS}=await import('./timing.js');
  const shotIntervalsMs=[100,100,1100,100];
  for(const [index,intervalMs] of shotIntervalsMs.entries()) {
    const gun=index+1, start=500, interval=intervalMs/STEP_MS;
    const player={active:0,weapons:[gun,0],loaded:[weapons[gun].magazine,0],reserve:[0,0,0],shot:-1,feet:0,yaw:0,pitch:0};
    const shots=[];
    for(let tick=start;tick<=start+interval*4;tick++) {
      useRifle(player,[0,0,Number(tick<start+interval*3)],tick,{},[player],()=>{});
      if(player.shot===tick) shots.push(tick);
    }
    assert.deepEqual(shots,[start,start+interval,start+interval*2],weapons[gun].name);
    assert.equal(player.loaded[0],weapons[gun].magazine-3);
  }
});

test('local flash starts on a press and the confirmed shot only adds the hit feedback',async()=>{
  const {createCombatFeedback}=await import('./combat-feedback.js');
  const {GROUND}=await import('./flight.js');
  const {Scene,PerspectiveCamera}=await import('../monster-rise/assets/three.module.js');
  const gradient={addColorStop(){}};
  const graphics=new Proxy({}, {get:(_,name)=>name==='createRadialGradient'?()=>gradient:()=>{}});
  const saved=global.document;
  global.document={createElement:()=>({getContext:()=>graphics})};
  const events=[];
  const hud={onShot:()=>events.push('flash'),onHit:()=>events.push('hit')};
  const audio={playShot:()=>events.push('bang'),playHit:()=>events.push('confirm')};
  const weapon={shot:()=>events.push('shell')};
  const arena={floorAt:()=>0,heightAt:()=>0,contains:()=>true};
  const feedback=createCombatFeedback(new Scene(),arena,'low',hud,audio);
  try {
    const shooter={x:0,y:0,z:0,hp:100,stage:GROUND,shot:-1,yaw:0,pitch:128,
      weapons:[2,0],active:0,loaded:[24,0],kills:0,hit:0};
    const target={...shooter,z:-12,weapons:[0,0]};
    const before={players:[shooter,target],tick:100};
    feedback.previewShot(shooter,100,0,true,1,weapon,1000);
    feedback.previewShot(shooter,100,0,true,1,weapon,1016);
    assert.deepEqual(events,['bang','flash','shell']);
    const after={players:[{...shooter,shot:101,hit:1},target],tick:101};
    let actorHit;
    feedback.update(after,before,0,0,true,1600,1,(...args)=>{actorHit=args;});
    feedback.draw(new PerspectiveCamera(),{trace:()=>null},weapon,0,1600,.016);
    assert.deepEqual(events,['bang','flash','shell','hit','confirm']);
    assert.deepEqual(actorHit,[1,1600,1,0,-12]);
    feedback.previewShot({...shooter,reload:5},102,0,true,2,weapon,1620);
    assert.equal(events.length,5);

    const sounds=[];
    audio.playShot=(...args)=>sounds.push(['shot',...args]);
    audio.playHurt=bearing=>sounds.push(['hurt',bearing]);
    const sniper={...shooter,x:90,weapons:[3,0],shot:102};
    const wounded={...after.players[0],hp:75,hurtTick:102,hurtSector:4};
    const hit={players:[wounded,sniper],tick:102};
    feedback.update(hit,after,0,0,false,1700,2,null,Math.PI);
    assert.deepEqual(sounds,[['hurt',-Math.PI/2],['shot',3,90,-Math.PI/2,142]]);
    feedback.update(hit,hit,0,0,false,1710,2,null,Math.PI);
    assert.equal(sounds.length,2);
    const zone={players:[{...wounded,hp:74},sniper],tick:103};
    feedback.update(zone,hit,0,0,false,1800,2,null,0);
    assert.deepEqual(sounds.at(-1),['hurt',undefined]);
    feedback.update({...zone,players:[zone.players[0],{...sniper,shot:104}],tick:104},zone,0,1,false,1900,2);
    assert.deepEqual(sounds.at(-1),['shot',3,0,undefined,142]);
  } finally {
    feedback.dispose();
    if(saved===undefined) delete global.document; else global.document=saved;
  }
});

test('CF actors respect Royale reload progress, first-shot side and unarmed visibility',async t=>{
  const {Group,Scene,Texture}=await import('../monster-rise/assets/three.module.js');
  const {GLTFLoader}=await import('../cf-trial/assets/GLTFLoader.js');
  const {createActors}=await import('../cf-trial/actors.js');
  t.mock.method(GLTFLoader.prototype,'loadAsync',async()=>({scene:new Group(),animations:[]}));
  const texture=new Texture(), scene=new Scene();
  const textures={gunMetal:{map:texture,roughnessMap:texture},gunPolymer:{map:texture,bumpMap:texture},
    gunWood:texture,blobShadow:texture,holoRed:texture,holoGreen:texture,muzzleFlash:texture};
  const actors=createActors(scene,textures,null,{maxShells:8,dynamicMuzzleLight:false},{teamLayout:[0]});
  try {
    const player={x:0,y:0,z:0,yaw:0,pitch:0,weapon:0,flags:1,ammo:8,shotTick:-1};
    const frame={players:[player],viewIndex:0,aspect:1.5,currentTick:100};
    let now=performance.now();
    const update=(opts={})=>actors.update({...frame,now:now+=16,viewShotSide:0,...opts});
    const rig=actors.overlay.children.find(child=>child.isGroup);
    const dual=rig.children[0];
    const [left,right]=dual.children;
    update({viewShotSide:-1});
    assert.equal(left.children.at(-1).visible,true);
    assert.equal(right.children.at(-1).visible,false);
    const restingMag=left.children.at(-2).position.y;
    player.flags|=4;
    player.reloadProgress=.4;
    update();
    assert.ok(left.children.at(-2).position.y<restingMag-.2);
    player.unarmed=true;
    update();
    assert.equal(rig.visible,false);
    const throwable=rig.children[6], grenade=throwable.children.at(-3);
    update({viewFragProgress:.1});
    assert.equal(rig.visible,true);
    assert.equal(dual.visible,false);
    assert.equal(throwable.visible,true);
    assert.equal(grenade.visible,true);
    update({viewFragProgress:.5});
    assert.equal(throwable.visible,true);
    assert.equal(grenade.visible,false);
    player.flags=1;
    update({viewIndex:-1});
    assert.equal(scene.children.find(child=>child.isGroup).visible,true);
    assert.equal(rig.visible,false);
  } finally {
    actors.dispose(); texture.dispose();
  }
});

test('frag feedback uses confirmed throws and plays each detonation once',async()=>{
  const {createThrowFeedback}=await import('./throw-feedback.js');
  const {THROW_FRAG,DROP_ITEM,actionBit}=await import('./commands.js');
  const {GROUND}=await import('./flight.js');
  const {Matrix4,Scene}=await import('../monster-rise/assets/three.module.js');
  const scene=new Scene(), events=[];
  const effects={addGrenadeBlast:()=>events.push('blast')};
  const audio={playThrow:()=>events.push('throw'),playDetonation:()=>events.push('detonation')};
  const feedback=createThrowFeedback(scene,effects,audio);
  const player={stage:GROUND,frags:1,command:0,x:0,y:0,z:0};
  const before={players:[player],throws:[]};
  const projectile={id:1,type:0,active:0,x:1,y:2,z:-2};
  const thrown={players:[{...player,frags:0,command:1}],throws:[projectile]};
  try {
    feedback.update(thrown,before,0,0,[{command:1,actions:actionBit(DROP_ITEM)}],1000);
    assert.deepEqual(events,[]);
    const actions=[{command:1,actions:actionBit(THROW_FRAG)}];
    feedback.update(thrown,before,0,0,actions,1000);
    feedback.update(thrown,before,0,0,actions,1050);
    assert.deepEqual(events,['throw']);
    assert.equal(feedback.progress(0,1175),.5);
    assert.equal(feedback.progress(1,1175),null);
    assert.equal(feedback.progress(0,1350),null);
    const flying={...thrown,throws:[{...projectile,z:-4}]};
    feedback.update(flying,thrown,0,0,actions,1100);
    feedback.draw(.5,1150,.016);
    const [fragMesh]=scene.children, matrix=new Matrix4();
    assert.equal(fragMesh.count,1);
    fragMesh.getMatrixAt(0,matrix);
    assert.equal(matrix.elements[14],-3);
    const detonated={...flying,throws:[{...projectile,active:1}]};
    feedback.update(detonated,flying,0,0,actions,1300);
    feedback.update(detonated,null,0,0,actions,1400);
    feedback.draw(1,1400,.016);
    assert.deepEqual(events,['throw','blast','detonation']);
    assert.equal(fragMesh.count,0);
  } finally {
    feedback.dispose();
  }
  assert.equal(scene.children.length,0);
});
