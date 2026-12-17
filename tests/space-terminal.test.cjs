const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const test=require("node:test");
const context=vm.createContext({});
for(const name of ["renderer","urban-quarter","plan","architecture","plaza-station",
  "station-halls","fountain-court","island","campus"]){
  vm.runInContext(fs.readFileSync(require.resolve("../assets/"+name+".js"),"utf8"),context);
}
const {Mesh,Campus,FountainCourt}=vm.runInContext("({Mesh:Lake3D.Mesh,Campus,FountainCourt})",context);
const {SpaceTerminal}=require("../activities/orbital-lift/space-terminal.js");
const {LaunchSite}=require("../activities/orbital-lift/launch-site.js");
const gate=Campus.viewpoints.find(s=>s.activityId==="orbital-lift");

test("only the sign at the south gate is accessible from the campus",()=>{
  assert.equal(gate.virtualOnly,true);
  assert.ok(Campus.distance(gate.target,Campus.mapPoint([898,855]))<12);
  assert.ok(Number.isFinite(Campus.surface(...gate.view)));
  assert.ok(Number.isFinite(Campus.surface(...gate.target)));
  assert.ok(Campus.distance(gate.view,gate.target)<15);
  assert.ok(!Campus.viewpoints.some(s=>s.activityId==="south-lift" || s.name.includes("C1 · 太空电梯")));
  assert.equal(Campus.terminalBlocks,undefined);
  assert.equal(Campus.launchSite,undefined);
  assert.equal(Campus.surface(...Campus.mapPoint([978,758])),null);
});

test("fountain, sculpture and arcade are part of the shared court",()=>{
  const court=FountainCourt.create([0,0],6,()=>6);
  const real=new Mesh(),shared=new Mesh(),offline=new Mesh();
  court.build(shared,real);
  court.build(offline);
  assert.equal(offline.data.length,real.data.length+shared.data.length);
  function features(mesh){
    const found=new Set();
    for(let i=0;i<mesh.data.length;i+=10){
      const r=Math.hypot(mesh.data[i],mesh.data[i+2]),y=mesh.data[i+1],material=mesh.data[i+9];
      if(material===19)found.add("pool");
      if(r<3 && y>6.5 && material===16)found.add("sculpture");
      if(r<12.5 && r>=8.9 && y>11.8)found.add("colonnade");
    }
    return found;
  }
  assert.deepEqual(features(real),new Set(["pool","sculpture","colonnade"]));
  assert.deepEqual(features(offline),features(real));
  assert.equal(features(shared).size,0);
});

test("four tethers rise above the car corners and both towers fit the S1 footprint",()=>{
  const station=new Mesh(16,true);
  const {anchor,floor}=LaunchSite.create(),[x,z]=anchor,c=0,s=-1;
  SpaceTerminal.build(station,anchor,floor,-Math.PI/2);
  const tops=new Set(),towers=new Set();
  for(const level of [station,station.details])for(const {data,used} of level.cells.values()){
    assert.ok(data.subarray(0,used).every(Number.isFinite));
    for(let i=0;i<used;i+=10){
      const dx=data[i]-x,dz=data[i+2]-z,h=data[i+1]-floor;
      const u=dx*s-dz*c,v=dx*c+dz*s;
      if(h>3400){
        assert.ok(Math.abs(Math.abs(u)-6.2)<.45 && Math.abs(Math.abs(v)-1.55)<.45);
        tops.add(Math.sign(u)+":"+Math.sign(v));
      }
      if(h>60 && h<66 && Math.abs(u)>9)towers.add(Math.sign(u));
      assert.ok(v> -8.3 && v<5.71 && Math.abs(u)<12.01);
      if(h<2.1){
        assert.ok(Math.abs(u)<8.61 || (v>=-3.21 && v<=4.41));
      }
    }
  }
  assert.equal(tops.size,4);
  assert.equal(towers.size,2);
});

test("ride uses the same gantry as the S1 base, descends by flight altitude and releases it",async t=>{
  const [{Scene},{createGantry}]=await Promise.all([
    import("../activities/floor-battle/vendor/three.module.min.js"),
    import("../activities/orbital-lift/gantry.js")
  ]);
  const scene=new Scene();
  const shared=t.mock.method(SpaceTerminal,"gantry");
  const ride=createGantry(scene);
  assert.equal(shared.mock.callCount(),1);
  const [base]=scene.children;
  ride.update(8,35);
  assert.equal(base.position.y,-35);
  assert.ok(base.visible);
  ride.dispose();
  assert.equal(scene.children.length,0);
});
