const assert=require("node:assert/strict");
const fs=require("node:fs");
const test=require("node:test");
const vm=require("node:vm");

const context=vm.createContext({});
const source=path=>fs.readFileSync(require.resolve("../"+path+".js"),"utf8");
vm.runInContext(source("activities/sakura-town/runtime/assets/park-art"),context);
for(const name of ["renderer","district-light","spatial-lod","render-settings","lake-shaders","lake-post","webgpu","webgl",
  "urban-quarter","plan","architecture","plaza-station","station-halls","fountain-court","island","campus"]){
  vm.runInContext(source("assets/"+name),context);
}
const {Campus,LakeShaders,LakePost}=vm.runInContext("({Campus,LakeShaders,LakePost})",context);

test("entrance lights and the rain shelter follow C6's rotated hall",()=>{
  const {toPlatform,sign}=Campus.welcomeRoute;
  for(const shader of [LakeShaders.parkDetailWGSL,LakeShaders.entranceWGSL,LakeShaders.entranceGLSL]){
    const anchors=Object.fromEntries(Array.from(shader.matchAll(/(\w+)=vec[23]f?\(([-\d.,]+)\);/g),
      m=>[m[1],m[2].split(",").map(Number)]));
    const {stationDoor,stationAxis,stationLamp}=anchors;
    assert.ok(Campus.distance(stationDoor,toPlatform[1])<.001);
    assert.ok(Math.abs(Math.hypot(...stationAxis)-1)<.00001);
    const hall=([x,z])=>{
      const dx=x-stationDoor[0],dz=z-stationDoor[1],[u,v]=stationAxis;
      return [dz*u-dx*v,dx*u+dz*v];
    };
    const [side,run]=hall(toPlatform[2]);
    assert.ok(Math.abs(side)<.001 && run>23 && run<30,"warm lights reach the stair foot");
    assert.ok(hall(toPlatform[0])[1]<-1.8,"the entry plaza stays in the rain");
    assert.ok(stationLamp.every((v,i)=>Math.abs(v-sign[i])<.001));
  }
});

test("B's mountain wash replaces distant silhouettes before the spherical visibility cutoff",()=>{
  for(const shader of [LakePost,LakeShaders.inkFinishGLSL]){
    const fade=shader.match(/rangeFade=smoothstep\(([.\d]+),([.\d]+),z\*length\(ray\)\/(?:f\.sightFar|farClip)\)/);
    assert.ok(fade,"use the ray length so the transition stays circular at wide angles");
    const start=Number(fade[1])*200,end=Number(fade[2])*200;
    assert.ok(start>110 && start<156,"retain the near islands until just before distance fog");
    assert.ok(end>start && end<200,"reach the full scroll before the clipped shoreline");
    assert.match(shader,/beyond=max\(rangeFade,outsideGarden\*/,"the distant shore may belong to A");
    assert.match(shader,/localWash\*outsideGarden/,"keep the near garden in its own pigments");
  }
});
