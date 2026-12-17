const test=require('node:test');
const assert=require('node:assert/strict');

test('blackout keeps the final scene while input cancellation and retry affect only the live player',async()=>{
  const {createGame,step,cancelActions,retry}=await import('./rules.js');
  const {createBlackout}=await import('./blackout.js');
  const game=createGame('extreme');
  step(game,{skip:true});
  for(let tick=0;tick<3600 && game.stage==='play';tick++) step(game);
  step(game);
  assert.equal(game.stage,'dead');
  game.player.aim=1;
  const advance=createBlackout(game,1,false);
  cancelActions(game);
  const start=advance(0);
  assert.equal(start.scene.stage,'play');
  assert.equal(start.scene.player.aim,1);
  assert.equal(start.drop,0);
  assert.equal(advance(85).drop,0);
  const impact=advance(465);
  assert.equal(impact.lower,1);
  assert.equal(impact.done,false);
  assert.ok(impact.drop>1 && impact.drop<1.65);
  assert.ok(advance(90).drop<impact.drop);
  assert.equal(advance(240).done,true);
  assert.equal(game.stage,'dead');
  retry(game);
  assert.equal(game.stage,'play');
  assert.equal(game.player.hp,game.player.maxHp);
});

test('reduced motion and zero shake keep the view level, including after a long frame',async()=>{
  const {createGame}=await import('./rules.js');
  const {createBlackout}=await import('./blackout.js');
  for(const reduced of [true,false]){
    const advance=createBlackout(createGame(),reduced?1:0,reduced);
    const state=advance(380);
    assert.equal(state.done,reduced);
    assert.equal(state.drop,0);
    assert.equal(state.rollRad,0);
    assert.equal(advance(5000).done,true);
  }
});
