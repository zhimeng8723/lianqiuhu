const test=require("node:test");
const assert=require("node:assert/strict");

test("pass range includes unsampled frames and paused time is excluded",async t=>{
  const {createProfiler}=await import("../assets/render-debug.js");
  const element=()=>({children:[],append(...items){this.children.push(...items);},remove(){}});
  const doc={body:element(),head:element(),createElement:element,getElementById:()=>null};
  t.after(()=>delete globalThis.document);
  globalThis.document=doc;
  let clock=0;
  t.mock.method(performance,"now",()=>clock);
  const profiler=createProfiler("WebGL 2",{width:1280,height:720},{level:"low"},null);
  const [summary,body]=doc.body.children[0].children;
  function render(now,passes){
    clock=now;
    profiler.beginFrame(now);profiler.beginRender();
    for(const name of passes){profiler.beginPass(name);profiler.sample?.endPass();}
    profiler.endRender();profiler.endFrame();
  }
  render(0,["Forward","fastAA"]);render(16,["Mirror","Forward","fastAA"]);render(500,["Forward","fastAA"]);
  assert.match(summary.textContent,/2 pass/);
  assert.match(body.textContent,/窗口 pass 范围 2–3/);
  assert.match(body.textContent,/峰值 484.00 ms/);
  profiler.beginFrame(600);profiler.endFrame();
  assert.match(summary.textContent,/已暂停/);
  render(10000,["Forward","fastAA"]);render(10500,["Forward","fastAA"]);
  assert.match(body.textContent,/窗口 pass 范围 2–2/);
  assert.match(body.textContent,/峰值 500.00 ms/);
  profiler.dispose();
});

test("the CPU window includes unsampled callbacks and reports work for the sampled pass",async t=>{
  const {createProfiler}=await import("../assets/render-debug.js");
  const element=()=>({children:[],append(...items){this.children.push(...items);},remove(){}});
  globalThis.document={body:element(),head:element(),createElement:element,getElementById:()=>null};
  t.after(()=>delete globalThis.document);
  let clock=0;
  t.mock.method(performance,"now",()=>clock);
  const profiler=createProfiler("WebGL 2",{width:1280,height:720},{level:"high"},null);
  const [summary,body]=document.body.children[0].children;
  function render(now,roam,submit,ui){
    clock=now;profiler.beginFrame(now);
    clock+=roam;profiler.beginRender();profiler.beginPass("Mirror",640,360);
    profiler.sample?.draw(600,2);profiler.sample?.draw(300);
    clock+=submit;profiler.sample?.endPass();profiler.endRender();
    clock+=ui;profiler.endFrame();
  }
  render(0,1,2,1);render(16,1,2,1);render(32,3,9,2);render(500,1,20,1);
  assert.match(body.textContent,/回调内 均值 7\.33 · P95 14\.00 · 峰值 14\.00 ms/);
  assert.match(body.textContent,/漫游 1\.67 · 渲染提交 4\.33 · 界面 1\.33 ms/);
  assert.match(body.textContent,/回调外空档均值 159\.33 ms/);
  assert.match(body.textContent,/窗口 pass 范围 1–1 · 3 帧/);
  assert.match(body.textContent,/采样 CPU 22\.00 · GPU 查询 — · pass 外 0\.00 ms/);
  assert.match(body.textContent,/\s2\s+500\s+湖面倒影 640×360/);
  clock=600;profiler.beginFrame(clock);profiler.endFrame();
  assert.match(summary.textContent,/已暂停/);
  render(616,1,2,1);
  assert.match(body.textContent,/回调外空档均值 — ms/);
  assert.match(body.textContent,/回调内 均值 4\.00/);
  profiler.dispose();
});

test("WebGL GPU timings wait for availability and discard disjoint samples",async()=>{
  const {webglTimer}=await import("../assets/render-debug.js");
  const ext={TIME_ELAPSED_EXT:1,QUERY_COUNTER_BITS_EXT:2,GPU_DISJOINT_EXT:3};
  let available=false,disjoint=false,reads=0,deletes=0,completed=0,queryActive=false;
  const gl={
    QUERY_RESULT_AVAILABLE:4,QUERY_RESULT:5,getExtension:()=>ext,getQuery:()=>32,
    getParameter:()=>disjoint,createQuery:()=>({}),
    beginQuery(){assert.equal(queryActive,false);queryActive=true;},
    endQuery(){assert.equal(queryActive,true);queryActive=false;},
    getQueryParameter(query,field){
      if(field===this.QUERY_RESULT_AVAILABLE)return available;
      reads++;return 2500000;
    },
    deleteQuery(){deletes++;}
  };
  const timer=webglTimer(gl);
  function record(){
    const sample=timer.start(),rows=[{},{}];
    for(let i=0;i<rows.length;i++){sample.beginPass();sample.endPass();}
    sample.collect(rows,()=>completed++);
    return rows;
  }
  const first=record();
  timer.poll();
  assert.equal(timer.start(),null);
  assert.equal(reads,0);
  disjoint=true;timer.poll();
  assert.deepEqual(first,[{},{}]);
  assert.equal(reads,0);
  disjoint=false;available=true;
  const second=record();timer.poll();
  assert.deepEqual(second,[{gpu:2.5},{gpu:2.5}]);
  assert.equal(completed,2);
  const interrupted=timer.start();
  interrupted.beginPass();interrupted.cancel();
  assert.equal(queryActive,false);
  record();timer.dispose();
  assert.equal(deletes,7);
});

test("WebGL completion polls at zero timeout and reports the observed bounds",async t=>{
  const {webglCompletion}=await import("../assets/render-debug.js");
  t.mock.timers.enable({apis:["setTimeout"]});
  let clock=0;
  t.mock.method(performance,"now",()=>clock);
  const outcomes=[],polls=[];
  let deleted=0,flushed=0;
  const gl={
    SYNC_GPU_COMMANDS_COMPLETE:1,TIMEOUT_EXPIRED:2,ALREADY_SIGNALED:3,CONDITION_SATISFIED:4,WAIT_FAILED:5,
    fenceSync:(condition,flags)=>({condition,flags}),flush(){flushed++;},deleteSync(){deleted++;},
    clientWaitSync(sync,flags,timeout){
      assert.deepEqual(sync,{condition:this.SYNC_GPU_COMMANDS_COMPLETE,flags:0});
      polls.push([flags,timeout]);return outcomes.shift();
    }
  };
  const completion=webglCompletion(gl),reports=[];
  const sample=()=>completion.start(result=>reports.push(result));
  assert.equal(sample(),true);
  assert.equal(sample(),false);
  assert.equal(flushed,1);
  assert.deepEqual(polls,[]);
  outcomes.push(gl.TIMEOUT_EXPIRED,gl.ALREADY_SIGNALED);
  clock=8;t.mock.timers.tick(8);
  assert.deepEqual(reports,[]);
  clock=24;t.mock.timers.tick(8);
  assert.deepEqual(polls,[[0,0],[0,0]]);
  assert.deepEqual(reports,[{lowerMs:8,observedMs:24}]);
  assert.equal(deleted,1);

  assert.equal(sample(),true);
  completion.reset();
  clock=40;t.mock.timers.tick(16);
  assert.equal(polls.length,2);
  assert.equal(deleted,2);
  assert.equal(sample(),true);
  outcomes.push(gl.TIMEOUT_EXPIRED);
  clock=290;t.mock.timers.tick(8);
  assert.deepEqual(reports[1],{lowerMs:250});
  assert.equal(deleted,3);
});

test("WebGPU completion keeps one outstanding report and discards it on reset",async t=>{
  const {webgpuCompletion}=await import("../assets/render-debug.js");
  const reports=[],waiters=[];
  let clock=0;
  t.mock.method(performance,"now",()=>clock);
  const queue={onSubmittedWorkDone:()=>new Promise((resolve,reject)=>waiters.push({resolve,reject}))};
  const completion=webgpuCompletion(queue),sample=()=>completion.start(result=>reports.push(result));
  assert.equal(sample(),true);
  completion.reset();
  assert.equal(sample(),false);
  clock=8;waiters[0].resolve();await Promise.resolve();
  assert.deepEqual(reports,[]);
  assert.equal(sample(),true);
  clock=15;waiters[1].resolve();await Promise.resolve();
  assert.deepEqual(reports,[{callbackMs:7}]);
  assert.equal(sample(),true);
  waiters[2].reject(new Error("device lost"));await Promise.resolve();
  assert.deepEqual(reports,[{callbackMs:7},null]);
});
