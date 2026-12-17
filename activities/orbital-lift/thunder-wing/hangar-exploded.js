import {setArmorLatchOpen} from './hangar-assembly.js?v=assembly-inspection-1';

const ROOT_NAME='hangar-equipment';
const SLOTS=new Set(['main','missile','armor','engine']);
const DURATION=.65;
const clamp01=value=>Math.max(0,Math.min(1,value));
const smooth=value=>value*value*(3-2*value);

/** A reversible inspection pose. Equipment and aircraft resources stay owned by the model. */
export function createExplodedViewController({THREE,model,reducedMotion=false}) {
  let root=null,items=[],progress=0,target=false,disposed=false;
  const guides=new THREE.Group();
  guides.name='hangar-exploded-guides';guides.userData.ownedHardpoint=true;guides.visible=false;
  const material=new THREE.LineBasicMaterial({color:0x86c9da,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
  const inverse=new THREE.Matrix4(),rootToModel=new THREE.Matrix4(),start=new THREE.Vector3(),end=new THREE.Vector3();
  model.add(guides);

  function restore(item) {
    item.group.position.copy(item.position);item.group.quaternion.copy(item.quaternion);
    item.group.scale.copy(item.scale);item.group.visible=item.visible;
    for(const flame of item.flames)flame.object.visible=flame.visible;
  }
  function clearGuides() {
    for(const item of items){item.line.removeFromParent();item.line.geometry.dispose();}
    items=[];
  }
  function direction(slot,position) {
    const side=Math.sign(position.x)||1;
    if(slot==='engine')return new THREE.Vector3(0,0,-24);
    if(slot==='armor')return new THREE.Vector3(0,20,0);
    if(slot==='missile')return new THREE.Vector3(side*16,-6,0);
    return new THREE.Vector3(side*4,2,18);
  }
  function capture() {
    clearGuides();
    root=model.children.find(child=>child.name===ROOT_NAME&&child.userData.ownedEquipment)||null;
    if(!root)return;
    for(const group of root.children) {
      const slot=group.userData.slot;
      if(!group.isGroup||!SLOTS.has(slot))continue;
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(6),3));
      const line=new THREE.Line(geometry,material);
      line.name=`${group.name}-exploded-guide`;
      line.userData={ownedHardpoint:true,hardpointSlot:slot};line.raycast=()=>{};line.frustumCulled=false;
      guides.add(line);
      const flames=[];
      if(slot==='engine')group.traverse(object=>{
        const name=`${object.name||''} ${object.userData.equipmentPart||''}`;
        if(/plume|exhaust-core/.test(name))flames.push({object,visible:object.visible});
      });
      items.push({group,position:group.position.clone(),quaternion:group.quaternion.clone(),scale:group.scale.clone(),visible:group.visible,direction:direction(slot,group.position),flames,line});
    }
  }
  function render() {
    const amount=smooth(progress);
    for(const item of items) {
      if(amount===0)restore(item);
      else {
        item.group.position.copy(item.position).addScaledVector(item.direction,amount);
        item.group.quaternion.copy(item.quaternion);item.group.scale.copy(item.scale);item.group.visible=item.visible;
        for(const flame of item.flames)flame.object.visible=false;
      }
    }
    setArmorLatchOpen(model,amount);
    model.userData.explodedAmount=amount;
    guides.visible=amount>0;
    material.opacity=.45*amount;
    model.updateWorldMatrix(true,true);
    if(!root)return;
    inverse.copy(model.matrixWorld).invert();rootToModel.multiplyMatrices(inverse,root.matrixWorld);
    for(const item of items) {
      start.copy(item.position).applyMatrix4(rootToModel);end.copy(item.group.position).applyMatrix4(rootToModel);
      const attribute=item.line.geometry.getAttribute('position');
      attribute.setXYZ(0,start.x,start.y,start.z);attribute.setXYZ(1,end.x,end.y,end.z);attribute.needsUpdate=true;
      item.line.visible=item.visible&&amount>0;
    }
  }
  capture();render();

  return {
    setExpanded(value) {
      if(disposed)return false;
      const next=Boolean(value);
      if(next===target)return false;
      // A completed swap can replace module identities while this view is closed.
      if(next&&progress===0)capture();
      target=next;
      if(reducedMotion)progress=target?1:0;
      render();return true;
    },
    update(dt) {
      if(disposed||!Number.isFinite(dt)||dt<0)return;
      const next=target?1:0;
      if(progress===next)return;
      progress=clamp01(progress+(target?1:-1)*dt/DURATION);render();
    },
    finish() {
      if(disposed||progress===(target?1:0))return false;
      progress=target?1:0;render();return true;
    },
    collapse() {
      if(disposed)return;
      target=false;progress=0;render();
    },
    dispose() {
      if(disposed)return;
      target=false;progress=0;render();disposed=true;
      clearGuides();guides.removeFromParent();material.dispose();
      delete model.userData.explodedAmount;root=null;
    },
    get expanded(){return target;},
    get busy(){return !disposed&&progress!==(target?1:0);},
    get amount(){return smooth(progress);},
  };
}
