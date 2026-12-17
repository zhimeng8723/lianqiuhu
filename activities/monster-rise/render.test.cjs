const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {gunzipSync}=require('node:zlib');

const manifest=require('./assets/campus.json');
const payload=gunzipSync(readFileSync(require.resolve('./assets/campus.bin.gz')));
const bytes=payload.buffer.slice(payload.byteOffset,payload.byteOffset+payload.byteLength);
const level={center:[27.95,16.34],axis:[.46224,-.88675],yaw:2.661};
let T,index,world,renderProfile,CampusLandscape,Effects;
test.before(async()=>{
  T=await import('./assets/three.module.js');
  ({renderProfile}=await import('./src/render-config.js'));
  ({CampusLandscape}=await import('./src/campus-scene.js'));
  ({Effects}=await import('./src/effects.js'));
  const {indexCampus}=await import('./src/campus-index.js');
  const {installCampus,createWorld}=await import('./src/campus-world.js');
  index=indexCampus(manifest,bytes,installCampus(manifest,bytes,level));
  world=createWorld(2026);
});

test('auto uses the effective tier and preserves the active park distance on either pointer type',()=>{
  for(const mobile of [true,false]){
    for(const view of [100,200,500,3400]){
      const profiles=['low','balanced','high','ray'].map(level=>renderProfile({level,mode:level},view,mobile));
      for(const [i,p] of profiles.entries()){
        assert.equal(p.view,view);
        assert.ok(p.detail<=p.props&&p.props<=view&&p.scenery<=view);
        assert.equal(p.shards,!mobile&&p.level==='ray'?640:0);
        assert.equal(p.debris,(mobile?[0,0,32,0]:[32,80,100,120])[i]);
        if(i)assert.ok(p.shadow>profiles[i-1].shadow);
      }
      const auto=renderProfile({level:'high',mode:'auto'},view,mobile);
      assert.equal(auto.shadow,profiles[2].shadow);
      assert.equal(auto.label,'自动 · 高画质 · '+(view===3400?'全景':view+' 米'));
    }
    assert.equal(renderProfile(undefined,undefined,mobile).level,'balanced');
  }
});

test('the spatial index preserves every source face once and keeps the packed colors',async()=>{
  const {decodeCampusMeshes}=await import('./src/campus-data.js');
  const {maxX,minX,maxZ,minZ}=manifest.bounds;
  const start=(maxX-minX+1)*(maxZ-minZ+1)*2;
  const seen=new Uint8Array((bytes.byteLength-start)/21);
  for(const chunk of index.chunks){
    for(const offset of chunk.offsets)seen[(offset-start)/21]++;
  }
  assert.ok(seen.every(n=>n===1));
  const meshes=new Map(),building=world.landmark.campusBuilding;
  decodeCampusMeshes(manifest,bytes,start,meshes,key=>key==='building/'+building);
  const original=meshes.get('building/'+building);
  const parts=index.chunks.filter(c=>c.building===building);
  const first=parts.sort((a,b)=>a.offsets[0]-b.offsets[0])[0];
  const decoded=index.decode(first);
  for(const key of ['position','color']){
    assert.deepEqual(decoded.attributes[key].array.slice(0,9),original.attributes[key].array.slice(0,9));
  }
});

test('streaming limits uploads and evicts old geometry without undoing building damage',()=>{
  const b={...world.landmark},scene=new T.Scene();
  const profile=renderProfile({level:'ray'},100);
  const landscape=new CampusLandscape(scene,{objects:world.objects.map(e=>e===world.landmark?b:e)},profile,index);
  const view={frustum:{intersectsSphere:()=>true},player:{x:b.x,z:b.z}};
  const parts=landscape.parts.filter(p=>p.block?.entity===b);
  assert.equal(scene.children.length,0);
  landscape.update(view,0);
  const count=landscape.parts.reduce((n,p)=>n+(p.mesh?p.chunk.offsets.length:0),0);
  assert.ok(count>0&&count<=profile.triangleBudget);
  for(let i=0;i<20;i++)landscape.update(view,i/60);
  assert.ok(scene.children.length<index.chunks.length/2);
  const base=parts.find(p=>!p.chunk.detail);
  assert.equal(base.mesh.geometry,base.base);
  assert.ok(base.sections.attributes.position.count>base.base.attributes.position.count);
  b.state=3;b.destroyed=true;
  landscape.impact({id:b.id,type:'destroy',dx:0,dz:1},1);
  landscape.update(view,1.2);
  assert.equal(base.mesh.geometry,base.sections);
  const section=base.sections.attributes.section;
  for(let i=0;i<section.count;i+=3){
    assert.equal(section.getW(i),section.getW(i+1));
    assert.equal(section.getW(i),section.getW(i+2));
  }
  let freed=false;
  base.sections.addEventListener('dispose',()=>{freed=true;});
  view.player.x+=700;
  landscape.update(view,2);
  assert.equal(base.mesh,null);assert.ok(freed);
  view.player.x=b.x;
  for(let i=0;i<5;i++)landscape.update(view,4);
  base.mesh.onBeforeRender(null,scene,null,base.mesh.geometry,base.mesh.material);
  assert.equal(base.mesh.material.uniforms.fall.value.z,1);
  landscape.dispose();
  assert.equal(scene.children.length,0);
});

test('facade hits and bouncing slabs respect terrain, hit stop and fixed pool capacity',async()=>{
  const {facadeContact,fractureBuilding,stepShard}=await import('./src/collapse.js');
  const {Pool}=await import('./src/pool.js');
  const b={...world.landmark,x:0,z:0,y:5,footprint:[[-10,-5],[10,-5],[10,5],[-10,5]]};
  const hit=facadeContact(b,{x:3,z:7});
  assert.deepEqual(hit,{x:3,z:5});
  const pool=new Pool(12);
  fractureBuilding(pool,b,hit,{dx:0,dz:-1});
  assert.equal(pool.active.length,12);
  const shard=pool.items[0],copy={...shard};
  stepShard(shard,0,()=>6);
  assert.deepEqual(shard,copy);
  for(let i=0;i<270;i++)stepShard(shard,1/60,()=>6);
  assert.ok(shard.resting&&shard.bounces>0);
  assert.equal(shard.y,6+shard.depth*.5);
});

test('desktop ray hits fan out from the facing wall with fewer shards at a distance',async()=>{
  const {ShardPool,buildingImpact,fractureBuilding,stepShard}=await import('./src/collapse.js');
  const b={...world.landmark,x:0,z:0,y:0,footprint:[[-10,-5],[10,-5],[10,5],[-10,5]]};
  const hit=buildingImpact(b,{x:3,z:12,stage:3});
  const burst=(distance=hit.distance)=>{
    const p=renderProfile({level:'ray'},200),pool=new ShardPool(p.shards,p.shardDensity);
    fractureBuilding(pool,b,{...hit,distance},{type:'hit',dx:0,dz:-1});
    return pool.active;
  };
  const near=burst(),middle=burst(27);
  assert.deepEqual(near,burst());
  assert.ok(middle.length<near.length&&burst(35).length<middle.length);
  for(const pieces of [near,middle]){
    assert.ok(pieces.some(p=>p.glass)&&pieces.some(p=>!p.glass));
    assert.ok(pieces.every(p=>p.vz>0&&p.z===hit.z));
    const sample=pieces.find(p=>p.vy>10),copy={...sample};
    stepShard(sample,.2,()=>0);
    for(let i=0;i<12;i++)stepShard(copy,1/60,()=>0);
    for(const key of ['x','y','z','vx','vy','vz'])assert.ok(Math.abs(sample[key]-copy[key])<1e-8);
    for(const p of pieces)if(p!==sample)stepShard(p,.2,()=>0);
    assert.ok(pieces.some(p=>p.x<hit.x-3)&&pieces.some(p=>p.x>hit.x+3));
    assert.ok(pieces.some(p=>p.y>hit.y+2)&&pieces.some(p=>p.y<hit.y-1));
  }
});

test('the landing lifts nearby rubble and a full pool still responds to a new strike',async()=>{
  const {ShardPool,scatterLanding,fractureBuilding}=await import('./src/collapse.js');
  const pool=new ShardPool(120);
  const settled=x=>Object.assign(pool.acquire(),{x,y:0,z:0,vx:0,vy:0,vz:0,age:1,life:4,bounces:3,resting:true});
  const near=settled(2),far=settled(80);
  scatterLanding(pool,{x:0,y:0,z:0,size:4,radius:10,hit:{x:0,z:9},seed:12});
  assert.ok(near.vy>0&&near.vx>0&&!near.resting);
  assert.ok(far.resting&&far.vy===0);
  assert.ok(pool.active.length>2);
  const b=world.landmark;
  fractureBuilding(pool,b,{x:0,y:5,z:10,yaw:0},{type:'destroy'});
  assert.equal(pool.active.length,pool.capacity);
  fractureBuilding(pool,b,{x:100,y:5,z:10,yaw:0},{type:'hit'});
  assert.ok(pool.active.some(p=>p.x>95&&!p.resting&&!p.bounces));
  assert.equal(pool.items.length,pool.capacity);
});

test('prop splinters and glass share the ray meshes, freeze on pause and disappear on reset',()=>{
  const player={x:0,z:0},view={player,test:()=>true};
  for(const mobile of [false,true]){
    const profile=renderProfile({level:'ray'},200,mobile);
    const scene=new T.Scene(),effects=new Effects(scene,profile),fx=effects.demolition;
    const e={id:3,x:1,y:1,z:0,height:1,fallYaw:.5};
    fx.breakProp({...e,kind:'crate'},player);
    effects.update(.05,view,profile);
    if(!mobile){assert.ok(fx.rubble.count>0);assert.equal(fx.glass.count,0);}
    fx.breakProp({...e,kind:'car'},player);
    effects.update(.05,view,profile);
    if(mobile){
      assert.equal(fx.rubble,undefined);assert.equal(fx.glass,undefined);
      assert.equal(fx.streaks.count,0);
      effects.dispose();assert.equal(scene.children.length,0);
      continue;
    }
    assert.ok(fx.glass.count>0&&fx.streaks.count>0);
    const matrices=fx.glass.instanceMatrix.array.slice();
    effects.update(0,view,profile);
    assert.deepEqual(fx.glass.instanceMatrix.array,matrices);
    effects.clear();
    assert.equal(fx.shards.active.length,0);
    for(const mesh of fx.meshes)assert.equal(mesh.count,0);
    effects.dispose();assert.equal(scene.children.length,0);
  }
});

test('touch only emits half-sized debris bursts on high, keeping dust, sparks and landing feedback',()=>{
  const b=world.landmark,player={x:b.x,z:b.z+14,stage:3};
  const view={player,test:()=>true};
  for(const level of ['low','balanced','high','ray']){
    const scene=new T.Scene(),profile=renderProfile({level,mode:'auto'},200,true);
    const effects=new Effects(scene,profile),fx=effects.demolition;
    const high=level==='high';
    assert.equal(!!effects.debrisMesh,high);
    assert.equal(fx.shards,undefined);
    fx.impact({type:'hit'},b,player,effects);
    assert.equal(effects.debris.active.length,high?2:0);
    assert.equal(effects.particles.active.length,12);
    effects.clear();
    fx.impact({type:'destroy'},b,player,effects);
    effects.update(.15,view,profile);
    assert.equal(effects.debrisMesh?.count??0,high?5:0);
    assert.equal(effects.particles.active.length,30);
    assert.ok(fx.dust.count>0&&fx.streaks.count>0);
    for(let i=0;i<10;i++)fx.impact({type:'destroy'},b,player,effects);
    assert.equal(effects.debris.active.length,high?32:0);
    effects.update(1,view,profile);
    assert.ok(fx.landingShake>0);
    effects.dispose();assert.equal(scene.children.length,0);
  }
});

test('chained collapses share bounded meshes, pause and expire without affecting gameplay',()=>{
  const b=world.landmark,player={x:b.x,z:b.z+14,stage:3};
  const view={player,test:()=>true};
  for(const level of ['low','balanced','high','ray']){
    const scene=new T.Scene(),profile=renderProfile({level},200);
    const effects=new Effects(scene,profile),fx=effects.demolition;
    const objects=scene.children.length,health=b.hp;
    for(let i=0;i<30;i++)fx.impact({type:'destroy',dx:0,dz:-1},b,player,effects);
    assert.equal(scene.children.length,objects);
    assert.equal(fx.shards?.active.length??0,profile.shards);
    assert.equal(fx.clouds.active.length,profile.clouds);
    assert.equal(fx.sparks.active.length,fx.sparks.capacity);
    assert.equal(effects.debris.active.length,profile.debris);
    effects.update(0,view,profile);
    assert.ok(fx.landings.active.length>0);
    for(let i=0;i<21;i++)effects.update(.05,view,profile);
    assert.equal(fx.landings.active.length,0);
    if(level==='ray')assert.ok(fx.rubble.count>0&&fx.glass.count>0);
    else {assert.equal(fx.rubble,undefined);assert.equal(fx.glass,undefined);}
    for(let i=0;i<100;i++)effects.update(.05,view,profile);
    assert.equal(fx.clouds.active.length,0);assert.equal(fx.rubble?.count??0,0);
    assert.equal(fx.glass?.count??0,0);
    assert.equal(fx.streaks.count,0);
    assert.equal(b.hp,health);
    effects.clear();effects.dispose();
    assert.equal(scene.children.length,0);
  }
});

test('a wall behind the monster keeps the camera outside its body',async()=>{
  const {CameraRig}=await import('./src/camera.js');
  const camera=new T.PerspectiveCamera(57,1,.1,200),rig=new CameraRig(camera);
  rig.yaw=0;
  const wall={kind:'building',x:0,z:-6,y:0,height:40,radius:4};
  const state={player:{x:0,y:1,z:0},world:{objects:[wall]},time:0};
  rig.update(state,12,.016);
  assert.ok(camera.position.distanceTo(rig.target)>=17);
  assert.ok(camera.position.z>-2);
  rig.kick(1,0,1);rig.update(state,12,.06);
  assert.ok(camera.fov>57);
  rig.reset();
  assert.equal(camera.fov,57);
});
