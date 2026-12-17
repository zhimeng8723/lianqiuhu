import * as T from '../assets/three.module.js';
import {HYSTERESIS} from './render-config.js';

/** r149's built-in InstancedMesh culling tests the untransformed base geometry. */
export class Visibility {
  constructor(){this.frustum=new T.Frustum();this.matrix=new T.Matrix4();this.history=new WeakMap();this.player={x:0,z:0};}
  begin(camera,player){this.player=player;this.cameraPosition=camera.position;camera.updateMatrixWorld(true);this.matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);this.frustum.setFromProjectionMatrix(this.matrix);}
  reset(){this.history=new WeakMap();}
  within(sphere,range,key=null,channel='view') {
    let history=key&&this.history.get(key);if(key&&!history){history={};this.history.set(key,history);}
    const limit=range+sphere.radius+(history?.[channel]?HYSTERESIS:0),dx=sphere.center.x-this.player.x,dz=sphere.center.z-this.player.z;
    const inside=dx*dx+dz*dz<=limit*limit;if(history)history[channel]=inside;return inside;
  }
  test(sphere,range,key=null,channel='view'){return this.within(sphere,range,key,channel)&&this.frustum.intersectsSphere(sphere);}
}

/** Static records stay indexed even when destroyed; their cached ruin replaces the model. */
export class RenderGrid {
  constructor(records,size=32){this.size=size;this.cells=new Map();for(const record of records){const key=Math.floor(record.e.x/size)+','+Math.floor(record.e.z/size);let cell=this.cells.get(key);if(!cell){cell={records:[],sphere:new T.Sphere(),box:new T.Box3()};this.cells.set(key,cell);}cell.records.push(record);record.cell=cell;}for(const cell of this.cells.values())this.refresh(cell);}
  refresh(cell){cell.box.makeEmpty();for(const r of cell.records){const s=r.sphere;cell.box.expandByPoint(new T.Vector3(s.center.x-s.radius,s.center.y-s.radius,s.center.z-s.radius));cell.box.expandByPoint(new T.Vector3(s.center.x+s.radius,s.center.y+s.radius,s.center.z+s.radius));}cell.box.getBoundingSphere(cell.sphere);}
  query(visibility,range,out){out.length=0;for(const cell of this.cells.values())if(visibility.test(cell.sphere,range+HYSTERESIS))for(const r of cell.records)out.push(r);return out;}
}
