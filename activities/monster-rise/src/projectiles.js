import {STAGES,ENEMIES,clamp} from './config.js';
import {heightAt,regionAt,forestProtected} from './world.js';
import {damageEnemy} from './destruction.js';
import {clearSight} from './sight.js';

function intersection(a,b,c,r){
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l=dx*dx+dy*dy+dz*dz;
  const t=clamp(((c.x-a.x)*dx+(c.y-a.y)*dy+(c.z-a.z)*dz)/(l||1),0,1);
  return Math.hypot(a.x+dx*t-c.x,a.y+dy*t-c.y,a.z+dz*t-c.z)<=r?t:null;
}
function shellHasClearPath(game,q,p){
  const impact={x:q.x,y:q.y??heightAt(q.x,q.z)+.3,z:q.z};
  if(q.origin&&!clearSight(game,q.origin,impact))return false;
  // Ground-level blasts cannot reach a player sheltered on the other side of a building.
  return clearSight(game,{...impact,y:heightAt(q.x,q.z)+.3},{x:p.x,y:p.y+Math.min(2,STAGES[p.stage].height*.65),z:p.z});
}
function guardianBeamContact(q,p){
  const dx=q.tx-q.x,dz=q.tz-q.z,length=dx*dx+dz*dz;
  const t=clamp(((p.x-q.x)*dx+(p.z-q.z)*dz)/(length||1),0,1);
  const point={x:q.x+dx*t,z:q.z+dz*t,y:q.origin.y+(q.y-q.origin.y)*t};
  return Math.hypot(point.x-p.x,point.z-p.z)<q.r+STAGES[p.stage].radius&&
    point.y>=p.y-q.r&&point.y<=p.y+STAGES[p.stage].height+q.r?point:null;
}
export function updateProjectiles(game,dt){
  const s=game.state,p=s.player,protectedNow=forestProtected(s),avoidForest=p.stage<2&&!s.finalAlert;
  for(const q of game.projectiles.active){
    if(!q.active)continue;
    if(!q.friendly&&avoidForest&&regionAt(q.x,q.z)==='forest'){game.projectiles.release(q);continue;}
    q.life-=dt;
    if(q.kind==='guardianBeam'||q.kind==='guardianPulse'){
      // A defeated guardian cannot finish a charged attack. Windup positions
      // stay fixed, so moving out of the marked corridor or circle is reliable.
      if(q.owner?.dead){game.projectiles.release(q);continue;}
      if(q.life<=0){
        const beam=q.kind==='guardianBeam';
        const contact=beam?guardianBeamContact(q,p):Math.hypot(q.x-p.x,q.z-p.z)<q.r+STAGES[p.stage].radius?{x:p.x,z:p.z,y:p.y+Math.min(2,STAGES[p.stage].height*.65)}:null;
        const origin=beam?q.origin:{x:q.x,y:heightAt(q.x,q.z)+.5,z:q.z};
        if(!protectedNow&&contact&&clearSight(game,origin,contact))game.damagePlayer(q.damage,q.owner);
        game.emit('guardianImpact',{x:q.x,z:q.z,y:q.y,origin:q.origin,tx:q.tx??q.x,tz:q.tz??q.z,r:q.r,beam});
        game.projectiles.release(q);
      }
      continue;
    }
    if(q.kind==='shell'||q.kind==='airstrike'){
      // Older saves did not record a muzzle position. Freeze the best available source once.
      if(q.kind==='shell'&&!q.origin&&Number.isFinite(q.owner?.x)&&Number.isFinite(q.owner?.z)){
        q.origin={x:q.owner.x,y:(q.owner.y??heightAt(q.owner.x,q.owner.z))+1.7,z:q.owner.z};
      }
      if(q.life<=0){
        if(!protectedNow&&Math.hypot(q.x-p.x,q.z-p.z)<q.r+STAGES[p.stage].radius&&(q.kind==='airstrike'||shellHasClearPath(game,q,p)))game.damagePlayer(q.damage,q.owner);
        game.emit('explosion',{x:q.x,z:q.z,r:q.r});game.projectiles.release(q);
      }
      continue;
    }
    const a={x:q.x,y:q.y??heightAt(q.x,q.z)+1.3,z:q.z};
    q.x+=q.vx*dt;q.z+=q.vz*dt;q.y=a.y+(q.vy||0)*dt-(q.gravity||0)*dt*dt/2;q.vy=(q.vy||0)-(q.gravity||0)*dt;
    const b={x:q.x,y:q.y,z:q.z};
    if(!q.friendly&&avoidForest&&regionAt(q.x,q.z)==='forest'){game.projectiles.release(q);continue;}
    if(q.friendly){
      let hit=null,first=Infinity;
      for(const e of s.enemies){
        if(e.dead)continue;const center={x:e.x,y:e.y+(ENEMIES[e.kind].movement==='air'?0:ENEMIES[e.kind].height?ENEMIES[e.kind].height*.5:1),z:e.z},t=intersection(a,b,center,e.radius+(q.r||.1));
        if(t!==null&&t<first){first=t;hit=e;}
      }
      if(hit){const point={x:a.x+(b.x-a.x)*first,y:a.y+(b.y-a.y)*first,z:a.z+(b.z-a.z)*first};
        if(clearSight(game,a,point))damageEnemy(game,hit,q.damage,'rock',p);
        game.emit('rockImpact',point);game.projectiles.release(q);continue;
      }
    }else if(!protectedNow){
      const center={x:p.x,y:clamp(q.y,p.y+.1,p.y+STAGES[p.stage].height),z:p.z};
      const t=intersection(a,b,center,STAGES[p.stage].radius+.25);
      if(t!==null&&q.y>=p.y&&q.y<=p.y+STAGES[p.stage].height*1.18){
        const point={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t};
        // A city giant's hide stops infantry small arms; vehicle weapons still hurt.
        const immune=p.stage===3&&q.kind==='bullet'&&ENEMIES[q.owner?.kind]?.movement==='foot';
        if(clearSight(game,a,point)){
          if(immune)game.emit('armorDeflect',{...point,stage:p.stage});
          else game.damagePlayer(q.damage,q.owner);
        }
        game.projectiles.release(q);continue;
      }
    }
    if(q.life<=0||q.y<heightAt(q.x,q.z)||!clearSight(game,a,b)){if(q.friendly)game.emit('rockImpact',b);game.projectiles.release(q);}
  }
}
