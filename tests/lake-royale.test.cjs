const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const zlib=require('node:zlib');

const load=Promise.all(['arena','rules','flight','loot','rifle','bots','packets','match'].map(name=>
  import('../activities/lake-royale/'+name+'.js')));
const manifest=require('../activities/monster-rise/assets/campus.json');
const arenaTask=(async()=>{
  const {installCampus}=await import('../activities/monster-rise/src/campus-world.js');
  const [{createArena}]=await load;
  const data=zlib.gunzipSync(fs.readFileSync(require.resolve('../activities/monster-rise/assets/campus.bin.gz')));
  const level={center:[(1391-900)*.86,(774-580)*.86]};
  installCampus(manifest,data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),level);
  return createArena(level,manifest);
})();

test('40 rally positions, campus-wide loot and routes cover both sides of the park',async()=>{
  const arena=await arenaTask, [,{newRound,MAX_PLAYERS}]=await load;
  const {insidePolygon}=await import('../activities/cf-trial/map.js');
  assert.equal(MAX_PLAYERS,40);
  assert.equal(arena.contains(...manifest.buildings.find(b=>b.code==='B7').center),false);
  const samples=[];
  for(let x=arena.bounds.minX;x<arena.bounds.maxX;x+=10) for(let z=arena.bounds.minZ;z<arena.bounds.maxZ;z+=10)
    if(insidePolygon(x,z,arena.perimeter)) samples.push([x,z]);
  assert.ok(samples.length>6500);
  for(let i=0;i<80;i++) {
    const round=newRound(arena,40,'flight-'+i), {from,to}=round.route;
    const side=([x,z])=>(to[0]-from[0])*(z-from[1])-(to[1]-from[1])*(x-from[0]);
    const portion=samples.filter(point=>side(point)>0).length/samples.length;
    assert.ok(portion>=.3 && portion<=.7,portion);
    assert.ok(insidePolygon((from[0]+to[0])/2,(from[1]+to[1])/2,arena.perimeter));
    assert.ok(round.loot.every(item=>arena.contains(item.x,item.z)));
    assert.ok(round.loot.some(item=>item.x<-500) && round.loot.some(item=>item.x>650));
    assert.equal(new Set(round.players.map(p=>[p.x,p.z].join())).size,40);
  }
});

test('jumping is a personal choice, steering is bounded, and every passenger lands on reachable terrain',async()=>{
  const arena=await arenaTask, [,{newRound,stepRound},{WAITING,ABOARD,GLIDING,GROUND,BOARD_TICK,EXIT_TICK,LAND_BY_TICK}]=await load;
  const round=newRound(arena,2,'parachute'), [early,late]=round.players;
  const input=(dx=0,dz=0,jump=0)=>[[dx,dz,0,0,0,0,jump,0,0,0]];
  assert.equal(early.stage,WAITING);
  for(let i=0;i<BOARD_TICK;i++) stepRound(round,arena,input());
  assert.equal(early.stage,ABOARD); assert.equal(late.stage,ABOARD);
  for(let i=0;i<74;i++) stepRound(round,arena,input());
  stepRound(round,arena,input(0,0,1));
  assert.equal(early.stage,GLIDING); assert.equal(late.stage,ABOARD);
  const x=early.x;
  stepRound(round,arena,input(1,0));
  assert.ok(early.x>x && early.x-x<=2.75);
  while(round.tick<EXIT_TICK) stepRound(round,arena,[]);
  assert.equal(late.stage,GLIDING);
  while(round.tick<LAND_BY_TICK) stepRound(round,arena,[]);
  for(const p of [early,late]) {
    assert.equal(p.stage,GROUND);
    assert.ok(arena.contains(p.x,p.z));
    assert.equal(p.weapons[0],0);
  }
  assert.ok(Math.hypot(early.x-late.x,early.z-late.z)>100);
});

test('AI enter gradually and every slot appears by the start of the penultimate circle',async()=>{
  const arena=await arenaTask, [,{newRound,stepRound,circles},{PENDING,GROUND},,,{createBots}]=await load;
  const game=newRound(arena,1,'staggered-bots'), botInput=createBots(game,arena);
  const pending=()=>game.players.filter(p=>p.stage===PENDING).length;
  assert.equal(pending(),39);
  const deadline=circles.at(-2)[0];
  let first, last, fired=false;
  while(game.tick<deadline) {
    const prev=pending(), inputs=[];
    botInput(inputs); stepRound(game,arena,inputs);
    if(prev!==pending()) {
      assert.equal(prev-pending(),1);
      first ??=game.tick; last=game.tick;
    }
    fired ||=game.players.slice(1).some(p=>p.shot>0);
    assert.ok(game.players.every(p=>p.stage!==GROUND || arena.landingAt(p.x,p.z)!==null));
  }
  assert.ok(first>500 && last-first>1600 && last<=deadline);
  assert.equal(pending(),0);
  assert.ok(fired);
});

test('the safety circle allows outward movement and applies escalating damage only outside',async()=>{
  const arena=await arenaTask, [,{newRound,stepRound,circles,zoneAt},{GROUND}]=await load;
  const game=newRound(arena,2,'boundary');
  const [first,second]=game.players;
  const row=arena.lootSites.find(([x,z])=>Math.hypot(x-arena.cx,z-arena.cz)>arena.radius*.52);
  Object.assign(first,{x:arena.cx,z:arena.cz,stage:GROUND});
  Object.assign(second,{x:row[0],z:row[1],stage:GROUND});
  game.tick=circles[2][1];
  const original=[second.x,second.z];
  const candidates=[[1,0],[-1,0],[0,1],[0,-1]];
  const axis=candidates.find(([dx,dz])=>arena.contains(second.x+dx,second.z+dz));
  assert.ok(axis);
  stepRound(game,arena,[[],axis]);
  assert.equal(first.hp,100);
  assert.notDeepEqual([second.x,second.z],original);
  assert.equal(second.hp,100-zoneAt(arena,game.tick).damage);
  assert.ok(zoneAt(arena,circles[4][1]).damage>zoneAt(arena,game.tick).damage);
});

test('loot, level upgrades and airdrops are single claims, with matching ammo and timed healing',async()=>{
  const arena=await arenaTask, [,{newRound,stepRound,HEAL_TICKS},{GROUND},loot,{weapons}]=await load;
  const g=newRound(arena,2,'loot');
  const groundGuns=g.loot.filter(item=>item.type===loot.GUN).map(item=>item.value);
  assert.deepEqual(new Set(groundGuns),new Set([1,2,4]));
  const [p,q]=g.players;
  const [x,z]=arena.lootSites[0];
  Object.assign(p,{x,z,stage:GROUND}); Object.assign(q,{x,z,stage:GROUND});
  const at=(type,value,tick=0)=>({x,z,type,value,tick});
  g.loot=[at(loot.PACK,2),at(loot.HELMET,3),at(loot.VEST,2),at(loot.GUN,2),
    at(loot.AMMO,0),at(loot.AMMO,1),at(loot.MED,1),at(loot.DROP,3,300)];
  const claim=[0,0,0,0,0,0,0,1];
  stepRound(g,arena,[claim,claim]);
  assert.equal(p.pack,2); assert.equal(q.pack,0); assert.equal(q.helmet,3);
  for(let i=0;i<5;i++) stepRound(g,arena,[claim]);
  assert.equal(p.vest,2); assert.equal(p.loaded[0],weapons[2].magazine);
  assert.equal(p.reserve[0],36); assert.equal(p.reserve[1],36); assert.equal(p.meds,1);
  p.hp=49;
  stepRound(g,arena,[[0,0,0,0,0,0,0,0,1]]);
  assert.equal(p.hp,49); assert.equal(p.meds,1);
  for(let i=0;i<HEAL_TICKS;i++) stepRound(g,arena,[]);
  assert.equal(p.hp,100); assert.equal(p.meds,0);
  stepRound(g,arena,[claim]);
  assert.equal(loot.isTaken(g.taken,7),false);
  g.tick=299;
  stepRound(g,arena,[claim,claim]);
  assert.equal(loot.isTaken(g.taken,7),true); assert.equal(p.pack,3); assert.equal(q.pack,0);
  assert.equal(p.weapons[1],3); assert.equal(p.loaded[1],weapons[3].magazine);
  assert.equal(p.reserve[weapons[3].ammoType],32);
});

test('aim, weapon choices, cover, armor, ammo and simultaneous hits are resolved by the round',async()=>{
  const [,{newRound,stepRound},{GROUND},{equip},{rifleTarget,weapons}]=await load;
  const arena=await arenaTask, flat={...arena,contains:()=>true,blocksShot:()=>false,heightAt:()=>0,floorAt:()=>0,waterAt:()=>null};
  const game=newRound(flat,3,'combat'), [me,near,far]=game.players;
  Object.assign(me,{x:0,z:0,yaw:0,pitch:0,stage:GROUND}); equip(me,2);
  Object.assign(near,{x:0,z:-9,yaw:Math.PI,pitch:0,stage:GROUND,helmet:2,vest:2}); equip(near,2);
  Object.assign(far,{x:0,z:-18,stage:GROUND});
  assert.equal(rifleTarget(flat,game.players,me,83),1);
  me.pitch=.7; assert.equal(rifleTarget(flat,game.players,me,83),-1);
  me.pitch=0; assert.equal(rifleTarget({...flat,blocksShot:(_,z)=>z<-3 && z>-6},game.players,me,83),-1);
  me.loaded[0]=1; me.reserve[1]=2;
  // Aim at the torso so the armor and damage assertions exercise a body hit.
  const fire=[0,0,1,0,-.06,0], shootBack=[0,0,1,Math.PI,-.06,0];
  stepRound(game,flat,[fire,shootBack]);
  assert.deepEqual([me.hurtTick,me.hurtSector,near.hurtTick,near.hurtSector],[game.tick,0,game.tick,8]);
  assert.equal(me.hp,74); assert.ok(near.hp>74 && near.hp<100); assert.equal(far.hp,100);
  stepRound(game,flat,[fire]); assert.equal(me.reloadUntil,game.tick+weapons[2].reload);
  for(let i=0;i<weapons[2].reload;i++) stepRound(game,flat,[]);
  assert.equal(me.loaded[0],2); assert.equal(me.reserve[1],0);
  equip(me,3); stepRound(game,flat,[[0,0,0,0,0,0,0,0,0,1]]);
  assert.equal(me.weapons[me.active],2);
  me.hp=near.hp=8;
  stepRound(game,flat,[fire,shootBack]);
  assert.equal(me.rank,40); assert.equal(near.rank,40); assert.equal(me.kills,1); assert.equal(near.kills,1);
});

test('mouse aiming requests pointer lock without also requesting pointer capture',async()=>{
  const {bindInput}=await import('../activities/lake-royale/input.js');
  const elements=new Map();
  function element() {
    const listeners=new Map();
    return {style:{removeProperty(){}},addEventListener(type,fn){listeners.set(type,fn);},
      emit(type,event){listeners.get(type)?.({...event,currentTarget:this});}};
  }
  const root={classList:{toggle(){}},querySelector(name){
    if(!elements.has(name)) elements.set(name,element());
    return elements.get(name);
  }};
  global.window=element(); global.document=element(); global.matchMedia=()=>element();
  const controller=new AbortController();
  try {
    const controls=bindInput(root,controller.signal), screen=root.querySelector('canvas');
    let requests=0; screen.requestPointerLock=()=>{requests++;};
    screen.setPointerCapture=()=>assert.fail('pointer capture conflicts with pending mouse lock');
    controls.activate('ground');
    screen.emit('pointerdown',{button:0,pointerType:'mouse',pointerId:1,clientX:30,clientY:30});
    assert.equal(requests,1); assert.equal(controls.sample()[2],1);
    window.emit('pointerup',{button:0,pointerId:1}); assert.equal(controls.sample()[2],0);
    controls.activate('flight');
    window.emit('keydown',{code:'Space',repeat:false,preventDefault(){}});
    assert.equal(controls.sample()[6],1); assert.equal(controls.sample()[6],0);
  } finally {controller.abort(); delete global.window; delete global.document; delete global.matchMedia;}
});

async function roomPeers(count=2) {
  const arena=await arenaTask, [,,,,,,,{RoyaleMatch}]=await load;
  const ids=Array.from({length:count},(_,i)=>'guest-'+String(count-i).padStart(2,'0')+'x'.repeat(40));
  const players=ids.map(playerId=>({playerId,status:1,customPlayerStatus:1}));
  const peers=[],states=ids.map(()=>[]),results=ids.map(()=>[]),errors=ids.map(()=>[]),packets=[];
  let pending;
  const rooms=ids.map(()=>({id:'room',ownerId:ids[0],players,isLock:0,customRoomProperties:'{}',
    startFrameSync(){},updateRoomProperties(props){pending=props;}}));
  for(const [i,self] of ids.entries()) {
    const input=[0,0,0,0,0,0,0,0,0,0];
    const peer=new RoyaleMatch({arena,input:()=>input.slice(),lobby(){},status(){},update:state=>states[i].push(state),
      end:state=>results[i].push(state),fail:reason=>errors[i].push(reason)});
    Object.assign(peer,{self,room:rooms[i],phase:'lobby',sampled:input,
      session:{room:rooms[i],roomConnected:true,connectedPlayers:new Set(ids),disconnectedPlayers:new Set()}});
    rooms[i].sendToClient=({msg})=>packets.push([i,msg,false]);
    rooms[i].sendFrame=msg=>packets.push([i,msg,true]);
    peers.push(peer);
  }
  // Only a full, ready roster locks automatically. The host may opt into AI fill.
  if(count===40) {
    players[1].customPlayerStatus=0;
    peers[0].changed(); assert.equal(peers[0].phase,'lobby'); assert.equal(pending,undefined);
    players[1].customPlayerStatus=1; peers[0].changed();
  } else {
    peers[0].start(); assert.equal(peers[0].phase,'lobby');
    peers[0].start({fill:true});
  }
  assert.equal(peers[0].phase,'locking');
  assert.ok(Buffer.byteLength(pending.customRoomProperties)<512);
  rooms.forEach(room=>Object.assign(room,pending)); peers.forEach(peer=>peer.changed());
  if(count>1) peers.forEach(peer=>peer.heartbeat());
  assert.deepEqual(packets,[]);
  peers.forEach(peer=>{peer.syncing=true;});
  const deliver=(drop=()=>false)=>{while(packets.length) {
    const [i,msg,frame]=packets.shift();
    assert.ok(msg.length<=(frame?4095:512) && Buffer.byteLength(msg)<=(frame?4095:512));
    peers.forEach((peer,j)=>{if(j!==i && !drop(JSON.parse(msg),frame,j)) peer.receive(ids[i],msg,frame,'room');});
  }};
  const open=()=>{
    peers.slice(1).forEach(peer=>peer.heartbeat()); deliver(); peers[0].heartbeat(); deliver();
  };
  return {peers,rooms,states,results,errors,deliver,open};
}

test('two peers reject stale state and reliably acknowledge a jump after packet loss',async()=>{
  const {peers:[host,guest],states,deliver,open}=await roomPeers();
  const [,,{BOARD_TICK,ABOARD,GLIDING},,,,{packState}]=await load;
  host.heartbeat(); assert.equal(host.phase,'preparing');
  open();
  const old=packState(states[1][0]);
  host.world.tick=BOARD_TICK-1; host.heartbeat(); deliver();
  const input=host.inputs[1];
  assert.equal(host.world.players[guest.mine].stage,ABOARD);
  for(const [run,value] of [['previous',[999,1,0,1,0,0,0,0]],[host.run,[1,9,0,1,0,0,0,0]],
    [host.run,[1,0,0,1,0,3,0,0]],[host.run,[1,0,0,1,0,0,50000,2]]])
    host.receive(guest.self,JSON.stringify([run,'input',value]),true);
  assert.equal(input.seq,0);
  guest.sampled[6]=1; guest.heartbeat(); guest.sampled[6]=0;
  deliver(([,tag])=>tag==='input');
  assert.equal(host.world.players[guest.mine].stage,ABOARD);
  guest.nextInput=0; guest.heartbeat(); deliver(); host.heartbeat(); deliver();
  assert.equal(host.world.players[guest.mine].stage,GLIDING);
  assert.equal(guest.ack,1); assert.deepEqual(guest.actionQueue,[]);
  host.receive(guest.self,JSON.stringify([host.run,'input',[100,0,0,0,0,0,1,2]]),true);
  host.heartbeat(); deliver();
  assert.equal(host.world.players[guest.mine].command,1);
  guest.receive(host.self,JSON.stringify([guest.run,'state',old]),true);
  assert.equal(states[1].length,4);
});

test('room loss, stale commands and departure are handled by the original room owner',async()=>{
  const first=await roomPeers();
  first.peers[0].deadline=-1; first.peers[0].heartbeat(); first.peers[0].heartbeat();
  assert.equal(first.errors[0].length,1); assert.match(first.errors[0][0],/超时/);
  first.rooms[1].ownerId=first.peers[1].self; first.peers[1].changed(); first.peers[1].changed();
  assert.equal(first.errors[1].length,1); assert.match(first.errors[1][0],/房主/);
  const second=await roomPeers(); second.open();
  const [host,guest]=second.peers;
  host.session.disconnectedPlayers.add(guest.self); host.changed(); host.heartbeat();
  assert.equal(host.world.players[guest.mine].rank,40);
});

test('the next owner restores drops, replays an outstanding jump and settles once',async()=>{
  const {peers:[host,successor,guest],rooms,states,results,errors,deliver,open}=await roomPeers(3);
  const [,{LAST_TICK},{BOARD_TICK,ABOARD,GLIDING}]=await load;
  const {PARACHUTE}=await import('../activities/lake-royale/commands.js');
  open();
  host.world.tick=BOARD_TICK-1;
  const [x,z]=host.arena.lootSites[0], y=host.arena.heightAt(x,z);
  host.world.dropId=123;
  host.world.drops.push({id:9,x,y,z,type:2,value:1,stock:1,tick:3,owner:255});
  host.heartbeat(); deliver();
  guest.sampled[PARACHUTE]=1; guest.heartbeat(); guest.sampled[PARACHUTE]=0; deliver();
  host.heartbeat(); deliver(([,tag],frame,i)=>frame && tag==='state' && i===1);
  assert.equal(guest.ack,1);
  assert.equal(guest.latest.state.players[guest.mine].stage,GLIDING);
  assert.equal(successor.latest.state.players[guest.mine].stage,ABOARD);

  for(const peer of [successor,guest]) {
    peer.session.disconnectedPlayers.add(host.self);
    peer.changed();
    assert.equal(peer.phase,'migrating');
  }
  rooms.forEach(room=>{room.ownerId=successor.self;});
  guest.changed(); successor.changed();
  assert.equal(successor.world.tick,BOARD_TICK);
  assert.equal(successor.world.dropId,123);
  assert.equal(successor.world.drops[0].id,9);
  successor.heartbeat(); deliver();
  assert.equal(guest.phase,'playing');
  assert.equal(guest.ack,0);
  assert.equal(guest.actionQueue.length,1);

  guest.heartbeat(); deliver(); successor.heartbeat(); deliver();
  assert.equal(successor.world.players[guest.mine].stage,GLIDING);
  assert.equal(guest.ack,1);
  assert.equal(guest.actionQueue.length,0);
  assert.equal(successor.world.players[host.mine].hp,0);
  assert.equal(states[2].at(-1).tick,successor.world.tick);

  successor.world.tick=LAST_TICK-1;
  successor.heartbeat(); deliver();
  assert.equal(results[1].length,1);
  assert.deepEqual(results[2],results[1]);
  assert.deepEqual(errors,[[],[],[]]);
});

test('the standby resumes the live frame channel while the service retains a disconnected owner',async()=>{
  const {peers,rooms,errors,deliver,open}=await roomPeers(3);
  const [host,...guests]=peers;
  open();
  const backup=guests.find(peer=>peer.self===guestStandby());
  const witness=guests.find(peer=>peer!==backup);
  function guestStandby() {return guests[0].latest.standby;}
  for(const peer of [backup,witness]) {
    peer.session.disconnectedPlayers.add(host.self);
    peer.changed();
    assert.equal(peer.phase,'migrating');
    peer.nextBackupAt=0;
    peer.heartbeat();
  }
  deliver();
  assert.equal(witness.owner,backup.self);
  assert.equal(witness.phase,'playing');
  assert.equal(backup.world.players[host.mine].hp,0);
  assert.equal(backup.room.ownerId,host.self);

  rooms.forEach(room=>{room.ownerId=witness.self;});
  backup.changed(); witness.changed(); witness.heartbeat(); deliver();
  assert.equal(backup.owner,witness.self);
  assert.equal(witness.world.players[backup.mine].hp,100);
  assert.deepEqual(errors,[[],[],[]]);
});

test('leaving an active room transfers ownership and keeps frame sync running',async()=>{
  const {peers:[host,guest],rooms:[room],open}=await roomPeers();
  open();
  const calls=[], listeners=new Set(), event=fn=>listeners.add(fn);
  event.off=fn=>listeners.delete(fn);
  room.onRoomPropertiesChange=event;
  room.updateRoomProperties=properties=>{
    calls.push(properties);
    Object.assign(room,properties);
    listeners.forEach(fn=>fn());
  };
  room.stopFrameSync=()=>assert.fail('active frames were stopped');
  host.session.client={dismissRoom:()=>assert.fail('active room was dismissed')};
  host.session.leaveRoom=()=>calls.push('leave');
  host.session.disconnect=()=>calls.push('disconnect');
  await host.close();
  assert.deepEqual(calls,[{ownerId:guest.self},'leave','disconnect']);
  assert.equal(listeners.size,0);
});

test('40 player IDs use one roster, one authoritative run and one identical settlement despite a lost end frame',async()=>{
  const {peers,results,states,deliver,open}=await roomPeers(40), [,{LAST_TICK},{GROUND}]=await load;
  const [host,...guests]=peers;
  open();
  assert.ok(peers.every(p=>p.ids[p.mine]===p.self && p.phase==='playing'));
  assert.ok(host.names.every(n=>!n.startsWith('AI')));
  assert.ok(states.every(stream=>stream[0].players.length===40));
  guests.forEach(p=>p.heartbeat()); deliver();
  assert.equal(host.inputs.filter(input=>input.seq===1).length,39);
  host.world.players.forEach(p=>{p.stage=GROUND; p.x=host.arena.cx; p.z=host.arena.cz;});
  host.world.tick=LAST_TICK-1; host.heartbeat(); deliver(([,tag])=>tag==='state');
  host.heartbeat(); deliver();
  for(const result of results) {
    assert.equal(result.length,1);
    assert.deepEqual(result[0],results[0][0]);
  }
});

test('snapshots retain equipment levels and ammo inside SDK limits and reject bad data',async()=>{
  const arena=await arenaTask, [,{newRound,snapshot},,{equip},,,{packState,unpackState}]=await load;
  const world=newRound(arena,3,'wire'), p=world.players[0];
  world.tick=100;
  Object.assign(p,{x:700.625,z:-200.625,y:144.5,shot:99,pack:3,helmet:2,vest:3,command:1,meds:3,kills:2});
  equip(p,2); equip(p,4); p.loaded[0]=13; p.reserve=[75,168,45]; p.reloadUntil=117; p.healUntil=109;
  const state=snapshot(world), packet=packState(state);
  assert.deepEqual(unpackState(packet,world,arena),state);
  assert.ok(Buffer.byteLength(JSON.stringify(['x'.repeat(64),'state',packet]))<4095);
  assert.equal(unpackState([100,0,'?',packet[3]],world,arena),null);
  assert.equal(unpackState([1,0,packet[2],packet[3]],world,arena),null);
});
test('returning to the park recovers when a matched room disappears before joining',async()=>{
  const {GobeSession}=await import('../multiplayer/gobe-client.js');
  const config={roomType:'park',maxPlayers:100,customRoomProperties:'park v2'};
  const stale=Object.assign(Error('invalid room'),{code:101117});
  for(const exists of [true,false]) {
    const session=new GobeSession({}), operations=[];
    session.enterRoom=operation=>operation();
    session.client={
      async matchRoom(){throw stale;},
      async getAvailableRooms(){return {rooms:[
        {...config,roomCode:'locked',isLock:1,players:[]},
        {...config,roomCode:'next',players:[]}
      ]};},
      async joinRoom(code){operations.push(code); if(!exists) throw stale;},
      async createRoom(options){assert.equal(options.roomType,config.roomType);operations.push('created');}
    };
    await session.matchRoom(config);
    assert.deepEqual(operations,exists?['next']:['next','created']);
  }
});


test('warmup lasts ten seconds and on-foot jumps clear ledges without crossing walls',async()=>{
  const arena=await arenaTask, [,{newRound,stepRound,STEP_MS},{WAITING,ABOARD,BOARD_TICK}]=await load;
  const {JUMP,PARACHUTE}=await import('../activities/lake-royale/commands.js');
  assert.equal(BOARD_TICK*STEP_MS,10000);
  const edge={...arena, heightAt:x=>x<1?0:1,
    floorAt:x=>x>=4?null:x<1?0:1,waterAt:()=>null};
  const round=newRound(edge,2,'ledge'), [player]=round.players;
  Object.assign(player,{x:0,y:0,z:0});
  const walk=[1,0,0,0,0];
  for(let i=0;i<3;i++) stepRound(round,edge,[walk]);
  assert.ok(player.x<1);
  const jump=walk.slice(); jump[JUMP]=1;
  stepRound(round,edge,[jump]);
  assert.ok(player.y>.4 && player.x<1);
  for(let i=0;i<14;i++) stepRound(round,edge,[walk]);
  assert.equal(player.stage,WAITING);
  assert.ok(player.x>3 && player.x<4);
  assert.equal(player.y,1);
  round.tick=BOARD_TICK-1;
  stepRound(round,edge,[jump]);
  assert.equal(player.stage,ABOARD);
  assert.equal(player.feet,undefined);
  assert.equal(jump[PARACHUTE],undefined);
});

test('two room clients use explicit creation and join after their own long connections are confirmed',async()=>{
  const arena=await arenaTask, [,,,,,,,{RoyaleMatch}]=await load;
  const events=()=>{
    const listeners=new Set();
    const event=listener=>listeners.add(listener);
    event.off=listener=>listeners.delete(listener);
    event.emit=info=>listeners.forEach(listener=>listener(info));
    return event;
  };
  const clients=[],calls=[],lobbies=[];
  let config;
  class Client {
    constructor() {
      this.playerId='player-'+clients.length;
      this.onInitResult=events(); this.onKickOff=events(); this.onJoinRoomFailed=events();
      clients.push(this);
    }
    init() {this.onInitResult.emit(0);}
    async createRoom(options,player) {
      config=options; calls.push(['create',options.roomType,options.maxPlayers]);
      return this.attach(player);
    }
    async joinRoom(code,player) {
      calls.push(['join',code]); return this.attach(player);
    }
    attach(player) {
      const row={...player,playerId:this.playerId,status:1};
      const room=this.room={...config,id:'room-id',roomCode:'123456',ownerId:clients[0].playerId,players:[row],
        player:{updateCustomStatus:status=>{row.customPlayerStatus=status; room.onUpdateCustomStatus.emit();}}};
      for(const name of ['onConnect','onRecvFromClient','onJoinFailed','onStartFrameSync',
        'onStopFrameSync','onRecvFrame','onUpdateCustomStatus']) room[name]=events();
      return room;
    }
    leaveRoom() {calls.push(['leave',this.playerId]);}
    destroy() {calls.push(['destroy',this.playerId]);}
  }
  const make=()=>new RoyaleMatch({arena,name:'游客',lobby:(members,owner,ready,code)=>lobbies.push([owner,code]),
    input:()=>[],status(){},update(){},end(){},fail:assert.fail},async()=>({sdk:{Client},config:{}}));
  const host=make(),guest=make();
  try {
    await assert.rejects(guest.join(' '),/请输入/);
    const creating=host.create();
    await new Promise(setImmediate);
    assert.deepEqual(lobbies,[]);
    clients[0].room.onConnect.emit({playerId:'another-player'});
    assert.equal(host.phase,'joining');
    clients[0].room.onConnect.emit({playerId:clients[0].playerId});
    await creating;
    const joining=guest.join(' 123456 ');
    await new Promise(setImmediate);
    clients[1].room.onConnect.emit({playerId:clients[1].playerId});
    await joining;
    assert.deepEqual(calls,[['create','lianqiu-lake-royale-v11',40],['join','123456']]);
    assert.deepEqual(lobbies.at(-1),[false,'123456']);
    assert.ok(lobbies.some(([owner,code])=>owner && code==='123456'));
  } finally {await guest.close(); await host.close();}
  assert.deepEqual(calls.slice(-4),[['leave','player-1'],['destroy','player-1'],['leave','player-0'],['destroy','player-0']]);
});

test('an inventory slot choice travels through the authoritative action queue',async()=>{
  const {peers:[host,guest],states,deliver,open}=await roomPeers();
  const [,,{GROUND},{equip}]=await load;
  const {SELECT_FIRST}=await import('../activities/lake-royale/commands.js');
  open();
  const player=host.world.players[guest.mine];
  Object.assign(player,{stage:GROUND,x:host.arena.cx,z:host.arena.cz});
  equip(player,1); equip(player,2);
  host.heartbeat(); deliver();
  guest.sampled[SELECT_FIRST]=1; guest.heartbeat(); deliver(); host.heartbeat(); deliver();
  assert.equal(player.active,0);
  assert.equal(guest.ack,1);
  assert.deepEqual(states[1].at(-1).players[guest.mine].weapons,[1,2]);
  assert.equal(states[1].at(-1).players[guest.mine].active,0);
});


test('a shoreline supports entry, swimming, and a jump onto a raised bank',async()=>{
  const {moveOnFoot}=await import('../activities/lake-royale/movement.js');
  const {JUMP}=await import('../activities/lake-royale/commands.js');
  const bank={heightAt:x=>x<0?.5:x>=4?1.55:0, floorAt:x=>x<0?.5:x>=4?1.55:null,
    waterAt:x=>x>=0 && x<4?0:null};
  const swimmer={x:-.4,z:0}, walk=[1,0,0,0,0];
  for(let i=0;i<18;i++) moveOnFoot(swimmer,bank,walk,.1);
  assert.equal(swimmer.swimming,true);
  assert.ok(swimmer.x>3 && swimmer.x<4);
  assert.ok(swimmer.y<0 && swimmer.y> -1.73);
  const climb=walk.slice(); climb[JUMP]=1;
  moveOnFoot(swimmer,bank,climb,.1);
  assert.equal(swimmer.swimming,false);
  assert.ok(swimmer.x>=4);
  assert.equal(swimmer.y,1.55);
});

test('live roads beyond the outer road polygon and a lake landing remain reachable',async()=>{
  const base=await arenaTask, [{createArena}]=await load;
  const {moveOnFoot}=await import('../activities/lake-royale/movement.js');
  const outerRoadX=manifest.bounds.maxX+3;
  const arena=createArena({center:base.rally},manifest,{
    bounds:{...manifest.bounds,maxX:outerRoadX+4},
    surface:(x,z)=>x<outerRoadX?1:null, buildingAt:()=>null, isWater:([x])=>x>=outerRoadX
  });
  const road={x:outerRoadX-2,z:0};
  assert.equal(arena.contains(road.x,road.z),false);
  moveOnFoot(road,arena,[1,0],.1);
  moveOnFoot(road,arena,[1,0],.1);
  assert.ok(road.x>outerRoadX-1);
  assert.equal(arena.landingAt(outerRoadX+1,0),0);
  assert.equal(arena.floorAt(outerRoadX+5,0),null);
  assert.equal(arena.waterAt(outerRoadX+5,0),null);
});

test('explicit claims and dropped stacks obey capacity, range and ownership across two peers',async()=>{
  const {peers:[host,guest],states,deliver,open}=await roomPeers();
  const [,{snapshot},{GROUND},loot,,,{packState,unpackState}]=await load;
  const {DROP_ITEM,ITEM_TARGET,PICKUP}=await import('../activities/lake-royale/commands.js');
  open();
  const [x,z]=host.arena.lootSites[0], player=host.world.players[guest.mine], owner=host.world.players[host.mine];
  Object.assign(player,{stage:GROUND,x,z,reserve:[110,0,0],meds:1});
  Object.assign(owner,{stage:GROUND,x:x+20,z});
  host.world.loot[0]={type:loot.AMMO,value:0,x,z,tick:0};
  host.world.taken.fill(255); host.world.taken[0]&=254;
  host.heartbeat(); deliver();
  const request=(action,target)=>{
    guest.sampled[action]=1; guest.sampled[ITEM_TARGET]=target;
    guest.heartbeat(); deliver(); guest.sampled[action]=guest.sampled[ITEM_TARGET]=0;
    host.heartbeat(); deliver();
  };
  request(PICKUP,1);
  assert.equal(player.reserve[0],110,'a full pack keeps the original stack in place');
  assert.equal(loot.isTaken(host.world.taken,0),false);
  request(DROP_ITEM,12);
  const dropped=host.world.drops[0], last=states[1].at(-1);
  assert.equal(last.players[guest.mine].reserve[0],98);
  assert.equal(last.drops[0].stock,12);
  const rows=loot.nearbyItems(host.world.loot,last.taken,last.drops,last.tick,last.players[guest.mine],host.arena);
  assert.equal(loot.autoPickup(rows,{...player,weapons:[1,0]},last.tick,guest.mine),1);
  const own=rows.filter(row=>row.target<0);
  assert.equal(loot.autoPickup(own,{...player,weapons:[1,0]},last.tick,guest.mine),0);
  loot.collect(host.world,owner,host.arena,host.mine,-dropped.id);
  assert.equal(host.world.drops[0],dropped,'a remote request cannot pick items out of reach');
  request(PICKUP,1);
  assert.equal(player.reserve[0],110);
  assert.equal(host.world.drops[1].stock,24,'unfitted ammunition remains on the ground');
  assert.equal(guest.actionQueue.length,0);
  const state=snapshot(host.world);
  assert.deepEqual(unpackState(packState(state),host.world,host.arena),state);
});

test('maximum ground stacks and swimming fit the frame and final message budget',async()=>{
  const arena=await arenaTask, [,{newRound,snapshot,MAX_THROWS},{GROUND,GLIDING},{AMMO,MAX_DROPS},,,{packContinuation,packState,restoreRound,unpackState}]=await load;
  const world=newRound(arena,2,'dense-stacks');
  const [x,z]=arena.lootSites[0];
  Object.assign(world.players[0],{stage:GROUND,swimming:true,y:-1.25});
  for(let i=0;i<MAX_DROPS;i++) world.drops.push({id:i+1,x,y:1,z,type:AMMO,value:1,stock:12,owner:i%40,tick:0});
  world.dropId=MAX_DROPS+7;
  world.throws=Array.from({length:MAX_THROWS},(_,i)=>({id:i+1,x,y:1,z,type:1,active:1,timer:100}));
  Object.assign(world.players[1],{stage:GLIDING,x,z,y:100,landingX:x,landingZ:z,hp:92.825});
  const state=snapshot(world), packet=packState(state), continuation=packContinuation(world);
  const copy=newRound(arena,2,'dense-stacks');
  assert.equal(restoreRound(copy,state,continuation,arena),true);
  assert.equal(copy.dropId,world.dropId);
  assert.equal(copy.players[0].swimming,true);
  assert.equal(copy.players[1].landingX,x);
  assert.ok(Math.abs(copy.players[1].hp-world.players[1].hp)<.004);
  assert.deepEqual(unpackState(packet,world,arena),state);
  assert.ok(Buffer.byteLength(JSON.stringify(['x'.repeat(64),'state',[...packet,continuation,1]]))<=4095);
  const {RoyaleMatch}=await import('../activities/lake-royale/match.js');
  const sender=new RoyaleMatch({arena}), receiver=new RoyaleMatch({arena});
  sender.run='x'.repeat(64);
  let received;
  Object.assign(receiver,{world:copy,present:state=>{received=state;}});
  sender.room={sendToClient({msg}) {
    assert.ok(msg.length<=512 && Buffer.byteLength(msg)<=512);
    receiver.receiveFinal(JSON.parse(msg)[2]);
  }};
  state.over=true; state.players.forEach((p,i)=>{p.rank=i+1;});
  sender.sendFinal(state.tick,JSON.stringify(packState(state)));
  assert.deepEqual(received,state);
});
