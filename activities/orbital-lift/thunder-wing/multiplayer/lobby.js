import {normalizeLoadout} from '../hangar-loadout.js';

const PLANES = new Set(['bullet', 'missile', 'laser']);
const FATAL_SEND_CODES = new Set([90002,100105,101101,101103,101105,101117,102005,102008,103009]);
const sameIds = (players, ids) => players.length === ids.length && players.every(player => ids.includes(player.id));

/** Room lifecycle is independent of the renderer and uses SDK-authenticated sender IDs. */
export function createCoopLobby({sessionFactory, combat, getLoadout, onChange = () => {}, onError = () => {}, now = Date.now, makeId = () => crypto.randomUUID()}) {
  let state = {connected:false, roomReady:false, players:[]}, rooms = [], phase = 'lobby', busy = false;
  let run = null, pending = null, resetTask = null, disposed = false, tickAt = 0, message = '连接后可查看其他飞行员创建的房间。';
  let networkWarning = '', warningUntil = 0;
  const pilots = new Map();
  const session = sessionFactory({onState:stateChanged, onMessage:receive, onError:report});
  function view() {
    return {...state, rooms, phase, busy, message, networkWarning,
      players:state.players.map(player => ({...player, plane:pilots.get(player.id)?.plane, ready:pilots.has(player.id)})),
      canStart:!busy && phase === 'lobby' && state.isHost && state.roomReady && state.players.length === 2 && state.players.every(player => player.connected !== false && pilots.has(player.id) && now() - pilots.get(player.id).seen <= 10000)};
  }
  function notify() { if (!disposed) onChange(view()); }
  function report(error) {
    const detail = error?.message || '联机操作失败，请重试。', code = error?.code ?? error?.errorCode;
    message = `${detail}${code == null ? '' : `（错误码 ${code}）`}`; onError(error);
    if (run && error?.recoverable === true && !FATAL_SEND_CODES.has(Number(code))) {
      networkWarning = `同步暂时受阻，正在恢复 · ${message}`; warningUntil = now() + 5000;notify();return;
    }
    if (run) returnToRoom(message,true);
    notify();
  }
  function send(data) {
    if (!state.roomReady) return false;
    try {return session.send({protocol:'thunder-wing-lobby-v1', ...data});}
    catch (error) {
      const failure = new Error(error?.message || '联机消息发送失败。');
      Object.assign(failure,{code:error?.code ?? error?.errorCode,operation:'send',recoverable:error?.recoverable !== false && !FATAL_SEND_CODES.has(Number(error?.code ?? error?.errorCode))});
      report(failure);return false;
    }
  }
  function localPilot() {
    const choice = getLoadout();
    const plane = PLANES.has(choice.plane) ? choice.plane : 'bullet';
    return {plane, loadout:normalizeLoadout(plane, choice.loadout)};
  }
  function announce(request = false) {
    if (!state.roomReady) return;
    const pilot = localPilot();
    pilots.set(state.playerId, {...pilot, seen:now()});
    send({type:'pilot', ...pilot, request});
  }
  function stateChanged(next) {
    const previous = state;
    state = {...next, players:next.players || []};
    const ids = state.players.map(player => player.id);
    for (const id of pilots.keys()) if (!ids.includes(id)) pilots.delete(id);
    if (run && (!state.roomReady || state.players.some(player => player.connected === false) || state.ownerId !== run.hostId || !sameIds(state.players, run.players.map(player => player.id)))) {
      returnToRoom('有玩家离开或连接中断，本次协作已结束。', true);
    }
    if (run && previous.frameSyncing === true && state.frameSyncing === false) returnToRoom('战斗帧同步已停止，请重新开始。',true);
    if (pending && (!state.roomReady || state.players.some(player => player.connected === false) || state.ownerId !== pending.hostId || !sameIds(state.players, pending.players.map(player => player.id)))) cancelStart('房间成员已变化，请等待队友重新就绪。');
    if (state.roomReady && (!previous.roomReady || previous.roomCode !== state.roomCode || ids.length !== previous.players.length)) announce(true);
    if (!state.roomReady) pilots.clear();
    notify();
  }
  function validLaunch(data) {
    return typeof data.runId === 'string' && data.runId.length <= 80 && data.hostId === state.ownerId && Array.isArray(data.players) && data.players.length === 2
      && sameIds(state.players, data.players.map(player => player.id)) && new Set(data.players.map(player => player.id)).size === 2
      && data.players.every(player => PLANES.has(player.plane) && typeof player.name === 'string' && player.name.length <= 64);
  }
  function launch(data) {
    if (run) return;
    pending = null; run = {...data, confirmed:!state.isHost, startedAt:now(),lastDataAt:now()}; phase = 'playing'; tickAt = now();networkWarning = '';
    for (const player of data.players) pilots.set(player.id, {...player, seen:now()});
    try {
      combat.startCoop({role:state.isHost ? 'host' : 'guest', runId:data.runId, localId:state.playerId, hostId:data.hostId, players:data.players,
        send:payload => { if (run?.runId === data.runId) send({type:'game', runId:data.runId, payload}); }});
    } catch (error) {report(error);return;}
    if (run?.runId !== data.runId) return;
    if (!state.isHost) send({type:'started', runId:data.runId});
    message = '双人协作进行中'; notify();
  }
  function receive({senderId, data}) {
    if (disposed || !state.roomReady || !state.players.some(player => player.id === senderId) || senderId === state.playerId || data?.protocol !== 'thunder-wing-lobby-v1') return;
    if (data.type === 'pilot' && PLANES.has(data.plane)) {
      pilots.set(senderId, {plane:data.plane, loadout:normalizeLoadout(data.plane,data.loadout), seen:now()});
      if (data.request) announce();
      notify(); return;
    }
    const known = pilots.get(senderId);
    if (known) known.seen = now();
    if (data.type === 'prepare' && senderId === state.ownerId && !run && validLaunch(data)) {
      pending = {...data, at:now()}; phase = 'starting'; send({type:'ack', runId:data.runId}); notify();
    } else if (data.type === 'ack' && state.isHost && pending?.runId === data.runId) {
      const launchData = pending;
      if (send({type:'go', ...launchData}) !== false) launch(launchData);
    } else if (data.type === 'go' && senderId === state.ownerId && pending?.runId === data.runId && validLaunch(data)) {
      launch(data);
    } else if (data.type === 'started' && state.isHost && run?.runId === data.runId) {
      run.confirmed = true;
    } else if (data.type === 'cancel-start' && state.isHost) {
      if (run?.runId === data.runId) returnToRoom('队友未能完成出击，请重新开始。',true);
      else if (pending?.runId === data.runId) cancelStart('队友未能完成出击，请重新开始。');
    } else if (data.type === 'cancel' && senderId === state.ownerId && pending?.runId === data.runId) {
      pending = null; phase = 'lobby'; message = '房主取消了开始，请重新出击。'; notify();
    } else if (data.type === 'game' && run?.runId === data.runId) {
      const expected = state.isHost ? 'input' : 'world';
      if (data.payload?.kind === expected) run.lastDataAt = now();
      combat.receiveCoop(senderId, data.payload);
    } else if (data.type === 'exit' && run?.runId === data.runId) {
      const detail = typeof data.reason === 'string' ? data.reason.slice(0,160) : '';
      returnToRoom(detail ? `队友已返回房间：${detail}` : '队友已返回房间，可以再次出击。', true);
    }
  }
  async function operation(action) {
    if (busy || disposed) return;
    busy = true; notify();
    try { return await action(); } catch (error) { report(error); } finally { busy = false; notify(); }
  }
  async function refresh() {
    if (!state.connected || state.roomReady || busy) return;
    return operation(async () => { rooms = await session.listRooms(); message = rooms.length ? '选择一个房间加入，或创建自己的房间。' : '还没有可加入的房间，创建一个邀请队友吧。'; });
  }
  async function connect(config) {
    await operation(async () => { await session.connect(config); message = '已连接联机服务'; });
    await refresh();
  }
  function unlockRoom() {
    if (resetTask) return resetTask;
    if (!state.isHost || !state.roomReady) return Promise.resolve();
    phase = 'resetting';
    const task = Promise.resolve().then(() => session.setPlaying(false)).catch(report).finally(() => {
      if (resetTask === task) {resetTask = null;if (!run && !pending) phase = 'lobby';notify();}
    });
    resetTask = task;notify();return task;
  }
  function cancelStart(reason, unlock = true) {
    if (pending && state.isHost) send({type:'cancel', runId:pending.runId});
    else if (pending) send({type:'cancel-start', runId:pending.runId});
    pending = null; phase = 'lobby'; message = reason;
    if (unlock) unlockRoom();
    notify();
  }
  function start() {
    if (!view().canStart) return;
    return operation(async () => {
      const hostId = state.ownerId, players = state.players.map(player => ({id:player.id, name:player.name.slice(0,64), ...pilots.get(player.id)}));
      try {
        await session.setPlaying(true);
        if (!state.roomReady || !state.isHost || !sameIds(state.players, players.map(player => player.id))) throw new Error('成员已变化，请重新开始。');
        pending = {runId:makeId(), hostId, players, at:now()}; phase = 'starting';
        send({type:'prepare', ...pending}); message = '正在等待队友确认出击…';
      } catch (error) {cancelStart('开始失败，请重试。');throw error;}
    });
  }
  function returnToRoom(reason = '已返回房间，等待房主再次开始。', remote = false, unlock = true) {
    const old = run;
    if (!old) return;
    run = null; pending = null; phase = 'lobby'; message = reason;networkWarning = '';
    if (!remote) send({type:'exit', runId:old.runId,reason:reason.slice(0,160)});
    combat.stopCoop(reason);
    if (unlock) unlockRoom();
    announce(true); notify();
  }
  function tick() {
    if (disposed) return;
    const time = now();
    if (networkWarning && time >= warningUntil) {networkWarning = '';notify();}
    if (pending && time - pending.at > 10000) cancelStart('等待队友出击确认超时，请重新开始。');
    if (run && state.isHost && !run.confirmed && time - run.startedAt > 10000) returnToRoom('队友未能确认进入战场，请重新开始。');
    if (run && phase === 'playing' && time - run.lastDataAt > 15000) returnToRoom('战斗同步长时间未恢复，请检查网络后重新出击。');
    if (state.roomReady && time - tickAt >= 2000) {
      tickAt = time; announce();notify();
      if (run && state.players.some(player => player.id !== state.playerId && time - (pilots.get(player.id)?.seen || 0) > 15000)) returnToRoom('队友长时间未响应，请检查网络后重新出击。', true);
    }
  }
  return {view, connect, refresh, tick, start, loadoutChanged:() => {announce(true);notify();},
    create:name => operation(async () => {await session.createRoom(name.trim().slice(0,32) || '星渊协作小队');message = '房间已公开，等待另一位飞行员加入。';announce(true);}),
    join:code => operation(async () => {await session.joinRoom(code);message = '已加入房间，等待房主开始。';announce(true);}),
    leave:() => operation(async () => {returnToRoom('已离开房间。',false,false);cancelStart('已离开房间。',false);await session.leaveRoom();pilots.clear();rooms=[];}),
    disconnect:() => operation(async () => {returnToRoom('已断开联机服务。',false,false);pending=null;phase='lobby';await session.disconnect();rooms=[];}),
    ended:() => {if(run){phase='result';notify();}}, returnToRoom,
    dispose:async () => {disposed=true;run=null;pending=null;await session.disconnect();}};
}
