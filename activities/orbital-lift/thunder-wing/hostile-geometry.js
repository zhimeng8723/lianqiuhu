import {applyPanelFinish} from './hull-materials.js';

/** Shared construction tools for the hostile fleet: +Z nose, +Y dorsal. */
export function createHostileBuilder(THREE,{name,type,color=0x713344,accent=0xff634f}) {
  const root=new THREE.Group();
  root.name=name;root.userData={type,canonicalAxes:true,hostileAirframe:true};
  const metal=(color,roughness=.42)=>new THREE.MeshStandardMaterial({color,metalness:.66,roughness,flatShading:true});
  const mat={
    hull:metal(color),skin:metal(new THREE.Color(color).lerp(new THREE.Color(0xaeb5c0),.24)),
    metal:metal(0x9c9aa1,.34),dark:metal(0x171b28,.55),
    glass:new THREE.MeshStandardMaterial({color:0x2c1321,metalness:.75,roughness:.16,emissive:accent,emissiveIntensity:.18}),
    accent:new THREE.MeshStandardMaterial({color:accent,metalness:.4,roughness:.35,emissive:accent,emissiveIntensity:.28}),
    glow:new THREE.MeshBasicMaterial({color:accent,toneMapped:false}),
  };
  for(const key of ['hull','skin','metal','dark']){mat[key].color.convertSRGBToLinear();applyPanelFinish(mat[key]);}
  mat.glow.color.convertSRGBToLinear();
  function part(name,geometry,material,x=0,y=0,z=0){
    const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.userData.hostilePart=name;
    mesh.position.set(x,y,z);root.add(mesh);return mesh;
  }
  const box=(name,w,h,d,material,x=0,y=0,z=0)=>part(name,new THREE.BoxGeometry(w,h,d),material,x,y,z);
  const tube=(name,radius,length,material,x=0,y=0,z=0)=>part(name,new THREE.CylinderGeometry(radius,radius,length,8).rotateX(Math.PI/2),material,x,y,z);
  const cone=(name,radius,length,material,x=0,y=0,z=0)=>part(name,new THREE.ConeGeometry(radius,length,8).rotateX(Math.PI/2),material,x,y,z);
  function panel(name,points,top,thickness,material){
    const vertices=[],indices=[],n=points.length;
    for(const y of [top,top-thickness])for(const [x,z] of points)vertices.push(x,y,z);
    const triangles=THREE.ShapeUtils.triangulateShape(points.map(([x,z])=>new THREE.Vector2(x,z)),[]);
    for(const [a,b,c] of triangles)indices.push(a,c,b,a+n,b+n,c+n);
    for(let i=0;i<n;i++){const j=(i+1)%n;indices.push(i,j,i+n,j,j+n,i+n);}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();
    return part(name,geometry,material);
  }
  function loft(name,sections,material,x=0){
    const vertices=[],indices=[],n=8;
    for(const [z,w,top,bottom] of sections){
      const bevel=(top-bottom)*.22;
      vertices.push(-w*.66,top,z,w*.66,top,z,w,top-bevel,z,w,bottom+bevel,z,w*.66,bottom,z,-w*.66,bottom,z,-w,bottom+bevel,z,-w,top-bevel,z);
    }
    for(let row=0;row<sections.length-1;row++)for(let i=0;i<n;i++){
      const a=row*n+i,b=row*n+(i+1)%n,c=(row+1)*n+i,d=(row+1)*n+(i+1)%n;
      indices.push(a,b,c,b,d,c);
    }
    for(let i=1;i<n-1;i++){indices.push(0,i+1,i);const end=(sections.length-1)*n;indices.push(end,end+i,end+i+1);}
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();
    return part(name,geometry,material,x);
  }
  function engine(name,x,y,z,radius=2,length=7){
    tube(`${name}-casing`,radius,length,mat.dark,x,y,z);
    tube(`${name}-collar`,radius*1.08,.8,mat.metal,x,y,z-length/2);
    tube(`${name}-exhaust`,radius*.68,.3,mat.glow,x,y,z-length/2-.45);
    // A short, solid core reads at combat distance without transparent overdraw.
    const plume=cone(`${name}-plume`,radius*.55,radius*2.5,mat.glow,x,y,z-length/2-radius*1.4);
    plume.rotation.y=Math.PI;
  }
  function port(name,x,y,z,weaponKind='bullet'){
    const mount=new THREE.Object3D();mount.name='enemyMuzzle';mount.position.set(x,y,z);
    mount.userData={weaponKind,mountName:name};root.add(mount);return mount;
  }
  function finish(){root.updateMatrixWorld(true);return root;}
  return {root,mat,part,box,tube,cone,panel,loft,engine,port,finish};
}
