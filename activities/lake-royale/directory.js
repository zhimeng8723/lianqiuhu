import {GobeSession} from '../../multiplayer/gobe-client.js';
import {openService} from '../../multiplayer/service.js';
import {MAX_PLAYERS} from './rules.js';

export const game='lake-royale', version=11, roomType=`lianqiu-lake-royale-v${version}`;

export class RoomDirectory {
  constructor(name,service=openService) {this.name=name; this.service=service;}
  async connect() {
    if(!this.connecting) this.connecting=(async()=>{
      const {sdk,config}=await this.service();
      if(this.closed) return;
      const session=this.session=new GobeSession(sdk);
      await session.connect({...config,playerName:this.name});
    })().catch(async error=>{
      await this.session?.disconnect().catch(()=>{});
      this.session=null;
      this.connecting=null;
      throw error;
    });
    await this.connecting;
    if(this.closed) throw Error('房间列表已关闭。');
  }
  async list() {
    await this.connect();
    const rooms=new Map(), cursors=new Set();
    let offset=0;
    while(!this.closed && cursors.size<100 && !cursors.has(String(offset))) {
      cursors.add(String(offset));
      const page=await this.session.client.getAvailableRooms({roomType,offset,limit:20,sync:true});
      if(this.closed) throw Error('房间列表已关闭。');
      if(!Array.isArray(page?.rooms)) throw Error('房间列表暂时不可用。');
      for(const room of page.rooms) {
        let properties;
        try {properties=JSON.parse(room.customRoomProperties);} catch {continue;}
        const code=room.roomCode || room.roomId;
        if(room.roomType!==roomType || room.isPrivate || room.isLock || properties?.game!==game ||
          properties.version!==version || !Array.isArray(room.players) || room.players.length>=MAX_PLAYERS ||
          typeof code!=='string' || !code || code.length>64) continue;
        rooms.set(code,{code,count:room.players.length});
      }
      if(!page.hasNext) return [...rooms.values()];
      offset=page.offset;
    }
    throw Error('房间列表暂时不可用，请刷新重试。');
  }
  close() {
    if(this.closing) return this.closing;
    this.closed=true;
    this.closing=(async()=>{
      if(this.session) await this.session.disconnect().catch(()=>{});
    })();
    return this.closing;
  }
}
