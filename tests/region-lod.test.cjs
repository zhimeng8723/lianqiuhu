const assert=require("node:assert/strict");
const fs=require("node:fs");
const test=require("node:test");
const vm=require("node:vm");

function setup(){
  const context=vm.createContext({});
  for(const file of ["renderer","spatial-lod","hill-garden","render-settings"]){
    vm.runInContext(fs.readFileSync(require.resolve("../assets/"+file+".js"),"utf8"),context);
  }
  const {LakeRender:render,LakeSpatial:spatial,HillGarden}=vm.runInContext("({LakeRender,LakeSpatial,HillGarden})",context);
  const scene={solid:[],occluders:[],canopy:[],distantCanopy:[],plants:spatial.plants([]),
    water:{data:[]},train:{data:[]}};
  const upload=()=>render.upload(scene,data=>({count:data.length/10,dispose(){}}));
  return {scene,spatial,render,HillGarden,upload,tier:render.controller("WebGL 2","high",false).tier};
}

const eye=[0,1,0],farPlane=[0,0,1,50];
const cell=(x,z,part)=>({part,key:Math.floor(x/48)+","+Math.floor(z/48),min:[x,0,z],max:[x+1,3,z+1],
  baseCount:6,data:new Float32Array(60),distant:new Float32Array(30)});

test("distant building batches skip children only when fully contained and intact",()=>{
  const {scene,spatial,upload,tier}=setup();
  scene.solid=[cell(0,-100,"b1"),cell(52,-100,"b2"),cell(100,-100,"b3")];
  const pack=spatial.uploadSolids;
  let group,visits=0;
  spatial.uploadSolids=(...args)=>{
    const groups=pack(...args);
    [group]=groups;
    return groups;
  };
  const geo=upload(),children=group.cells;
  Object.defineProperty(group,"cells",{get(){visits++;return children;}});
  function draw(planes=[],radius=500){
    const calls=[];
    geo.campus(planes,eye,100,m=>calls.push([m.first??0,m.count]),null,
      {farPlane,sight:{eye,radiusSquared:radius**2}});
    return calls;
  }
  assert.deepEqual(draw(),[[0,9]]);
  assert.equal(visits,0,"the packed far buffer was submitted without opening the region");
  assert.deepEqual(draw([[-1,0,0,55]]),[[0,6]]);
  assert.deepEqual(draw([],110),[[0,3]]);
  assert.deepEqual(draw([],80),[]);
  geo.updateRegions({eye,removedParts:new Set(["b2"])},tier,false);
  assert.deepEqual(draw(),[[0,3],[6,3]]);
  geo.updateRegions({eye,removedParts:new Set(["unrelated"])},tier,false);
  visits=0;
  assert.deepEqual(draw(),[[0,9]]);
  assert.equal(visits,0);
});

test("the closest extent keeps a mixed region sharp and a detail-only far buffer can be empty",()=>{
  const {scene,upload}=setup();
  scene.solid=[cell(0,-100),cell(50,-35),{...cell(230,-110),baseCount:0,distant:undefined,
    detailBounds:{min:[230,0,-110],max:[231,3,-109]}}];
  const geo=upload(),counts=[];
  geo.campus([],eye,100,m=>counts.push(m.count),null,{farPlane});
  assert.deepEqual(counts,[3,6]);
});

test("real and virtual facades group base faces without reviving removed or detail-only parts",()=>{
  const {scene,render,upload,tier}=setup();
  function facade(x,z,part,baseCount){
    const {min,max,data}=cell(x,z);
    return {min,max,part,data,baseCount,detailBounds:{min,max}};
  }
  const cells=[facade(2,-30,"door",3),facade(15,-75,"sign",0),facade(20,-80,"wall",3)];
  scene.town={real:cells,virtual:cells};
  const geo=upload(),cam={eye,yaw:0,pitch:0,far:500},view=render.view(cam,1280,720);
  for(const glasses of [false,true]){
    function draw(depth,removedParts){
      geo.updateRegions({...cam,glasses,removedParts},tier,false);
      const counts=[];
      geo.campus([],eye,tier.foliage,m=>counts.push(m.count),[0,0,1,depth],{view,glasses});
      return counts;
    }
    assert.deepEqual(draw(10),[6],"only the grouped silhouette survives at a distance");
    assert.deepEqual(draw(50),[3,6],"a mixed region keeps the door details");
    assert.deepEqual(draw(100),[3,6,3,6],"a nearby sign has no base faces");
    assert.deepEqual(draw(100,new Set(["door","sign"])),[3,3]);
    assert.deepEqual(draw(10,new Set(["wall"])),[3]);
    assert.deepEqual(draw(10),[6]);
  }
});

test("one plant level per far region, with clipping, removal and mixed levels at the edges",()=>{
  const {scene,spatial,render,upload,tier}=setup();
  const trees=z=>[10,48,94].map(x=>({kind:"broad",pose:[x,0,z,0,1,1,1,0x84925f]}));
  scene.plants=spatial.plants([...trees(-210),...trees(-8)]);
  const [group]=scene.plants.groups;
  const levelAt=group.levelAt;
  let checks=0;
  group.levelAt=(...args)=>{checks++;return levelAt(...args);};
  const geo=upload(),cam={eye,pitch:0,yaw:0,far:500},view=render.view(cam,1280,720);
  const draw=(radius=500,planes=[])=>{
    const calls=[];
    checks=0;
    geo.campus(planes,eye,100,()=>{},null,{view,sight:{eye,radiusSquared:radius**2},
      drawPlants:(m,first,count)=>calls.push([m.count,first,count])});
    return calls;
  };
  const far=group.far.length/10,onlyFar=[[0,0,-1,-100]];
  assert.deepEqual(draw(500,onlyFar),[[far,0,3]]);
  assert.equal(checks,1);
  assert.deepEqual(draw(220,onlyFar),[[far,0,2]]);
  assert.equal(checks,1,"the clipped children still inherit the far level");
  assert.deepEqual(draw(120),[[group.near.length/10,3,1],[group.mid.length/10,4,1],[far,5,1]]);
  geo.updateRegions({...cam,removedParts:new Set([group.cells[1].parts[0]])},tier,false);
  assert.deepEqual(draw(500,onlyFar),[[far,0,1],[far,2,1]]);
  geo.updateRegions(cam,tier,false);
  assert.deepEqual(draw(500,onlyFar),[[far,0,3]]);
});

test("a flower region spanning the cutoff retains only the closer colour band",()=>{
  const {scene,spatial,render,upload,HillGarden,tier}=setup();
  scene.garden=spatial.plants([-86,-55].map(z=>({kind:"poppy",pose:[10,0,z,0,1,1,1,0]})),HillGarden.model);
  const geo=upload(),cam={eye,pitch:0,yaw:0,far:200};
  geo.updateRegions({...cam,glasses:true},tier,false);
  const calls=[];
  geo.campus([],eye,tier.foliage,()=>{},null,{glasses:true,view:render.view(cam,960,540),
    drawPlants:(m,first,count)=>calls.push([m.count,first,count])});
  assert.deepEqual(calls,[[scene.garden.groups[0].far.length/10,1,1]]);
});

test("tree budgets cap detail and split far batches at each tier's visibility limit",()=>{
  const {scene,spatial,render,upload}=setup();
  // The last three cells share one block, with the closest already at far LOD.
  scene.plants=spatial.plants([5,33,75,135,182].map(x=>({kind:"city",pose:[x,0,x<75?-1:1,0,1,1,1,0]})));
  const [trees]=scene.plants.groups,geo=upload(),data=geo.instanceData;
  const [near,mid,far]=[trees.near,trees.mid,trees.far].map(mesh=>mesh.length/10);
  const camera={eye,pitch:0,yaw:0},view=render.view(camera,844,390);
  const settings=render.controller("WebGL 2","low",true);
  function draw(level,{shadow=false,mirror=false,focusDistance,removedParts}={}){
    settings.select(level);
    geo.updateRegions({...camera,focusDistance,removedParts},settings.tier,true);
    const calls=[];
    geo.campus([],eye,settings.tier.foliage*(mirror?.62:1),()=>{},mirror?render.detailPlane(view,200,-1):null,
      {view:shadow||mirror?null:view,drawPlants:(mesh,first,count)=>calls.push([mesh.count,first,count])});
    return calls;
  }
  const low=[[mid,0,1],[far,1,2]],balanced=[[mid,0,2],[far,2,2]];
  assert.deepEqual(draw("low"),low);
  assert.deepEqual(draw("balanced"),balanced);
  assert.deepEqual(draw("balanced",{mirror:true}),balanced);
  assert.deepEqual(draw("low",{shadow:true}),[[far,0,5]]);
  assert.deepEqual(draw("low",{focusDistance:100}),[[mid,0,1],[far,1,4]]);
  assert.deepEqual(draw("low",{removedParts:new Set([trees.cells[1].parts[0]])}),[[mid,0,1],[far,2,1]]);
  assert.deepEqual(draw("high"),[[near,0,2],[mid,2,3]]);
  assert.deepEqual(draw("low"),low);
  assert.equal(geo.instanceData,data);
});

test("a partially occluded parent cannot bypass the children's depth checks",()=>{
  const {spatial,render}=setup();
  const v=render.view({eye,pitch:0,yaw:0},1266,585);
  const wall={points:[[2,-8,-10],[15,-8,-10],[15,8,-10],[2,8,-10]]};
  const hidden=spatial.occlusion([wall],v);
  const parent={min:[-1,0,-40],max:[18,3,-38]};
  assert.equal(hidden(parent),false);
  assert.equal(hidden.clear(parent),false);
  assert.equal(hidden.clear(cell(-5,-40)),true);
  assert.equal(hidden.clear(cell(3,-5)),true);
  assert.equal(hidden(cell(15,-40)),true);
});

test("district bounds reject whole streets but retain a facade spanning the district edge",()=>{
  const {scene,spatial,upload}=setup();
  const facade=(x,end=x+1)=>({min:[x,0,-20],max:[end,4,-18],baseCount:6,data:new Float32Array(60)});
  scene.town={real:[facade(12),facade(116),facade(225,412),facade(480)],virtual:[]};
  let groups;
  const groupTown=spatial.townRegions;
  spatial.townRegions=(...args)=>groups=groupTown(...args);
  const geo=upload();
  assert.equal(groups.length,4);
  let reads=0;
  for(const group of groups.slice(0,2)){
    const min=group.min;
    Object.defineProperty(group,"min",{get(){reads++;return min;}});
  }
  function count(planes,sight){
    let total=0;
    geo.campus(planes,eye,100,m=>total+=m.count,null,{sight});
    return total;
  }
  assert.equal(count([[1,0,0,-400],[-1,0,0,415]]),6);
  assert.equal(count([],{eye:[412,2,-18],radiusSquared:25}),6);
  assert.equal(reads,0,"rejected areas skip their street bounds entirely");
  assert.equal(count([[-1,0,0,125]]),12,"a new pass recomputes the area visibility");
  assert.ok(reads>0);
});

test("packed street clusters clip within cell ranges and preserve moving ornaments",()=>{
  const {scene,render,tier}=setup();
  const step=96*3;
  const tile=(part,count,x)=>{
    const data=new Float32Array(count*10);
    for(let i=0;i<count;i++)data[i*10]=x;
    return {part,data,baseCount:count,min:[0,0,-2],max:[55,2,0]};
  };
  const left=tile("left",3,51),center=tile("center",step*5,1),right=tile("right",6,51);
  // The first and last clusters extend into the two removed cells.
  center.data[0]=51;
  center.data[(step*2-3)*10+9]=30;
  center.data[(center.baseCount-1)*10]=51;
  scene.town={real:[left,center,right],virtual:[]};
  const geo=render.upload(scene,(d,stream,indices)=>({count:indices?.length??d.length/10}),undefined,true);
  geo.updateRegions({eye,removedParts:new Set(["left","right"])},tier,true);
  const calls=[];
  geo.campus([[1,0,0,-50]],eye,100,m=>calls.push([m.first,m.count]),[0,0,1,50],{multiDraw:true});
  assert.deepEqual(calls,[[3,step-3],[2*step,step],[5*step,3]]);
});
