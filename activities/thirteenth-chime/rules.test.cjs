const {test,before}=require('node:test');
const assert=require('node:assert/strict');
let levels,createGame,step,pause,HZ,TICKS,nextInput,createProgress;
before(async () => {
  ({levels,createGame,step,pause,HZ,TICKS}=await import('./rules.js'));
  ({nextInput}=await import('./walkthrough.js'));
  ({createProgress}=await import('./progress.js'));
});

function playUntil(g,done,limit=1600) {
  for(let i=0;i<limit && !done();i++) step(g,nextInput(g));
  assert.ok(done(),g.level.title+' stalled at '+g.tick);
}
function frames(g,n,input) {
  for(let i=0;i<n;i++) step(g,input);
}

test('twelve clock puzzles across five acts all have complete, playable routes',()=>{
  assert.equal(levels.length,12);
  assert.deepEqual([...new Set(levels.map(l=>l.act))],[1,2,3,4,5]);
  levels.forEach((l,index)=>{
    assert.ok(l.hints.length>=2 && l.story && l.goal);
    const g=createGame(index);
    const events=[];
    const maxSteps=(l.limit+1)*(TICKS+HZ);
    for(let i=0;i<maxSteps && g.mode!=='won';i++) {
      step(g,nextInput(g));
      events.push(...g.events);
    }
    assert.equal(g.mode,'won',l.title);
    assert.ok(g.pressed.every(Boolean));
    assert.equal(g.rounds,l.limit);
    assert.equal(g.ghosts.length,l.limit);
    assert.ok(!events.includes('hit') && !events.includes('full'));
    assert.equal(events.filter(e=>e==='win').length,1);
    const finalTime=g.elapsed;
    step(g,{interact:true,record:true,undo:true});
    assert.equal(g.elapsed,finalTime);
    assert.deepEqual(g.events,[]);
  });
});

test('early seal rewinds the actual take and holds the final pose through tick 720',()=>{
  const g=createGame();
  assert.equal(TICKS,12*60);
  frames(g,100);
  assert.equal(g.tick,0);
  playUntil(g,()=>g.mode==='rewind');
  const end=g.tick,tape=g.trail;
  assert.ok(end<120);
  assert.equal(tape.length,TICKS+1);
  while(g.mode==='rewind') {
    const old=g.tick;
    step(g);
    if(g.mode==='rewind') {
      assert.ok(g.tick<=old);
      assert.deepEqual(g.player,tape[g.tick]);
    }
  }
  assert.equal(g.tapes[0],tape);
  for(let i=1;i<=TICKS;i++) {
    step(g,{x:1});
    assert.deepEqual(g.ghosts[0],tape[i]);
    if(i>end) {
      assert.equal(tape[i].moving,false);
      assert.equal(tape[i].action,-1);
      assert.ok(g.pressed[0]);
    }
  }
  assert.equal(g.mode,'rewind');
  playUntil(g,()=>g.mode==='play');
  assert.ok(g.events.includes('full'));
  assert.equal(g.tapes[0],tape);
  assert.equal(g.elapsed,(TICKS+end)/HZ);
});

test('timeout seals automatically, undo retires just one actor, reset wipes the take',()=>{
  const g=createGame(1);
  frames(g,TICKS-1,{x:1});
  assert.equal(g.mode,'play');
  step(g);
  assert.equal(g.mode,'rewind');
  playUntil(g,()=>g.mode==='play');
  const prior=g.tapes[0];
  step(g,{z:-1,record:true});
  playUntil(g,()=>g.mode==='play');
  assert.equal(g.tapes.length,2);
  step(g,{record:true});
  assert.equal(g.mode,'play');
  assert.ok(g.events.includes('full'));
  step(g,{undo:true});
  assert.deepEqual(g.tapes,[prior]);
  assert.equal(g.tick,0);
  assert.equal(g.rounds,2);
  step(g,{reset:true});
  assert.equal(g.rounds,0);
  assert.deepEqual(g.tapes,[]);
  assert.equal(g.elapsed,0);
});

test('pause freezes forward motion, mechanisms, input and rewind',()=>{
  const g=createGame(6);
  for(const mode of ['play','rewind']) {
    if(mode==='play') frames(g,44,{x:-1});
    else step(g,{record:true});
    pause(g,true);
    const state=structuredClone(g);
    frames(g,24,{reset:true,x:1,record:true});
    assert.deepEqual(g,state);
    pause(g,false);
    frames(g,10);
    assert.notEqual(g.tick,state.tick);
  }
});

test('a lever action fires on the recorded tick; a closed bridge blocks passage',()=>{
  const g=createGame(4);
  playUntil(g,()=>g.rounds===1);
  const action=g.tapes[0].findIndex(p=>p.action===0);
  assert.ok(action>0);
  frames(g,action-1,{x:1});
  assert.deepEqual(g.pressed,[false,false,false]);
  step(g);
  assert.equal(g.pressed[0],true);
  assert.equal(g.bridges[0],false);
  frames(g,135,{z:-1});
  assert.ok(g.player.z>=-.99);
  assert.equal(g.pressed[0],true);
  assert.equal(g.pressed[1],true);
  step(g,{undo:true});
  assert.deepEqual(g.pressed,[false,false,false]);
});

test('a turntable carries a stationary passenger and reverses cleanly',()=>{
  const g=createGame(5);
  playUntil(g,()=>g.rounds===1 && g.player.action===1);
  frames(g,15,{x:-1});
  const start={...g.player},angle=g.angles[0];
  frames(g,55);
  assert.equal(g.angles[0],0);
  assert.ok(Math.abs(g.player.z-start.x*Math.sin(angle)-start.z*Math.cos(angle))<1e-6);
  step(g,{undo:true});
  assert.equal(g.angles[0],Math.PI/2);
});

test('the first missed plate explains how to retry the take',()=>{
  const g=createGame();
  step(g,{record:true});
  playUntil(g,()=>g.mode==='play');
  assert.match(g.prompt,/撤销/);
  step(g,{undo:true});
  assert.equal(g.tapes.length,0);
  playUntil(g,()=>g.mode==='won');
});

test('a pendulum sends a mistimed crossing back to the spawn point',()=>{
  const g=createGame(6);
  frames(g,86,{x:-1});
  frames(g,32,{z:-1});
  // Arrange to cross on the next downward swing through the centre.
  frames(g,85);
  for(let i=0;i<35 && !g.events.includes('hit');i++) step(g,{z:-1});
  assert.ok(g.events.includes('hit'));
  assert.equal(g.player.x,g.level.spawn.x);
  assert.equal(g.player.z,g.level.spawn.z);
});

test('the bird alone reaches the last isolated plate; the last chime still needs a player',()=>{
  const g=createGame(11);
  playUntil(g,()=>g.bird && g.tapes.length===5,2500);
  assert.equal(g.pressed[5],false);
  assert.equal(g.bridges[2],false);
  playUntil(g,()=>g.pressed[5]);
  assert.equal(g.birdTicks,90);
  assert.equal(g.bridges[2],true);
  frames(g,45,{z:-1});
  assert.equal(g.mode,'play');
  step(g,{interact:true});
  assert.equal(g.mode,'won');
});

test('progress preserves independent bests, unlocks the campaign and survives unavailable storage',()=>{
  let data='not json';
  const storage={getItem:()=>data,setItem:(_,value)=>{data=value;}};
  const p=createProgress(storage);
  assert.equal(p.unlocked,0);
  assert.equal(p.completed,false);
  assert.equal(p.save(createGame()),false);
  assert.equal(p.save({index:0,mode:'won',rounds:2,elapsed:6}),true);
  assert.equal(createProgress(storage).unlocked,1);
  p.save({index:0,mode:'won',rounds:3,elapsed:5});
  assert.deepEqual(createProgress(storage).best[0],{rounds:2,elapsed:5});
  p.save({index:11,mode:'won',rounds:6,elapsed:43});
  assert.equal(createProgress(storage).completed,true);
  assert.equal(createProgress(storage).unlocked,11);
  data='[{"rounds":-1,"elapsed":3},null,{"elapsed":"nan"}]';
  assert.equal(createProgress(storage).unlocked,0);
  const volatile=createProgress(null);
  assert.equal(volatile.save({index:0,mode:'won',rounds:2,elapsed:9}),false);
  assert.equal(volatile.unlocked,1);
});
