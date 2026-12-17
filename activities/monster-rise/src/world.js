import {solidObject,clamp} from './config.js';
import {entityDistance,nearestRoad} from './authored-world.js';
import {PathSearch,PathQueue} from './pathfinding.js';
import {MAP,regionAt} from './campus-world.js';
export {entityDistance,entityCollisionPush} from './authored-world.js';
export {MAP,regionAt,keepOutsideForest,walkableAt,constrainWorldMovement,heightAt,createWorld} from './campus-world.js';
export function clampPosition(x,z,inset=0) {const b=MAP.bounds;return {x:clamp(x,b.minX+inset,b.maxX-inset),z:clamp(z,b.minZ+inset,b.maxZ-inset)};}
export const mapProjection=(x,z,size=180)=>{const b=MAP.bounds,w=b.maxX-b.minX,h=b.maxZ-b.minZ,s=size/Math.max(w,h);return {x:(size-w*s)/2+(x-b.minX)*s,z:(size-h*s)/2+(z-b.minZ)*s};};
export function forestProtected(state) {return !state.finalAlert&&state.player.stage<2&&regionAt(state.player.x,state.player.z)==='forest';}

export {nearestRoad} from './authored-world.js';
export function pointOnRoute(route,progress) {
  let s=((progress%route.length)+route.length)%route.length;
  for(let i=0;i<route.points.length;i++) {
    const len=route.lengths[i];if(s>len){s-=len;continue;}
    const a=route.points[i],b=route.points[(i+1)%route.points.length],t=len?s/len:0;
    return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,yaw:Math.atan2(b.x-a.x,b.z-a.z)};
  }
  return {...route.points[0],yaw:0};
}
// Road topology is static for a world; moving vehicles only change the two
// connector points. Keep its adjacency lists between all vehicles' searches.
const roadGraphs=new WeakMap();
function roadGraph(roads){
  let cached=roadGraphs.get(roads);if(cached?.count===roads.length)return cached.graph;
  const graph=new Map(),link=(a,b,cost)=>{const k=`${a.x},${a.z}`;if(!graph.has(k))graph.set(k,[]);graph.get(k).push({point:b,cost});};
  for(const r of roads){const cost=Math.hypot(r.a.x-r.b.x,r.a.z-r.b.z);link(r.a,r.b,cost);link(r.b,r.a,cost);}
  roadGraphs.set(roads,{count:roads.length,graph});return graph;
}
/** Dijkstra over the road segments the renderer draws; no off-road fallback. */
export function roadPath(world,ax,az,bx,bz) {
  const start=nearestRoad(world,ax,az),end=nearestRoad(world,bx,bz),key=p=>`${p.x},${p.z}`;
  if(!start||!end)return [];
  if(start.road.id===end.road.id)return [{x:end.x,z:end.z}];
  const graph=roadGraph(world.roads),connectors=new Map(),link=(a,b,cost)=>{const k=key(a);if(!connectors.has(k))connectors.set(k,[]);connectors.get(k).push({point:b,cost});};
  for(const p of [start.road.a,start.road.b])link(start,p,Math.hypot(p.x-start.x,p.z-start.z));
  for(const p of [end.road.a,end.road.b])link(p,end,Math.hypot(p.x-end.x,p.z-end.z));
  const open=new PathQueue(),costs=new Map([[key(start),0]]),parents=new Map();let found=false;open.push({point:start,cost:0,f:0,g:0});
  while(open.length){const cur=open.shift(),k=key(cur.point);if(cur.cost>costs.get(k))continue;if(k===key(end)){found=true;break;}
    for(const edges of [graph.get(k),connectors.get(k)])for(const edge of edges||[]){const nk=key(edge.point),cost=cur.cost+edge.cost;if(cost<(costs.get(nk)??Infinity)){costs.set(nk,cost);parents.set(nk,cur.point);open.push({point:edge.point,cost,f:cost,g:cost});}}
  }
  if(!found)return [];
  const path=[];let p=end;while(key(p)!==key(start)){path.unshift({x:p.x,z:p.z});p=parents.get(key(p));}
  if(start.distance>.1)path.unshift({x:start.x,z:start.z});return path;
}

export class Navigation {
  constructor(world) {
    this.world=world;this.cache=new Map();this.obstacleCells=new Map();this.blockedGrids=new Map();
    this.requests=new Map();this.jobs=new Map();this.queue=[];this.rebuildObstacles();
  }
  rebuildObstacles(){
    this.obstacleCells.clear();this.indexedObjects=this.world.objects;this.indexedCount=this.world.objects.length;
    for(const e of this.world.objects.filter(solidObject)){
      const fp=e.authored&&e.footprint?e.footprint:[[e.x-e.radius,e.z-e.radius],[e.x+e.radius,e.z+e.radius]],xs=fp.map(p=>p[0]),zs=fp.map(p=>p[1]);
      for(let x=Math.floor(Math.min(...xs)/12);x<=Math.floor(Math.max(...xs)/12);x++)for(let z=Math.floor(Math.min(...zs)/12);z<=Math.floor(Math.max(...zs)/12);z++){const k=x+','+z;if(!this.obstacleCells.has(k))this.obstacleCells.set(k,[]);this.obstacleCells.get(k).push(e);}
    }
  }
  blockedGrid(radius,avoidForest){
    const gridKey=radius+':'+avoidForest;if(this.blockedGrids.has(gridKey))return this.blockedGrids.get(gridKey);
    const step=this.world.authored?3:6,b=this.world.bounds||MAP.bounds,minX=Math.ceil((b.minX+3)/step),maxX=Math.floor((b.maxX-3)/step),minZ=Math.ceil((b.minZ+3)/step),maxZ=Math.floor((b.maxZ-3)/step),width=maxX-minX+1,cells=new Uint8Array(width*(maxZ-minZ+1));
    const blocked=(x,z)=>{
      if(x<minX||x>maxX||z<minZ||z>maxZ)return true;
      const index=(z-minZ)*width+x-minX;if(cells[index])return cells[index]===2;
      const result=this.blockedPoint(x*step,z*step,radius,avoidForest);
      cells[index]=result?2:1;return !!result;
    };
    this.blockedGrids.set(gridKey,blocked);return blocked;
  }
  blockedPoint(x,z,radius,avoidForest){
    if(avoidForest&&regionAt(x,z)==='forest'||this.world.authored&&!this.world.authoredData.walkableAt(x,z,radius))return true;
    const pad=radius+.1;
    for(let a=Math.floor((x-pad)/12);a<=Math.floor((x+pad)/12);a++)for(let c=Math.floor((z-pad)/12);c<=Math.floor((z+pad)/12);c++)for(const e of this.obstacleCells.get(a+','+c)||[]){
      if(!e.destroyed&&(e.authored?entityDistance(e,x,z)<pad:Math.hypot(e.x-x,e.z-z)<e.radius+radius*.65))return true;
    }
    return false;
  }
  joinPath(path,x,z,radius,avoidForest){
    if(!path.length)return [];
    let next=0,p=path[0],distance=Math.hypot(p.x-x,p.z-z);
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1),point={x:a.x+dx*t,z:a.z+dz*t},d=Math.hypot(point.x-x,point.z-z);
      if(d<=distance){next=i;p=point;distance=d;}
    }
    // Only inspect a short local connector; never shortcut across an obstacle.
    if(distance>(this.world.authored?3:6)*2)return null;
    const samples=Math.max(1,Math.ceil(distance/.6));
    for(let i=1;i<=samples;i++){const t=i/samples;if(this.blockedPoint(x+(p.x-x)*t,z+(p.z-z)*t,radius,avoidForest))return null;}
    const result=path.slice(next).map(p=>({...p}));
    if(distance>1e-6&&Math.hypot(p.x-result[0].x,p.z-result[0].z)>1e-6)result.unshift(p);
    return result;
  }
  search(ax,az,bx,bz,radius,avoidForest){
    const step=this.world.authored?3:6,sx=Math.round(ax/step),sz=Math.round(az/step),tx=Math.round(bx/step),tz=Math.round(bz/step),key=`${sx},${sz}>${tx},${tz}:${radius}:${avoidForest}`;
    if(avoidForest&&regionAt(tx*step,tz*step)==='forest')return {key,result:[]};
    if(this.cache.has(key))return {key,result:this.cache.get(key)};
    return {key,search:new PathSearch(sx,sz,tx,tz,step,this.blockedGrid(radius,avoidForest),this.world.authored?18000:2400)};
  }
  remember(key,result){
    // Evict a single old route, keeping other units' cached routes available.
    if(this.cache.size>=120&&!this.cache.has(key))this.cache.delete(this.cache.keys().next().value);
    this.cache.set(key,result);
  }
  path(ax,az,bx,bz,radius=.5,{avoidForest=false}={}) {
    const job=this.search(ax,az,bx,bz,radius,avoidForest);
    if(job.result)return job.result.map(p=>({...p}));
    job.search.advance(Infinity);this.remember(job.key,job.search.result);return job.search.result.map(p=>({...p}));
  }
  requestPath(owner,ax,az,bx,bz,radius=.5,{avoidForest=false,urgent=false}={}){
    const pending=this.requests.get(owner);
    if(pending){
      if(!pending.search.done)return null;
      const path=this.joinPath(pending.search.result,ax,az,radius,avoidForest);this.cancelPath(owner);
      if(path!==null)return path;
    }
    const candidate=this.search(ax,az,bx,bz,radius,avoidForest);
    if(candidate.result)return candidate.result.map(p=>({...p}));
    if(candidate.search.done){this.remember(candidate.key,candidate.search.result);return candidate.search.result.map(p=>({...p}));}
    let job=this.jobs.get(candidate.key);
    if(!job){job={...candidate,owners:new Set()};this.jobs.set(job.key,job);if(urgent)this.queue.unshift(job);else this.queue.push(job);}
    job.owners.add(owner);this.requests.set(owner,job);return null;
  }
  cancelPath(owner){
    const job=this.requests.get(owner);if(!job)return;
    this.requests.delete(owner);job.owners.delete(owner);
    if(!job.owners.size&&this.jobs.get(job.key)===job)this.jobs.delete(job.key);
  }
  advance(budget=192){
    let used=0;
    while(this.queue.length&&used<budget){
      const job=this.queue.shift();if(!job.owners.size)continue;
      used+=job.search.advance(Math.min(32,budget-used));
      if(job.search.done){this.remember(job.key,job.search.result);this.jobs.delete(job.key);}
      else this.queue.push(job);
    }
    return used;
  }
  invalidate() {
    this.cache.clear();this.blockedGrids.clear();this.requests.clear();this.jobs.clear();this.queue=[];
    if(this.indexedObjects!==this.world.objects||this.indexedCount!==this.world.objects.length)this.rebuildObstacles();
  }
}
