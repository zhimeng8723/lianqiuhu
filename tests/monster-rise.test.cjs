const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const vm=require('node:vm');
const {gunzipSync}=require('node:zlib');

const root=path.join(__dirname,'..');
const assets=path.join(root,'activities/monster-rise/assets');
const context=vm.createContext({});
for(const script of ['renderer','urban-quarter','plan','architecture','plaza-station','station-halls','fountain-court','island','campus']) {
  vm.runInContext(fs.readFileSync(path.join(root,'assets',script+'.js'),'utf8'),context);
}
const campus=vm.runInContext('Campus',context);
const span=campus.bridges.find(b=>b.kind==='avenue');
const center=span.start.map((n,i)=>(n+span.end[i])/2);
const level={axis:span.axis,center,yaw:Math.atan2(...span.axis)};
const manifest=JSON.parse(fs.readFileSync(path.join(assets,'campus.json')));
const payload=gunzipSync(fs.readFileSync(path.join(assets,'campus.bin.gz')));
const engine=import('../activities/monster-rise/src/engine.js');
const terrain=import('../activities/monster-rise/src/campus-world.js');
let meshOffset;
test.before(async()=>{
  const {installCampus}=await terrain;
  meshOffset=installCampus(manifest,payload.buffer.slice(payload.byteOffset,payload.byteOffset+payload.byteLength),level);
});

test('the trial package matches the park bridge deck, water and destructible buildings',async()=>{
  const {heightAt,walkableAt}=await terrain;
  assert.equal(meshOffset+manifest.chunks.reduce((n,c)=>n+c.triangles*21,0),payload.length);
  for(const t of [.05,.25,.5,.75,.95]) {
    const p=span.start.map((n,i)=>n+(span.end[i]-n)*t);
    assert.ok(walkableAt(...p,1));
    assert.ok(Math.abs(heightAt(...p)-campus.surface(...p))<.04);
  }
  const beside=[center[0]-span.axis[1]*16,center[1]+span.axis[0]*16];
  assert.equal(campus.surface(...beside),null);
  assert.equal(walkableAt(...beside),false);
  assert.deepEqual(Array.from(campus.viewpoints.find(v=>v.name.includes('怪兽试炼')).view),Array.from(center));
  for(const [id,b] of manifest.buildings.entries()) {
    assert.ok(manifest.chunks.some(c=>c.key==='building/'+id));
    assert.ok(campus.buildings.some(lot=>lot.code===b.code && campus.distance(lot.center,b.center)<.01));
  }
  for(const stop of campus.stops) {
    const [x,z]=stop.view,b=manifest.bounds;
    assert.ok(x>b.minX && x<b.maxX && z>b.minZ && z<b.maxZ,stop.station);
    assert.ok(walkableAt(x,z),stop.station);
  }
});

test('campus startup accepts the previous grid API and indexes every playable object',async()=>{
  const {createWorld}=await terrain;
  const {SpatialGrid}=await import('../activities/monster-rise/src/spatial.js');
  const grid=new SpatialGrid();
  const world=createWorld(2026,{
    rebuild:entities=>grid.rebuild(entities),
    querySegment:(...bounds)=>grid.querySegment(...bounds)
  });
  for(const entity of world.objects) {
    assert.ok(grid.query(entity.x,entity.z,0).includes(entity),entity.kind+' '+entity.id);
  }
});

test('a fresh run can evolve from supplies on either half of the bridge',async()=>{
  const {createGame}=await engine;
  for(const sign of [1,-1]) {
    const game=createGame(),[u,v]=span.axis;
    game.dispatch('start');
    const {player}=game.state;
    assert.equal(player.x,center[0]);
    assert.equal(player.z,center[1]);
    for(let i=0;i<600 && player.stage===0;i++){
      const target=game.state.world.objects.filter(e=>!e.destroyed&&e.supplyCamp===0&&
        sign*((e.x-center[0])*u+(e.z-center[1])*v)>0)
        .sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0];
      const dx=target.x-player.x,dz=target.z-player.z,d=Math.hypot(dx,dz);
      game.step(1/60,{moveX:dx/Math.max(1,d),moveZ:dz/Math.max(1,d),attackHeld:true});
    }
    assert.equal(player.stage,1);
    assert.ok(game.state.stats.destroyed>0);
  }
});

test('the bridge trial starts directly and keeps balanced quality on both devices',async()=>{
  const folder=path.join(root,'activities/monster-rise');
  const html=fs.readFileSync(path.join(folder,'index.html'),'utf8');
  assert.doesNotMatch(html,/<video\b|arrival\.js|lianqiu-rebirth\.mp4/i);
  const {BALANCED_PROFILES}=await import('../activities/monster-rise/src/render-config.js');
  assert.deepEqual([BALANCED_PROFILES.desktop.shadow,BALANCED_PROFILES.touch.shadow],[512,256]);
});

test('the first bridge supply is playable at the start of a run',async()=>{
  const {GameplayGuide}=await import('../activities/monster-rise/src/guidance.js');
  const game=(await engine).createGame(),p=game.state.player;
  const supply=new GameplayGuide().selectTarget(game),hp=supply.hp;
  assert.deepEqual([p.x,p.z,p.stage,p.hp,p.energy,supply.hp], [...center,0,p.maxHp,0,hp]);
  game.dispatch('start');
  for(let i=0;i<180&&!supply.destroyed;i++){
    const dx=supply.x-p.x,dz=supply.z-p.z,d=Math.hypot(dx,dz)||1;
    game.step(1/60,{moveX:dx/d,moveZ:dz/d,attackHeld:true});
  }
  assert.ok(supply.destroyed);
  for(let i=0;i<60&&!p.pickups;i++)game.step(1/60);
  assert.ok(p.pickups>0);
});

test('the first evolution leaves play uninterrupted and banked energy spaces out skill choices',async()=>{
  const game=(await engine).createGame();
  game.dispatch('start');
  const state=game.state,p=state.player;
  p.energy=60;
  game.checkProgress();
  assert.equal(state.status,'evolving');
  for(let i=0;i<240;i++)game.step(1/60);
  assert.equal(p.stage,1);
  assert.equal(state.status,'playing');
  p.energy=219;game.checkProgress();
  assert.equal(state.status,'playing');
  p.energy=220;game.checkProgress();
  assert.equal(state.status,'upgrade');
  p.energy=1000;
  game.dispatch({type:'chooseUpgrade',id:state.choices[0]});
  assert.equal(p.nextUpgrade,500);
  assert.equal(state.status,'evolving');
  for(let i=0;i<170;i++)game.step(.1);
  assert.equal(state.status,'playing');
  for(let i=0;i<50;i++)game.step(.1);
  assert.equal(state.status,'upgrade');
});

test('a single dash follows the pressed direction for its full distance along the bridge',async()=>{
  for(const [rank,min,max] of [[0,18,20],[1,27,30]]) {
    const game=(await engine).createGame(),p=game.state.player,[u,v]=span.axis;
    game.dispatch('start');
    p.yaw=Math.atan2(-u,-v);
    p.upgrades.charge=rank;
    game.step(1/60,{moveX:u,moveZ:v,dashPressed:true});
    for(let i=0;i<120 && p.dashTime>0;i++)game.step(1/60);
    const dx=p.x-center[0],dz=p.z-center[1];
    const distance=dx*u+dz*v;
    assert.ok(distance>=min&&distance<=max,`rank ${rank} dashed ${distance} m`);
    assert.ok(Math.abs(dx*v-dz*u)<.2);
    assert.ok(p.dashCooldown>0);
  }
});

test('both park tree models take the starting claw attack, fall, and become targetable on regrowth',async()=>{
  const {createGame}=await engine;
  const {vegetationScale}=await import('../activities/monster-rise/src/vegetation.js');
  const {STAGES}=await import('../activities/monster-rise/src/config.js');
  const game=createGame(),s=game.state;
  game.dispatch('start');
  const trees=s.world.objects.filter(e=>e.kind==='tree');
  assert.equal(trees.length,manifest.trees.length);
  for(const variant of [0,1]) {
    const tree=trees.find(e=>e.color===variant && !e.destroyed && Math.abs(e.x)>220);
    assert.ok(tree);
    Object.assign(s.player,{x:tree.x,z:tree.z-tree.radius-1,y:tree.y,yaw:0,attackCooldown:0});
    for(let i=0;i<80 && !tree.destroyed;i++)game.step(1/60,{attackHeld:true});
    assert.equal(tree.hp,0);
    assert.ok(game.consumeEvents().some(e=>e.type==='destroy' && e.id===tree.id));
    game.vegetation.setVisible([tree]);
    game.vegetation.step(30);
    assert.equal(vegetationScale(tree),0);
    game.vegetation.step(4);
    assert.equal(tree.hp,tree.maxHp);
    assert.equal(vegetationScale(tree),1);
    assert.ok(game.grid.query(tree.x,tree.z,1).includes(tree));
  }
  assert.deepEqual(STAGES.map(stage=>stage.energy),[0,60,450,1500]);
});

test('destroying G6 starts a guardian encounter and a new trial restores the campus',async()=>{
  const {createGame}=await engine;
  const {damageObject,damageEnemy}=await import('../activities/monster-rise/src/destruction.js');
  const game=createGame(),s=game.state,tower=s.world.landmark;
  assert.equal(manifest.buildings[tower.campusBuilding].code,'G6');
  game.dispatch('start');
  Object.assign(s.player,{stage:3,x:tower.x,z:tower.z+18,hp:1100,maxHp:1100,nextUpgrade:Infinity});
  damageObject(game,tower,tower.hp);
  assert.ok(s.finalAlert);
  for(let i=0;i<300&&!s.enemies.some(e=>e.kind==='guardian');i++)game.step(1/60);
  const guardian=s.enemies.find(e=>e.kind==='guardian');
  assert.ok(guardian);
  damageEnemy(game,guardian,guardian.hp*2);
  for(let i=0;i<300;i++)game.step(1/60);
  assert.equal(s.status,'won');
  const fresh=createGame();
  assert.equal(fresh.state.world.landmark.destroyed,false);
  assert.equal(fresh.state.player.stage,0);
});
