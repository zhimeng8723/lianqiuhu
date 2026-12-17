const assert=require("node:assert/strict");
const fs=require("node:fs");
const test=require("node:test");
const vm=require("node:vm");

function setup(globals={}){
  const context=vm.createContext(globals);
  for(const name of ["renderer","spatial-lod","render-settings"]){
    vm.runInContext(fs.readFileSync(require.resolve("../assets/"+name+".js"),"utf8"),context);
  }
  return vm.runInContext("({spatial:LakeSpatial,render:LakeRender})",context);
}

test("clipped quads and triangles share scratch space without sharing edges or depths",()=>{
  const {spatial}=setup();
  const view={eye:[0,0,0],forward:[0,0,-1],right:[1,0,0],up:[0,1,0],near:1,fx:1,fy:1};
  const quad={points:[[-14,-6,-26],[-2,-6,-14],[-2,8,0],[-14,8,-12]]};
  const triangle={points:[[1,-8,-10],[9,-8,-10],[5,8,-10]]};
  const clippedOut={points:[[-15,-12,-4],[15,-12,-4],[0,14,-92]]};
  const a=spatial.occlusion([quad],view),b=spatial.occlusion([triangle],view);
  assert.ok(a && b);
  assert.equal(spatial.occlusion([clippedOut],view),null);
  const combined=spatial.occlusion([quad,clippedOut,triangle],view);
  // Sample tile centres, so each point consults exactly one depth value.
  for(const d of [5,15,35])for(let y=0;y<27;y++)for(let x=0;x<48;x++){
    const p=[((x+.5)/24-1)*d,((y+.5)/13.5-1)*d,-d],box={min:p,max:p};
    const behind=a(box)||b(box),clear=a.clear(box)&&b.clear(box);
    assert.equal(combined.uncached(box),behind);
    assert.equal(combined(box),behind);
    assert.equal(combined.uncached.clear(box),clear);
    assert.equal(combined.clear(box),clear);
  }
});

test("moving views skip cache writes and reused views keep geometry and label masks in sync",()=>{
  let writes=0;
  class CountingCache extends WeakMap {
    set(key,value){writes++;return super.set(key,value);}
  }
  const {render,spatial}=setup({WeakMap:CountingCache});
  const min=[-1,-1,-24],max=[1,1,-22],box={min,max};
  const face={min:[-8,-8,-10],max:[8,8,-10],area:256,points:[[-8,-8,-10],[8,-8,-10],[8,8,-10],[-8,8,-10]]};
  const wall={min:face.min,max:face.max,faces:[face]};
  const scene={solid:[{key:"0,-1",min,max,data:new Float32Array(30),baseCount:3}],
    occluders:[wall],canopy:[],distantCanopy:[],plants:spatial.plants([]),water:{data:[]},train:{data:[]}};
  const geometry=render.upload(scene,data=>({count:data.length/10}));
  function frame(x,yaw=0){
    const view=render.view({eye:[x,0,0],yaw,pitch:0},1280,720);
    let count=0;
    writes=0;
    geometry.campus([],view.eye,100,()=>count++,null,{view});
    const geometryWrites=writes;
    return [count,geometry.labelOccluded(box),geometryWrites];
  }
  assert.deepEqual(frame(0),[0,true,0]);
  assert.deepEqual(frame(0),[0,true,1],"only a reused mask needs to cache the hidden group");
  assert.deepEqual(frame(0,.01),[0,true,0],"a small turn can use the cached answer");
  assert.deepEqual(frame(1),[0,true,0]);
  assert.deepEqual(frame(20),[1,false,0]);
  assert.deepEqual(frame(0),[0,true,0]);
});
