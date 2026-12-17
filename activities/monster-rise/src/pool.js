/** Bounded reusable slots. Caller decides how to preserve gameplay values on exhaustion. */
export class Pool {
  constructor(capacity) { this.capacity=capacity; this.items=[]; this.nextId=1; }
  acquire(data) { let item=this.items.find(i=>!i.active); if(!item && this.items.length<this.capacity) { item={}; this.items.push(item); } if(!item) return null; for(const key of Object.keys(item)) delete item[key]; Object.assign(item,data,{active:true,id:this.nextId++}); return item; }
  release(item) { item.active=false; }
  clear() { for(const item of this.items) item.active=false; }
  get active() { return this.items.filter(i=>i.active); }
}
