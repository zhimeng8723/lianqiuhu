const test=require('node:test');
const assert=require('node:assert/strict');
const {start}=require('./thunder-wing.js');
const {launchSec}=require('./wing-flight.js');
const assistantHost=require('../../tests/assistant-host.cjs');

// Model the same-origin cabinet boundary, including its existing onclick handlers.
class Element extends EventTarget{
  children=[];
  selectors=new Map();
  dataset={};
  classes=new Set();
  classList={
    add:key=>this.classes.add(key),remove:key=>this.classes.delete(key),
    contains:key=>this.classes.has(key)
  };
  style={setProperty(){}};
  setAttribute(){}
  focus(){}
  contains(){return false;}
  append(...items){
    this.children.push(...items);
    for(const item of items){item.parentElement=this;item.onload?.();}
  }
  remove(){
    this.removed=true;
    // Detaching the frame or one of its ancestors destroys its document.
    this.contentDocument=null;
    for(const child of this.children)child.contentDocument=null;
  }
  querySelector(key){
    if(!this.selectors.has(key))this.selectors.set(key,new Element());
    return this.selectors.get(key);
  }
  click(){
    const event=new Event('click');
    this.dispatchEvent(event);
    this.onclick?.(event);
  }
}

function setup(t,{direct=false,reduced=false,loadout,createBackdrop}={}){
  const modal=new Element(),run=new AbortController(),frame=new Element(),nodes=new Element();
  const get=id=>nodes.querySelector(id),assistants=assistantHost(modal);
  const results=[],messages=[],draws=[],changes=[],actions=[],contexts=[];
  const previous={};
  function mock(name,value){
    previous[name]=global[name];global[name]=value;
  }
  t.after(()=>{run.abort();Object.assign(global,previous);});
  const win=new EventTarget();
  mock('window',win);
  mock('document',Object.assign(new EventTarget(),{createElement:name=>name==='iframe'?frame:new Element()}));
  mock('MutationObserver',class{
    constructor(update){this.update=update;}
    observe(node,{attributeFilter}){
      this.node=node;
      node.notify=key=>{if(attributeFilter.includes(key))this.update([{attributeName:key,target:node}]);};
    }
    disconnect(){this.node.notify=()=>{};}
  });
  let tick,enabled=false;
  mock('requestAnimationFrame',fn=>{tick=fn;return 1;});
  mock('cancelAnimationFrame',()=>{tick=null;});
  frame.contentWindow={postMessage:data=>messages.push(data)};
  const sound={getEnabled:()=>enabled,setEnabled:value=>{enabled=value;}};
  const host={surface:modal,sound,createBackdrop,
    selectFighter:id=>changes.push(['select',id]),
    equip:(id,value)=>changes.push(['equip',id,value]),
    drawSortie:(id,time)=>{draws.push([id,time]);return '出舱';}
  };
  start({host,level:{direct,fighter:'missile',loadout},signal:run.signal,finish:result=>{results.push(result);run.abort();}});
  const surface=modal.children[0],overlay=surface.querySelector('.wing-launch');
  const url=new URL(frame.src);
  const send=(origin=url.origin)=>win.dispatchEvent(Object.assign(new Event('message'),{
    data:{type:'lake:game-sound',enabled:true},source:frame.contentWindow,origin
  }));
  function ready(){
    const canvases=['game','preview3d','thumb3d'].map(id=>({
      id,getContext:type=>type==='webgl2' && ({
        getExtension:name=>name==='WEBGL_lose_context' && ({loseContext:()=>contexts.push(id)})
      })
    }));
    frame.contentDocument={
      defaultView:new EventTarget(),documentElement:new Element(),getElementById:get,
      querySelectorAll:selector=>canvases.filter(({id})=>selector.includes(id)),
      querySelector:selector=>{
        if(selector==='#app.hangar-mode')return get('app').classList.contains('hangar-mode')?get('app'):null;
        const key=selector.match(/^#(.*):not\(\.hidden\)$/)?.[1];
        return key && !get(key).classList.contains('hidden')?get(key):null;
      }
    };
    if(reduced)frame.contentDocument.documentElement.classList.add('reduced-motion');
    get('preview3d').dataset={plane:url.searchParams.get('stationPlane'),loadout:'{"engine":"cruise"}'};
    for(const id of ['launch','again','quit','toHangar'])get(id).onclick=()=>actions.push(id);
    get('again').textContent='再次出击';
    frame.dispatchEvent(new Event('load'));
    assert.equal(frame.inert,true);
    get('modelLoader').classList.add('done');
    get('modelLoader').notify('class');
  }
  return {modal,run,frame,surface,overlay,url,ready,get,send,sound,assistants,
    results,messages,draws,changes,actions,contexts,get tick(){return tick;}};
}

test('a failed cabinet load returns to the deck and ignores stale callbacks',t=>{
  const {frame,url,results}=setup(t);
  assert.ok(url.pathname.endsWith('/orbital-lift/thunder-wing/index.html'));
  assert.equal(url.searchParams.get('playloopSound'),'0');
  assert.equal(url.searchParams.get('stationPlane'),'missile');
  assert.equal(url.searchParams.has('direct'),false);
  frame.dispatchEvent(new Event('load')); // no cabinet document
  assert.ok(frame.removed);
  assert.deepEqual(results,[{status:'error'}]);
  frame.dispatchEvent(new Event('error'));
  assert.equal(results.length,1);
});

test('Escape during loading cancels the pending direct launch',t=>{
  const {modal,frame,results,send,sound}=setup(t,{direct:true});
  assert.equal(modal.dispatchEvent(new Event('cancel',{cancelable:true})),false);
  frame.dispatchEvent(new Event('load'));send();
  assert.ok(frame.removed);
  assert.equal(sound.getEnabled(),false);
  assert.deepEqual(results,[{status:'exit'}]);
});

test('direct boarding passes unsaved equipment and releases the orbit on cancellation',t=>{
  const loadout={main:'rapid',engine:'afterburner',armor:'light',missile:'swarm'};
  let disposed=0;
  const {frame,run}=setup(t,{direct:true,loadout,createBackdrop:()=>({dispose(){disposed++;}})});
  assert.deepEqual(frame.stationSortie.loadout,loadout);
  frame.stationSortie.createBackdrop();
  run.abort();
  assert.equal(disposed,1);
  assert.equal(frame.stationSortie,undefined);
});

test('Escape leaves combat and co-op controls alone and closes refit information before returning',t=>{
  const {frame,ready,get,results}=setup(t);
  ready();
  const win=frame.contentDocument.defaultView;
  const escape=()=>win.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{code:'Escape'}));
  assert.equal(escape(),true);
  get('app').classList.add('hangar-mode');
  assert.equal(escape(),true);
  get('coopLobby').classList.add('hidden');
  assert.equal(escape(),false);
  assert.ok(get('infoModal').classList.contains('hidden'));
  assert.deepEqual(results,[]);
  assert.equal(escape(),false);
  assert.deepEqual(results,[{status:'exit'}]);
});

test('direct boarding waits for the shared deck shot, skips once and releases only the combat canvas',t=>{
  const game=setup(t,{direct:true});
  const {frame,url,ready,get,surface,actions,changes,draws,contexts,overlay}=game;
  assert.equal(url.searchParams.get('direct'),'1');
  ready();
  assert.equal(frame.inert,true);
  assert.equal(get('app').inert,true);
  assert.equal(surface.querySelector('.wing-loading').hidden,true);
  assert.deepEqual(changes.at(-1),['equip','missile',{engine:'cruise'}]);
  game.tick(0);
  assert.deepEqual(draws,[['missile',0]]);
  const stale=game.tick;
  get('launch').click(); // duplicate invocation while the cutscene owns input
  assert.deepEqual(actions,[]);
  const skip=overlay.querySelector('button');
  skip.click();skip.click();stale(15000);
  assert.equal(overlay.hidden,true);
  assert.equal(frame.inert,false);
  assert.equal(get('app').inert,false);
  assert.deepEqual(actions,['launch']);
  get('quit').click();
  assert.deepEqual(contexts,['game']);
  assert.ok(surface.removed);
  assert.deepEqual(game.results,[{status:'exit'}]);
});

test('refitting preserves aircraft and loadout, pauses under the assistant and hands off to combat once',t=>{
  const game=setup(t);
  const {frame,ready,get,surface,actions,changes,draws}=game;
  ready();
  assert.equal(frame.inert,false);
  assert.equal(game.tick,undefined);
  const preview=get('preview3d');
  preview.dataset.plane='laser';preview.notify('data-plane');
  assert.ok(changes.some(([key,id])=>key==='select' && id==='laser'));
  preview.dataset.loadout='{"engine":"afterburner"}';preview.notify('data-loadout');
  assert.deepEqual(changes.at(-1),['equip','laser',{engine:'afterburner'}]);
  get('launch').click();
  game.tick(0);
  surface.inert=true;game.tick(20000);
  assert.deepEqual(draws,[['laser',0]]);
  surface.inert=false;
  for(let i=1;i<launchSec*10;i++)game.tick(20000+i*100);
  assert.deepEqual(actions,[]);
  game.tick(20000+launchSec*1000+50);
  assert.deepEqual(draws.at(-1),['laser',launchSec]);
  assert.deepEqual(actions,['launch']);
  assert.equal(game.tick,null);
  get('again').textContent='返回联机大厅';
  for(const key of ['again','quit','toHangar'])get(key).click();
  assert.deepEqual(actions,['launch','again','quit','toHangar']);
  assert.deepEqual(game.results,[]);
  get('again').textContent='再次出击';
  get('again').click();
  const stale=game.tick;
  game.run.abort();stale(40000);
  const previous=changes.length;
  preview.notify('data-loadout');
  assert.equal(changes.length,previous);
  assert.equal(game.tick,null);
  assert.equal(actions.length,4);
  assert.ok(frame.removed);
  assert.deepEqual(game.contexts,['game','preview3d','thumb3d']);
});

test('reduced motion holds one view and enters combat promptly',t=>{
  const game=setup(t,{direct:true,reduced:true});
  game.ready();
  for(let t=0;t<=1000 && game.tick;t+=100)game.tick(t);
  assert.deepEqual(game.actions,['launch']);
  assert.ok(game.draws.length>0);
  assert.equal(new Set(game.draws.map(([,time])=>time)).size,1);
});

test('game sound synchronizes, victory survives a retry and return is consumed once',async t=>{
  const {frame,results,ready,get,messages,send,sound,assistants}=setup(t);
  ready();
  await new Promise(setImmediate);
  assert.equal(assistants.length,1);
  assert.equal(assistants[0].game.exitLabel,'返回战机库');
  assert.deepEqual(messages,[{type:'lake:sound',enabled:false}]);
  send('https://other.invalid');
  assert.equal(sound.getEnabled(),false);
  send();
  assert.equal(sound.getEnabled(),true);
  const result=get('resultModal');
  get('resultEyebrow').textContent='MISSION COMPLETE';
  get('resultScore').textContent='1,730';
  result.notify('class');
  assert.match(result.querySelector('.result-score-caption').textContent,/已靠港/);
  get('resultEyebrow').textContent='MISSION FAILED';
  result.notify('class');
  assistants[0].onExit();get('back').onclick();
  assert.equal(assistants.length,0);
  assert.ok(frame.removed);
  assert.deepEqual(results,[{status:'completed',score:1730}]);
});
