const assert = require("node:assert/strict");
const test = require("node:test");

function signal() {
  const listeners = new Set();
  const on = callback => listeners.add(callback);
  on.off = callback => listeners.delete(callback);
  on.emit = value => [...listeners].forEach(callback => callback(value));
  return on;
}

const type = "lianqiu-legacy-tour-v2";
const props = JSON.stringify({game:"lianqiu-legacy-tour",version:2});
function player(playerId, status=1, seq=1, x=0) {
  return {playerId,status,customPlayerProperties:JSON.stringify([seq,x,0,0,0,playerId])};
}

test("one-click entry counts confirmed visitors across pages and reconciles live membership", async () => {
  const {OnlinePark} = await import("../multiplayer/park.js");
  const states = [], writes = [], cursors = [];
  const room = {
    roomId:"current", id:"current", roomCode:"join-me", roomType:type, roomStatus:0,
    maxPlayers:100, customRoomProperties:props, players:[player("peer"),player("self")],
    player:{updateCustomProperties:packet => writes.push(packet)},
  };
  for (const key of ["onConnect","onDisconnect","onJoinFailed","onLeave","onUpdateCustomProperties","onRecvFromClient","onSendToClientFailed"]) room[key] = signal();
  const other = {...room,roomId:"overflow",players:[player("peer"),player("distant"),player("gone",3)]};
  class Client {
    playerId = "self";
    onInitResult = signal();
    onJoinRoomFailed = signal();
    onKickOff = signal();
    async init() { setImmediate(() => this.onInitResult.emit(0)); }
    async getAvailableRooms({roomType,offset,sync}) {
      assert.equal(roomType,type);
      assert.equal(sync,true);
      cursors.push(offset);
      return offset === 0
        ? {rooms:[room,{...other,roomType:"another-game"}],hasNext:1,offset:"cursor"}
        : {rooms:[{...other,isLock:1,roomId:"ignored"}, {...other,maxPlayers:4}],hasNext:0};
    }
    async matchRoom(config) {
      assert.equal(config.roomType,type);
      assert.equal(config.maxPlayers,100);
      assert.deepEqual(states,[]);
      setImmediate(() => room.onConnect.emit({playerId:"self"}));
      return room;
    }
    async leaveRoom() {}
    async destroy() {}
  }
  const park = new OnlinePark({pose:()=>[0,0,0,0],status:s=>states.push(s)},
    async()=>({sdk:{Client},config:{}}));
  try {
    await park.start();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(cursors.slice(0,2),[0,"cursor"]);
    assert.equal(states.at(-1),"园区在线 3 人");
    assert.deepEqual(park.visitors().map(p=>p.id).sort(),["distant","peer"]);
    assert.ok(Buffer.byteLength(writes[0]) < 512);
    room.players[0]=player("peer",1,3,12);
    room.onUpdateCustomProperties.emit({playerId:"peer", customProperties:room.players[0].customPlayerProperties});
    room.players[0]=player("peer",1,2,3);
    room.onUpdateCustomProperties.emit({playerId:"peer", customProperties:room.players[0].customPlayerProperties});
    assert.equal(park.visitors(Infinity).find(p=>p.id==="peer").position[0],12);
    room.onDisconnect.emit({playerId:"peer"});
    assert.equal(states.at(-1),"园区在线 2 人");
    assert.deepEqual(park.visitors().map(p=>p.id),["distant"]);
    room.onConnect.emit({playerId:"peer"});
    assert.equal(states.at(-1),"园区在线 3 人");
  } finally { await park.stop(); }
  room.onConnect.emit({playerId:"peer"});
  assert.deepEqual(park.visitors(),[]);
});

test("tour vehicle metadata survives joining in flight and applies only the newest pose", async () => {
  const {OnlinePark}=await import("../multiplayer/park.js");
  const received=new OnlinePark({}), sent=[];
  received.session={client:{playerId:"observer"}};
  let pose=[4,42,-10,.25];
  const pilot=new OnlinePark({name:"飞行员",pose:()=>pose});
  pilot.setTourVehicle("helicopter");
  pilot.session={roomConnected:true,room:{player:{updateCustomProperties(value) {
    assert.ok(Buffer.byteLength(value)<=512);
    sent.push(value);
    received.updateTrack("pilot",value,performance.now());
  }}}};
  pilot.ready=true;
  pilot.publish();
  const peer=()=>received.visitors(Infinity)[0];
  assert.equal(peer().vehicle,"helicopter");
  assert.deepEqual(JSON.parse(sent[0]).slice(1),[...pose,"飞行员","vh"]);
  pilot.setTourVehicle("helicopter");
  assert.equal(sent.length,1);
  pilot.setTourVehicle("parachute");
  received.updateTrack("pilot",sent[0],performance.now());
  assert.equal(peer().vehicle,"parachute");
  pose=[12,6,-20,.5];
  pilot.setTourVehicle();
  assert.equal(peer().vehicle,null);
  assert.deepEqual(peer().position,pose.slice(0,3));
  assert.equal(JSON.parse(sent.at(-1)).length,6);
  pilot.setTourVehicle("astra");
  assert.equal(peer().vehicle,"astra");
  assert.equal(peer().meta,"k3");
  pilot.setTourVehicle();
  received.updateTrack("pilot",sent.at(-2),performance.now());
  assert.equal(peer().vehicle,null);
  pilot.setActivityMeta("constructor");
  assert.equal(peer().vehicle,null);
});

test("leaving during credential fetch cancels entry before creating an SDK client", async () => {
  const {OnlinePark} = await import("../multiplayer/park.js");
  let grant;
  const service = () => new Promise(resolve => { grant = resolve; });
  const park = new OnlinePark({pose:assert.fail,status:assert.fail},service);
  const pending = park.start();
  await park.stop();
  grant({sdk:{Client:assert.fail},config:{}});
  await pending;
  assert.deepEqual(park.visitors(),[]);
});

for (const population of [40, 100]) test(`${population} simultaneous clients exchange movement and room chat with bounded payloads`, async t => {
  const {OnlinePark} = await import("../multiplayer/park.js");
  const members = [], rooms = [], parks = [], logs = [], states = [];
  let movementBytes = 0, movementPackets = 0, deliveries = 0, tick = 0;
  class Client {
    onInitResult = signal();
    onJoinRoomFailed = signal();
    onKickOff = signal();
    constructor(config) { this.playerId = config.openId; }
    async init() { setImmediate(() => this.onInitResult.emit(0)); }
    async matchRoom(config, profile) {
      assert.equal(config.roomType, type);
      assert.equal(config.maxPlayers, 100);
      assert.ok(members.length < config.maxPlayers);
      const member = {playerId:this.playerId, status:1, ...profile};
      members.push(member);
      const room = {
        id:"full-room", players:members,
        onConnect:signal(), onJoinFailed:signal(), onUpdateCustomProperties:signal(), onLeave:signal(),
        onRecvFromClient:signal(), onSendToClientFailed:signal(),
        player:{updateCustomProperties:packet => {
          const bytes = Buffer.byteLength(packet);
          assert.ok(bytes <= 512);
          movementBytes += bytes;
          movementPackets++;
          member.customPlayerProperties = packet;
          for (const other of rooms) {
            other.onUpdateCustomProperties.emit({playerId:this.playerId,customProperties:packet});
            if (other !== room) deliveries++;
          }
        }},
        sendToClient:({type,msg}) => {
          assert.equal(type,0);
          assert.ok(Buffer.byteLength(msg) <= 512);
          for (const other of rooms) other.onRecvFromClient.emit({sendPlayerId:this.playerId,msg});
        }
      };
      rooms.push(room);
      setImmediate(() => rooms.forEach(other => other.onConnect.emit(member)));
      return room;
    }
    async getAvailableRooms() { return {rooms:[],hasNext:0}; }
    async leaveRoom() {}
    async destroy() {}
  }
  for (let i=0; i<population; i++) {
    const log = logs[i] = [];
    const service = async () => ({sdk:{Client},config:{openId:"peer"+i}});
    parks.push(new OnlinePark({name:"同游者"+i, pose:()=>[i+tick/4,1,-88.5,.32],
      status:s=>{states[i]=s;}, onChat:line=>log.push(line)},service));
  }
  try {
    await Promise.all(parks.map(park=>park.start()));
    assert.ok(states.every(s=>s===`园区在线 ${population} 人`));
    movementBytes = movementPackets = deliveries = 0;
    for (tick=1; tick<=120; tick++) {
      for (const park of parks) park.publish();
    }
    assert.equal(movementPackets,population*120);
    assert.equal(deliveries,(population-1)*movementPackets);
    for (const [i,park] of parks.entries()) {
      const peers = park.visitors(Infinity);
      assert.equal(peers.length,population-1);
      for (const peer of peers) {
        const n = Number(peer.id.slice(4));
        assert.notEqual(n,i);
        assert.equal(peer.name,"同游者"+n);
        assert.equal(peer.position[0],n+30);
      }
      park.sendChat(i===0 ? "🌊".repeat(96) : "你们好！");
    }
    for (const [i,log] of logs.entries()) {
      assert.equal(log.length,population);
      assert.equal(log[i].self,true);
      assert.equal(log[0].body,"🌊".repeat(96));
      assert.equal(log.at(-1).name,"同游者"+(population-1));
    }
    const nearby = parks[1].visitors();
    assert.equal(nearby.length,population-1);
    assert.ok(nearby.every(p=>p.speech === (p.id === "peer0" ? "🌊".repeat(19)+"…" : "你们好！")));
    assert.throws(()=>parks[0].sendChat("再发"),/稍等/);
    const inject = (id,msg) => rooms[0].onRecvFromClient.emit({sendPlayerId:id,msg});
    inject("unknown",JSON.stringify(["chat",999999,"冒名"]));
    inject("peer1",JSON.stringify(["chat",999999,"🌊".repeat(150)]));
    inject("peer1",JSON.stringify(["chat",1,"重复"]));
    assert.equal(logs[0].length,population);
    inject("peer1",JSON.stringify(["chat",999999,"去湖边吧"]));
    rooms[0].onUpdateCustomProperties.emit({playerId:"peer1", customProperties:JSON.stringify([999999,50,1,10,.7,"同游者1"])});
    inject("peer1",JSON.stringify(["chat",999998,"较早的消息"]));
    assert.equal(parks[0].visitors().find(p=>p.id==="peer1").speech,"去湖边吧");
    assert.ok(parks[0].visitors(performance.now()+6001).every(p=>p.speech===""));
    assert.equal(logs[0].at(-1).body,"去湖边吧");
    t.diagnostic(`30 simulated seconds: ${deliveries} remote movement deliveries, ${(movementBytes*(population-1)/population/30/1024).toFixed(1)} KiB/s per receiver (payload only)`);
  } finally { await Promise.all(parks.map(park=>park.stop())); }
});
