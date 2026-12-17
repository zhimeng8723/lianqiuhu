import {createHostileBuilder} from './hostile-geometry.js';

const AIRFRAMES={
  single:{name:'赤隼截击机',color:0x793943,accent:0xff5365,style:'single-shot'},
  multi:{name:'棘翼散射机',color:0x784338,accent:0xff7954,style:'three-way-spread'},
  cannon:{name:'重锤炮艇',color:0x665040,accent:0xffb24f,style:'heavy-explosive'},
};
const mirrored=(points,side)=>points.map(([x,z])=>[side*x,z]);

/** Weapon silhouettes communicate the existing single, fan and explosive attacks. */
export function createEnemyAirframe(THREE,kind='single') {
  if(!AIRFRAMES[kind])kind='single';
  const spec=AIRFRAMES[kind];
  const b=createHostileBuilder(THREE,{name:spec.name,type:kind,color:spec.color,accent:spec.accent});
  const {root,mat,box,tube,panel,loft,engine,port}=b;
  root.name=`enemy-airframe-${kind}`;
  Object.assign(root.userData,{enemyKind:kind,airframeName:spec.name,hostileAirframe:true,canonicalAxes:true,attackStyle:spec.style});

  function gun(name,x,y,front,radius=1,length=12,heavy=false) {
    tube(`${name}-housing`,radius*1.55,length*.62,mat.dark,x,y,front-length*.68);
    tube(`${name}-barrel`,radius,length,mat.metal,x,y,front-length*.5);
    tube(`${name}-bore`,radius*.67,.3,mat.dark,x,y,front+.05);
    port(name,x,y,front+.24,heavy?'bomb':'bullet');
  }
  function fin(name,x,y,z,width,height,side) {
    const mesh=box(name,.65,height,width,mat.skin,x,y+height*.5,z);
    mesh.rotation.z=-side*.24;
  }
  function insignia(x,y,z,side) {
    const stripe=box('hostile-identification',2.4,.18,5,mat.accent,x,y,z);
    stripe.rotation.y=side*.22;
  }

  if(kind==='single') {
    // A needle nose and close-set engines read as a nimble pursuit craft.
    loft('interceptor-fuselage',[[30,.18,.3,-.3],[22,2.3,1.6,-1.4],[7,4.8,2.6,-2.5],[-14,4.5,2.4,-2.2],[-27,2.4,1.25,-1.5]],mat.hull);
    loft('canopy-coaming',[[17,.3,2.1,1.5],[12,2.6,3.1,2],[2,2.6,3.1,2],[-2,.8,2.6,1.9]],mat.dark);
    loft('canopy-glass',[[16,.15,2.5,2.1],[10,2.05,4.9,2.8],[3,2.1,4.6,2.8],[-1,.5,2.9,2.4]],mat.glass);
    box('canopy-divider',.28,.24,9,mat.metal,0,4.78,7);
    gun('single-cannon',0,-1.2,33.5,.9,15);
    box('dorsal-red-keel',1,.22,15,mat.accent,0,2.9,-13);
    for(const side of [-1,1]) {
      const wing=mirrored([[3,9],[9,1],[19,-18],[13,-21],[5,-15]],side);
      panel('swept-wing-frame',wing,-.3,1.4,mat.dark);
      panel('swept-wing-skin',mirrored([[4,7],[8.4,0],[17.9,-17.4],[12.9,-19.4],[5.3,-14.5]],side),.16,.55,mat.hull);
      panel('swept-wing-accent',mirrored([[8.4,-1],[10.2,-3],[17.6,-17.2],[15,-17.4]],side),.76,.17,mat.accent);
      loft('intake-shoulder',[[1,1.7,1.9,-1.8],[-7,2.7,2.1,-2],[-20,2,1.5,-1.5]],mat.skin,side*5.8);
      box('dark-air-intake',3.1,2.4,1.1,mat.dark,side*5.8,.05,1.4);
      engine('interceptor-engine',side*5.8,-.15,-25,2.2,8);
      fin('interceptor-tail-fin',side*5.8,1.4,-21,8.5,5,side);
      panel('rear-stabilizer',mirrored([[4,-20],[9,-24],[11,-28],[4,-26]],side),.3,.7,mat.skin);
      insignia(side*10.1,.85,-8,side);
    }
  } else if(kind==='multi') {
    // Three prominent, separated barrels mirror the three-projectile fan.
    loft('spread-central-body',[[26,.3,.5,-.6],[16,4,2.4,-1.9],[0,7.3,3.2,-2.6],[-20,6,2.2,-2.4],[-29,3.6,1,-1.3]],mat.hull);
    loft('spread-canopy-base',[[15,.5,2.8,1.9],[9,3.4,3.9,2.6],[0,3.6,3.9,2.8],[-5,1.6,3.4,2.6]],mat.dark);
    loft('spread-canopy',[[14,.2,3.2,2.7],[8,2.7,5.2,3.1],[1,2.8,5,3.1],[-4,1.1,3.8,3]],mat.glass);
    box('spread-central-bus',2.3,.3,18,mat.skin,0,3.4,-15);
    gun('fan-central-cannon',0,-1,31,1,14);
    for(const side of [-1,1]) {
      const wing=mirrored([[5,13],[17,11],[31,-6],[30,-13],[17,-11],[7,-23]],side);
      panel('broad-wing-frame',wing,-.4,1.8,mat.dark);
      panel('broad-wing-armor',mirrored([[6,12],[16.4,9.8],[29.8,-6.4],[28.6,-11.4],[16.7,-9.8],[7.4,-21]],side),.32,.7,mat.hull);
      panel('wing-chevron',mirrored([[12,8.8],[15.6,8],[27.5,-4.7],[25.9,-5.4]],side),1.1,.2,mat.accent);
      loft('fan-gun-nacelle',[[20,.6,.9,-1.6],[12,3,1.7,-2.6],[-7,3.6,2,-2.9],[-20,2,1.2,-1.6]],mat.skin,side*16);
      gun('fan-wing-cannon',side*16,-.8,27.5,1.1,15);
      box('gun-feed-band',4.5,.5,5.7,mat.metal,side*16,2.35,2);
      engine('spread-engine',side*8.8,-.5,-25,2.75,8.4);
      fin('spread-tail-fin',side*8.8,2,-19,8,4.7,side);
      insignia(side*22.7,1.22,-4,side);
    }
  } else {
    // Armored twin hulls cradle one oversize bomb cannon, with visible magazines.
    loft('gunship-central-keel',[[19,.7,.5,-2],[12,5,2.8,-3],[-3,7.5,3.2,-3.6],[-23,6,2.4,-3.4],[-29,2,1,-2]],mat.dark);
    box('heavy-breech',7.4,6.3,13,mat.hull,0,-.2,8);
    gun('heavy-bomb-cannon',0,-1.2,34.5,2.2,24,true);
    tube('heavy-muzzle-brace',3,2.4,mat.skin,0,-1.2,32);
    box('breech-sight',1.4,1.2,10,mat.accent,0,3.5,11);
    loft('armored-bridge',[[3,.8,3.7,2.5],[-3,4.4,5.2,3],[-14,4.6,5.2,3],[-19,2.5,4.2,2.7]],mat.hull);
    box('bridge-window',6.9,1,1.2,mat.glass,0,4.8,-2.7);
    box('bridge-window-frame',.6,1.6,1.5,mat.metal,0,4.8,-2.6);
    for(const side of [-1,1]) {
      loft('armored-sponson',[[22,1.3,.8,-2.4],[14,4.1,3.5,-3.5],[-17,4.5,3.5,-3.6],[-29,3,1.4,-2.4]],mat.hull,side*10);
      loft('sponson-dorsal-plate',[[16,2.8,3.9,3.3],[-15,3.3,4,3.3],[-22,2.4,2.6,2]],mat.skin,side*10);
      panel('stub-wing-frame',mirrored([[12,5],[23,-5],[22,-16],[13,-18]],side),-.1,2.6,mat.dark);
      panel('stub-wing-armor',mirrored([[13,3],[21.8,-5.5],[20.8,-14],[13.3,-16]],side),.35,1.05,mat.hull);
      box('ordnance-magazine',4.8,4.3,10.5,mat.skin,side*9.7,-1.8,9.3);
      for(const z of [6.2,11.5])box('magazine-clamp',5.1,.5,1,mat.metal,side*9.7,.55,z);
      box('heavy-hazard-band',1.2,.2,17,mat.accent,side*10,4.18,-1);
      box('forward-intake',4.7,2.4,1.2,mat.dark,side*10,-.4,21.1);
      engine('gunship-engine',side*10,-.5,-28,3.1,8);
      fin('gunship-tail-fin',side*10,2.6,-21,8,5.5,side);
      insignia(side*18.4,1.53,-8,side);
    }
  }
  return b.finish();
}
