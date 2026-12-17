import {levels,halfH as H,departureStopM} from './spine-plan.js';
import {hangarLift} from './hangar-port.js';

const sides=[-1,1],ink=0x0c1724,alloy=0x718190,white=0xd3d8d4,slate=0x314156,
  bronze=0xb66c37,amber=0xff9f3a,blue=0x5ad8ff,ice=0xe8f8ff,mint=0x60ffc0;

// The two large illuminated panels use the spine's shared atlas and draw call.
export function paintBoards(ctx){
  const paper='#edf8fe',orange='#ffb34c',cyan='#76dbff',dark='#071524';
  function text(value,x,y,size,color=paper,width=445){
    ctx.fillStyle=color;
    ctx.font='bold '+size+'px sans-serif';
    ctx.fillText(value,x,y,width);
  }
  for(const x of [0,512,1024]){
    ctx.fillStyle=dark;ctx.fillRect(x,0,512,512);
    ctx.fillStyle=x?cyan:orange;ctx.fillRect(x+30,28,452,9);
  }
  text('星槎空间站',30,119,72);
  text('X I N G C H A    /    A R R I V A L S',34,170,25,orange);
  text('S1',23,368,205,orange);
  text('+ '+hangarLift.y+' m',300,280,43);
  text('已锁紧',304,347,47,'#69f7cc');
  text('太空电梯到达厅',31,459,58);
  const routes=[['01 出发厅','战机库'],...levels.slice(1).map(l=>[l.name,l.y+' m'])];
  for(const x of [512,1024]){
    text('换乘指引',x+31,103,54);
    text('TRANSFER',x+330,99,27,cyan);
    for(const [i,[name,value]] of routes.entries()){
      const y=202+i*84,color=i?cyan:orange;
      ctx.fillStyle='#294056';ctx.fillRect(x+30,y-58,451,3);
      text((i===0)===(x===512)?'↑':'↓',x+30,y,53,color);
      text(name,x+98,y,43,paper,240);
      text(value,x+348,y,35,color,126);
    }
  }
}

// The floor hatch shares the car roof's axis. Each end wall has an open
// pressure frame with a clear path matching the two collision volumes.
export function buildArrivals(c,{put,tube,labels,batch}){
  const y=c.level.y;
  const part=(x,h,z,w,b,d,color,lit=false,roll=0)=>put(x,y+h,z,w,b,d,0,color,lit,undefined,roll);
  for(const s of sides){
    const z=s*c.hi,guide=s<0?amber:blue,a=s<0?0:Math.PI;
    const title=s<0?'↑  01 出发厅  ·  战机库':'↑  中央竖井  ·  货运中枢';
    part(0,1.96,z,2*c.half,.8,.38,ink);
    labels.sign(batch,title,guide,[0,y+1.96,z-s*.21],a,3.86);
    labels.sign(batch,'S1 电梯到达厅',amber,[0,y+1.96,z+s*.21],a+Math.PI,3.86);
    for(const side of sides){
      const x=side*(c.out+c.half)/2;
      part(x,0,z,c.half-c.out,H*2,.37,alloy);
      part(x,0,z-s*.19,2.17,3.77,.15,slate);
      part(x,.1,z-s*.29,2.08,2.13,.12,ink);
      labels.board(batch,[x,y+.1,z-s*.36],a,side*s>0?0:s<0?1:2);
      for(const h of [-1.7,-1.37,1.47,1.71])part(x,h,z-s*.31,2.05,.18,.22,alloy);
      part(x,-1.39,z-s*.43,1.76,.059,.05,ice,true);
      part(side*c.out,0,z,.3,2*H,.52,white);
      part(side*(c.out-.08),0,z-s*.28,.083,3.13,.09,guide,true);
      part(side*1.77,1.36,z,.83,.27,.43,slate,false,side*Math.PI/4);
      part(side*1.19,-H+.035,s*(c.hi+1.68)/2,.095,.052,c.hi-1.68,guide,true);
    }
    // Reinforced windows look across the two banks of guide cables.
    const pitch=c.hi*2/6;
    for(let i=0;i<6;i++){
      const z=(i-2.5)*pitch;
      for(const t of sides){
        part(s*4.4,t*1.91,z,.45,.96,pitch-.01,slate);
        part(s*4.15,t*1.61,z,.13,.11,pitch-.2,ice,true);
        part(s*4.32,0,z+t*(pitch/2-.065),.47,3.12,.16,white);
        part(s*3.53,t*2.16,z,.87,.3,pitch-.05,alloy);
        part(s*3.52,t*1.97,z,.45,.11,pitch-.48,t>0?ice:blue,true);
      }
      part(s*4.09,-.86,z,.128,.13,pitch,bronze);
      part(s*4.14,-1.83,z,.16,.45,pitch-.21,alloy);
      part(s*2.96,2.24,z,.31,.24,pitch-.06,bronze);
    }
  }
  for(const s of sides){
    for(const [r,h,color] of [[2.28,.04,ink],[2.11,.065,alloy],[1.84,.08,slate],[1.31,.094,bronze],[1.21,.112,ink]]){
      put(0,y+s*(H-h),0,r*2,.042,r*2,0,color,false,tube);
    }
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16;
      const arc=(r,h,w,d,color,lit=false)=>put(r*Math.sin(a),y+s*(H-h),r*Math.cos(a),w,.044,d,a,color,lit);
      arc(1.91,.113,.313,.096,s<0?amber:ice,true);
      arc(1.49,.124,.254,.28,i%4?alloy:bronze);
      arc(1.09,.147,.167,.056,mint,true);
    }
  }
}

// Numbered pressure frames divide the north pier into short glazed spans.
// The opposing blue branch connects the arrivals hall to the vertical shaft.
export function buildWalkway(c,{put,box,placard}){
  const {lo,hi,half:w,level}=c,front=c.index===12;
  const color=front?amber:blue,departure=c.kind==='departure';
  const n=departure?32:3,pitch=(hi-lo)/n;
  for(let i=0;i<n;i++){
    const r=lo+(i+.5)*pitch,bulkhead=departure && i%8===0;
    const boarding=departure && i>=n-2;
    for(const s of sides){
      box(s*1.19,-H+.035,r,.095,.058,pitch,color,true);
      box(s*1.43,-H+.02,r,.23,.039,pitch-.26,slate);
      box(s*1.31,H-.12,r,.58,.24,pitch-.05,ink);
      if(!bulkhead)box(s*1.31,H-.258,r,.29,.059,pitch-(i===n-1?1.9:.46),ice,true);
      box(s*(w-.16),-1.09,r,.12,.096,pitch,bronze);
      box(s*(w-.1),0,r-pitch/2,.27,2*H,.17,white);
      if(bulkhead || boarding)box(s*w,0,r,.2,2*H,pitch+.02,slate);
      if(boarding){
        box(s*(w-.14),0,r,.12,2.81,pitch-.15,alloy);
        box(s*(w-.23),.14,r,.08,1.96,pitch-.38,ink);
        for(let j=-2;j<=2;j++)box(s*(w-.3),.07,r+j*.63,.12,1.57,.19,ice,j===0);
      }else if(departure && !bulkhead){
        // The clear centre spans look up at the rotating wheel. Cross braces
        // and service runs flank the two approaches to the freight trusses.
        const section=Math.floor(i/8);
        if(section!==1){
          const tilt=(i%2?1:-1)*Math.atan2(3.6,pitch);
          put(s*(w+1.2),level.y,-r,Math.hypot(3.6,pitch),.2,.26,Math.PI/2,
            section===2?bronze:alloy,false,undefined,tilt);
        }
        if(section===2 || section===3){
          for(const h of [-1.32,-1.52])box(s*(w+.48),h,r,.15,.16,pitch,bronze);
          box(s*(w+.48),-1.42,r,.26,.45,.14,alloy);
        }
      }
      for(const t of sides){
        box(s*w,t*1.99,r,.45,.78,pitch,alloy);
        box(s*(w-.23),t*1.73,r,.07,.128,pitch-.12,t<0?color:slate,t<0);
        if(bulkhead){
          box(s*(w-.18),0,r+t*pitch*.44,.44,4.5,.31,alloy);
          box(s*(w-.41),0,r+t*pitch*.44,.05,2.99,.17,color,true);
        }
      }
      if(i%2===0 && !boarding)put(s*.29,level.y-H+.038,r*(front?-1:1),.73,.059,.13,
        s*(front?-.53:.53),color,true);
    }
    if(bulkhead){
      box(0,1.96,r,2*w,.81,.34,ink);
      placard(1.94,r-.19,'01 出发厅 ↑  '+Math.round(hi-r)+' m',3.76,true);
      placard(1.94,r+.19,'S1 到达厅 ↑  '+Math.round(r)+' m',3.76);
    }
  }
  if(departure){
    box(0,0,hi,2*w,2*H,.21,ink);
    placard(1.92,hi-.17,'01 出发厅  /  登机闸',3.77,true);
    const rail=hi-departureStopM+1.15;
    box(0,-1.16,rail,2*w,.16,.14,bronze);
    box(0,-1.12,rail-.083,2*w,.055,.035,amber,true);
    for(const s of sides){
      box(s*1.72,-1.72,rail,.26,1.38,.23,slate);
      box(s*1.72,-.98,rail,.28,.12,.27,mint,true);
      box(s*.95,-.26,hi-.146,1.84,3.64,.16,alloy);
      box(s*.96,-.25,hi-.24,1.37,2.85,.064,slate);
      box(s*.96,.32,hi-.29,1.15,.86,.058,ink);
      box(s*.96,.67,hi-.335,.96,.064,.04,mint,true);
      box(s*.14,-.22,hi-.26,.081,3.24,.042,amber,true);
      for(let i=-1;i<=1;i++)box(s*.96,.29+i*.118,hi-.336,.82-Math.abs(i)*.27,.045,.04,ice,true);
      for(let i=0;i<5;i++)box(s*.94,-.67-.135*i,hi-.29,1.1,.072,.07,ink);
    }
  }
}
