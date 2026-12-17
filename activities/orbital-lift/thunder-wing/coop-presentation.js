const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const finiteVector=(row,offset)=>row.slice(offset,offset+3).length===3&&row.slice(offset,offset+3).every(Number.isFinite);
const vector=(row,offset)=>[row[offset],row[offset+1],row[offset+2]];
const validId=id=>typeof id==='string'&&id.length>0&&id.length<=100||Number.isSafeInteger(id)&&id>=0;
const angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;

/** Remote visuals follow a small time buffer rather than the packet arrival clock.
 * The server still owns health, hits and mission state. Times are seconds, and
 * projectile rows carry a stable ID at index 12. sample() reuses its maps/poses.
 */
export function createCoopPresentation({delay=.15,maxExtrapolation=.25,capacity=32}={}) {
  delay=clamp(Number(delay)||0,0,.5);maxExtrapolation=clamp(Number(maxExtrapolation)||0,0,.5);
  capacity=clamp(Math.floor(capacity)||32,3,64);
  const frames=[],offsets=[];
  const output={time:0,latestTime:0,extrapolation:0,buffered:0,enemies:new Map(),projectiles:new Map(),players:new Map()};
  const seen={enemies:new Set(),projectiles:new Set(),players:new Set()};
  let runId=null,stage=null,maxSeq=-1,clockOffset=0,playhead=null,lastSample=null,paused=false;
  function reset() {
    frames.length=offsets.length=0;runId=stage=null;maxSeq=-1;clockOffset=0;playhead=lastSample=null;paused=false;
    for(const name of ['enemies','projectiles','players']){output[name].clear();seen[name].clear();}
    output.time=output.latestTime=output.extrapolation=output.buffered=0;
  }
  function entities(world) {
    const result={enemies:new Map(),projectiles:new Map(),players:new Map()};
    for(const row of (world.e||[]).slice(0,40))if(Array.isArray(row)&&validId(row[0])&&finiteVector(row,3)) {
      result.enemies.set(row[0],{row,position:vector(row,3),rotation:finiteVector(row,6)?vector(row,6):[0,0,0],visible:!!row[11]});
    }
    for(const row of (world.s||[]).slice(0,180))if(Array.isArray(row)&&validId(row[12])&&finiteVector(row,2)&&finiteVector(row,8)) {
      const velocity=vector(row,8);if(!row[11])velocity[2]+=Number.isFinite(world.speed)?world.speed:0;
      result.projectiles.set(row[12],{row,position:vector(row,2),direction:finiteVector(row,5)?vector(row,5):[0,0,-1],velocity,visible:true});
    }
    for(const row of (world.p||[]).slice(0,2))if(Array.isArray(row)&&validId(row[0])&&finiteVector(row,1)) {
      result.players.set(row[0],{row,position:vector(row,1),direction:finiteVector(row,11)?vector(row,11):[0,0,-1],bank:Number(row[10])||0,roll:Number(row[9])||0,visible:row[4]>0});
    }
    return result;
  }
  function push(world,receivedAt) {
    if(!world||typeof world.runId!=='string'||!Number.isSafeInteger(world.seq)||!Number.isInteger(world.stage)||!Number.isFinite(world.t)||world.t<0||!Number.isFinite(receivedAt))return false;
    if(runId!==null&&world.runId!==runId)return false;
    if(stage!==null&&world.stage!==stage) {
      if(world.seq<=maxSeq)return false;
      frames.length=offsets.length=0;playhead=lastSample=null;
      for(const name of ['enemies','projectiles','players'])output[name].clear();
    }
    if(frames.some(frame=>frame.seq===world.seq)||frames.length&&world.t<frames[0].time-.001)return false;
    const latest=frames.at(-1),nextPaused=!!world.paused;
    if(world.seq>maxSeq) {
      if(latest&&world.t+1e-6<latest.time)return false;
      if(paused&&!nextPaused)offsets.length=0;
      paused=nextPaused;
      offsets.push(receivedAt-world.t);if(offsets.length>capacity)offsets.shift();
      clockOffset=Math.min(...offsets);
    }
    runId=world.runId;stage=world.stage;maxSeq=Math.max(maxSeq,world.seq);
    const frame={seq:world.seq,time:world.t,paused:nextPaused,...entities(world)};
    const index=frames.findIndex(item=>item.time>frame.time||item.time===frame.time&&item.seq>frame.seq);
    if(index<0)frames.push(frame);else frames.splice(index,0,frame);
    while(frames.length>capacity)frames.shift();
    if(playhead===null){playhead=Math.max(0,world.t-delay);lastSample=receivedAt;}
    return true;
  }
  function velocity(name,id,at,entity) {
    if(entity.velocity)return entity.velocity;
    for(let index=at-1;index>=0;index--) {
      const before=frames[index][name].get(id),dt=frames[at].time-frames[index].time;
      if(before&&dt>1e-6)return entity.position.map((value,axis)=>(value-before.position[axis])/dt);
    }
    return [0,0,0];
  }
  function pose(name,id,a,b,t,travel,velocityValue) {
    const map=output[name];let item=map.get(id);
    if(!item){item={position:[0,0,0],direction:[0,0,-1],rotation:[0,0,0]};map.set(id,item);}
    seen[name].add(id);item.row=a.row;item.visible=a.visible;
    for(let axis=0;axis<3;axis++) {
      item.position[axis]=b?a.position[axis]+(b.position[axis]-a.position[axis])*t:a.position[axis]+velocityValue[axis]*travel;
      item.rotation[axis]=a.rotation?(b?.rotation?angle(a.rotation[axis],b.rotation[axis],t):a.rotation[axis]):0;
      item.direction[axis]=a.direction?(b?.direction?a.direction[axis]+(b.direction[axis]-a.direction[axis])*t:a.direction[axis]):axis===2?-1:0;
    }
    const length=Math.hypot(...item.direction)||1;for(let axis=0;axis<3;axis++)item.direction[axis]/=length;
    item.bank=b?(a.bank||0)+((b.bank||0)-(a.bank||0))*t:a.bank||0;
    item.roll=b?(a.roll||0)+((b.roll||0)-(a.roll||0))*t:a.roll||0;
  }
  function sample(now) {
    if(!frames.length||!Number.isFinite(now))return output;
    const latest=frames.at(-1),elapsed=Math.max(0,now-lastSample),dt=Math.min(.25,elapsed);
    lastSample=Math.max(lastSample,now);
    if(paused)playhead=Math.max(playhead,latest.time);
    else {
      // Clock corrections alter playback speed gently. Packet bursts never
      // assign latest.time to the displayed clock or move that clock backwards.
      const target=now-clockOffset-delay;
      const rate=clamp(1+(target-dt-playhead)*2,.85,1.15);
      const next=elapsed>1?Math.max(playhead,target):playhead+dt*rate;
      playhead=Math.max(playhead,Math.min(next,latest.time+maxExtrapolation));
    }
    let at=0;
    while(at+1<frames.length&&frames[at+1].time<=playhead+1e-9)at++;
    const before=frames[at],after=frames[at+1],span=after?after.time-before.time:0;
    const alpha=span>1e-6?clamp((playhead-before.time)/span,0,1):0;
    const travel=paused?0:clamp(playhead-before.time,0,maxExtrapolation);
    for(const name of ['enemies','projectiles','players']) {
      seen[name].clear();
      for(const [id,entity] of before[name]) {
        const next=after?.[name].get(id);
        pose(name,id,entity,next,alpha,after&&!next?clamp(playhead-before.time,0,maxExtrapolation):travel,velocity(name,id,at,entity));
      }
      for(const id of output[name].keys())if(!seen[name].has(id))output[name].delete(id);
    }
    output.time=playhead;output.latestTime=latest.time;output.extrapolation=Math.max(0,playhead-latest.time);output.buffered=frames.length;
    return output;
  }
  return {push,sample,reset};
}
