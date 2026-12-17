const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const vm = require("node:vm");

function plantingContext(){
  const context=vm.createContext({});
  for(const file of ["renderer","hill-garden","spatial-lod","render-settings"]){
    vm.runInContext(fs.readFileSync(require.resolve("../assets/"+file+".js"),"utf8"),context);
  }
  return vm.runInContext("({HillGarden,LakeSpatial,LakeRender})",context);
}

test("hill planting has finite templates and bounded distant silhouettes",()=>{
  const {HillGarden}=plantingContext();
  for(const kind of ["tree","poppy","daisy","meadow"]){
    const {near,mid,far}=HillGarden.model(kind);
    assert.ok(near.length>mid.length && mid.length>far.length);
    assert.ok(near.length<=720*30 && mid.length<=150*30 && far.length<=36*30,kind);
    assert.equal(far.length===0,kind==="meadow");
    for(const data of [near,mid,far]){
      assert.equal(data.length%30,0);
      assert.ok(data.every(Number.isFinite));
      for(let i=9;i<data.length;i+=10)assert.ok([-22,-41,-45].includes(data[i]));
    }
  }
});

test("each tree LOD retains the painted leaf edges without stretching a single texel row",()=>{
  const {HillGarden}=plantingContext();
  for(const [level,data] of Object.entries(HillGarden.model("tree"))){
    const u=[],v=[],directions=new Set();
    for(let i=0;i<data.length;i+=30){
      if(data[i+9]!==-41)continue;
      const a=data[i+6],b=data[i+7];
      const area=(data[i+16]-a)*(data[i+27]-b)-(data[i+17]-b)*(data[i+26]-a);
      assert.ok(Math.abs(area)>1e-5,level+" collapsed leaf UVs");
      for(let j=i;j<i+30;j+=10){
        u.push(data[j+6]);v.push(data[j+7]);
        if(data[j+6]===.5 && data[j+7]===.5){
          directions.add([data[j+3],data[j+5]].join(","));
        }
      }
    }
    assert.deepEqual([Math.min(...u),Math.max(...u),Math.min(...v),Math.max(...v)],[0,1,0,1],level);
    assert.ok(directions.size>=3,level+" should keep foliage on several sides");
  }
});

test("garden quality changes reuse the instance buffer and skip distant grass and shadow detail",()=>{
  const {HillGarden,LakeSpatial,LakeRender}=plantingContext();
  const items=[3,12,20,29,57,83].map(z=>({kind:"tree",pose:[0,0,-z,0,1,1,1,0]}));
  items.push({kind:"meadow",pose:[0,0,-2,0,1,1,1,0]});
  const garden=LakeSpatial.plants(items,HillGarden.model,3);
  const scene={solid:[],canopy:[],distantCanopy:[],occluders:[],water:{data:[]},train:{data:[]},
    plants:{data:new Float32Array(16),groups:[]},festival:{data:new Float32Array(8),groups:[]},garden};
  const geometry=LakeRender.upload(scene,data=>({count:data.length/10}));
  assert.equal(geometry.instanceData.length,80);
  assert.equal(geometry.instanceData[26],-83);
  function draw(level,coarse=false,glasses=true,shadow=false){
    const tier=LakeRender.controller("WebGL 2",level,coarse).tier;
    const camera={eye:[0,1,0],yaw:0,pitch:0,far:200,glasses};
    geometry.updateRegions(camera,tier,coarse);
    const view=LakeRender.view({...camera,glasses:false},960,540);
    let triangles=0;
    geometry.campus([],camera.eye,tier.foliage,()=>{},null,{glasses,view:shadow?null:view,
      drawPlants(mesh,first,count){
        assert.ok(first>=3 && first+count<=10);
        triangles+=mesh.count*count/3;
      }});
    return triangles;
  }
  const levels=["low","balanced","high","ray"].map(level=>draw(level));
  assert.ok(levels.every((n,i)=>!i || n>levels[i-1]),levels.join(","));
  assert.ok(draw("high",true)<levels[2]);
  assert.equal(draw("high",false,false),0);
  assert.equal(draw("high",false,true,true),6*garden.groups[0].far.length/30);
  assert.equal(draw("high"),levels[2]);
});

test("distant flowers and grass leave no geometry in the park or secondary passes",()=>{
  const {HillGarden,LakeSpatial,LakeRender}=plantingContext();
  const items=["tree","meadow","poppy","daisy"].map(kind=>({kind,pose:[0,0,-4,0,1,1,1,0]}));
  const garden=LakeSpatial.plants(items,HillGarden.model);
  const scene={solid:[],canopy:[],distantCanopy:[],occluders:[],water:{data:[]},train:{data:[]},
    plants:{data:new Float32Array(),groups:[]},garden};
  const geometry=LakeRender.upload(scene,data=>({data,count:data.length/10}));
  const tier=LakeRender.controller("WebGL 2","high",false).tier;
  function draw(z,range=tier.foliage,shadow=false){
    const camera={eye:[0,1,z],yaw:0,pitch:0,far:500,glasses:true};
    geometry.updateRegions(camera,tier,false);
    const calls=[];
    geometry.campus([],camera.eye,range,()=>{},null,{glasses:true,
      view:shadow?null:LakeRender.view({...camera,glasses:false},960,540),
      drawPlants(mesh,first){
        assert.equal(!!mesh.hillTree,first===0,"only the tree uses the cutout shader");
        calls.push([first,mesh.data]);
      }});
    return calls;
  }
  assert.equal(draw(0).length,4);
  const band=draw(50);
  assert.deepEqual(band.map(([first])=>first),[0,2,3]);
  for(const [first,mesh] of band.slice(1))assert.equal(mesh,garden.groups[first].far);
  for(const calls of [draw(100),draw(0,0),draw(0,tier.foliage,true)]){
    assert.equal(calls.length,1);
    assert.equal(calls[0][1],garden.groups[0].far);
  }
});

test("the hill garden stays on A's shore across viewpoints and visor changes", () => {
  const mapPoint = ([x, z]) => [(x - 900) * .86, (z - 580) * .86];
  const context = vm.createContext({Campus: {mapPoint, pixelTownAtmosphere: () => 0, sakuraAtmosphere: () => 0}});
  vm.runInContext(fs.readFileSync(require.resolve("../assets/render-settings.js"), "utf8"), context);
  const render = vm.runInContext("LakeRender", context);
  const view = (eye, options = {}) => render.view({eye, yaw: 0, pitch: 0, glasses: true, ...options}, 960, 500);
  const station = view([359, 5, -70]);
  const bounds = Array.from(station.hillGarden);
  assert.equal(station.hillView, 1);
  const [shellX,shellZ]=mapPoint([1119,538]);
  assert.equal(view([shellX,7,shellZ]).hillView, 0);
  const inside = point => {
    const [x, z] = mapPoint(point);
    return x > bounds[0] && z > bounds[1] && x < bounds[2] && z < bounds[3];
  };
  for (const point of [[1318,498.4], [1274,474], [1205,356], [1270,524]]) assert.ok(inside(point));
  for (const point of [[993,763], [1350,665], [781,494]]) assert.ok(!inside(point));
  const acrossLake = [290, 82, 60];
  assert.equal(view(acrossLake).hillGarden, station.hillGarden);
  const [quayX,quayZ]=mapPoint([1290,620]);
  const [gardenX,gardenZ]=mapPoint([1270,470]);
  const yaw=Math.atan2(gardenX-quayX,quayZ-gardenZ);
  const pitch=Math.atan2(7.57-82,Math.hypot(gardenX-quayX,gardenZ-quayZ));
  assert.equal(view([quayX,82,quayZ],{yaw,pitch}).inkView,0);
  assert.equal(view([quayX,82,quayZ],{yaw,pitch}).hillView,0);
  assert.equal(view([quayX,82,quayZ],{yaw:yaw+Math.PI,pitch}).hillView,0);
  assert.equal(view([quayX,5,quayZ],{yaw,pitch}).inkView,1);
  const [gx,gz]=mapPoint([974,420]);
  const fromG=view([gx,105,gz],{yaw:Math.atan2(gardenX-gx,gz-gardenZ),
    pitch:Math.atan2(7.57-105,Math.hypot(gardenX-gx,gardenZ-gz))});
  assert.equal(fromG.frontlineView,1);
  assert.equal(fromG.hillView,0,"aiming at A from G must not change the sky");
  for (const z of [518,524,546]) {
    const [x0,z0]=mapPoint([1270,z]);
    assert.equal(view([x0,45,z0]).hillView,0,"the painted lake strip is outside the sky boundary");
  }
  const overA=[gardenX,90,gardenZ];
  assert.equal(view(overA,{pitch:-.6}).hillView,1);
  assert.equal(view(overA,{frontlineFocus:[gx,5,gz]}).hillView,0);
  const orbit=view(overA,{orbitZone:"G"});
  assert.equal(orbit.hillView,0);
  assert.ok(render.viewChanged(orbit,view(overA)));
  for (const mode of [{glasses:false}, {district:"cf"}, {district:"bridge"}]) {
    assert.deepEqual(Array.from(view(acrossLake, mode).hillGarden), [0,0,0,0]);
    assert.equal(view([gardenX,9,gardenZ],mode).hillView,0);
  }
  assert.equal(view(acrossLake).hillGarden, station.hillGarden);
});

test("A's main hall keeps its six-storey facade, two lower wings and recessed entrance", () => {
  const context = vm.createContext({});
  for (const name of ["renderer","architecture"]) {
    vm.runInContext(fs.readFileSync(require.resolve("../assets/" + name + ".js"), "utf8"), context);
  }
  const mesh = vm.runInContext("new Lake3D.Mesh()", context);
  const roofs = [];
  const architecture = vm.runInContext("CampusArchitecture", context).create(mesh, () => 0,
    (outline, y) => roofs.push({outline, y}), () => 0, point => point);
  const outline = [[1235,407],[1324,407],[1324,458],[1307,458],[1307,424],[1252,424],[1252,458],[1235,458]];
  architecture.hillBlock({code:"", outline});
  const hasRoof = (x,z,height) => roofs.some(roof => Math.abs(roof.y-height)<.01 &&
    roof.outline.some(([px,pz]) => px===x && pz===z));
  assert.ok(hasRoof(1235,407,18.96), "six-storey main roof");
  for (const x of [1235,1307]) assert.ok(hasRoof(x+2,426,12.755), "inset four-storey wing roof");
  const glassAtEntry = mesh.data.some((value,i,vertices) => i%10===9 && value===8 &&
    Math.abs(vertices[i-9]-1274.4)<.01 && Math.abs(vertices[i-7]-424.62)<.01);
  assert.ok(glassAtEntry, "the original central entrance has its own glazing");
});

test("the painted glazing follows the original panes without overlapping the real facade", () => {
  const context = vm.createContext({});
  for (const name of ["renderer","architecture"]) {
    vm.runInContext(fs.readFileSync(require.resolve("../assets/" + name + ".js"), "utf8"), context);
  }
  const Mesh = vm.runInContext("Lake3D.Mesh", context);
  const create = vm.runInContext("CampusArchitecture.create", context);
  const lot = {code:"A8",outline:[[0,0],[16,0],[16,10],[0,10]]};
  const build = town => {
    const mesh = new Mesh();
    create(mesh, () => 0, () => {}, () => 0, point => point).hillBlock(lot,town);
    return mesh.data;
  };
  const glass = data => data.filter((_,i) => data[i-i%10+9] === 8);
  const town = {real:new Mesh(),hillGarden:new Mesh()};
  const original = glass(build());
  assert.ok(original.length > 0);
  assert.equal(glass(build(town)).length,0);
  assert.deepEqual(town.real.data,original);
  const painted = town.hillGarden.data;
  const geometry = data => data.filter((_,i) => i%10 < 6 || i%10 === 9);
  assert.deepEqual(geometry(painted),geometry(original));
  assert.equal(painted[6],0);
  assert.equal(painted[26],1);
  assert.ok(painted[17] > 2 && painted[17] < 3);
  assert.notEqual(painted[8],painted[68]);
});

test("C's rainy skyline covers the whole distant shore before A's local pencil mask", () => {
  for (const file of ["lake-post","webgl"]) {
    const shader = fs.readFileSync(require.resolve("../assets/" + file + ".js"),"utf8");
    const finish = shader.slice(shader.indexOf("districtFinish("));
    const garden = finish.indexOf("hillGardenAt(");
    assert.ok(garden > 0, file);
    // Check actual scene depth, not the separate sky call at infinity.
    assert.match(finish.slice(0,garden), /return cyberFinish\(color,ray,z,[^;]*?cyberBounds,(?:f\.)?cyberView,/, file);
  }
});
