import * as T from '../assets/three.module.js';
import {decodeGeometry} from './campus-data.js';

// Each face belongs to exactly one layer. Large surfaces and long narrow
// spans (roads, bridges) stay in the skyline even across tile boundaries.
export function indexCampus(manifest,bytes,offset) {
  const source=new DataView(bytes),heightUnits=manifest.heightUnits||16;
  const groups=new Map(),point=new T.Vector3();
  function group(key,building,detail) {
    if(!groups.has(key))groups.set(key,{building,detail,offsets:[],bounds:new T.Box3()});
    return groups.get(key);
  }
  function vertex(at) {
    return point.set(source.getInt16(at,true)/16,source.getInt16(at+2,true)/heightUnits,source.getInt16(at+4,true)/16);
  }
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3();
  for(const {key,triangles} of manifest.chunks) {
    const [type,x,z]=key.split('/'),building=type==='building'?Number(x):null;
    // Distant terrain shares one draw per 144 m region. Buildings stay independent.
    const region=building===null?'region/'+Math.floor(x/3)+'/'+Math.floor(z/3):key;
    const base=group(region,building,false),detail=group(key+'/detail',building,true);
    for(let i=0;i<triangles;i++,offset+=21) {
      a.copy(vertex(offset));b.copy(vertex(offset+6));c.copy(vertex(offset+12));
      ab.subVectors(b,a);ac.subVectors(c,a);
      const large=ab.lengthSq()>144||ac.lengthSq()>144||b.distanceToSquared(c)>144||ab.cross(ac).lengthSq()>=81;
      const record=large?base:detail;
      record.offsets.push(offset);
      record.bounds.expandByPoint(a).expandByPoint(b).expandByPoint(c);
    }
  }
  const chunks=[];
  for(const record of groups.values()) {
    if(!record.offsets.length)continue;
    record.offsets=Uint32Array.from(record.offsets);
    record.sphere=record.bounds.getBoundingSphere(new T.Sphere());
    chunks.push(record);
  }
  return {chunks,decode(record) {
    const geometry=decodeGeometry(source,heightUnits,record.offsets.length,0,record.offsets);
    geometry.boundingSphere=record.sphere;
    return geometry;
  }};
}
