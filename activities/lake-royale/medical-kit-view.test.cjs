const test=require('node:test');
const assert=require('node:assert/strict');

test('the medical kit follows the healing countdown and stops when healing clears',async()=>{
  const {medicalKitProgress}=await import('./medical-kit-view.js');
  const {HEAL_TICKS}=await import('./rules.js');
  assert.equal(medicalKitProgress(HEAL_TICKS,0),0);
  assert.equal(medicalKitProgress(HEAL_TICKS,1),medicalKitProgress(HEAL_TICKS-1,0));
  assert.equal(medicalKitProgress(1,1),1);
  assert.equal(medicalKitProgress(0,.5),null);
});

test('the kit is lifted, opened, used to dress the wrist and lowered again',async()=>{
  const {createMedicalKitView}=await import('./medical-kit-view.js');
  const kit=createMedicalKitView();
  const [,cover,dressing,,workingHand]=kit.group.children;
  const aspect=1.7;
  try {
    kit.pose(0,aspect);
    const holsteredY=kit.group.position.y;
    assert.equal(Math.abs(cover.rotation.x),0);
    kit.pose(.39,aspect);
    assert.ok(kit.group.position.y>holsteredY);
    assert.ok(cover.rotation.x<-1);
    const pickedUp=dressing.position.clone();
    kit.pose(.46,aspect);
    assert.ok(dressing.position.y>pickedUp.y);
    kit.pose(.57,aspect);
    assert.ok(dressing.position.x<pickedUp.x-.15);
    const wrapped=dressing.position.clone();
    const pressY=workingHand.position.y;
    kit.pose(.64,aspect);
    assert.ok(workingHand.position.y>pressY);
    assert.ok(dressing.position.equals(wrapped));
    kit.pose(.70,aspect);
    assert.equal(workingHand.position.y,pressY);
    kit.pose(1,aspect);
    assert.equal(Math.abs(cover.rotation.x),0);
    assert.equal(kit.group.position.y,holsteredY);
    kit.pose(.45,.46);
    assert.ok(kit.group.scale.x<.54);
    kit.pose(null,.46);
    assert.equal(kit.group.visible,false);
  } finally {
    kit.dispose();
  }
});
