const test=require('node:test');
const assert=require('node:assert/strict');
const {dragPitch,mountMouseLook}=require('./mouse-look.js');

test('ascent and station swipes look up on upward touch and preserve mouse panning',()=>{
  const pitch=.25;
  assert.equal(dragPitch(pitch,-.5,'touch'),.75);
  assert.equal(dragPitch(pitch,.5,'touch'),-.25);
  assert.equal(dragPitch(pitch,0,'touch'),pitch);
  assert.equal(dragPitch(pitch,-.5,'mouse'),-.25);
  assert.equal(dragPitch(pitch,.5,'mouse'),.75);
});

function setup(t,onUnlock){
  const prev={document:global.document,window:global.window};
  const document=new EventTarget(),window=new EventTarget(),modal=new EventTarget();
  Object.assign(global,{document,window});
  const run=new AbortController(),turns=[];
  t.after(()=>{run.abort();Object.assign(global,prev);});
  const change=el=>{
    document.pointerLockElement=el;
    document.dispatchEvent(new Event('pointerlockchange'));
  };
  let resets=0;
  document.exitPointerLock=()=>change(null);
  document.hasFocus=()=>true;
  modal.focus=()=>{};
  modal.classList={remove(){}};
  const view={closest:()=>modal,requestPointerLock:()=>change(view)};
  const mouse=mountMouseLook(view,run.signal,(x,y)=>turns.push([x,y]),()=>resets++,onUnlock);
  const move=()=>document.dispatchEvent(Object.assign(new Event('mousemove'),{movementX:18,movementY:-9}));
  return {mouse,turns,move,view,run,modal,change,resets:()=>resets};
}

test('station handles Escape consumed by the browser, without opening settings on explicit unlock or blur',t=>{
  let opened=0;
  const {mouse,change,run}=setup(t,()=>opened++);
  mouse.request();mouse.release();
  assert.equal(opened,0);
  mouse.request();change(null);
  assert.equal(opened,1);
  mouse.request();document.hasFocus=()=>false;change(null);
  assert.equal(opened,1);
  document.hasFocus=()=>true;
  mouse.request();run.abort();
  assert.equal(opened,1);
});

test('relative motion needs ownership, first Escape releases, subsequent Escape can close the modal',t=>{
  const {mouse,move,turns,resets,modal,run}=setup(t);
  move();mouse.request();move();
  assert.deepEqual(turns,[[18,-9]]);
  assert.ok(mouse.locked());
  const esc=()=>window.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{code:'Escape'}));
  assert.equal(esc(),false);
  assert.equal(resets(),2);
  assert.equal(esc(),true);
  move();assert.equal(turns.length,1);
  mouse.request();
  assert.equal(modal.dispatchEvent(new Event('cancel',{cancelable:true})),false);
  assert.ok(!mouse.locked());
  mouse.request();run.abort();
  assert.ok(!mouse.locked());
  move();assert.equal(turns.length,1);
});

test('handle refused and delayed lock requests, never release the park canvas',async t=>{
  const {mouse,view,run,change}=setup(t);
  view.requestPointerLock=()=>Promise.reject(new Error('denied'));
  mouse.request();
  await Promise.resolve();
  assert.equal(mouse.failed,true);
  view.requestPointerLock=()=>{throw new Error('not allowed');};
  mouse.request();
  assert.ok(mouse.failed);
  const park={};
  change(park);
  mouse.release();
  assert.equal(document.pointerLockElement,park);
  change(null);
  let resolve;
  view.requestPointerLock=()=>new Promise(done=>{resolve=done;});
  mouse.request();
  run.abort();
  change(view);resolve();
  await Promise.resolve();
  assert.equal(document.pointerLockElement,null);
});

test('opening fighter inspection cancels a pending walk lock and allows a new request',t=>{
  const {mouse,view,change,move,turns}=setup(t);
  const request=view.requestPointerLock;
  view.requestPointerLock=()=>{};
  mouse.request();
  mouse.release();
  change(view);
  move();
  assert.equal(mouse.locked(),false);
  assert.deepEqual(turns,[]);
  view.requestPointerLock=request;
  mouse.request();
  move();
  assert.deepEqual(turns,[[18,-9]]);
});
