import {levels,cells,hubM,halfAt,pointAt,shafts} from './spine-plan.js';
import {hangarLift,hangarOrigin,hall} from './hangar-port.js';
import {berths} from './hangar-plan.js';

// Open up the two tightest vertical gaps. Interpolate the same way for a
// passenger between floors, keeping the lift towers below the arrivals deck.
const heights={DOCK:-26,CARGO:26,DRIVE:94,POWER:179};
export function hubHeight(y){
  for(let i=1;i<levels.length;i++){
    const a=levels[i-1],b=levels[i];
    if(y<a.y)return heights[a.code]+y-a.y;
    if(y<=b.y)return heights[a.code]+(heights[b.code]-heights[a.code])*(y-a.y)/(b.y-a.y);
  }
  return heights.POWER+y-levels.at(-1).y;
}

const steel=0x467797,ice=0xb7dffa,dark=0x1a3958,cyan=0x5aedff,gold=0xffad4f;
const sides=[-1,1];
export function buildHub({box,beam,drum,hoop}){
  const {DOCK:dock,CARGO:cargo,DRIVE:drive,POWER:power}=heights;
  for(const {code} of levels){
    const y=heights[code],light=code==='DOCK'?gold:code==='DRIVE'?ice:cyan;
    hoop(code,[0,y+4.4,0],hubM,.9,light,true);
    hoop(code,[0,y-4.3,0],hubM,1.5,steel);
  }
  // Segment the curved galleries on their real chords, including the two
  // interrupted outer freight arcs. No complete hoop spans either gap.
  for(const c of cells){
    const id=c.level.code,y=heights[id],r=(c.lo+c.hi)/2;
    const w=halfAt(c,r)*2,d=c.hi-c.lo;
    const at=(u,h,v)=>{
      const [x,z]=pointAt(c,u,v);
      return [x,y+h,z];
    };
    const plate=(h,width,height,depth,color,lit=false)=>
      box(id,at(0,h,r),[width,height,depth],color,c.a,lit);
    if(!c.kind){
      plate(0,w,8,d+2,id==='DOCK'?0xbd6535:c.index%2?steel:0x638fa8);
      if(id==='CARGO' && r>hubM){
        plate(4.6,w*.98,1.2,2,cyan,true);
        plate(-3,w*.8,3,d+3,dark);
      }
    }else if(c.kind==='link' || c.kind==='tower' || c.kind==='departure'){
      const light=id==='DOCK' && c.cs<0?gold:cyan;
      plate(0,w+2,6,d,steel);
      plate(3.3,1.65,.8,d,light,true);
      if(d<24)continue;
      const n=Math.ceil(d/12);
      for(const s of sides){
        const rail=(i,h)=>at(s*(w*.5+1.4),h,c.lo+d*i/n);
        beam(id,rail(0,4),rail(n,4),.82,ice);
        for(let i=0;i<n;i++){
          const h=i%2?4:-4;
          beam(id,rail(i,h),rail(i+1,-h),.85,steel);
        }
      }
    }else if(c.kind==='DRIVE' || c.kind==='POWER'){
      plate(0,w+.55,13,d+1,dark);
      plate(5,w-.3,5,d,ice);
      plate(-1,w-.65,1.8,d+1.5,cyan,true);
    }else if(c.kind==='port'){
      plate(0,w,15,d+1,dark);
      plate(7,w+1,3,d+2,0x458fba);
      for(const s of sides)box(id,at(4.6*s,0,c.hi+1),[1.8,14,2],cyan,c.a,true);
    }else if(c.kind==='tank'){
      for(const s of sides)drum(id,at(3.1*s,-1,r),2.85,13,ice);
    }else if(c.kind==='STORES'){
      plate(.5,w-.55,9,d+1,c.index%3?0x267fa1:0x69bccc);
    }else if(c.kind==='lock'){
      plate(0,w+1,6,d,gold,true);
    }
  }

  // Echo the route through the shaft with a continuous luminous strip.
  const [main,...towers]=shafts;
  for(let i=1;i<levels.length;i++){
    const id=levels[i].code,low=heights[levels[i-1].code],high=heights[id];
    const mid=(low+high)/2;
    box(id,[main.x,mid,main.z],[8,high-low,8],dark);
    for(const s of sides)box(id,[main.x+s*4,mid,main.z],[1,high-low,2],cyan,0,true);
    for(let h=low+13;h<high-6;h+=13)box(id,[main.x,h,main.z],[10,1.8,10],steel);
  }
  for(const {x,z,low} of towers){
    const bottom=hubHeight(low);
    box('DOCK',[x,(dock+bottom)/2,z],[7,dock-bottom,8],steel);
    for(const h of [bottom,bottom+10,dock-7])box('DOCK',[x,h,z],[9,3,10],gold);
    box('DOCK',[x,(dock+bottom)/2,z+4],[2,dock-bottom,1],gold,0,true);
  }
  box('DOCK',[0,dock,0],[12,9,15],gold);
  drum('DOCK',[0,dock+5,0],4.6,2,0xffe0a1,true);
  drum('CARGO',[0,cargo,0],14,9,steel);
  drum('CARGO',[0,cargo+4,0],10,4,dark);
  hoop('DRIVE',[0,drive,0],15,2.6,steel);
  hoop('DRIVE',[0,drive+3,0],15,.8,ice,true);

  // Long photovoltaic banks sit above the rotor. Tile boundaries and the
  // continuous outer conductors make each panel legible at close range.
  drum('POWER',[0,power,0],16,13,steel);
  drum('POWER',[0,power+8,0],12,5,dark);
  hoop('POWER',[0,power+11,0],9,1,cyan,true);
  for(const c of cells.filter(c=>c.kind==='solar')){
    const sign=Math.sign(c.sn),x=(c.hi+c.lo)*.5*sign;
    box('POWER',[x,power,0],[c.hi-c.lo,8,11],steel);
    box('POWER',[x,power+4,0],[c.hi-c.lo,1.4,2.2],cyan,0,true);
    for(const side of sides){
      const at=(r,h)=>[sign*r,power+h,side*6];
      beam('POWER',at(c.lo,5),at(c.hi,5),1.25,ice);
      const bays=Math.ceil((c.hi-c.lo)/21),step=(c.hi-c.lo)/bays;
      for(let i=0;i<bays;i++){
        const h=i%2?5:-5,r=c.lo+i*step;
        beam('POWER',at(r,h),at(r+step,-h),1.15,ice);
      }
      for(const offset of [65,111,154,233,276,319]){
        const n=offset===65?3:5;
        const panel=(u,h,z)=>[sign*(offset+u),power+h,side*z];
        box('POWER',panel(0,0,7+8*n),[39,2,16*n+2],steel);
        for(let i=0;i<n;i++)for(const u of [-9.4,9.4]){
          box('POWER',panel(u,0,15+i*16),[17.4,3,14.5],i%2?0x2b62c3:0x316ed7);
        }
        box('POWER',panel(0,0,7+8*n),[1.4,3.5,16*n],0x75b6ed);
        box('POWER',panel(0,0,7+16*n),[39,3,1.4],0x73bcff,0,true);
      }
    }
  }

  // Cut away the hangar roof to show all three berths and the ramp.
  const port=(x,y,z)=>[hangarOrigin.x+x,dock+y,hangarOrigin.z+z];
  box('hangar',port(0,-6,-1),[hall.width,6,hall.rear-hall.front],dark);
  box('hangar',port(0,-3,-1),[hall.width-5,1.5,hall.rear-hall.front-3],steel);
  for(const s of sides){
    box('hangar',port(42*s,1,-1),[6,14,92],steel);
    box('hangar',port(42*s,8,-1),[2,1.2,91],gold,0,true);
    for(const z of [-39,-20,0,20,39])box('hangar',port(42*s,1,z),[8,16,5],ice);
  }
  box('hangar',[hangarLift.x,dock-1,hangarLift.z-11],[9,4,26],gold);
  box('hangar',port(0,-2,hall.front+1),[76,1.4,2.5],gold,0,true);
  for(const b of berths){
    drum('hangar',port(b.x,-1.7,b.z),10,1.6,dark);
    hoop('hangar',port(b.x,-.9,b.z),9.6,.68,gold,true);
    box('hangar',port(b.x,1,b.z),[4,3.5,15],ice,b.yawRad);
    box('hangar',port(b.x,1,b.z),[b.span*2,1.6,5],0xa8d7ef,b.yawRad);
  }
}
