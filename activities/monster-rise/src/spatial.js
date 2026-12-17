export class SpatialGrid {
  constructor(size=16) { this.size=size; this.cells=new Map();this.boundsCells=new Map(); }
  key(x,z) { return Math.floor(x/this.size)+','+Math.floor(z/this.size); }
  rebuild(entities) {
    this.cells.clear();this.boundsCells.clear();
    for(const e of entities) if(!e.dead && !e.destroyed) this.insert(e);
  }
  insert(e) {
      const k=this.key(e.x,e.z);if(!this.cells.has(k))this.cells.set(k,[]);this.cells.get(k).push(e);
      let minX=e.x-(e.radius||0),maxX=e.x+(e.radius||0),minZ=e.z-(e.radius||0),maxZ=e.z+(e.radius||0);
      if(e.footprint?.length){minX=minZ=Infinity;maxX=maxZ=-Infinity;for(const p of e.footprint){minX=Math.min(minX,p[0]);maxX=Math.max(maxX,p[0]);minZ=Math.min(minZ,p[1]);maxZ=Math.max(maxZ,p[1]);}}
      for(let x=Math.floor(minX/this.size);x<=Math.floor(maxX/this.size);x++)for(let z=Math.floor(minZ/this.size);z<=Math.floor(maxZ/this.size);z++){
        const key=x+','+z;if(!this.boundsCells.has(key))this.boundsCells.set(key,[]);this.boundsCells.get(key).push(e);
      }
  }
  query(x,z,r) { const result=[]; for(let a=Math.floor((x-r)/this.size);a<=Math.floor((x+r)/this.size);a++) for(let b=Math.floor((z-r)/this.size);b<=Math.floor((z+r)/this.size);b++) { const cell=this.cells.get(a+','+b); if(cell) for(const e of cell) if(Math.hypot(e.x-x,e.z-z)<=r+(e.radius||0)) result.push(e); } return result; }
  // Index actual obstacle coverage, so a long building elsewhere on the island
  // does not enlarge every enemy's short sight/projectile query.
  querySegment(ax,az,bx,bz) {
    const result=[],seen=new Set();
    for(let x=Math.floor(Math.min(ax,bx)/this.size);x<=Math.floor(Math.max(ax,bx)/this.size);x++)for(let z=Math.floor(Math.min(az,bz)/this.size);z<=Math.floor(Math.max(az,bz)/this.size);z++)for(const e of this.boundsCells.get(x+','+z)||[]){
      if(!seen.has(e)){seen.add(e);result.push(e);}
    }
    return result;
  }
}
export function segmentDistance(x,z,ax,az,bx,bz) { const dx=bx-ax,dz=bz-az; const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))); return Math.hypot(x-ax-dx*t,z-az-dz*t); }
