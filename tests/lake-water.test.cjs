const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const test=require("node:test");

const context=vm.createContext({});
function load(file){
  vm.runInContext(fs.readFileSync(require.resolve("../"+file+".js"),"utf8"),context);
}
load("activities/sakura-town/runtime/assets/park-art");
// In the browser both renderers load before the park and its moorings exist.
for(const name of ["renderer","district-light","spatial-lod","render-settings","lake-shaders","webgl",
  "urban-quarter","plan","architecture","ink-town","harbor-circuit","plaza-station","station-halls","fountain-court","island","campus"]){
  load("assets/"+name);
}
const {Campus,InkTown,HarborCircuit,LakeShaders}=vm.runInContext("({Campus,InkTown,HarborCircuit,LakeShaders})",context);
const boats=[InkTown.mooring.point,...HarborCircuit.moorings].map(Campus.mapPoint);

test("the moored skiff and harbor hulls cross the waterline at their ripple origins",()=>{
  const submerged=[];
  const mesh={box(){},tri(){},beam(){},ellipsoid(){},quad(...args){
    const points=args.slice(0,4);
    if(points.some(p=>p[1]>0))submerged.push(...points.filter(p=>p[1]<0));
  }};
  InkTown.skiff(mesh,Campus.mapPoint);
  HarborCircuit.create(Campus.mapPoint,Campus.ground).draw(mesh,{halfLength:10,halfWidth:4,y:1.35,point:(u,v,h)=>[u,h,v]});
  for(const boat of boats){
    assert.ok(Campus.isWater(boat));
    assert.ok(submerged.some(([x,,z])=>Math.hypot(x-boat[0],z-boat[1])<4),String(boat));
  }
});

test("both shader dialects resolve water contacts after the map has loaded",()=>{
  const centers=Campus.bridges.filter(b=>b.kind==="avenue" || b.kind==="stone")
    .map(b=>b.start.map((value,i)=>(value+b.end[i])/2));
  assert.equal(centers.length,2);
  for(const source of [LakeShaders.parkDetailWGSL,LakeShaders.waterDetailGLSL]){
    const water=source.slice(source.indexOf("parkWater("));
    assert.doesNotMatch(water,/NaN|Infinity|undefined/);
    const origins=Array.from(water.matchAll(/inWaterDisc\(p-vec2f?\(([^)]+)\)/g),match=>match[1].split(",").map(Number));
    assert.equal(origins.length,boats.length+centers.length);
    for(const p of [...boats,...centers]){
      assert.ok(origins.some(q=>Campus.distance(p,q)<.001),"unmapped water contact at "+p);
    }
  }
});
