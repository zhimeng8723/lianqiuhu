import * as T from '../monster-rise/assets/three.module.js';
import {SOLDIER_METRICS as M,buildSoldierRigGeometries,soldierPalettes} from '../cf-trial/soldier-model.js';
import {MAX_PLAYERS} from './rules.js';

const sides=[-1,1], down=new T.Vector3(0,-1,0), panels=14, sections=12;
export const PARACHUTE_MAX_NEAR=4;

function canopyPoint(span,angle,bulge=0) {
  const tip=span*span, chord=Math.sin(angle);
  const thickness=.20-.07*chord+bulge;
  return [span*2.8,-.63*tip+thickness*Math.cos(angle),(.99-.25*tip)*chord+.23*tip];
}

function canopyGeometry() {
  const positions=[], colors=[], indices=[];
  const palette=[0xef8951,0xffebc9,0x267c84,0x2e9497,0x2e9497,0x267c84,0xffebc9].map(hex=>new T.Color(hex));
  for(let cell=0;cell<panels;cell++) {
    const color=palette[Math.min(cell,panels-1-cell)], base=positions.length/3;
    for(let rib=0;rib<3;rib++) {
      const span=(cell+rib/2)*2/panels-1;
      for(let k=0;k<=sections;k++) {
        positions.push(...canopyPoint(span,k*2*Math.PI/sections,rib===1?.025:0));
        colors.push(color.r,color.g,color.b);
        if(rib<2 && k<sections) {
          const a=base+rib*(sections+1)+k, b=a+sections+1;
          indices.push(a,a+1,b,a+1,b+1,b);
        }
      }
    }
    if(cell===0 || cell===panels-1) {
      const rim=base+(cell===0?0:2*(sections+1));
      for(let k=1;k<sections-1;k++) {
        if(cell===0) indices.push(rim,rim+k+1,rim+k);
        else indices.push(rim,rim+k,rim+k+1);
      }
    }
  }
  const geometry=new T.BufferGeometry().setIndex(indices)
    .setAttribute('position',new T.Float32BufferAttribute(positions,3))
    .setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  return geometry;
}

const lineAnchors=sides.flatMap(side=>[[-.78,side*.52],[.9,side*.57],[0,side*.89]]
  .map(([angle,span])=>new T.Vector3(...canopyPoint(span,Math.PI+angle))));

function bone(parent,x,y,z) {
  const joint=new T.Bone();
  joint.position.set(x,y,z); parent.add(joint);
  return joint;
}

function createPilot(root,template,bodyPaint,visorPaint,badgePaint) {
  const body=new T.SkinnedMesh(template.bodyGeo,bodyPaint);
  root.add(body);
  const pelvis=bone(body,0,M.PELVIS_Y,0), spine=bone(pelvis,0,M.SPINE_Y,0);
  const chest=bone(spine,0,M.CHEST_Y,0), head=bone(chest,0,M.HEAD_Y,M.HEAD_Z);
  const arms=sides.map(side=>{
    const shoulder=bone(chest,side*M.SHOULDER_X,M.SHOULDER_Y,M.SHOULDER_Z);
    const elbow=bone(shoulder,0,-M.UPPER_ARM_LEN,0), wrist=bone(elbow,0,-M.FOREARM_LEN,0);
    return {shoulder,elbow,wrist};
  });
  const legs=sides.map(side=>{
    const hip=bone(pelvis,side*M.HIP_X,0,0), knee=bone(hip,0,-M.THIGH_LEN,0);
    const ankle=bone(knee,0,-M.SHIN_LEN,0);
    return {hip,knee,ankle};
  });
  root.updateMatrixWorld(true);
  const skeleton=new T.Skeleton([pelvis,spine,chest,head,
    ...arms.flatMap(({shoulder,elbow,wrist})=>[shoulder,elbow,wrist]),
    ...legs.flatMap(({hip,knee,ankle})=>[hip,knee,ankle])]);
  const badge=new T.SkinnedMesh(template.badgeGeo,badgePaint);
  root.add(badge); head.add(new T.Mesh(template.visorGeo,visorPaint));
  body.bind(skeleton); badge.bind(skeleton,body.bindMatrix);
  return {pelvis,head,arms,legs,skeleton};
}

export function createParachuteView(scene) {
  const fabric=canopyGeometry();
  const fabricPaint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const bodyPaint=new T.MeshLambertMaterial({vertexColors:true});
  const visorPaint=new T.MeshLambertMaterial({color:0x243b43});
  const badgePaint=new T.MeshLambertMaterial({color:0x8bcdca});
  const ropePaint=new T.LineBasicMaterial({color:0xfff2d6,transparent:true,opacity:.82});
  const templates=soldierPalettes.map(buildSoldierRigGeometries);
  const wing=new T.InstancedMesh(fabric,fabricPaint,MAX_PLAYERS);
  wing.frustumCulled=false; wing.count=0; wing.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const linePositions=new Float32Array(MAX_PLAYERS*lineAnchors.length*6);
  const lineGeometry=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(linePositions,3).setUsage(T.DynamicDrawUsage));
  lineGeometry.setDrawRange(0,0);
  const lines=new T.LineSegments(lineGeometry,ropePaint);
  lines.frustumCulled=false;
  const group=new T.Group();
  group.add(wing,lines); scene.add(group);
  const pilots=Array.from({length:MAX_PLAYERS},(_,slot)=>{
    const root=new T.Group();
    root.visible=false; group.add(root);
    return {root,...createPilot(root,templates[slot%2],bodyPaint,visorPaint,badgePaint),
      elapsed:0,heading:0,bank:0,speed:0,active:false};
  });
  const canopy=new T.Object3D(), point=new T.Vector3(), grip=new T.Vector3(), limb=new T.Vector3(), forearm=new T.Quaternion();

  function glide(slot,x,y,z,yaw,vx,vz,dt,opening) {
    const pilot=pilots[slot], {root,pelvis,head,arms,legs}=pilot;
    if(!root.visible) {
      pilot.elapsed=opening?0:.75; pilot.heading=yaw; pilot.bank=pilot.speed=0;
    }
    pilot.active=true; root.visible=true;
    pilot.elapsed+=dt;
    const easing=1-Math.exp(-dt*8), fullSteerSpeed=25;
    const turn=Math.atan2(Math.sin(yaw-pilot.heading),Math.cos(yaw-pilot.heading));
    pilot.heading+=turn*easing;
    const sin=Math.sin(pilot.heading), cos=Math.cos(pilot.heading);
    const steer=T.MathUtils.clamp((vx*cos+vz*sin)/fullSteerSpeed+turn*.55,-1,1);
    pilot.bank+=(-steer*.26-pilot.bank)*easing;
    pilot.speed+=(T.MathUtils.clamp((vx*sin-vz*cos)/fullSteerSpeed,-1,1)-pilot.speed)*easing;
    const open=T.MathUtils.smoothstep(pilot.elapsed,0,.66), settling=Math.sin(pilot.elapsed*8)*Math.exp(-pilot.elapsed*3);
    const sway=Math.sin(pilot.elapsed*2.25+slot*.7), bank=pilot.bank+.027*sway;
    root.position.set(x,y,z); root.rotation.y=-pilot.heading;
    pelvis.position.set(.035*sway,M.PELVIS_Y+.12+.025*Math.sin(pilot.elapsed*4.5),.02);
    pelvis.rotation.set(-.12+.075*pilot.speed+.18*settling,0,bank*.95);
    head.rotation.set(.09,turn*.12,-bank*.35);
    for(let i=0;i<sides.length;i++) {
      const side=sides[i], {shoulder,elbow}=arms[i], {hip,knee,ankle}=legs[i];
      limb.set(side*(.68+.24*open),-.43+side*bank*.45,-.32).normalize();
      shoulder.quaternion.setFromUnitVectors(down,limb);
      limb.set(side*.06,.93,-.31-.25*(1-open)).normalize();
      forearm.setFromUnitVectors(down,limb);
      elbow.quaternion.copy(shoulder.quaternion).invert().multiply(forearm);
      hip.rotation.set(.46-.12*pilot.speed+.17*settling+side*(.055*sway+bank*.28),0,side*.14);
      knee.rotation.x=-.63-.17*settling-side*.05*sway;
      ankle.rotation.x=-.17;
    }

    canopy.position.set(-bank*.35,2.65+open*1.17,.17+pilot.speed*.13);
    canopy.rotation.set(.11-pilot.speed*.10-.19*settling,0,bank);
    canopy.scale.set(.23+open*.77,.40+open*.60,.44+open*.56);
    canopy.updateMatrix(); root.updateMatrixWorld(true);
    canopy.matrixWorld.multiplyMatrices(root.matrixWorld,canopy.matrix);
    const index=wing.count++;
    wing.setMatrixAt(index,canopy.matrixWorld);
    for(let i=0;i<arms.length;i++) {
      grip.set(0,-.06,0).applyMatrix4(arms[i].wrist.matrixWorld);
      for(let j=0;j<3;j++) {
        const anchor=i*3+j, offset=(index*lineAnchors.length+anchor)*6;
        point.copy(lineAnchors[anchor]).applyMatrix4(canopy.matrixWorld).toArray(linePositions,offset);
        grip.toArray(linePositions,offset+3);
      }
    }
  }

  return {
    begin() {wing.count=0; for(const pilot of pilots) pilot.active=false;},
    glide,
    end() {
      for(const pilot of pilots) pilot.root.visible=pilot.active;
      lineGeometry.setDrawRange(0,wing.count*lineAnchors.length*2);
      if(wing.count) {wing.instanceMatrix.needsUpdate=true; lineGeometry.attributes.position.needsUpdate=true;}
    },
    dispose() {
      scene.remove(group);
      for(const {skeleton} of pilots) skeleton.dispose();
      for(const {bodyGeo,visorGeo,badgeGeo} of templates) {bodyGeo.dispose(); visorGeo.dispose(); badgeGeo.dispose();}
      wing.dispose(); fabric.dispose(); lineGeometry.dispose();
      fabricPaint.dispose(); bodyPaint.dispose(); visorPaint.dispose(); badgePaint.dispose(); ropePaint.dispose();
    }
  };
}

export function frameParachute(camera,x,y,z,yaw,pitch,aspect) {
  const forwardX=Math.sin(yaw), forwardZ=-Math.cos(yaw);
  // Raise the camera when looking down so the landing area and canopy share the frame.
  const tilt=Math.sin(pitch), height=5-tilt*(tilt<0?4.5:2.25);
  const distance=9.4*Math.max(1,.58/(aspect || 1));
  camera.position.set(x-forwardX*distance-forwardZ*1.1,y+height,z-forwardZ*distance+forwardX*1.1);
  camera.lookAt(x+forwardX*3.7,y+1.8+tilt*2.65,z+forwardZ*3.7);
}
