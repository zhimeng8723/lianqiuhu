const test=require('node:test');
const assert=require('node:assert/strict');
const {atlasLocation}=require('./atlas.js');
const {networkChart,ringChart,deckChart,hangarChart}=require('./atlas-charts.js');
const {fixedChart}=require('./atlas-fixed.js');
const {atlasPoint,stationPins,berthPins,buildAtlasModel}=require('./atlas-scene.js');
const {hubHeight}=require('./atlas-hub.js');
const {newWatch,arriveAtDock}=require('./watch.js');
const {levels,cells,shafts,enterSpine,exitSpine,driveStop}=require('./spine-plan.js');
const {berths,boardWheel,rideSpoke,stops,radiusM,sectorM,deckM,tau}=require('./wheel.js');
const {cabins}=require('./deck-plan.js');
const {berths:bays}=require('./hangar-plan.js');

test('fixed maps show every open footprint and keep the player in view at both ends of long passages',()=>{
  const player=newWatch();
  arriveAtDock(player);
  assert.equal(atlasLocation(player).id,'DOCK');
  for(const floor of levels){
    const map=fixedChart(floor,null);
    const areas=cells.filter(c=>c.level===floor);
    assert.equal((map.match(/<polygon /g)??[]).length,areas.length);
    for(const cell of areas)assert.ok(map.includes('<title>'+cell.name+'</title>'));
    assert.ok(map.includes(shafts[0].name));
    assert.doesNotMatch(map,/NaN|undefined/);
  }
  const [dock,,,power]=levels;
  for(const [floor,x,z] of [[power,-345,0],[power,345,0],[dock,0,-138]]){
    Object.assign(player.spine,{x,y:floor.y,z});
    const here=atlasLocation(player);
    assert.equal(here.id,floor.code);
    const marker=fixedChart(floor,here.position).match(/translate\(([^ ]+) ([^)]+)\)/);
    assert.ok(Number(marker[1])>=11 && Number(marker[1])<=589);
    assert.ok(Number(marker[2])>=11 && Number(marker[2])<=329);
  }
});

test('shaft, side tower and lift passengers are placed on the connecting routes',()=>{
  const player=newWatch();
  arriveAtDock(player);
  for(const shaft of shafts){
    Object.assign(player.spine,{x:shaft.x,z:shaft.z,y:(shaft.high+shaft.low)/2});
    const here=atlasLocation(player);
    assert.equal(here.id,shaft.low===0?'DOCK':'all');
    assert.ok(here.label.includes(shaft.name));
    assert.doesNotMatch(networkChart(here),/NaN|undefined/);
  }
  exitSpine(player);
  boardWheel(player,radiusM);
  rideSpoke(player,3);
  const lift=atlasLocation(player);
  assert.equal(lift.id,'all');
  assert.ok(lift.rotor.radiusM>deckM && lift.rotor.radiusM<radiusM);
  assert.match(lift.label,/居住外环/);
});

test('fixed excursions hide the saved wheel and the map follows the nearest berth after returning',()=>{
  const player=newWatch();
  boardWheel(player,radiusM);
  rideSpoke(player,100);
  for(let i=0;i<berths.length;i++){
    player.wheel.arcM=i*sectorM+8;
    const here=atlasLocation(player);
    assert.equal(here.berth,i);
    assert.equal(here.distanceM,8);
    assert.ok(Math.abs(here.rotor.angleRad-i*tau/8-8/radiusM)<1e-9);
    enterSpine(player,driveStop);
    const fixed=atlasLocation(player);
    assert.equal(fixed.id,'DRIVE');
    assert.equal(fixed.rotor,undefined);
    exitSpine(player);
    assert.deepEqual(atlasLocation(player),here);
  }
});

test('the overview, ring key, deck and hangar cover their respective accessible areas',()=>{
  const player=newWatch(),before=structuredClone(player);
  const here=atlasLocation(player,1.5);
  assert.equal(here.position.yaw,1.5);
  const network=networkChart(here),deck=deckChart(here.position),ring=ringChart(radiusM,here);
  for(const berth of berths)assert.ok(network.includes('>'+berth+'</text>'));
  for(const level of levels)assert.ok(network.includes(level.name));
  for(const stop of stops)assert.ok(ring.includes(stop.name));
  for(const cabin of cabins)assert.ok(deck.includes(cabin.name));
  for(const bay of bays)assert.ok(hangarChart().includes(bay.name));
  assert.deepEqual(player,before);
});

test('3D overview has labelled, selectable geometry for every floor, wheel stop and hangar',t=>{
  const ids=new Set([...levels.map(f=>f.code),'hangar',...stops.map(s=>'R'+s.r)]);
  const {model,highlight,dispose}=buildAtlasModel();
  t.after(dispose);
  assert.deepEqual(new Set(Object.keys(stationPins)),ids);
  assert.deepEqual(new Set(model.children.map(mesh=>mesh.name)),ids);
  assert.equal(berthPins.length,berths.length);
  highlight('R'+radiusM);
  for(const mesh of model.children){
    assert.ok(mesh.count>0 && mesh.instanceMatrix.array.every(Number.isFinite));
    assert.equal(mesh.material.color.r===1,mesh.name==='R'+radiusM);
  }
  highlight(null);
  assert.ok(model.children.every(mesh=>mesh.material.color.r===1));
});

test('3D marker follows the separated decks, moving lifts and each outer berth',()=>{
  const player=newWatch();
  arriveAtDock(player);
  for(const floor of levels){
    const height=hubHeight(floor.y);
    Object.assign(player.spine,{x:0,z:0,y:floor.y});
    assert.deepEqual(atlasPoint(atlasLocation(player)),[0,height,0]);
    assert.ok(height>hubHeight(floor.y-1));
  }
  exitSpine(player);
  boardWheel(player,radiusM);
  rideSpoke(player,3);
  const [x,,z]=atlasPoint(atlasLocation(player));
  assert.ok(Math.abs(Math.hypot(x,z)-player.wheel.radiusM)<1e-6);
  rideSpoke(player,100);
  berths.forEach((_,i)=>{
    player.wheel.arcM=i*sectorM;
    const [x,,z]=atlasPoint(atlasLocation(player)),[bx,,bz]=berthPins[i];
    assert.ok(Math.abs(Math.hypot(x,z)-radiusM)<1e-6);
    assert.ok(Math.abs(Math.hypot(bx-x,bz-z)-26)<1e-6);
  });
});
