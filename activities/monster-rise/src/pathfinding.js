// Prefer progress toward the goal when total costs tie, then insertion order.
export class PathQueue {
  constructor(){this.items=[];this.sequence=0;}
  get length(){return this.items.length;}
  before(a,b){return a.f<b.f||a.f===b.f&&(a.g>b.g||a.g===b.g&&a.order<b.order);}
  push(item){
    item.order=this.sequence++;const items=this.items;let i=items.length;items.push(item);
    while(i){const p=(i-1)>>1;if(!this.before(item,items[p]))break;items[i]=items[p];i=p;}items[i]=item;
  }
  shift(){
    const items=this.items,first=items[0],last=items.pop();if(!items.length)return first;
    let i=0;while(i*2+1<items.length){let c=i*2+1;if(c+1<items.length&&this.before(items[c+1],items[c]))c++;if(!this.before(items[c],last))break;items[i]=items[c];i=c;}items[i]=last;return first;
  }
}

const directions=[[1,0],[-1,0],[0,1],[0,-1]],key=(x,z)=>x+','+z;
export class PathSearch {
  constructor(sx,sz,tx,tz,step,blocked,limit){
    Object.assign(this,{sx,sz,tx,tz,step,blocked,limit,expanded:0,done:false,result:[]});
    this.open=new PathQueue();this.open.push({x:sx,z:sz,g:0,f:0});
    this.seen=new Map([[key(sx,sz),0]]);this.parents=new Map();
    // The search accepts the goal or one of its four neighbours. An enclosed
    // building goal cannot succeed, so do not flood the entire island for it.
    if(blocked(tx,tz)&&directions.every(([dx,dz])=>blocked(tx+dx,tz+dz)))this.finish(null);
  }
  finish(end){
    const result=[];while(end&&(end.x!==this.sx||end.z!==this.sz)){result.push({x:end.x*this.step,z:end.z*this.step});end=this.parents.get(key(end.x,end.z));}
    this.result=result.reverse();this.done=true;this.open.items=[];this.seen.clear();this.parents.clear();
  }
  advance(budget){
    let used=0;
    while(!this.done&&used<budget){
      if(!this.open.length||this.expanded>=this.limit){this.finish(null);break;}
      const cur=this.open.shift();used++;this.expanded++;
      if(cur.g!==this.seen.get(key(cur.x,cur.z)))continue;
      if(Math.abs(cur.x-this.tx)+Math.abs(cur.z-this.tz)<=1){this.finish(cur);break;}
      for(const [dx,dz] of directions){
        const x=cur.x+dx,z=cur.z+dz,k=key(x,z),g=cur.g+1;
        if((this.seen.get(k)??Infinity)<=g||this.blocked(x,z))continue;
        this.seen.set(k,g);this.parents.set(k,cur);this.open.push({x,z,g,f:g+Math.abs(x-this.tx)+Math.abs(z-this.tz)});
      }
    }
    return used;
  }
}
