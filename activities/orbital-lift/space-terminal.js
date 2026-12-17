import {SpaceCar} from './space-car.js';
import {s1Guide} from './guide-frame.js';

// Shared S1 geometry in metres. Origin at car centre, +Z faces the lake;
// the promenade is 6.2 m below the car. Reuse the same parts in both renderers.
export const SpaceTerminal=(()=>{
  function gantry({block,brace,coat,polished,lamps,interlock=lamps,movingSide=()=>{}}){
    const iron=0x2e3641,steel=0x606970,edge=0x90969a,black=0x1c232c;
    const rust=0x995d31,paint=0xd69035,light=0xffdda0;
    const cold=0x93eaff,brass=0xbc8048;
    // Each of the four guide pods rests against a retractable outboard shoe.
    // The yoke and its two rams are a rigid assembly sliding inside fixed sleeves.
    function dock(side,z){
      const at=(x,y,d,w,h,l,color,finish=coat)=>block(side*x,y,z+d,w,h,l,color,finish);
      at(10.22,-1.96,0,1.34,2.36,1.72,iron);
      at(9.61,-1.26,0,.65,1.40,1.54,steel);
      at(9.53,-1.26,0,.19,1.53,1.69,edge,polished);
      for(const y of [-1.64,-.90]){
        brace([9.07*side,y,z],[10.76*side,y,z],.24,steel,true);
        for(const x of [9.07,10.74])brace([x*side,y,z],[(x+.12)*side,y,z],.285,brass,true);
      }
      for(const dz of [-.46,.46]){
        brace([9.6*side,-1.76,z+dz],[8.06*side,-3.68,z+dz],.205,steel);
        brace([9.56*side,-2.87,z+dz],[9.56*side,-1.77,z+dz],.067,rust,true);
      }
      // The green release indication comes on only at the end of the stroke.
      at(9.88,-1.13,.875,.56,.28,.09,black);
      at(9.88,-1.13,.926,.43,.113,.025,0xff9c2b,interlock);
      movingSide(side);
      for(const y of [-1.64,-.90])at(8.61,y,0,1.82,.261,.265,edge);
      at(7.61,-1.26,0,.55,1.28,.89,steel);
      at(7.38,-1.10,0,.18,.51,.63,black);
      at(7.64,-1.26,.46,.44,.97,.065,iron);
      for(const y of [-1.65,-1.30,-.95])at(7.64,y,.51,.41,.126,.066,paint);
      movingSide(0);
    }
    // The apron and two narrow tower feet keep the diagonal path to the
    // arcade open. Cantilever the rear service decks over the pedestrian lane.
    block(0,-9.18,0,17.2,6.08,11.4,iron);
    block(0,-6.14,0,17.2,.12,11.4,steel,polished);
    block(0,-5.04,-4.65,17.1,2.08,1.92,steel);
    for(let j=-8;j<=8;j++){
      block(j,-5.11,-3.62,.84,1.46,.37,black);
      block(j,-4.48,-3.40,.6,.074,.12,light,lamps);
    }
    for(const side of [-1,1]){
      const x=side*10.65;
      block(x,-8.7,.60,2.68,6.87,7.58,steel);
      block(x,-5.25,.60,2.70,.12,7.58,iron);
      block(side*9.02,-8.78,.60,1.02,6.71,7.58,steel);
      block(side*7.68,-5.60,.60,1.78,1.13,6.74,steel);
      for(const z of [-2.30,3.44]){
        block(x,26,z,1.04,64,1.06,steel);
        for(const s of [-1,1])block(x,26,z+s*.54,1.46,64,.14,iron);
        block(x-.40*side,26,z+.64,.093,64,.084,edge,polished);
        for(const y of [-3,5,13,21,29,37,45,53,57]){
          block(x,y,z,1.69,.58,1.59,iron);
          block(x,y+.17,z,1.74,.09,1.62,edge,polished);
          for(const j of [-.53,.53])block(x+j,y-.08,z+.82,.115,.12,.085,rust);
        }
        if(z>0){
          // Two outer channels and an inspection line down the front column.
          for(const d of [-.54,.54])block(x+d,26,4.081,.082,64,.079,edge,polished);
          block(x,26,4.09,.72,64,.072,black);
          for(const d of [-.17,.17])brace([x+d,-5.3,4.19],[x+d,57.25,4.19],.072,d>0?steel:brass,true);
          for(let y=-4;y<57;y+=4)block(x,y,4.235,.64,.11,.12,steel);
        }
      }
      block(x,27.52,-6.2,1.04,60.96,1.05,steel);
      for(const dz of [-.54,.54])block(x,27.52,-6.2+dz,1.46,60.96,.14,iron);
      for(let j=0;j<8;j++){
        const y=j*8-3,rise=j===7?4.9:8;
        block(x,y,-1.35,.64,.54,10.86,iron);
        for(const z of [-6.2,-2.3]){
          const next=z< -4?-2.30:3.44;
          brace([x,y,z],[x,y+rise,next],.4,steel);
          brace([x+.31*side,y+rise,z],[x+.31*side,y,next],.28,iron);
        }
        // Landings, pipe hangers, safety rails and work lights.
        block(x-side*.84,y+.19,-1.35,2.48,.19,10.86,steel);
        block(x-side*2.10,y+.15,-1.35,.09,.36,10.93,black);
        for(const rail of [.73,1.26])block(x-side*2.05,y+rail,-1.35,.046,.048,10.96,rust);
        for(let k=-6.8;k<=4.1;k+=1.55)block(x-side*2.05,y+.73,k,.062,1.18,.062,edge);
        for(const z of [-4.55,1.79]){
          block(x-side*1.88,y-.10,z,.63,.26,1.44,black);
          block(x-side*1.88,y-.24,z,.36,.048,1.17,light,lamps);
          block(x-side*2.22,y-.10,z,.057,.103,.94,light,lamps);
        }
        // Deep I beam edge, inspection access and finite-depth gratings.
        block(x-side*2.13,y+.31,-1.35,.15,.055,10.93,edge,polished);
        for(const z of [-6.2,-2.30,3.44])
          brace([x-side*.46,y-(j===0?.76:1.24),z],[x-side*2.02,y-.02,z],.122,steel);
        if(j<5){
          block(x-side*.83,y+.04,4.12,2.47,.56,.07,black);
          for(let k=0;k<12;k++)block(x-side*(.07+.16*k),y+.05,4.18,.075,.45,.11,steel);
          for(const h of [-.23,.31])block(x-side*.83,y+h,4.20,2.54,.065,.11,edge,polished);
        }
        if(j%2===0){
          block(x+side*.52,y+2.0,-4.75,1.54,3.66,3.51,steel);
          for(let k=0;k<9;k++)block(x+side*.52,y+.5+k*.37,-2.94,1.32,.22,.16,iron);
        }
      }
      for(let i=0;i<5;i++){
        const u=x-side*(.91+.18*(i%2)),z=-2.26+i*.42;
        brace([u,-5,z],[u,57,z],i%2?.081:.138,i===3?rust:edge,true);
        for(let h=-2;h<57;h+=6)block(u,h,z,.37,.19,.36,iron);
      }
      block(x,58.12,3.44,.26,.36,.28,0xff3218,lamps);

      // Dockside machinery and paired pneumatic exhaust flanges.
      for(const z of [-s1Guide.zM,s1Guide.zM]){
        dock(side,z);
        const u=side*s1Guide.xM;
        brace([u,-6.10,z],[u,-3.3,z],.75,steel,true);
        for(let i=0;i<4;i++)brace([u,-4.1+i*.24,z],[u,-4.01+i*.24,z],.91,i===3?paint:iron,true);
        block(side*8.31,-3.87,z,3.37,.62,1.24,iron);
        for(const dx of [-.71,.71])brace([u+dx,-5.90,z],[u+dx,-4.08,z],.085,edge,true);
        // Recessed anchor collar, mounting ribs and the return hose on its back.
        for(let j=0;j<10;j++){
          const a=j*Math.PI/5;
          block(u+Math.cos(a)*.80,-3.245,z+Math.sin(a)*.80,.09,.14,.09,edge,polished);
        }
        for(const dx of [-.34,.34]){
          brace([u+dx,-5.54,z+.76],[u+dx,-4.04,z+.76],.055,brass,true);
          brace([u+dx,-4.03,z+.76],[u+dx,-4.03,z+.42],.058,steel,true);
        }
        block(u,-4.77,z+.77,.94,.12,.15,edge,polished);
      }
      for(const z of [3.35,-3.35]){
        block(side*6.54,-5.41,z,3.45,1.38,1.22,iron);
        block(side*6.54,-4.68,z,3.58,.15,1.38,steel,polished);
        for(let j=0;j<7;j++)block(side*6.54,-5.83+j*.135,z+Math.sign(z)*.65,3.20,.064,.12,black);
        if(z>0){
          for(let j=-3;j<=3;j++)block(side*6.54+j*.50,-5.41,z+.72,.06,1.21,.078,steel);
          block(side*6.54,-4.74,z+.65,2.96,.079,.11,brass);
          for(const dx of [-1.45,1.45])block(side*6.54+dx,-4.70,z+.72,.165,.072,.075,light,lamps);
        }
      }
    }

    // The rear spans become sparse above the transfer floor so the city opens up.
    for(const y of [-3,3.7,12.5,29,55]){
      for(const z of [-6.2,-4.35]){
        block(0,y,z,22.20,.61,.43,iron);
        block(0,y-.26,z,22.20,.095,.64,edge,polished);
        block(0,y+1.79,z,22.20,.26,.35,steel);
        for(let j=0;j<16;j++){
          const x=(j-8)*1.33;
          brace([x,y+(j%2)*1.79,z],[x+1.33,y+1.79-(j%2)*1.79,z],.138,steel);
        }
      }
      block(0,y+.33,-5.3,22.30,.15,2.43,steel);
      for(let j=-10;j<=10;j++){
        block(j,y-.20,-5.31,.123,.18,1.87,black);
        if(j%4===0)block(j,y-.17,-4.09,.96,.082,.14,light,lamps);
      }
      for(const s of [-1,1])brace([-10.65,y-.46,-4.9+s*.33],[10.65,y-.46,-4.9+s*.33],.088,rust,true);
      // A cable tray underneath each crosswalk with slotted support cleats.
      for(const z of [-5.92,-5.67])brace([-10.65,y-.45,z],[10.65,y-.45,z],.102,edge,true);
      for(let j=-9;j<=9;j+=2){
        block(j,y-.57,-5.26,.09,.086,1.94,iron);
        for(const z of [-6.14,-4.36])block(j,y-.44,z,.092,.42,.096,steel);
        block(j,y+.12,-4.04,.21,.63,.164,steel);
      }
    }
    // Offset the service ladder to the rear so it reads in the gaps between spans.
    for(const x of [7.41,8.04])block(x,13.72,-3.82,.069,34.5,.069,edge,polished);
    for(let i=0;i<86;i++)block(7.725,-3.10+i*.398,-3.82,.64,.056,.056,steel);

    // Recessed transfer lobby. Keep all equipment below the sightline to
    // the undercarriage for the low departure shot.
    block(0,-4.93,.47,9.04,2.27,6.2,steel);
    block(0,-3.78,.47,9.14,.18,6.38,iron);
    block(0,-3.77,4.56,4.72,.24,2.16,iron);
    block(0,-3.75,5.55,4.84,.32,.23,steel);
    // Paint the gate number into the centre of the light bar. The recessed
    // black plate remains legible in both the plaza and the tracking shot.
    block(0,-3.75,5.668,1.16,.303,.02,black);
    const initial=[[-.205,.05,.043,.10],[-.13,0,.18,.038],[-.055,-.05,.043,.10]];
    for(const [x,h,w,d] of [...initial,[-.13,.095,.18,.038],
      [-.13,-.095,.18,.038],[.13,0,.044,.212],[.097,.092,.107,.038],[.13,-.095,.164,.038]])
      block(x,-3.75+h,5.689,w,d,.018,0xf0ead3,polished);
    block(0,-4.98,3.65,2.53,2.13,.17,black);
    for(let j=0;j<6;j++)block(0,-6.051,3.88+j*.31,3.46,.044,.294,edge,polished);
    for(const z of [4.14,4.78,5.45])block(0,-3.91,z,3.54,.071,.075,light,lamps);
    for(const side of [-1,1]){
      block(1.405*side,-3.73,5.68,1.46,.088,.03,light,lamps);
      for(const h of [-.054,.054])for(const dx of [-.10,.10]){
        const u=side*.391;
        brace([u+dx*.56,-3.75+h-.054,5.685],[u,-3.75+h+.02,5.685],.024,edge);
      }
      block(.52*side,-5.04,3.76,.99,2.02,.09,steel);
      block(.52*side,-4.68,3.83,.63,.89,.08,iron);
      block(.52*side,-4.65,3.88,.55,.74,.024,light,lamps);
      block(.52*side,-5.38,3.815,.97,.083,.02,paint);
      for(let i=0;i<4;i++)block(.52*side,-5.60-i*.084,3.824,.64,.039,.039,iron);
      block(.92*side,-5.12,3.85,.064,.38,.066,edge,polished);
      block(1.12*side,-5.01,3.79,.062,2.01,.055,cold,lamps);
      for(const z of [4.14,4.78,5.45]){
        block(1.82*side,-5.06,z,.27,2.22,.18,steel);
        block(1.69*side,-5.06,z,.056,2.10,.11,light,lamps);
      }
      block(1.79*side,-5.67,4.52,.18,.69,1.88,iron);
      brace([1.61*side,-5.07,3.81],[1.61*side,-5.07,5.46],.042,edge,true);
      block(1.48*side,-6.019,4.72,.052,.016,1.8,paint);
      block(2.13*side,-5.04,5.35,.5,2.26,.52,iron);
      block(2.13*side,-4.12,5.61,.36,.09,.074,0xff9c2b,interlock);
      for(const dx of [-.206,.206])block(2.13*side+dx,-5.02,5.63,.05,2.02,.044,steel,polished);
      block(2.13*side,-4.67,5.63,.39,.52,.04,black);
      block(2.13*side,-4.66,5.66,.30,.37,.025,0x31677c,lamps);
      for(let i=0;i<4;i++)block(2.13*side,-4.55-i*.07,5.68,.21,.019,.01,cold,lamps);
      for(let i=0;i<3;i++)block(2.13*side,-5.81+i*.12,5.63,.41,.055,.08,edge,polished);
      block(3.4*side,-5.05,3.63,1.91,1.95,.11,iron);
      for(let j=0;j<9;j++)block(3.4*side,-5.74+j*.153,3.73,1.7,.09,.14,steel);
      for(let j=-2;j<=2;j++)block(3.4*side+j*.355,-5.13,3.82,.037,1.47,.06,black);
      for(const dx of [-.82,.82])block(3.4*side+dx,-5.13,3.82,.063,1.47,.08,edge,polished);
      block(3.4*side,-4.23,3.73,1.60,.062,.09,cold,lamps);
      // Contrasting safety sill, pipe rail and small gate-side markers.
      block(5.43*side,-5.98,5.35,5.88,.21,.48,black);
      for(let j=0;j<18;j++){
        const u=side*(2.59+j*.319);
        brace([u,-5.87,5.15],[u+side*.18,-5.87,5.55],.12,paint);
      }
      for(let j=0;j<6;j++)block((2.80+j*1.03)*side,-5.44,5.08,.081,1.21,.081,steel);
      for(const h of [-5.37,-4.85])brace([side*2.8,h,5.08],[side*7.95,h,5.08],.044,paint,true);
      for(const j of [0,1]){
        const u=(8.61+j*2.94)*side;
        block(u,-5.51,4.06,.24,1.18,.24,iron);
        block(u,-5.16,4.06,.26,.19,.26,paint);
        block(u,-4.90,4.06,.26,.074,.26,light,lamps);
      }
    }
  }

  function build(mesh,[x,z],floor,yaw,parkedCar=mesh){
    const c=Math.cos(yaw),s=Math.sin(yaw),carHeight=floor+6.2;
    const point=(u,h,v)=>[x+s*u+c*v,carHeight+h,z-c*u+s*v];
    const coat=29,polished=28,lamps=7;
    function block(u,h,v,w,height,d,color,material=coat){
      mesh.box(...point(u,h-height*.5,v),w,height,d,color,material,yaw-Math.PI/2);
    }
    function brace(a,b,width,color,round=false){
      mesh.beam(point(...a),point(...b),round?width:width/Math.SQRT2,color,round?9:4,1,polished);
    }
    gantry({block,brace,coat,polished,lamps});
    SpaceCar.build(parkedCar,[x,z],carHeight,yaw);
  }
  return {build,gantry};
})();
