import * as T from '../floor-battle/vendor/three.module.min.js';

// Same twin leaves on both sides of the rotary joint. +Z faces the visitor.
// Geometry and materials belong to the enclosing deck's resource pool.
export function createLockDoor(parent,cube,paint,lamp){
  const frame=new T.Group(),leaves=[];
  frame.name='双向气闸';
  parent.add(frame);
  const ink=0x0b1724,alloy=0x7e91a0,trim=0xd8e2e6,orange=0xffb453,ice=0x89faff;
  const transform=new T.Object3D();
  function batch(group,build){
    const parts=new Map([[paint,[]],[lamp,[]]]);
    function part(x,y,z,w,h,d,color,lit=false,a=0){
      transform.position.set(x,y,z);
      transform.rotation.z=a;
      transform.scale.set(w,h,d);
      transform.updateMatrix();
      parts.get(lit?lamp:paint).push([transform.matrix.clone(),new T.Color(color)]);
    }
    build(part);
    for(const [mat,items] of parts){
      if(!items.length)continue;
      const mesh=new T.InstancedMesh(cube,mat,items.length);
      items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
      group.add(mesh);
    }
  }
  batch(frame,box=>{
    // The second seal stays shut while the near leaves retract.
    box(0,0,-3.34,3.5,3.5,.18,ink);
    for(let i=0;i<32;i++){
      const a=2*Math.PI*i/32;
      box(.95*Math.cos(a),.95*Math.sin(a),-3.14,.2,.195,.11,i%4?alloy:orange,i%4===0,a);
    }
    for(const s of [-1,1]){
      box(0,s*2,-.09,4.1,.7,.17,ink);
      box(s*1.81,0,-.09,.37,3.36,.17,ink);
      box(s*1.73,0,-1.66,.16,3.45,3.36,ink);
      box(0,s*1.73,-1.66,3.45,.16,3.36,ink);
      box(s*.42,0,-3.2,.79,1.39,.081,alloy);
      for(let j=0;j<4;j++){
        const z=-.2-j*.83;
        box(s*1.61,0,z,.123,3.23,.16,alloy);
        box(0,s*1.61,z,3.23,.123,.16,alloy);
        box(s*1.53,0,z,.045,2.37,.064,ice,true);
        box(0,s*1.54,z,1.79,.045,.064,ice,true);
      }
      box(s*1.83,0,.11,.23,3.58,.23,alloy);
      box(s*1.83,0,.24,.083,2.81,.06,orange,true);
      box(0,s*1.55,-.039,3.39,.052,.025,ice,true);
      box(s*1.56,0,-.039,.042,3.1,.025,ice,true);
    }
  });
  for(const s of [-1,1]){
    const leaf=new T.Group();
    leaves.push(leaf);frame.add(leaf);
    batch(leaf,box=>{
      box(s*.86,0,.044,1.71,3.38,.105,alloy);
      if(s<0)box(0,0,.108,.076,3.38,.022,ink);
      box(s*1.07,0,.11,.99,2.68,.055,ink);
      box(s*1.07,0,.15,.86,2.48,.042,0x374b5e);
      box(s*.105,0,.13,.068,3.26,.056,orange,true);
      for(const t of [-1,1]){
        box(s*.39,t*1.28,.126,.24,.12,.064,trim);
        for(let i=0;i<4;i++)box(s*1.08,t*(.8+i*.095),.19,.58,.038,.039,ink);
      }
      // Each half of the segmented status ring moves with its own leaf.
      for(let j=0;j<16;j++){
        const a=Math.PI*((j+.5)/16-.5);
        box(s*.58*Math.cos(a),.58*Math.sin(a),.207,.092,.103,.055,j%4?trim:ice,j%4===0,s*a);
      }
      for(const t of [-1,1])box(s*.32,t*.087,.222,.25,.064,.05,ice,true,-s*t*.71);
    });
  }
  return {frame,update(opening=0){
    leaves[0].position.x=-1.6*opening;
    leaves[1].position.x=1.6*opening;
  }};
}
