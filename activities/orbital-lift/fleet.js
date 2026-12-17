import * as T from '../floor-battle/vendor/three.module.min.js';
import {fleet,carHeight,anchorM,shoeY,radiusM} from './fleet-plan.js';

export function createFleet(scene,cabin){
  const root=new T.Group();
  root.name='Freight lifts';
  scene.add(root);
  const steel=new T.MeshStandardMaterial({color:0x899ba9,roughness:.53,metalness:.48});
  const wire=new T.CylinderGeometry(radiusM,radiusM,1,12,64);
  const guides=new T.InstancedMesh(wire,steel,4*fleet.length);
  const matrix=new T.Matrix4();
  root.add(guides);
  let index=0;
  const cars=fleet.map(lane=>{
    for(const {x,z} of lane.guides)guides.setMatrixAt(index++,matrix.makeTranslation(x,0,z));
    // Clone the complete S1 cabin, including glass, decals and beacons.
    // The mast and index bands belong to S1 only. Its shadow map stays local.
    const car=cabin.clone();
    car.traverse(o=>{o.castShadow=false;});
    car.name=lane.id;
    car.position.set(lane.x,0,lane.z);
    car.rotation.y=lane.angle;
    root.add(car);
    return car;
  });
  // Cull a whole cabin before testing its individual batches.
  const frustum=new T.Frustum(),projection=new T.Matrix4();
  const bounds=new T.Sphere(new T.Vector3(),9);
  function update(shot,camera){
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    // Keep the spans independent of station visibility. Never subtract
    // Earth-scale coordinates on the GPU or draw duplicate cables at 58 s.
    const low=Math.max(-8500,anchorM-6.2-shot.altitudeKm*1000);
    const high=Math.min(8500,shot.stationDistanceM+shoeY);
    guides.scale.y=high-low;
    guides.position.y=(high+low)/2;
    for(let i=0;i<cars.length;i++){
      const car=cars[i];
      car.position.y=carHeight(fleet[i],shot);
      bounds.center.copy(car.position);
      car.visible=frustum.intersectsSphere(bounds);
    }
  }
  function dispose(){
    root.removeFromParent();
    root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
    // Cabin geometry and materials are shared with S1.
    wire.dispose();steel.dispose();
  }
  return {update,dispose};
}
