const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const vm=require('node:vm');

const context=vm.createContext({});
for(const file of ['assets/renderer','activities/sakura-town/runtime/assets/park-art','assets/sakura-district','assets/hill-garden','assets/ink-town','assets/spatial-lod','assets/render-settings']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file+'.js'),'utf8'),context,{filename:file});
}
const {LakeRender:render,LakeSpatial:spatial,SakuraDistrict:sakura}=vm.runInContext('({LakeRender,LakeSpatial,SakuraDistrict})',context);
const highTier=render.controller('WebGL 2','high',true).tier;
const box=z=>({min:[-1,0,z-1],max:[1,3,z+1]});
const camera=(z=0,zoom=1)=>({eye:[0,1,z],far:200,yaw:0,pitch:0,glasses:true,zoom});
function virtualScene(cells=[]){
  return {solid:[],occluders:[],canopy:[],distantCanopy:[],plants:{groups:[],data:new Float32Array(0)},
    town:{real:[],virtual:cells},water:{data:new Float32Array(0)},train:{data:new Float32Array(0)}};
}
function draws(geometry,cam,shadow=false,tier=highTier){
  geometry.updateRegions(cam,tier,true);
  const v=render.view({...cam,glasses:false},2110,975),meshes=[],instances=[];
  geometry.campus(shadow?[]:render.frustum(v),cam.eye,tier.foliage,m=>meshes.push(m),shadow?undefined:render.detailPlane(v,975),
    {view:shadow?undefined:v,glasses:cam.glasses,sight:shadow?null:render.sightSphere(v),orbitalLift:cam.orbitalLift,
      drawPlants:(mesh,first,count)=>instances.push([mesh.count,first,count])});
  return {vertices:meshes.reduce((n,m)=>n+m.count,0),instances};
}

test('touch mesh indexing preserves every vertex word, cell offset and streamed page',()=>{
  const baseCount=300;
  function cell(x){
    const data=new Float32Array((baseCount+3)*10+4).subarray(4);
    for(let i=0;i<baseCount;i++){
      const at=i*10;
      data[at]=x;
      data[at+3]=i%6===0?-0:0;
      data[at+6]=i%6===1?.5:1;
      data[at+9]=i%6===2?7:0;
    }
    data.fill(9,baseCount*10);
    return {...box(-12),baseCount,data,detailBounds:box(-12)};
  }
  const cells=[cell(1),cell(2)],original=cells.map(c=>c.data.slice());
  const events=[];
  const regions=spatial.virtualRegions(cells,(data,streamed,indices)=>{
    if(streamed){
      assert.equal(indices,undefined);
      assert.deepEqual([...data],Array(30).fill(9));
      events.push('upload');
      return {dispose:()=>events.push('dispose')};
    }
    assert.equal(indices.BYTES_PER_ELEMENT,2);
    const restored=new Uint32Array(indices.length*10);
    const words=new Uint32Array(data.buffer,data.byteOffset,data.length);
    indices.forEach((index,i)=>restored.set(words.subarray(index*10,index*10+10),i*10));
    return {restored,count:indices.length};
  },{});
  const [group]=regions.groups;
  assert.equal(group.mesh.count,baseCount*2);
  group.cells.forEach(({first,count},i)=>{
    assert.equal(first,i*baseCount);
    assert.deepEqual(group.mesh.restored.subarray(first*10,(first+count)*10),new Uint32Array(original[i].buffer,0,baseCount*10));
    assert.deepEqual(cells[i].data,original[i]);
  });
  regions.update([0,1,0],52);
  regions.update(null);
  assert.deepEqual(events,['upload','upload','dispose','dispose']);
});

test('touch leaves unique tiles flat and chooses index width by the compact vertex count',()=>{
  const data=new Float32Array(65538*10);
  for(let i=0;i<data.length;i+=10)data[i]=i;
  const source={...box(-12),key:'0,0',data,baseCount:data.length/10};
  const upload=(vertices,streamed,indices)=>({count:indices?.length??vertices.length/10,indices});
  const scratch={};
  assert.equal(spatial.uploadSolids([source],upload,false,scratch)[0].far.indices,undefined);
  data.fill(0);
  const {indices}=spatial.uploadSolids([source],upload,false,scratch)[0].far;
  assert.equal(indices.length,65538);
  assert.equal(indices.BYTES_PER_ELEMENT,2);
  assert.ok(indices.every(i=>i===0));
  assert.equal(spatial.uploadSolids([source],upload)[0].far.indices,undefined);
});

test('both pointer modes trim real-world ranges and leave shadow submissions intact',()=>{
  const scene=virtualScene(),run=288*3;
  const data=new Float32Array(run*10*10);
  for(const visible of [1,3,4,8])for(let i=0;i<run;i++)data[(visible*run+i)*10]=1;
  scene.solid.push({key:'0,0',min:[0,0,0],max:[1,0,0],data,baseCount:run*10});
  const upload=(data,streamed,indices)=>({count:indices?.length??data.length/10});
  const ranges=(touch,multiDraw,shadow=false)=>{
    const geo=render.upload(scene,upload,undefined,touch);
    const calls=[];
    geo.campus([[1,0,0,-.5]],[1,0,0],100,m=>calls.push([m.first??0,m.count]),
      shadow?undefined:[1,0,0,1],{multiDraw});
    return calls;
  };
  for(const touch of [true,false]){
    assert.deepEqual(ranges(touch,true),[[run,run],[3*run,2*run],[8*run,run]]);
    assert.deepEqual(ranges(touch,false),[[run,8*run]]);
    assert.deepEqual(ranges(touch,true,true),[[0,10*run]]);
  }
});

test('detail pages load nearest first, cancel stale work and retire outside the preload band',()=>{
  const uploads=[],released=[];
  const cell=z=>({...box(z),detailBounds:box(z),baseCount:3,data:new Float32Array(30*8001).fill(z)});
  const regions=spatial.virtualRegions([cell(-35),cell(-10),cell(-410)],(data,streamed)=>{
    if(streamed)uploads.push(data[0]);
    return {count:data.length/10,dispose(){released.push(data[0]);}};
  });
  assert.deepEqual(uploads,[]);
  regions.update([0,1,0],52);
  assert.deepEqual(uploads,[-10]);
  regions.update([0,1,-400],52);
  assert.deepEqual(uploads,[-10,-410]);
  assert.deepEqual(released,[-10]);
  regions.update([0,1,-330],52);
  regions.update([0,1,-400],52);
  assert.equal(uploads.length,2,'moving around the load boundary reuses a resident page');
  regions.update(null);regions.update(null);
  assert.deepEqual(released,[-10,-410]);
  regions.update([0,1,0],52);regions.update([0,1,0],52);
  assert.deepEqual(uploads,[-10,-410,-10,-35]);
});

test('virtual park keeps sight and shadow cuts independent of the separate launch district',()=>{
  const cell=(z,terminal)=>({...box(z),terminal,baseCount:3,detailBounds:box(z),data:new Float32Array(60)});
  const scene=virtualScene([cell(-10,'car'),cell(-20,'gantry'),cell(-80),cell(-200),cell(-210)]);
  const geo=render.upload(scene,data=>({count:data.length/10,dispose(){}}));
  assert.equal(draws(geo,camera()).vertices,18);
  assert.equal(draws(geo,camera(),true).vertices,15);
  assert.equal(draws(geo,camera(0,2)).vertices,21,'zoom restores mid-distance detail');
  // The old C1 cell labels must not cut geometry out of the park. S1
  // handles replacement of the moving car in its own draw pass.
  for(const orbitalLift of ['ascent','dock']){
    assert.deepEqual(draws(geo,{...camera(),orbitalLift}),draws(geo,camera()));
  }
  assert.equal(draws(geo,{...camera(),glasses:false}).vertices,0);
  assert.equal(draws(geo,camera()).vertices,18);
});

test('festival templates retain painted surfaces and select three mesh levels at the original instance offset',()=>{
  const scene=virtualScene(),pose=[0,0,-10,.52,1,1,1,0];
  const cherries=['cherry501','cherry502','cherry506','cherry190'];
  const blossom=vm.runInContext('-1-Lake3D.Mesh.springBlossom',context);
  scene.plants.data=new Float32Array(16);
  scene.festival=spatial.plants(cherries.map(kind=>({kind,pose})),sakura.festivalModel,2);
  const {groups}=scene.festival;
  function pigments(mesh){
    const colors=new Set();
    for(let i=0;i<mesh.length;i+=30)if(mesh[i+9]===blossom)colors.add(mesh[i+6]+','+mesh[i+7]+','+mesh[i+8]);
    return colors;
  }
  assert.equal(groups.length,cherries.length);
  for(const {kind,near,mid,far} of groups){
    assert.ok(near.length>mid.length && mid.length>far.length && far.length>0,kind);
    assert.ok(mid.length<=3000*30 && far.length<=900*30,kind+' keeps the blossom clusters within budget');
    const colors=pigments(near);
    assert.equal(colors.size,3,kind);
    assert.deepEqual(pigments(mid),colors,kind);
    assert.deepEqual(pigments(far),colors,kind);
  }
  const geo=render.upload(scene,data=>({count:data.length/10}));
  const instances=level=>Array.from(groups,(group,i)=>[group[level].length/10,2+i,1]);
  assert.equal(geo.instanceData.length,16+8*cherries.length);
  assert.equal(geo.instanceData[18],-10);
  for(const [z,level] of [[0,'near'],[25,'mid'],[100,'far']])assert.deepEqual(draws(geo,camera(z)).instances,instances(level));
  assert.deepEqual(draws(geo,camera(220)).instances,[]);
  assert.deepEqual(draws(geo,{...camera(),glasses:false}).instances,[]);
  assert.deepEqual(draws(geo,camera(),true).instances,instances('far'));
});

test('limited virtual trees stay below full detail even when zoomed, without thinning lanterns or flowers',()=>{
  const scene=virtualScene(),item=kind=>({kind,pose:[0,0,-3,0,1,1,1,0]});
  scene.festival=spatial.plants(['cherry502','silkLantern0'].map(item),sakura.festivalModel);
  scene.garden=spatial.plants(['tree','daisy'].map(item),vm.runInContext('HillGarden.model',context),2);
  scene.virtualTrees=spatial.plants(['pixel','willow'].map(item),undefined,4);
  const groups=[...scene.festival.groups,...scene.garden.groups,...scene.virtualTrees.groups];
  const geo=render.upload(scene,data=>({count:data.length/10}));
  function expected(levels){
    return levels.flatMap((level,i)=>level?[[groups[i][level].length/10,i,1]]:[]);
  }
  for(const level of ['low','balanced']){
    const tier=render.controller('WebGPU',level,true).tier;
    assert.deepEqual(draws(geo,camera(0,2),false,tier).instances,
      expected(['mid','near','mid','near','mid','mid']));
    const far=level==='low'?null:'far';
    assert.deepEqual(draws(geo,camera(130),false,tier).instances,
      expected([far,'far',far,null,far,far]));
    assert.deepEqual(draws(geo,camera(180),false,tier).instances,expected([null,'far']));
    assert.deepEqual(draws(geo,camera(180),true,tier).instances,
      expected(['far','far','far',null,'far','far']));
    assert.deepEqual(draws(geo,camera(0,2)).instances,expected(Array(6).fill('near')));
  }
});

test('dense runs retain long crossing triangles and share the parent buffer without gaps',()=>{
  const scene=virtualScene(),data=new Float32Array(3000*30);
  for(let i=0;i<data.length;i+=10)data[i+2]=i<1500*30?-220:-20;
  data[2]=-195;
  scene.solid.push({key:'0,-1',min:[-1,0,-220],max:[1,2,-20],baseCount:9000,data});
  const geo=render.upload(scene,d=>({count:d.length/10}));
  const clipped=draws(geo,camera()).vertices;
  assert.ok(clipped>4500 && clipped<9000 && clipped%3===0);
  assert.equal(draws(geo,{...camera(),far:500}).vertices,9000);
  assert.equal(draws(geo,{...camera(),glasses:false}).vertices,clipped,'the real world also clips the far end');
  assert.equal(draws(geo,{...camera(),glasses:false,far:500}).vertices,9000);
});
