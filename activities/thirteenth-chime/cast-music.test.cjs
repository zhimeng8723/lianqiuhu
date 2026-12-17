const test=require('node:test');
const assert=require('node:assert/strict');

test('echoes share castings, reverse a pose exactly and release the last reference',async()=>{
  const {createMaker,createBird}=await import('./cast.js');
  const {DynamicDrawUsage}=await import('../monster-rise/assets/three.module.js');
  const maker=createMaker(),echo=createMaker(0),bird=createBird();
  const mold=maker.root.children[0].geometry;
  assert.equal(mold,echo.root.children[0].geometry);
  let releases=0;
  mold.addEventListener('dispose',()=>releases++);
  maker.dispose();
  assert.equal(releases,0);
  function sample(actor,t){
    actor.pose(t,.8,.1);
    actor.root.updateMatrixWorld();
    const values=[];
    actor.root.traverse(obj=>{
      values.push(...obj.matrixWorld.elements);
      if(obj.geometry){
        for(const attr of Object.values(obj.geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
        if(!obj.geometry.index)assert.fail('Expected an indexed casting');
        if(obj.geometry.attributes.position.usage===DynamicDrawUsage)values.push(...obj.geometry.attributes.position.array);
      }
    });
    return values;
  }
  for(const actor of [echo,bird]){
    const first=sample(actor,1.4);
    assert.notDeepEqual(sample(actor,3),first);
    assert.deepEqual(sample(actor,1.4),first);
    actor.dispose();
  }
  assert.equal(releases,1);
});

test('standalone music honors URL, cookie, unlock, additional voices, pause and abort',async t=>{
  const {createMusic}=await import('./music.js');
  const ctrl=new AbortController();
  let opened=0,closed=0,started=0,stopped=0;
  class AudioNode{
    constructor(){
      this.frequency=this.gain=this.threshold=this.ratio=this.delayTime=this.pan=this;
    }
    setValueAtTime(v,t){assert.ok(Number.isFinite(v)&&Number.isFinite(t));}
    linearRampToValueAtTime(v,t){this.setValueAtTime(v,t);}
    exponentialRampToValueAtTime(v,t){this.setValueAtTime(v,t);}
    setTargetAtTime(v,t){this.setValueAtTime(v,t);}
    cancelScheduledValues(){}
    setPeriodicWave(){}
    connect(){}
    disconnect(){}
    start(){started++;}
    stop(){stopped++;}
  }
  class Context{
    constructor(){opened++;this.currentTime=0;}
    async close(){closed++;}
  }
  for(const kind of ['DynamicsCompressor','Gain','PeriodicWave','BiquadFilter','Delay','StereoPanner','Oscillator'])
    Context.prototype['create'+kind]=()=>new AudioNode();
  global.window=Object.assign(new EventTarget(),{AudioContext:Context});
  global.document=Object.assign(new EventTarget(),{cookie:'playloop_sound=0'});
  global.location={search:'?playloopSound=1'};
  t.after(()=>{delete global.window;delete global.document;delete global.location;});
  const music=createMusic(null,ctrl.signal);
  assert.equal(window.PlayloopAudio.getEnabled(),true);
  music.sync('menu',0);
  assert.equal(opened,0);
  music.unlock();music.unlock();
  assert.equal(opened,1);
  music.sync('play',0,0,0);
  const base=started;
  assert.ok(base>0);
  music.sync('rewind',0);
  music.sync('play',0,5,4);
  assert.ok(started-base>base);
  for(const name of ['win','plate','final','interact','rewind','undo','click','start'])music.cue(name);
  const before=started;
  music.sync('pause',1);
  music.cue('plate');
  assert.equal(started,before);
  assert.ok(stopped>started);
  music.sound.setEnabled(false);
  assert.equal(document.cookie,'playloop_sound=0; Path=/; SameSite=Lax');
  music.sync('ending',0);
  assert.equal(started,before);
  music.sound.setEnabled(true);
  music.sync('ending',0);
  assert.ok(started>before);
  ctrl.abort();music.dispose();music.unlock();
  assert.equal(closed,1);
  assert.equal(opened,1);
});
