import * as T from '../monster-rise/assets/three.module.js';
import {createCrateSmoke} from './crate-smoke.js';
import {AMMO,DROP,GUN,HELMET,MAX_DROPS,PACK,VEST,crateItems,isTaken,lootColors} from './loot.js';
import {MAX_PLAYERS} from './rules.js';
import {createLootModels,groundWeaponGeometry} from './loot-models.js';

const linear=hex=>new T.Color(hex).convertSRGBToLinear();
const markerColors=lootColors.map(linear);
const ammoTints=[0xffe4b3,0xc7ffce,0xbdd9ff].map(linear);
const gearTints=[0xdfdfda,0xd8ecff,0xffe5bd].map(linear);
const crateDistance=240, markerDistance=22, cellSize=48;

function canopyGeometry() {
  const shell=new T.SphereGeometry(4.15,18,5,0,Math.PI*2,0,Math.PI/2);
  const geometry=shell.toNonIndexed().scale(1,.42,1);
  shell.dispose();
  const {position}=geometry.attributes, colors=new Float32Array(position.count*3);
  const panels=[linear(0xf48658),linear(0xe8d7ad)];
  for(let i=0;i<position.count;i+=3) {
    const x=position.getX(i)+position.getX(i+1)+position.getX(i+2);
    const z=position.getZ(i)+position.getZ(i+1)+position.getZ(i+2);
    const panel=panels[Math.floor((Math.atan2(z,x)+Math.PI)*3/Math.PI)%2];
    for(let j=0;j<3;j++) panel.toArray(colors,(i+j)*3);
  }
  return geometry.setAttribute('color',new T.BufferAttribute(colors,3));
}

function beaconGeometry() {
  const height=22;
  const geometry=new T.CylinderGeometry(1.8,.42,height,10,9,true).translate(0,height/2+1.45,0);
  const {position}=geometry.attributes, colors=new Float32Array(position.count*4), light=linear(0xff9862);
  for(let i=0;i<position.count;i++) {
    const progress=(position.getY(i)-1.45)/height;
    light.toArray(colors,i*4); colors[i*4+3]=.32*Math.max(0,1-progress)**1.35;
  }
  return geometry.setAttribute('color',new T.BufferAttribute(colors,4));
}

function groundMarkerGeometry() {
  const geometry=new T.RingGeometry(0,1,24,5).rotateX(-Math.PI/2);
  const {position}=geometry.attributes, colors=new Float32Array(position.count*4).fill(1);
  for(let i=0;i<position.count;i++) {
    const radius=Math.hypot(position.getX(i),position.getZ(i));
    if(radius<.7) {
      colors[i*4]=colors[i*4+1]=colors[i*4+2]=.045;
      colors[i*4+3]=.64*Math.max(0,1-radius/.61);
    } else colors[i*4+3]=Math.max(0,1-Math.abs(radius-.8)/.15);
  }
  return geometry.setAttribute('color',new T.BufferAttribute(colors,4));
}

export function createLootArt(scene,arena,firearms,visibleDistance=150) {
  const {supplies,death,airdrop}=createLootModels();
  const guns=firearms.map(model=>model && groundWeaponGeometry(model.geometry));
  const chute=canopyGeometry(), beacon=beaconGeometry(), ring=groundMarkerGeometry();
  const rigging=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([
    -3.72,4.66,1.85, -.68,1.43,.55, 3.72,4.66,1.85, .68,1.43,.55,
    -3.72,4.66,-1.85, -.68,1.43,-.55, 3.72,4.66,-1.85, .68,1.43,-.55,
  ],3));
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  const canopyPaint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const beaconPaint=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false});
  const ringPaint=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.56,depthWrite:false});
  const ropePaint=new T.LineBasicMaterial({color:linear(0xd8d9c5),transparent:true,opacity:.77});
  const pose=new T.Object3D();
  const loose=[], airdrops=[];
  const cells=new Map();
  const deathCrates=batch(death,paint,MAX_PLAYERS);
  const smoke=createCrateSmoke(MAX_PLAYERS);
  scene.add(smoke.mesh);
  let groundLoot, groundHeights, gunBatches, supplyBatches, markers;
  let lastPlayers, playerCrates=[];

  function batch(geometry,material,capacity,tinted=false) {
    const mesh=new T.InstancedMesh(geometry,material,capacity);
    mesh.count=0; mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if(tinted) mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    return mesh;
  }

  function clearLoot() {
    for(const mesh of loose) {scene.remove(mesh); mesh.dispose();}
    for(const {group} of airdrops) scene.remove(group);
    loose.length=airdrops.length=0; cells.clear();
  }

  function reset(loot) {
    clearLoot(); groundLoot=loot;
    groundHeights=loot.map(item=>item.y ?? arena.heightAt(item.x,item.z));
    const gunCounts=[], counts=[];
    for(const item of loot) {
      const tally=item.type===GUN?gunCounts:counts, key=item.type===GUN?item.value:item.type;
      tally[key]=(tally[key] ?? 0)+1;
    }
    function looseBatch(geometry,count,tinted=false) {
      const mesh=batch(geometry,paint,(count ?? 0)+MAX_DROPS,tinted);
      loose.push(mesh);
      return mesh;
    }
    gunBatches=guns.map((geometry,id)=>geometry && looseBatch(geometry,gunCounts[id]));
    supplyBatches=supplies.map((geometry,type)=>geometry && looseBatch(geometry,counts[type],type===AMMO || type===PACK || type===HELMET || type===VEST));
    markers=batch(ring,ringPaint,loot.length+MAX_DROPS,true); loose.push(markers);
    for(const [index,item] of loot.entries()) {
      if(item.type!==DROP) {
        const key=Math.floor(item.x/cellSize)*1024+Math.floor(item.z/cellSize);
        if(!cells.has(key)) cells.set(key,[]);
        cells.get(key).push(index);
        continue;
      }
      const group=new T.Group(), parachute=new T.Group();
      const shell=new T.Mesh(chute,canopyPaint); shell.position.y=4.66;
      parachute.add(shell,new T.LineSegments(rigging,ropePaint));
      const glow=new T.Mesh(beacon,beaconPaint);
      group.add(new T.Mesh(airdrop,paint),parachute,glow);
      group.rotation.y=index*.91;
      scene.add(group); airdrops.push({index,item,group,parachute,glow});
    }
  }

  function addInstance(mesh,x,y,z,yaw,scale,color) {
    pose.position.set(x,y,z); pose.rotation.y=yaw; pose.scale.setScalar(scale); pose.updateMatrix();
    mesh.setMatrixAt(mesh.count,pose.matrix);
    if(color) mesh.setColorAt(mesh.count,color);
    mesh.count++;
  }

  function upload(mesh) {
    mesh.visible=mesh.count>0;
    if(!mesh.visible) return;
    mesh.instanceMatrix.updateRange.count=mesh.count*16;
    mesh.instanceMatrix.needsUpdate=true;
    if(mesh.instanceColor) {
      mesh.instanceColor.updateRange.count=mesh.count*3;
      mesh.instanceColor.needsUpdate=true;
    }
  }

  function update(loot,taken,dropped,tick,focusX,focusZ,players=[],crateAgeMs) {
    if(loot!==groundLoot) reset(loot);
    for(const mesh of loose) mesh.count=0;
    deathCrates.count=smoke.mesh.count=0;
    function add(item,y,angle) {
      const distance=(item.x-focusX)**2+(item.z-focusZ)**2;
      if(item.type===DROP || distance>visibleDistance**2 || tick<(item.tick ?? 0)) return;
      const gun=item.type===GUN;
      const mesh=gun?gunBatches[item.value]:supplyBatches[item.type];
      if(!mesh) return;
      const color=mesh.instanceColor?(item.type===AMMO?ammoTints[item.value]:gearTints[item.value-1]):null;
      addInstance(mesh,item.x,y+.028,item.z,angle,1,color);
      if(distance<markerDistance**2)
        addInstance(markers,item.x,y+.022,item.z,0,gun ? .79 : .43,markerColors[item.type]);
    }
    if(Number.isFinite(focusX) && Number.isFinite(focusZ)) {
      if(lastPlayers!==players) {
        lastPlayers=players;
        playerCrates=players.map((player,i)=>crateItems(player).length?i:-1).filter(i=>i>=0);
      }
      for(const i of playerCrates) {
        const player=players[i];
        const age=crateAgeMs?crateAgeMs(i):Infinity;
        if(age>=0 && (player.x-focusX)**2+(player.z-focusZ)**2<crateDistance**2) {
          addInstance(deathCrates,player.x,player.y+.025,player.z,player.yaw*Math.PI/128,1);
          smoke.add(player,i,age);
        }
      }
      const minX=Math.floor((focusX-visibleDistance)/cellSize), maxX=Math.floor((focusX+visibleDistance)/cellSize);
      const minZ=Math.floor((focusZ-visibleDistance)/cellSize), maxZ=Math.floor((focusZ+visibleDistance)/cellSize);
      for(let x=minX;x<=maxX;x++) for(let z=minZ;z<=maxZ;z++) {
        const indices=cells.get(x*1024+z);
        if(!indices) continue;
        for(const i of indices) if(!isTaken(taken,i)) add(loot[i],groundHeights[i],i*.91);
      }
      dropped.forEach(item=>add(item,item.y,item.id*.91));
    }
    for(const mesh of loose) upload(mesh);
    upload(deathCrates);
    smoke.flush();
    for(const {index,item,group,parachute,glow} of airdrops) {
      group.visible=!isTaken(taken,index) && tick>=item.tick-100;
      if(!group.visible) continue;
      const above=Math.max(0,(item.tick-tick)*.85);
      group.position.set(item.x,groundHeights[index]+above,item.z);
      parachute.visible=above>0; glow.visible=above===0;
      if(glow.visible) {
        const spread=1+.08*Math.sin(tick*.09);
        glow.scale.set(spread,1,spread);
      }
    }
  }

  return {
    update,
    dispose() {
      clearLoot(); scene.remove(deathCrates,smoke.mesh); deathCrates.dispose(); smoke.dispose();
      for(const asset of [...supplies,...guns,death,airdrop,chute,beacon,ring,rigging,paint,canopyPaint,beaconPaint,ringPaint,ropePaint])
        asset?.dispose();
    }
  };
}
