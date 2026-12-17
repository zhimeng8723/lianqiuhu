const test=require('node:test');
const assert=require('node:assert/strict');
const {Scene,Group,PerspectiveCamera,Matrix4,Vector3,Mesh,InstancedMesh,BoxGeometry,MeshBasicMaterial}=require('../floor-battle/vendor/three.module.min.js');
const {fleet,anchorM,parkedM,shoeY,dockedY,carHeight}=require('./fleet-plan.js');
const {buildFreightBase}=require('./freight-car.js');
const {createFleet}=require('./fleet.js');
const {s1Guide}=require('./guide-frame.js');
const {SpaceCar}=require('./space-car.js');
const {LaunchSite}=require('./launch-site.js');
const {journey}=require('./flight.js');

test('eight freight cars share 32 distinct deck anchors and moving drive axes',t=>{
  assert.deepEqual(fleet.map(l=>l.id),['S2','S3','S4','S5','S6','S7','S8','S9']);
  assert.deepEqual([0,1,2].map(i=>fleet.filter(l=>l.tower===i).length),[3,3,2]);
  const site=LaunchSite.create(),[cx,cz]=site.anchor,anchors=[],drives=[],seats=[];
  buildFreightBase({box(){},beam(a,b){if(Math.abs(b[1]-site.floor-parkedM+s1Guide.tipY)<1e-6)seats.push(b);}},
    {box(){},quad(){},beam(a,b,r){
      if(b[1]-a[1]>1000)anchors.push([a,b]);
      if(r===.852)drives.push(a);
    }},site);
  assert.equal(anchors.length,32);
  assert.equal(drives.length,32);
  assert.equal(seats.length,32);
  assert.equal(new Set(anchors.map(([a])=>a.join())).size,32);
  const scene=new Scene(),camera=new PerspectiveCamera(),traffic=createFleet(scene,new Group());
  t.after(()=>traffic.dispose());
  const wires=scene.getObjectByName('Freight lifts').children.find(o=>o.isInstancedMesh);
  assert.equal(wires.count,32);
  const matrix=new Matrix4();
  for(const sec of [0,18,57.99,58,58.47,71,80,58.47,0]){
    const shot=journey(sec);
    traffic.update(shot,camera);
    scene.updateMatrixWorld();
    let i=0;
    for(const lane of fleet){
      const car=scene.getObjectByName(lane.id);
      const h=car.position.y;
      if(sec===0)assert.equal(h,parkedM-6.2);
      if(sec>=71)assert.equal(h,dockedY);
      for(const {u,v} of lane.guides){
        const [bottom,top]=anchors[i];
        wires.getMatrixAt(i++,matrix);
        matrix.premultiply(wires.matrixWorld);
        const low=new Vector3(0,-.5,0).applyMatrix4(matrix);
        const high=new Vector3(0,.5,0).applyMatrix4(matrix);
        const centre=car.localToWorld(new Vector3(u,0,v));
        assert.ok(Math.hypot(centre.x-low.x,centre.z-low.z)<.0001);
        assert.ok(low.y<=h-5+.0001 && high.y>=h+5);
        if(sec===0){
          const [x,y,z]=bottom;
          for(const bank of [drives,seats]){
            assert.ok(bank.some(([u,,v])=>Math.hypot(x-u,z-v)<1e-6));
          }
          assert.equal(y,site.floor+anchorM);
          assert.ok(low.distanceTo(new Vector3(cx-x,anchorM-6.2,cz-z))<.0001);
          assert.ok(site.blocked(x,z,site.floor+500));
          assert.equal(top[0],x);assert.equal(top[2],z);
        }
        if(sec>=58)assert.ok(Math.abs(high.y-shot.stationDistanceM-shoeY)<.0001);
      }
    }
  }
});

test('parked cars use the S1 model facing the same direction as in flight',t=>{
  const site=LaunchSite.create();
  const calls=t.mock.method(SpaceCar,'build');
  buildFreightBase({box(){},beam(){}},{box(){},beam(){},quad(){}},site);
  assert.equal(calls.mock.callCount(),8);
  for(const [i,lane] of fleet.entries()){
    const [,centre,height,yaw,options]=calls.mock.calls[i].arguments;
    assert.deepEqual(centre,[site.anchor[0]-lane.x,site.anchor[1]-lane.z]);
    assert.equal(height,site.floor+parkedM);
    assert.equal(yaw,-Math.PI/2-lane.angle);
    assert.equal(options.includeGuides,false);
  }
});

test('all eight climbing cars retain the full S1 meshes, materials and animated lights',()=>{
  const scene=new Scene(),camera=new PerspectiveCamera(45,1,.1,1000),cabin=new Group();
  const body=new InstancedMesh(new BoxGeometry(),new MeshBasicMaterial(),2);
  body.setMatrixAt(1,new Matrix4().makeTranslation(6.2,1.73,1.55));
  body.castShadow=true;
  const light=new Mesh(new BoxGeometry(),new MeshBasicMaterial());
  cabin.add(body,light);
  scene.add(cabin);
  const traffic=createFleet(scene,cabin);
  const shot=journey(34.65);
  let released=0;
  for(const lane of fleet){
    const car=scene.getObjectByName(lane.id);
    camera.lookAt(lane.x,carHeight(lane,shot),lane.z);
    traffic.update(shot,camera);
    assert.equal(car.visible,true);
    const front=car.getWorldDirection(new Vector3());
    assert.ok(front.dot(new Vector3(-lane.x,0,-lane.z).normalize())>.99);
    assert.equal(car.children.length,cabin.children.length);
    for(const [i,part] of car.children.entries()){
      const source=cabin.children[i];
      assert.notEqual(part,source);
      assert.equal(part.geometry,source.geometry);
      assert.equal(part.material,source.material);
      assert.equal(part.castShadow,false);
    }
    assert.deepEqual(car.children[0].instanceMatrix.array,body.instanceMatrix.array);
    car.children[0].addEventListener('dispose',()=>released++);
    camera.lookAt(-lane.x,0,-lane.z);
    traffic.update(shot,camera);
    assert.equal(car.visible,false);
  }
  for(const item of [body,body.geometry,body.material,light.geometry,light.material]){
    item.addEventListener('dispose',()=>assert.fail('S1 owns this resource'));
  }
  traffic.dispose();
  assert.equal(released,8);
  assert.equal(body.castShadow,true);
  assert.deepEqual(scene.children,[cabin]);
});

test('staggered departures never reverse or overshoot a tower on the way up',()=>{
  const previous=fleet.map(()=>parkedM-6.2);
  for(let frame=0;frame<=72*30;frame++){
    const shot=journey(frame/30);
    for(const [i,lane] of fleet.entries()){
      const y=carHeight(lane,shot);
      const height=shot.altitudeKm*1000+y;
      assert.ok(height>=previous[i]-1e-6 && y<=shot.stationDistanceM+dockedY);
      previous[i]=height;
    }
  }
  assert.equal(new Set(fleet.map(l=>carHeight(l,journey(58)))).size,8);
});
