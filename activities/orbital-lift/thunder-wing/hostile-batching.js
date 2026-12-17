/** Bake one draw per material and independently visible assembly; sockets stay live. */
export function batchHostileModel(THREE,root) {
  if(root.userData.hostileBatched)return root;
  root.updateWorldMatrix(true,true);
  const transform=new THREE.Matrix4(),assemblies=new Map(),meshes=[],originals=new Set(),owners=new Map();
  root.traverse(object=>{if(object.isMesh)meshes.push(object);});
  // The authored fleet uses one solid, untextured material on each hull part.
  // Leave other formats intact rather than dropping material groups or skins.
  if(meshes.some(mesh=>Array.isArray(mesh.material)||mesh.isSkinnedMesh||mesh.morphTargetInfluences))return root;
  for(const mesh of meshes){
    let owner=mesh.parent;
    while(owner!==root&&!(owner.isGroup&&owner.userData.bossPart))owner=owner.parent;
    owners.set(mesh,owner);
    if(!assemblies.has(owner))assemblies.set(owner,{inverse:new THREE.Matrix4().copy(owner.matrixWorld).invert(),batches:new Map()});
    const {inverse,batches}=assemblies.get(owner);
    const material=mesh.material;
    if(!batches.has(material))batches.set(material,{chunks:[],count:0,names:[]});
    const batch=batches.get(material);
    transform.multiplyMatrices(inverse,mesh.matrixWorld);
    let geometry=mesh.geometry.clone().applyMatrix4(transform);
    if(!geometry.attributes.normal)geometry.computeVertexNormals();
    if(geometry.index){const expanded=geometry.toNonIndexed();geometry.dispose();geometry=expanded;}
    batch.chunks.push(geometry);batch.count+=geometry.attributes.position.count;batch.names.push(mesh.name);
    originals.add(mesh.geometry);
  }
  let index=0;
  for(const [owner,{batches}]of assemblies){
    for(const [material,batch] of batches){
      const positions=new Float32Array(batch.count*3),normals=new Float32Array(batch.count*3);
      let offset=0;
      for(const chunk of batch.chunks){
        const position=chunk.attributes.position,normal=chunk.attributes.normal;
        for(let i=0;i<position.count;i++){
          positions[offset]=position.getX(i);normals[offset++]=normal.getX(i);
          positions[offset]=position.getY(i);normals[offset++]=normal.getY(i);
          positions[offset]=position.getZ(i);normals[offset++]=normal.getZ(i);
        }
        chunk.dispose();
      }
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.BufferAttribute(normals,3));
      geometry.computeBoundingBox();geometry.computeBoundingSphere();
      const mesh=new THREE.Mesh(geometry,material);mesh.name=`hostile-material-batch-${index++}`;
      mesh.userData.hostileParts=batch.names;if(owner.userData.bossPart)mesh.userData.bossPart=owner.userData.bossPart;owner.add(mesh);
    }
  }
  for(const mesh of meshes){
    // Preserve any future nested sockets when baking their parent surface.
    for(const child of [...mesh.children])owners.get(mesh).attach(child);
    mesh.removeFromParent();
  }
  originals.forEach(geometry=>geometry.dispose());
  root.userData.hostileBatched=true;root.userData.hostileDraws=index;
  root.updateWorldMatrix(true,true);return root;
}
