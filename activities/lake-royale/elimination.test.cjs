const test=require('node:test');
const assert=require('node:assert/strict');

test('倒地从首次淘汰快照开始，重复快照和中途观战不会重播',async()=>{
  const {createEliminationEffects}=await import('./elimination.js');
  const {GROUND,PENDING,ELIMINATED}=await import('./flight.js');
  const effects=createEliminationEffects();
  const live={stage:GROUND,hp:15}, dead={stage:ELIMINATED,hp:0};
  effects.update([dead,dead,dead,live],[live,dead,{stage:PENDING,hp:100},live],100);
  effects.update([dead,dead,dead,live],[dead,dead,dead,live],250);
  assert.deepEqual([0,1,2,3].map(i=>effects.age(i,350)),[250,Infinity,Infinity,Infinity]);
  effects.update([live],[dead],400);
  assert.equal(effects.age(0,410),Infinity);
});
