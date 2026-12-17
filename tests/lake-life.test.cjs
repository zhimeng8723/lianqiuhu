const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const test=require("node:test");

const context=vm.createContext({});
for(const name of ["renderer","spatial-lod","lake-life","render-settings","urban-quarter","plan",
  "architecture","plaza-station","station-halls","fountain-court","island","campus"]){
  vm.runInContext(fs.readFileSync(require.resolve("../assets/"+name+".js"),"utf8"),context);
}
const {Campus,LakeLife,LakeRender,Mesh}=vm.runInContext("({Campus,LakeLife,LakeRender,Mesh:Lake3D.Mesh})",context);
const high={reflection:.5},low={reflection:0};
function viewpoint(point,height){
  const [x,z]=Campus.mapPoint(point);
  return {glasses:true,eye:[x,height,z],far:200};
}

test("every wildlife mesh has finite triangles and culling bounds cover the complete wing stroke",()=>{
  const {models}=LakeLife.create(Campus);
  for(const [name,data] of Object.entries(models)){
    assert.ok(data.length>0 && data.length%30===0 && data.every(Number.isFinite),name);
    const {min,max}=LakeRender.modelBounds(data);
    let span=0;
    for(let i=0;i<data.length;i+=10){
      if(data[i+9]<Mesh.birdWing || data[i+9]>Mesh.neonWing)continue;
      span=Math.max(span,Math.hypot(data[i+1],data[i+2]));
    }
    assert.ok(span>0 && min[1]<=-span && max[1]>=span && min[2]<=-span && max[2]>=span,name);
  }
});

test("the ink islands and harbor flocks stay above water and fly along the direction they face",()=>{
  const motion=LakeLife.create(Campus);
  for(const [model,point,height,count] of [["lake-egret",[1250,708],5,4],["lake-gull",[1201,691],24,5]]){
    const cam=viewpoint(point,height);
    if(model==="lake-gull"){
      // The guided H overlook looks north from an eye position on the C bank.
      assert.equal(LakeRender.districtAt(cam),"C");
      assert.ok(!motion.at(0,cam,high).some(o=>o.model===model));
      cam.orbitZone="H";
    }
    const flock=time=>motion.at(time,cam,high).filter(obj=>obj.model===model);
    for(let time=0;time<24;time+=.25){
      const poses=flock(time);
      assert.equal(poses.length,count);
      assert.equal(new Set(poses.map(obj=>obj.id)).size,count);
      const positions=poses.map(({position})=>[...position]);
      for(const [i,{position:[x,y,z],yaw}] of flock(time+.01).entries()){
        assert.ok(y>1 && Campus.isWater([x,z]),model+" at "+time);
        const dx=x-positions[i][0],dz=z-positions[i][2];
        assert.ok(dx*Math.cos(yaw)+dz*Math.sin(yaw)>.99*Math.hypot(dx,dz));
      }
    }
    assert.equal(motion.at(0,cam,low).filter(o=>o.model===model).length,3);
  }
});

test("flower visitors reuse poses and resume from absolute time after leaving the virtual park",()=>{
  const cam=viewpoint([1260,491],12);
  const motion=LakeLife.create(Campus,[{kind:"poppy",pose:cam.eye}]);
  const butterfly=motion.at(8,cam,high).find(o=>o.model==="lake-blue");
  const start=[...butterfly.position];
  assert.ok(start[1]>cam.eye[1] && start[1]<cam.eye[1]+2);
  motion.at(12,cam,high);
  assert.notDeepEqual([...butterfly.position],start);
  for(const overrides of [{glasses:false},{district:"bridge"},{orbitalLift:true},{race:true},{eye:[0,2000,0]}]){
    assert.equal(motion.at(15,{...cam,...overrides},high).length,0);
  }
  assert.equal(motion.at(8,cam,high).find(o=>o.model==="lake-blue"),butterfly);
  assert.deepEqual([...butterfly.position],start);
});
