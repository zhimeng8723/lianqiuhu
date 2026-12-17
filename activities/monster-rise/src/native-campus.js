import * as T from '../assets/three.module.js';

// The park owns the visible district. Only removals are sent back to it, so
// retrying or leaving the trial never mutates the shared campus buffers.
export class NativeCampus {
  constructor(view){
    this.view=view;
    this.direction=new T.Vector3();
    this.eye=new T.Vector3();
    this.rotation=new T.Quaternion();
    this.owners=new Map();
  }
  reset(world){
    this.owners.clear();
    this.removed=undefined;
    this.invalidate();
    for(const e of world.objects){
      if(e.campusBuilding===undefined&&e.kind!=='tree')continue;
      const key=this.view.partKey(e.kind==='tree'?'t':'b',e.x,e.z);
      if(e.kind==='tree'&&!this.view.trees.has(key))continue;
      this.owners.set(e.id,{entity:e,key});
      if(e.destroyed)(this.removed??=new Set()).add(key);
    }
  }
  update(events){
    let changed;
    for(const event of events){
      if(event.type!=='destroy'&&event.type!=='regrowth')continue;
      const owner=this.owners.get(event.id);
      if(!owner)continue;
      const {entity,key}=owner;
      if(!!(changed??this.removed)?.has(key)===entity.destroyed)continue;
      changed??=new Set(this.removed);
      if(entity.destroyed)changed.add(key);else changed.delete(key);
    }
    if(changed)this.removed=changed.size?changed:undefined;
  }
  invalidate(){this.lastDraw=-Infinity;}
  draw(camera,canvas,now){
    // Keep water and district animation alive at rest. Never reuse a frame
    // after camera movement, recoil, a resize, or a change to the world.
    if(now-this.lastDraw<1/24&&this.previous===this.removed&&this.fov===camera.fov&&
        this.eye.equals(camera.position)&&this.rotation.equals(camera.quaternion))return;
    this.lastDraw=now;this.fov=camera.fov;this.previous=this.removed;
    this.eye.copy(camera.position);this.rotation.copy(camera.quaternion);
    const d=camera.getWorldDirection(this.direction);
    const view=this.view.draw({
      eye:camera.position.toArray(),yaw:Math.atan2(d.x,-d.z),pitch:Math.atan2(d.y,Math.hypot(d.x,d.z)),
      zoom:camera.projectionMatrix.elements[5]/(canvas.width<canvas.height?1.46:1.79),
      near:.1,removedParts:this.removed
    });
    camera.aspect=view.width/view.height;
    camera.near=view.near;camera.far=view.sightFar;
    camera.updateProjectionMatrix();
  }
}
