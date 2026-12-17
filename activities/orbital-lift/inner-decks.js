import {radiusM as R,bearingM,tau,spokes,eyeM,accents} from './wheel.js';

const ink=0x0c1928,steel=0x536779,white=0xc8d7df,copper=0xcf8245,
  ice=0xd2f6ff,mint=0x66f8ce,amber=0xffbf64,both=[-1,1];

// The core and pressure tunnel are aligned with the active spoke. The
// centre of the blue reticle is the actual rotor axis at eye height.
export function buildCore({box,beam}){
  const floor=R-eyeM;
  for(const s of both){
    box(s*5.16,R,0,.36,5.7,12.5,ink);
    if(s>0)box(0,R,6.16,10.5,5.7,.36,ink);
    else for(const t of both){
      // Leave the full pressure-lock bore clear behind the sliding leaves.
      box(t*3.49,R,-6.16,3.52,5.7,.36,ink);
      box(0,R+t*2.28,-6.16,3.5,1.15,.36,steel);
      box(t*2.48,R,-5.92,1.42,5.42,.26,steel);
      box(t*2.48,R,-5.73,1.28,4.93,.17,white);
      box(t*2.48,R+.23,-5.59,.98,2.48,.13,ink);
      for(let i=0;i<6;i++)box(t*2.48,R-.38+i*.24,-5.51,.59,.048,.055,i===3?amber:mint,true);
    }
    for(let i=-2;i<=2;i++){
      box(s*4.93,R,i*2.32,.23,5.35,2.29,white);
      box(s*4.76,R+.35,i*2.32,.17,3.18,1.96,steel);
      for(let j=0;j<5;j++)box(s*4.64,R-.52+.45*j,i*2.32,.13,.27,1.64,j%2?ink:0x29465b);
      box(s*4.56,R+1.63,i*2.32,.09,.09,1.63,i%2?ice:mint,true);
      if(s<0 && Math.abs(i)<2)continue;
      const x=i*1.94;
      box(x,R,s*5.97,1.9,5.4,.22,steel);
      box(x,R,s*5.79,1.78,4.9,.17,white);
      box(x,R+.26,s*5.67,1.52,2.21,.12,ink);
      for(let j=0;j<6;j++){
        const width=.34+1.05*Math.cos(i*6+j*2)**2;
        box(x-.62+width/2,R-.4+j*.24,s*5.59,width,.052,.044,j===4?amber:mint,true);
      }
      for(const t of both)box(x+t*.78,R+.22,s*5.58,.067,3.7,.11,copper);
    }
    for(const t of both){
      box(t*4.34,R,s*5.47,.63,5.62,.68,copper);
      box(t*4.02,R,s*5.11,.1,4.02,.1,ice,true);
      beam([t*4.49,R+1.9,s*5.2],[t*3.5,R+2.73,s*5.2],.28,steel);
    }
    box(s*4.42,R-.45,0,.11,.11,10.64,amber,true);
    box(0,floor-.11,s*4.59,10.25,.22,3.27,steel);
    box(s*4.04,floor-.11,0,2.11,.22,6,steel);
    box(s*3.07,floor+.016,0,.11,.038,6.16,mint,true);
    box(0,floor+.016,s*3.07,6.16,.038,.11,mint,true);
  }
  box(0,R+2.95,0,10.3,.3,12.4,ink);
  for(let i=0;i<48;i++){
    const a=tau*i/48;
    for(const r of [1.4,2.8,3.8]){
      box(Math.sin(a)*r,R+2.74,Math.cos(a)*r,r*.123,.11,.19,i%6?ice:copper,true,0,a);
    }
  }
  // Recessed guideways, compression rings and alternating inspection bays.
  const length=bearingM-eyeM-3;
  for(const s of both){
    const y=floor-length/2;
    box(s*3.33,y,0,.34,length,6.74,steel);
    box(0,y,s*3.33,6.74,length,.34,steel);
    for(const t of both){
      box(s*2.85,y,t*2.85,.34,length,.34,ink);
      box(s*2.71,y,t*2.71,.062,length,.062,mint,true);
    }
    for(let j=0;j<12;j++){
      const h=floor-length*(j+.5)/12;
      for(const swap of both){
        const part=(x,z,w,d,b,c,lit=false)=>swap<0?box(x,h,s*z,w,b,d,c,lit):box(s*z,h,x,d,b,w,c,lit);
        part(0,3.12,5.54,.16,3.49,j%3?white:copper);
        part(0,3,4.19,.12,2.97,ink);
        part(0,2.92,3.91,.09,2.61,steel);
        for(const t of both)part(t*1.64,2.84,.18,.085,2.1,j%3?ice:amber,true);
      }
    }
  }
}

// The walkable pressure rings pass through all eight shafts. At each
// crossing keep a separate retractable insert, never a solid disk in a lift.
export function buildRing(r,n,frame,setGroup){
  const inner=r===bearingM,count=inner?12:32,step=tau/(count*spokes);
  const tint=inner?amber:mint,h=R-r,w=2*r*Math.tan(step/2),angle=n*tau/spokes;
  for(let i=-count/2;i<count/2;i++){
    const {box,beam}=frame(angle+(i+.5)*step);
    const hatch=Math.abs(i+.5)*step*r<3;
    setGroup(hatch);
    box(0,h-.23,0,w+.04,.39,7.26,ink);
    box(0,h+5.34,0,w+.04,.28,7.36,steel);
    for(const s of both){
      box(0,h-.052,s*1.71,w-.021,.1,3.39,inner?0x435164:0x355860);
      box(0,h+.012,s*1.88,w-.15,.023,.081,hatch?accents[n]:tint,true);
      box(0,h+5.12,s*1.92,w-.19,.12,.41,ice,true);
      box(0,h+5.06,s*1.61,w,.19,.09,ink);
      if(hatch)box(0,h+.016,s*.72,.16,.028,1.22,accents[n],true);
    }
    setGroup(false);
    for(const s of both){
      box(0,h+.37,s*3.4,w+.03,.77,.42,steel);
      box(0,h+4.76,s*3.4,w+.03,1.08,.4,ink);
      box(0,h+.83,s*3.32,w,.15,.36,white);
      box(0,h+1.1,s*3.17,w,.081,.11,copper);
      box(0,h+4.29,s*3.13,w-.21,.086,.14,tint,true);
      box(-w/2,h+2.53,s*3.36,.24,5.34,.39,white);
      if(hatch)continue;
      beam([-w/2,4.14+h,s*3.22],[-w/2,h+5.2,s*2.32],.23,steel);
      if(inner){
        for(const t of both){
          box(t*.58,h+2.58,s*3.52,1.11,3.22,.81,ink);
          box(t*.58,h+2.59,s*3.05,1.03,3.13,.14,white);
          for(let k=0;k<6;k++)box(t*.58,h+1.49+k*.23,s*2.96,.77,.125,.073,steel);
          box(t*.58,h+3.4,s*2.96,.79,.31,.09,ink);
          box(t*.58,h+3.4,s*2.9,.55,.061,.041,(i+t)%3?amber:mint,true);
        }
      }else{
        for(const y of [1.51,3.84]){
          box(0,h+y,s*3.47,w+.05,.42,.5,steel);
          box(0,h+y,s*3.2,w-.11,.095,.09,mint,true);
          box(0,h+y,s*3.4,.19,.65,.84,copper);
        }
        if(i%4===0){
          box(0,h+2.65,s*3.4,1.87,1.87,.66,white);
          box(0,h+2.65,s*3.04,1.64,1.59,.14,ink);
          for(let k=-3;k<=3;k++)box(k*.19,h+2.58,s*2.95,.079,.94-.18*Math.cos(k+i),.08,mint,true);
        }
      }
    }
  }
}
