const test=require("node:test");
const assert=require("node:assert/strict");

test("fixed flight replays the same camera and train time for all four rounds",async()=>{
  const {createFlightBenchmark,flightTestDurationSeconds}=await import("../assets/render-benchmark.js");
  const size=[2025,940],tier={reflection:.5,foliage:270,shadow:2048};
  const run=createFlightBenchmark({mapPoint:p=>p,trainPoint:offset=>({offset}),size,tier,timeSeconds:45,far:200});
  const sampled=[];
  for(let i=0;i<4;i++){
    const start=i*10000,warmup=run.step(start);
    assert.equal(warmup.index,i);
    assert.equal(warmup.changed,true);
    assert.equal(warmup.measuring,false);
    assert.equal(warmup.observer,undefined);
    const mid=run.step(start+6000);
    assert.equal(mid.measuring,true);
    sampled.push(mid.args);
  }
  assert.equal(run.step(1000*flightTestDurationSeconds),null);
  assert.equal(run.step(1000*flightTestDurationSeconds+16),null);
  assert.equal(run.results.length,4);
  for(const args of sampled){
    assert.deepEqual(args.slice(0,6),sampled[0].slice(0,6));
    assert.equal(args[0].far,200);
    assert.deepEqual(args[6].tier,tier);
    assert.deepEqual(args[6].originalSize,size);
  }
  assert.deepEqual(sampled.map(args=>args[6].size),[size,[1418,658],size,size]);
  assert.deepEqual(sampled.map(args=>args[6].lakeReflection),[true,true,false,true]);
});

test("fixed flight reports measured frame intervals with the matching callback and probe data",async()=>{
  const {createFlightBenchmark}=await import("../assets/render-benchmark.js");
  const run=createFlightBenchmark({mapPoint:p=>p,trainPoint:offset=>({offset}),size:[1200,560],tier:{reflection:.5},timeSeconds:0});
  run.step(100);
  const {observer}=run.step(2100);
  observer.frame({start:2101,cpu:4,submit:3,mirror:true});
  observer.frame({start:2141,cpu:6,submit:5,mirror:false});
  observer.frame({start:2161,cpu:15,submit:9,mirror:true});
  observer.passes([{draws:40,triangles:10000},{draws:50,triangles:10001}]);
  observer.gpu(.03);
  observer.gpu(null);
  observer.completion({lowerMs:12,observedMs:20});
  observer.completion(null);
  run.step(10100);
  assert.deepEqual(run.results[0],{
    name:"原始高画质",size:[1200,560],count:2,mean:30,p95:40,callbackMs:5,submitMs:4,
    draws:90,triangles:20001,mirrorFrames:1,gpuMs:.03,gpuCompletion:{lowerMs:12,observedMs:20},completionCount:1
  });
});
