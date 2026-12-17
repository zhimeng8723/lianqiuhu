import {createOptics} from './optics.js';
import {s1Guide} from './guide-frame.js';
import {createFleet} from './fleet.js';
import {SpaceCar} from './space-car.js?v=drive-1';
import * as T from '../floor-battle/vendor/three.module.min.js';
import {RoundedBoxGeometry} from '../floor-battle/vendor/RoundedBoxGeometry.js';
import {ease} from './flight.js?v=drive-1';
import {ports} from './portholes.js?v=drive-1';
import {reflections,lampScatter} from './reflections.js?v=capture-1';
import {createGantry} from './gantry.js?v=drive-1';
import {createStation} from './station.js?v=terminal-1';
import {createGallery} from './gallery.js?v=atlas-1';
import {createSpineDeck} from './spine-deck.js';
import {bearingM} from './wheel.js';
import {createWheelDeck} from './wheel-deck.js';
import {hatchY,collarY,berthLayer} from './terminal-plan.js';

// Pressure hatch and alignment pads in cabin space, in metres. The carriage
// and the orbital airlock meet at y=2.430. Leave clearance over the handle.
function dockingHardware({panel,rod,part,cabin,bolt,steel,titanium,charcoal,rubber,bronze,orange},status){
  const collar=(paint,r0,r1,lo,hi)=>{
    const profile=[[r0,lo],[r1-.009,lo],[r1,lo+.009],[r1,hi-.009],[r1-.009,hi],
      [r0+.009,hi],[r0,hi-.009],[r0,lo]].map(([r,h])=>new T.Vector2(r,h));
    part(cabin,new T.LatheGeometry(profile,96),paint,0,0,0,1,1,1);
  };
  collar(charcoal,.836,.949,2.073,2.308);
  collar(steel,.87,1.06,2.28,2.405);
  collar(titanium,.87,.981,2.405,hatchY);
  collar(rubber,.981,1.013,2.401,hatchY);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,c=Math.cos(a),s=Math.sin(a);
    part(cabin,bolt,titanium,c*1.033,2.409,s*1.033,.017,.026,.017);
    if(i%2)continue;
    panel(steel,c*.968,2.248,s*.968,.163,.087,.149,0,-a);
    panel(i%4===0?orange:bronze,c*1.056,2.337,s*1.056,.023,.074,.125,0,-a);
    panel(status,c*.965,2.179,s*.965,.034,.039,.101,0,-a);
  }
  // Four coaxial radial strikers. The outer datum on the elastomer is 7.24.
  for(const side of [-1,1])for(const z of [-s1Guide.zM,s1Guide.zM]){
    for(const [x,r,h,m] of [[7.139,.342,.114,steel],[7.192,.303,.046,titanium],[7.221,.235,.038,rubber]])
      rod(m,x*side,0,z,r,h,0,Math.PI/2);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      part(cabin,bolt,bronze,side*7.219,.27*Math.cos(a),z+.27*Math.sin(a),.024,.022,.024,0,0,Math.PI/2);
    }
    for(const y of [-.51,.51])panel(status,side*7.245,y,z,.019,.071,.26);
  }
}

// A thin inner skin closes the hull joints around the inset window bezels.
// Carry the longitudinal coolant loop around each service door and into the
// two actuator raceways. The exposed lines share the existing cylinder batch.
function serviceLines({panel,rod,part,cabin,bolt,steel,titanium,charcoal,rubber,bronze,orange,matt},status){
  const h=Math.PI/2;
  for(const y of [-.017,1.081])panel(charcoal,0,y,1.619,8.77,.13,.095);
  for(const s of [-1,1]){
    panel(charcoal,s*4.02,.514,1.623,.85,1.16,.066);
    for(const y of [-1.67,1.41]){
      rod(steel,0,y,1.89,.051,.286,0,h);
      rod(bronze,s*.128,y,1.89,.064,.072,0,h);
      for(let j=0;j<6;j++){
        const x=(.32+.74*j)*s;
        for(const dy of [-.057,.057])
          part(cabin,bolt,titanium,x,y+dy,1.981,.017,.021,.017,h);
      }
    }
    // Tied-down looms run just above the fore and aft pallet skid.
    for(let i=0;i<3;i++){
      const y=-2.14-i*.144,z=1.247;
      rod(i===0?bronze:steel,s*2.08,y,z,.039,3.295,0,h);
      for(const u of [.465,3.689]){
        rod(matt,s*u,y,z,.075,.124,0,h);
        rod(titanium,s*u,y,1.144,.047,.224,h);
      }
    }
    for(const u of [.88,1.95,3.16]){
      panel(charcoal,u*s,-2.27,1.266,.089,.504,.089);
      for(const k of [-1,1])panel(steel,u*s,-2.27+k*.227,1.19,.116,.074,.27);
    }
    // Four rows of hazard tabs identify the load-bearing flanges against
    // the lighter cylinder jackets when viewed from either side.
    for(const z of [-1,1]){
      for(const k of [-1,1]){
        const x=s1Guide.xM*s;
        for(let j=-2;j<=2;j++)
          panel(j%2?orange:charcoal,x+j*.102,k*1.342,z*2.56,.082,.144,.025,0,0,-.27);
        for(const u of [-.38,.38])
          panel(status,x+u,k*1.17,z*2.537,.186,.046,.041,0,u*z);
      }
    }
    // Angular slotted dust cover around the recessed umbilical.
    for(const [u,y] of [[3.83,-.44],[1.05,-1.29]]){
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        part(cabin,bolt,titanium,s*u+.125*Math.cos(a),y+.125*Math.sin(a),1.966,.011,.016,.011,h);
      }
    }
  }
}

// Distances in metres in a frame travelling with the cabin. Batch repeated parts
// by section and coating, keeping the running gear separate from the airframe.
export function createClimber(canvas) {
  const station="S1";
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'high-performance'});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.08,4800);
  const probe=reflections(renderer);
  const optics=createOptics(renderer,matchMedia('(pointer:coarse)').matches);
  scene.environment=probe.texture;
  const cabin=new T.Group(),mast=new T.Group(),markers=new T.Group();
  scene.add(cabin,mast,markers);
  const fill=new T.HemisphereLight(0xd8ebff,0xa3bcd5,1);
  const sun=new T.DirectionalLight(0xffe4bd,4),rim=new T.DirectionalLight(0x95deff,2);
  sun.position.set(-6,6,3);rim.position.set(4,2,-5);scene.add(sun,rim,fill);
  for(const lamp of [sun,rim,fill])lamp.layers.enable(berthLayer);

  const metal=(color,metalness=.52,roughness=.39)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const lamp=color=>new T.MeshBasicMaterial({color,toneMapped:false});
  const steel=metal(0x75808a,.84,.37),titanium=metal(0xc6cbcf,.87,.225),charcoal=metal(0x283138,.59,.5),
    rubber=metal(0x101821,.23),ivory=metal(0xd2d1c5,.16,.62),orange=metal(0xc6612b,.21,.53),
    grey=metal(0x879199,.33),
    blue=lamp(0xb1faff),amber=lamp(0xffab45),red=lamp(0xff4727);
  const box=new T.BoxGeometry(),rounded=new RoundedBoxGeometry(1,1,1,2,.12);
  const strut=new T.CylinderGeometry(1,1,1,32),bolt=new T.CylinderGeometry(1,1,1,6);
  // Break up kilometre-long triangles. A single strip from horizon to
  // horizon flickers through the hull on multisampled WebGL targets.
  const ribbon=new T.CylinderGeometry(1,1,1,12,64);
  const guideSteel=metal(0x6b7782,.56,.53),guideEdge=metal(0xa7b3bc,.53,.43);
  const transform=new T.Object3D(),batches=new Map();
  function part(parent,geometry,paint,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    if(parent===mast){
      geometry=ribbon;
      paint=paint===titanium?guideEdge:guideSteel;
    }
    const key=[parent.id,geometry.id,paint.id].join('/');
    if(!batches.has(key))batches.set(key,{parent,geometry,paint,items:[]});
    transform.position.set(x,y,z); transform.rotation.set(rx,ry,rz); transform.scale.set(w,h,d);
    transform.updateMatrix();
    batches.get(key).items.push(transform.matrix.clone());
  }
  const panel=(...a)=>part(cabin,box,...a);
  const shell=(...a)=>part(cabin,rounded,...a);
  const rod=(paint,x,y,z,r,h,rx=0,rz=0)=>part(cabin,strut,paint,x,y,z,r,h,r,rx,0,rz);
  const sphere=new T.SphereGeometry(1,20,14);
  const oval=(paint,x,y,z,w,h,d)=>part(cabin,sphere,paint,x,y,z,w,h,d);
  const chalk=metal(0xbcc0bd,.24),matt=metal(0x545e64,.32),bronze=metal(0xb47f4a,.52);
  const shellCore=metal(0x8d999d,.38);
  const glass=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{light:{value:0},vacuum:{value:0}},
    vertexShader:`
      varying vec3 normalV,eyeV;
      varying vec2 coord;
      void main(){
        vec4 world=modelMatrix*instanceMatrix*vec4(position,1.);
        normalV=mat3(modelMatrix)*mat3(instanceMatrix)*normal;
        eyeV=cameraPosition-world.xyz;
        coord=uv;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      varying vec3 normalV,eyeV;
      varying vec2 coord;
      uniform float light,vacuum;
      void main(){
        vec2 q=coord-.5;
        vec3 n=normalize(normalV+vec3(q*.06,0.)),v=normalize(eyeV),r=reflect(-v,n);
        float rim=pow(1.-max(dot(n,v),0.),4.);
        float horizon=exp(-abs(r.y+.16-.11*r.x)*16.);
        float bevel=smoothstep(.38,.49,max(abs(q.x),abs(q.y)));
        float strip=pow(max(0.,1.-abs(r.x+r.y*.25-.39)),39.);
        vec3 sky=vec3(.014,.047,.081)+vec3(.27,.36,.42)*horizon+.26*strip;
        sky*=mix(.56,1.,light)*(1.-vacuum*.82);
        gl_FragColor=vec4(sky*(1.-.7*bevel),.29+.44*rim+.12*horizon+.16*bevel);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const parts={panel,shell,oval,rod,part,cabin,bolt,mast,strut,markers,glass,steel,titanium,charcoal,rubber,
    ivory,orange,grey,blue,amber,red,chalk,matt,bronze,shellCore,box};
  SpaceCar.assemble({...parts,port:ports(parts)});
  const status=lamp(0xfeb458),ready=new T.Color(0x80edff),held=new T.Color(0xffa63f),sealed=new T.Color(0x69ffc2);
  dockingHardware(parts,status);
  serviceLines(parts,status);
  for(const {parent,paint,geometry,items} of batches.values()){
    const mesh=new T.InstancedMesh(geometry,paint,items.length);
    items.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
    parent.add(mesh);
  }
  const beacons=[];
  for(const s of [-1,1])for(const k of [-1,1])for(const z of [-1,1]){
    beacons.push([s*s1Guide.xM,k*1.73,z*2.668,.77,.39,0xff962c]);
    beacons.push([s*7.348,k*1.1,z*s1Guide.zM,.82,.72,0xff421c]);
  }
  const halos=lampScatter(beacons);
  cabin.add(halos);
  const label=document.createElement('canvas'); label.width=1024; label.height=128;
  const ctx=label.getContext('2d');
  ctx.fillStyle='#18232e';ctx.textAlign='center';ctx.font='800 68px sans-serif';ctx.fillText('练秋湖  07',565,84);
  ctx.font='bold 24px monospace';ctx.fillText('CAUTION',130,51);ctx.fillText('L2    /    '+station,875,78);
  ctx.fillStyle='#c0441d';ctx.fillRect(68,64,124,6);
  const decal=new T.CanvasTexture(label);decal.colorSpace=T.SRGBColorSpace;
  const plate=new T.Mesh(new T.PlaneGeometry(3.45,.414),new T.MeshStandardMaterial({map:decal,transparent:true,alphaTest:.35}));
  plate.position.set(0,-.296,1.857);cabin.add(plate);
  // Stencils sit flush with the enamel, small enough to resolve on the
  // window pass. Keep the labels off the window openings and inspection covers.
  const mask=document.createElement('canvas');mask.width=4096;mask.height=384;
  const ink=mask.getContext('2d');
  for(let i=0;i<10;i++){
    if(i>=3 && i<=6)continue; // Clear the car nameplate and warning block.
    const x=Math.round((i+.5)*409.6);
    ink.fillStyle='#343632';
    ink.font='bold 13px monospace';
    ink.fillText('LQ  '+station+' / 0'+i,x-69,52);
    ink.fillRect(x-68,59,127,3);
    for(let k=0;k<12;k++)ink.fillRect(x-68+k*6,65,2+(k%3),11);
    ink.fillRect(x+23,66,36,5);
    for(const dx of [-164,164]){
      ink.fillRect(x+dx,31,22,4);
      ink.fillRect(x+dx,34,4,12);
      ink.fillRect(x+dx,334,17,5);
    }
    if(i===1||i===8){
      ink.fillStyle='#bc4622';ink.fillRect(x-88,161,173,8);
      ink.fillStyle='#303537';ink.font='bold 19px monospace';ink.fillText('SERVICE  PORT',x-85,194);
      ink.font='bold 12px monospace';ink.fillText('ISOLATE BEFORE ACCESS',x-86,216);
    }
  }
  const markings=new T.CanvasTexture(mask);markings.colorSpace=T.SRGBColorSpace;
  const dataStrip=new T.Mesh(new T.PlaneGeometry(8.6,.78),
    new T.MeshStandardMaterial({map:markings,transparent:true,alphaTest:.19}));
  dataStrip.position.set(0,-.457,1.848);cabin.add(dataStrip);
  // One small, fixed-size shadow map follows the climber. Never rasterise the
  // entire tether into this map as that would erase the millimetre-scale relief.
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  sun.castShadow=true;
  const shadowSize=matchMedia('(pointer:coarse)').matches?1024:2048;
  sun.shadow.mapSize.set(shadowSize,shadowSize);
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.2,far:43});
  sun.shadow.normalBias=.008;sun.shadow.bias=-.00018;
  cabin.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.transparent;o.receiveShadow=true;}});
  // Fine mottling and darker seals on the enamel. Seeded so replay stays identical.
  const grain=new Uint8Array(512*512*4);
  let seed=17;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const streak=Float32Array.from({length:512},()=>random()**6);
  const grooves=Float32Array.from({length:512},()=>random());
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const edge=Math.min(x,y,511-x,511-y);
    const grainNoise=random();
    const drip=streak[x]*(.34+.66*Math.sin(.015*y+.001*x)**2)*Math.exp(-y*.005);
    const seam=Math.exp(-edge*.14);
    const wear=Math.sin(x*.05+y*.027)+.45*Math.cos(y*.085)+Math.sin(.033*x-.025*y);
    const scratch=grooves[y]>.972?Math.max(0,Math.sin(.027*x+11*y))**8:0;
    const value=Math.min(253,214+grainNoise*31-seam*108-drip*91+wear*9);
    // Diffuse reflectance, roughness and metalness share a packed mask.
    grain.set([Math.max(0,value-33*scratch),Math.min(255,value+14+24*seam),Math.max(0,value-21*seam),255],(y*512+x)*4);
  }
  const paintMap=new T.DataTexture(grain,512,512);
  // The packed texture's G/B encode optical properties, never tint the paint.
  function coating(shader){
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb *= texture2D(map, vMapUv).rrr;');
  }
  paintMap.magFilter=T.LinearFilter;paintMap.minFilter=T.LinearMipmapLinearFilter;
  paintMap.generateMipmaps=true;paintMap.anisotropy=4;paintMap.needsUpdate=true;
  for(const mat of [chalk,ivory,steel,grey,matt,bronze,charcoal,orange,titanium,shellCore]){
    mat.onBeforeCompile=coating;
    mat.map=paintMap;mat.bumpMap=paintMap;mat.bumpScale=.0034;
    mat.roughnessMap=paintMap;mat.metalnessMap=paintMap;
  }
  scene.fog=new T.FogExp2(0xb6c0d3,0);
  const gantry=createGantry(scene);
  const fleet=createFleet(scene,cabin);
  const orbital=createStation(scene);
  const interior=new T.Scene(),viewer=new T.PerspectiveCamera(60,1,.04,72);
  interior.environment=probe.texture;
  const windowLight=new T.DirectionalLight(0xffefd9,2.3);
  interior.add(windowLight,new T.HemisphereLight(0xcfe6ff,0x8092a7,1.1));
  const gallery=createGallery(interior);
  const spineScene=new T.Scene();
  spineScene.environment=probe.texture;
  spineScene.environmentIntensity=.48;
  spineScene.add(new T.HemisphereLight(0xe2f4ff,0x96b1ca,1.25));
  let spine;
  function prepareSpine(){
    spine??=createSpineDeck(spineScene);
  }
  const wheelScene=new T.Scene(),wheel=createWheelDeck(wheelScene);
  wheelScene.environment=probe.texture;
  wheelScene.environmentIntensity=.62;
  const sunlight=new T.DirectionalLight(0xffecd4,2.4);
  wheelScene.add(sunlight,new T.HemisphereLight(0xdfedff,0x8ba8c5,1.35));
  const axis=new T.Vector3(0,1,0),normal=new T.Vector3(0,0,1),turn=new T.Quaternion();
  const horizontal=new T.Vector3(1,0,0),nadir=new T.Quaternion().setFromAxisAngle(horizontal,-Math.PI/2);
  function draw(shot,width,height,path) {
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
    const {timeSec:t,altitudeKm:h}=shot;
    const room=path.room;
    camera.aspect=width/height;
    camera.layers.set(path.cutaway?berthLayer:0);
    // Preserve sub-centimetre detail at capture and avoid depth fighting
    // on the far dock decks in the long shot.
    camera.near=room ? .08 : Math.max(.08,path.distance*.001);
    camera.far=Math.max(4800,path.distance+4100);
    camera.fov=Math.atan(path.tanHalfFov)*360/Math.PI;
    camera.position.fromArray(path.eye);
    if(room){
      viewer.aspect=camera.aspect;
      viewer.fov=room.spine?camera.fov:60;
      // Share projection depth on the wheel so the real hub occludes
      // the opposite side when looking up through the glazed roof.
      viewer.far=room.wheel || room.spine?camera.far:72;
      viewer.near=room.wheel || room.spine?camera.near:.04;
      viewer.updateProjectionMatrix();
      viewer.position.fromArray(room.eye);
      viewer.rotation.set(room.pitch,room.yaw,0,'YXZ');
      if(room.spine)camera.quaternion.copy(viewer.quaternion);
      else camera.quaternion.multiplyQuaternions(nadir,viewer.quaternion);
      // Both the observation deck and the rings face the same inertial Earth.
      camera.quaternion.premultiply(turn.setFromAxisAngle(axis,path.azimuth));
      if(room.wheel){
        viewer.quaternion.premultiply(turn.setFromAxisAngle(normal,room.angleRad));
      }
    }else{
      camera.lookAt(...path.focus);
      camera.rotateZ(path.bank);
    }
    camera.setViewOffset(width,height,(.5-path.x)*width,(.5-path.y)*height,width,height);
    // Absolute position, including reverse scrubbing. Blank the index bands at
    // transit speed, then brake them with the remaining station distance.
    const closing=shot.stationDistanceM;
    const travel=h*1000;
    // The lower ends are buried in the anchor shoes until the base leaves frame.
    const reach=840+5700*ease(36,56,t);
    const above=Math.min(reach,closing+collarY);
    const lengthBelow=Math.min(reach,h*1000+6.2);
    mast.scale.y=(above+lengthBelow)/1680;
    mast.position.y=(above-lengthBelow)/2;
    const braking=t>=58;
    markers.position.y=braking ? (closing+7)%36 : -(travel%36);
    markers.visible=shot.speedMps<410 || braking;
    gantry.update(t,h*1000,shot.reducedMotion);
    fleet.update(shot,camera);
    orbital.update(shot);
    status.color.copy(ready).lerp(held,shot.capture||0).lerp(sealed,shot.lock||0);
    const dawn=ease(11,24,t),vacuum=ease(31,46,t);
    const mist=ease(18,21,t)*(1-ease(23,24.65,t));
    // Match the linear radiance in the lower cloud shadow, then the warm
    // sunlit surface. The orbital background must not fog the station.
    const cloudBase=ease(14,17,t),sunlit=ease(21,24,t);
    scene.fog.color.setRGB(.33-.25*cloudBase+.40*sunlit,.44-.32*cloudBase+.28*sunlit,.59-.39*cloudBase+.12*sunlit);
    scene.fog.density=(.068+.97*mist)*(1-vacuum)/path.distance;
    halos.material.uniforms.power.value=(1-mist*.84)*(.45+.6*Math.pow(.5+.5*Math.cos(t*5),9)*(1-(shot.lock||0)));
    glass.uniforms.light.value=dawn;
    glass.uniforms.vacuum.value=vacuum;
    const climb=ease(1.5,8,t)*(1-ease(15.5,16.5,t));
    // The flash period tracks the service decks. Average the illumination
    // over the shutter as the slats pass too fast to resolve individually.
    const bay=travel<58?8:12;
    const phase=(travel+3)*Math.PI*2/bay;
    const contrast=shot.reducedMotion?0:1-ease(45,140,shot.speedMps);
    const slots=(.5+.5*Math.cos(phase))**3;
    const shadow=climb*(.31+contrast*(slots-.31));
    scene.environmentIntensity=.34+.52*dawn-.66*vacuum-.071*shadow;
    fill.intensity=.32+.54*dawn-.73*vacuum;
    sun.intensity=(3.21+1.17*dawn+1.3*vacuum)*(1-.38*shadow);
    sun.position.set(-19,13.4-8.2*dawn+10*vacuum,8.4-4.4*vacuum);
    rim.intensity=2.6+.61*dawn-1.88*vacuum;
    rim.color.setRGB(.36+.66*dawn,.68+.22*dawn,1-.2*dawn);
    renderer.toneMappingExposure=.94-.15*dawn+.05*vacuum;
    optics.begin(width,height);
    renderer.render(scene,camera);
    if(room){
      if(room.spine){
        prepareSpine();
        spine.update(room.spine,shot.player?.passage?.opening);
      }else{
        // Transform the same orbital sun into the room's local axes.
        const light=room.wheel?sunlight:windowLight;
        light.position.copy(sun.position).applyAxisAngle(axis,(room.angleRad??0)-path.azimuth)
          .applyAxisAngle(horizontal,Math.PI/2);
        if(room.wheel)wheel.update(room.wheel,shot.player?.passage?.opening);
        else gallery.update(room.open,t,room.systems,room.eye);
      }
      renderer.autoClear=false;
      // The sealed central tube replaces the solid bearing and tether LOD.
      if(!room.wheel || room.wheel.radiusM<bearingM-1)renderer.clearDepth();
      renderer.render(room.spine?spineScene:room.wheel?wheelScene:interior,viewer);
      renderer.autoClear=true;
    }
    optics.finish(room?viewer:camera,path,shot);
  }
  function dispose() {
    fleet.dispose();
    optics.dispose();spine?.dispose();wheel.dispose();gallery.dispose();orbital.dispose();gantry.dispose();probe.dispose();sun.shadow.dispose();paintMap.dispose();
    for(const {geometry,paint} of batches.values()){geometry.dispose();paint.dispose();}
    scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
    halos.geometry.dispose();halos.material.dispose();
    markings.dispose();dataStrip.geometry.dispose();dataStrip.material.dispose();
    decal.dispose();plate.geometry.dispose();plate.material.dispose();renderer.dispose();renderer.forceContextLoss();
  }
  // The station loop is suspended while the sortie borrows this canvas.
  function drawHangar(scene,camera,width,height){
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
    renderer.toneMappingExposure=1;
    scene.environment=probe.texture;
    renderer.setRenderTarget(null);
    camera.aspect=canvas.width/canvas.height;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  return {draw,drawHangar,dispose};
}
