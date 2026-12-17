import {createHostileBuilder} from './hostile-geometry.js';

const SPECS={
  cannons:{name:'多炮统领',color:0x672c37,accent:0xff875b},
  laser:{name:'激光裁决者',color:0x472c50,accent:0xf36be5},
  carrier:{name:'航空母舰母巢',color:0x4c3037,accent:0xff704f},
  mothership:{name:'虚空君主',color:0x343c48,accent:0xff302c},
};

/** Hostile capital craft share +Z forward / +Y up with their physical weapon ports. */
export function createHostileBoss(THREE,kind='cannons'){
  if(!SPECS[kind])throw new RangeError(`Unknown hostile boss: ${kind}`);
  const spec=SPECS[kind];
  const b=createHostileBuilder(THREE,{name:`hostile-boss-${kind}`,type:'boss',color:spec.color,accent:spec.accent});
  const {root,mat,part,box,tube,panel,loft,engine,port}=b;
  Object.assign(root.userData,{hostileAirframe:true,bossKind:kind,airframeName:spec.name,attackStyle:kind==='cannons'?'seven-cannon-fan':kind==='laser'?'three-laser-lances':kind==='carrier'?'fighter-carrier':'fortress-siege',bossParts:[]});
  const torus=(name,radius,tubeRadius,material,x,y,z)=>part(name,new THREE.TorusGeometry(radius,tubeRadius,6,40),material,x,y,z);
  const lens=(name,radius,material,x,y,z)=>{
    const mesh=part(name,new THREE.SphereGeometry(radius,24,12),material,x,y,z);mesh.scale.z=.23;return mesh;
  };
  function hardpoint(id,x,y,z,radius,role='weapon'){
    const group=new THREE.Group();group.name=`${kind}-${id}`;group.position.set(x,y,z);
    group.userData={bossPart:id,bossHitRadius:radius,bossPartRole:role};root.add(group);
    root.userData.bossParts.push({id,nodeName:group.name,role,radius});
    return group;
  }
  function attachTo(group,objects){
    for(const object of objects){object.position.sub(group.position);object.userData.bossPart=group.userData.bossPart;group.add(object);}
  }
  function gun(name,x,y,z,radius=1.8,length=12,assembly=null){
    const parts=[
      box(`${name}-turret`,radius*3.3,radius*2.1,7,mat.hull,x,y,z-length*.5-2),
      tube(`${name}-mantlet`,radius*1.45,3,mat.metal,x,y,z-length+1.5),
      tube(`${name}-barrel`,radius,length,mat.dark,x,y,z-length*.5),
      torus(`${name}-muzzle-rim`,radius,.34,mat.metal,x,y,z),
      lens(`${name}-muzzle-core`,radius*.7,mat.glow,x,y,z+.12),
      port(name,x,y,z+.8,'bullet'),
    ];
    if(assembly)for(const object of parts){
      object.position.sub(assembly.position);object.userData.bossPart=assembly.userData.bossPart;assembly.add(object);
    }
  }
  function bridge(z=0,y=5){
    loft('command-coaming',[[z+10,1.4,y+1,y-1],[z+6,5.5,y+3,y],[z-7,5.8,y+3,y],[z-11,2.5,y+1,y-1]],mat.dark);
    loft('command-glass',[[z+8,.8,y+2,y+1],[z+4,4.5,y+4,y+2],[z-5,4.8,y+4,y+2],[z-9,2,y+2,y+1]],mat.glass);
    box('command-crest',1.1,.5,14,mat.accent,0,y+4.4,z-1);
  }
  function ventPair(x,y,z){
    for(const side of [-1,1])box('armored-cooling-vent',3.8,.45,8,mat.dark,side*x,y,z);
  }

  if(kind==='cannons'){
    loft('armored-command-keel',[[37,1,1,-2],[26,9,5,-4],[2,13,6,-5],[-25,11,4,-5],[-37,5,1,-2]],mat.hull);
    loft('ventral-armor-keel',[[24,4,-3,-6],[-6,8,-4,-8],[-31,4,-3,-6]],mat.dark);
    bridge(-8,6);
    for(const side of [-1,1]){
      loft('heavy-shoulder',[[29,5,4,-3],[17,12,6,-5],[-19,11,4,-5],[-31,5,1,-3]],mat.hull,side*27);
      panel('swept-armor-shoulder',[[side*9,22],[side*39,20],[side*47,-13],[side*31,-26],[side*9,-22]],1,3,mat.skin);
      for(const z of [-17,-5,7])box('shoulder-reactive-armor',10,1.8,8.5,mat.metal,side*27,6,z);
      box('shoulder-hostile-stripe',2,.3,23,mat.accent,side*37,4.1,-2);
      box('lower-magazine',14,4.5,19,mat.dark,side*24,-6,-5);
      const fin=box('stern-stabilizer',1.8,10,13,mat.skin,side*34,7,-25);fin.rotation.z=-side*.2;
      engine('heavy-thruster',side*24,0,-33,3.5,10);
      engine('keel-thruster',side*8,-1,-34,2.6,9);
    }
    const cannonParts={};
    for(const [id,x,z]of [['left',-24,33],['right',24,33],['core',0,43]]){
      const assembly=hardpoint(id,x,1,z,id==='core'?8.5:10,id==='core'?'core':'weapon');cannonParts[id]=assembly;
      // These sockets remain on the hull when a destroyed battery is hidden.
      box(`${id}-cannon-scar`,id==='core'?10:27,id==='core'?8:5,2.2,mat.dark,x,1,id==='core'?38.5:25);
    }
    for(const [index,x]of [-36,-24,-12,0,12,24,36].entries()){
      const z=42-Math.abs(x)*.27,y=index%2?2:0;
      gun(`fan-cannon-${index+1}`,x,y,z,Math.abs(x)<13?2.05:1.7,14,cannonParts[x<0?'left':x>0?'right':'core']);
    }
    const coreRing=torus('exposed-reactor-rim',4.1,.65,mat.metal,0,1,42.6),coreHeart=lens('exposed-reactor-heart',3.2,mat.glow,0,1,43.1);
    for(const object of [coreRing,coreHeart]){object.position.sub(cannonParts.core.position);object.userData.bossPart='core';cannonParts.core.add(object);}
    ventPair(15,6,-14);
    box('dorsal-targeting-array',12,1.6,5,mat.dark,0,7,16);
    box('targeting-red-slit',8,.6,.3,mat.glow,0,7.2,18.7);
  }else if(kind==='laser'){
    loft('lance-command-spine',[[31,.3,1,-1],[17,7,3,-3],[-9,9,5,-4],[-35,5,2,-3],[-43,2,0,-1]],mat.hull);
    loft('ventral-reactor-keel',[[12,3,-2,-5],[-18,6,-3,-7],[-34,3,-2,-5]],mat.dark);
    panel('tri-lance-cross-brace',[[-42,-11],[-30,5],[30,5],[42,-11],[24,-23],[-24,-23]],.4,4.5,mat.dark);
    bridge(-21,5);
    for(const [index,x]of [-28,0,28].entries()){
      const z=index===1?43:34;
      loft('laser-lance-fuselage',[[z,3.4,3,-2],[z-9,6,5,-3],[-19,7,3,-4],[-31,3,1,-2]],mat.hull,x);
      tube('laser-resonator-housing',4.6,16,mat.dark,x,1.1,z-5);
      for(const offset of [-7,-2,3])torus('laser-resonator-coil',4.7,.5,mat.metal,x,1.1,z+offset-5);
      torus('laser-projector-rim',4.5,.75,mat.skin,x,1.1,z+3.1);
      lens('laser-focus-lens',3.65,mat.glow,x,1.1,z+3.5);
      lens('laser-focus-heart',1.6,mat.accent,x,1.1,z+4.3);
      box('laser-coolant-channel',.8,.4,25,mat.accent,x,5.1,z-18);
      for(const side of [-1,1]){
        const blade=panel('lance-projector-blade',[[x+side*4,z+6],[x+side*7,z+1],[x+side*7,z-12],[x+side*4,z-18]],3,1.5,mat.skin);
        blade.userData.weaponHousing='laser';
        box('resonator-cooling-sink',1.3,2.8,12,mat.dark,x+side*5.6,4.7,z-18);
      }
      port(`laser-lance-${index+1}`,x,1.1,z+5,'laser');
      engine('lance-thruster',x,0,-32,3,8);
    }
    for(const side of [-1,1]){
      panel('forked-swept-wing',[[side*7,-8],[side*37,-3],[side*46,-25],[side*25,-34],[side*8,-23]],-.8,1.8,mat.skin);
      box('wing-power-spine',2,.5,18,mat.accent,side*35,1.2,-19);
      const fin=box('rear-phase-fin',1.2,12,11,mat.hull,side*15,8,-30);fin.rotation.z=-side*.3;
    }
    ventPair(11,5,-13);
  }else if(kind==='mothership'){
    loft('fortress-keel',[[44,6,8,-9],[30,19,13,-13],[-20,22,12,-14],[-44,10,5,-8]],mat.hull);
    loft('fortress-ventral-keel',[[28,10,-8,-17],[-12,14,-12,-21],[-35,7,-8,-16]],mat.dark);
    bridge(-15,16);
    for(const side of [-1,1]){
      panel('fortress-swept-arm',[[side*13,32],[side*69,21],[side*76,-7],[side*56,-33],[side*13,-25]],5,7,mat.skin);
      loft('fortress-armored-battery',[[34,6,4,-6],[20,14,9,-10],[-24,13,5,-9],[-38,5,1,-5]],mat.hull,side*48);
      box('fortress-arm-red-power-bus',1.1,.5,39,mat.accent,side*56,10,-2);
      for(const z of [-25,-11,3,17]){
        box('fortress-arm-armor',19,1.4,8,mat.metal,side*47,10,z);
        box('fortress-arm-light',7,.6,.6,mat.glow,side*47,11,z+3.3);
      }
      for(const column of [-1,0,1])for(const row of [-1,0,1]){
        box('fortress-frontal-armor',3.7,2.6,1.7,mat.metal,side*48+column*3.8,row*3.1,32);
        box('fortress-frontal-recess',2.7,.55,.3,mat.dark,side*48+column*3.8,row*3.1+.65,33);
        if(row===0)box('fortress-frontal-power-seam',2.3,.2,.25,mat.glow,side*48+column*3.8,row*3.1-.65,33.05);
      }
      for(const [x,height,z]of [[24,27,-26],[41,19,-21],[62,12,-15]]){
        box('fortress-spire-base',8,4,9,mat.dark,side*x,10,z);
        box('fortress-spire',3,height,5,mat.hull,side*x,10+height*.5,z);
        box('fortress-spire-beacon',.5,height*.65,.5,mat.glow,side*x,10+height*.5,z+2.7);
      }
      engine('fortress-reactor-thruster',side*37,-2,-38,4,10);
      engine('fortress-reactor-thruster',side*55,-3,-33,3,9);
      box('fortress-ventral-hangar',20,5,24,mat.dark,side*31,-13,-8);
    }
    const core=hardpoint('core',0,0,47,11,'core');
    const coreObjects=[torus('mothership-reactor-armor',13.5,2.7,mat.dark,0,0,43),torus('mothership-reactor-rim',11.8,1,mat.metal,0,0,46),torus('mothership-reactor-field',9.3,.55,mat.glow,0,0,47),lens('mothership-reactor-heart',7.8,mat.glow,0,0,47.4)];
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4,x=Math.cos(angle)*11,y=Math.sin(angle)*11;
      const brace=box('reactor-locking-brace',2.7,5,3,mat.hull,x,y,46);brace.rotation.z=angle-Math.PI/2;coreObjects.push(brace);
    }
    attachTo(core,coreObjects);
    for(const [index,[x,y,z]]of [[-53,-4,37],[53,-4,37],[-27,17,29],[27,17,29]].entries()){
      const id=`weapon-${index+1}`,group=hardpoint(id,x,y,z,8.5);
      box(`${id}-scar`,15,8,2,mat.dark,x,y,z-5);
      if(index<2)gun(`${id}-siege-cannon`,x,y,z,2.8,17,group);
      else{
        attachTo(group,[tube(`${id}-laser-housing`,4.2,13,mat.dark,x,y,z-5),torus(`${id}-laser-ring`,4.5,.8,mat.metal,x,y,z+1.5),lens(`${id}-laser-heart`,3.3,mat.glow,x,y,z+2),port(`${id}-laser`,x,y,z+2.5,'laser')]);
      }
    }
  }else{
    loft('carrier-central-hull',[[37,5,2,-3],[27,12,4,-5],[-23,14,4,-7],[-41,8,1,-4]],mat.hull);
    loft('carrier-ventral-spine',[[22,5,-3,-7],[-15,8,-5,-10],[-36,5,-3,-7]],mat.dark);
    panel('flight-deck',[[-16,29],[16,29],[19,-27],[12,-37],[-12,-37],[-19,-27]],4.2,1.8,mat.skin);
    box('central-launch-runway',4,.35,39,mat.dark,0,5.3,5);
    for(const z of [-11,-2,7,16])box('runway-guide-bar',2,.23,3,mat.glow,0,5.6,z);
    box('command-tower-base',13,5,16,mat.dark,0,8,-23);
    box('command-tower-armor',10,5,12,mat.hull,0,12,-25);
    box('command-tower-bridge',15,3.2,7,mat.skin,0,16,-23);
    box('command-tower-glazing',12,1.2,.45,mat.glass,0,16.3,-19.3);
    box('command-antenna-mast',1,8,1,mat.metal,0,21,-25);
    box('command-antenna-array',9,.9,2.4,mat.accent,0,24,-25);
    for(const side of [-1,1]){
      const x=side*30;
      loft('outrigger-hangar',[[36,7,3,-4],[28,12,5,-6],[-25,13,5,-7],[-40,7,1,-4]],mat.hull,x);
      panel('hangar-armored-roof',[[x-side*9,27],[x+side*10,25],[x+side*12,-25],[x-side*10,-27]],5.5,1.4,mat.skin);
      box('forward-hangar-interior',13,6,.8,mat.dark,x,0,35.5);
      box('hangar-upper-frame',17,1.5,3,mat.metal,x,4,35.6);
      box('hangar-lower-frame',17,1.3,4,mat.metal,x,-4,36.1);
      for(const edge of [-1,1]){
        box('hangar-door-jamb',1.1,7.7,3,mat.metal,x+edge*8,0,35.8);
        box('hangar-landing-lamp',.65,4,.35,mat.glow,x+edge*6.3,0,36.4);
      }
      box('hangar-launch-ramp',8,.5,10,mat.dark,x,-3.5,39);
      box('hangar-launch-centerline',.6,.17,8,mat.accent,x,-3.1,39);
      port(side<0?'port-fighter-bay':'starboard-fighter-bay',x,-.4,44,'launch');
      for(const z of [-22,-5,12])box('hangar-hull-armor',17,.8,8,mat.metal,x,7,z);
      box('hangar-recognition-stripe',1,.25,37,mat.accent,x+side*8,7.6,-1);
      panel('carrier-connecting-spar',[[side*9,12],[side*24,15],[side*27,-25],[side*11,-28]],-.4,4,mat.dark);
      box('ventral-reactor-pod',12,3.5,23,mat.dark,x,-8,-13);
      engine('carrier-thruster',x+side*5,-1,-38,3.5,10);
      engine('carrier-thruster',x-side*5,-1,-38,3.5,10);
      gun(side<0?'port-defense-cannon':'starboard-defense-cannon',side*14,2,34,1.4,9);
    }
    gun('central-defense-cannon',0,1,40,1.6,10);
    ventPair(10,5.8,-10);
    for(const [index,[x,y]]of [[-30,-5],[30,-5],[-30,8],[30,8]].entries()){
      const id=`generator-${index+1}`,z=39,group=hardpoint(id,x,y,z,5.6,'generator');
      box(`${id}-scar`,10,8,2,mat.dark,x,y,z-2);
      attachTo(group,[tube(`${id}-housing`,4.1,4,mat.dark,x,y,z-1),torus(`${id}-armored-ring`,4.3,.7,mat.metal,x,y,z+1.4),torus(`${id}-field-coil`,3.4,.32,mat.glow,x,y,z+2),lens(`${id}-heart`,2.5,mat.glow,x,y,z+2.3)]);
    }
    const core=hardpoint('core',0,-1,40,7,'core');
    attachTo(core,[torus('carrier-reactor-rim',5.4,.7,mat.metal,0,-1,40),lens('carrier-reactor-heart',4.2,mat.glow,0,-1,40.7)]);
  }
  return b.finish();
}
