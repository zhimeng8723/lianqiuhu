import {OBJECTS,clamp,random} from './config.js';

export const collapseDuration=height=>clamp(.65+height*.019,.72,1.6);
export const landingDelay=height=>collapseDuration(height)*.62;

// Hit the facade closest to the monster, even on long or concave campus lots.
export function facadeContact(building,player) {
  const {x,z,footprint}=building;
  if(!footprint){
    const length=Math.hypot(player.x-x,player.z-z)||1;
    const scale=Math.min(1,building.radius*.78/length);
    return {x:x+(player.x-x)*scale,z:z+(player.z-z)*scale};
  }
  let best=Infinity,hit;
  for(let i=0;i<footprint.length;i++){
    const [ax,az]=footprint[i],[bx,bz]=footprint[(i+1)%footprint.length];
    const dx=bx-ax,dz=bz-az;
    const t=clamp(((player.x-ax)*dx+(player.z-az)*dz)/(dx*dx+dz*dz||1),0,1);
    const px=ax+t*dx,pz=az+t*dz,d=(px-player.x)**2+(pz-player.z)**2;
    if(d<best){hit={x:px,z:pz};best=d;}
  }
  return hit;
}

export function buildingImpact(building,player){
  const hit=facadeContact(building,player);
  hit.y=building.y+Math.min(building.height*.45,player.stage===3?6:2);
  hit.distance=Math.hypot(player.x-hit.x,player.z-hit.z);
  hit.yaw=hit.distance>.01?Math.atan2(player.x-hit.x,player.z-hit.z):Math.atan2(player.x-building.x,player.z-building.z);
  return hit;
}

const masonry=[0xd6c6b0,0x918d86,0x57545a,0x424852,0xebe1ca,0x9d826c];
const glazing=[0xd1f6ff,0x46809a,0x82bed1,0x264d68];
const timber=[0xe4b676,0x71472a,0x9b653e,0xc29054];
const metal=[0x434c58,0xa9bcc2,0x696d71,0x314559];
// A stomp can bring down an entire block. Spend most slots within melee reach.
const shardDensity=(pool,distance=0)=>(pool.density??1)*clamp((38-distance)/22,.14,1);

// Debris has a fixed layout. Refill expired slots first, then cycle through
// live ones so a chain of collapses can never silence the next contact.
export class ShardPool {
  constructor(capacity,density=1){
    this.capacity=capacity;this.density=density;
    this.items=Array.from({length:capacity},()=>({}));
    this.free=[];
    this.clear();
  }
  clear(){
    this.free.length=0;this.cursor=0;
    for(let i=this.capacity-1;i>=0;i--)this.release(this.items[i]);
  }
  acquire(){
    const item=this.free.pop()??this.items[this.cursor++%this.capacity];
    item.active=true;
    return item;
  }
  release(item){item.active=false;this.free.push(item);}
  get active(){return this.items.filter(p=>p.active);}
}

function launch(pool,rng,x,y,z,yaw,speed,lift,width,palette,delay,life){
  const p=pool.acquire();
  if(!p)return false;
  const glass=palette===glazing,wood=palette===timber;
  p.x=x;p.y=y;p.z=z;
  p.vx=Math.sin(yaw)*speed;p.vz=Math.cos(yaw)*speed;p.vy=lift;
  p.rx=rng()*3;p.ry=yaw;p.rz=rng()*3;
  p.spin=(rng()<.5?-1:1)*(4+rng()*10)/Math.sqrt(.4+width);
  p.width=width;p.height=width*(wood?.12+rng()*.21:.32+rng()*.64);
  p.depth=width*(glass?.055:wood?.13:.25+rng()*.54);
  p.glass=glass;
  p.color=palette[Math.floor(rng()*palette.length)];
  p.drag=glass?1.85:width<.55?1.32:.6;
  p.age=-delay;p.life=life;p.bounces=0;p.resting=false;
  return true;
}

export function splinterProp(pool,event,player){
  const {kind,id,x,y,z,height,fallYaw}=event;
  const wood=kind==='crate'||kind==='tree'||kind==='fence'||kind==='stall';
  const {vehicle,explosive}=OBJECTS[kind];
  if(!(wood||vehicle||explosive)||Math.hypot(player.x-x,player.z-z)>18)return;
  const rng=random(id*1103),scale=clamp(Math.sqrt(height),.8,1.8);
  const count=Math.round((wood?14:22)*pool.density);
  for(let i=0;i<count;i++){
    const yaw=fallYaw+(i+rng())*Math.PI*2/count;
    const palette=wood?timber:vehicle&&i%3===0?glazing:metal;
    launch(pool,rng,x,y+Math.min(1.8,height*.55),z,yaw,(5+rng()*9)*scale,
      (3+rng()*7)*scale,(.12+rng()*.33)*scale,palette,rng()*.035,1.2+rng()*.9);
  }
}

// Presentation uses a private seed so quality and culling never affect drops.
// Narrow groups of splinters leave the contact together, then separate by
// mass. Spread along the wall as well as outwards to clear the player's back.
export function fractureBuilding(pool,building,hit,event) {
  const {x,y,z,height,footprint,radius}=building;
  const rng=random(building.id*7919+building.version);
  const broken=event.type!=='hit',density=shardDensity(pool,hit.distance);
  const scale=clamp(Math.sqrt(height/20),.58,1.2);
  const outward=hit.yaw??Math.atan2(-event.dx,-event.dz);
  const impactY=hit.y??y+Math.min(height*.45,6);
  const power=(broken?1.22:event.source==='skill'?1.12:1)*scale;
  const indirect=event.source==='treeFall'||event.source==='fuel';
  const groups=Math.round((broken?24:indirect?5:14)*density);
  for(let i=0;i<groups;i++){
    const side=i%2?1:-1;
    const yaw=outward+side*(.28+rng()*1.12);
    const pitch=-.38+(i+rng())/groups*1.75;
    const speed=power*(30+rng()*16);
    const offset=side*rng()*scale*1.6;
    const px=hit.x+Math.cos(outward)*offset,pz=hit.z-Math.sin(outward)*offset;
    const py=impactY+(rng()-.5)*scale*2;
    for(let j=0;j<(broken?5:4);j++){
      const glass=j===1||j===3;
      const velocity=speed*(j===0?.48:.62+rng()*.55);
      const width=scale*(j===0?.52+rng()*.72:glass?.32+rng()*.63:.14+rng()*.35);
      if(!launch(pool,rng,px,py,pz,yaw+(rng()-.5)*.26,Math.cos(pitch)*velocity,
        Math.sin(pitch)*velocity*.66+2,width,glass?glazing:masonry,j===0?0:rng()*.065,
        (broken?2.5:1.5)+rng()*1.1))return;
    }
  }
  if(!broken)return;

  // Failure travels up the facade. Keep some large pieces on the struck
  // side even when the building has a wide footprint or a very tall roof.
  const count=Math.round((52+Math.min(102,height*2.6))*density);
  for(let i=0;i<count;i++){
    let px,pz,yaw;
    if(i%3===0){
      const offset=(rng()-.5)*Math.min(12,radius*1.2);
      px=hit.x+Math.cos(outward)*offset;pz=hit.z-Math.sin(outward)*offset;
      yaw=outward+(rng()-.5)*2.95;
    }else if(footprint){
      const k=Math.floor(rng()*footprint.length),a=footprint[k],b=footprint[(k+1)%footprint.length],t=rng();
      px=a[0]+(b[0]-a[0])*t;pz=a[1]+(b[1]-a[1])*t;
      yaw=Math.atan2(px-x,pz-z)+(rng()-.5)*1.7;
    }else{
      yaw=rng()*Math.PI*2;
      px=x+Math.sin(yaw)*radius*.72;pz=z+Math.cos(yaw)*radius*.72;
    }
    const rise=(i%3===0?Math.min(16,height):height)*(.08+rng()*.9);
    const glass=i%3===1,speed=(glass?22:8)+rng()*15;
    const width=scale*(glass?.42+rng()*1.15:.48+rng()**2*2.05);
    if(!launch(pool,rng,px,y+rise,pz,yaw,speed*scale,2+rng()*13,width,glass?glazing:masonry,
      .05+rise/height*.32+rng()*.16,3.6+rng()*1.35))return;
  }
}

// The landing kicks loose rubble back up and sends a low skirt of new chips
// across the ground, in sync with the existing thud and camera impulse.
export function scatterLanding(pool,landing){
  const {hit,x,y,z,size,radius}=landing,rng=random(landing.seed);
  const reach=clamp(radius+size,5,24);
  for(const p of pool.items){
    if(!p.active||!p.bounces||p.life-p.age<.5)continue;
    const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);
    if(d>=reach||d<.01)continue;
    const kick=(1-d/reach)*12;
    p.vx+=dx/d*kick;p.vz+=dz/d*kick;p.vy=kick*.65+2;
    p.resting=false;p.bounces=0;p.spin=5+rng()*8;
  }
  const count=Math.round((26+size*8)*shardDensity(pool,hit.distance));
  for(let i=0;i<count;i++){
    const yaw=(i+rng())*Math.PI*2/count;
    const edge=i%2===0;
    const px=edge?hit.x:x+Math.sin(yaw)*radius*.55;
    const pz=edge?hit.z:z+Math.cos(yaw)*radius*.55;
    launch(pool,rng,px,y+.65,pz,yaw,12+rng()*22,3+rng()*8,.2+rng()*.68,masonry,rng()*.09,1.8+rng()*1.5);
  }
}

export function stepShard(shard,dt,heightAt) {
  if(dt<=0)return;
  shard.age+=dt;
  if(shard.age<=0||shard.resting)return;
  dt=Math.min(dt,shard.age);
  const damping=Math.exp(-shard.drag*dt),travel=(1-damping)/shard.drag;
  shard.x+=shard.vx*travel;shard.z+=shard.vz*travel;
  shard.vx*=damping;shard.vz*=damping;
  shard.y+=(shard.vy-16*dt)*dt;shard.vy-=32*dt;
  shard.rx+=shard.spin*dt;shard.ry+=shard.spin*.61*dt;shard.rz+=shard.spin*.33*dt;
  const floor=heightAt(shard.x,shard.z)+shard.depth*.5;
  if(shard.y>floor)return;
  shard.y=floor;
  shard.vy=Math.abs(shard.vy)*.29;shard.vx*=.54;shard.vz*=.54;shard.spin*=.48;
  if(++shard.bounces>=3||shard.vy<1){
    shard.resting=true;shard.rx=Math.PI*.5;shard.ry=0;
  }
}
