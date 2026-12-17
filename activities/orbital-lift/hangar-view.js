import * as T from '../floor-battle/vendor/three.module.min.js';
import {buildHall} from './hangar-hall.js';
import {buildShips} from './hangar-ships.js';
import {buildOrbit} from './hangar-orbit.js';
import {berths,eyeHeight,berthPoint} from './hangar-plan.js';
import {launchPose,launchCamera} from './wing-flight.js';
import {clamp,ease} from './flight.js?v=drive-1';

function pickVolumes(){
  const boxes=[];
  for(const berth of berths){
    const inverse=new T.Matrix4().makeRotationY(berth.yawRad).setPosition(berth.x,0,berth.z).invert();
    for(const [x,y,z,w,h,d] of [[0,2,0,5,3.5,16],[0,1.9,2.8,berth.span*2,1.7,6],[7.25,.85,5.8,1.8,1.9,1.7]]){
      const bounds=new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z),new T.Vector3(w,h,d));
      boxes.push({berth,inverse,bounds});
    }
  }
  const caster=new T.Raycaster(),ray=new T.Ray(),point=new T.Vector3();
  return (camera,x,y)=>{
    caster.setFromCamera({x,y},camera);
    let nearest,distance=Infinity;
    for(const {berth,inverse,bounds} of boxes){
      ray.copy(caster.ray).applyMatrix4(inverse);
      if(!ray.intersectBox(bounds,point))continue;
      const d=ray.origin.distanceToSquared(point);
      if(d<distance){nearest=berth;distance=d;}
    }
    return nearest;
  };
}

export function createHangarView(draw){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,5000);
  const key=new T.DirectionalLight(0xffd5a2,3.4),fill=new T.DirectionalLight(0xc6deff,1.25);
  key.position.set(-.35,.48,-1);fill.position.set(.42,1,.22);
  scene.environmentIntensity=.62;
  scene.add(key,fill,new T.HemisphereLight(0xe0edff,0x736456,.86));
  const pick=pickVolumes();
  let hall,orbit,ships;
  function dispose(){
    const resources=new Set();
    scene.traverse(node=>{
      if(node.isInstancedMesh)resources.add(node);
      if(node.geometry && !node.isSprite)resources.add(node.geometry);
      if(!node.material)return;
      for(const paint of [].concat(node.material)){
        resources.add(paint);
        for(const texture of Object.values(paint))if(texture?.isTexture)resources.add(texture);
      }
    });
    for(const item of resources)item.dispose();
    hall?.dispose();orbit?.dispose();ships?.dispose();
    scene.clear();
  }
  try{
    hall=buildHall(scene);
    orbit=buildOrbit(T,scene);
    ships=buildShips(scene,berths);
  }catch(error){dispose();throw error;}

  function render(timeSec,berth,pose,fov,flightSec=0){
    camera.fov=fov;
    key.intensity=3.4-(pose?.clear??0)*1.3;
    ships.update(timeSec,berth.id,pose);
    orbit.update(timeSec,flightSec);
    draw(scene,camera);
  }
  function visit(timeSec,berth,player,inspect,aspect){
    // Keep the three parking spots in the horizontal frame even on tablets.
    const wide=clamp(2*Math.atan(.94/aspect)*180/Math.PI,49,78);
    let fov=wide;
    if(inspect){
      // A short arc into the selected berth. Dragging remains live throughout.
      const settle=inspect.focusSec==null?0:1-ease(0,.78,timeSec-inspect.focusSec);
      const angle=inspect.angle+(berth===berths[2]?-.19:.19)*settle;
      // Use an off-axis lens so the centre of the hull stays in the free area.
      const below=aspect<1;
      const right=below?0:inspect.right??0,bottom=below?inspect.bottom:.06;
      camera.setViewOffset(aspect,1,aspect*right/2,bottom/2,aspect,1);
      const distance=18/Math.min(1,aspect*(1-right)/1.52);
      // Pull in at the control-room walls and retain the ship's projected size.
      const dx=Math.sin(angle+berth.yawRad);
      const limit=berth===berths[0]?18:Math.min(24,(37.5-Math.sign(dx)*berth.x)/Math.abs(dx));
      const radius=Math.min(distance,limit);
      const offset=berthPoint(berth,radius*Math.sin(angle),radius*Math.cos(angle));
      fov=2*Math.atan(Math.tan((wide-6)*Math.PI/360)*distance/radius)*180/Math.PI+settle*4;
      camera.position.set(offset.x,inspect.height+settle*1.2,offset.z);
      camera.lookAt(berth.x,1.35,berth.z);
    }else{
      if(camera.view?.enabled)camera.clearViewOffset();
      camera.position.set(player.x,eyeHeight(player.z),player.z);
      camera.rotation.set(player.pitchRad,player.yawRad,0,'YXZ');
    }
    render(timeSec,berth,null,fov);
  }
  function depart(timeSec,berth,t){
    if(camera.view?.enabled)camera.clearViewOffset();
    const pose=launchPose(t,berth),shot=launchCamera(t,berth,pose);
    camera.position.fromArray(shot.eye);
    camera.lookAt(...shot.target);
    camera.rotateZ(shot.rollRad);
    render(timeSec+t,berth,pose,shot.fov,t);
    return pose.phase;
  }
  return {visit,depart,dispose,equip:(id,loadout)=>ships.equip(id,loadout),pick:(x,y)=>pick(camera,x,y)};
}
