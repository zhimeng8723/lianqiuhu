const test=require('node:test');
const assert=require('node:assert/strict');

test('观战按存活名单双向循环，目标淘汰后顺延到下一位',async()=>{
  const {selectSpectator,spectatorTargets}=await import('./spectating.js');
  const {ABOARD,GROUND,PENDING,ELIMINATED}=await import('./flight.js');
  const players=[ELIMINATED,GROUND,PENDING,GROUND,ABOARD].map(stage=>({stage,hp:stage===ELIMINATED?0:100}));
  const targets=spectatorTargets(players);
  assert.deepEqual(targets,[1,3,4]);
  assert.equal(selectSpectator(targets,-1),1);
  assert.equal(selectSpectator(targets,1,-1),4);
  assert.equal(selectSpectator(targets,4,1),1);
  assert.equal(selectSpectator(targets,3),3);
  players[3].hp=0;
  assert.equal(selectSpectator(spectatorTargets(players),3),4);
  assert.equal(selectSpectator([1],1,1),1);
  assert.equal(selectSpectator([],1),-1);
});
