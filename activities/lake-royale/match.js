import {GobeSession} from '../../multiplayer/gobe-client.js';
import {openService} from '../../multiplayer/service.js';
import {LAST_TICK,MAX_PLAYERS,STEP_MS,newRound,stepRound,snapshot} from './rules.js';
import {createBots} from './bots.js';
import {packContinuation,packState,restoreRound,unpackState} from './packets.js';
import {CRATE_TARGET,CRATE_SLOTS} from './loot.js';
import {MAX_PITCH} from './rifle.js';
import {FIRST_ACTION,LAST_ACTION,ACTION_MASK,DROP_ITEM,ITEM_TARGET,PICKUP,actionBit} from './commands.js';
import {game,version,roomType} from './directory.js';

const bytes=new TextEncoder(), finalChunk=380, finalLimit=10;
const reconnectMs=10000, recentActionLimit=120;
const idle=[0,0,0];
function rosterStamp(ids) {
  let hash=2166136261;
  for(const byte of bytes.encode(JSON.stringify(ids))) hash=Math.imul(hash^byte,16777619);
  return (hash>>>0).toString(36);
}
function parse(raw,limit) {
  if(typeof raw!=='string' || raw.length>limit || bytes.encode(raw).length>limit) return null;
  try {return JSON.parse(raw);} catch {return null;}
}
function transmit(send) {
  try {Promise.resolve(send()).catch(()=>{});} catch { /* Next heartbeat retries. */ }
}
function newRun() {
  return Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(36)).join('-');
}
function playerName(member,i) {
  const name=parse(member.customPlayerProperties,512)?.name;
  return typeof name==='string' && name.trim()?name.trim().slice(0,32):'选手 '+(i+1);
}

function applyAction(value,{actions,target}) {
  const input=value.slice(0,5);
  for(let i=FIRST_ACTION;i<=LAST_ACTION;i++) input.push(Number(Boolean(actions&actionBit(i))));
  input[ITEM_TARGET]=target;
  return input;
}

function transferRoom(room,successor) {
  return new Promise(resolve=>{
    const finish=()=>{clearTimeout(timer); room.onRoomPropertiesChange?.off(confirm); resolve();};
    const confirm=()=>{if(room.ownerId===successor) finish();};
    const timer=setTimeout(finish,1500);
    room.onRoomPropertiesChange?.(confirm);
    try {Promise.resolve(room.updateRoomProperties({ownerId:successor})).then(confirm,finish);}
    catch {finish();}
  });
}

export class RoyaleMatch {
  constructor({arena,name,input,lobby,status,notice=()=>{},update,end,fail},service=openService) {
    Object.assign(this,{arena,name,input,lobby,status,notice,update,end,fail,service});
    this.phase='joining';
    this.seq=0;
    this.lastTick=-1;
    this.confirmed=new Set();
    this.departed=new Set();
    this.actionQueue=[];
    this.recentActions=[];
    this.ack=0;
  }
  practice() {
    this.localSimulation=true;
    this.self=this.owner='local';
    this.prepare(newRun(),[this.self],[this.name]);
    this.timer=setInterval(()=>this.heartbeat(),STEP_MS);
    this.heartbeat();
  }
  async create() {
    await this.enter();
  }
  async join(code) {
    code=String(code ?? '').trim();
    if(!code || code.length>64) throw Error('请输入有效的房间号。');
    await this.enter(code);
  }
  async enter(code) {
    const {sdk,config}=await this.service();
    if(this.closed) return;
    const session=this.session=new GobeSession(sdk,{
      onState:()=>this.changed(),onError:error=>{if(this.room) this.error(error.message);},
      onMessage:info=>this.receive(info.sendPlayerId,info.msg,false,info.roomId)
    });
    await session.connect({...config,playerName:this.name});
    if(this.closed) return;
    const player=session.playerConfig();
    await session.enterRoom(()=>code?session.client.joinRoom(code,player):session.client.createRoom({
      roomName:'吃鸡生存赛',roomType,maxPlayers:MAX_PLAYERS,isPrivate:0,isLock:0,
      customRoomProperties:JSON.stringify({game,version})
    },player));
    if(this.closed) return;
    const room=session.room;
    const properties=parse(room?.customRoomProperties,4095);
    if(!session.roomConnected || room?.roomType!==roomType || properties?.game!==game || properties.version!==version || Number(room.isLock)) {
      throw Error('房间已开赛或版本不兼容，请刷新房间列表。');
    }
    this.room=room;
    this.self=session.client.playerId;
    session.listen(room,'onStartFrameSync',()=>{this.syncing=true; this.heartbeat();});
    session.listen(room,'onStopFrameSync',()=>{
      if(this.closed) return;
      this.syncing=false;
      if(this.phase==='preparing') this.error('房间已停止同步，请重新进入房间。');
      else if(this.phase==='playing') this.beginMigration(performance.now());
    });
    session.listen(room,'onRecvFrame',frames=>{
      if(!this.syncing) return;
      for(const frame of (Array.isArray(frames)?frames:[frames]).slice(-120)) {
        if(!Array.isArray(frame?.frameInfo)) continue;
        for(const entry of frame.frameInfo.slice(0,MAX_PLAYERS)) {
          if(Array.isArray(entry?.data)) for(const raw of entry.data.slice(0,48)) this.receive(entry.playerId,raw,true);
        }
      }
    });
    this.phase='lobby';
    session.listen(room,'onUpdateCustomStatus',()=>this.changed());
    this.timer=setInterval(()=>this.heartbeat(),STEP_MS);
    this.heartbeat();
    this.changed();
  }
  members() {
    return this.room.players.filter(p=>!this.session.disconnectedPlayers.has(p.playerId) &&
      (this.session.connectedPlayers.has(p.playerId) || p.status!==0 && p.status!==3));
  }
  prepare(run,ids,names) {
    this.run=run; this.ids=ids; this.mine=ids.indexOf(this.self);
    this.names=names;
    for(let i=ids.length;i<MAX_PLAYERS;i++) this.names.push('AI 选手 '+String(i-ids.length+1).padStart(2,'0'));
    this.world=newRound(this.arena,ids.length,run);
    if(this.self===this.owner) this.fillBots=createBots(this.world,this.arena);
    this.available=new Set(ids);
    this.resetInputs(performance.now());
    this.phase='preparing';
    this.deadline=performance.now()+15000;
    this.status('名单已锁定，正在同步开局…');
  }
  resetInputs(now) {
    this.inputs=this.ids.map((_,i)=>({seq:0,command:this.world.players[i].command || 0,at:now,value:idle}));
  }
  changed() {
    if(this.closed || !this.room || this.phase==='ended') return;
    if(!this.session.roomConnected || this.session.room!==this.room) return this.error('已离开试炼房间。');
    const props=parse(this.room.customRoomProperties,4095);
    const members=this.members(), ordered=members.slice().sort((a,b)=>a.playerId<b.playerId?-1:Number(a.playerId>b.playerId));
    const ids=ordered.map(p=>p.playerId);
    this.available=new Set(ids);
    if(!this.run && props?.run && Number(this.room.isLock)===1) {
      if(props.game!==game || props.version!==version || typeof props.run!=='string' || props.run.length>64 ||
        (props.fill!==true && ids.length!==MAX_PLAYERS) || ids.length<1 || ids.length>MAX_PLAYERS ||
        ids.length!==props.count || rosterStamp(ids)!==props.roster ||
        !ids.includes(this.self) || !ids.includes(props.owner) || props.owner!==this.room.ownerId ||
        new Set(ids).size!==ids.length) return this.error('开局名单已变化。');
      this.owner=props.owner;
      this.prepare(props.run,ids,ordered.map(playerName));
      if(ids.length===1) this.localSimulation=true;
      else if(this.self===this.owner) {
        try {Promise.resolve(this.room.startFrameSync()).catch(()=>this.error('帧同步启动失败。'));}
        catch {this.error('帧同步启动失败。');}
      }
    }
    if(this.run) {
      if(this.retainedRoomOwner && this.room.ownerId===this.owner) this.retainedRoomOwner=null;
      const ownerChanged=this.room.ownerId!==(this.retainedRoomOwner ?? this.owner) || !this.available.has(this.owner);
      if(ownerChanged && this.phase==='preparing') return this.error('房主在开局确认前离开，请重新进入房间。');
      this.ids.forEach((id,i)=>{if(id!==this.owner && !this.available.has(id)) this.departed.add(i);});
      if(this.phase==='preparing' && this.departed.size) this.error('有选手在开局前离开，请重新进入房间。');
      if(ownerChanged && this.phase==='playing') this.beginMigration(performance.now());
      if(this.phase==='migrating') this.advanceMigration(performance.now());
    } else if(this.phase==='lobby') {
      const ready=members.length>=1 && members.length===this.room.players.length && members.every(p=>p.customPlayerStatus===1);
      const host=this.room.ownerId===this.self;
      this.lobby(ordered.map((member,i)=>({name:playerName(member,i),ready:member.customPlayerStatus===1,
        self:member.playerId===this.self})),host,ready,this.room.roomCode || this.room.id);
      if(host && ready && members.length===MAX_PLAYERS) this.start();
    }
  }
  beginMigration(now) {
    this.phase='migrating';
    this.deadline=now+reconnectMs;
    this.nextRoomRefresh=now+400;
    this.nextFrameStart=now+500;
    this.nextBackupAt=now+600;
    this.notice('正在恢复房间同步…');
  }
  advanceMigration(now) {
    const sdkOwner=this.room.ownerId;
    const eligible=id=>this.ids.includes(id) && this.available.has(id) && !this.departed.has(this.ids.indexOf(id));
    // A live frame channel can relay the last authorized standby while GOBE still reserves the old room owner.
    const standby=this.latest?.standby;
    const canUseStandby=this.syncing && now>=this.nextBackupAt && !this.available.has(this.owner) && eligible(standby);
    const successor=eligible(sdkOwner)?sdkOwner:canUseStandby?standby:null;
    if(!successor) return;
    if(successor!==this.owner) {
      if(!this.retainedRoomOwner || !this.available.has(this.owner)) this.departed.add(this.ids.indexOf(this.owner));
      this.retainedRoomOwner=successor===sdkOwner?null:sdkOwner;
      this.owner=successor;
      this.lastTick=-1;
      this.endParts=null;
      this.awaitingState=true;
      if(this.self===successor) {
        const {state,continuation}=this.latest ?? {};
        if(!state || !restoreRound(this.world,state,continuation,this.arena)) return this.error('未能恢复上一帧对局状态。');
        this.resetInputs(now);
        this.fillBots=createBots(this.world,this.arena);
      }
    }
    if(this.self!==successor) return;
    if(this.syncing) {
      this.phase='playing'; this.deadline=Infinity; this.awaitingState=false;
      this.notice('');
    } else if(this.self===sdkOwner && now>=this.nextFrameStart) {
      this.nextFrameStart=now+1200;
      transmit(()=>this.room.startFrameSync());
    }
  }
  start({fill=false}={}) {
    if(this.phase!=='lobby' || this.room.ownerId!==this.self) return;
    const members=this.members();
    if((!fill && members.length!==MAX_PLAYERS) || members.length<1 || members.length>MAX_PLAYERS ||
      members.length!==this.room.players.length || !members.every(p=>p.customPlayerStatus===1)) return;
    this.phase='locking'; this.deadline=performance.now()+12000;
    this.status('正在锁定试炼房间…');
    try {
      const ids=members.map(p=>p.playerId).sort();
      const props={game,version,run:newRun(),owner:this.self,count:ids.length,roster:rosterStamp(ids),fill};
      Promise.resolve(this.room.updateRoomProperties({isLock:1,customRoomProperties:JSON.stringify(props)}))
        .catch(()=>this.error('房间锁定失败，请重新进入房间。'));
    } catch {this.error('房间锁定失败，请重新进入房间。');}
  }
  send(tag,value,frame=false) {
    const message=[this.run,tag,value];
    if(tag==='input') message.push(this.owner);
    const raw=JSON.stringify(message);
    if(bytes.encode(raw).length>(frame?4095:512)) return;
    transmit(()=>frame?this.room.sendFrame(raw):this.room.sendToClient({type:1,msg:raw}));
  }
  sendFinal(tick,data) {
    const count=Math.ceil(data.length/finalChunk);
    for(let i=0;i<count;i++) this.send('end',[tick,i,count,data.slice(i*finalChunk,(i+1)*finalChunk)]);
  }
  receiveFinal(value) {
    if(!Array.isArray(value) || value.length!==4) return;
    const [tick,i,count,part]=value, now=performance.now();
    if(!Number.isInteger(tick) || tick<=this.lastTick || !Number.isInteger(count) || count<1 || count>finalLimit ||
      !Number.isInteger(i) || i<0 || i>=count || typeof part!=='string' || !part.length || part.length>finalChunk ||
      i<count-1 && part.length!==finalChunk) return;
    if(this.endParts && this.endParts.until>=now && tick<this.endParts.tick) return;
    if(this.endParts?.tick!==tick || this.endParts.until<now)
      this.endParts={tick,until:now+2400,parts:Array(count).fill(null)};
    const {parts}=this.endParts;
    if(parts.length!==count) return;
    parts[i]=part;
    if(parts.includes(null)) return;
    const state=unpackState(parse(parts.join(''),finalChunk*finalLimit),this.world,this.arena);
    if(state?.over && state.tick===tick) this.present(state);
  }
  receive(sender,raw,frame,roomId) {
    if(this.closed || !this.run || sender===this.self || (this.self!==this.owner && sender!==this.owner) || !this.ids.includes(sender) ||
      (roomId && roomId!==(this.room.id || this.room.roomId))) return;
    const packet=parse(raw,frame?4095:512);
    if(!Array.isArray(packet) || packet.length!==(packet[1]==='input'?4:3) || packet[0]!==this.run) return;
    const [,tag,value]=packet;
    if(this.self===this.owner) {
      const i=this.ids.indexOf(sender);
      if(!frame && tag==='ready' && value===1 && this.phase==='preparing') this.confirmed.add(sender);
      if(frame && tag==='input' && packet[3]===this.owner && this.phase==='playing' && !this.departed.has(i))
        this.receiveInput(value,this.inputs[i]);
    } else if(this.phase==='playing' || this.phase==='preparing' || this.phase==='migrating' && this.available.has(sender)) {
      if(!frame && tag==='end') this.receiveFinal(value);
      if(frame && tag==='state' && Array.isArray(value) && value[0]>this.lastTick &&
        value.length===(value[1]===1?6:8)) {
        const state=unpackState(value.slice(0,6),this.world,this.arena);
        const standbySlot=value[7];
        if(state && (state.over || typeof value[6]==='string' && Number.isInteger(standbySlot) &&
          standbySlot>=-1 && standbySlot<this.ids.length && this.ids[standbySlot]!==sender)) {
          this.latest={state,continuation:value[6],standby:this.ids[standbySlot]};
          this.present(state);
        }
      }
    }
  }
  receiveInput(value,input) {
    if(!Array.isArray(value) || value.length<8 || value.length>9) return;
    const [seq,x,z,fire,yaw,pitch,command,actions,target=0]=value;
    if(!Number.isSafeInteger(seq) || seq<=input.seq || !Number.isFinite(x) || Math.abs(x)>1 || !Number.isFinite(z) ||
      Math.abs(z)>1 || (fire!==0 && fire!==1) || !Number.isFinite(yaw) || Math.abs(yaw)>Math.PI ||
      !Number.isFinite(pitch) || Math.abs(pitch)>MAX_PITCH || !Number.isInteger(command) ||
      command<0 || command>this.world.tick+1 || !Number.isInteger(actions) || actions<0 || actions>ACTION_MASK ||
      (actions===0)!==(command===0)) return;
    const pickup=actions&actionBit(PICKUP), drop=actions&actionBit(DROP_ITEM);
    if(!Number.isInteger(target) || pickup && drop ||
      pickup && (target>this.world.loot.length || target< -CRATE_TARGET-MAX_PLAYERS*CRATE_SLOTS) ||
      drop && (target<1 || target>7*256+255) || !pickup && !drop && target!==0) return;
    if(fire) input.tap=true;
    if(actions && command===input.command+1 && !input.pending) input.pending={actions,target};
    Object.assign(input,{seq,at:performance.now(),value:[x,z,fire,yaw,pitch]});
  }
  enqueueActions(value) {
    let actions=0;
    for(let i=FIRST_ACTION;i<=LAST_ACTION;i++) if(value[i]) actions|=actionBit(i);
    if(actions && this.actionQueue.length<8) this.actionQueue.push({actions,target:value[ITEM_TARGET] || 0});
  }
  acknowledge(command) {
    if(this.awaitingState && command<this.ack) {
      const lost=this.recentActions.filter(action=>action.command>command);
      this.actionQueue.unshift(...lost);
      this.recentActions=this.recentActions.filter(action=>action.command<=command);
      this.ack=command;
    }
    while(command>this.ack && this.actionQueue.length) {
      this.rememberAction(this.actionQueue.shift());
    }
    if(this.awaitingState) {
      this.ack=command;
      this.lastInput=null;
      this.lastCommand=0;
      this.awaitingState=false;
    }
  }
  rememberAction(action) {
    this.recentActions.push({...action,command:++this.ack});
    if(this.recentActions.length>recentActionLimit) this.recentActions.shift();
  }
  sendInput(value,now) {
    this.enqueueActions(value);
    const current=this.actionQueue[0], command=current?this.ack+1:0;
    const held=value.slice(0,5);
    if(current && command!==this.lastCommand || !this.lastInput || held.some((v,i)=>v!==this.lastInput[i]) || now>=this.nextInput) {
      this.send('input',[++this.seq,...held,command,current?.actions ?? 0,current?.target ?? 0],true);
      this.lastCommand=command; this.lastInput=held; this.nextInput=now+(current || held[0] || held[1] || held[2]?200:1200);
    }
  }
  heartbeat() {
    if(this.closed || !this.room && !this.localSimulation) return;
    const now=performance.now();
    if(this.phase==='lobby' && !(now<this.nextReady)) {
      if(this.room.players.find(p=>p.playerId===this.self)?.customPlayerStatus!==1)
        transmit(()=>this.room.player.updateCustomStatus(1));
      this.nextReady=now+900;
    }
    if(this.phase==='ended') {
      if(this.self===this.owner && this.final && !this.localSimulation && now<this.repeatUntil &&
        !(now<this.nextFinal)) {
        this.sendFinal(this.lastTick,this.final);
        this.nextFinal=now+500;
      } else if(this.final && now>=this.repeatUntil) this.close();
      return;
    }
    if(this.phase==='playing' && this.self!==this.owner && now>this.deadline) this.beginMigration(now);
    if(this.phase==='migrating') {
      if(now>this.deadline) return this.error('房主交接超时，请重新进入房间。');
      if(now>=this.nextRoomRefresh && !this.refreshingRoom && typeof this.room.update==='function') {
        this.nextRoomRefresh=now+1200;
        this.refreshingRoom=true;
        transmit(async()=>{
          try {
            await this.room.update();
            if(this.closed || this.phase!=='migrating') return;
            if(typeof this.room.isSyncing==='boolean') this.syncing=this.room.isSyncing;
            this.changed();
          } finally {this.refreshingRoom=false;}
        });
      }
      this.advanceMigration(now);
    }
    const host=this.self===this.owner;
    if(now>this.deadline) return this.error('同步超时，请重新进入房间。');
    if(this.phase==='preparing' && (this.syncing || this.localSimulation)) {
      if(!host) {
        if(!(now<this.nextReady)) {this.send('ready',1); this.nextReady=now+500;}
      } else if(this.confirmed.size===this.ids.length-1) {
        this.phase='playing'; this.deadline=Infinity;
        this.inputs.forEach(input=>{input.at=now;});
      }
    }
    if(this.phase!=='playing' || !(this.syncing || this.localSimulation)) return;
    let value=this.input();
    if(!host) {this.sendInput(value,now); return;}
    this.enqueueActions(value);
    if(this.actionQueue.length) {
      const action=this.actionQueue.shift();
      this.rememberAction(action);
      value=applyAction(value,action);
      this.world.players[this.mine].command=this.ack;
    }
    const inputs=this.inputs.map((input,i)=>{
      if(i===this.mine) return value;
      if(now-input.at>10000) this.departed.add(i);
      let remote=now-input.at<550?input.value.slice():idle.slice();
      if(input.tap && remote.length===5) remote[2]=1;
      input.tap=false;
      if(input.pending && remote.length===5) {
        remote=applyAction(remote,input.pending);
        input.pending=0;
        this.world.players[i].command=++input.command;
      }
      return remote;
    });
    this.fillBots(inputs);
    stepRound(this.world,this.arena,inputs,this.departed);
    const state=snapshot(this.world);
    if(!this.localSimulation) {
      const packet=packState(state);
      if(!state.over) {
        let slot=this.ids.indexOf(this.standby);
        if(!this.available.has(this.standby) || this.standby===this.owner || this.departed.has(slot)) {
          slot=this.ids.findIndex((id,i)=>id!==this.owner && this.available.has(id) && !this.departed.has(i));
          this.standby=this.ids[slot];
        }
        packet.push(packContinuation(this.world),slot);
      }
      this.send('state',packet,true);
    }
    this.present(state);
  }
  present(state) {
    this.lastTick=state.tick;
    this.hasPlayed=true;
    if(this.self!==this.owner) {
      const recovered=this.phase==='migrating';
      this.acknowledge(state.players[this.mine].command);
      this.phase='playing'; this.deadline=performance.now()+reconnectMs;
      if(recovered) this.notice('');
    }
    this.update(state,this);
    if(!state.over) return;
    this.phase='ended';
    this.final=JSON.stringify(packState(state));
    const relay=this.self===this.owner && !this.localSimulation;
    this.repeatUntil=performance.now()+(relay?2300:0);
    if(relay) this.sendFinal(state.tick,this.final);
    this.end(state,this);
  }
  error(reason) {
    if(this.closed || this.phase==='ended') return;
    this.phase='ended';
    this.fail(reason);
  }
  close() {
    if(this.closed) return this.closing;
    this.closed=true; clearInterval(this.timer);
    const session=this.session;
    this.closing=(async()=>{
      if(!session) return;
      try {
        const room=session.room;
        if(room && session.roomConnected) {
          const successor=this.hasPlayed && !this.final && this.members().find(({playerId})=>playerId!==this.self &&
            this.ids.includes(playerId) && !this.departed.has(this.ids.indexOf(playerId)));
          if(successor) {
            if(this.self===room.ownerId) await transferRoom(room,successor.playerId);
            await session.leaveRoom();
            return;
          }
          if(this.syncing && this.self===room.ownerId) {
            await new Promise(resolve=>{
              const stopped=()=>{clearTimeout(timer); room.onStopFrameSync.off(stopped); resolve();};
              const timer=setTimeout(stopped,1500);
              room.onStopFrameSync(stopped);
              try {Promise.resolve(room.stopFrameSync()).catch(stopped);} catch {stopped();}
            });
          }
          if(this.self===room.ownerId && this.run) await session.client.dismissRoom();
          else await session.leaveRoom();
        }
      } finally {await session.disconnect();}
    })().catch(()=>{});
    return this.closing;
  }
}
