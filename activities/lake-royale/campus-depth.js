import * as T from '../monster-rise/assets/three.module.js';

// The campus canvas draws color. These positions keep play objects behind the same scenery.
export function createCampusDepth(scene,{solid,canopy,distantCanopy,plants,water}) {
  const material=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
  const layer=new T.Group(), geometries=[], instances=[], cells=[];
  layer.renderOrder=-1;
  scene.add(layer);
  // Delay packing until a cell is visible or queried. Only XYZ is consumed by this pass.
  const sources=new WeakMap();
  function positions(data) {
    const geometry=new T.BufferGeometry();
    sources.set(geometry,data);
    geometries.push(geometry);
    return geometry;
  }
  function prepare(geometry) {
    const data=sources.get(geometry);
    if(!data) return geometry;
    const xyz=new Float32Array(data.length/10*3);
    for(let i=0,j=0;i<data.length;i+=10) {
      xyz[j++]=data[i]; xyz[j++]=data[i+1]; xyz[j++]=data[i+2];
    }
    geometry.setAttribute('position',new T.BufferAttribute(xyz,3));
    sources.delete(geometry);
    return geometry;
  }
  function add(near,far,{min,max},placement,center) {
    const mesh=placement ? placement(near) : new T.Mesh(near,material);
    mesh.frustumCulled=false;
    mesh.matrixAutoUpdate=false;
    layer.add(mesh);
    const cell={mesh,near,far,bounds:new T.Box3(new T.Vector3(...min),new T.Vector3(...max)),center};
    cells.push(cell);
    return cell;
  }
  for(const cell of solid) {
    const hasDetails=cell.baseCount*10<cell.data.length;
    const simplified=cell.distant ?? (hasDetails?cell.data.subarray(0,cell.baseCount*10):null);
    add(positions(cell.data),simplified && positions(simplified),cell).solid=true;
  }
  const terrain=cells.slice(), raycaster=new T.Raycaster(), hits=[];
  const distantTrees=new Map(distantCanopy.map(cell=>[cell.key,cell]));
  for(const cell of canopy) {
    const distant=distantTrees.get(cell.key);
    add(positions(cell.data),distant && positions(distant.data),cell,null,new T.Vector3(...cell.center));
  }
  const transform=new T.Object3D(), nearest=new T.Vector3();
  for(const group of plants.groups) {
    const levels={near:positions(group.near),mid:group.mid?.length ? positions(group.mid) : null,
      far:group.far?.length ? positions(group.far) : null,levelAt:group.levelAt};
    for(const cell of group.cells) add(levels.near,levels.far,cell,geometry=>{
      const mesh=new T.InstancedMesh(geometry,material,cell.count);
      for(let i=0;i<cell.count;i++) {
        const offset=(cell.first+i)*8;
        transform.position.fromArray(plants.data,offset);
        transform.rotation.y=-plants.data[offset+3];
        transform.scale.fromArray(plants.data,offset+4);
        transform.updateMatrix();
        mesh.setMatrixAt(i,transform.matrix);
      }
      instances.push(mesh);
      return mesh;
    }).plant=levels;
  }
  if(water.data.length) layer.add(new T.Mesh(prepare(positions(water.data)),material));
  const frustum=new T.Frustum(), matrix=new T.Matrix4(), lodPlane=new T.Plane();
  return {
    trace(origin,direction,range) {
      raycaster.ray.set(origin,direction);
      raycaster.near=.08; raycaster.far=range;
      let closest=null;
      for(const {mesh,bounds,near} of terrain) {
        if(!raycaster.ray.intersectsBox(bounds) || bounds.distanceToPoint(origin)>raycaster.far) continue;
        const drawn=mesh.geometry;
        mesh.geometry=prepare(near);
        hits.length=0; raycaster.intersectObject(mesh,false,hits);
        mesh.geometry=drawn;
        if(hits.length) {closest=hits[0]; raycaster.far=closest.distance;}
      }
      return closest;
    },
    update(camera,foliageRange,farPlane,range=Infinity) {
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      if(farPlane) lodPlane.setComponents(...farPlane);
      const rangeSquared=range*range;
      for(const {mesh,near,far,bounds,center,solid,plant} of cells) {
        if(plant?.levelAt) {
          mesh.visible=frustum.intersectsBox(bounds);
          if(!mesh.visible) continue;
          const distanceSquared=bounds.clampPoint(camera.position,nearest).distanceToSquared(camera.position);
          const geometry=distanceSquared<=rangeSquared && plant[plant.levelAt(distanceSquared,foliageRange)];
          mesh.visible=!!geometry;
          if(geometry) mesh.geometry=prepare(geometry);
          continue;
        }
        mesh.visible=frustum.intersectsBox(bounds) && (range===Infinity || bounds.distanceToPoint(camera.position)<=range);
        if(!mesh.visible) continue;
        const distant=far && (solid
          ? farPlane && !bounds.intersectsPlane(lodPlane) && lodPlane.distanceToPoint(bounds.min)<0
          : !foliageRange || (center ? center.distanceTo(camera.position) : bounds.distanceToPoint(camera.position))>=foliageRange);
        mesh.geometry=prepare(distant?far:near);
      }
    },
    dispose() {
      scene.remove(layer);
      instances.forEach(mesh=>mesh.dispose());
      geometries.forEach(geometry=>geometry.dispose());
      material.dispose();
    }
  };
}
