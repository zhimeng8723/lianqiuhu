import * as T from '../floor-battle/vendor/three.module.min.js';
import {buildRotor} from './atlas-rotor.js';
import {buildHub,hubHeight} from './atlas-hub.js';
import {axisY,berths,radiusM,deckM,serviceM,bearingM,sectorM} from './wheel.js';
import {hangarOrigin,hall} from './hangar-port.js';
import {pad} from './deck-plan.js';

function onWheel(angleRad,r,y=axisY,offset=0){
  const sin=Math.sin(angleRad),cos=Math.cos(angleRad);
  return [sin*r+offset*cos,y,-cos*r+offset*sin];
}

export function atlasPoint(here){
  if(!here.rotor)return [here.position.x,hubHeight(here.heightM),here.position.z];
  const {angleRad,radiusM:r}=here.rotor;
  const cabin=here.position;
  return cabin?onWheel(angleRad,deckM,axisY+(cabin.z-pad.z)*.75,(cabin.x-pad.x)*.75):
    onWheel(angleRad,r);
}

export const stationPins={
  DOCK:[0,hubHeight(33),0],CARGO:[115,hubHeight(51)+5,0],DRIVE:[23,axisY+4,0],
  POWER:[-215,hubHeight(179)+4,0],hangar:[hangarOrigin.x,hubHeight(33),hangarOrigin.z],
  R0:[0,axisY+9,0],
  ['R'+bearingM]:onWheel(-1.1,bearingM,axisY+6),
  ['R'+deckM]:onWheel(Math.PI/4,deckM,axisY+6,-21),
  ['R'+serviceM]:onWheel(-.7,serviceM,axisY+5),
  ['R'+radiusM]:onWheel(1.16,radiusM,axisY+11)
};
export const berthPins=berths.map((_,i)=>onWheel(i*sectorM/radiusM,radiusM+26,axisY+15));

// Fit the ends of the solar wings, the hangar and the rim in camera space.
// The wings need extra headroom when rotated towards the viewer.
const outline=berthPins.map(p=>new T.Vector3(...p));
for(const sign of [-1,1]){
  for(const side of [-1,1]){
    outline.push(new T.Vector3(sign*346,182,side*90));
    outline.push(new T.Vector3(hangarOrigin.x+sign*hall.width/2,hubHeight(33)-9,
      hangarOrigin.z+(side<0?hall.front:hall.rear)));
  }
  outline.push(new T.Vector3(sign*30,hubHeight(0),0));
}

// Batch the miniature by destination so a ray intersection carries the
// same area id as the flat chart, even when several levels overlap.
export function buildAtlasModel(){
  const model=new T.Group(),batches=new Map(),materials=new Map();
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,6);
  const barrel=new T.CylinderGeometry(1,1,1,32);
  const up=new T.Vector3(0,1,0),direction=new T.Vector3(),part=new T.Object3D();
  const rings=new Map();
  function emit(id,shape,color,lit){
    const key=id+'/'+shape.id+'/'+lit;
    if(!batches.has(key))batches.set(key,{id,shape,lit,items:[]});
    part.updateMatrix();
    batches.get(key).items.push([part.matrix.clone(),new T.Color(color)]);
  }
  const kit={
    box(id,point,size,color,yawRad=0,lit=false){
      part.position.fromArray(point);part.scale.fromArray(size);part.rotation.set(0,yawRad,0);
      emit(id,cube,color,lit);
    },
    beam(id,a,b,r,color,lit=false){
      part.position.fromArray(a);
      direction.fromArray(b).sub(part.position);
      part.position.addScaledVector(direction,.5);
      part.scale.set(r,direction.length(),r);
      part.quaternion.setFromUnitVectors(up,direction.normalize());
      emit(id,tube,color,lit);
    },
    drum(id,point,r,h,color,lit=false){
      part.position.fromArray(point);part.scale.set(r,h,r);part.rotation.set(0,0,0);
      emit(id,barrel,color,lit);
    },
    hoop(id,point,r,t,color,lit=false){
      const ratio=t/r;
      if(!rings.has(ratio))rings.set(ratio,new T.TorusGeometry(1,ratio,6,96));
      part.position.fromArray(point);part.scale.setScalar(r);part.rotation.set(Math.PI/2,0,0);
      emit(id,rings.get(ratio),color,lit);
    }
  };
  buildHub(kit);
  buildRotor(kit);
  for(const {id,shape,lit,items} of batches.values()){
    const key=id+'/'+lit;
    if(!materials.has(key))materials.set(key,lit?new T.MeshBasicMaterial():
      new T.MeshPhongMaterial({shininess:34,specular:0x2a4256}));
    const mesh=new T.InstancedMesh(shape,materials.get(key),items.length);
    mesh.name=id;
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    model.add(mesh);
  }
  batches.clear();
  function highlight(id){
    for(const mesh of model.children){
      const selected=id===mesh.name;
      const material=mesh.material;
      material.color.setScalar(!id || selected?1:.44);
      material.emissive?.setHex(selected?0x114858:0);
    }
  }
  function dispose(){
    for(const mesh of model.children)mesh.dispose();
    for(const material of materials.values())material.dispose();
    for(const geometry of [cube,tube,barrel,...rings.values()])geometry.dispose();
  }
  return {model,highlight,dispose};
}

export function createAtlasScene(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
  if(!gl)return null;
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,1,5500);
  const key=new T.DirectionalLight(0xfff4db,2.15),rim=new T.DirectionalLight(0x71caff,2.6);
  key.position.set(-4,7,-3);rim.position.set(1,2,5);
  const kit=buildAtlasModel();
  scene.add(kit.model,key,rim,new T.HemisphereLight(0xe0f4ff,0x7389bb,1.55));
  const ray=new T.Raycaster(),point=new T.Vector3(),center=new T.Vector3();
  let width,height,fitX,fitY;
  function resize(w,h){
    width=w;height=h;
    const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(1800000/(w*h)));
    renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
    camera.aspect=w/h;
    const freeWidth=Math.max(w*.62,w-(w<650?176:236));
    fitY=1/Math.tan(camera.fov*Math.PI/360);
    fitX=fitY*h/freeWidth;
  }
  function draw({yaw,tilt,zoom,focus},origin){
    camera.position.setFromSphericalCoords(1,Math.PI/2-tilt,yaw);
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    center.fromArray(origin);
    let range=210*fitY;
    for(const vertex of outline){
      point.copy(vertex).sub(center).applyMatrix4(camera.matrixWorldInverse);
      range=Math.max(range,point.z+1+Math.max(Math.abs(point.x)*fitX,Math.abs(point.y)*fitY*1.08));
    }
    center.fromArray(focus);
    camera.position.multiplyScalar(range).add(center);
    camera.zoom=zoom;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  function project(xyz){
    point.fromArray(xyz).project(camera);
    return [(point.x+1)*width/2,(1-point.y)*height/2];
  }
  function pick(x,y){
    ray.setFromCamera({x:x*2/width-1,y:1-y*2/height},camera);
    const hit=ray.intersectObjects(kit.model.children,false)[0];
    if(hit)return {id:hit.object.name,point:hit.point.toArray()};
    // A click through an empty bay still zooms towards the clicked point.
    const plane=new T.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(point),center);
    return {point:ray.ray.intersectPlane(plane,new T.Vector3()).toArray()};
  }
  function dispose(){
    kit.dispose();renderer.dispose();renderer.forceContextLoss();
  }
  return {resize,draw,project,pick,highlight:kit.highlight,dispose};
}
