export const MINIMAP_SIZE=180;
export const MINIMAP_RADIUS=100;
export const MINIMAP_SCREEN_RADIUS=84;
export const minimapContains=(point,player)=>Math.hypot(point.x-player.x,point.z-player.z)<=MINIMAP_RADIUS;
export function minimapProjection(point,player){
  const scale=MINIMAP_SCREEN_RADIUS/MINIMAP_RADIUS;
  return {x:MINIMAP_SIZE/2+(point.x-player.x)*scale,z:MINIMAP_SIZE/2+(point.z-player.z)*scale};
}
