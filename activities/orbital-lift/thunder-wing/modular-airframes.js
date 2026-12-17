import {applyPanelFinish} from './hull-materials.js';

// Authored hard-surface airframes with canonical +Z noses and +Y canopies.
// Every instance owns its hull resources; equipment mounts are explicit design data.
const AIRFRAMES = {
  bullet:{name:'游隼截击机',width:50,body:7.1,accent:0x70d4e0,mainX:8.5,missileX:18,armorX:5.7,armorY:3.3,engineX:7.8,engineR:3,wing:[[5,8],[13,3],[25,-19],[17,-17],[9,-13],[5,-26]]},
  missile:{name:'苍穹多用途',width:62,body:9.2,accent:0xd2a371,mainX:11,missileX:23,armorX:7.8,armorY:3.3,engineX:11,engineR:3.3,wing:[[8,11],[18,4],[31,-12],[29,-19],[17,-15],[9,-27]]},
  laser:{name:'磐石强袭机',width:72,body:11.8,accent:0xa59de0,mainX:12.5,missileX:28,armorX:9,armorY:3.5,engineX:13,engineR:3.8,wing:[[10,15],[21,7],[36,-14],[32,-25],[22,-20],[14,-29],[9,-22]]},
};

const pair = (x,y,z,extra={}) => [-1,1].map(side=>({position:[side*x,y,z],...extra}));

export function createModularAirframe(THREE,type='bullet') {
  if(!AIRFRAMES[type])type='bullet';
  const spec=AIRFRAMES[type],heavy=type==='laser',balanced=type==='missile';
  const root=new THREE.Group();
  root.name=`modular-airframe-${type}`;
  root.userData={type,modularAirframe:true,canonicalAxes:true,airframeName:spec.name,
    hardpoints:{
      main:pair(spec.mainX,-1,balanced?10:heavy?11:12,{width:4,length:8}),
      missile:pair(spec.missileX,heavy?-1.9:-1.8,heavy?-6:-5,{width:3,length:6}),
      armor:pair(spec.armorX,spec.armorY,balanced||heavy?-5:-4,{width:heavy?8:balanced?7:6,length:16}),
      engine:pair(spec.engineX,0,-27,{radius:spec.engineR,length:9}),
    }};
  const palette={
    hull:new THREE.MeshStandardMaterial({color:heavy?0x647380:balanced?0x7a8793:0x8d9aa6,metalness:.72,roughness:.38,flatShading:true}),
    skin:new THREE.MeshStandardMaterial({color:heavy?0x8b99a3:balanced?0xa0adb6:0xb6c1c9,metalness:.65,roughness:.36,flatShading:true}),
    titanium:new THREE.MeshStandardMaterial({color:0xa6b5ba,metalness:.75,roughness:.32,flatShading:true}),
    graphite:new THREE.MeshStandardMaterial({color:0x101b25,metalness:.5,roughness:.48,flatShading:true}),
    rubber:new THREE.MeshStandardMaterial({color:0x071019,metalness:.12,roughness:.82,flatShading:true}),
    glass:new THREE.MeshPhysicalMaterial({color:0x173c51,metalness:.72,roughness:.12,clearcoat:1,clearcoatRoughness:.1,emissive:0x05222e,emissiveIntensity:.3,flatShading:true}),
    accent:new THREE.MeshStandardMaterial({color:spec.accent,metalness:.4,roughness:.3,emissive:spec.accent,emissiveIntensity:.42}),
    socket:new THREE.MeshStandardMaterial({color:0x577079,metalness:.85,roughness:.28}),
    mark:new THREE.MeshStandardMaterial({color:0xb9c3bf,metalness:.25,roughness:.62}),
  };
  for(const key of ['hull','skin','titanium','graphite','socket']){palette[key].color.convertSRGBToLinear();applyPanelFinish(palette[key]);}
  function part(name,geometry,material,x=0,y=0,z=0){
    const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.userData.airframePart=name;
    mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh;
  }
  function block(name,w,h,d,mat,x,y,z){return part(name,new THREE.BoxGeometry(w,h,d),mat,x,y,z)}
  function line(name,start,end,radius,mat){
    const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),length=a.distanceTo(b);
    const mesh=part(name,new THREE.CylinderGeometry(radius,radius,length,5),mat);
    mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());return mesh;
  }
  // A bevelled octagonal cross section creates shaped panels rather than boxes.
  function loft(name,sections,mat,offsetX=0){
    const vertices=[],indices=[];
    for(const [z,w,top,bottom] of sections){
      const shoulder=(top-bottom)*.23,bevel=Math.min(.17,(top-bottom)*.12);
      vertices.push(0,top,z,w*.72,top-bevel,z,w,top-shoulder,z,w,bottom+shoulder*.6,z,w*.7,bottom,z,-w*.7,bottom,z,-w,bottom+shoulder*.6,z,-w,top-shoulder,z,-w*.72,top-bevel,z);
    }
    const n=9;
    for(let row=0;row<sections.length-1;row++)for(let i=0;i<n;i++){
      const a=row*n+i,b=row*n+(i+1)%n,c=(row+1)*n+i,d=(row+1)*n+(i+1)%n;
      indices.push(a,b,c,b,d,c);
    }
    for(let i=1;i<n-1;i++){indices.push(0,i+1,i);const end=(sections.length-1)*n;indices.push(end,end+i,end+i+1)}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();return part(name,geo,mat,offsetX);
  }
  function panel(name,points,top,thickness,mat){
    const vertices=[],indices=[],count=points.length;
    for(const y of [top,top-thickness])for(const [x,z] of points)vertices.push(x,y,z);
    const triangles=THREE.ShapeUtils.triangulateShape(points.map(([x,z])=>new THREE.Vector2(x,z)),[]);
    for(const [a,b,c] of triangles){indices.push(a,c,b,a+count,b+count,c+count)}
    for(let i=0;i<count;i++){const next=(i+1)%count;indices.push(i,next,i+count,next,next+count,i+count)}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();return part(name,geo,mat);
  }
  function inset(points,factor){
    const center=points.reduce((a,p)=>[a[0]+p[0]/points.length,a[1]+p[1]/points.length],[0,0]);
    return points.map(([x,z])=>[center[0]+(x-center[0])*factor,center[1]+(z-center[1])*factor]);
  }
  function mirror(points,side){return points.map(([x,z])=>[x*side,z]);}
  const body=spec.body;
  loft('central-fuselage',[[34,.12,.08,-.08],[28,body*.23,.95,-1],[19,body*.57,2.2,-1.7],[5,body,3.1,-2.5],[-11,body*1.03,3.2,-2.8],[-24,body*.7,2.15,-2.2],[-34,body*.38,.85,-1.15]],palette.hull);
  panel('nose-dorsal-panel',[[0,32],[body*.32,25],[body*.47,19],[-body*.47,19],[-body*.32,25]],1.6,.28,palette.skin);
  loft('rear-keel',[[6,body*.26,3.45,2.8],[-16,body*.3,3.55,2.8],[-31,body*.18,1.65,1]],palette.graphite);
  // A dark faceted canopy sits inside its structural coaming.
  loft('canopy-coaming',[[23,.3,2.3,1.5],[20,2.85,3.5,2],[12,3.7,4.05,2.4],[6,2.7,3.65,2.5]],palette.graphite);
  loft('canopy-glass',[[22,.14,2.6,2.3],[19,2.45,5.45,3],[12,3.05,6.1,3.4],[7,2.15,4.3,3.1]],palette.glass);
  line('canopy-spine',[0,2.7,22],[0,5.5,19],.12,palette.titanium);
  line('canopy-divider',[-2.85,4.1,11],[0,6.22,12],.14,palette.titanium);
  line('canopy-divider',[0,6.22,12],[2.85,4.1,11],.14,palette.titanium);
  for(const side of [-1,1]){
    const wing=mirror(spec.wing,side);
    panel('wing-structural-spar',wing,-.4,1.3,palette.graphite);
    panel('wing-titanium-skin',inset(wing,.95),.05,.62,palette.hull);
    panel('wing-service-panel',inset(wing,.71),.18,.18,palette.skin);
    const a=spec.wing[0],b=spec.wing[1],c=spec.wing[2];
    const trim=[a,b,c,[c[0]-.8,c[1]-.2],[b[0]-.7,b[1]-1.2],[a[0],a[1]-1.5]];
    panel('wing-leading-edge',mirror(trim,side),.38,.25,palette.titanium);
    const wingTip=spec.wing[2];
    block('wing-navigation-light',.5,.2,2.4,palette.accent,side*(wingTip[0]-.85),.5,wingTip[1]+.1);
    const stripeX=side*(spec.width*.28),stripeZ=balanced?-8:heavy?-11:-12;
    for(let i=0;i<3;i++)block('wing-identification-stripe',.72,.08,2.5,palette.mark,stripeX+side*i*1.2,.45,stripeZ-i*.55);
    // Long structural booms terminate at an open engine-module receiver.
    const x=spec.engineX,r=spec.engineR;
    loft('engine-boom',[[8,r*.57,1.6,-1.9],[-3,r*1.1,2.7,-2.4],[-15,r*1.1,2.65,-2.5],[-23,r*.96,2.3,-2.3]],palette.hull,side*x);
    panel('boom-service-cover',mirror([[x-r*.67,-1],[x+r*.67,-3],[x+r*.62,-19],[x-r*.62,-20]],side),2.78,.34,palette.skin);
    const receiver=part('engine-bay-receiver',new THREE.CylinderGeometry(r*.97,r*.97,3.1,8,1,true).rotateX(Math.PI/2),palette.graphite,side*x,0,-23.2);
    receiver.userData.moduleSocket='engine';
    part('engine-bay-rim',new THREE.TorusGeometry(r*.95,.26,4,12),palette.socket,side*x,0,-24.8);
    // Thin canted tail fins have actual airfoil silhouettes.
    const finShape=[[0,0],[0,7.1],[5,5.3],[9,0]];
    const finVertices=[];for(const offset of [-.32,.32])for(const [z,y]of finShape)finVertices.push(offset,y,z);
    const finGeo=new THREE.BufferGeometry();finGeo.setAttribute('position',new THREE.Float32BufferAttribute(finVertices,3));finGeo.setIndex([0,2,1,0,3,2,4,5,6,4,6,7,0,1,4,1,5,4,1,2,5,2,6,5,2,3,6,3,7,6,3,0,7,0,4,7]);finGeo.computeVertexNormals();
    const fin=part('canted-tail-fin',finGeo,palette.hull,side*(x+1),1,-29);fin.rotation.z=-side*.23;
    line('tail-fin-leading-edge',[side*(x+1),1.4,-20.2],[side*(x+2.6),8.05,-28.4],.18,palette.titanium);
    // Open side intakes make the forward booms feel structural and functional.
    const intakeX=side*(body*.84),intakeZ=5;
    const intake=block('intake-surround',2.9,2.5,6.4,palette.titanium,intakeX,-.1,intakeZ);intake.rotation.y=side*.12;
    const mouth=block('intake-recess',2.45,1.82,.28,palette.rubber,intakeX,-.08,intakeZ+3.28);mouth.rotation.y=side*.12;
    for(let i=0;i<3;i++)block('intake-guide-vane',.13,1.55,.35,palette.socket,intakeX+(i-1)*.56,-.05,intakeZ+3.5);
  }
  // Paired dorsal rails are deliberately empty until the player installs armor.
  for(const [slot,points] of Object.entries(root.userData.hardpoints)){
    for(const {position,width=3,length=6} of points){
      const [x,y,z]=position;
      if(slot==='engine')continue;
      if(slot==='armor'){
        block('armor-recess',width+.7,.22,length+.6,palette.graphite,x,y-.22,z);
        for(const side of [-1,1]){
          block('armor-lock-rail',.24,.24,length,palette.socket,x+side*(width*.5+.16),y+.02,z);
          // The hinge belongs to the permanent rail, so changing armor only
          // removes the plate. The hook swings outward before the plate lifts.
          const latch=new THREE.Group();latch.name='armor-lock-latch';
          latch.position.set(x+side*(width*.5+.2),y+.18,z-2.4);
          latch.userData={airframePart:latch.name,armorLatch:true,armorLatchOpen:0,armorLatchOpenAngle:-side*Math.PI*.64,
            armorLatchClosedPose:{position:latch.position.toArray(),quaternion:latch.quaternion.toArray(),scale:latch.scale.toArray()}};
          root.add(latch);
          const hinge=part('armor-latch-hinge',new THREE.CylinderGeometry(.34,.34,1.7,8).rotateX(Math.PI/2),palette.socket);
          const arm=block('armor-latch-arm',.3,1.45,.85,palette.titanium,-side*.05,.63,0);
          const hook=block('armor-latch-hook',1.3,.3,1.25,palette.titanium,-side*.55,1.3,0);
          latch.add(hinge,arm,hook);
        }
        block('armor-interface-light',width*.36,.09,.24,palette.accent,x,y+.08,z-length*.5+.7);
      }else if(slot==='main'){
        const mount=block('cannon-interface',4.3,1.6,7,palette.graphite,x,y-.1,z);mount.userData.moduleSocket=slot;
        block('cannon-lock-rail',4.6,.28,5.8,palette.socket,x,y+.82,z);
        block('cannon-safety-mark',.25,.12,2,palette.mark,x-1.45,y+1,z-1.3);
      }else{
        const mount=block('wing-hardpoint',3.4,1.1,6.5,palette.graphite,x,y+.4,z);mount.userData.moduleSocket=slot;
        block('hardpoint-latch',3.7,.3,3.1,palette.socket,x,y-.3,z);
      }
    }
  }
  // Small forward sensors and service labels finish the bare hull, without any
  // permanently modelled weapons, engines, upgrade plates or exhaust flames.
  block('nose-sensor',.68,.28,2.1,palette.accent,0,1.55,26.3);
  for(const side of [-1,1]){
    block('fuselage-service-label',.3,.1,4.7,palette.mark,side*(body*.43),3.38,-17);
    block('spine-cooling-slit',.45,.12,6.6,palette.rubber,side*(body*.32),3.62,-10);
  }
  root.updateMatrixWorld(true);
  return root;
}

/** Combat-only hull batching; call before installing the separate equipment tree. */
export function batchCombatAirframe(THREE,root,{preserveLatches=false}={}) {
  if(!root.userData.modularAirframe||root.userData.combatHullBatched)return root;
  root.updateWorldMatrix(true,true);
  const sources=[],buckets=new Map(),originals=new Set(),matrix=new THREE.Matrix4();
  root.traverse(mesh=>{if(mesh.isMesh&&mesh.userData.airframePart&&!mesh.userData.ownedEquipment)sources.push(mesh);});
  // Leave extensible future formats intact rather than baking away skins or groups.
  if(sources.some(mesh=>Array.isArray(mesh.material)||mesh.isSkinnedMesh||mesh.morphTargetInfluences))return root;
  for(const mesh of sources) {
    let owner=root;
    if(preserveLatches){let candidate=mesh.parent;while(candidate&&candidate!==root){if(candidate.userData.armorLatch){owner=candidate;break;}candidate=candidate.parent;}}
    if(!buckets.has(owner))buckets.set(owner,{inverse:new THREE.Matrix4().copy(owner.matrixWorld).invert(),materials:new Map()});
    const bucket=buckets.get(owner);if(!bucket.materials.has(mesh.material))bucket.materials.set(mesh.material,{geometries:[],names:[],vertices:0});
    const material=bucket.materials.get(mesh.material);matrix.multiplyMatrices(bucket.inverse,mesh.matrixWorld);
    let geometry=mesh.geometry.clone().applyMatrix4(matrix);
    if(!geometry.attributes.normal)geometry.computeVertexNormals();
    if(geometry.index){const expanded=geometry.toNonIndexed();geometry.dispose();geometry=expanded;}
    material.geometries.push(geometry);material.names.push(mesh.name);material.vertices+=geometry.attributes.position.count;originals.add(mesh.geometry);
  }
  let draws=0;
  for(const [owner,bucket] of buckets)for(const [material,batch] of bucket.materials) {
    const positions=new Float32Array(batch.vertices*3),normals=new Float32Array(batch.vertices*3),uvs=new Float32Array(batch.vertices*2);let vertex=0;
    for(const chunk of batch.geometries) {
      const p=chunk.attributes.position,n=chunk.attributes.normal,uv=chunk.attributes.uv;
      for(let i=0;i<p.count;i++,vertex++){positions.set([p.getX(i),p.getY(i),p.getZ(i)],vertex*3);normals.set([n.getX(i),n.getY(i),n.getZ(i)],vertex*3);if(uv)uvs.set([uv.getX(i),uv.getY(i)],vertex*2);}
      chunk.dispose();
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('normal',new THREE.BufferAttribute(normals,3));geometry.setAttribute('uv',new THREE.BufferAttribute(uvs,2));geometry.computeBoundingBox();geometry.computeBoundingSphere();
    const mesh=new THREE.Mesh(geometry,material);mesh.name=`combat-airframe-material-${draws++}`;mesh.userData={airframePart:'combat-hull-batch',airframeParts:batch.names};mesh.castShadow=true;mesh.receiveShadow=true;owner.add(mesh);
  }
  // Preserve any socket children in the hull coordinate frame. Equipment is not
  // included in sources and therefore keeps its muzzle anchors and ownership.
  for(const mesh of sources){for(const child of [...mesh.children])root.attach(child);mesh.removeFromParent();}
  for(const geometry of originals)geometry.dispose();
  root.userData.combatHullBatched=true;root.userData.combatHullDraws=draws;root.updateWorldMatrix(true,true);return root;
}
