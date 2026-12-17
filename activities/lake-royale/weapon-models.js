import * as T from '../monster-rise/assets/three.module.js';
import {buildFirearmModels} from '../cf-trial/firearm-models.js';

const colors={
  gunSteel:0x525b66,gunAnodized:0x2d333c,gunPolymer:0x1b1f26,boltChrome:0xd8e1ec,
  gunAccent:0x6e100d,gunGold:0xc49438,gunWood:0xa86b3a,gunWoodDark:0x744420,
  gunOlive:0x526444,scopeLensMat:0x1f4b78
};

// Batch the CF firearm meshes for the instanced ground loot.
export function createWorldFirearms() {
  const assets=[];
  const track=asset=>{assets.push(asset); return asset;};
  const paint=hex=>track(new T.MeshLambertMaterial({
    color:new T.Color().setHex(hex,T.LinearSRGBColorSpace).convertSRGBToLinear()
  }));
  const materials=Object.fromEntries(Object.entries(colors).map(([name,color])=>
    [name,paint(color)]));
  const box=track(new T.BoxGeometry()), cyl=track(new T.CylinderGeometry(.5,.5,1,12)),
    cylHi=track(new T.CylinderGeometry(.5,.5,1,16)), sphere=track(new T.SphereGeometry(.5,10,8));
  const {smg,leftSmg,ak,awm,m4}=buildFirearmModels({
    trackGeo:track,box,cyl,cylHi,sphere,materials,dual:true
  });
  const models=[null,[leftSmg,smg],[ak],[awm],[m4]].map(weapons=>{
    if(!weapons) return null;
    const parts=[];
    let length=0;
    for(const [index,model] of weapons.entries()) {
      if(weapons.length===2) model.group.position.x=index===0?-.19:.19;
      model.group.updateMatrixWorld(true);
      model.group.traverse(mesh=>{
        if(!mesh.isMesh) return;
        const geometry=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();
        geometry.applyMatrix4(mesh.matrixWorld);
        length+=geometry.attributes.position.array.length;
        parts.push({geometry,color:mesh.material.color});
      });
    }
    const positions=new Float32Array(length), normals=new Float32Array(length), colors=new Float32Array(length);
    let offset=0;
    for(const {geometry,color} of parts) {
      positions.set(geometry.attributes.position.array,offset);
      normals.set(geometry.attributes.normal.array,offset);
      const end=offset+geometry.attributes.position.array.length;
      for(;offset<end;offset+=3) color.toArray(colors,offset);
      geometry.dispose();
    }
    const geometry=new T.BufferGeometry()
      .setAttribute('position',new T.BufferAttribute(positions,3))
      .setAttribute('normal',new T.BufferAttribute(normals,3))
      .setAttribute('color',new T.BufferAttribute(colors,3));
    return {geometry};
  });
  for(const asset of assets) asset.dispose();
  return models;
}
