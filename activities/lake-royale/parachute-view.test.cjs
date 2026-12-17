const {test}=require('node:test');
const assert=require('node:assert/strict');

test('parachute deploys once, tracks both hands through turns and disappears on touchdown',async()=>{
  const T=await import('../monster-rise/assets/three.module.js');
  const {SOLDIER_BONES}=await import('../cf-trial/soldier-model.js');
  const {createParachuteView}=await import('./parachute-view.js');
  const scene=new T.Scene(), view=createParachuteView(scene);
  try {
    const [wing,lines,pilot]=scene.children[0].children;
    const {bones}=pilot.children[0].skeleton;
    const matrix=new T.Matrix4(), width=new T.Vector3(), point=new T.Vector3(), position=lines.geometry.attributes.position;
    function glide(yaw,vx,opening=false) {
      view.begin(); view.glide(0,500,90,-260,yaw,vx,0,1/60,opening); view.end();
      for(const [side,hand] of [SOLDIER_BONES.WRIST_L,SOLDIER_BONES.WRIST_R].entries()) {
        const grip=new T.Vector3(0,-.06,0).applyMatrix4(bones[hand].matrixWorld);
        for(let i=0;i<3;i++) {
          const segment=side*6+i*2;
          assert.ok(grip.distanceTo(point.fromBufferAttribute(position,segment+1))<.001);
          assert.ok(point.fromBufferAttribute(position,segment).y>grip.y+0.7);
        }
      }
      wing.getMatrixAt(0,matrix);
      return width.setFromMatrixColumn(matrix,0).length();
    }
    assert.ok(glide(3.13,0,true)<.3);
    for(let frame=0;frame<45;frame++) glide(3.13,0,frame<6);
    assert.ok(glide(3.13,0)>.99);
    assert.ok(glide(-3.13,-25)>.99);
    assert.ok(Math.abs(pilot.rotation.y+3.13)<.05);
    view.begin(); view.end();
    assert.equal(pilot.visible,false);
    assert.equal(wing.count,0);
    assert.equal(lines.geometry.drawRange.count,0);
    assert.ok(glide(0,0,true)<.3);
  } finally {
    view.dispose();
  }
  assert.equal(scene.children.length,0);
});

test('glide camera keeps both the pilot and the whole canopy visible while looking down or up',async()=>{
  const T=await import('../monster-rise/assets/three.module.js');
  const {PARACHUTE_MAX_NEAR,frameParachute}=await import('./parachute-view.js');
  const {MAX_PITCH}=await import('./rifle.js');
  const camera=new T.PerspectiveCamera(66,1,PARACHUTE_MAX_NEAR,300), point=new T.Vector3();
  for(const aspect of [16/9,9/16,390/844]) {
    camera.aspect=aspect; camera.updateProjectionMatrix();
    for(const pitch of [-MAX_PITCH,0,MAX_PITCH]) {
      frameParachute(camera,100,80,40,0,pitch,aspect);
      camera.updateMatrixWorld();
      for(const [x,y,z] of [[-2.9,3.7,0],[2.9,3.7,0],[0,4.2,-1],[-.35,0,-.25],[.35,0,-.25]]) {
        point.set(100+x,80+y,40+z).project(camera);
        assert.ok(Math.abs(point.x)<.99 && Math.abs(point.y)<.99 && Math.abs(point.z)<1,`cropped at aspect ${aspect}, pitch ${pitch}`);
      }
    }
  }
});
