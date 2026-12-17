const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const context=vm.createContext({});
for(const name of ["renderer","render-settings","spatial-lod"]){
  vm.runInContext(fs.readFileSync(require.resolve("../assets/"+name+".js"),"utf8"),context);
}
const {LaunchSite}=require("../activities/orbital-lift/launch-site.js");
const {Mesh,render}=vm.runInContext("({Mesh:Lake3D.Mesh,render:LakeRender})",context);
const site=LaunchSite.create(),[x,z]=site.anchor;

test("the launch deck stands alone with no south gate ramp",()=>{
  assert.equal(site.end-site.start,1500);
  assert.equal(site.deck(x,site.start-1),undefined);
  assert.equal(site.deck(x,site.start),site.floor);
  assert.equal(site.deck(...site.door),site.floor);
  assert.equal(site.deck(x+16,site.start-1),undefined);
  assert.equal(site.deck(x,site.end+1),undefined);
  assert.ok(site.blocked(x,z));
  assert.ok(site.blocked(x+90,z-90));
  for(const b of site.buildings)assert.ok(site.blocked(x+b.x,z+b.z));
});

test("boosted flight cannot tunnel through the dock, a tether or an elevated collar",()=>{
  const eye=[x,site.floor+1.7,site.start+1];
  for(let i=0;i<170;i++)site.move(eye,0,0,6.05);
  assert.ok(eye[2]<z-5.7 && eye[2]>z-7);
  assert.ok(eye[1]>site.floor);
  const cable=[x+6.2,site.floor+140,z-5];
  site.move(cable,0,0,7);
  assert.ok(cable[2]<z-1.55);
  const collar=[x,site.floor+960,z-34];
  site.move(collar,0,0,25);
  assert.ok(collar[2]<z-22);
  const above=[x,site.floor+1060,z-34];
  site.move(above,0,0,25);
  assert.equal(above[2].toFixed(2),(z-9).toFixed(2));
});

test("the guide legs and rear ties stop free flight without sealing the shaft",()=>{
  assert.ok(site.blocked(x+10.65,z,site.floor+440));
  assert.ok(site.blocked(x,z+7,site.floor+76.2));
  assert.ok(!site.blocked(x,z-7,site.floor+76.2));
  assert.ok(!site.blocked(x,z,site.floor+440));
  assert.ok(!site.blocked(x+10.65,z,site.floor+970));
});

test("the offshore backdrop has finite geometry and stays within its own budget",()=>{
  const {buildHarbor}=require("../activities/orbital-lift/harbor.js");
  const mesh=new Mesh();
  buildHarbor(mesh,site);
  assert.ok(mesh.data.every(Number.isFinite));
  assert.ok(mesh.data.length/30<24000);
  assert.equal(mesh.data[9],19);
  assert.ok(mesh.data[1]<site.floor);
});

test("real mesh spans the tower height and the deck, with finite, bounded geometry",()=>{
  const mesh=new Mesh(96,true);
  site.build(mesh);
  let count=0,top=0;
  for(const level of [mesh,mesh.details])for(const {data,used,max} of level.cells.values()){
    assert.ok(data.subarray(0,used).every(Number.isFinite));
    top=Math.max(top,max[1]);
    count+=used/30;
  }
  assert.ok(top>=site.floor+960 && count<90000);
});

test("spaceport projection is independent of the park viewing radius",()=>{
  const v=render.view({eye:[x,3,site.start],yaw:Math.PI,pitch:0,far:200,launchVista:0},960,540);
  const siteCell={min:[x-4,site.floor,z],max:[x+4,site.floor+90,z+4]};
  assert.ok(render.visible(siteCell,render.frustum(v)));
  assert.equal(render.visible(siteCell,render.frustum(v),render.sightSphere(v)),false);
});

test("park startup loads neither the base nor ride resources",()=>{
  const html=fs.readFileSync(require.resolve("../index.html"),"utf8");
  assert.doesNotMatch(html,/(?:src|href)="[^"]*(?:orbital-lift|space-car|space-terminal|launch-site)/);
  assert.match(html,/id="lift-sign"[^>]*aria-label="前往太空电梯发射场"/);
});

test("the independent base releases its buffers on exit and interrupted upload",()=>{
  const {buildBase}=require("../activities/orbital-lift/base.js");
  const registry=new Map(),live=new Set();
  const create=(chunks,upload)=>buildBase(site,Mesh,chunks,upload,render.visible);
  const buffer=(data,streamed)=>{
    assert.ok(streamed && data.length>0);
    const mesh={dispose(){assert.ok(live.delete(mesh));}};
    live.add(mesh);
    return mesh;
  };
  const release=render.mountDistrict(registry,"launch",create,{},buffer);
  const {geometry}=registry.get("launch");
  function count(orbitalLift){
    let n=0;
    geometry.campus([],null,0,mesh=>{assert.ok(live.has(mesh));n++;},null,{orbitalLift});
    return n;
  }
  assert.equal(count(),live.size);
  assert.ok(count()>count("ascent") && count("ascent")>count("dock"));
  release();
  assert.equal(live.size,0);
  assert.ok(!registry.has("launch"));
  assert.throws(()=>render.mountDistrict(registry,"launch",(_,upload)=>{
    upload(new Float32Array(30));throw Error("interrupted");
  },{},buffer),/interrupted/);
  assert.equal(live.size,0);
});
