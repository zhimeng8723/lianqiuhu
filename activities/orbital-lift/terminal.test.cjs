const test=require('node:test');
const assert=require('node:assert/strict');
const {Scene,PerspectiveCamera,Vector3,Matrix4,Box3}=require('../floor-battle/vendor/three.module.min.js');
const {journey}=require('./flight.js');
const {newWatch,arriveAtDock}=require('./watch.js');
const {berths}=require('./hangar-plan.js');
const {launchPose,launchSec}=require('./wing-flight.js');
const {stationPoint,launchGate}=require('./hangar-port.js');
const {panorama,projectAnchor,sectors,yard,berthLayer,collarY}=require('./terminal-plan.js');
const {s1Guide}=require('./guide-frame.js');
const {fleet,shoeY,dockedY,radiusM}=require('./fleet-plan.js');
const {createStation}=require('./station.js');

test('exterior leaders use the rendered lens at all six stations and leave the player at the hatch',()=>{
  const p=newWatch();
  arriveAtDock(p);
  const saved=structuredClone(p.spine);
  assert.deepEqual(sectors.map(s=>s.id),['station','lift','transfer','departure','berths','yard']);
  for(const sector of sectors)for(const aspect of [.46,1,16/9,2.4]){
    for(const [yaw,pitch,zoom] of [[0,0,1],[1.9,-.56,3],[-3,.7,.72]]){
      Object.assign(p,{sector:sector.id,yaw,pitch,zoom});
      const pose=panorama(p,aspect);
      assert.equal(pose.cutaway,sector.id==='berths');
      const camera=new PerspectiveCamera(Math.atan(pose.tanHalfFov)*360/Math.PI,aspect,.08,13000);
      camera.position.fromArray(pose.eye);
      camera.lookAt(...pose.focus);
      camera.updateMatrixWorld();
      for(const [name,target] of sector.labels){
        const point=typeof target==='function'?target(80,0):target;
        const v=new Vector3(...point).project(camera);
        const [x,y]=projectAnchor(pose,point,aspect*1000,1000);
        assert.ok(Math.abs((v.x+1)*500*aspect-x)<1e-6 && Math.abs((1-v.y)*500-y)<1e-6,name);
        if(zoom===1)assert.ok(Math.max(Math.abs(v.x),Math.abs(v.y))<.93,name);
      }
    }
  }
  assert.deepEqual(p.spine,saved);
});

test('the observation marker follows the selected rotating wing while the dock is fixed',t=>{
  const scene=new Scene(),terminal=createStation(scene);
  t.after(()=>terminal.dispose());
  const wings=scene.getObjectByName('Xingcha deck');
  const labels=sectors.find(s=>s.id==='transfer').labels;
  const [,anchor]=labels.find(([name])=>name==='观景舱');
  const {pad}=require('./deck-plan.js'),{deckM}=require('./wheel.js');
  for(const timeSec of [80,101,218]){
    terminal.update(journey(timeSec));
    scene.updateMatrixWorld();
    for(const [i,wing] of wings.children.entries()){
      const centre=wing.localToWorld(new Vector3(-pad.x,0,deckM-2));
      assert.ok(centre.distanceTo(new Vector3(...anchor(timeSec,i)))<1e-6);
    }
  }
});

test('roof cutaway isolates the actual three parking positions and leaves the fixed piers in view',t=>{
  const scene=new Scene(),terminal=createStation(scene);
  t.after(()=>terminal.dispose());
  const port=scene.getObjectByName('Departure 01'),yard=scene.getObjectByName('Orbital shipyard');
  const cutaway=sectors.find(s=>s.id==='berths');
  terminal.update(journey(80));
  scene.updateMatrixWorld();
  const m=new Matrix4(),bounds=new Box3();
  const visible=[];
  scene.traverseVisible(o=>{
    if(!o.isInstancedMesh || !o.layers.isEnabled(berthLayer))return;
    assert.equal(o.parent,port);
    assert.ok(o.layers.isEnabled(0));
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m);
      visible.push(bounds.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld)).clone());
    }
  });
  for(const b of berths){
    const [,point]=cutaway.labels.find(([name])=>name.startsWith(b.number));
    assert.deepEqual(point,stationPoint(b.x,3.3,b.z));
    const [x,y,z]=stationPoint(b.x,1.8,b.z);
    assert.ok(visible.some(box=>box.containsPoint(new Vector3(x,y,z))));
    assert.ok(!visible.some(box=>box.containsPoint(new Vector3(x,52,z))));
  }
  assert.ok(visible.some(box=>box.min.z< -300));
  const before=new Box3().setFromObject(port);
  terminal.update(journey(134));
  scene.updateMatrixWorld();
  assert.ok(before.equals(new Box3().setFromObject(port)));
  assert.equal(yard.rotation.y,0);
});

test('the central hub and eight outer docks meet all 36 cables and clear the outbound paths',t=>{
  const scene=new Scene(),terminal=createStation(scene);
  t.after(()=>terminal.dispose());
  terminal.update(journey(80));
  scene.updateMatrixWorld();
  const m=new Matrix4(),aabb=new Box3(),body=new Box3(),guides=[],upper=[];
  const seats=[],tipY=dockedY+s1Guide.tipY;
  const gateZ=stationPoint(0,0,launchGate.z)[2];
  scene.getObjectByName('Orbital shipyard').traverse(o=>{
    if(!o.isInstancedMesh)return;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m);
      aabb.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld));
      if(Math.abs(aabb.min.y-tipY)<1e-4)seats.push(aabb.getCenter(new Vector3()));
      assert.ok(aabb.min.y>=collarY-1e-4,'the station must not duplicate the moving spans');
      if(aabb.min.y<collarY+1e-4)guides.push(aabb.clone());
      else if(aabb.max.y>yard.height+1)upper.push(aabb.clone());
      else body.union(aabb);
    }
  });
  assert.ok(body.max.y>=yard.height-1);
  assert.ok(body.max.x-body.min.x>1600 && body.max.z-body.min.z>1600);
  assert.equal(guides.length,4);
  assert.equal(upper.length,4+8*4);
  for(const x of [-s1Guide.xM,s1Guide.xM])for(const z of [-s1Guide.zM,s1Guide.zM]){
    const guide=guides.find(box=>box.containsPoint(new Vector3(x,collarY,z)));
    assert.ok(guide);
    assert.ok(upper.some(box=>box.containsPoint(new Vector3(x,guide.max.y,z))));
  }
  const lines=guides.concat(upper);
  for(const lane of fleet)for(const {x,z} of lane.guides){
    assert.ok(upper.some(box=>box.containsPoint(new Vector3(x,shoeY,z))));
    assert.ok(seats.some(p=>Math.hypot(x-p.x,z-p.z)<1e-4),lane.id+' drive must meet a socket');
    lines.push(new Box3(new Vector3(x,-8500,z),new Vector3(x,shoeY,z)).expandByScalar(radiusM));
  }
  for(const box of lines)box.expandByScalar(12);
  for(const b of berths)for(let i=200;i<=launchSec*50;i++){
    const p=launchPose(i/50,b);
    const v=new Vector3(...stationPoint(p.x,p.y,p.z));
    assert.ok(v.z<=gateZ && v.y<body.min.y-12);
    assert.ok(!lines.some(box=>box.containsPoint(v)));
  }
});
