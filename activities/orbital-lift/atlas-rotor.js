import {axisY,bearingM,deckM,serviceM,radiusM,spokes,tau} from './wheel.js';
import {cabins,pad} from './deck-plan.js';
import {ringColor} from './atlas-charts.js';

const [ice,cyan,amber,mint,violet]=ringColor;
const core='R0',bearing='R'+bearingM,wing='R'+deckM,service='R'+serviceM,rim='R'+radiusM;
const steel=0x7598b6,enamel=0xb3ccdc,graphite=0x243b58,glass=0x102640;

// A is at -Z in the map. Positive tangential offsets point toward B.
function frame(angleRad){
  const s=Math.sin(angleRad),c=Math.cos(angleRad);
  return (r,y=0,u=0)=>[r*s+u*c,axisY+y,-r*c+u*s];
}

export function buildRotor({box,beam,drum,hoop}){
  const center=[0,axisY,0];
  drum(core,center,8,16,steel);
  drum(core,[0,axisY+8,0],6,2,ice,true);
  drum(core,[0,axisY+9,0],3.8,1,graphite);
  for(const sign of [-1,1])hoop(core,[0,axisY+sign*5,0],8,.85,ice,true);

  // Chords leave narrow expansion joints between the pressurised modules.
  function collar(id,r,count,build){
    const width=2*r*Math.tan(Math.PI/count);
    for(let i=0;i<count;i++){
      const a=tau*i/count,at=frame(a);
      const panel=(offset,y,w,h,d,color,lit=false)=>
        box(id,at(r+offset,y),[w,h,d],color,-a,lit);
      build(panel,width,i);
    }
  }
  collar(bearing,bearingM,spokes*4,(panel,w,i)=>{
    panel(0,0,w,9,10,i%4?0x387999:steel);
    panel(0,4.9,w-.9,1.6,7,cyan);
  });
  hoop(bearing,[0,axisY+5.8,0],bearingM,.95,cyan,true);
  hoop(bearing,center,bearingM+5,.85,cyan,true);

  // The service track carries twin exposed coolant lines and transverse ribs.
  collar(service,serviceM,spokes*8,(panel,w,i)=>{
    panel(0,0,w,6,9,i%2?0x297976:0x3d8e8b);
    panel(0,0,2.3,9,13,steel);
  });
  for(const side of [-1,1]){
    hoop(service,[0,axisY+3.1,0],serviceM+side*3,1.3,mint,true);
  }
  hoop(service,[0,axisY-1,0],serviceM+5,1.15,mint,true);

  // Split roof plates and recessed, luminous window bands on the outer drum.
  collar(rim,radiusM,spokes*10,(panel,w,i)=>{
    panel(0,0,w-.15,16,19,graphite);
    panel(0,8,w-1,3,17,i%2?0x7787c3:0x99aada);
    panel(0,10,w-3,1.4,7,i%5?0x475a91:enamel);
    panel(10,0,w-.8,13,2,0x566895);
    panel(11.1,1,w-2.5,5,1,glass);
    panel(11.7,1,w-4,2.3,.5,violet,true);
  });
  for(const side of [-1,1]){
    hoop(rim,[0,axisY+9.5,0],radiusM+side*7,1.15,violet,true);
  }
  hoop(rim,[0,axisY-6.4,0],radiusM+11,1.05,violet,true);

  for(let i=0;i<spokes;i++){
    const a=tau*i/spokes,at=frame(a);
    const tile=(id,r,y,u,w,h,d,color,lit=false)=>box(id,at(r,y,u),[w,h,d],color,-a,lit);
    // Rigid lift trunks with a truss on either side. A tap on a span
    // belongs to the outboard destination of that span.
    for(const [id,from,to,bays] of [[bearing,28,bearingM,1],[wing,bearingM,deckM,2],
      [service,deckM,serviceM,4],[rim,serviceM,radiusM,3]]){
      const r=(from+to)/2,d=to-from;
      tile(id,r,0,0,5,6,d,steel);
      tile(id,r,3,0,1.5,.8,d,ice,true);
      for(const sign of [-1,1]){
        const u=sign*5;
        tile(id,r,3.2,u,1.4,1.4,d,enamel);
        tile(id,r,-3.2,u,1.4,1.4,d,steel);
        for(let j=0;j<bays;j++){
          const h=j%2?-3.2:3.2;
          beam(id,at(from+d*j/bays,h,u),at(from+d*(j+1)/bays,-h,u),.72,steel);
        }
      }
    }
    tile(bearing,bearingM,0,0,10,13,13,cyan);
    tile(service,serviceM,0,0,14,12,16,0x459d91);
    tile(service,serviceM,6,0,9,1.5,12,mint,true);
    tile(rim,radiusM,0,0,15,24,32,steel);
    tile(rim,radiusM,12,0,11,2,25,violet,true);
    tile(rim,radiusM+17,0,0,10,14,3,glass);
    tile(rim,radiusM+19,0,0,6,8,1.5,violet,true);

    // Each observation wing is vertical on the drum. Preserve the cabin
    // arrangement about its own lift pad rather than drawing a fourth ring.
    tile(wing,deckM,0,-17,42,5,6,0x995c34);
    tile(wing,deckM,0,-21,4,25,6,0x995c34);
    for(const cabin of cabins){
      const u=((cabin.x0+cabin.x1)/2-pad.x)*.75,y=((cabin.z0+cabin.z1)/2-pad.z)*.75;
      const w=(cabin.x1-cabin.x0)*.75,h=(cabin.z1-cabin.z0)*.75;
      tile(wing,deckM,y,u,w,h,10,0xe39953);
      tile(wing,deckM,y+h/2,u,w-1,1.4,8,amber,true);
      tile(wing,deckM+5,y,u,w-1.3,h*.48,1,glass);
      tile(wing,deckM+5.6,y,u,w-2.3,1.4,.5,amber,true);
    }
    tile(wing,deckM,0,0,10,11,15,0xe99d55);
    tile(wing,deckM,5.5,0,7,1.5,11,amber,true);
  }
}
