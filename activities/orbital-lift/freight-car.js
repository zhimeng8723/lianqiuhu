import {fleet,anchorM,parkedM,radiusM} from './fleet-plan.js';
import {s1Guide} from './guide-frame.js';
import {SpaceCar} from './space-car.js';

const gun=0x25313e,steel=0x637584,white=0xc6c8bf,black=0x101922;
const amber=0xffac43,ice=0x99edff;
const colors=[0xd96224,0x25869a,0xcb9b42];

// The illuminated deck number faces the corresponding group viewpoint.
function dockSign(box,id){
  const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
  const strokes={a:[0,1],b:[1,.5],c:[1,-.5],d:[0,-1],e:[-1,-.5],f:[-1,.5],g:[0,0]};
  box(0,10.55,9.14,5.7,2.8,.31,black);
  for(const side of [-1,1]){
    const digit=side<0?5:Number(id.slice(1));
    for(const k of segments[digit]){
      const [x,y]=strokes[k];
      box(side*1.09+x*.61,10.55+y,9.32,x?.22:1.27,x?.91:.19,.09,side<0?amber:ice,true);
    }
  }
}

export function buildFreightBase(deck,parked,site){
  const [cx,cz]=site.anchor;
  for(const lane of fleet){
    const block=(mesh,y0)=>(u,y,v,w,h,d,c,lit=false)=>{
      const x=cx-lane.x-u*lane.cos-v*lane.sin,z=cz-lane.z+u*lane.sin-v*lane.cos;
      mesh.box(x,site.floor+y0+y-h/2,z,w,h,d,c,lit?7:29,-lane.angle);
    };
    const pad=block(deck,0);
    // Leave the approach road open under the raised anchor decks.
    pad(0,10.6,0,30,3.2,18,gun);
    pad(0,12.47,0,30,.54,18,steel);
    for(const s of [-1,1]){
      pad(13*s,4.5,0,4,9,17,steel);
      pad(13*s,5,0,4.3,1,17.3,colors[lane.tower]);
      pad(0,11,s*9,29,.34,.16,ice,true);
      for(let i=-6;i<=6;i++)pad(i*2,9.95,s*9,1.43,.86,.14,steel);
    }
    for(const {x,z,u,v} of lane.guides){
      pad(u,12.8,v,2.6,.4,2.6,amber,true);
      const seat=site.floor+parkedM-s1Guide.tipY;
      const sleeve=(bottom,top,r,c)=>deck.beam([cx-x,bottom,cz-z],[cx-x,top,cz-z],r,c,16,1,28);
      sleeve(site.floor+anchorM,seat-1.42,.72,steel);
      sleeve(seat-1.42,seat-.38,.92,gun);
      sleeve(seat-.38,seat-.19,.95,colors[lane.tower]);
      sleeve(seat-.19,seat,.83,white);
      parked.beam([cx-x,site.floor+anchorM,cz-z],[cx-x,site.floor+3600,cz-z],radiusM,steel,8,1,28);
    }
    const detail=block(parked,0);
    dockSign(detail,lane.id);
    for(const s of [-1,1]){
      detail(s*13,4.4,8.55,3.2,8.8,.19,gun);
      for(const x of [11.5,14.5])detail(s*x,4.5,8.68,.34,9,.34,white);
      for(let j=0;j<9;j++)detail(s*13,1+j*.51,8.67,2.42,.26,.16,steel);
      detail(s*13,7.36,8.74,2.6,.4,.27,amber,true);
      for(let i=0;i<6;i++){
        const x=s*(4.1+i*1.88);
        detail(x,10.55,9.05,1.75,2.68,.2,steel);
        detail(x,10.35,9.17,1.37,1.82,.12,gun);
        detail(x,11.36,9.25,1.32,.18,.12,i%3?white:amber,i%3===0);
      }
    }
    SpaceCar.build(parked,[cx-lane.x,cz-lane.z],site.floor+parkedM,-Math.PI/2-lane.angle,
      {includeGuides:false});
  }
}
