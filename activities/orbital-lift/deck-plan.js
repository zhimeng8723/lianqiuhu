// Cabin metres, looking down -Z at Earth. Shared by the hull, locator and
// collision solver. Adjacent rectangles share an open stretch of bulkhead.
export const gallery={id:'07',name:'观景舱',label:'OBSERVATION',color:0xffbd69,x0:-8.1,x1:8.1,z0:-3.37,z1:4};
export const hub={id:'08',name:'中枢大厅',label:'ORBITAL HUB',color:0x65daff,x0:-6,x1:6,z0:8,z1:20};
export const garden={id:'09',name:'生态舱',label:'BIOSPHERE',color:0x80efae,x0:12,x1:22,z0:8,z1:20};
export const drive={id:'10',name:'动力舱',label:'POWER PLANT',color:0xff9951,x0:-22,x1:-12,z0:8,z1:20};
export const bridge={id:'11',name:'舰桥',label:'FLIGHT DECK',color:0xada6ff,x0:-6,x1:6,z0:24,z1:34};
export const dock={id:'12',name:'径向升降厅',label:'RADIAL LIFT',color:0xffc16b,x0:24,x1:32,z0:10,z1:18};
export const pad={x:28,z:14,w:3,d:3};
export const liftPosts=[-1,1].flatMap(s=>[-1,1].map(t=>({x:pad.x+s*2.73,z:pad.z+t*2.73,w:.24,d:.24})));
export const cabins=[gallery,hub,garden,drive,bridge,dock];
export const lock={x0:-1.45,x1:1.45,z0:4,z1:8};
export const sections=[...cabins,lock,{x0:22,x1:24,z0:12,z1:16},{x0:-2,x1:2,z0:20,z1:24}];
for(const side of [-1,1]){
  const link=(a,b,z0,z1)=>sections.push({x0:side>0?a:-b,x1:side>0?b:-a,z0,z1});
  link(6,12,12,16);
  link(15,19,20,26);
  link(6,19,26,30);
}

export function cabinAt({x,z}){
  return cabins.find(c=>x>=c.x0 && x<=c.x1 && z>=c.z0 && z<=c.z1);
}

// Split each wall at the adjoining passage(s). A shared edge is a doorway,
// including where the two return corridors turn the corner at the bridge.
export const edges=[];
for(const section of sections){
  for(const axis of ['x','z'])for(const end of [0,1]){
    const along=axis==='x'?'z':'x',at=section[axis+end];
    let start=section[along+0];
    const finish=section[along+1];
    const add=(from,to,link)=>{
      if(to>from)edges.push({section,axis,sign:end?1:-1,at,from,to,link});
    };
    const joins=sections.filter(c=>c[axis+(1-end)]===at && c[along+0]<finish && c[along+1]>start);
    for(const link of joins.sort((a,b)=>a[along+0]-b[along+0])){
      const next=Math.max(start,link[along+0]);
      add(start,next);
      start=Math.min(finish,link[along+1]);
      add(next,start,link);
    }
    add(start,finish);
  }
}

export const beds=[14,20].flatMap(x=>[10.9,17.1].map(z=>({x,z,w:1.65,d:3.64})));
export const helms=[-3.6,0,3.6].map(x=>({x,z:31.4,w:2.7,d:1.12}));
// Looking aft (+Z) from the central corridor, 11.01 is on the left.
export const flightSeat=helms[2];
export const exhibits=[{x:0,z:14,w:3,d:3},{x:-17,z:14,w:3.4,d:3.4}];
const clearance=.4;
const obstacles=[];
function solid(x0,x1,z0,z1){
  const metres=n=>Math.round(n*1000)/1000;
  obstacles.push({x0:metres(x0-clearance),x1:metres(x1+clearance),z0:metres(z0-clearance),z1:metres(z1+clearance)});
}
for(const {axis,at,from,to,link} of edges){
  if(link)continue;
  if(axis==='x')solid(at,at,from,to);
  else solid(from,to,at,at);
}
for(const {x,z,w,d} of [...beds,...helms,...exhibits,...liftPosts])solid(x-w/2,x+w/2,z-d/2,z+d/2);

// Resolve each axis separately to slide along fittings. Never step across
// the entire thickness of a padded wall, even after a long frame.
export function moveOnDeck(player,dx,dz){
  const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/clearance);
  for(let i=0;i<steps;i++){
    let x=player.x+dx/steps,z=player.z+dz/steps;
    for(const b of obstacles){
      if(player.z>b.z0 && player.z<b.z1 && x>b.x0 && x<b.x1)x=dx>0?b.x0:b.x1;
    }
    for(const b of obstacles){
      if(x>b.x0 && x<b.x1 && z>b.z0 && z<b.z1)z=dz>0?b.z0:b.z1;
    }
    player.x=x;player.z=z;
  }
}
