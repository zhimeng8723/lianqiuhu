import {OBJECTS, random} from './config.js';
import {entityDistance, nearestRoad, splitRoads, trafficRoutes, constrainAuthoredMovement} from './authored-world.js';
import {SpatialGrid} from './spatial.js';

export const MAP = {};
let campus, floors, stride, roads, routes;
const water = -32768;

export function installCampus(manifest, bytes, level) {
  campus = manifest;
  const bounds = manifest.bounds;
  stride = bounds.maxX-bounds.minX+1;
  const points = stride*(bounds.maxZ-bounds.minZ+1);
  floors = new Int16Array(bytes,0,points);
  Object.assign(MAP,{bounds,spawn:{x:level.center[0],z:level.center[1]},axis:level.axis,
    spawnYaw:level.yaw,spawnPitch:.42});
  roads = splitRoads(campus.roads);
  routes = trafficRoutes(roads);
  return points*2;
}

function sample(x,z) {
  const b=MAP.bounds;
  x=Math.round(x); z=Math.round(z);
  if(x<b.minX || x>b.maxX || z<b.minZ || z>b.maxZ) return water;
  return floors[(z-b.minZ)*stride+x-b.minX];
}
export function heightAt(x,z) {
  const h=sample(x,z);
  return h===water ? 0 : h/100;
}
export function walkableAt(x,z,radius=0,{ignoreRivers=false}={}) {
  const b=MAP.bounds, r=Math.min(1.4,radius);
  if(x<b.minX+r || x>b.maxX-r || z<b.minZ+r || z>b.maxZ-r) return false;
  return ignoreRivers || (sample(x,z)!==water && sample(x-r,z)!==water &&
    sample(x+r,z)!==water && sample(x,z-r)!==water && sample(x,z+r)!==water);
}
const safeRadius=47;
export function regionAt(x,z) {
  const d=Math.hypot(x-MAP.spawn.x,z-MAP.spawn.z);
  return d<safeRadius?'forest':d<85?'rural':z < -54?'industrial':'city';
}
export function keepOutsideForest(x,z,inset=2) {
  const dx=x-MAP.spawn.x,dz=z-MAP.spawn.z,d=Math.hypot(dx,dz);
  if(d>=safeRadius+inset) return {x,z};
  const scale=(safeRadius+inset)/(d||1);
  return {x:MAP.spawn.x+(d?dx:1)*scale,z:MAP.spawn.z+dz*scale};
}
export function constrainWorldMovement(world,...motion) {
  return constrainAuthoredMovement(world.authoredData,...motion);
}

export function createWorld(seed,occupied=new SpatialGrid()) {
  const rng=random(seed);
  const world={seed,authored:true,authoredData:{walkableAt},bounds:MAP.bounds,roads,routes,
    shorelines:campus.shorelines,objects:[],spawnPoints:[],interestPoints:[]};
  const add=(kind,x,z,extra={})=>{
    const def=OBJECTS[kind];
    const entity={id:world.objects.length+1,kind,x,z,y:heightAt(x,z),yaw:rng()*Math.PI*2,
      hp:def.hp,maxHp:def.hp,radius:def.radius,height:def.height,state:0,destroyed:false,version:0,...extra};
    world.objects.push(entity);
    return entity;
  };
  for(const [index,lot] of campus.buildings.entries()) {
    const [x,z]=lot.center;
    const kind=lot.code==='G6'?'landmark':lot.height<12?'hut':lot.height<20?'warehouse':'building';
    const entity=add(kind,x,z,{authored:true,campusBuilding:index,footprint:lot.outline,height:lot.height,
      yaw:0,radius:Math.max(...lot.outline.map(([px,pz])=>Math.hypot(px-x,pz-z)))});
    if(kind==='landmark') world.landmark=entity;
  }
  for(const [x,y,z,height,variant] of campus.trees) {
    add('tree',x,z,{y,height,color:variant,radius:Math.min(.8,Math.max(.2,height*.09))});
  }
  // Both directions on the deck offer enough supplies for the first evolution.
  const [u,v]=MAP.axis, {x:cx,z:cz}=MAP.spawn;
  for(const sign of [-1,1]) {
    for(let pocket=0;pocket<7;pocket++) for(let slot=0;slot<5;slot++) {
      const along=sign*(2+pocket*5.9+slot%3*1.25);
      const across=(pocket%2===0?1:-1)*(1.2+Math.floor(slot/3)*1.4);
      add(slot%2===0?'crate':'bush',cx+u*along-v*across,cz+v*along+u*across,{supplyCamp:0});
    }
    world.interestPoints.push({kind:'camp',name:'月亮桥补给',x:cx+sign*u*20,z:cz+sign*v*20});
  }
  const garden=['bush','crate','hut'];
  const roadside=['lamp','stall','barrel','car','car','container','fuelTank'];
  // Neighboring prop sites are at least 11 m apart, so only fixed scenery
  // and bridge supplies need checking while placing them.
  occupied.rebuild(world.objects);
  const {minX,maxX,minZ,maxZ}=MAP.bounds;
  for(let z=minZ+8;z<maxZ-8;z+=15) for(let x=minX+8;x<maxX-8;x+=15) {
    const px=x+(rng()-.5)*4,pz=z+(rng()-.5)*4;
    if(!walkableAt(px,pz,2) || Math.hypot(px-cx,pz-cz)<42) continue;
    const near=nearestRoad(world,px,pz);
    if(near && near.distance<near.road.width+1) continue;
    const kinds=near && near.distance<11?roadside:garden;
    const kind=kinds[Math.floor(rng()*kinds.length)];
    const clearance=OBJECTS[kind].radius+.5;
    const nearby=occupied.querySegment(px-clearance,pz-clearance,px+clearance,pz+clearance);
    if(nearby.some(e=>entityDistance(e,px,pz)<clearance)) continue;
    add(kind,px,pz,{color:Math.floor(rng()*4),parked:kind==='car'});
  }
  for(const [i,road] of roads.entries()) {
    const x=(road.a.x+road.b.x)/2,z=(road.a.z+road.b.z)/2;
    if(!walkableAt(x,z)) continue;
    const region=regionAt(x,z);
    world.spawnPoints.push({kind:'road',x,z,region});
    if(i%4===0) for(const kind of ['foot','air']) world.spawnPoints.push({kind,x,z,region});
  }
  for(const route of routes) {
    const {x,z}=route.points[0];
    add('car',x,z,{routeId:route.id,progress:0,traffic:true,trafficSpeed:4.3,speed:4.3,color:1});
  }
  occupied.rebuild(world.objects);
  return world;
}
