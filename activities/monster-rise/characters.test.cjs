const test=require('node:test');
const assert=require('node:assert/strict');

test('the four monster forms keep their heels down and open the jaw on contact',async()=>{
  const T=await import('./assets/three.module.js');
  const {createMonster}=await import('./src/models.js');
  const {animateMonster}=await import('./src/monster-animation.js');
  const {CLAW_MOTION}=await import('./src/attack-motion.js');
  for(const level of ['balanced','high'])for(let stage=0;stage<4;stage++){
    const monster=createMonster(stage,level),rig=monster.userData;
    const bounds=new T.Box3().setFromObject(monster,true);
    assert.ok(Math.abs(bounds.min.y)<1e-6);
    assert.ok(Math.abs(bounds.max.y-rig.baseHeight)<1e-6);
    const chin=new T.Vector3(0,0,.55);
    const jawHeight=()=>rig.head.worldToLocal(rig.jaw.localToWorld(chin.clone())).y;
    const closed=jawHeight();
    for(const tail of [0,2]){
      rig.tail.scale.set(1+.1*tail,1,1+.18*tail);
      animateMonster(rig,{stage,attackAnim:CLAW_MOTION.duration-CLAW_MOTION.contact,
        dashTime:0,skillAnim:0,upgrades:{tail}},1,0);
      monster.updateMatrixWorld(true);
      assert.ok(jawHeight()<closed-.15);
      assert.ok(Math.abs(bounds.setFromObject(rig.legs[0],true).min.y)<.01);
      assert.ok(bounds.setFromObject(rig.tail,true).min.y>=0);
    }
  }
});

test('batched guardian raises its fists, keeps its boots planted and recovers from a hit flash',async()=>{
  const T=await import('./assets/three.module.js');
  const {EnemyBatch}=await import('./src/batches.js');
  const {reactToEnemyHit}=await import('./src/enemy-feedback.js');
  const scene=new T.Scene(),batch=new EnemyBatch(scene);
  const guardian={id:1,kind:'guardian',x:0,y:0,z:0,yaw:0};
  const draw=time=>batch.update([guardian],time,{test:()=>true},100);
  function limbBox(name){
    const part=batch.templates.get('guardian').parts.find(p=>p.guardianLimb===name);
    const mesh=scene.children.find(node=>node.geometry===part.geometry);
    const matrix=new T.Matrix4();
    mesh.getMatrixAt(0,matrix);
    return new T.Box3().setFromBufferAttribute(mesh.geometry.attributes.position).applyMatrix4(matrix);
  }
  draw(0);
  const color=()=>new T.Color().fromArray(scene.children[0].instanceColor.array);
  const idle=color(),rest=limbBox('rightArm');
  guardian.guardianAttack={kind:'beam',at:0,duration:1};
  reactToEnemyHit(guardian,{amount:20},.4);
  draw(.4);
  assert.ok(limbBox('rightArm').max.z>rest.max.z+2);
  assert.ok(Math.abs(limbBox('leftLeg').min.y)<1e-5);
  assert.ok(color().r>idle.r);
  draw(1.2);
  assert.deepEqual(color(),idle);
  assert.ok(limbBox('rightArm').equals(rest));
  batch.instances.dispose();
});
