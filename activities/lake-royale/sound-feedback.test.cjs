const test=require('node:test');
const assert=require('node:assert/strict');

test('boarding countdown sounds once per displayed second despite repeated or skipped snapshots',async()=>{
  const {createSoundFeedback}=await import('./sound-feedback.js');
  const {WAITING,ABOARD}=await import('./flight.js');
  const beeps=[];
  const feedback=createSoundFeedback({playBeep:(...args)=>beeps.push(args),playStep(){}},{floorAt:()=>0});
  const player={x:0,z:0,y:0,hp:100,stage:WAITING};
  const update=tick=>feedback.update({tick,players:[player]},0);
  update(1); update(2); update(11); update(11); update(45); update(41);
  assert.equal(beeps.length,3);
  update(71); update(81); update(91);
  assert.equal(beeps.length,6);
  assert.deepEqual(beeps.slice(-3).map(args=>args[0]),[1320,1320,1320]);
  player.stage=ABOARD; update(100);
  assert.equal(beeps.length,6);
});

test('footsteps follow actual grounded movement without replaying stale snapshots',async()=>{
  const {createSoundFeedback}=await import('./sound-feedback.js');
  const {GROUND,GLIDING}=await import('./flight.js');
  let steps=0;
  const feedback=createSoundFeedback({playBeep(){},playStep(){steps++;}},{floorAt:()=>0});
  const player={x:0,z:0,y:0,hp:100,stage:GROUND,swimming:false};
  const update=(tick,changes={})=>feedback.update({tick,players:[{...player,...changes}]},0);
  update(100); update(101,{x:.6}); update(102,{x:1.2}); update(103,{x:1.8}); update(104,{x:2.4});
  assert.equal(steps,1);
  update(104,{x:4.8}); update(103,{x:9}); update(105,{x:2.4});
  assert.equal(steps,1);
  update(106,{x:3,y:1}); update(107,{x:4,y:1});
  update(108,{x:5,swimming:true}); update(109,{x:6,stage:GLIDING});
  update(110,{x:7}); update(120,{x:20});
  assert.equal(steps,1);
});
