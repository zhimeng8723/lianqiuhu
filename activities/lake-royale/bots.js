import {clearShot,zoneAt} from './rules.js';
import {GROUND} from './flight.js';
import {MAX_PITCH,weapons} from './rifle.js';
import {JUMP} from './commands.js';
import {BANK_CLIMB_HEIGHT} from './movement.js';

const bankRecoveryTicks=40;

function findBank(arena,p,goalX,goalZ,crossing) {
  const water=arena.waterAt(p.x,p.z);
  const towardZone=Math.atan2(goalZ-p.z,goalX-p.x);
  const rays=Array.from({length:16},(_,i)=>{
    const offset=(i%2?1:-1)*Math.ceil(i/2)*Math.PI/8;
    return {dx:Math.cos(towardZone+offset),dz:Math.sin(towardZone+offset),forward:Math.abs(offset)<=Math.PI/4};
  });
  // After a quick re-entry, favour crossing towards the zone over returning
  // to the same bank below a bridge.
  let nearest,openWater=rays[0];
  for(let distance=.5;distance<=300;distance+=Math.max(.5,distance*.5)) {
    let open;
    for(const ray of rays) {
      if(ray.blocked) continue;
      const x=p.x+ray.dx*distance,z=p.z+ray.dz*distance;
      const floor=arena.floorAt(x,z,water);
      if(floor!==null && floor<=water+BANK_CLIMB_HEIGHT) {
        if(!crossing || (ray.forward && distance>=10)) return ray;
        nearest ??= ray;
        ray.blocked=true;
      } else if(arena.waterAt(x,z,water)===null) ray.blocked=true;
      else open ??= ray;
    }
    if(!open) break;
    openWater=open;
  }
  return nearest ?? openWater;
}

function swimInput(bot,p,arena,goalX,goalZ,tick) {
  const last=bot.swim;
  // Keep a heading between ticks, but rescan if a narrow obstacle stopped us.
  if(!last || (p.x-last.x)*last.dx+(p.z-last.z)*last.dz<.15) {
    bot.swim=findBank(arena,p,goalX,goalZ,tick-bot.landedTick<bankRecoveryTicks);
  }
  const {dx,dz}=bot.swim;
  bot.swim.x=p.x; bot.swim.z=p.z;
  const input=Array(JUMP+1).fill(0);
  input[0]=dx; input[1]=dz; input[3]=Math.atan2(dx,-dz); input[JUMP]=1;
  return input;
}

export function createBots(world,arena) {
  const bots=world.bots.map(({slot})=>({slot,target:-1,landedTick:-Infinity}));
  function think(bot,p,range) {
    bot.target=-1;
    let nearest=Math.min(55,range)**2;
    for(const [i,q] of world.players.entries()) {
      if(i===bot.slot || q.stage!==GROUND) continue;
      const d=(q.x-p.x)**2+(q.z-p.z)**2;
      if(d<nearest && clearShot(arena,p,q,world.throws)) {nearest=d; bot.target=i;}
    }
  }
  return function fillInputs(inputs) {
    const zone=zoneAt(arena,world.tick,world.zonePlan);
    const closing=zone.shrinking || zone.until-world.tick<160;
    const goalX=closing?zone.nextX:zone.x, goalZ=closing?zone.nextZ:zone.z;
    for(const bot of bots) {
      const p=world.players[bot.slot];
      if(p.stage!==GROUND) continue;
      if(p.swimming) {
        bot.target=-1;
        inputs[bot.slot]=swimInput(bot,p,arena,goalX,goalZ,world.tick);
        continue;
      }
      const gun=weapons[p.weapons[p.active]];
      if(bot.swim || (world.tick+bot.slot)%5===0) think(bot,p,gun.range);
      if(bot.swim) {bot.landedTick=world.tick; bot.swim=null;}
      const other=world.players[bot.target], gap=other?.stage===GROUND?Math.hypot(other.x-p.x,other.z-p.z):Infinity;
      const outside=Math.hypot(p.x-zone.x,p.z-zone.z)>zone.radius-5;
      const fire=!outside && gap<gun.range && world.tick-p.shot>=5+bot.slot%7;
      let dx=0,dz=0;
      // The zone centre can be on a bridge the swimmer cannot reach from below.
      const nearBankGoal=Number.isFinite(bot.landedTick) && Math.hypot(goalX-p.x,goalZ-p.z)<=8 &&
        arena.waterAt(goalX,goalZ)!==null;
      if(outside || (gap===Infinity && !nearBankGoal)) {
        // Clear the bridge footprint before following the ground route again.
        const [x,z]=world.tick-bot.landedTick<bankRecoveryTicks?[goalX,goalZ]:arena.homeStep(p.x,p.z,goalX,goalZ);
        dx=x-p.x; dz=z-p.z;
      } else if(gap<Infinity && gap>8 && !other.swimming) {
        dx=other.x-p.x; dz=other.z-p.z;
      }
      const scale=.76/Math.max(1,Math.hypot(dx,dz));
      const yaw=gap<Infinity?Math.atan2(other.x-p.x,p.z-other.z):Math.atan2(dx,-dz);
      const wobble=Math.sin(world.tick*.22+bot.slot)*.039;
      const pitch=gap<Infinity?Math.atan2(arena.heightAt(other.x,other.z)-arena.heightAt(p.x,p.z),Math.max(.1,gap)):0;
      const loot=Number((world.tick+bot.slot)%9===0);
      inputs[bot.slot]=[dx*scale,dz*scale,Number(fire),Math.atan2(Math.sin(yaw+wobble),Math.cos(yaw+wobble)),
        Math.max(-MAX_PITCH,Math.min(MAX_PITCH,pitch)),Number(!p.loaded[p.active]),0,loot,Number(p.hp<65 && p.meds>0),0];
    }
  };
}
