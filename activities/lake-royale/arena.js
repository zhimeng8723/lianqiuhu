import {entityDistance} from '../monster-rise/src/authored-world.js';
import {heightAt as bakedHeight,walkableAt} from '../monster-rise/src/campus-world.js';

const playerRadius=.23;
const perimeterShoulder=4;
const zoneClearance=[[8,0],[-8,0],[0,8],[0,-8]];

function campusPerimeter(roads) {
  const first=roads[0].points[0];
  const end=roads.findIndex(({points:[,[x,z]]})=>x===first[0] && z===first[1]);
  if(end<2) throw Error('园区边界缺失。');
  return roads.slice(0,end+1).map(road=>road.points[0]);
}

export function createArena({center}, {bounds,roads,buildings,shorelines=[]}, terrain) {
  const perimeter=campusPerimeter(roads);
  const {minX,maxX,minZ,maxZ}=bounds, width=maxX-minX+1, depth=maxZ-minZ+1;
  const rally=center.map(Math.round), cells=new Uint8Array(width*depth), roofs=new Float32Array(width*depth);
  const playable=new Uint8Array(width*depth);
  const index=(x,z)=>(z-minZ)*width+x-minX;
  const xAt=i=>i%width+minX, zAt=i=>Math.floor(i/width)+minZ;
  const inBounds=(x,z)=>x>=minX && x<=maxX && z>=minZ && z<=maxZ;
  const worldBounds=terrain?.bounds ?? bounds;
  const inWorld=(x,z)=>x>=worldBounds.minX && x<=worldBounds.maxX && z>=worldBounds.minZ && z<=worldBounds.maxZ;
  const heightAt=(x,z)=>terrain?.surface(x,z) ?? bakedHeight(x,z);
  function buildingBlocks(x,z,y) {
    const lot=terrain.buildingAt(x,z,playerRadius,y);
    return lot && lot.style!=='roof-garden';
  }
  for(let z=minZ;z<=maxZ;z++) {
    const crossings=[];
    perimeter.forEach(([ax,az],i)=>{
      const [bx,bz]=perimeter[(i+1)%perimeter.length];
      if((az>z)!==(bz>z)) crossings.push(ax+(z-az)*(bx-ax)/(bz-az));
    });
    crossings.sort((a,b)=>a-b);
    for(let i=0;i<crossings.length;i+=2)
      for(let x=Math.ceil(crossings[i]);x<=Math.floor(crossings[i+1]);x++)
        playable[index(x,z)]=1;
  }
  // The boundary follows the outer roads' centre lines. Keep both lanes walkable.
  for(const [i,[ax,az]] of perimeter.entries()) {
    const [bx,bz]=perimeter[(i+1)%perimeter.length];
    const dx=bx-ax,dz=bz-az, length=dx*dx+dz*dz;
    for(let z=Math.max(minZ,Math.floor(Math.min(az,bz)-perimeterShoulder));z<=Math.min(maxZ,Math.ceil(Math.max(az,bz)+perimeterShoulder));z++)
      for(let x=Math.max(minX,Math.floor(Math.min(ax,bx)-perimeterShoulder));x<=Math.min(maxX,Math.ceil(Math.max(ax,bx)+perimeterShoulder));x++) {
        const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/length));
        if((x-ax-t*dx)**2+(z-az-t*dz)**2<=perimeterShoulder**2) playable[index(x,z)]=1;
      }
  }
  for(let i=0;i<cells.length;i++)
    if(playable[i] && walkableAt(xAt(i),zAt(i))) cells[i]=1;
  for(const {outline,height} of buildings) {
    const xs=outline.map(p=>p[0]), zs=outline.map(p=>p[1]), lot={footprint:outline};
    for(let z=Math.max(minZ,Math.floor(Math.min(...zs)-1));z<=Math.min(maxZ,Math.ceil(Math.max(...zs)+1));z++)
      for(let x=Math.max(minX,Math.floor(Math.min(...xs)-1));x<=Math.min(maxX,Math.ceil(Math.max(...xs)+1));x++) {
        const at=index(x,z);
        if(!playable[at]) continue;
        const distance=entityDistance(lot,x,z);
        if(distance>=.7) continue;
        const floor=bakedHeight(x,z);
        if(distance<playerRadius && (!terrain || buildingBlocks(x,z,floor))) cells[at]=0;
        roofs[at]=Math.max(roofs[at],floor+height);
      }
  }
  const rallyIndex=index(...rally);
  if(!cells[rallyIndex] || floorAt(...rally)===null) throw Error('内街广场集合点不可达。');
  let home=rallyIndex, best=Infinity;
  const middleX=(minX+maxX)/2, middleZ=(minZ+maxZ)/2;
  for(let i=0;i<cells.length;i++) if(cells[i]) {
    const d=(xAt(i)-middleX)**2+(zAt(i)-middleZ)**2;
    if(d<best && floorAt(xAt(i),zAt(i))!==null) {home=i; best=d;}
  }
  const queue=new Int32Array(cells.length), parents=new Int8Array(cells.length), pathDepth=new Uint16Array(cells.length);
  const offsets=[-1,1,-width,width], sites=[], lootSites=[];
  let end=1;
  queue[0]=home; cells[home]=2;
  for(let i=0;i<end;i++) {
    const at=queue[i], x=xAt(at),z=zAt(at);
    if(x%7===0 && z%7===0) sites.push([x,z]);
    if(x%36===0 && z%36===0 && floorAt(x,z)!==null) lootSites.push([x,z]);
    for(let d=0;d<offsets.length;d++) {
      if(d===0 && x===minX || d===1 && x===maxX) continue;
      const next=at+offsets[d];
      if(cells[next]!==1) continue;
      cells[next]=2; parents[next]=d+1; pathDepth[next]=pathDepth[at]+1; queue[end++]=next;
    }
  }
  if(cells[rallyIndex]!==2) throw Error('内街广场与园区之间没有可达路线。');
  const cx=xAt(home),cz=zAt(home);
  const radius=Math.ceil(Math.max(...perimeter.map(([x,z])=>Math.hypot(x-cx,z-cz))))+2;
  function contains(x,z) {
    x=Math.round(x); z=Math.round(z);
    return inBounds(x,z) && cells[index(x,z)]===2;
  }
  function floorAt(x,z,fromHeight) {
    if(terrain) {
      if(!inWorld(x,z)) return null;
      const floor=terrain.surface(x,z,fromHeight);
      return floor!==null && !buildingBlocks(x,z,Math.max(floor,fromHeight ?? floor)) ? floor : null;
    }
    const cellX=Math.round(x),cellZ=Math.round(z);
    return inBounds(cellX,cellZ) && cells[index(cellX,cellZ)]?bakedHeight(x,z):null;
  }
  function waterAt(x,z,fromHeight=0) {
    if(!inWorld(x,z)) return null;
    if(terrain) return terrain.isWater?.([x,z]) && !buildingBlocks(x,z,Math.max(0,fromHeight))?0:null;
    return shorelines.reduce((wet,outline)=>wet!==(entityDistance({footprint:outline},x,z)===0),false)?0:null;
  }
  const clearAir=(x,z,height)=>inWorld(x,z) && (!terrain || !buildingBlocks(x,z,height));
  function landingAt(x,z) {
    return floorAt(x,z) ?? waterAt(x,z);
  }
  const canLand=(x,z)=>contains(x,z) && floorAt(x,z)!==null;
  function nearest(x,z) {
    if(canLand(x,z)) return [x,z];
    let local=[cx,cz], distance=Infinity;
    for(const point of sites) {
      const d=(point[0]-x)**2+(point[1]-z)**2;
      if(d<distance) {local=point; distance=d;}
    }
    const px=Math.round(Math.max(local[0]-8,Math.min(local[0]+8,x)));
    const pz=Math.round(Math.max(local[1]-8,Math.min(local[1]+8,z)));
    if(floorAt(...local)===null) {local=[cx,cz]; distance=Infinity;}
    for(let dz=-7;dz<=7;dz++) for(let dx=-7;dx<=7;dx++) {
      const d=(px+dx-x)**2+(pz+dz-z)**2;
      if(d<distance && canLand(px+dx,pz+dz)) {local=[px+dx,pz+dz]; distance=d;}
    }
    return local;
  }
  const parent=at=>parents[at]?at-offsets[parents[at]-1]:at;
  function homeStep(x,z,targetX=cx,targetZ=cz) {
    x=Math.round(x); z=Math.round(z);
    const tx=Math.round(targetX),tz=Math.round(targetZ), target=contains(tx,tz)?index(tx,tz):home;
    if(!contains(x,z)) return [xAt(target),zAt(target)];
    const at=index(x,z);
    // Find whether the destination descends from the current cell in the arena's walkable tree.
    let branch=target, child=target;
    while(pathDepth[branch]>pathDepth[at]) {child=branch; branch=parent(branch);}
    const next=branch===at?child:parent(at);
    return [xAt(next),zAt(next)];
  }
  function blocksShot(x,z,y) {
    const cellX=Math.round(x),cellZ=Math.round(z);
    if(!inBounds(cellX,cellZ)) return Boolean(terrain && inWorld(x,z) && buildingBlocks(x,z,y));
    const roof=roofs[index(cellX,cellZ)];
    return roof>y && roof>0 && (!terrain || buildingBlocks(x,z,y));
  }
  const rallySites=[];
  for(let dz=-16;dz<=16;dz+=2) for(let dx=-16;dx<=16;dx+=2)
    if(canLand(rally[0]+dx,rally[1]+dz)) rallySites.push([rally[0]+dx,rally[1]+dz]);
  rallySites.sort((a,b)=>(a[0]-rally[0])**2+(a[1]-rally[1])**2-(b[0]-rally[0])**2-(b[1]-rally[1])**2);
  const zoneSites=sites.filter(([x,z])=>{
    if(x%14 || z%14 || floorAt(x,z)===null) return false;
    const floor=heightAt(x,z);
    return zoneClearance.filter(([dx,dz])=>canLand(x+dx,z+dz) &&
      Math.abs(heightAt(x+dx,z+dz)-floor)<=2.5).length>=3;
  });
  return {cx,cz,radius,bounds:worldBounds,perimeter,roads,shorelines,buildings,rally,rallySites,lootSites,zoneSites,contains,nearest,homeStep,
    heightAt,floorAt,waterAt,clearAir,landingAt,blocksShot};
}
