import {hall,launchGate,piers,rampDoor,stationPoint} from './hangar-port.js';
import {berths,berthPoint} from './hangar-plan.js';
import {launchPose} from './wing-flight.js';

const sides=[-1,1];
const dark=0x17212b,bay=0x344454,steel=0x81909d,silver=0xc4c8c9,orange=0xc97431;
const warm=0xffac50,ice=0xa8e2ff,white=0xfff6dd;

// The same apron lip and two open servicing piers appear in the fly-by and
// in the station overview. Keep the volume between the booms unobstructed.
export function buildDepartureDock({box,light,pipe}){
  const {x,z,width}=launchGate;
  box(x,-1.1,z-3,width+3,2.1,7,bay);
  for(const s of sides){
    const u=x+s*(width/2+.9);
    box(u,9.4,z-1,2.2,19.5,3.2,steel);
    box(u,9.5,z-2.65,1.6,19,.35,dark);
    for(let i=0;i<5;i++)light(u,2+i*3.8,z-2.86,.61,2,.18,i?ice:warm);
    for(let i=0;i<3;i++)light(u-s*1.15,5+i*4,z-1,.19,1.95,2.4,warm);
    for(let i=0;i<10;i++){
      const p=x+s*(3+i*2.95);
      box(p,-.16,z-3,2.78,.29,6,i%3?steel:bay);
      light(p,-.51,z-6.56,1.84,.27,.22,i%3?ice:warm);
      light(p,-.03,z-5.34,1.65,.08,.41,i%3?ice:warm);
    }
  }
  for(const {x:sideX,side:s,y:offset,end} of piers){
    const at=(u,h,d)=>[sideX+s*u,offset+h,d];
    // Tie each outer deck to the hangar, including the longer starboard arm.
    for(const h of [1,18]){
      const inner=s*43;
      box((sideX+inner)/2,h,z+5,Math.abs(sideX-inner)+6,3,9,bay);
      pipe(inner,h,z+9,...at(0,h,z-14),1.24,silver);
    }
    const start=z+2,span=start-end;
    for(const h of [-12,1,18]){
      box(...at(0,h,start-span/2),14,2.2,span,steel);
      box(...at(-7,h,start-span/2),.64,1.48,span,dark);
      for(let i=start-4;i>end;i-=8){
        box(...at(0,h+2,i),12,2.3,6.7,bay);
        light(...at(-7.4,h,i),.23,.39,5.61,h===1?warm:ice);
      }
    }
    const count=Math.ceil(span/21);
    for(let j=0;j<=count;j++){
      const d=start-span*j/count;
      box(...at(0,1,d),8,63,7,bay);
      for(const k of sides)box(...at(-4,1,d+2.8*k),2,61,1.23,silver);
      for(let i=-2;i<=2;i++){
        const h=1+i*14;
        box(...at(-.7,h,d),16.2,3.45,9,steel);
        box(...at(-8.9,h,d),1.5,2.8,6.5,dark);
        light(...at(-9.7,h,d),.23,.6,4.1,i%2?warm:white);
        if(j<count && i<2)pipe(...at(-5,h,d),...at(-5,h+14,d-span/count),.62,silver);
      }
      box(...at(0,36,d),1.11,12,1.13,orange);
      light(...at(0,42,d),1.33,.85,1.35,warm);
    }
    box(...at(-13,2,end),22,1.82,3,bay);
    pipe(...at(-7,-5,end),...at(-19,2,end),.68,steel);
    light(...at(-23,2,end),2.2,.69,3.4,ice);
  }
}

// Beyond the opening the station draws a reduced copy of the apron. The
// transfer tube enters six metres through the back wall to meet the ramp.
function distantApron(box,glow,pipe,metal,light,cover){
  const {x,y,z}=rampDoor;
  box(x,y,z,5.3,5,.8,bay);
  box(x,1.9,z,10,4,12,steel);
  box(x,1.7,26,10,.53,16.5,bay,metal,0,-Math.atan(.25));
  box(x,y+3,hall.rear,6,1,2,dark);
  for(const s of sides){
    const edge=x+s*3,wall=s*hall.width/2;
    box((edge+wall)/2,12,hall.rear,Math.abs(edge-wall),24,2,dark);
    glow(x+s*2.74,y,z-.4,.41,4,.34,warm);
    pipe(x+s*4.7,5.1,34,x+s*4.7,1.1,18,.17,orange);
  }
  box(x,1.5,hall.rear,6,3,2,bay);
  box(x,16.5,hall.rear,6,15,2,bay);
  for(let i=0;i<12;i++){
    const u=(i-5.5)*7.2;
    box(u,14,43,6.8,14,4,bay);
    box(u,13,40.8,6.3,5,.61,dark);
    glow(u,12.5,40.4,5.2,.78,.33,i%4?ice:warm);
  }
  for(const d of [-13,28]){
    cover(0,17.8,d,86,2.1,3.4,orange);
    cover(0,16.6,d,85,.56,2.7,steel);
  }
  for(let i=0;i<9;i++)for(let j=0;j<9;j++){
    box((i-4)*9.6,.015,(j-4)*10-1,9.45,.05,9.86,(i+j)%3?bay:0x445567);
  }
  for(const b of berths){
    for(let i=0;i<12;i++){
      const p=launchPose(2.54+i*.115,b);
      glow(p.x,.11,p.z,.38,.12,1.41,ice,p.yawRad);
    }
    const part=(u,h,t,w,v,d,c,paint=metal,yaw=0)=>{
      const p=berthPoint(b,u,t);
      box(p.x,h,p.z,w,v,d,c,paint,b.yawRad+yaw);
    };
    part(0,1.8,0,3.1,2.3,12,silver);
    part(0,1.9,-6,1.6,1.4,3,steel);
    part(0,3.11,-2.9,2.3,1.26,4.4,dark);
    part(0,.43,-4,.6,.9,.91,bay);
    for(const s of sides){
      part(s*2.1,1.8,2,1.8,1.88,10,steel);
      part(s*2.1,3.53,5.5,.56,2.6,2.37,silver);
      part(s*2.1,.5,3,.55,1,.8,bay);
      part(s*.53*b.span,1.8,1.6,b.span,.92,2.82,silver,metal,-s*.54);
      part(s*b.span,1.8,3.8,.45,.41,1.4,ice,light);
      part(s*9.2,.08,0,.27,.18,17,warm,light);
      for(const k of sides)part(s*6.4,.08,k*8.6,5.8,.18,.29,warm,light);
    }
  }
}

// Distance model for the main station. Its batches use the existing hull
// materials, so entering the hangar never leaves a second hangar scene live.
export function buildHangarShell(station,{block,beam,metal,light,roof=station}){
  const box=(x,y,z,w,h,d,c,paint,yaw,tilt)=>block(station,...stationPoint(x,y,z),w,h,d,c,paint,yaw,tilt);
  const cover=(x,y,z,w,h,d,c)=>block(roof,...stationPoint(x,y,z),w,h,d,c);
  const glow=(x,y,z,w,h,d,c,yaw)=>box(x,y,z,w,h,d,c,light,yaw);
  const pipe=(x,y,z,u,v,t,r,c)=>beam(station,stationPoint(x,y,z),stationPoint(u,v,t),r,c);
  buildDepartureDock({box,pipe,light:glow});
  const {width:w,height:h,front,rear}=hall;
  const middle=(front+rear)/2,depth=rear-front;
  box(0,-1.75,middle,w,3.5,depth,bay);
  cover(0,h+1,middle,w,2,depth,steel);
  distantApron(box,glow,pipe,metal,light,cover);
  const {x,z,width,height}=launchGate;
  box(0,(height+h)/2,z,w,h-height,3,bay);
  for(const s of sides){
    const edge=x+s*width/2,outer=s*w/2;
    box((edge+outer)/2,height/2,z,Math.abs(outer-edge),height,2.8,bay);
    box(outer,h/2,middle,3,h,depth,dark);
    for(let i=0;i<8;i++){
      const d=front+(i+.5)*depth/8;
      box(outer+s*2,12,d,5,21,11.28,i%3?steel:silver);
      box(outer+s*4.6,10,d,1.2,6,11.4,dark);
      glow(outer+s*5.3,10,d,.4,1.4,7.8,i%4?ice:warm);
      for(const y of [1,23])box(outer+s*3,y,d,7,3,8.7,i%4?bay:orange);
      pipe(outer+s*6,2,d-5.8,outer+s*6,22,d+5.8,.81,steel);
      box(s*22,-4.2,d,41,2.8,10.8,i%4?steel:silver);
      box(s*22,-5.91,d,28,.68,6.7,bay);
      cover(s*22,h+2.3,d,41,1.6,11.23,i%3?steel:silver);
      cover(s*22,h+3.1,d,28,.56,6.7,bay);
      cover(s*22,21.5,d,2,5,1,steel);
      block(roof,...stationPoint(s*22,18.7,d),11,.66,1.3,white,light);
      box(s*42,8,d,4,12,11.53,bay);
      glow(s*39.9,7,d,.4,2.8,8.9,i%3?warm:ice);
    }
    for(const u of [9,36]){
      box(u*s,-6,middle,2,3,depth,bay,metal);
      box(u*s,-7.5,middle,1.4,.74,depth,orange);
    }
  }
  // Large "01" stencil, facing outbound, on the wide port jamb.
  box(-34,9.5,z-1.6,18,16,.6,dark);
  for(const u of [-33,-27,-39])glow(u,9.5,z-2,1.75,10,.3,white);
  for(const v of [5.32,13.68])glow(-30,v,z-2,5.2,1.65,.3,white);
  glow(-37.4,13.4,z-2,2.5,1.63,.3,white);
  for(const s of sides)glow(-34,9.5+s*6.77,z-2,16.77,.75,.3,warm);
  for(let i=0;i<10;i++)glow(x+(i-4.5)*6,height+2,z-1.6,4.8,1.05,.47,ice);
}
