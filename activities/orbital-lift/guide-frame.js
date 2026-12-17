// Offsets from the S1 centreline, shared by all four drives and the station.
export const s1Guide={xM:6.2,zM:1.55,radiusM:.108,tipY:2.635};

// Upper guideway in the car's local axes at rest. The two service legs
// continue the dock columns from y=58, with ties to the six outer collars.
// The parked model uses the same load paths without the fine pipework.
export const ties=[96,240,432,624,816,960];
export const guideRadius=h=>22+68*(1-h/960)**2;
export function hitsGuide(x,h,z,margin){
  if(h<63-margin || h>963+margin)return false;
  const u=Math.abs(x);
  return (Math.abs(u-10.65)<2.06+margin && z>=-8-margin && z<=4.2+margin)
    || (u<11.3+margin && Math.abs(z+7)<1.06+margin && Math.abs((h-64.2)%24-12)<1.5+margin)
    || (u>10-margin && Math.abs(z+2)<3+margin && ties.some(y=>u<=guideRadius(y)+margin && Math.abs(h-y)<2.6+margin));
}

export function buildGuide(block,brace,detail){
  const gun=0x273340,steel=0x667078,edge=0x919ca1,red=0x9f502c,ochre=0xc69248;
  const cold=0xbdeaff,warm=0xffcf85;
  for(const s of [-1,1]){
    const x=s*10.65;
    for(const z of [-6.2,3.44]){
      block(x,506,z,.68,896,.69,gun);
      for(const k of [-1,1])block(x,506,z+k*.35,1.18,896,.09,steel);
      if(detail){
        block(x-s*.39,506,z,.084,896,.23,edge);
        for(const k of [-1,1])block(x+s*.49,506,z+.53*k,.16,896,.17,k>0?ochre:steel);
      }
    }
    for(const h of ties){
      const span=guideRadius(h)-10.65;
      for(const z of [-4,0]){
        block(x+s*span*.5,h-6.2,z,span,2.4,.72,gun);
        if(detail){
          for(const k of [-1,1])block(x+s*span*.5,h-6.2+k*1.2,z,span,.14,1.06,steel);
          for(let j=0;j<span/4-1;j++)block(x+s*(2+j*4),h-6.2,z,.2,2.6,1,edge);
        }
      }
    }
    for(let i=0;i<75;i++){
      const y=58+i*12,major=i%2===1;
      const z0=major?-6.2:3.44,z1=major?3.44:-6.2;
      brace([x,y,z0],[x,Math.min(954,y+12),z1],.31,steel);
      block(x,y,-1.32,1.35,.65,10.66,major?red:gun);
      block(x,y+.36,-1.32,1.41,.087,10.68,edge);
      if(detail){
        block(x-s*.99,y+.12,-1.4,.89,.35,10.9,gun);
        for(const z of [-5,2]){
          block(x-s*1.13,y-.21,z,1.15,.27,1.15,gun);
          block(x-s*1.13,y-.36,z,.86,.085,.91,major?warm:cold,true);
          block(x-s*1.49,y+.07,z,.07,.16,1.36,major?warm:cold,true);
          for(const dy of [-.56,.56])block(x-s*.57,y+dy,z,.5,.31,.94,steel);
        }
        for(let k=0;k<4;k++)block(x-s*.8,y+6,-2+.3*k,.18,12,.19,k===1?red:steel);
        for(let k=0;k<3;k++)block(x-s*.87,y+1.4+k*4,-1.54,.35,.24,1.44,gun);
        for(let k=-2;k<=2;k++)block(x-s*1.46,y-.13,3.44+k*.18,.09,.35,.14,k%2?gun:ochre);
      }
      if(major && s===1){
        block(0,y,-7,22,1.05,1.22,gun);
        if(detail){
          for(const dy of [-1.04,1.04])block(0,y+dy,-6.38,22,.14,.32,edge);
          for(let k=-10;k<=10;k++)
            brace([k-.5,y-(k%2?1:-1),-6.44],[k+.5,y+(k%2?1:-1),-6.44],.092,steel);
          for(const u of [-8,-4,0,4,8])block(u,y-.31,-6.35,1.28,.095,.09,warm,true);
        }
      }
    }
  }
}
