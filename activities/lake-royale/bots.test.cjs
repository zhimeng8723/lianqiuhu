const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createBots}=require('./bots.js');
const {JUMP}=require('./commands.js');
const {GROUND}=require('./flight.js');
const {moveOnFoot}=require('./movement.js');
const {STEP_MS}=require('./timing.js');

function swimmer(x,z) {
  return {x,z,feet:-1.26,swimming:true,stage:GROUND,hp:100,active:0,weapons:[1],loaded:[1],shot:-1};
}

function simulate(players,floorAt,cx=30,homeStep=()=>[cx,0]) {
  const arena={cx,cz:0,radius:100,floorAt,heightAt:(x,z)=>floorAt(x,z) ?? 0,
    waterAt:(x,z)=>floorAt(x,z,0)===null?0:null,homeStep};
  const world={tick:20,players,bots:players.map((_,slot)=>({slot}))};
  const fill=createBots(world,arena);
  return ()=>{
    const inputs=[];
    fill(inputs);
    players.forEach((p,i)=>moveOnFoot(p,arena,inputs[i],STEP_MS/1000));
    world.tick++;
    return inputs;
  };
}

test('nearby swimmers keep moving, climb a raised bank and resume ground behaviour',()=>{
  const players=[swimmer(0,0),swimmer(0,1)];
  const step=simulate(players,x=>x>=3?1.55:null);
  for(let tick=0;tick<12 && players.some(p=>p.swimming);tick++) {
    const wasWet=players.map(p=>p.swimming);
    const inputs=step();
    inputs.forEach((input,i)=>{
      if(!wasWet[i]) return;
      assert.ok(input[0]>0);
      assert.equal(input[2],0);
      assert.equal(input[JUMP],1);
    });
  }
  for(const p of players) {
    assert.equal(p.swimming,false);
    assert.equal(p.feet,1.55);
  }
  for(const input of step()) {
    assert.ok(!input[JUMP]);
    assert.equal(input[2],1);
  }
});

test('a swimmer ignores a high wall and an overhead bridge to reach a lower bank',()=>{
  const p=swimmer(0,0);
  const step=simulate([p],(x,z,fromHeight)=>x>=1?3:z>=4?1.8:fromHeight===undefined?6:null);
  for(let i=0;i<20 && p.swimming;i++) step();
  assert.ok(p.x<1 && p.z>=4);
  assert.equal(p.feet,1.8);
  assert.equal(p.swimming,false);
});

test('a narrow obstacle between probes causes a swimmer to choose another heading',()=>{
  const p=swimmer(0,0);
  const step=simulate([p],(x,z)=>x>=2.4 && x<=2.9?4:x>=4 || z>=7?1.5:null);
  for(let i=0;i<30 && p.swimming;i++) step();
  assert.ok(p.x<2.4 && p.z>=7);
  assert.equal(p.swimming,false);
});

test('falling back in on the route to the zone leads to a crossing instead of a loop',()=>{
  const p=swimmer(1,0);
  const step=simulate([p],x=>x<=0 || x>=16?1.4:null);
  for(let i=0;i<60;i++) step();
  assert.ok(p.x>=16);
  assert.equal(p.swimming,false);
});

test('bots hold the bank when the zone centre is on a bridge just offshore',()=>{
  const p=swimmer(0,0);
  const step=simulate([p],(x,z,fromHeight)=>x>=3?1.5:fromHeight===undefined?6:null,0);
  for(let i=0;i<30;i++) {
    step();
    if(i>=6) assert.equal(p.swimming,false);
  }
});

test('a bot clears the bank before following a bridge route back over water',()=>{
  const p=swimmer(0,0);
  const step=simulate([p],x=>x>=3?1.5:null,30,x=>x<8?[0,0]:[30,0]);
  for(let i=0;i<60;i++) step();
  assert.ok(p.x>20);
  assert.equal(p.swimming,false);
});

test('a bot on the bank does not follow a swimmer into the water',()=>{
  const p={...swimmer(.1,0),swimming:false,feet:1.5};
  const step=simulate([p,swimmer(-12,0)],x=>x>=0?1.5:null);
  step();
  assert.equal(p.x,.1);
});
