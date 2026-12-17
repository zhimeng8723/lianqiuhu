const assert=require("node:assert/strict");
const fs=require("node:fs");
const test=require("node:test");

const spatial=new Function(fs.readFileSync(require.resolve("../assets/spatial-lod.js"),"utf8")+"\nreturn LakeSpatial;")();

function tile(x,z,material=1){
  const points=[[x,z],[x,z+1],[x+1,z+1],[x+1,z]];
  return [0,1,2,0,2,3].flatMap(i=>[points[i][0],1.5,points[i][1],0,1,0,.3,.5,.6,material]);
}
function cell(tiles){
  return {data:new Float32Array(tiles.flat()),baseCount:tiles.length*6};
}

test("ground compaction joins only contiguous, exactly coplanar lawn and paving",()=>{
  const lawn=cell([tile(0,0),tile(1,0),tile(2,0),tile(4,0),tile(5,0,6)]);
  const path=cell([tile(0,0,6),tile(0,1,6),tile(0,2,6)]);
  spatial.compactGround([lawn,path]);
  assert.equal(lawn.baseCount,18);
  assert.equal(path.baseCount,6);
  assert.deepEqual(lawn.data,new Float32Array([...tile(0,0).map((v,i)=>i%10===0?v*3:v),...tile(4,0),...tile(5,0,6)]));
  assert.deepEqual(path.data,new Float32Array(tile(0,0,6).map((v,i)=>i%10===2?v*3:v)));
});

test("visible ground retains individual tints, normals, creases and folded quads",()=>{
  for(const [name,change] of [
    ["interpolated colour",d=>d[56]=.8],
    ["different normal",d=>d[53]=.01],
    ["changed height",d=>d[51]+=1e-6],
    ["sub-millimetre turn",d=>d[52]+=1e-7],
    ["folded across the diagonal",d=>d[50]=.5],
    ["collapsed edge",d=>d[50]=1],
    ["different pigment",d=>{for(let i=6;i<60;i+=10)d[i]=.8;}]
  ]){
    const right=tile(1,0);
    change(right);
    const c=cell([tile(0,0),right]),before=c.data.slice();
    spatial.compactGround([c]);
    assert.deepEqual(c.data,before,name);
  }
});

test("the original dense run boundaries and detail tail survive compaction",()=>{
  const c=cell(Array.from({length:1200},(_,i)=>tile(i,0)));
  const tail=new Float32Array([...tile(1200,0),...tile(1201,0)]);
  c.data=new Float32Array([...c.data,...tail]);
  const distant=c.distant=c.data.slice(0,60);
  spatial.compactGround([c]);
  assert.equal(c.baseCount,9*6);
  assert.equal(c.runs.length,10);
  for(const [i,run] of c.runs.slice(0,-1).entries()){
    assert.equal(run.first,6*i);
    assert.equal(run.count,6);
    assert.equal(run.detail,false);
    assert.equal(run.min[0],i*144);
    assert.equal(run.max[0],Math.min(1200,(i+1)*144));
    assert.equal(c.data[run.first*10],run.min[0]);
    assert.equal(c.data[run.first*10+50],run.max[0]);
  }
  assert.equal(c.runs.at(-1).first,c.baseCount);
  assert.equal(c.runs.at(-1).detail,true);
  assert.deepEqual(c.data.subarray(c.baseCount*10),tail);
  assert.equal(c.distant,distant);
  const once=c.data.slice();
  spatial.compactGround([c]);
  assert.deepEqual(c.data,once);
});

test("a compact base replaces a more expensive snapped LOD without losing the detail cutoff",()=>{
  const c=cell([tile(0,0),tile(1,0),tile(2,0)]);
  const detail=tile(10,0,6);
  Object.assign(c,{key:"0,0",min:[0,0,0],max:[11,2,1],detailBounds:{min:[10,1,0],max:[11,2,1]},
    distant:c.data.slice(0,120),data:new Float32Array([...c.data,...detail])});
  spatial.compactGround([c]);
  const [region]=spatial.uploadSolids([c],data=>({count:data.length/10}),true);
  assert.equal(c.distant.buffer,c.data.buffer);
  assert.deepEqual(c.distant,c.data.subarray(0,60));
  assert.equal(region.far.count,6);
  assert.equal(region.cells[0].mesh.count,12);
  assert.deepEqual(c.data.subarray(c.baseCount*10),new Float32Array(detail));
});

test("collapsed shore rows drop empty water triangles and retain narrow ones with their depths",()=>{
  const left=tile(0,0).slice(0,30),right=tile(1,0).slice(0,30);
  const empty=left.slice();
  empty[22]=empty[2];empty[20]=empty[0];empty[29]=14;
  right[20]=1.000001;
  const data=new Float32Array([...empty,...left,...empty,...right,...empty]);
  assert.deepEqual(spatial.compactWater(data),new Float32Array([...left,...right]));
});
