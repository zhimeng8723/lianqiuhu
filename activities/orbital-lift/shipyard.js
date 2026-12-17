import {yard,towerAngles,collarY} from './terminal-plan.js';
import {s1Guide} from './guide-frame.js';
import {fleet,shoeY,dockedY} from './fleet-plan.js';
import {hangarLift,hall,stationPoint} from './hangar-port.js';
import {hallDepthM} from './spine-plan.js';

const tau=Math.PI*2,sides=[-1,1];
const chalk=0xe3dfd1,silver=0xaeb8bc,steel=0x778693,iron=0x394755,black=0x18222c;
const copper=0xb0643a,brass=0xb9a07a,ice=0xb5eaff,amber=0xffac54;

// The fixed extension shares the terminal's material and instance registries.
// A separate parent lets the interior replace just the opaque passenger tubes.
export function buildPassengerLink(root,{block,beam,light}){
  const y=collarY;
  block(root,0,y,0,9.6,5.5,2*hallDepthM+.6,silver);
  for(const [start,end] of [[-hallDepthM,-17.5],[hallDepthM,17.5],[-22.5,hangarLift.z]]){
    const count=Math.ceil(Math.abs(end-start)/9),length=(end-start)/count,d=Math.abs(length);
    for(let i=0;i<count;i++){
      const z=start+(i+.5)*length;
      block(root,0,y,z,4.7,5.15,d,iron);
      block(root,0,y,z,5.4,5.7,1.06,i%3?steel:copper);
      for(const s of sides){
        block(root,0,y+s*2.58,z,4.5,.34,d-.38,silver);
        block(root,2.39*s,y,z,.16,1.35,d-.52,black);
        block(root,2.5*s,y-.48,z,.15,.28,d-1,i%3?ice:amber,light);
        if(start<-20){
          const at=(h,t)=>[s*3.31,y+h,z+t];
          for(const sign of sides)beam(root,at(sign*2.65,-d/2),at(sign*2.65,d/2),.34,silver);
          beam(root,at(-2.65,-d/2),at(2.65,d/2),.26,brass);
          if(i%3===1)beam(root,at(2.6,0),[s*5,y+5.9,z],.38,steel);
        }
      }
    }
  }
  // Two structural arms carry the heavy hangar independently of the passage.
  const rearZ=stationPoint(0,0,hall.rear)[2];
  for(const s of sides){
    const top=[s*41,50,-109];
    for(const x of [12,32]){
      beam(root,top,[s*x,32,rearZ],1.46,silver);
      beam(root,[s*17,48,-40],[s*x,51,rearZ],1.27,steel);
    }
    beam(root,top,[s*3,35,-89],.88,brass);
  }
}

export function buildShipyard(root,{block,beam,shaft,radial,collar,localFrame,metal,light,foil}){
  const {height,assemblyY,serviceY,towerM,outerM}=yard;
  const rail=(angle,r,y,w,h,d,c,paint)=>radial(root,angle,r,y,w,h,d,c,paint);
  const ring=(n,r,y,h,d,c,paint)=>collar(root,n,r,y,h,d,c,paint);
  const brace=(a,b,r,c=steel)=>beam(root,a,b,r,c);

  // A stepped central compression frame rises from the personnel terminal.
  // The open shaft leaves the S1 guides continuous through its entire length.
  for(const [bottom,top,r] of [[194,315,25],[315,485,43],[485,790,69],[790,1190,91],
    [1190,1380,121],[1380,1680,156],[1680,1960,184],[1960,2160,135],[2160,2390,91],[2390,height,51]]){
    const h=top-bottom;
    ring(18,r,bottom+h/2,h,r*.43,iron);
    for(const limit of [bottom+7,top-7])ring(18,r*1.24,limit,14,r*.24,steel,metal);
    for(let j=0;j<18;j++){
      const a=j*tau/18;
      rail(a,r*1.24,bottom+h*.48,r*.235,h*.81,r*.12,j%3?steel:silver);
      rail(a,r*1.315,bottom+h*.55,r*.17,h*.33,r*.036,j%3?black:brass);
      if(j%3===0){
        rail(a,r*1.39,bottom+h*.38,r*.31,24,r*.28,copper);
        rail(a,r*1.54,bottom+h*.38,r*.25,6,3,amber,light);
      }
    }
  }
  for(const y of [401,560,862,1060,1320,1452,1540,1678,1789,1890,2054,2270,2380]){
    const r=y<500?76:y<800?115:y<1200?151:y<1450?183:y<2000?253:y<2200?194:136;
    ring(30,r,y,24,r*.53,black);
    ring(30,r*1.23,y+11,10,r*.12,silver);
    for(let i=0;i<30;i++)rail(i*tau/30,r*1.27,y-4,r*.151,4,3,i%5?steel:ice,i%5?metal:light);
  }
  // The moving guides end at the arrivals collar. Continue on the same
  // four axes through the open hub to the thicker counterweight cables.
  for(const s of sides)for(const t of sides){
    const x=s*s1Guide.xM,z=t*s1Guide.zM;
    brace([x,collarY,z],[x,height-24,z],s1Guide.radiusM,steel);
    brace([x,height-24,z],[x,8500,z],1.1,steel);
  }

  // Long lower spans belong to the moving scene, already visible on
  // departure. These sockets continue their axes through the three towers.
  for(const [i,a] of towerAngles.entries()){
    const point=localFrame(a),r=towerM;
    for(const lane of fleet){
      if(lane.tower!==i)continue;
      const u=lane.offset;
      for(const {x,z,v} of lane.guides){
        brace([x,shoeY,z],[x,8500,z],v>0?1.22:.94,v>0?silver:steel);
        block(root,x,shoeY-1,z,2.8,2,2.8,iron,metal,a);
        const seat=dockedY+s1Guide.tipY;
        shaft(root,x,z,(seat+shoeY)/2,shoeY-seat,.77,steel);
        shaft(root,x,z,seat+.22,.44,.96,copper);
      }
      for(const s of sides){
        const x=u+s*s1Guide.xM;
        brace(point(x,485,r),point(x,2424,r),2.7,silver);
        block(root,...point(x,471,r),6,53,29,silver,metal,a);
        block(root,...point(x,444,r),7,5,24,amber,light,a);
      }
      block(root,...point(u,495,r),31,18,40,black,metal,a);
      block(root,...point(u,2432,r),31,22,44,silver,metal,a);
    }
    for(const [lo,hi] of [[497,1360],[1930,2420]]){
      const h=hi-lo,mid=(hi+lo)/2;
      rail(a,r,mid,122,h,95,iron);
      rail(a,r+52,mid,109,h-28,15,chalk);
      rail(a,r+61,mid,22,h-49,5,steel);
      for(const s of sides){
        for(const v of [r-42,r+48])brace(point(s*65,lo,v),point(s*65,hi,v),6,silver);
        for(let j=0;j<8;j++){
          const y=lo+(j+.5)*h/8;
          block(root,...point(s*43,y,r+61),37,h/8-5,5,j===1?brass:chalk,metal,a);
          block(root,...point(s*68,y,r-9),9,h/8-7,54,j%3?steel:silver,metal,a);
          brace(point(s*68,y-h/16,r-40),point(s*68,y+h/16,r+43),3.4,iron);
          if(j%2===0)block(root,...point(s*70,y,r+48),7,5,29,ice,light,a);
        }
        for(const end of [lo+23,hi-23]){
          rail(a,r,end,148,30,123,steel);
          rail(a,r+63,end,132,14,4,copper);
          brace(point(s*43,end,r-32),point(s*43,end,r*.23),10,silver);
        }
      }
    }
    for(const s of sides){
      brace(point(s*48,1260,r-25),point(s*48,serviceY,528),32,silver);
      brace(point(s*48,1340,r-34),point(s*48,assemblyY,647),17,iron);
      brace(point(s*48,2090,r),point(s*48,1870,480),31,chalk);
      brace(point(s*48,2310,r),point(s*175,assemblyY,640),2.3,silver);
      brace(point(s*48,721,r),point(s*175,serviceY,492),2.3,silver);
      for(const y of [800,2140])brace(point(s*50,y,r),point(s*81,y+93,108),6,brass);
    }
    for(const y of [680,1170,1600,1810,2250]){
      rail(a,r,y,138,34,112,iron);
      rail(a,r+57,y,148,16,9,silver);
      rail(a,r+63,y,111,4,5,amber,light);
    }
  }

  // Open rings carry ribbed work platforms, suspended trusses and loading
  // cranes. The missing arcs on the outboard rail are vessel access slots.
  for(const [y,r,count] of [[serviceY,546,54],[assemblyY,outerM-107,72],[1842,522,54]]){
    const main=y===assemblyY,step=tau/count;
    const span=2*r*Math.tan(step/2);
    for(const s of sides)ring(count,r+s*44,y,main?21:13,14,s>0?silver:steel);
    for(let i=0;i<count;i++){
      const a=i*step,point=localFrame(a),sector=i%6;
      const shape=(u,h,v,w,b,d,c,paint)=>block(root,...point(u,y+h,r+v),w,b,d,c,paint,a);
      shape(0,0,0,span*.98,12,82,iron);
      for(const s of sides){
        shape(s*span*.244,9,0,span*.44,9,65,(i+s)%4?silver:brass);
        shape(s*span*.244,14,4,span*.26,2,46,steel);
        brace(point(-span/2,y-5,r+s*35),point(span/2,y-25,r+s*35),2.45);
      }
      shape(0,-21,0,span*.89,11,72,steel);
      shape(0,-27,-7,span*.71,5,43,black);
      shape(0,1,52,span*.84,4,4,sector===0?amber:ice,light);
      if(sector%3===0){
        const start=y===serviceY?135:197;
        rail(a,(r+start)/2,y,29,25,r-start,steel);
        rail(a,(r+start)/2,y+14,13,4,r-start,black);
        for(const s of sides){
          brace(point(s*23,y+9,start),point(s*23,y+9,r),4,silver);
          brace(point(s*23,y-52,start),point(s*23,y-13,r),5);
        }
        shape(0,19,0,34,18,124,sector?steel:brass);
        shape(0,29,0,22,4,108,black);
      }
      if(!main)continue;
      if(sector!==1 && sector!==2){
        shape(0,15,94,span*1.12,15,16,silver);
        shape(0,23,94,span*.9,4,11,black);
        shape(0,-3,71,13,24,59,steel);
      }
      if(sector===0){
        for(const s of sides){
          shape(s*21,22,-19,13,32,211,silver);
          shape(s*21,45,-56,9,9,181,iron);
          shape(s*21,38,86,12,12,13,amber,light);
          brace(point(s*21,y+45,r+27),point(s*21,y+21,r+87),4.4,brass);
        }
        shape(0,47,-59,54,18,39,copper);
      }
    }
  }

  // Distinct berths along the upper deck: transfer modules with pressure
  // tanks, ribbed radiator wings and the recessed mouths of the dry docks.
  for(let i=0;i<12;i++){
    const a=(i+.5)*tau/12,point=localFrame(a);
    const box=(u,y,r,w,h,d,c,paint)=>block(root,...point(u,y,r),w,h,d,c,paint,a);
    if(i%3===1){
      for(const s of sides){
        box(s*44,1850,649,80,7,223,iron);
        for(let j=0;j<7;j++)box(s*44,1856,559+j*30,74,6,27,0x425674,foil);
      }
      continue;
    }
    box(0,1860,486,152,58,160,iron);
    box(0,1860,570,119,39,12,black);
    box(0,1892,487,142,12,162,silver);
    for(const s of sides){
      box(s*73,1862,512,18,73,173,chalk);
      box(s*71,1860,601,12,55,5,ice,light);
      for(let j=0;j<6;j++)box(s*38,1903,426+j*25,59,13,21,j%3?steel:brass);
      for(let j=0;j<3;j++){
        const pos=point(s*(19+j*26),1867,369);
        shaft(root,pos[0],pos[2],1867,99,11,silver);
        shaft(root,pos[0],pos[2],1901,6,11.5,copper);
      }
    }
    box(0,1883,578,118,6,8,amber,light);
  }
}
