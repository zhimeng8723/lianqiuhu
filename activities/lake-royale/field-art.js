import * as T from '../monster-rise/assets/three.module.js';
import {ABOARD,BOARD_TICK,EXIT_TICK,FLIGHT_HEIGHT,GLIDING,PENDING,WAITING,planeAt} from './flight.js';
import {createLootArt} from './loot-art.js';
import {bake} from './loot-models.js';

const cream=0xe0e5df, navy=0x234358, coral=0xff8046, cyan=0x70dfd9;

export function createFieldArt(scene,arena,firearms,lootRange) {
  const color=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const box=new T.BoxGeometry(), tube=new T.CylinderGeometry(1,1,1,16);
  const dome=new T.SphereGeometry(1,18,10), tail=new T.CylinderGeometry(.6,2.72,8,16);
  const wing=new T.BoxGeometry(1,1,1), fin=new T.BoxGeometry(1,1,1);
  const ring=new T.RingGeometry(7.8,8.05,48);
  // Taper the wing tips and sweep back the leading edge of the tail.
  const tips=wing.attributes.position, top=fin.attributes.position;
  for(let i=0;i<tips.count;i++) {
    if(tips.getX(i)>0) tips.setZ(i,tips.getZ(i)*.43+.35);
    if(top.getY(i)>0) top.setZ(i,top.getZ(i)*.46+.47);
  }
  wing.computeVertexNormals(); fin.computeVertexNormals();
  const across=Math.PI/2;
  const shell=[
    [tube,cream,0,0,0,2.68,19,2.68,across],
    [dome,cream,0,0,-9.45,2.68,2.68,3.85],
    [dome,navy,0,.98,-10.32,2.51,1.04,2.86],
    [tail,navy,0,.24,13.45,1,1,1,across],
    [tube,coral,0,0,8.88,2.7,1.22,2.7,across],
    [fin,navy,0,3.25,13.49,.48,6,5.1],
    [fin,coral,0,5.39,14.55,.5,1.64,3.55],
    [box,cream,0,1.1,14.2,13.3,.38,2.6]
  ];
  const rotors=[];
  for(const side of [-1,1]) {
    shell.push([wing,cream,side*10.4,1.14,.4,side*17,.62,6],
      [box,navy,side*18.9,1.48,2.51,.29,1.28,2.6],
      [box,coral,side*17.7,1.16,2.32,2.25,.64,2.56],
      [box,navy,side*15.9,1.46,2,.37,.1,2.8],
      [box,coral,side*6.45,1.1,14.2,.62,.41,2.64],
      [box,coral,side*2.58,-.65,.3,.17,.51,16.2],
      [box,navy,side*2.64,.23,.3,.16,.43,16.2]);
    for(let i=0;i<10;i++) shell.push([box,navy,side*2.36,1.25,i*1.53-7.25,.21,.54,.64]);
    for(const x of [6.5,12.4]) {
      shell.push([tube,navy,side*x,.33,-1.1,1.12,4.8,1.12,across],
        [tube,coral,side*x,.33,-3.38,1.16,.48,1.16,across],
        [dome,cream,side*x,.33,-3.7,.54,.54,1.03]);
      rotors.push([side*x,.33,-3.85]);
    }
  }
  // All fixed panels share one draw. Only the four propellers move.
  const plane=new T.Mesh(bake(shell,false),color);
  const blades=bake([[box,navy,0,0,0,4.5,.2,.13],[box,navy,0,0,0,.2,4.5,.13]],false);
  const props=new T.InstancedMesh(blades,color,rotors.length), matrix=new T.Matrix4();
  plane.add(props); plane.visible=false;
  const [rx,rz]=arena.rally, baseY=arena.heightAt(rx,rz)+.08;
  const posts=[[ring,cyan,0,0,0,1,1,1,-across]];
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4, x=Math.cos(a)*8.6,z=Math.sin(a)*8.6;
    if(!arena.contains(rx+x,rz+z)) continue;
    const y=arena.heightAt(rx+x,rz+z)-baseY;
    posts.push([box,navy,x,y+.68,z,.26,1.34,.26],[box,cyan,x,y+1.28,z,.33,.12,.33]);
  }
  const hub=new T.Mesh(bake(posts,false),color);
  hub.position.set(rx,baseY,rz);
  scene.add(plane,hub);
  for(const source of [box,tube,dome,tail,wing,fin,ring]) source.dispose();

  const lootArt=createLootArt(scene,arena,firearms,lootRange);
  function airframe(route,tick,now) {
    const flying=!!route && tick>=BOARD_TICK-2 && tick<=EXIT_TICK;
    plane.visible=flying;
    if(flying) {
      const [x,z]=planeAt(route,tick);
      plane.position.set(x,FLIGHT_HEIGHT,z); plane.rotation.y=-route.yaw;
      for(let i=0;i<rotors.length;i++) {
        matrix.makeRotationZ(now*.045+i).setPosition(...rotors[i]);
        props.setMatrixAt(i,matrix);
      }
      props.instanceMatrix.needsUpdate=true;
    }
    hub.visible=tick<BOARD_TICK;
  }
  return {
    airframe,markLoot:lootArt.update,
    depthRange(eye,focus,state) {
      if(!state) return 120;
      if(focus?.stage===WAITING) return 150;
      if(focus?.stage!==ABOARD && focus?.stage!==GLIDING) return Infinity;
      let range=plane.visible?eye.distanceTo(plane.position)+25:0;
      for(const player of state.players) {
        if(player.stage===ABOARD || player.stage===PENDING) continue;
        if(player.stage!==GLIDING) return Infinity;
        // Include the canopy and the displacement between two snapshots.
        range=Math.max(range,eye.distanceTo(player)+15);
      }
      return range;
    },
    dispose() {
      lootArt.dispose(); scene.remove(plane,hub);
      props.dispose(); blades.dispose(); color.dispose(); plane.geometry.dispose(); hub.geometry.dispose();
    }
  };
}
