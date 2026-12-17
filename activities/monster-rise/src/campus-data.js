import * as T from '../assets/three.module.js';

const colors = Array.from({length:256},(_,n)=>{
  const srgb=n/255;
  return Math.round(255*(srgb<=.04045?srgb/12.92:((srgb+.055)/1.055)**2.4));
});

export async function readCampusData(signal,base=new URL('../assets/',import.meta.url)) {
  const read=async name=>{
    const response=await fetch(new URL(name,base),{signal,cache:'no-cache'});
    if(!response.ok) throw Error(`园区场景载入失败（${response.status} ${name}）`);
    return response;
  };
  const [manifest,bytes]=await Promise.all([
    read('campus.json').then(res=>res.json()),
    read('campus.bin.gz').then(async res=>{
      const bytes=await res.arrayBuffer(),header=new Uint8Array(bytes,0,2);
      // Static hosts can serve a .gz file either verbatim or with Content-Encoding.
      if(header[0]!==0x1f || header[1]!==0x8b) return bytes;
      const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return new Response(stream).arrayBuffer();
    })
  ]);
  return {manifest,bytes};
}

export function decodeCampusMeshes(manifest,bytes,offset,meshes,include) {
  const source=new DataView(bytes);
  for(const {key,triangles} of manifest.chunks) {
    if(include && !include(key)) {offset+=triangles*21; continue;}
    const geometry=decodeGeometry(source,manifest.heightUnits||16,triangles,offset);
    geometry.computeBoundingSphere();
    meshes.set(key,geometry);
    offset+=triangles*21;
  }
}

// Other activities still request contiguous chunks. The trial uses a compact
// list of offsets into the same buffer, without copying packed triangles.
export function decodeGeometry(source,heightUnits,triangles,offset,offsets) {
  const positions=new Float32Array(triangles*9),tints=new Uint8Array(triangles*9);
  for(let triangle=0;triangle<triangles;triangle++,offset+=21) {
    const start=offsets?offsets[triangle]:offset,base=triangle*9;
    for(let i=0;i<9;i++) {
      positions[base+i]=source.getInt16(start+i*2,true)/(i%3===1?heightUnits:16);
      tints[base+i]=colors[source.getUint8(start+18+i%3)];
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.BufferAttribute(tints,3,true));
  return geometry;
}
