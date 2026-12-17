const test=require('node:test');
const assert=require('node:assert/strict');
const directory=import('./directory.js');

function event() {
  const listeners=new Set();
  const signal=fn=>listeners.add(fn);
  signal.off=fn=>listeners.delete(fn);
  signal.emit=value=>listeners.forEach(fn=>fn(value));
  return signal;
}
function serviceFor(pages) {
  const calls=[], clients=[];
  class Client {
    constructor() {this.onInitResult=event(); this.onKickOff=event(); clients.push(this);}
    init() {this.onInitResult.emit(0);}
    getAvailableRooms(query) {calls.push(query); return pages(query);}
    destroy() {this.destroyed=true;}
  }
  return {service:async()=>({sdk:{Client},config:{}}),calls,clients};
}
const properties=JSON.stringify({game:'lake-royale',version:11});
const room=(code,extra={})=>({roomType:'lianqiu-lake-royale-v11',roomCode:code,customRoomProperties:properties,players:[{}],...extra});

test('directory paginates, deduplicates and filters rooms that cannot be joined',async()=>{
  const {RoomDirectory}=await directory;
  const mock=serviceFor(({offset})=>offset===0?{rooms:[room('a'),room('locked',{isLock:1}),room('full',{players:Array(40).fill({})})],hasNext:1,offset:20}:
    {rooms:[room('a',{players:[{},{}]}),room('b'),room('old',{roomType:'lianqiu-lake-royale-v9',customRoomProperties:'{"game":"lake-royale","version":9}'}),room('private',{isPrivate:1}),room('broken',{customRoomProperties:'{'})],hasNext:0});
  const list=new RoomDirectory('游客',mock.service);
  assert.deepEqual(await list.list(),[{code:'a',count:2},{code:'b',count:1}]);
  assert.deepEqual(mock.calls.map(call=>call.offset),[0,20]);
  await list.close();
  assert.equal(mock.clients[0].destroyed,true);
});

test('closing during credential lookup prevents a later SDK connection',async()=>{
  const {RoomDirectory}=await directory;
  let resolve; const pending=new Promise(done=>{resolve=done;});
  const mock=serviceFor(()=>({rooms:[],hasNext:0}));
  const list=new RoomDirectory('游客',()=>pending);
  const request=list.list();
  await list.close();
  resolve(await mock.service());
  await assert.rejects(request,/关闭/);
  assert.equal(mock.clients.length,0);
});

test('failed connection can be retried and repeated pagination cursors fail safely',async()=>{
  const {RoomDirectory}=await directory;
  let attempt=0;
  const mock=serviceFor(()=>({rooms:[],hasNext:1,offset:0}));
  const list=new RoomDirectory('游客',()=>++attempt===1?Promise.reject(Error('offline')):mock.service());
  await assert.rejects(list.list(),/offline/);
  await assert.rejects(list.list(),/刷新重试/);
  assert.equal(mock.calls.length,1);
  await list.close();
});
