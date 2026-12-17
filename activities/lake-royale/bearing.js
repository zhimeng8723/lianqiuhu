// World yaw is zero looking along -Z and increases to the right.
export const bearingRad=(from,to)=>Math.atan2(to.x-from.x,from.z-to.z);
export const bearingSector=angleRad=>Math.round(angleRad*8/Math.PI)&15;
export const sectorRadians=sector=>sector*Math.PI/8;
