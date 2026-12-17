const test=require('node:test');
const assert=require('node:assert/strict');

test('zone damage per second is halved in every phase',async()=>{
  const {circles,zoneAt}=await import('./zone.js');
  const arena={cx:0,cz:0,radius:100};
  assert.equal(zoneAt(arena,circles[0][0]-1).damage,0);
  for(const [i,[start,end]] of circles.entries()) {
    const expected=[1,2,3.5,5.5,8.5,12.5][i]/10;
    assert.equal(zoneAt(arena,start).damage,expected);
    assert.equal(zoneAt(arena,end).damage,expected);
  }
});
