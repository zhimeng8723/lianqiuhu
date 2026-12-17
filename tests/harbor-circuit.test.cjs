const assert=require("node:assert/strict");
const fs=require("node:fs");
const test=require("node:test");
const vm=require("node:vm");

const context=vm.createContext({});
for(const name of ["renderer","urban-quarter","plan","architecture","plaza-station","station-halls","fountain-court","island","harbor-circuit","campus"]){
  vm.runInContext(fs.readFileSync(require.resolve("../assets/"+name+".js"),"utf8"),context);
}
const {Campus,HarborCircuit}=vm.runInContext("({Campus,HarborCircuit})",context);
const circuit=HarborCircuit.create(Campus.mapPoint,Campus.ground);

test("the harbor sky follows both H overlooks across the lake and fades before adjacent districts",()=>{
  vm.runInContext(fs.readFileSync(require.resolve("../assets/render-settings.js"),"utf8"),context);
  const render=vm.runInContext("LakeRender",context);
  function view(point,options={}){
    const [x,z]=Campus.mapPoint(point);
    return render.view({eye:[x,9,z],yaw:0,pitch:0,glasses:true,...options},1280,720);
  }
  for(const point of [[1104,544.5],[1124,574],[1173,590],[1089,639]]){
    assert.equal(view(point).harborView,1);
    assert.equal(view(point,{glasses:false}).harborView,0);
    assert.equal(view(point,{district:"cf"}).harborView,0);
  }
  const transition=view([1116,658]);
  assert.ok(transition.harborView>0 && transition.harborView<1);
  for(const p of [[987,529],[993,763],[1318,498],[1350,605]])assert.equal(view(p).harborView,0);
  const overlooks=Campus.viewpoints.filter(v=>v.zone==="H" && v.virtualOnly && v.eyeAltitude!==undefined);
  assert.ok(overlooks.length>=2);
  for(const {view:[x,z],target:[tx,tz],eyeAltitude} of overlooks){
    const camera=render.view({eye:[x,eyeAltitude,z],harborFocus:[tx,8,tz],yaw:0,pitch:-.2,glasses:true},1280,720);
    assert.equal(camera.harborView,1);
    assert.equal(camera.cyberView,0);
  }
});

test("the waterfront straight goes under the pedestrian bridge and the station entrance stays clear",()=>{
  const p=Campus.mapPoint([1115.5,639]),deck=circuit.floor(...p);
  assert.ok(Number.isFinite(deck) && deck>1 && deck<2);
  assert.ok(Campus.surface(...p)>deck+3);
  assert.equal(circuit.floor(...Campus.mapPoint([1104,544.5])),undefined);
  assert.equal(circuit.floor(...Campus.mapPoint([1090,665])),undefined);
  assert.equal(circuit.floor(...Campus.mapPoint([1192,592])),1.39);
});

test("every segment of the closed circuit has a matching walkable floor",()=>{
  const road=[];
  const mesh={quad(a,b,c,d,color){if(color===0x41444a)road.push([a,b,c,d]);},
    box(){},tri(){},beam(){},ellipsoid(){}};
  circuit.draw(mesh,{halfLength:10,halfWidth:4,y:1.35,point:(u,v,h)=>[u,h,v]});
  assert.ok(road.length>100);
  road.forEach(([a,b,c,d],i)=>{
    const next=road[(i+1)%road.length];
    assert.deepEqual(d,next[0]);assert.deepEqual(c,next[1]);
    for(const side of [.05,.5,.95]){
      const center=[0,1,2].map(k=>(a[k]+d[k])*.5*(1-side)+(b[k]+c[k])*.5*side);
      const floor=circuit.floor(center[0],center[2],center[1]);
      assert.ok(Math.abs(floor-center[1])<.09,"segment "+i+" at "+side);
    }
  });
});
