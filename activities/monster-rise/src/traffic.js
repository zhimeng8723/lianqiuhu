import {pointOnRoute,heightAt} from './world.js';

export function updateTraffic(game,dt) {
  const p=game.state.player,cars=game.state.world.objects.filter(e=>e.traffic&&!e.destroyed);
  const snapshot=cars.map(e=>({id:e.id,x:e.x,z:e.z,yaw:e.yaw,radius:e.radius}));
  for(const e of cars) {
    const route=game.state.world.routes[e.routeId],fleeing=p.stage>=2&&Math.hypot(p.x-e.x,p.z-e.z)<26;
    const target=e.trafficSpeed*(fleeing?1.6:1),speed=Math.min(target,(e.speed||0)+dt*3),next=pointOnRoute(route,e.progress+speed*dt);
    const blocked=snapshot.some(other=>{
      if(other.id===e.id)return false;
      const dx=other.x-e.x,dz=other.z-e.z,dist=Math.hypot(dx,dz),ahead=dx*Math.sin(e.yaw)+dz*Math.cos(e.yaw),parallel=Math.cos(other.yaw-e.yaw);
      if(dist<e.radius+other.radius+2&&ahead>0&&parallel>.5)return true;
      return other.id<e.id&&Math.abs(parallel)<.75&&Math.hypot(other.x-next.x,other.z-next.z)<e.radius+other.radius+2;
    });
    e.speed=blocked?0:speed;
    if(blocked)continue;
    e.progress=(e.progress+speed*dt)%route.length;e.x=next.x;e.z=next.z;e.yaw=next.yaw;e.y=heightAt(e.x,e.z);e.version++;
  }
}
