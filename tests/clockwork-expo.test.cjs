const assert=require("node:assert/strict");
const fs=require("node:fs");
const test=require("node:test");
const vm=require("node:vm");
const rides=require("../assets/expo-rides.js");

const context=vm.createContext({});
for(const name of ["renderer","urban-quarter","plan","architecture","clockwork-expo","plaza-station","station-halls","fountain-court","island","campus"]){
  vm.runInContext(fs.readFileSync(require.resolve("../assets/"+name+".js"),"utf8"),context);
}
const {Campus,ClockworkExpo,Mesh}=vm.runInContext("({Campus,ClockworkExpo,Mesh:Lake3D.Mesh})",context);

test("the glass palace spans F8's existing lakefront footprint",()=>{
  const lot=Campus.buildings.find(b=>b.code==="F8"),mesh=new Mesh();
  ClockworkExpo.conservatory(mesh,Campus.mapPoint,lot.quayY);
  assert.ok(mesh.data.length>0 && mesh.data.every(Number.isFinite));
  const wallCorners=new Set();
  let peak=-Infinity;
  for(let i=0;i<mesh.data.length;i+=10){
    const [x,y,z]=mesh.data.slice(i,i+3);
    if(Math.abs(y-lot.quayY+.2)<1e-6)wallCorners.add(x.toFixed(4)+","+z.toFixed(4));
    peak=Math.max(peak,y);
  }
  for(const corner of lot.outline)assert.ok(wallCorners.has(corner.map(v=>v.toFixed(4)).join(",")));
  assert.ok(peak>lot.quayY+28,"the central lantern clears the nave");
});

test("all four expo boarding points are reachable on foot from the virtual map",()=>{
  assert.equal(Campus.expoRides.length,4);
  assert.equal(new Set(Campus.expoRides.map(site=>site.id)).size,4);
  for(const {viewpoint,center,floor,radius} of Campus.expoRides){
    assert.equal(viewpoint.virtualOnly,true);
    assert.ok(Campus.distance(viewpoint.view,center)<=radius);
    for(let i=0;i<=30;i++){
      const p=center.map((n,k)=>n+(viewpoint.view[k]-n)*i/30);
      assert.equal(Campus.buildingAt(...p,.35),undefined);
      assert.equal(Campus.isWater(p),false);
      assert.equal(Campus.surface(...p,floor),floor);
    }
  }
  const expo=Campus.viewpoints.filter(v=>v.zone==="F" && (v.virtualName||v.name).startsWith("发条世博会"));
  assert.equal(expo.filter(v=>v.eyeAltitude!==undefined && v.virtualOnly).length,1);
  for(const spot of expo.filter(v=>v.eyeAltitude===undefined)){
    assert.equal(Campus.buildingAt(...spot.view,.3),undefined);
    assert.ok(Number.isFinite(Campus.surface(...spot.view)));
  }
});

test("both launches carry their wheels along a closed water route and return to the same berth",()=>{
  const mesh=new Mesh();
  ClockworkExpo.waterfront(mesh,Campus.mapPoint,Campus.expoRides);
  assert.ok(mesh.data.length>0 && mesh.data.every(Number.isFinite));
  const {motion}=mesh, hull=motion.models["expo-boat"];
  const hullVertices=new Set();
  for(let i=0;i<hull.length;i+=10){
    if(hull[i+1]<=1.1)hullVertices.add([hull[i],hull[i+2]].join(","));
  }
  const points=Array.from(hullVertices,p=>p.split(",").map(Number));
  assert.ok(points.length>=12);
  const boats=motion.at(0).filter(o=>o.model==="expo-boat");
  assert.equal(boats.length,2);
  for(const site of Campus.expoRides.filter(s=>s.kind==="boat")){
    const boat=boats.find(o=>o.position[0]===site.berth[0]);
    const other=boats.find(o=>o!==boat), docked=[...other.position];
    const ride=rides.board(site);
    let travel=0;
    for(let i=0;i<160;i++){
      const camera=rides.camera(ride,false);
      const objects=motion.at(i*.25,camera);
      assert.deepEqual([...boat.position],ride.position);
      assert.deepEqual([...other.position],docked);
      const [x,,z]=boat.position,c=Math.cos(boat.yaw),s=Math.sin(boat.yaw);
      for(const [u,d] of points)assert.ok(Campus.isWater([x+c*u-s*d,z+s*u+c*d]),site.id+" at "+ride.elapsedS);
      for(const side of [-2.04,2.04])assert.ok(objects.some(o=>o.model.startsWith("expo-wheel") &&
        o.yaw===boat.yaw && Math.hypot(o.position[0]-x+s*side,o.position[2]-z-c*side)<1e-6));
      assert.equal(rides.advance(ride,.25),i===159);
      const dx=ride.position[0]-x,dz=ride.position[2]-z;
      travel+=Math.hypot(dx,dz);
      assert.ok(dx*c+dz*s>.99*Math.hypot(dx,dz));
    }
    assert.ok(travel>150);
    assert.ok(Math.hypot(...ride.position.map((n,k)=>n-site.berth[k]))<1e-6);
    motion.at(0);
    assert.deepEqual(boat.position,site.berth);
  }
});

test("each balloon ascends with its basket, holds a panorama and descends to its own landing",()=>{
  const mesh=new Mesh();
  ClockworkExpo.waterfront(mesh,Campus.mapPoint,Campus.expoRides);
  const balloons=Campus.expoRides.filter(s=>s.kind==="balloon");
  assert.equal(balloons.length,2);
  for(const site of balloons){
    const ride=rides.board(site);
    for(const dt of [0,5,12,16,5]){
      const done=rides.advance(ride,dt);
      const cam=rides.camera(ride,false);
      const model=mesh.motion.at(ride.elapsedS,cam).find(o=>o.model===site.id);
      assert.deepEqual([...model.position],ride.position);
      assert.ok(Math.abs(cam.eye[1]-model.position[1]-1.72)<1e-6);
      assert.equal(done,ride.elapsedS===38);
      if(ride.elapsedS===17)assert.ok(cam.eye[1]>site.floor+70);
      if(ride.elapsedS===5 || ride.elapsedS===33)assert.ok(ride.lift>.2 && ride.lift<.8);
    }
    assert.deepEqual(ride.position,[...site.berth]);
  }
});

test("the F clock tower remains a scenic viewpoint without a Chime entrance",()=>{
  assert.ok(!Campus.viewpoints.some(v=>v.zone==="F" && v.activityId==="thirteenth-chime"));
  const plaza=Campus.viewpoints.find(v=>v.virtualName==="发条世博会 · 钟楼广场");
  assert.ok(plaza && plaza.zone==="F" && !plaza.activityId);
  for(let i=0;i<=14;i++){
    const p=Campus.mapPoint([313,455+.5*i]);
    assert.equal(Campus.buildingAt(...p,.3),undefined);
    assert.ok(Number.isFinite(Campus.surface(...p)) && !Campus.isWater(p));
  }
});

test("the virtual expo replaces office walls across the district and keeps roof ornaments finite",()=>{
  const lots=Campus.buildings.filter(b=>b.zone==="F" && b.code!=="F8" && b.style!=="square-station");
  assert.ok(lots.length>=10);
  for(const lot of lots){
    const mesh=new Mesh(48,true),materials=new Set(),roofs=[];
    ClockworkExpo.pavilion(mesh,lot,Campus.mapPoint,Campus.ground,(outline,y)=>roofs.push({outline,y}));
    assert.ok(roofs.length && roofs.every(r=>Number.isFinite(r.y)));
    for(const part of [mesh,mesh.details])for(const {data,used} of part.cells.values()){
      assert.ok(data.subarray(0,used).every(Number.isFinite));
      for(let i=9;i<used;i+=10)materials.add(data[i]);
    }
    assert.ok(materials.has(9) && materials.has(8),lot.code || lot.style);
    if(lot.code==="F4")assert.ok(materials.has(Mesh.expoSteam));
  }
});

function pavilionMotion(...codes){
  const mesh=new Mesh(48,true);
  for(const lot of Campus.buildings)if(codes.includes(lot.code || lot.style)){
    ClockworkExpo.pavilion(mesh,lot,Campus.mapPoint,Campus.ground,()=>{});
  }
  return mesh.motion;
}

test("each clock tower face has a driving gear and two counter-rotating pinions",()=>{
  const motion=pavilionMotion("square-tower");
  const wheels=motion.at(0);
  const rate=item=>motion.models[item.model][9]-Mesh.expoGear-.5;
  const drivers=wheels.filter(item=>motion.models[item.model].some((v,i)=>i%10===0 && v>5));
  assert.equal(drivers.length,4);
  assert.equal(new Set(drivers.map(item=>item.model)).size,1);
  for(const driver of drivers){
    const pinions=wheels.filter(item=>item.yaw===driver.yaw && rate(item)<0).sort((a,b)=>rate(b)-rate(a));
    assert.equal(pinions.length,2);
    assert.ok(rate(driver)>0);
    assert.equal(rate(driver)*20,-rate(pinions[0])*10);
    assert.equal(rate(driver)*20,-rate(pinions[1])*8);
  }
});

test("roof wheels stay on axis and both airships continuously face along their paths",()=>{
  const motion=pavilionMotion("F3","F4","F10");
  const objects=motion.at(0);
  const ships=objects.filter(item=>item.model.startsWith("expo-airship"));
  const roofs=objects.filter(item=>item.model.endsWith("-roof"));
  assert.equal(ships.length,2);
  assert.equal(roofs.length,2);
  assert.equal(new Set(objects.map(item=>item.id)).size,objects.length);
  const centers=roofs.map(item=>[...item.position]);
  const initial=ships.map(item=>[...item.position]);
  for(let t=0;t<90;t++){
    motion.at(t);
    const before=ships.map(item=>[...item.position,item.yaw]);
    motion.at(t+.01);
    ships.forEach(({position:[x,y,z]},i)=>{
      const [px,py,pz,yaw]=before[i],dx=x-px,dz=z-pz;
      assert.ok(Math.abs(y-py)<.01 && y>50);
      assert.ok(Math.hypot(dx,dz)>.015 && Math.hypot(dx,dz)<.04);
      assert.ok(dx*Math.cos(yaw)+dz*Math.sin(yaw)>.999*Math.hypot(dx,dz));
    });
  }
  assert.deepEqual(roofs.map(item=>[...item.position]),centers);
  assert.ok(roofs.every(item=>item.yaw!==0));
  motion.at(0);
  assert.deepEqual(ships.map(item=>[...item.position]),initial);
});

test("the expo cloud layer fades at the shore and follows the guided orbit only in the visor",()=>{
  vm.runInContext(fs.readFileSync(require.resolve("../assets/render-settings.js"),"utf8"),context);
  const render=vm.runInContext("LakeRender",context);
  function strength(x,z,options={}){
    const [wx,wz]=Campus.mapPoint([x,z]);
    return render.view({eye:[wx,10,wz],yaw:0,pitch:0,glasses:true,...options},960,540).expoView;
  }
  assert.equal(strength(167,457),1);
  assert.equal(strength(313,455),1);
  assert.equal(strength(470,420),1);
  assert.ok(strength(518,420)>0 && strength(518,420)<1);
  assert.equal(strength(600,420),0);
  assert.equal(strength(346,701),0);
  const [x,z]=Campus.mapPoint([295,450]);
  assert.equal(strength(600,420,{expoFocus:[x,9,z]}),1);
  for(const options of [{glasses:false},{district:"cf"},{district:"bridge"}])assert.equal(strength(313,455,options),0);
});
