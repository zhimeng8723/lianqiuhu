const test=require('node:test');
const assert=require('node:assert/strict');
const {durationSec,altitudeMeters,journey}=require('./flight.js');
const {orbitalCenter,planetLens}=require('./planet.js');
const {transferSec}=require('./watch.js');
const {tracking,ridePose,campusCamera}=require('./tracking.js');

test('the low altitude readout identifies the launch site',()=>{
  assert.equal(journey(8).phase,'俯瞰发射场');
});

test('the native lens tracks the same moving cabin and four cable axes, including portrait and drag',()=>{
  const fs=require('node:fs'),vm=require('node:vm');
  const render=vm.runInNewContext(fs.readFileSync(require.resolve('../../assets/render-settings.js'),'utf8')+';LakeRender');
  const anchor=[67.08,153.08],floor=6.23,yaw=-1.293;
  const s=Math.sin(yaw),c=Math.cos(yaw);
  const door=[anchor[0]+10.4*c,anchor[1]+10.4*s];
  for(const aspect of [.46,1,16/9,2.2])for(const yawRad of [-.52,0,.52]){
    for(let t=0;t<19;t+=.25){
      const shot={...journey(t),yawRad,pitchRad:.31};
      const path=ridePose(shot,aspect);
      const cam=campusCamera(anchor,door,floor,shot,path,aspect);
      const v=render.view(cam,aspect*1000,1000);
      assert.ok(v.eye[1]>floor+1.5);
      assert.ok(path.bank===0);
      assert.ok(Math.abs(v.fy-1/path.tanHalfFov)<1e-12);
      for(const u of [-6.2,0,6.2])for(const z of [-1.55,0,1.55]){
        const relative=[anchor[0]+s*u+c*z-v.eye[0],floor+6.2+1000*shot.altitudeKm-v.eye[1],anchor[1]-c*u+s*z-v.eye[2]];
        const side=u*Math.cos(path.azimuth)-z*Math.sin(path.azimuth);
        const along=u*Math.sin(path.azimuth)+z*Math.cos(path.azimuth);
        const range=Math.hypot(...path.eye.map((x,i)=>x-path.focus[i]));
        const depth=range-along*Math.cos(path.elevation)+path.focus[1]*Math.sin(path.elevation);
        assert.ok(Math.abs(render.dot(relative,v.forward)-depth)<1e-9);
        assert.ok(Math.abs(render.dot(relative,v.right)-side)<1e-9);
        assert.ok(Math.abs(render.dot(relative,v.up)+along*Math.sin(path.elevation)+path.focus[1]*Math.cos(path.elevation))<1e-9);
      }
    }
  }
});

test('lift departs from rest, climbs continuously and eases into the observation point',()=>{
  assert.equal(altitudeMeters(2),0);
  let prior=0;
  for(let frame=0;frame<=durationSec*60;frame++){
    const time=frame/60;
    const h=altitudeMeters(time);
    assert.ok(h>=prior);
    const {cloud,planet}=journey(time);
    assert.ok(planet>=0&&cloud>=planet&&cloud<=1);
    prior=h;
  }
  assert.equal(prior,35786000);
  assert.equal(altitudeMeters(71),prior);
  assert.ok(Math.abs(altitudeMeters(34)-80000)<1e-6);
});

test('station-relative braking reaches contact before mechanical lock, including backwards seeks',()=>{
  const times=[58,61,63,65,67,69,71,72,75,80];
  const frames=times.map(journey);
  assert.deepEqual(frames.map(s=>s.stationDistanceM),[520,157,60,19,4,.48,0,0,0,0]);
  assert.equal(frames[6].lock,0);
  assert.equal(frames[7].capture,1);
  assert.equal(frames[8].lock,1);
  assert.equal(frames[9].phase,'对接完成');
  assert.deepEqual(times.slice().reverse().map(journey).reverse(),frames);
  for(let i=0;i<=1320;i++){
    const shot=journey(58+i/60);
    assert.ok(Math.abs(shot.altitudeKm*1000+shot.stationDistanceM-35786000)<1e-6);
    if(shot.lock>0)assert.ok(shot.capture===1 && shot.stationDistanceM===0);
    for(const aspect of [.5,1,16/9,2.4]){
      const pose=ridePose(shot,aspect);
      assert.ok(pose.eye.every(Number.isFinite));
      if(shot.timeSec>=72 && shot.timeSec<transferSec){
        // The airlock close-up dollies towards the long face of the cabin.
        // Check clearance along its normal even at the limits of manual look.
        for(const yawRad of [-Math.PI,Math.PI])for(const pitchRad of [-1.3,1.3]){
          const {eye}=ridePose({...shot,yawRad,pitchRad},aspect);
          assert.ok(eye[2]>6 && eye[1]>2.43);
        }
      }else assert.ok(Math.hypot(...pose.eye)>9);
      assert.ok(Math.hypot(pose.eye[0]-6.2,pose.eye[2]-1.55)>1);
    }
  }
});

test('tracking moves from the truss to the roof, along the glazing and into the orbital wide shot',()=>{
  for(const aspect of [.55,1,16/9,2.4]){
    const view=t=>tracking(t,aspect,orbitalCenter(t,aspect));
    assert.ok(view(0).elevation<0);
    assert.ok(view(16).elevation>.6);
    assert.ok(view(26.5).distance<view(23).distance/5);
    assert.ok(view(35).distance>view(30).distance*2);
    for(let t=50;t<57.5;t+=.05){
      const v=view(t);
      const offset=.5/Math.tan(43*Math.PI/360)/Math.tan(v.elevation);
      const shot=journey(t);
      const lens=planetLens({...shot,pose:ridePose(shot,aspect)},aspect);
      const globe=.5*Math.tan(lens.tiltRad)/lens.tanHalfFov;
      assert.ok(Math.abs(v.x-Math.sin(v.bank)*offset/aspect-(lens.x-Math.sin(lens.bank)*globe/aspect))<1e-6);
      assert.ok(Math.abs(v.y+Math.cos(v.bank)*offset-(lens.y+Math.cos(lens.bank)*globe))<1e-6);
    }
  }
});

test('the camera follows one smooth path through approach, contact and lock',()=>{
  for(const aspect of [.55,1,16/9,2.4]){
    let prior=ridePose(journey(52),aspect);
    for(let frame=52*60+1;frame<transferSec*60;frame++){
      const pose=ridePose(journey(frame/60),aspect);
      for(const key of ['azimuth','elevation','bank','x','y'])assert.ok(Math.abs(pose[key]-prior[key])<.024,key);
      assert.ok(Math.abs(Math.log(pose.distance/prior.distance))<.03);
      assert.ok(Math.hypot(...pose.eye.map((v,i)=>v-prior.eye[i]))/pose.distance<.05);
      prior=pose;
    }
  }
});

test('screen speed, acceleration and tower travel stay in phase after a seek',()=>{
  const dt=.0001;
  let prior=0;
  for(let t=2.01;t<18;t+=.025){
    const {speedMps,accelerationMps2}=journey(t);
    assert.ok(speedMps>=prior && accelerationMps2>0);
    assert.ok(Math.abs(speedMps-(altitudeMeters(t+dt)-altitudeMeters(t-dt))/(2*dt))<.0001);
    assert.ok(Math.abs(accelerationMps2-(journey(t+dt).speedMps-journey(t-dt).speedMps)/(2*dt))<.0001);
    prior=speedMps;
  }
  for(const t of [70.99,58,57.4,42,31,17,0,75,100,39]){
    const s=journey(t);
    assert.ok(s.speedMps>=0 && Number.isFinite(s.accelerationMps2));
    assert.equal(s.altitudeKm,.001*altitudeMeters(t));
    assert.deepEqual(journey(t),s);
  }
  assert.equal(journey(58).speedMps,155);
  assert.equal(journey(71).speedMps,0);
  assert.ok(journey(16).speedMps>240);
  assert.ok(ridePose(journey(11),1.77).tanHalfFov>ridePose({...journey(11),reducedMotion:true},1.77).tanHalfFov);
});

test('the ascent camera clears both 960 m guides even when looking around',()=>{
  const {hitsGuide}=require('./guide-frame.js');
  for(const aspect of [.55,1,16/9,2.4])for(const yawRad of [-.52,0,.52])for(const pitchRad of [-.31,.31]){
    for(let t=7;t<=17;t+=.025){
      const shot={...journey(t),yawRad,pitchRad};
      const {eye:[x,y,z]}=ridePose(shot,aspect);
      assert.ok(!hitsGuide(x,y+6.2+shot.altitudeKm*1000,z,.25),[aspect,t,x,y,z].join('/'));
    }
  }
});
