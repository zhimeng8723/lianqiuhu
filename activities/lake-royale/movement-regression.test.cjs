const {test}=require('node:test');
const assert=require('node:assert/strict');

test('walking uses 60% of the previous stride without changing swimming',async()=>{
  const {moveOnFoot}=await import('./movement.js');
  const arena={heightAt:()=>0,floorAt:()=>0,waterAt:()=>null};
  for(const [player,expected] of [
    [{x:0,z:0},.63],
    [{x:0,z:0,healUntil:10},.312],
    [{x:0,z:0,swimming:true},.55]
  ]) {
    moveOnFoot(player,arena,[1,0],.1);
    assert.ok(Math.abs(player.x-expected)<1e-10);
  }
  const diagonal={x:0,z:0};
  moveOnFoot(diagonal,arena,[1,1],.1);
  assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.z)-.63)<1e-10);
});

test('jumping across a cliff rim falls to the lower ground but cannot cross a building',async()=>{
  const {moveOnFoot}=await import('./movement.js');
  const {JUMP}=await import('./commands.js');
  const arena={heightAt:x=>x<1?10:0, floorAt:x=>x<1?10:x<1.5?null:0,
    waterAt:()=>null, clearAir:()=>true};
  const player={x:.8,z:0,feet:10};
  const jump=[1,0]; jump[JUMP]=1;
  moveOnFoot(player,arena,jump,.1);
  assert.ok(player.x>1);
  for(let i=0;i<20;i++) moveOnFoot(player,arena,[1,0],.1);
  assert.equal(player.feet,0);
  assert.equal(player.fallSpeed,null);
  const blocked={x:.8,z:0,feet:10};
  moveOnFoot(blocked,{...arena,clearAir:()=>false},jump,.1);
  assert.ok(blocked.x<1);
});
