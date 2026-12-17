import {clamp} from './config.js';
import {segmentDistance} from './spatial.js';
const EPS=1e-5;
const point=p=>Array.isArray(p)?{x:p[0],z:p[1]}:{x:p.x,z:p.z};
const key=p=>`${Math.round(p.x*10000)},${Math.round(p.z*10000)}`;
function inside(poly,x,z) {
  let result=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const a=poly[i],b=poly[j];
    if(segmentDistance(x,z,a[0],a[1],b[0],b[1])<EPS)return true;
    if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])result=!result;
  }
  return result;
}
function polygonDistance(poly,x,z){return inside(poly,x,z)?0:Math.min(...poly.map((a,i)=>{const b=poly[(i+1)%poly.length];return segmentDistance(x,z,a[0],a[1],b[0],b[1]);}));}
export function entityDistance(entity,x,z){return entity.footprint?polygonDistance(entity.footprint,x,z):Math.max(0,Math.hypot(entity.x-x,entity.z-z)-entity.radius);}
/** Resolve against the transformed rectangular footprint, retaining narrow gaps. */
export function entityCollisionPush(entity,x,z,radius) {
  if(!entity.footprint){const dx=x-entity.x,dz=z-entity.z,len=Math.hypot(dx,dz);return len<entity.radius+radius?{x:entity.x+(dx||1)/(len||1)*(entity.radius+radius),z:entity.z+dz/(len||1)*(entity.radius+radius)}:{x,z};}
  const poly=entity.footprint,isInside=inside(poly,x,z);let best=null;
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),px=a[0]+t*dx,pz=a[1]+t*dz,dist=Math.hypot(x-px,z-pz);
    if(!best||dist<best.dist)best={px,pz,dx,dz,dist};
  }
  if(!isInside&&best.dist>=radius)return {x,z};
  let dx=x-best.px,dz=z-best.pz,len=Math.hypot(dx,dz);
  if(isInside||len<EPS){dx=best.dz;dz=-best.dx;len=Math.hypot(dx,dz)||1;if(inside(poly,best.px+dx/len*.01,best.pz+dz/len*.01)){dx=-dx;dz=-dz;}}
  return {x:best.px+dx/(len||1)*(radius+.015),z:best.pz+dz/(len||1)*(radius+.015)};
}

/** Split authored polylines at every crossing before building traffic paths. */
export function splitRoads(paths){
  const segments=[];
  for(const path of paths)for(let i=1;i<path.points.length;i++){const a=point(path.points[i-1]),b=point(path.points[i]);if(Math.hypot(a.x-b.x,a.z-b.z)>EPS)segments.push({a,b,width:path.width||3.55,surface:'authored',cuts:[0,1]});}
  for(let i=0;i<segments.length;i++)for(let j=i+1;j<segments.length;j++){
    const a=segments[i],b=segments[j],dx=a.b.x-a.a.x,dz=a.b.z-a.a.z,ex=b.b.x-b.a.x,ez=b.b.z-b.a.z,cross=dx*ez-dz*ex;
    if(Math.abs(cross)<EPS)continue;
    const qx=b.a.x-a.a.x,qz=b.a.z-a.a.z,t=(qx*ez-qz*ex)/cross,u=(qx*dz-qz*dx)/cross;
    if(t>=-EPS&&t<=1+EPS&&u>=-EPS&&u<=1+EPS){a.cuts.push(Math.max(0,Math.min(1,t)));b.cuts.push(Math.max(0,Math.min(1,u)));}
  }
  const nodes=new Map(),roads=[];
  const node=p=>{const k=key(p);if(!nodes.has(k))nodes.set(k,{x:Math.round(p.x*10000)/10000,z:Math.round(p.z*10000)/10000});return nodes.get(k);};
  for(const s of segments){const cuts=[...new Set(s.cuts.map(t=>Math.round(t*1e8)/1e8))].sort((a,b)=>a-b);for(let i=1;i<cuts.length;i++){const at=t=>node({x:s.a.x+(s.b.x-s.a.x)*t,z:s.a.z+(s.b.z-s.a.z)*t}),a=at(cuts[i-1]),b=at(cuts[i]);if(Math.hypot(a.x-b.x,a.z-b.z)>.001)roads.push({id:roads.length,a,b,width:s.width,surface:s.surface});}}
  return roads;
}
export function trafficRoutes(roads){
  const graph=new Map(),link=(a,b,id)=>{const k=key(a);if(!graph.has(k))graph.set(k,[]);graph.get(k).push({p:b,id});};
  for(const r of roads){link(r.a,r.b,r.id);link(r.b,r.a,r.id);}
  const routes=[],known=new Set();
  // A few distinct short closed street circuits keep cars away from fields.
  for(const road of roads){
    if(routes.length>=6)break;
    const queue=[road.a],parents=new Map([[key(road.a),null]]);let end=null;
    for(let n=0;n<queue.length;n++){const p=queue[n];if(key(p)===key(road.b)){end=p;break;}for(const e of graph.get(key(p))||[])if(e.id!==road.id&&!parents.has(key(e.p))){parents.set(key(e.p),p);queue.push(e.p);}}
    if(!end)continue;
    const points=[];while(end){points.unshift({...end});end=parents.get(key(end));}
    const lengths=points.map((p,i)=>Math.hypot(p.x-points[(i+1)%points.length].x,p.z-points[(i+1)%points.length].z)),length=lengths.reduce((a,b)=>a+b,0);
    if(length<45||length>420)continue;
    const signature=points.map(key).sort().join(';');if(known.has(signature))continue;known.add(signature);
    routes.push({id:routes.length,points,lengths,length});
  }
  return routes;
}
export function constrainAuthoredMovement(data,oldX,oldZ,x,z,radius=0,options={}){
  const length=Math.hypot(x-oldX,z-oldZ),steps=Math.max(1,Math.ceil(length/.6));let last={x:oldX,z:oldZ};
  for(let i=1;i<=steps;i++){const t=i/steps,p={x:oldX+(x-oldX)*t,z:oldZ+(z-oldZ)*t};if(!data.walkableAt(p.x,p.z,radius,options)){
    const slideX={x:p.x,z:last.z},slideZ={x:last.x,z:p.z};return data.walkableAt(slideX.x,slideX.z,radius,options)?slideX:data.walkableAt(slideZ.x,slideZ.z,radius,options)?slideZ:last;
  }last=p;}
  return last;
}

export function nearestRoad(world,x,z) {
  let best=null;
  for(const road of world.roads) {
    const dx=road.b.x-road.a.x,dz=road.b.z-road.a.z,len2=dx*dx+dz*dz;
    const t=clamp(((x-road.a.x)*dx+(z-road.a.z)*dz)/len2,0,1),px=road.a.x+dx*t,pz=road.a.z+dz*t,distance=Math.hypot(x-px,z-pz);
    if(!best||distance<best.distance)best={road,x:px,z:pz,distance};
  }
  return best;
}
