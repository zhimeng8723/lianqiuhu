import {relativeSphereHit} from './flight-math.js';

// Internal gate counts for each stage's debris encounter.
const WAVE_COUNTS=[2,3,3,3],COLUMNS=[-18,-9,0,9,18],ROWS=[-8,0,8];
const WARNING_TIME=2.2,WAVE_INTERVAL=2.2,START_Z=-155,PASS_Z=12,SPEED=42,RADIUS=4.85;
// A turn changes only one axis; consecutive safe points are at most 16 units apart.
const ROUTES=[
  [['x',2],['x',1],['x',2],['x',3]],
  [['x',2],['y',2],['x',1],['y',1],['x',2]],
  [['x',2],['y',2],['x',3],['y',1],['x',2],['y',0]],
  [['x',2],['y',0],['x',1],['y',1],['x',2],['y',2]],
];

/** Three overlapping dense gates reuse a fixed pool for one traversal objective. */
export function createFlightHazards({THREE,scene,boundsX=22,boundsY=12}) {
  const root=new THREE.Group();root.name='mission-hazards';scene.add(root);
  const resources=new Set(),own=resource=>(resources.add(resource),resource);
  const linear=color=>new THREE.Color(color).convertSRGBToLinear();
  function stoneGeometry(variant) {
    const geometry=own(new THREE.IcosahedronGeometry(1,2)),positions=geometry.attributes.position;
    const axes=[[1.18,.82,.96],[.8,1.11,.9],[1.06,.96,.74]][variant];let maximum=0;
    for(let i=0;i<positions.count;i++) {
      const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
      const relief=.82+Math.sin(x*5.7+y*2.3+variant*1.9)*.1+Math.cos(y*7.1+z*3.8+variant)*.065+Math.sin(z*12.3-x*6)*.025;
      const px=x*relief*axes[0],py=y*relief*axes[1],pz=z*relief*axes[2];positions.setXYZ(i,px,py,pz);maximum=Math.max(maximum,Math.hypot(px,py,pz));
    }
    geometry.scale(RADIUS*.96/maximum,RADIUS*.96/maximum,RADIUS*.96/maximum);geometry.computeVertexNormals();
    // Smooth duplicate triangle vertices without welding the authored topology.
    const normals=geometry.attributes.normal,shared=new Map(),keys=[],colors=new Float32Array(positions.count*3);
    for(let i=0;i<positions.count;i++) {
      const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i),key=[x,y,z].map(value=>value.toFixed(5)).join(',');keys.push(key);
      if(!shared.has(key))shared.set(key,new THREE.Vector3());shared.get(key).add(new THREE.Vector3(normals.getX(i),normals.getY(i),normals.getZ(i)));
      const grain=.73+Math.sin(x*2.3+y*3.1+z*1.7)*.11+Math.cos(y*6.7-z*3.3)*.045;colors.set([grain,grain*.97,grain*.94],i*3);
    }
    for(let i=0;i<positions.count;i++){const normal=shared.get(keys[i]).normalize();normals.setXYZ(i,normal.x,normal.y,normal.z);}
    geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));geometry.computeBoundingSphere();return geometry;
  }
  const rockGeometries=[0,1,2].map(stoneGeometry);
  // One baked metal shape supplies broken plating and two exposed support ribs.
  // Its temporary construction boxes never become additional scene draw calls.
  const wreckParts=[
    [6.2,1.1,5.4,0,0,0,0x505c67],
    [.48,2.2,6.7,-2.15,.5,0,0x89939a],[.48,2.2,6.7,2.15,.5,0,0x89939a],
    [2.8,1.5,2.3,.5,1,-.8,0x29323b],[6.35,.24,.4,0,.72,2.55,0xbaa16d],
  ];
  const metalPositions=[],metalNormals=[],metalColors=[];
  for(const [w,h,d,x,y,z,color] of wreckParts) {
    const indexed=new THREE.BoxGeometry(w,h,d),chunk=indexed.toNonIndexed();indexed.dispose();chunk.translate(x,y,z);
    const p=chunk.attributes.position,n=chunk.attributes.normal,tint=linear(color);
    for(let i=0;i<p.count;i++){metalPositions.push(p.getX(i),p.getY(i),p.getZ(i));metalNormals.push(n.getX(i),n.getY(i),n.getZ(i));metalColors.push(tint.r,tint.g,tint.b);}
    chunk.dispose();
  }
  const metalGeometry=own(new THREE.BufferGeometry());metalGeometry.setAttribute('position',new THREE.Float32BufferAttribute(metalPositions,3));metalGeometry.setAttribute('normal',new THREE.Float32BufferAttribute(metalNormals,3));metalGeometry.setAttribute('color',new THREE.Float32BufferAttribute(metalColors,3));metalGeometry.computeBoundingSphere();
  const warningGeometry=own(new THREE.RingGeometry(RADIUS+.06,RADIUS+.2,24));
  const rockMaterial=own(new THREE.MeshStandardMaterial({color:linear(0x55585d),roughness:.96,metalness:.08,vertexColors:true}));
  const metalMaterial=own(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.59,metalness:.78,vertexColors:true,flatShading:true}));
  const warningMaterial=own(new THREE.MeshBasicMaterial({color:linear(0xffb922),transparent:true,opacity:.9,depthWrite:false,toneMapped:false,fog:false}));
  const gateMaterial=own(new THREE.LineBasicMaterial({color:linear(0x00edb6),transparent:true,opacity:.95,depthWrite:false,toneMapped:false,fog:false}));
  function lineGeometry(points){const geometry=own(new THREE.BufferGeometry());geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));return geometry;}
  const gateGeometry=lineGeometry([-1,-1,0,1,-1,0,1,-1,0,1,1,0,1,1,0,-1,1,0,-1,1,0,-1,-1,0]);
  const arrowGeometry=lineGeometry([-1,-.3,0,0,.7,0,0,.7,0,1,-.3,0,-1,-1.1,0,0,-.1,0,0,-.1,0,1,-1.1,0]);
  const columns=COLUMNS.map(value=>value*boundsX/22),rows=ROWS.map(value=>value*boundsY/12);
  const obstaclePool=Array.from({length:36},(_,index)=>{
    const metal=index%6===5,group=new THREE.Group(),rock=new THREE.Mesh(metal?metalGeometry:rockGeometries[index%3],metal?metalMaterial:rockMaterial),warning=new THREE.Mesh(warningGeometry,warningMaterial);
    rock.rotation.set(index*1.83%(Math.PI*2),index*2.71%(Math.PI*2),index*.97%(Math.PI*2));
    group.name=`hazard-rock-${index}`;rock.name='hazard-wreck';warning.name='hazard-danger-boundary';group.add(rock,warning);root.add(group);group.visible=false;
    return {id:'',segmentId:'',wave:0,active:false,hit:false,radius:RADIUS,position:new THREE.Vector3(),previous:new THREE.Vector3(),group,rock,warning};
  });
  const gatePool=Array.from({length:3},()=>{
    const group=new THREE.Group(),gate=new THREE.LineSegments(gateGeometry,gateMaterial),arrow=new THREE.LineSegments(arrowGeometry,gateMaterial);
    group.name='hazard-safe-route';gate.name='hazard-safe-gate';arrow.name='hazard-safe-arrow';arrow.scale.setScalar(1.3);group.add(gate,arrow);root.add(group);group.visible=false;
    return {active:false,group,gate,arrow,wave:0};
  });
  const state={id:'',stage:1,active:false,passed:false,hit:false,age:0,position:new THREE.Vector3(),previous:new THREE.Vector3(),radius:RADIUS,wave:0,totalWaves:2,clearedWaves:0,hitCount:0,obstacles:[],safeLane:null,safePoint:new THREE.Vector3()};
  const playerPrevious=new THREE.Vector3(),playerPosition=new THREE.Vector3(),frameStart=new THREE.Vector3();
  let scheduled=false,forced=false,sequence=0,announced=0,waves=[],route=[],disposed=false;
  function reset(stage=1){
    const selected=Number.isInteger(stage)?Math.max(1,Math.min(4,stage)):1;
    scheduled=forced=false;announced=0;waves=[];route=[];
    Object.assign(state,{id:'',stage:selected,active:false,passed:false,hit:false,age:0,wave:0,totalWaves:WAVE_COUNTS[selected-1],clearedWaves:0,hitCount:0,obstacles:[],safeLane:null});
    state.position.set(0,0,0);state.previous.set(0,0,0);state.safePoint.set(0,0,0);root.visible=false;
    for(const obstacle of obstaclePool){obstacle.active=false;obstacle.group.visible=false;}
    for(const gate of gatePool){gate.active=false;gate.group.visible=false;}
  }
  function prepareRoute(){
    let x=0,y=0;
    route=ROUTES[state.stage-1].map(([axis,index])=>{
      const coordinate=axis==='x'?columns[index]:rows[index];
      if(axis==='x')x=coordinate;else y=coordinate;
      const label=axis==='x'?['左侧通道','左侧通道','中央通道','右侧通道','右侧通道'][index]:['下方通道','中央通道','上方通道'][index];
      return {safeLane:{axis,index,coordinate,label},safePoint:new THREE.Vector3(x,y,0)};
    });
  }
  function begin(){
    scheduled=true;forced=false;state.active=true;state.passed=state.hit=false;state.age=0;state.hitCount=state.clearedWaves=0;
    state.id=`hazard-${state.stage}-${++sequence}`;root.visible=true;prepareRoute();
  }
  function announce(onWarning){
    const number=++announced,layout=route[number-1],gate=gatePool.find(item=>!item.active);
    const wave={number,start:(number-1)*WAVE_INTERVAL,z:START_Z,cleared:false,obstacles:[],gate,...layout};
    gate.active=true;gate.wave=number;gate.group.visible=true;
    const lane=layout.safeLane;
    gate.gate.position.set(lane.axis==='x'?lane.coordinate:0,lane.axis==='y'?lane.coordinate:0,0);
    gate.gate.scale.set(lane.axis==='x'?2.5:boundsX,lane.axis==='y'?1.5:boundsY,1);
    gate.arrow.position.copy(layout.safePoint);gate.arrow.position.z=.2;
    for(let row=0;row<3;row++)for(let column=0;column<5;column++){
      if(lane.axis==='x'&&column===lane.index||lane.axis==='y'&&row===lane.index)continue;
      const obstacle=obstaclePool.find(item=>!item.active);
      Object.assign(obstacle,{id:`${state.id}-wave-${number}-rock-${wave.obstacles.length+1}`,segmentId:state.id,wave:number,active:true,hit:false});
      obstacle.position.set(columns[column],rows[row],START_Z);obstacle.previous.copy(obstacle.position);
      obstacle.group.position.copy(obstacle.position);obstacle.group.visible=true;wave.obstacles.push(obstacle);
    }
    gate.group.position.set(0,0,START_Z);waves.push(wave);refreshState();
    onWarning({id:state.id,waveId:`${state.id}-wave-${number}`,wave:number,totalWaves:state.totalWaves,clearedWaves:state.clearedWaves,safeLane:{...lane},safePoint:layout.safePoint.clone(),obstacles:wave.obstacles.map(obstacleInfo)});
  }
  function refreshState(){
    const next=waves.find(wave=>!wave.cleared);
    state.obstacles=obstaclePool.filter(obstacle=>obstacle.active);
    if(next){state.wave=next.number;state.safeLane={...next.safeLane};state.safePoint.copy(next.safePoint);state.position.set(next.safePoint.x,next.safePoint.y,next.z);}
  }
  function update(dt,{stageElapsed=0,enabled=true,player,camera,onWarning=()=>{},onHit=()=>{},onPass=()=>{}}={}){
    if(disposed||!Number.isFinite(dt)||dt<=0||!player?.position)return;
    if(!state.active&&!scheduled&&(forced||enabled&&stageElapsed>=8))begin();
    if(!state.active)return;
    state.previous.copy(state.position);frameStart.copy(player.previous||player.position);
    let consumed=0;
    while(consumed<dt-1e-10&&state.active){
      const step=Math.min(.05,dt-consumed),startAge=state.age;
      playerPrevious.lerpVectors(frameStart,player.position,consumed/dt);consumed+=step;
      playerPosition.lerpVectors(frameStart,player.position,consumed/dt);state.age+=step;
      while(announced<state.totalWaves&&startAge+1e-8>=announced*WAVE_INTERVAL)announce(onWarning);
      for(const wave of waves){
        if(wave.cleared)continue;
        wave.z=START_Z+SPEED*Math.max(0,state.age-wave.start-WARNING_TIME);wave.gate.group.position.z=wave.z;
        for(const obstacle of wave.obstacles){
          obstacle.previous.copy(obstacle.position);obstacle.position.z=wave.z;obstacle.group.position.copy(obstacle.position);
          obstacle.rock.rotation.x+=step*.23;obstacle.rock.rotation.y+=step*.31;
          if(camera)obstacle.warning.quaternion.copy(camera.quaternion);
          if(!obstacle.hit&&relativeSphereHit(obstacle.previous,obstacle.position,playerPrevious,playerPosition,obstacle.radius+(player.radius||0))){
            obstacle.hit=true;state.hit=true;state.hitCount++;onHit(obstacle);
          }
        }
        if(wave.z>PASS_Z){
          wave.cleared=true;state.clearedWaves++;wave.gate.active=false;wave.gate.group.visible=false;
          for(const obstacle of wave.obstacles){obstacle.active=false;obstacle.group.visible=false;}
        }
      }
      refreshState();
      if(state.clearedWaves===state.totalWaves){state.active=false;state.passed=true;root.visible=false;onPass(state);}
    }
  }
  function obstacleInfo(obstacle){return {id:obstacle.id,segmentId:obstacle.segmentId,wave:obstacle.wave,active:obstacle.active,hit:obstacle.hit,radius:obstacle.radius,position:obstacle.position.toArray(),previous:obstacle.previous.toArray()};}
  function snapshot(){return {...state,position:state.position.toArray(),previous:state.previous.toArray(),safePoint:state.safePoint.toArray(),safeLane:state.safeLane?{...state.safeLane}:null,obstacles:state.obstacles.map(obstacleInfo)};}
  reset();
  return {root,state,reset,update,snapshot,trigger(){if(disposed||scheduled)return false;forced=true;return true;},dispose(){if(disposed)return;disposed=true;root.removeFromParent();for(const resource of resources)resource.dispose();}};
}
