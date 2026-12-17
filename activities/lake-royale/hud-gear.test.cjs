const test=require('node:test');
const assert=require('node:assert/strict');

test('HUD backpack status follows the actual weighted capacity and equipment level',async()=>{
  const {gearStatus}=await import('./hud.js');
  const player={pack:0,reserve:[50,20,0],meds:2,frags:1,smokes:1};
  assert.deepEqual(gearStatus(player),{used:112,capacity:120,percent:112/120*100,full:false});
  player.reserve[0]+=8;
  assert.deepEqual(gearStatus(player),{used:120,capacity:120,percent:100,full:true});
  player.pack=1;
  assert.deepEqual(gearStatus(player),{used:120,capacity:210,percent:120/210*100,full:false});
  player.reserve[0]+=100;
  assert.deepEqual(gearStatus(player),{used:220,capacity:210,percent:100,full:true});
});
