const EQUIPMENT_ROOT = 'hangar-equipment';
const SLOTS = new Set(['main','missile','armor','engine']);
const DURATION = 1.85;
const STAGGER = .07;
const clamp01 = value => Math.max(0,Math.min(1,value));
const smooth = value => {const t=clamp01(value);return t*t*(3-2*t);};

function resources(roots) {
  const geometries=new Set(),materials=new Set();
  for(const root of roots)root.traverse(object=>{
    if(object.geometry)geometries.add(object.geometry);
    for(const material of (Array.isArray(object.material)?object.material:[object.material]))if(material)materials.add(material);
  });
  return {geometries,materials};
}

function release(roots,keep={geometries:new Set(),materials:new Set()}) {
  const owned=resources(roots);
  for(const geometry of owned.geometries)if(!keep.geometries.has(geometry))geometry.dispose();
  for(const material of owned.materials)if(!keep.materials.has(material))material.dispose();
}

function pose(group) {
  return {group,position:group.position.clone(),quaternion:group.quaternion.clone(),scale:group.scale.clone(),visible:group.visible};
}

function restorePose(item) {
  item.group.position.copy(item.position);item.group.quaternion.copy(item.quaternion);item.group.scale.copy(item.scale);item.group.visible=item.visible;
}

/** Swing permanent hull catches from authored closed poses, never from the last frame. */
export function setArmorLatchOpen(model,amount) {
  const open=Number.isFinite(amount)?clamp01(amount):0;
  model?.traverse(object=>{
    const closed=object.userData.armorLatchClosedPose;
    if(!object.userData.armorLatch||!closed)return;
    object.position.fromArray(closed.position);object.quaternion.fromArray(closed.quaternion);object.scale.fromArray(closed.scale);
    object.rotateZ((object.userData.armorLatchOpenAngle||0)*open);
    object.userData.armorLatchOpen=open;
  });
}

// Only isolated animation materials are muted. Original nozzle materials and
// the exact visibility of both plume layers return on commit or rollback.
function enginePower(group) {
  const plumes=[],emitters=new Map();
  group.traverse(object=>{
    if(object.name.includes('plume'))plumes.push({object,visible:object.visible});
    if(object.name==='exhaust-core')for(const material of (Array.isArray(object.material)?object.material:[object.material])){
      if(material?.emissive&&!emitters.has(material))emitters.set(material,material.emissiveIntensity);
    }
  });
  return {
    mute(){for(const {object} of plumes)object.visible=false;for(const material of emitters.keys())material.emissiveIntensity=0;},
    restore(){for(const {object,visible} of plumes)object.visible=visible;for(const [material,intensity] of emitters)material.emissiveIntensity=intensity;},
  };
}

// Fade isolated material copies, even if a future equipment builder shares a
// material between slots. Original material bindings are restored at every exit.
function isolate(groups) {
  const copies=new Map(),bindings=[];
  const copy=material=>{
    if(!copies.has(material)){
      const clone=material.clone();clone.transparent=true;clone.depthWrite=false;
      copies.set(material,{material:clone,opacity:material.opacity});
    }
    return copies.get(material).material;
  };
  for(const group of groups)group.traverse(object=>{
    if(!object.material)return;
    bindings.push({object,material:object.material});
    object.material=Array.isArray(object.material)?object.material.map(copy):copy(object.material);
  });
  return {
    fade(factor){for(const {material,opacity} of copies.values())material.opacity=opacity*clamp01(factor);},
    restore(){for(const binding of bindings)binding.object.material=binding.material;},
    dispose(){for(const {material} of copies.values())material.dispose();copies.clear();bindings.length=0;},
  };
}

/** A slot swap owns the supplied equipment tree, but never its donor hull. */
export function createAssemblyController({THREE,model,onPhase=()=>{},onComplete=()=>{},reducedMotion=false}) {
  let operation=null,phase='idle',disposed=false;
  const tilt=new THREE.Quaternion(),euler=new THREE.Euler();

  function direction(slot,item) {
    const side=Math.sign(item.position.x)||1;
    if(slot==='engine')return new THREE.Vector3(0,0,-17);
    if(slot==='armor')return new THREE.Vector3(0,14,0);
    if(slot==='missile')return new THREE.Vector3(side*8,-12,2);
    return new THREE.Vector3(side*7,2,14);
  }
  function report(next,progress,phaseProgress=progress) {
    phase=next;
    onPhase({phase,slot:operation?.slot,progress:clamp01(progress),phaseProgress:clamp01(phaseProgress)});
  }
  function groupFade(item,factor) {
    item.surface.fade(factor);
  }
  function restoreMaterials(items) {for(const item of items)item.surface.restore();}
  function disposeCopies(items) {for(const item of items)item.surface.dispose();}

  function commit() {
    if(!operation)return false;
    const done=operation;
    for(const item of [...done.old,...done.incoming])item.power?.restore();
    restoreMaterials([...done.old,...done.incoming]);
    for(const item of done.incoming)restorePose(item);
    for(const item of done.old){restorePose(item);item.group.removeFromParent();}
    // The hull and other slots may reference a resource owned by the old slot.
    // Retain those live references rather than prematurely deleting GPU data.
    release(done.old.map(item=>item.group),resources([model]));
    disposeCopies([...done.old,...done.incoming]);
    done.root.userData.loadout={...done.root.userData.loadout,[done.slot]:done.itemId};
    done.root.userData.parts={...done.root.userData.parts,[done.slot]:done.partCount};
    if(done.slot==='armor')setArmorLatchOpen(model,0);
    model.updateWorldMatrix(true,true);
    report('complete',1,1);
    operation=null;
    onComplete();
    return true;
  }

  function render() {
    if(!operation)return;
    const current=operation,t=current.elapsed/(reducedMotion?.2/DURATION:1);
    if(t>=DURATION){commit();return;}
    let next='unlock',stageProgress=t/.22;
    if(t>=1.55){next='lock';stageProgress=(t-1.55)/.3;}
    else if(t>=.82){next='install';stageProgress=(t-.82)/.73;}
    else if(t>=.22){next='remove';stageProgress=(t-.22)/.6;}

    const mechanical=current.slot==='engine'||current.slot==='armor';
    if(current.slot==='armor')setArmorLatchOpen(model,reducedMotion?0:t<.22?smooth(t/.22):1-smooth((t-1.55)/.3));

    for(const [index,item] of current.old.entries()) {
      const delayed=t-(mechanical?0:index*STAGGER),unlocked=smooth(delayed/.22),out=smooth((delayed-.22)/.5);
      const distance=mechanical?out:.13*unlocked+.87*out;
      item.group.position.copy(item.position).addScaledVector(item.direction,reducedMotion?0:distance);
      item.group.scale.copy(item.scale).multiplyScalar(reducedMotion||mechanical?1:1-.12*out);
      tilt.setFromEuler(euler.set(.035*out,Math.sign(item.position.x)*.045*out,0));
      item.group.quaternion.copy(item.quaternion);if(!reducedMotion&&!mechanical)item.group.quaternion.multiply(tilt);
      item.group.visible=item.visible&&delayed<.72;
      groupFade(item,1-smooth((out-.4)/.6));
      item.power?.mute();
    }
    for(const [index,item] of current.incoming.entries()) {
      const delayed=t-(mechanical?0:index*STAGGER);
      // Most of the axial approach is brisk. The final tenth of the travel
      // uses a separate, slower seating stroke before the catches can close.
      const approach=mechanical?(delayed<1.26?.9*smooth((delayed-.82)/.44):.9+.1*smooth((delayed-1.26)/.29)):smooth((delayed-.82)/.66);
      item.group.visible=item.visible&&delayed>=.82;
      item.group.position.copy(item.position).addScaledVector(item.direction,reducedMotion?0:1-approach);
      item.group.scale.copy(item.scale).multiplyScalar(reducedMotion||mechanical?1:.94+.06*approach);
      tilt.setFromEuler(euler.set(.035*(1-approach),-Math.sign(item.position.x)*.045*(1-approach),0));
      item.group.quaternion.copy(item.quaternion);if(!reducedMotion&&!mechanical)item.group.quaternion.multiply(tilt);
      // The final short seating stroke reads as a physical latch instead of an
      // object suddenly replacing another at the exact same screen position.
      if(!reducedMotion&&!mechanical&&delayed>=1.48){
        const latch=clamp01((delayed-1.48)/.3);
        item.group.position.addScaledVector(item.direction,Math.sin(latch*Math.PI)*.018);
      }
      groupFade(item,smooth((delayed-.82)/.22));
      item.power?.mute();
    }
    model.updateWorldMatrix(true,true);
    report(next,current.elapsed/(reducedMotion?.2:DURATION),stageProgress);
  }

  return {
    start({slot,nextEquipment}={}) {
      if(disposed||operation||!SLOTS.has(slot)||!nextEquipment)return false;
      const root=model.children.find(child=>child.name===EQUIPMENT_ROOT&&child.userData.ownedEquipment);
      if(!root||root===nextEquipment)return false;
      const incoming=nextEquipment.children.filter(group=>group.userData.slot===slot);
      if(!incoming.length)return false;
      const old=root.children.filter(group=>group.userData.slot===slot);
      const itemId=nextEquipment.userData.loadout?.[slot],partCount=nextEquipment.userData.parts?.[slot]??0;
      nextEquipment.removeFromParent();
      for(const group of incoming){nextEquipment.remove(group);root.add(group);}
      // Accepted input is completely consumed: unused slots are immediately
      // released, while the selected slot is now owned by the current model.
      release([nextEquipment],resources([model]));nextEquipment.clear();
      const capture=groups=>groups.map(group=>{const item=pose(group);item.direction=direction(slot,item);item.surface=isolate([group]);if(slot==='engine')item.power=enginePower(group);return item;});
      const latches=[];
      if(slot==='armor')model.traverse(group=>{if(group.userData.armorLatch)latches.push({...pose(group),open:group.userData.armorLatchOpen});});
      operation={root,slot,itemId,partCount,elapsed:0,old:capture(old),incoming:capture(incoming),latches};
      render();
      return true;
    },
    update(dt) {if(operation&&Number.isFinite(dt)&&dt>=0){operation.elapsed+=dt;render();}},
    finish:commit,
    dispose() {
      if(disposed)return;
      disposed=true;
      if(operation){
        const cancelled=operation;
        for(const item of [...cancelled.old,...cancelled.incoming])item.power?.restore();
        restoreMaterials([...cancelled.old,...cancelled.incoming]);
        for(const item of cancelled.old)restorePose(item);
        for(const item of cancelled.incoming){restorePose(item);item.group.removeFromParent();}
        release(cancelled.incoming.map(item=>item.group),resources([model]));
        disposeCopies([...cancelled.old,...cancelled.incoming]);
        for(const item of cancelled.latches){restorePose(item);item.group.userData.armorLatchOpen=item.open;}
        operation=null;model.updateWorldMatrix(true,true);
      }
      phase='disposed';
    },
    get busy(){return Boolean(operation);},
    get phase(){return phase;},
  };
}
