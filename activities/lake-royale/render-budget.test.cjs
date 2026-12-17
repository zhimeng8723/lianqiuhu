const test=require('node:test');
const assert=require('node:assert/strict');

test('dynamic resolution still reduces the pixel area when the host caps a high-DPR screen',async()=>{
  const {surfaceScale}=await import('./render-budget.js');
  const controller={size({clientWidth:w,clientHeight:h}) {
    const ratio=Math.min(2,1600/Math.max(w,h));
    return [w*ratio,h*ratio];
  }};
  const canvas={clientWidth:1800,clientHeight:900};
  assert.equal(surfaceScale(controller,canvas,1),1);
  assert.ok(surfaceScale(controller,canvas,.81)*1800*2<=1440.01);
  assert.equal(surfaceScale(controller,{clientWidth:640,clientHeight:360},.81),.81);
});

test('frame pressure takes sustained samples and recovers more slowly within each tier',async()=>{
  const {renderProfile,createFrameBudget}=await import('./render-budget.js');
  for(const quality of ['low','balanced','high','ray']) {
    const {maxScale,minScale}=renderProfile(quality);
    const budget=createFrameBudget(quality,false);
    const run=(n,ms)=>{for(let i=0;i<n;i++)budget.sample(ms);};
    run(30,30); budget.sample(800); run(30,30);
    assert.equal(budget.scale,maxScale);
    run(30,30); assert.ok(budget.scale<maxScale);
    run(300,30); assert.equal(budget.scale,minScale);
    run(180,15); assert.equal(budget.scale,minScale);
    run(60,15); assert.ok(budget.scale>minScale);
    run(2500,15); assert.equal(budget.scale,maxScale);
  }
  const touch=createFrameBudget('high',true);
  for(let i=0;i<120;i++) touch.sample(33);
  assert.equal(touch.scale,1);
});

test('the aircraft and plaza batch static parts, airborne depth covers every pilot',async()=>{
  const T=await import('../monster-rise/assets/three.module.js');
  const {createFieldArt}=await import('./field-art.js');
  const {ABOARD,GLIDING,GROUND,PENDING}=await import('./flight.js');
  const scene=new T.Scene(), arena={rally:[0,0],heightAt:()=>0,contains:()=>true};
  const art=createFieldArt(scene,arena,[]);
  const eye=new T.Vector3(0,168,10), passenger={stage:ABOARD};
  const state={players:[passenger,{stage:PENDING}]};
  try {
    art.airframe({from:[0,0],to:[100,0],yaw:Math.PI/2},100,4000);
    const plane=scene.children[0];
    assert.equal(plane.children.length,1);
    assert.equal(plane.children[0].count,4);
    assert.ok(plane.geometry.attributes.position.array.every(Number.isFinite));
    assert.equal(art.depthRange(eye,passenger,state),35);
    state.players.push({stage:GLIDING,x:300,y:168,z:10});
    assert.equal(art.depthRange(eye,passenger,state),315);
    state.players.push({stage:GROUND});
    assert.equal(art.depthRange(eye,passenger,state),Infinity);
  } finally {art.dispose();}
  assert.equal(scene.children.length,0);
});
