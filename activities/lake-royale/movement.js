import {JUMP} from './commands.js';

const stepHeight=.76, maxStride=.30, gravity=17, jumpSpeed=6.8, swimDepth=1.26;
export const BANK_CLIMB_HEIGHT=2.05;

export function moveOnFoot(player,arena,input,seconds) {
  const floorAt=arena.floorAt ?? ((x,z)=>arena.contains(x,z)?arena.heightAt(x,z):null);
  const feet=player.feet ?? arena.heightAt(player.x,player.z);
  const swimming=Boolean(player.swimming);
  const climb=Boolean(input?.[JUMP]);
  const airborne=!swimming && (player.fallSpeed!=null || climb);
  const speed=player.fallSpeed ?? (airborne?jumpSpeed:0);
  const projected=feet+(speed-gravity*seconds/2)*seconds;
  const reachable=airborne?Math.max(feet,projected)+.04:feet+stepHeight;
  const [dx=0,dz=0]=input || [], length=Math.hypot(dx,dz);
  const stride=(swimming?.55:(player.healUntil?.52:1.05)*.6)/Math.max(1,length);
  const steps=Math.max(1,Math.ceil(length*stride/maxStride));
  const footX=dx*stride/steps, footZ=dz*stride/steps;
  let floor=floorAt(player.x,player.z,feet);
  const currentWater=floor===null || swimming?arena.waterAt?.(player.x,player.z,feet) ?? null:null;
  let wet=currentWater!==null && (swimming || floor===null);
  floor=wet?currentWater-swimDepth:floor ?? (airborne?-Infinity:feet);
  function step(x,z) {
    const contact=wet?floor+swimDepth:floor;
    const target=floorAt(x,z,wet?contact:airborne?reachable:floor);
    const limit=wet?contact+(climb?BANK_CLIMB_HEIGHT:.92):airborne?reachable:floor+stepHeight;
    if(target!==null && target<=limit) {floor=target; wet=false;}
    else {
      const water=arena.waterAt?.(x,z,wet?contact:feet) ?? null;
      if(water!==null && (target===null || target-water>=2.1)) {floor=water-swimDepth; wet=true;}
      else {
        // Some raised surfaces have a narrow non-walkable rim. Permit a jump
        // across it only when clear air leads to a lower surface, never a wall.
        const direction=Math.hypot(x-player.x,z-player.z);
        const nx=(x-player.x)/direction,nz=(z-player.z)/direction;
        const clear=airborne && target===null && arena.clearAir &&
          [0,.4,.8,1.2].every(distance=>arena.clearAir(x+nx*distance,z+nz*distance,feet));
        const below=clear?floorAt(x+nx*1.2,z+nz*1.2,feet):null;
        if(below===null || below>=feet-stepHeight) return false;
        floor=below; wet=false;
      }
    }
    player.x=x; player.z=z;
    return true;
  }
  for(let i=0;i<steps && length;i++) {
    if(step(player.x+footX,player.z+footZ)) continue;
    if(footX) step(player.x+footX,player.z);
    if(footZ) step(player.x,player.z+footZ);
  }
  const landed=wet?projected<=floor || swimming:swimming || (airborne?projected<=floor:feet-floor<=stepHeight);
  player.feet=landed?floor:projected;
  player.fallSpeed=landed?null:speed-gravity*seconds;
  player.swimming=landed && wet;
  player.y=player.feet;
}
