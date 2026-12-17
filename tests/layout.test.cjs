const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const context = vm.createContext({});
for (const script of ["renderer", "render-settings", "urban-quarter", "plan", "architecture", "plaza-station", "station-halls", "fountain-court", "island", "campus"]) {
  const file = path.join(__dirname, "..", "assets", script + ".js");
  vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
}
const campus = vm.runInContext("Campus", context);
const lot = (x, z) => campus.buildingAt(...campus.mapPoint([x, z]));

test("the summer cloud viewpoint places walkers on the garden roof above the station", () => {
  const spot = campus.viewpoints.find(v => v.zone === "A" && v.name === "屋顶花园 · 看夏云");
  assert.ok(spot.virtualOnly && spot.pitch > 0);
  assert.equal(campus.surface(...spot.view), 7.57);
});

test("the G2 rain campaign is walkable from Red Bean station and has a separate entrance", () => {
  const spots=campus.viewpoints.filter(v=>v.activityId==="rain-blackout");
  assert.equal(spots.length,1);
  const [spot]=spots;
  assert.ok(spot.virtualOnly && spot.zone==="G");
  const start=campus.mapPoint([781,494]);
  for(let i=0;i<=100;i++){
    const point=start.map((a,j)=>a+(spot.view[j]-a)*i/100);
    assert.equal(campus.isWater(point),false);
    assert.ok(!campus.buildingAt(...point));
    assert.equal(campus.surface(...point),7.57);
  }
  for (const other of campus.viewpoints.filter(v=>v.zone==="G" && v.activityId && v!==spot))
    assert.ok(campus.distance(spot.view,other.view)>12);
});

test("both pixel games have distinct walkable approaches in virtual E", () => {
  const destinations = ["minecraft", "minecraft-moba"].map(id => {
    const matches = campus.viewpoints.filter(spot => spot.activityId === id);
    assert.equal(matches.length, 1, id);
    const [spot] = matches;
    assert.equal(spot.zone, "E");
    assert.equal(spot.virtualOnly, true);
    for (let step = 0; step <= 10; step++) {
      const point = spot.view.map((value, axis) => value + (spot.target[axis] - value) * step / 10);
      assert.equal(campus.isWater(point), false, id);
      assert.ok(!campus.buildingAt(...point), id);
      assert.equal(campus.pixelTownBlocks(...point, .35), false, id);
      assert.ok(Math.abs(campus.surface(...point) - campus.surface(...spot.target)) < 1, id);
    }
    return spot.target;
  });
  assert.ok(campus.distance(...destinations) > 10);
});

test("E villagers walk both ways on clear paths and share registered poses", () => {
  for (const name of ["pixel-villagers","pixel-villager-models"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,"..","assets",name+".js"),"utf8"),context);
  }
  const people=vm.runInContext("PixelVillagers",context);
  const models=vm.runInContext("buildPixelVillagerModels(Lake3D.Mesh)",context);
  for (const vertices of Object.values(models)) {
    assert.ok(vertices.length && vertices.length%30===0 && vertices.every(Number.isFinite));
  }
  for (const resident of people.residents) {
    const village=people.create(campus), [x,z]=campus.mapPoint(resident.from);
    const camera={glasses:true,eye:[x-5,campus.ground(x,z)+1.7,z+6]};
    const id="villager-"+resident.id, steps=new Set();
    let previous, east=false, west=false;
    for (let frame=0;frame<900;frame++) {
      const objects=[];
      village.draw(objects,.05,camera,undefined,true);
      const body=objects.find(o=>o.id===id), limbs=objects.find(o=>o.id===id+"-step");
      assert.ok(models[body.model] && models[limbs.model]);
      steps.add(limbs.model);
      const [px,,pz]=body.position;
      if (previous) {
        east ||= px>previous[0];
        west ||= px<previous[0];
        assert.ok(campus.distance([px,pz],previous)<=.05*resident.speed+1e-6);
      }
      previous=[px,pz];
      if (frame%10) continue;
      const floor=campus.surface(px,pz);
      assert.ok(Number.isFinite(floor),resident.id);
      assert.ok(!campus.buildingAt(px,pz,.5,floor) && !campus.pixelTownBlocks(px,pz,.5),resident.id);
      assert.equal(campus.isWater([px,pz]),false);
      assert.equal(village.nearby(px,pz,floor).name,resident.name);
      assert.equal(village.nearby(px,pz,floor+3),undefined);
      assert.ok(Math.abs(limbs.position[1]-floor)<.26);
    }
    assert.ok(east && west && steps.size>5,resident.id);
  }
});

test("the pixel cloud style covers virtual E and fades beyond its perimeter", () => {
  const render = vm.runInContext("LakeRender", context);
  const viewAt = ([x,z], options={}) => render.view({eye:[x,8,z],yaw:0,pitch:0,glasses:true,...options},1280,720);
  const courtyard = campus.mapPoint([356,729]);
  const virtual = viewAt(courtyard);
  assert.equal(virtual.pixelClouds, 1);
  assert.equal(viewAt(campus.stops.find(stop=>stop.id==="E").rail).pixelClouds, 1);
  assert.equal(viewAt(campus.viewpoints.find(spot=>spot.activityId==="yugong").view).pixelClouds, 1);
  const edge = viewAt(campus.mapPoint([459,761])).pixelClouds;
  assert.ok(edge>0 && edge<1);
  for(const point of [[475,761],[653,604],[993,763]])assert.equal(viewAt(campus.mapPoint(point)).pixelClouds, 0);
  const normal = viewAt(courtyard,{glasses:false});
  assert.equal(normal.pixelClouds, 0);
  assert.equal(viewAt(courtyard,{district:"cf"}).pixelClouds, 0);
  assert.ok(render.viewChanged(virtual,normal));
});

test("the only lake royale entrance is walkable from G11 and preserves the arena center", () => {
  const entrances = campus.viewpoints.filter(spot => spot.activityId === "lake-royale");
  assert.equal(entrances.length, 1);
  const [spot] = entrances;
  assert.equal(spot.zone, "G");
  assert.equal(spot.virtualOnly, true);
  assert.deepEqual(campus.royaleArenaCenter, campus.mapPoint([1391,774]));
  const start = campus.viewpoints.find(view => view.name === "G11 临轨入口").view;
  assert.ok(campus.distance(start,spot.view) < 25);
  let floor = campus.surface(...start);
  for (let i=0;i<=20;i++) {
    const point = start.map((n,j)=>n+(spot.view[j]-n)*i/20);
    const next = campus.surface(...point,floor);
    assert.ok(next !== null && Math.abs(next-floor) < .62);
    assert.equal(campus.buildingAt(...point,.5,next), undefined);
    assert.equal(campus.isWater(point), false);
    floor = next;
  }
});

test("D7 remains walkable and has no floor-battle guide entry", () => {
  const lobby = campus.floorBattleLobby;
  assert.equal(campus.viewpoints.some(spot => spot.activityId === "floor-battle"), false);
  let floor = campus.surface(...lobby.point(0,-7));
  for (let depth = -7; depth <= 4.5; depth += .1) {
    const point = lobby.point(0,depth);
    assert.equal(campus.buildingAt(...point,.35,floor), undefined, String(depth));
    assert.equal(campus.isWater(point), false);
    const next = campus.surface(...point,floor);
    assert.ok(Math.abs(next-floor)<.62);
    floor = next;
  }
  assert.equal(floor,lobby.floor);
  for (const point of [lobby.point(2,.1),lobby.point(2.85,3),lobby.point(0,5.1)]) {
    assert.equal(campus.buildingAt(...point,.35,floor)?.code,"D7");
  }
  assert.equal(campus.buildingAt(...lobby.position,.35,floor+4)?.code,"D7");
});

test("the D fountain table is reachable on foot and absent from the guide", () => {
  const table = campus.gomokuPosition, footprint = campus.buildingAt(...table);
  assert.equal(footprint.zone, "D");
  assert.ok(!campus.buildings.includes(footprint));
  assert.ok(!campus.viewpoints.some(point => point.activityId === "gomoku-table" || /棋桌|五子棋/.test(point.name)));
  const approach = table.map(n => n + 2);
  assert.equal(campus.buildingAt(...approach,.35), undefined);
  const floor = campus.surface(...approach);
  assert.ok(floor !== null && Math.abs(floor-campus.surface(...table)) < 1);
});

function footprintContains(lot,x,z) {
  let inside=false;
  for(const [i,a] of lot.outline.entries()) {
    const b=lot.outline[(i+1)%lot.outline.length],dx=b[0]-a[0],dz=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
    if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<.045) return true;
    if((a[1]>z)!==(b[1]>z) && x<a[0]+(z-a[1])*dx/dz) inside=!inside;
  }
  return inside;
}

test("A game table can be discovered on foot without a guide pin", () => {
  assert.equal(campus.tablePositions["xiangqi-table"], undefined);
  assert.equal(campus.buildingAt(...campus.mapPoint([788, 542]), .35), undefined);
  for (const [id,zone,viewName] of [
    ["spider-table","A","山顶聚落 · 屋顶花园"],
  ]) {
    const center=campus.tablePositions[id], footprint=campus.buildingAt(...center);
    assert.equal(footprint.zone,zone);
    assert.equal(footprint.style,"game-table");
    assert.ok(!campus.buildings.includes(footprint));
    assert.ok(!campus.viewpoints.some(spot=>spot.activityId===id || /蜘蛛纸牌/.test(spot.name)));
    const start=campus.viewpoints.find(spot=>spot.name===viewName).view;
    const distance=campus.distance(start,center);
    assert.ok(distance>4);
    let floor=campus.surface(...start);
    for(let step=0;step<=distance-2.5;step+=.2) {
      const point=start.map((n,i)=>n+(center[i]-n)*step/distance);
      assert.equal(campus.buildingAt(...point,.35),undefined);
      const next=campus.surface(...point,floor);
      assert.ok(next!==null && Math.abs(next-floor)<.3);
      floor=next;
    }
    assert.ok(Math.abs(floor-campus.surface(...center))<1);
  }
});

test("guide landmarks keep their wings, gaps and courtyards", () => {
  assert.equal(lot(1278, 480).zone, "A");
  assert.equal(lot(1278, 415).zone, "A");
  assert.notEqual(lot(1278, 480), lot(1278, 415));
  assert.equal(lot(1278, 445), undefined);
  assert.equal(lot(604, 616).code, "D6");
  assert.equal(lot(612, 647), undefined);
  assert.equal(lot(209, 705).code, "E6");
  assert.equal(lot(209, 675), undefined);
  assert.equal(lot(760, 381).code, "G15");
  assert.equal(lot(735, 360), undefined);
  assert.equal(lot(813, 520).code, "G2");
  assert.equal(lot(1172, 590).code, "H6");
});

test("H waterfront keeps the quay below the bridge and an open channel beside the roof garden", () => {
  const floor=(x,z,h)=>campus.surface(...campus.mapPoint([x,z]),h);
  const upper=floor(1115.5,610), quay=floor(1115.5,610,2);
  assert.ok(quay!==null && upper-quay>5);
  const deckPoint=(u,v)=>campus.mapPoint([977.5+(u-v)*Math.SQRT1_2,622.5+(u+v)*Math.SQRT1_2]);
  let previous=campus.surface(...deckPoint(0,-17));
  for (let v=-17;v<=-6;v+=.15) {
    const p=deckPoint(0,v), y=campus.surface(...p,previous);
    assert.equal(campus.buildingAt(...p,.2),undefined);
    assert.ok(y!==null && Math.abs(y-previous)<.12);
    previous=y;
  }
  assert.equal(campus.surface(...deckPoint(4,-10)),null);
  assert.equal(campus.buildingAt(...deckPoint(0,0)).code,"H3");
  const wings=vm.runInContext("CampusPlan.cityWings",context);
  for (const code of ["H2","H4","H5"]) {
    for (const [levels,,,outline] of wings[code]) {
      assert.ok(levels<wings.H1[0][0]);
      for (const [i,a] of outline.entries()) {
        const b=outline[(i+1)%outline.length];
        for (let t=0;t<=1;t+=.125) assert.equal(campus.buildingAt(...campus.mapPoint(a.map((v,k)=>v+(b[k]-v)*t)),.05)?.code,code);
      }
    }
  }
});

function walk(path,level) {
  return walkWorldPath(path.map(campus.mapPoint),level);
}

function walkWorldPath(points,level) {
  let floor=level ?? campus.surface(...points[0]);
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],n=Math.ceil(campus.distance(a,b)/.20);
    for(let j=0;j<=n;j++){
      const p=a.map((v,k)=>v+(b[k]-v)*j/n), next=campus.surface(...p,floor);
      assert.equal(campus.buildingAt(...p,.35),undefined);
      assert.ok(next!==null && Math.abs(next-floor)<.30,`height discontinuity on ${a} to ${b} at ${j}/${n}: ${floor} to ${next}`);
      floor=next;
    }
  }
  return floor;
}

test("the welcome route reaches the lower platform", () => {
  const {toPlatform}=campus.welcomeRoute;
  assert.deepEqual(toPlatform[0],campus.viewpoints.find(view=>view.spawn).view);
  const floor=walkWorldPath(toPlatform);
  assert.ok(campus.surface(...toPlatform[0])-floor>3.5);
});

test("the Yugong worksite is reachable along the E summit trail", () => {
  const mine = campus.viewpoints.find(spot => spot.activityId === "yugong");
  assert.equal(mine.zone,"E");
  const path = [[284,792],[302,786]];
  assert.deepEqual([...mine.view],[...campus.mapPoint(path[1])]);
  const floor=walk(path);
  assert.ok(floor>campus.surface(...campus.mapPoint(path[0])));
  assert.ok(floor-campus.surface(...campus.stops.find(stop=>stop.id==="E").platform)>4);
  assert.ok(campus.distance(mine.view,mine.target)<6);
  assert.equal(campus.buildingAt(...mine.target,1.3),undefined);
  assert.equal(campus.pixelTownBlocks(...mine.view,.35),false);
  assert.equal(campus.pixelTownBlocks(...mine.target,.35),false);
  for (const peak of [[296,772],[312,771]]) {
    assert.equal(campus.buildingAt(...campus.mapPoint(peak)),undefined);
    assert.equal(campus.pixelTownBlocks(...campus.mapPoint(peak)),true);
  }
});

test("district paving clears the buildings and can be walked in both directions", () => {
  for (const {zone,points,width} of campus.streetRoutes) {
    for (const line of [points,[...points].reverse()]) {
      let floor=campus.surface(...line[0]);
      assert.notEqual(floor,null);
      for (let i=1;i<line.length;i++) {
        const a=line[i-1], b=line[i], steps=Math.ceil(campus.distance(a,b)/.25);
        for (let j=1;j<=steps;j++) {
          const p=a.map((v,k)=>v+(b[k]-v)*j/steps);
          const next=campus.surface(...p,floor);
          assert.equal(campus.buildingAt(...p,width/2),undefined,`${zone} road edge meets a wall at ${p}`);
          assert.ok(next!==null && Math.abs(next-floor)<=.62,`${zone} road cannot be walked at ${p}`);
          floor=next;
        }
      }
    }
  }
});

test("cross-district footbridges meet a guide route on each bank", () => {
  for (const name of ["H–A 连桥","C–H 滨水桥","东侧河桥","南侧河桥","森林小镇步桥","F–G 湖湾步桥"]) {
    const {start,end}=campus.bridges.find(b=>b.name===name);
    for (const landing of [start,end]) {
      assert.ok(campus.guideRoutes.some(({points})=>points.some(p=>campus.distance(p,landing)<.05)),name);
    }
  }
});

test("G quay passes under Rainbow Bridge and three stairs climb inland to the upper streets", () => {
  const low=walk([[650,513],[674,533],[695,544],[717,545],[779,545],[858,545],
    [886,549],[909,557],[930.5,565]]);
  for(const path of [
    [[779,545],[779,496],[779,441]],
    [[895,549],[895,496],[850,496]],
    [[930.5,565],[947.5,548],[950.5,546]],
  ]) {
    const high=walk(path,low);
    assert.ok(high-low>5);
    assert.ok(Math.abs(walk(path.slice().reverse(),high)-low)<.05);
  }
  const stop=campus.stops.find(s=>s.id==="G");
  assert.ok(Math.abs(campus.trainPoint(stop.offset).position[1]-campus.surface(...stop.platform))<.3);
  const innerPond=campus.mapPoint([981,423]);
  assert.equal(campus.surface(...innerPond),null);
});

test("four H waterfront stairs connect the lower quay and the upper court in both directions", () => {
  for(const path of [
    [[966.5,584.5],[982,569]],
    [[1039,617],[1055,601]],
    [[1045,623],[1061,607]],
    [[1121.6,618],[1121.6,595]],
  ]){
    const high=walk(path),low=walk(path.slice().reverse(),high);
    assert.ok(high-low>5.9);
  }
  const high=walk([[1113.7,635],[1113.7,572],[1090,573],[1069,573],[1042,584]]);
  const low=walk([[1109,630],[1116,630],[1136,625],[1149,615],[1151,603]]);
  assert.ok(high-low>5.9);
  const shell=campus.buildings.find(b=>b.code==="H6").shellPlan;
  for(let i=0;i<96;i++) {
    const [x,,z]=shell.ring(i*Math.PI/48,.98,.66);
    assert.equal(campus.surface(x,z,low),shell.apronY);
    assert.equal(campus.buildingAt(x,z,.35),undefined);
  }
});

test("H7 and H6 open onto the same walkable roof as the H district square", () => {
  const stop=campus.stops.find(s=>s.id==="H");
  const station=campus.buildings.find(b=>b.code==="H7");
  const shell=campus.buildings.find(b=>b.code==="H6").shellPlan;
  const arrival=campus.viewpoints.find(v=>v.zone==="H" && v.platformView);
  for(const p of [stop.rail,stop.platform,arrival.view]) assert.ok(footprintContains(station,...p));
  const level=campus.surface(...stop.platform);
  for(let car=0;car<4;car++) {
    const {position:[x,y,z],yaw}=campus.trainPoint(stop.offset-car*11.65);
    assert.ok(Math.abs(yaw-Math.PI/2)<.001);
    assert.ok(Math.abs(level-y-.82)<.03);
    assert.equal(campus.surface(x,z+2.2),level);
  }
  const deck=campus.surface(...campus.mapPoint([1113.7,585]));
  const [x,y,z]=shell.entry(0,1.7);
  assert.ok(deck-level>4 && deck-shell.apronY>5);
  assert.equal(y,deck);
  // Walk across the width of the roof and into either building from the bridge plaza.
  const door=shell.entry(0,-1.9), approach=[door[0],door[2]];
  const plaza=[1113.7,585], stationExit=[1110,547.2];
  for(const plan of [
    [plaza,[1113.7,572],[1117,562],[1122,558],[1130,551]],
    [plaza,[1121,576],[1132,572],[1142,577],[1152,583]],
    [stationExit,[1115,552],[1123,561],[1136,565],[1144,574],[1152,583]],
  ]) {
    const line=plan.map(campus.mapPoint);
    for(let i=1;i<line.length;i++) {
      const a=line[i-1],b=line[i],steps=Math.ceil(campus.distance(a,b)/.20);
      for(let j=1;j<=steps;j++) {
        const p=a.map((v,k)=>v+(b[k]-v)*j/steps);
        assert.equal(campus.surface(...p,deck),deck,"the plaza and the roof are one level");
        assert.equal(campus.buildingAt(...p,.35,deck),undefined);
      }
    }
  }
  const stairPath=[[1084,544.5],[1084,547.2],[1103,547.2],stationExit,[1115,552],[1123,561],
    [1136,565],[1144,574],[1152,583]].map(campus.mapPoint);
  const path=[arrival.view,...stairPath,approach,[x,z]];
  for(const line of [path,path.slice().reverse()]) {
    let previous=line[0]===arrival.view ? level : deck;
    for(let i=1;i<line.length;i++) {
      const a=line[i-1], b=line[i], count=Math.ceil(campus.distance(a,b)/.14);
      for(let k=1;k<=count;k++) {
        const p=a.map((v,j)=>v+(b[j]-v)*k/count), floor=campus.surface(...p,previous);
        assert.equal(campus.buildingAt(...p,.35,previous),undefined);
        assert.ok(floor!==null && Math.abs(floor-previous)<.20);
        assert.ok(floor>=campus.ground(...p)-.02,"the bank stays below the walking surface");
        previous=floor;
      }
    }
  }
  assert.equal(campus.surface(x,z,deck),deck);
  assert.equal(campus.buildingAt(x,z,.35,shell.apronY).code,"H6");
  const roofInterior=campus.mapPoint([1130,555]);
  assert.ok(footprintContains({outline:campus.hRoofOutline},...roofInterior));
  assert.equal(campus.surface(...roofInterior,deck),deck);
  assert.equal(campus.surface(...roofInterior,level),campus.ground(...roofInterior));
  const lawn=campus.mapPoint([1134,544]);
  assert.ok(!footprintContains({outline:campus.hRoofOutline},...lawn));
  assert.ok(campus.surface(...lawn,deck)<deck-4);
});

test("D's three waterfront stairs join the low quay to the station roof and university court", () => {
  const floor=(p,h)=>campus.surface(...campus.mapPoint(p),h);
  function walk(a,b) {
    let y=floor(a);
    for(let i=1;i<=160;i++) {
      const p=a.map((v,k)=>v+(b[k]-v)*i/160), next=floor(p,y);
      assert.equal(campus.buildingAt(...campus.mapPoint(p),.35),undefined);
      assert.ok(next!==null && Math.abs(next-y)<.20,`step at ${p}: ${y} to ${next}`);
      y=next;
    }
    return y;
  }
  for(const [a,b] of [[[650,604],[650,630]],[[809,617],[809,642]],[[878.4,629.05],[892.2,650.9]]]) {
    const high=walk(a,b), low=walk(b,a);
    assert.ok(high-low>5);
    assert.equal(high,floor([669,756]));
  }
  const berth=vm.runInContext("CampusPlan.rainbowBerth",context);
  const court=floor([669,756]), stop=campus.stops.find(s=>s.id==="D");
  for(let car=0;car<4;car++) {
    const t=-11.65*car, p=berth.point(t,5.4);
    assert.ok(Math.abs(floor(p,court)-court)<.3);
    assert.equal(floor(p,2),campus.surface(...stop.platform));
    assert.ok(campus.distance(campus.mapPoint(berth.point(t,0)),campus.trainPoint(stop.offset+t).position.filter((_,i)=>i!==1))<.01);
  }
  // Walk laterally across the train from the upper street to the lake parapet.
  let y=court;
  for(let s=-7;s<=8.6;s+=.2) {
    const next=floor(berth.point(-26,s),y);
    assert.ok(next!==null && Math.abs(next-y)<.2);
    y=next;
  }
});

test("D waterfront doors meet two grades and the lane beside D7 climbs to the court", () => {
  const floor=p=>campus.surface(...campus.mapPoint(p));
  const court=floor([616,715]);
  for(const [north,south] of [[[608,597],[611,625]],[[783,625],[782,694]],[[830,625],[830,695]]]) {
    assert.ok(court-floor(north)>5);
    assert.equal(floor(south),court);
  }
  for(const p of [[542,709],[551,689],[562,668]]) assert.ok(court-floor(p)>5);
  assert.equal(floor([576,703]),court);
  const lane=[[539,629],[540,641],[550,644],[568,660],[583,675],[594,682],[605,693],[616,715]];
  let previous=floor(lane[0]);
  for(let i=1;i<lane.length;i++) {
    const a=lane[i-1],b=lane[i];
    for(let j=1;j<=60;j++) {
      const p=a.map((v,k)=>v+(b[k]-v)*j/60), y=floor(p);
      assert.equal(campus.buildingAt(...campus.mapPoint(p),.35),undefined);
      assert.ok(y!==null && y>=previous-.01 && y-previous<.12,`lane at ${p}`);
      previous=y;
    }
  }
  assert.equal(previous,court);
});

test("G skyline rises behind the hall and the bean pavilion opens onto the bank", () => {
  const quarter=vm.runInContext("UrbanQuarter",context);
  const points=vm.runInContext("new Lake3D.Mesh()",context);
  const top={};
  for (const code of ["G6","G9","G22","G24","G19"]) {
    const building=campus.buildings.find(b=>b.code===code);
    points.data.length=0;
    quarter.build(building,points,campus.ground,()=>{},campus.mapPoint);
    assert.ok(points.data.length && points.data.every(Number.isFinite),code);
    top[code]=-Infinity;
    for (let i=1;i<points.data.length;i+=10) top[code]=Math.max(top[code],points.data[i]);
  }
  assert.ok(top.G6>top.G9 && top.G9>top.G19+20);
  assert.ok(top.G22>top.G24+20);
  assert.equal(lot(763,463),undefined);
  assert.equal(lot(594,489)?.code,"G24");
  for (const [x,z] of [[612,480],[610,482],[608,484],[607,485]]) {
    assert.equal(lot(x,z),undefined);
    assert.notEqual(campus.surface(...campus.mapPoint([x,z])),null);
  }
  assert.equal(campus.surface(...campus.mapPoint([580,501])),null);
});

test("frontline depots leave the G entrances and the walking viewpoint accessible",()=>{
  for(const spot of campus.viewpoints.filter(view=>view.zone==="G" && view.virtualOnly)){
    assert.equal(campus.frontlineBlocks(...spot.view,.35),false,spot.name);
    if(spot.activityId)assert.equal(campus.frontlineBlocks(...spot.target,.35),false,spot.name);
  }
  assert.ok(campus.frontlineBlocks(...campus.mapPoint([853,416]),.35));
  const depot=vm.runInContext("UrbanQuarter",context).frontlineDepot(campus.mapPoint);
  let sites=0;
  depot.dress({box(){}},(x,z)=>{
    sites++;
    assert.equal(campus.buildingAt(x,z,.15),undefined,"prop outside buildings");
    const y=campus.surface(x,z);
    assert.ok(Number.isFinite(y),"prop rests on walkable ground");
    return y;
  });
  assert.ok(sites>0);
});

test("G7 sits below the stepped G8 wings and the G12–G13 gallery clears the approach", () => {
  const quarter=vm.runInContext("UrbanQuarter",context);
  const roofsAt=(code,x,z)=>{
    const building=campus.buildings.find(b=>b.code===code);
    const point=campus.mapPoint([x,z]), heights=[];
    const mesh=vm.runInContext("new Lake3D.Mesh()",context);
    quarter.build(building,mesh,campus.ground,(outline,y,_,profile,material,hole=[])=>{
      if(footprintContains({outline},...point) && !footprintContains({outline:hole},...point))
        heights.push(y+(profile ? profile(...point) : 0));
    },campus.mapPoint);
    assert.ok(mesh.data.length && mesh.data.every(Number.isFinite),code);
    assert.ok(heights.length,`no ${code} roof above (${x}, ${z})`);
    return Math.max(...heights);
  };
  for(const x of [866,890]) assert.equal(lot(x,470)?.code,"G8");
  assert.equal(lot(914,460)?.code,"G7");
  assert.equal(lot(935,455),undefined);
  assert.ok(roofsAt("G7",924,470)<roofsAt("G8",866,470));
  assert.ok(roofsAt("G8",890,470)>roofsAt("G8",866,470)+5);
  assert.ok(roofsAt("G12",937,366)>roofsAt("G12",902,413)+10);
  assert.equal(lot(894,380),undefined);
  assert.ok(roofsAt("G13",894,380)>campus.surface(...campus.mapPoint([894,380]))+3);
});

test("the bay stays open beside G24 and the F footbridge joins the continuous G bank", () => {
  const floor=(x,z)=>campus.surface(...campus.mapPoint([x,z]));
  for (const [x,z] of [[500,466],[529,450],[556,469],[524,398]]) {
    assert.equal(floor(x,z),null,`open water at ${x},${z}`);
  }
  const walk=[[472,392],[480,383],[489,376],[498,372],[504,372],[509,374],[539,395],
    [547,401],[559,412],[572,425],[581,438],[587,448],[595,456],[601,463],[605,469],[610,474],[608,484]];
  for (const [x,z] of [[537,410],[546,424],[556,430],[569,444],[577,459]]) {
    assert.notEqual(floor(x,z),null,`grass between path and lake at ${x},${z}`);
  }
  for(let i=1;i<walk.length;i++) {
    const [ax,az]=walk[i-1], [bx,bz]=walk[i], steps=Math.ceil(Math.hypot(bx-ax,bz-az));
    for(let j=0;j<=steps;j++) {
      const x=ax+(bx-ax)*j/steps, z=az+(bz-az)*j/steps;
      assert.notEqual(floor(x,z),null,`broken bank or crossing at ${x},${z}`);
      assert.equal(campus.buildingAt(...campus.mapPoint([x,z]),.35)?.code,undefined,`blocked path at ${x},${z}`);
    }
  }
});

test("all eight viewpoints and bridge approaches have walkable land", () => {
  function check(x, z, name) {
    const floor = campus.surface(x, z);
    assert.notEqual(floor, null, name);
    const building = campus.buildingAt(x, z, .35, floor);
    if (building?.style === "roof-garden") assert.equal(floor, 7.57, name);
    else assert.equal(building, undefined, name);
  }
  assert.equal(campus.stops.map(s => s.id).join(""), "ABCDEFGH");
  assert.equal(campus.stops[4].station, "春笋站");
  for (const stop of campus.stops) {
    check(...stop.view, stop.station);
    check(...stop.platform, stop.station);
    assert.ok(campus.distance(stop.platform,stop.rail)<20,stop.station);
  }
  for (const spot of campus.viewpoints) {
    check(...spot.view, spot.name);
    assert.ok(campus.stops.some(stop => stop.id===spot.zone), spot.name);
  }
  for (const {start, end, axis, name} of campus.bridges) {
    check(start[0]-axis[0], start[1]-axis[1], name);
    check(end[0]+axis[0], end[1]+axis[1], name);
  }
});

test("VIP Island has a solid entrance hall, a central lawn and routes past the fountain and terrace to the lake", () => {
  const [cx,cz]=campus.mapPoint([447,615]);
  const point=([u,v])=>[cx+(u+v)*Math.SQRT1_2,cz+(v-u)*Math.SQRT1_2];
  const at=(u,v)=>campus.buildingAt(...point([u,v]),.35);
  for(const [u,v] of [[0,17],[0,10],[0,28],[0,-16],[18,-27.6]]) assert.equal(at(u,v)?.style,"vip-island");
  for(const [u,v] of [[0,3],[15,-16],[30,-27.6]]) assert.equal(at(u,v),undefined);
  assert.equal(campus.surface(...campus.mapPoint([375,596])),null);
  assert.equal(campus.surface(...campus.mapPoint([450,548])),null);
  const marker=campus.terrainLabels.find(label=>label.code==="VIP 岛");
  assert.deepEqual(marker.center,campus.mapPoint([447,615]));
  assert.ok(marker.overview);
  for(const side of [-1,1]) {
    const route=[[7,62],[2,52],[0,34],[12*side,32],[26*side,28],[31*side,22],[31*side,11],
      [28*side,5],[13.5*side,4],[13.5*side,-22],[30*side,-25],[30*side,-28.6],[23*side,-33]].map(point);
    let previous=campus.surface(...route[0]);
    for (let i=1;i<route.length;i++) {
      const a=route[i-1], b=route[i];
      for(let j=1;j<=80;j++) {
        const p=a.map((n,k)=>n+(b[k]-n)*j/80), y=campus.surface(...p,previous);
        assert.ok(y!==null && Math.abs(y-previous)<.25);
        assert.equal(campus.buildingAt(...p,.35),undefined);
        previous=y;
      }
    }
  }
});

test("E district keeps the station frontage, clock court entrance and brook crossing open", () => {
  const at=(x,z)=>campus.surface(...campus.mapPoint([x,z]));
  assert.equal(lot(364,718)?.style,"station-dining");
  assert.equal(lot(370,784)?.style,"clock-court");
  assert.equal(lot(312,822)?.style,"solar-wing");
  for (let i=0;i<=20;i++) assert.equal(lot(350+i,789+i),undefined);
  for (const [x,z] of [[125,813],[199,734]]) assert.equal(at(x,z),null);
  let prev=at(124,800);
  for (let i=0;i<=48;i++) {
    const x=124+13*i/48, z=800+8*i/48, height=at(x,z);
    assert.ok(height!==null && prev!==null && Math.abs(height-prev)<.2);
    assert.equal(lot(x,z),undefined);
    prev=height;
  }
  for (const spot of campus.viewpoints.filter(v=>v.zone==="E")) {
    assert.notEqual(campus.surface(...spot.view),null,spot.name);
    assert.equal(campus.buildingAt(...spot.view,.35),undefined,spot.name);
  }
});

test("E1 fronts the lower station promenade and the raised district court", () => {
  const stop=campus.stops.find(stop=>stop.id==="E");
  const platform=campus.surface(...stop.platform);
  assert.ok(stop.platform[1]>stop.rail[1],"the shelter is on the E1 side of the track");
  for (let t=-12;t<=12;t+=.8) {
    const {position:[x,,z],yaw}=campus.trainPoint(stop.offset+t);
    for (const s of [2.2,5.4,8.6]) {
      const p=[x-s*Math.cos(yaw),z-s*Math.sin(yaw)];
      assert.ok(campus.ground(...p)<platform-.19,"the bank clears the full platform width");
    }
  }
  assert.equal(lot(364,718)?.code,"E1");
  const lower=[[343,700],[359,704],[375,707],[389,710]];
  const upper=[[343,725],[356,729],[375,732],[386,734]];
  for (const p of lower) assert.ok(Math.abs(walk([p])-platform)<.6);
  for (const p of upper) assert.ok(walk([p])-platform>4.8);
  for (const building of campus.buildings.filter(b=>b.zone==="E" && b.code!=="E1")) {
    for (const vertex of building.outline) assert.ok(campus.ground(...vertex)-platform>4.4,building.code || building.style);
  }

  const route=[[322,698],[328,724],[343,725],[356,729],[379,732],[401,735],
    [402,727],[405,718],[410,710.2],[394,710.5],[375,707]];
  assert.ok(Math.abs(walk(route)-platform)<.6);
  assert.ok(Math.abs(walk([...route].reverse())-platform)<.6);
  assert.ok(walk(route.slice(0,2))-platform>4.8);
});

let renderedCampus;
function meshLevels(x,z) {
  const {solid}=renderedCampus ??= campus.build();
  const levels=[];
  for (const {data,used,min,max} of solid.cells.values()) {
    if (x<min[0] || x>max[0] || z<min[2] || z>max[2]) continue;
    for (let i=0;i<used;i+=30) {
      const [ax,ay,az]=data.subarray(i,i+3);
      const [bx,by,bz]=data.subarray(i+10,i+13);
      const [cx,cy,cz]=data.subarray(i+20,i+23);
      const area=(bx-ax)*(cz-az)-(bz-az)*(cx-ax);
      if (Math.abs(area)<1e-6) continue;
      const u=((x-ax)*(cz-az)-(z-az)*(cx-ax))/area;
      const v=((bx-ax)*(z-az)-(bz-az)*(x-ax))/area;
      if (u>=0 && v>=0 && u+v<=1) levels.push({y:ay+u*(by-ay)+v*(cy-ay),normalY:data[i+4],material:data[i+9]});
    }
  }
  return levels;
}

function* verticesNear(mesh,x,z,radius){
  for(const {min,max,data,used} of mesh.cells.values()){
    if(max[0]<x-radius || min[0]>x+radius || max[2]<z-radius || min[2]>z+radius)continue;
    for(let i=0;i<used;i+=10){
      if(Math.hypot(data[i]-x,data[i+2]-z)<radius)yield data.subarray(i,i+10);
    }
  }
}

test("the CF rifle display is built on the virtual layer above the G plaza", () => {
  const spot=campus.viewpoints.find(view=>view.activityId==="cf-trial");
  assert.equal(spot.virtualOnly,true);
  const [x,z]=spot.view, floor=campus.surface(x,z);
  const {virtualMarks}=renderedCampus ??= campus.build();
  const display=[];
  for(const [u,y] of verticesNear(virtualMarks,x,z,5)) {
    if(y>floor+1)display.push(u);
  }
  assert.ok(Math.max(...display)-Math.min(...display)>3,"the guide faces the width of the rifle display");
  for(const offset of [-1,0,1]) {
    assert.ok(meshLevels(x+offset,z-3.7).every(level=>level.y<floor+.24),"ordinary roaming contains only the plaza paving");
  }
});

test("the kart racing display and start gate are built only on the virtual layer above the H roof plaza", () => {
  const spot=campus.viewpoints.find(view=>view.activityId==="kart-race");
  assert.equal(spot.virtualOnly,true);
  const [vx,vz]=spot.view, [tx,tz]=spot.target;
  const dist=Math.hypot(tx-vx,tz-vz), ux=(tx-vx)/dist, uz=(tz-vz)/dist;
  const cx=vx+ux*5.2, cz=vz+uz*5.2, floor=campus.surface(cx,cz);
  assert.ok(Number.isFinite(floor) && Math.abs(floor-campus.surface(vx,vz))<.1);
  assert.equal(campus.buildingAt(cx,cz,1.5,floor),undefined);
  const {virtualMarks}=renderedCampus ??= campus.build();
  const lateral=[], heights=[];
  for(const [u,y,v] of verticesNear(virtualMarks,cx,cz,3.5)) {
    if(y>floor+.2) {
      lateral.push((u-cx)*(-uz)+(v-cz)*ux);
      heights.push(y-floor);
    }
  }
  assert.ok(lateral.length>400,"kart display and gantry emit rich virtual-layer geometry");
  assert.ok(Math.max(...lateral)-Math.min(...lateral)>3.5,"kart podium and start gate span over 3.5m wide");
  assert.ok(Math.max(...heights)>3.0,"start-gate gantry rises above 3m over the plaza");
  for(const offset of [-1.2,0,1.2]) {
    const px=cx-uz*offset, pz=cz+ux*offset;
    assert.ok(meshLevels(px,pz).every(level=>level.y<floor+.24),"ordinary roaming contains only the H roof plaza paving");
  }
});

test("the eight station pads and H activity ring sit on their real walkable floors", async()=>{
  const {buildVirtualLandmarks}=await import("../assets/virtual-world.js");
  const Mesh=vm.runInContext("Lake3D.Mesh",context), marks=new Mesh(48);
  const stations=campus.stops.map(stop=>{
    const [x,z]=stop.id==="C" ? campus.welcomeRoute.toPlatform[1] : stop.platform;
    return {id:stop.id,kind:"station",position:[x,campus.surface(x,z),z]};
  });
  const view=campus.viewpoints.find(v=>v.activityId==="kart-race"), [x,z]=view.view, floor=campus.surface(x,z);
  const kart={id:view.activityId,kind:"activity",position:[x,floor,z],radius:12,yaw:view.yaw};
  const labels=buildVirtualLandmarks(marks,campus,[...stations,kart]);
  assert.equal(labels.length,9);
  for(const [i,station] of stations.entries()){
    const [x,y,z]=station.position;
    assert.equal(labels[i].position[1],y+2.75);
    assert.ok([...verticesNear(marks,x,z,1.7)].some(v=>Math.abs(v[1]-y-.10)<.15 && v[9]===7),station.id);
  }
  const [px,py,pz]=labels.at(-1).position;
  assert.ok(Math.hypot(px-x,pz-z)<kart.radius);
  assert.ok(py>floor+4 && py<floor+8);
  assert.ok([...verticesNear(marks,px,pz,3.8)].some(v=>v[1]>floor+5 && v[9]===7));
});

test("the shoreline terrain mesh ends below the Chunsun platform at the bend", () => {
  const platform=campus.surface(...campus.stops.find(stop=>stop.id==="E").platform);
  const ground=meshLevels(...campus.mapPoint([339.13,695.77])).filter(level=>level.material===1);
  const highest=Math.max(...ground.map(level=>level.y));
  assert.ok(highest>=0 && highest<platform-.04,`rendered ground height ${highest}, platform height ${platform}`);
});

test("the C square, transverse street and central hall keep their relationship to the guide", () => {
  assert.equal(lot(972,756), undefined);
  assert.ok(footprintContains(campus.buildings.find(b=>b.code==="C6"),...campus.mapPoint([970,687])));
  assert.equal(lot(1050,730).code, "C5");
  assert.equal(lot(1143,737).style, "east-colonnade");
  assert.equal(lot(1046,783).code, "C2");
  assert.equal(lot(1140,793).code, "C3");
  for (let x=1034;x<=1198;x++) assert.equal(lot(x,760), undefined);
  const [cx,cz]=campus.mapPoint([978,758]);
  assert.equal(campus.surface(cx,cz),null);
  const rim=campus.surface(cx+7,cz);
  for (let r=6;r<=13;r+=.25) assert.equal(campus.surface(cx+r,cz),rim);
  assert.ok(rim-campus.surface(...campus.stops.find(s=>s.id==="C").platform)>3.5);
});

test("C1 faces the south of the fountain terrace and the north stair reaches the rail crossing", () => {
  const at=p=>campus.mapPoint(p), fountain=at([978,758]);
  // The guide's compass points thirty degrees clockwise from the top of the page.
  const north=p=>(p[0]-fountain[0])*.5-(p[1]-fountain[1])*Math.cos(Math.PI/6);
  const stair=at([994.8,699]), c1Front=at([962,770.5]);
  assert.ok(north(stair)>35 && north(c1Front)<-10);
  assert.equal(lot(962,774).code,"C1");
  assert.ok(campus.surface(...c1Front)-campus.surface(...stair)>3.5);
  const start=at([966,763]);
  for(let i=0;i<=40;i++) {
    const p=start.map((v,k)=>v+(c1Front[k]-v)*i/40);
    assert.equal(campus.buildingAt(...p,.3),undefined);
    assert.ok(Math.abs(campus.surface(...p)-campus.surface(...start))<.25);
  }
});

test("F district keeps the station arches passable and the tower between the two squares", () => {
  const plan=vm.runInContext("CampusPlan",context), tops=new Map();
  for (const building of campus.buildings.filter(b=>b.zone==="F")) {
    const wings=plan.cityWings[building.code || building.style];
    if (["square-station","F8"].includes(building.code || building.style)) continue;
    tops.set(building.code || building.style,Math.max(...wings.map(w=>w[0])));
    for (const [,,,outline] of wings) for (const [i,a] of outline.entries()) {
      const b=outline[(i+1)%outline.length];
      for (let j=0;j<=16;j++) {
        const p=a.map((v,k)=>v+(b[k]-v)*j/16);
        assert.equal(campus.buildingAt(...campus.mapPoint(p),.05),building,JSON.stringify([building.code,p]));
      }
    }
  }
  const tower=tops.get("square-tower");
  tops.delete("square-tower");
  assert.ok(tower>Math.max(...tops.values()));
  for (const x of [146,179]) {
    assert.equal(lot(x,428)?.style,"square-station");
    assert.equal(lot(x,447),undefined);
  }
  for (const [a,b] of [[[85,447],[230,447]],[[230,447],[333,447]],[[333,447],[399,450]]]) {
    for (let j=0;j<=80;j++) {
      const p=campus.mapPoint(a.map((v,k)=>v+(b[k]-v)*j/80));
      assert.notEqual(campus.surface(...p),null);
      assert.equal(campus.buildingAt(...p,.35),undefined);
    }
  }
});

test("both flights from the F waterfront reach the tower landing beside the central hedge", () => {
  const plan=vm.runInContext("CampusPlan",context);
  const [a,b]=plan.harborTower.slice(1,3).map(campus.mapPoint);
  const side=a.map((v,k)=>(b[k]-v)/campus.distance(a,b)), outward=[side[1],-side[0]];
  for (const offset of [-3,3]) {
    let last,first;
    for (let depth=15;depth>.36;depth-=.08) {
      const p=a.map((v,k)=>(v+b[k])/2+side[k]*offset+outward[k]*depth);
      const y=campus.surface(...p,last);
      assert.notEqual(y,null);
      assert.equal(campus.buildingAt(...p,.3),undefined);
      if (last!==undefined) assert.ok(y>=last-.001 && y-last<.27);
      first??=y;
      last=y;
    }
    assert.ok(Math.abs(last-first-plan.harborLandingRise)<.05);
  }
});

test("F's west footway crosses on grass-covered fill above an open rail tunnel", () => {
  const crossing=campus.mapPoint([189.8,558.4]);
  const chunsun=campus.stops.find(stop=>stop.id==="E"), guangchang=campus.stops.find(stop=>stop.id==="F");
  let closest, gap=Infinity;
  for (let offset=chunsun.offset;offset<guangchang.offset;offset+=.2) {
    const [x,,z]=campus.trainPoint(offset).position;
    const distance=campus.distance([x,z],crossing);
    if (distance<gap) { gap=distance; closest=offset; }
  }
  assert.ok(gap<.2);
  for (const along of [-7,-3,0,3,7]) {
    const {position:[x,railY,z],yaw}=campus.trainPoint(closest+along);
    const roof=campus.surface(x,z);
    const bore=campus.surface(x,z,railY);
    assert.ok(roof-bore>5 && Math.abs(bore-railY)<.2);
    assert.equal(campus.surface(x,z,roof),roof);
    assert.equal(campus.surface(x+2.65*Math.cos(yaw),z+2.65*Math.sin(yaw),bore),null);
    const levels=meshLevels(x,z);
    assert.ok(levels.some(({y,normalY,material})=>material===1 && normalY>0 && Math.abs(y-roof)<.07));
    assert.ok(levels.some(({y,normalY})=>normalY<-.9 && y>railY+3.6 && y<roof-.6));
    assert.ok(!levels.some(({y})=>y>railY+.15 && y<railY+3.6),"the train's clearance stays open");
  }
  for (const along of [-10,10]) {
    const [x,railY,z]=campus.trainPoint(closest+along).position;
    assert.ok(campus.ground(x,z)<railY+.2,"both portal approaches are open");
  }
  const bridge=campus.bridges.find(bridge=>bridge.name==="西岸斜桥");
  const route=[campus.mapPoint([300,454]),bridge.start,bridge.end];
  walkWorldPath(route);
  walkWorldPath([...route].reverse());
});

test("F's north footpath stays on the building side of the railway and reaches the lake bridge", () => {
  const junctions=[[180,414],[298,332],[472,358],[509,374]].map(campus.mapPoint);
  const track=vm.runInContext("CampusPlan.fNorthTrack",context).map(campus.mapPoint);
  for (let i=1;i<junctions.length;i++) {
    const route=campus.streetRoutes.find(({zone,kind,points})=>zone==="F" && kind==="garden" &&
      campus.distance(points[0],junctions[i-1])<.01 && campus.distance(points.at(-1),junctions[i])<.01);
    assert.ok(route);
    for (const [x,z] of route.points) {
      let gap=Infinity, inside;
      for (let j=1;j<track.length;j++) {
        const [ax,az]=track[j-1], dx=track[j][0]-ax, dz=track[j][1]-az;
        const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
        const distance=Math.hypot(x-ax-dx*t,z-az-dz*t);
        if (distance<gap) { gap=distance; inside=dx*(z-az)-dz*(x-ax)>0; }
      }
      assert.ok(inside && gap>route.width/2+1.93,"the paving clears the track bed on the inside");
    }
    walkWorldPath(route.points);
  }
  const bridge=campus.bridges.find(bridge=>bridge.name==="F–G 湖湾步桥");
  assert.ok(campus.distance(bridge.start,junctions.at(-1))<.01);
  walkWorldPath(bridge.path);
});

test("Guangchang entrance crosses beneath the train and the stairs reach the platform and square", () => {
  const stop=campus.stops.find(s=>s.id==="F");
  const floor=(x,z,previous)=>campus.surface(...campus.mapPoint([x,z]),previous);
  const entrance=floor(145,447), platform=campus.surface(...stop.view);
  const {position:[,railY]}=campus.trainPoint(stop.offset);
  assert.ok(railY-entrance>3.7 && platform>railY && platform-railY<1);
  assert.ok(Math.abs(floor(158,447,entrance)-entrance)<.20);
  assert.equal(floor(158,447,platform),null);
  // All eastern arches open onto the same square. Walk through the side
  // arch and around the stairwell to the actual disembarkation point.
  const route=[[228,447],[196,447],[185,454.3],[176,454.3],[176,457],[167,457]];
  for (let i=1;i<route.length;i++) {
    const a=route[i-1], b=route[i];
    for (let j=0;j<=60;j++) {
      const p=a.map((n,k)=>n+(b[k]-n)*j/60);
      assert.ok(Math.abs(floor(...p,platform)-platform)<.01);
      assert.equal(campus.buildingAt(...campus.mapPoint(p),.30),undefined);
    }
  }
  for (const reverse of [false,true]) {
    let previous=floor(reverse ? 197 : 145,447);
    for (let i=0;i<=208;i++) {
      const x=reverse ? 197-i/4 : 145+i/4;
      const y=floor(x,447,previous);
      assert.ok(y!==null && Math.abs(y-previous)<.62,`step at ${x}`);
      assert.equal(campus.buildingAt(...campus.mapPoint([x,447]),.35),undefined);
      previous=y;
      if (x===176) assert.equal(y,platform);
    }
  }
  const lowView=campus.viewpoints.find(v=>v.name.includes("格顶楼梯厅"));
  assert.ok(campus.surface(...lowView.view)<entrance+.5);
  for (let offset=-95;offset<95;offset++) {
    const height=t=>campus.trainPoint(stop.offset+t).position[1];
    assert.ok(Math.abs(height(offset+1)-height(offset))<.13);
  }
});

test("F inner streets share the east landing while lake-facing wings expose their lower floor", () => {
  const floor=(x,z)=>campus.surface(...campus.mapPoint([x,z]));
  const square=floor(196,447);
  for (const p of [[255,447],[301,455],[248,501],[378,397]]) assert.ok(Math.abs(floor(...p)-square)<.01);
  for (const [upper,lower] of [[[371,411],[394,439]],[[303,483],[332,494]],
    [[337,530],[350,520]],[[301,571],[337,593]]]) {
    assert.ok(Math.abs(floor(...upper)-square)<.01);
    assert.ok(square-floor(...lower)>4);
  }
  assert.ok(square-floor(394,445)>4);
  assert.equal(floor(394,465),null);
});

test("Kongqiao stops all four cars inside the lakeside building beside a walkable platform", () => {
  const stop=campus.stops.find(s=>s.id==="A");
  const hall=campus.buildings.find(b=>b.style==="kongqiao-station");
  const [left,back,right,front]=hall.bounds;
  const garden=campus.buildings.find(b=>b.style==="roof-garden");
  assert.equal(back,garden.bounds[3]);
  const [viewX,viewZ]=stop.view;
  assert.ok(viewX>left && viewX<right && viewZ>back && viewZ<stop.rail[1]);
  for (let car=0;car<4;car++) {
    const {position:[x,,z]}=campus.trainPoint(stop.offset-car*11.65);
    assert.ok(x-5.47>left && x+5.47<right && z-1.52>back && z+1.52<front);
    assert.equal(campus.buildingAt(x,z,1.6),undefined);
  }
  let floor=campus.surface(left-1,viewZ);
  for (let x=left-1;x<=right+1;x+=.25) {
    const next=campus.surface(x,viewZ,floor);
    assert.ok(next!==null && Math.abs(next-floor)<.62);
    assert.equal(campus.buildingAt(x,viewZ,.35),undefined);
    floor=next;
  }
  assert.equal(campus.buildingAt(viewX,front-.25),hall);
  assert.equal(campus.surface(viewX,front+1),null);
});

test("the marked C5 wing and C6 share C1's axes and the train follows the quay through C6", () => {
  const wings=vm.runInContext("CampusPlan.cityWings",context);
  const unit=(a,b)=>{
    const length=campus.distance(a,b);
    return [(b[0]-a[0])/length,(b[1]-a[1])/length];
  };
  const [a,b]=wings.C1[0][3],along=unit(a,b);
  const red=wings.C5[0][3],station=wings.C6[1][3];
  const parallel=(u,v)=>Math.abs(u[0]*v[1]-u[1]*v[0])<.002;
  assert.ok(parallel(unit(red[0],red[3]),[-along[1],along[0]]));
  assert.ok(parallel(unit(station[0],station[1]),along));
  const lowRoof=wings.C1[1][3],endWing=wings.C6[2][3],corner=endWing[2];
  const lineDistance=(p,a,b)=>{
    const [dx,dz]=unit(a,b);
    return Math.abs((p[0]-a[0])*dz-(p[1]-a[1])*dx);
  };
  assert.ok(lineDistance(corner,lowRoof[3],lowRoof[4])<.05,"C1 return points to the C6 courtyard corner");
  assert.ok(lineDistance(corner,red[2],red[3])<.05,"the short ends facing the fountain line up");
  const gap=lineDistance(corner,red[3],red[0]);
  assert.ok(gap>15 && gap<20,"the stair passage separates C5 and the facing end wall of C6");
  assert.equal(wings.C5[1][3][0][1],wings.C5[1][3][1][1]);
  assert.equal(wings.C5[2][3][0][1],wings.C5[2][3][1][1]);

  const stop=campus.stops.find(s=>s.id==="C");
  let previousX=Infinity;
  for(let t=-110;t<86;t+=.5) {
    const {position:[x,y,z],yaw}=campus.trainPoint(stop.offset+t);
    assert.ok(x<previousX,"the route advances along the bank without turning back into the plaza");
    previousX=x;
    for(const side of [-1.65,1.65]) {
      const px=x+side*Math.cos(yaw),pz=z+side*Math.sin(yaw);
      assert.equal(campus.isWater([px,pz]),false);
      assert.ok(campus.ground(px,pz)<y+.08,"the bank clears the carriage");
      const deck=campus.bridgeDeckAt(px,pz);
      if(deck!==null) assert.ok(deck-.73>y+3.53+.45,"the full carriage clears the bridge");
    }
  }
  for(const marker of [[1020,697],[1002,697],[980,692.3],[940,681],[903,652.5]]) {
    const [x,z]=campus.mapPoint(marker);
    assert.ok(campus.rail.some((p,i)=>{
      const q=campus.rail[(i+1)%campus.rail.length];
      if(x<Math.min(p[0],q[0]) || x>Math.max(p[0],q[0]) || p[0]===q[0]) return false;
      const f=(x-p[0])/(q[0]-p[0]);
      return Math.abs(p[1]+f*(q[1]-p[1])-z)<.9;
    }),"rail follows the marked approach, crossing, berth and bridge");
  }
});

test("Central berths all four cars at door height on its straight platform", () => {
  const stop=campus.stops.find(s=>s.id==="C");
  const {position:[cx,railY,cz],yaw}=campus.trainPoint(stop.offset);
  const at=(t,s)=>[cx+t*Math.sin(yaw)-s*Math.cos(yaw),cz-t*Math.cos(yaw)-s*Math.sin(yaw)];
  const platformY=campus.surface(...stop.platform);
  const view=campus.viewpoints.find(v=>v.zone==="C" && v.platformView);
  const c6=campus.buildings.find(lot=>lot.code==="C6");
  assert.equal(campus.centralStationFloor(...campus.mapPoint([1030,701])),undefined,"old C5-side berth is clear");
  assert.equal(campus.surface(...view.view),platformY);
  assert.equal(campus.surface(...at(-28.4,6.25)),null,"the ticket press has a solid base");
  const ticketApproach=at(-27.6,6.25);
  assert.equal(campus.surface(...ticketApproach),platformY);
  assert.equal(campus.buildingAt(...ticketApproach,.35),undefined);
  assert.ok(campus.distance(view.view,ticketApproach)<8,"the flag is reachable inside the trial entrance");
  assert.ok(Math.abs(platformY-(railY+.82))<.05);
  for(let t=-40.4;t<=5.47;t+=.4) {
    const pose=campus.trainPoint(stop.offset+t);
    assert.ok(Math.abs(pose.yaw-yaw)<1e-6);
    for(const s of [-1.6,1.6,3.7]) assert.ok(footprintContains(c6,...at(t,s)),"cars and boarding edge are inside C6");
    for(const s of [1.75,3.7]) {
      assert.equal(campus.surface(...at(t,s)),platformY);
      assert.equal(campus.buildingAt(...at(t,s),.35),undefined);
    }
    assert.ok(campus.surface(...at(t,1.45))<platformY-.6);
  }
  const foot=campus.viewpoints.find(v=>v.name==="中央站 · 石阶下望向站台");
  let start=foot.view,previous=campus.surface(...start);
  for(const end of [at(-47,5),at(-42,5),at(-39,5)]) {
    for(let i=1;i<=80;i++) {
      const p=start.map((v,k)=>v+(end[k]-v)*i/80);
      const y=campus.surface(...p,previous);
      assert.notEqual(y,null);
      assert.equal(campus.buildingAt(...p,.35),undefined);
      assert.ok(Math.abs(y-previous)<.20,"continuous approach from the outdoor stairs");
      previous=y;
    }
    start=end;
  }
  assert.ok(Math.abs(previous-platformY)<1e-6);
});

test("only the pale C6 wing spans the train from the stair plaza to the bridge", () => {
  const wings=vm.runInContext("CampusPlan.cityWings.C6",context).map(([,finish,,points])=>({
    finish,outline:points.map(campus.mapPoint)
  }));
  const stop=campus.stops.find(s=>s.id==="C");
  const crossed=wings.map(()=>false);
  for(let t=-48;t<=12;t+=.2) {
    const {position:[x,,z],yaw}=campus.trainPoint(stop.offset+t);
    for(const side of [-1.65,0,1.65]) {
      const px=x+side*Math.cos(yaw),pz=z+side*Math.sin(yaw);
      for(const [i,wing] of wings.entries()) {
        if(!footprintContains(wing,px,pz)) continue;
        crossed[i]=true;
        assert.equal(wing.finish,"ivory","red wings clear both sides of the train");
      }
      if(t>=-40.4 && t<=5.47) assert.ok(footprintContains(wings[1],px,pz),"all four cars berth under the pale wing");
    }
  }
  assert.deepEqual([...crossed],[false,true,false]);
});

test("Central connects the street, upper entrance, stone stairs and two moving escalators", () => {
  const stop=campus.stops.find(s=>s.id==="C"),{yaw}=campus.trainPoint(stop.offset);
  const [x,z]=stop.rail;
  const at=(t,s)=>[x+t*Math.sin(yaw)-s*Math.cos(yaw),z-t*Math.cos(yaw)-s*Math.sin(yaw)];
  const plan=vm.runInContext("CampusPlan",context);
  const marked=campus.mapPoint(plan.centralEntrance.guide);
  const dx=Math.cos(plan.c1Bearing),dz=Math.sin(plan.c1Bearing);
  const mid=(marked[0]-x)*Math.sin(yaw)-(marked[1]-z)*Math.cos(yaw);
  const sill=-(marked[0]-x)*Math.cos(yaw)-(marked[1]-z)*Math.sin(yaw);
  const lower=campus.surface(...stop.platform),upper=campus.surface(...at(mid,sill-.45));
  assert.ok(upper-lower>3.5);
  function trace(a,b) {
    let h=campus.surface(...a);
    const steps=Math.ceil(campus.distance(a,b)/.14);
    for(let i=1;i<=steps;i++) {
      const p=a.map((v,k)=>v+(b[k]-v)*i/steps);
      const y=campus.surface(...p,h);
      assert.notEqual(y,null);
      assert.equal(campus.buildingAt(...p,.35),undefined);
      assert.ok(Math.abs(y-h)<.25);
      h=y;
    }
    return h;
  }
  const [cx,cz]=campus.mapPoint([978,758]);
  // Look uphill from the track. Positive v is to the visitor's left.
  const court=(u,v)=>[cx+u*dz+v*dx,cz-u*dx+v*dz];
  const door=(t,s)=>[marked[0]+t*dx-s*dz,marked[1]+t*dz+s*dx];
  assert.deepEqual([...campus.terrainLabels.find(p=>p.code==="C6 北门 · 中央站入口").center],[...marked]);
  assert.equal(campus.buildingAt(...door(0,-1),.35),undefined);
  assert.equal(campus.buildingAt(...door(2.8,0),.35).style,"station-hall");
  assert.equal(campus.surface(...door(2.8,0)),null);
  assert.equal(campus.centralStationFloor(...court(9,13)),undefined,"old fountain-side porch removed");
  for(const side of [-1,1]) {
    const points=[[54,.4],[48,-.2],[34,-1.6],[33,-1.6+side*2.9],
      [32,-1.6+side*2.9],[20,-1.6+side*2.9],[12,-1.6+side*2.9],
      [6,-7],[7,-14],[10,-29]].map(([u,v])=>court(u,v));
    points.push(door(0,14),door(0,0),door(0,-1.7));
    for(let i=1;i<points.length;i++) {
      trace(points[i-1],points[i]);
      trace(points[i],points[i-1]);
    }
    assert.ok(upper-campus.surface(...points[0])>3.5);
    assert.equal(trace(door(side,1),at(mid-side,3.8)),lower);
    assert.equal(trace(at(mid-side,3.8),door(side,0)),upper);
  }
  assert.equal(campus.surface(...at(mid+3.2,sill-.10)),null);
  const windows=campus.viewpoints.find(v=>v.name==="中央站 · 下层临窗厅");
  assert.equal(trace(windows.view,at(mid,3.8)),lower);
  assert.equal(campus.surface(...at(mid+2.02,14)),null);
  assert.equal(campus.escalatorVelocity(...at(mid,14)),null);
  for(const dir of [-1,1]) {
    let p=at(mid+2.85*dir,dir<0 ? 18.4 : 10.58);
    assert.ok(campus.escalatorVelocity(...p));
    for(let i=0;i<300;i++) {
      const v=campus.escalatorVelocity(...p);
      if(!v) break;
      const next=p.map((n,k)=>n+v[k]/30);
      assert.notEqual(campus.surface(...next),null);
      assert.equal(campus.buildingAt(...next,.35),undefined);
      p=next;
    }
    assert.equal(campus.escalatorVelocity(...p),null);
    assert.equal(campus.surface(...p),dir<0 ? lower : upper);
  }
});

test("Rainbow Bridge and Chunsun platforms follow their bends at passenger height", () => {
  for(const stop of campus.stops.filter(s=>s.id==="D" || s.id==="E")) {
    const floor=campus.surface(...stop.platform);
    assert.ok(floor>campus.ground(...stop.rail));
    for(let t=-10;t<=10;t+=.5) {
      const {position:[x,,z],yaw}=campus.trainPoint(stop.offset+t);
      const s=4.1*stop.platformSide;
      const p=[x+s*Math.cos(yaw),z+s*Math.sin(yaw)];
      assert.equal(campus.surface(...p),floor);
      assert.equal(campus.buildingAt(...p,.35),undefined);
    }
  }
});

test("the full rail loop clears buildings and reaches the stations in order", () => {
  let previous = -1;
  for (const stop of campus.stops) {
    const {position: [x,,z]} = campus.trainPoint(stop.offset);
    assert.ok(campus.distance(stop.rail, [x,z]) < .01, stop.station);
    assert.ok(stop.offset > previous, stop.station);
    previous = stop.offset;
  }
  for (let offset = 0; offset < campus.railLength; offset += .5) {
    const {position: [x,,z]} = campus.trainPoint(offset);
    assert.equal(campus.buildingAt(x, z, 1.6), undefined, `train at ${offset}`);
  }
});

test("C district upper wings follow their ground-floor lots and the two south towers rise above the lakeside row", () => {
  const heights=new Map();
  const architecture=vm.runInContext("CampusArchitecture",context);
  const mesh=vm.runInContext("new Lake3D.Mesh()",context);
  for (const lot of campus.buildings.filter(b=>b.zone==="C")) {
    const roofs=[];
    const roof=(outline,y)=>{
      roofs.push(y);
      for (const [i,a] of outline.entries()) {
        const b=outline[(i+1)%outline.length];
        for (let step=0;step<=8;step++) {
          const [x,z]=a.map((v,k)=>v+(b[k]-v)*step/8);
          const hit=campus.buildingAt(x,z,.04);
          if(lot.code==="C6") assert.ok(footprintContains(lot,x,z),"C6 roof stays over the station");
          else assert.equal(hit,lot,"upper wing stays within its collision footprint");
        }
      }
    };
    architecture.create(mesh,campus.ground,roof,undefined,campus.mapPoint).cityBlock(lot);
    assert.ok(new Set(roofs).size>=3,"each group has a lobby and wings of different heights");
    heights.set(lot.code||lot.style,Math.max(...roofs));
  }
  const lakeRoof=Math.max(...["C5","C4","C6"].map(key=>heights.get(key)));
  for (const code of ["C2","C3"]) assert.ok(heights.get(code)>lakeRoof+6);
  assert.ok(mesh.data.every(Number.isFinite));
});

test("D district wings stay over their lots and leave the tower ring and cafe paths open", () => {
  const plan=vm.runInContext("CampusPlan",context);
  for (const building of campus.buildings.filter(b=>b.zone==="D")) {
    for (const [,,,outline] of plan.cityWings[building.code || building.style] || []) {
      for (const [i,p] of outline.entries()) {
        const q=outline[(i+1)%outline.length];
        for (let j=0;j<=10;j++) {
          const point=campus.mapPoint(p.map((v,k)=>v+(q[k]-v)*j/10));
          assert.equal(campus.buildingAt(...point,.05),building,building.code || building.style);
        }
      }
    }
  }
  for (const t of Array.from({length:80},(_,i)=>i*Math.PI/40)) {
    assert.equal(lot(641+20.5*Math.cos(t),732+20.5*Math.sin(t)),undefined);
  }
  for (const [x,z] of [[791,732],[776,736],[775,723],[787,720]]) assert.equal(lot(x,z)?.style,"clover");
  for (const [x,z] of [[758,723],[784,708],[809,733],[785,753],[542,684]]) assert.equal(lot(x,z),undefined);
  assert.equal(lot(558,693)?.code,"D7");
});

test("A garden connects to the courtyard above the rail and B15 keeps three groups of low halls", () => {
  const at=(x,z)=>campus.surface(...campus.mapPoint([x,z]));
  for (const x of [1261,1298]) {
    let height=at(x,425);
    for (let z=425;z<=494;z+=.25) {
      const next=at(x,z), building=lot(x,z);
      assert.ok(!building || building.style==="roof-garden");
      assert.ok(next!==null && Math.abs(next-height)<.25);
      height=next;
    }
    assert.ok(height>at(x,501)+4);
  }
  assert.equal(at(1280,436),null,"reflecting pool");
  assert.equal(at(1280,474),null,"open lightwell");
  for (const [x,z] of [[1370,597],[1353,653],[1293,698]]) assert.equal(lot(x,z).style,"timber");
  for (const [x,z] of [[1370,635],[1330,686],[1308,705]]) assert.equal(lot(x,z),undefined);
  assert.equal(at(1399,649),null);
});

test("B15 lanes join the two bank bridges while water stays open beside the crossings", () => {
  const route=[[1419,614],[1392,614],[1391,620.5],[1375,620.5],[1374,628],[1368,647],
    [1363,650],[1361.2,656.6],[1360.6,657.55],[1357,659],[1354.5,666],[1354,672],[1346,681],[1335,694],
    [1331,699],[1337,710],[1334.8,713.7],[1330.5,715.6],[1323,719],[1307,721],[1309,745]].map(campus.mapPoint);
  let floor=campus.surface(...route[0]);
  for (let i=1;i<route.length;i++) {
    const a=route[i-1], b=route[i];
    for (let j=1;j<=50;j++) {
      const p=a.map((v,k)=>v+(b[k]-v)*j/50), next=campus.surface(...p,floor);
      assert.equal(campus.buildingAt(...p,.36),undefined);
      assert.ok(next!==null && Math.abs(next-floor)<.25,`continuous deck on segment ${i}`);
      floor=next;
    }
  }
  for (const p of [[1360,637],[1344,691],[1399,649]]) assert.equal(campus.surface(...campus.mapPoint(p)),null);
});

test("B office upper wings clear the diagonal streets and the two rear towers rise above the arcade", () => {
  const plan=vm.runInContext("CampusPlan",context), levels={};
  for (const lot of campus.buildings.filter(b=>b.zone==="B" && b.style!=="timber")) {
    const wings=plan.cityWings[lot.code || lot.style];
    levels[lot.code || lot.style]=Math.max(...wings.map(([height])=>height));
    for (const [,,,outline] of wings) for (const [i,p] of outline.entries()) {
      const q=outline[(i+1)%outline.length];
      for (let j=0;j<=20;j++) {
        const point=campus.mapPoint(p.map((v,k)=>v+(q[k]-v)*j/20));
        if(lot.code==="B3") assert.ok(footprintContains(lot,...point),"B3's roof stays over its open station floor");
        else assert.equal(campus.buildingAt(...point,.04),lot);
      }
    }
  }
  for (const code of ["B8","B10"]) assert.ok(levels[code]>levels.B3+2);
});

test("B2 wraps its court between the bridgehead stairs and the north arcade pool", () => {
  // Bridge-facing wing, pale poolside wing and inland red wing in the 00:55 orbit.
  for(const [x,z] of [[1472,638],[1453,662],[1481,689]]) assert.equal(lot(x,z)?.code,"B2");
  for(const [x,z] of [[1442,614],[1442,626],[1432,633],[1475,655],[1468,676],[1512,690]]) {
    const p=campus.mapPoint([x,z]);
    assert.equal(campus.buildingAt(...p,.35),undefined);
    assert.notEqual(campus.surface(...p),null);
  }
});

test("B2 bridgehead wing is slender with its short front beside the square wing",()=>{
  const wings=vm.runInContext("CampusPlan.cityWings.B2",context);
  const bridge=wings[0][3], square=wings.at(-1)[3];
  const midpoint=(a,b)=>a.map((v,k)=>(v+b[k])/2);
  const front=midpoint(bridge[4],bridge[5]), rear=midpoint(bridge[1],bridge[2]);
  const width=campus.distance(bridge[4],bridge[5]), depth=campus.distance(front,rear);
  assert.ok(depth>2.4*width);
  // At 00:16 the two pools run away from the camera along the plan's (1,1) axis.
  const squareFront=midpoint(square.at(-1),square[0]);
  for(const p of [bridge[4],bridge[5]]) assert.ok(Math.abs(p[0]+p[1]-squareFront[0]-squareFront[1])<4);
});

test("four cars berth within B3 with continuous platform exits to the low quay",()=>{
  const stop=campus.stops.find(s=>s.id==="B"), hall=campus.buildings.find(l=>l.code==="B3");
  const station=vm.runInContext("CampusPlan.b3Station",context);
  const at=(t,s)=>campus.mapPoint(station.point(t,s));
  const floor=campus.surface(...stop.platform);
  for(const p of [stop.platform,stop.view,campus.viewpoints.find(v=>v.zone==="B" && v.platformView).view]) {
    assert.ok(footprintContains(hall,...p));
    assert.equal(campus.surface(...p),floor);
  }
  for(let offset=-3*11.65-5.5;offset<=5.5;offset+=.25) {
    const t=station.stopT+offset, {position:[x,y,z]}=campus.trainPoint(stop.offset+offset);
    assert.ok(campus.distance([x,z],at(t,0))<.001);
    assert.ok(hall.courtY-.32>y+3.52);
    assert.ok(Math.abs(floor-y-.8)<.05);
    for(const s of [-1.45,1.45,station.platformEdge+.35]) {
      const p=at(t,s);
      assert.ok(footprintContains(hall,...p));
      assert.equal(campus.buildingAt(...p,.2),undefined);
    }
  }
  for(const dir of [-1,1]) {
    let y=floor;
    for(let t=0;t<32;t+=.25) {
      const p=at(dir*t,3.8),next=campus.surface(...p,y);
      assert.equal(campus.buildingAt(...p,.35),undefined);
      assert.ok(next!==null && Math.abs(next-y)<.09);
      y=next;
    }
    assert.ok(floor-y>.9);
  }
});

test("B bridgehead stairs and the long office street join the low quay to the same upper court", () => {
  const floor=(x,z)=>campus.surface(...campus.mapPoint([x,z]));
  const upper=floor(1470,618);
  function walk(x0,x1,z,maxStep) {
    let prev=floor(x0,z);
    const direction=Math.sign(x1-x0);
    for(let x=x0+direction*.25;direction*(x-x1)<=0;x+=direction*.25) {
      const p=campus.mapPoint([x,z]), next=campus.surface(...p,prev);
      assert.equal(campus.buildingAt(...p,.35),undefined);
      assert.ok(next!==null && Math.abs(next-prev)<=maxStep,`broken grade at ${x},${z}`);
      assert.ok(direction*(next-prev)>=-.001);
      prev=next;
    }
    return prev;
  }
  for(const [start,end,z,step] of [[1425,1450,614,.20],[1282,1397,773,.03]]) {
    const high=walk(start,end,z,step), low=walk(end,start,z,step);
    assert.ok(high-low>3.7);
    assert.ok(Math.abs(high-upper)<.05);
  }
  for(const [x,z] of [[1486,584],[1557,664],[1397,772],[1460,783],[1360,784]]) {
    assert.ok(Math.abs(floor(x,z)-upper)<.05,`upper street at ${x},${z}`);
  }
  for(const [x,z] of [[1436,585],[1427,641],[1410,695],[1347,749],[1448,679],[1418,704]]) {
    assert.ok(floor(x,z)!==null && upper-floor(x,z)>3.6,`lower promenade at ${x},${z}`);
  }
  for(const [x,z] of [[1450,688],[1420,715]]) assert.equal(floor(x,z),null);
  for(const [x,z] of [[1459,695],[1429,724]]) assert.ok(floor(x,z)!==null && floor(x,z)<upper-3);
});

test("B15's three timber stairs descend from the quay and stop at open water", () => {
  for (const [start,end] of [
    [[1356,592],[1372,577]], [[1329,667],[1342,661]], [[1279,692],[1303,688]],
  ]) {
    const a=campus.mapPoint(start), b=campus.mapPoint(end), length=campus.distance(a,b);
    const dx=(b[0]-a[0])/length, dz=(b[1]-a[1])/length;
    const point=(depth,along=0)=>[(a[0]+b[0])/2+dz*depth+dx*along,(a[1]+b[1])/2-dx*depth+dz*along];
    for (const along of [-1,0,1]) {
      const quay=campus.surface(...point(-1,along));
      let previous=quay;
      for (let i=0;i<=48;i++) {
        const p=point(-1+i*.10,along), y=campus.surface(...p,previous);
        assert.equal(campus.buildingAt(...p,.35),undefined);
        assert.ok(y!==null && Math.abs(y-previous)<=.17);
        previous=y;
      }
      assert.ok(quay-previous>.6);
      assert.equal(campus.surface(...point(4.1,along)),null);
    }
    for (const along of [-4,4]) assert.equal(campus.surface(...point(2.5,along)),null);
  }
});

test("the lakeside railway and low paths clear all three occupied bridge decks", () => {
  const at=(x,z,h)=>campus.surface(...campus.mapPoint([x,z]),h);
  for (const [x,z,slope] of [[1117.3,696,0],[903,652.5,1.35],[686.65,610.1,0]]) {
    const [px,pz]=campus.mapPoint([x,z]);
    let nearest, error=Infinity;
    for (let s=0;s<campus.railLength;s+=.5) {
      const {position:p}=campus.trainPoint(s), d=Math.hypot(p[0]-px,p[2]-pz);
      if (d<error) {nearest=p;error=d;}
    }
    assert.ok(error<.45);
    const platform=at(x,z,nearest[1]), deck=at(x,z);
    assert.ok(Math.abs(nearest[1]-platform-.22)<.02);
    assert.ok(deck-.08-.73 > nearest[1]+3.53+.45,"soffit clears train roof and equipment");
    assert.equal(at(x,z,deck),deck);
    let floor=at(x-12,z-12*slope);
    for (let dx=-12;dx<=12;dx+=.25) {
      const next=at(x+dx,z+dx*slope,floor);
      assert.ok(next!==null && Math.abs(next-floor)<.3,"low route stays continuous under the deck");
      floor=next;
    }
  }
  assert.ok(at(1115.5,706)>at(1116,759)+1,"the bridge landing clears the raised cross street");
});

test("the south gate and shore paths join the raised C streets continuously", () => {
  function trace(route) {
    const path=route.map(campus.mapPoint);
    const start=campus.surface(...path[0]);
    let floor=start;
    for (let j=1;j<path.length;j++) {
      const p=path[j-1], q=path[j], steps=Math.ceil(campus.distance(p,q)/.22);
      for (let i=1;i<=steps;i++) {
        const pos=p.map((n,k)=>n+(q[k]-n)*i/steps), next=campus.surface(...pos,floor);
        assert.equal(campus.buildingAt(...pos,.35),undefined);
        assert.ok(next!==null && Math.abs(next-floor)<.30,JSON.stringify({route,j,i,next,floor}));
        floor=next;
      }
    }
    return floor-start;
  }
  const gate=[900.8,866], gateY=campus.surface(...campus.mapPoint(gate));
  const northRail=campus.ground(...campus.mapPoint([1008,696]));
  const heights=[[958,782],[1045,782],[1145,782]].map(p=>campus.ground(...campus.mapPoint(p)));
  for(const y of heights) assert.ok(y>northRail+3 && y>gateY+3);
  for (const route of [
    [gate,[900.8,821],[976,821],[995,830],[1012,838],[1166,838]],
    [[994,828],[1001,811],[1003,785],[1022,764],[1032,760],[1198,760],[1255,773]],
    [[898,724],[913,724],[919,723],[930,726]],
    [[1125,703.5],[1125,732],[1125,747],[1117,758]],
  ]) {
    const change=trace(route),reverse=trace(route.slice().reverse());
    assert.ok(Math.abs(change+reverse)<.001);
    if (route[0][0]===1125) assert.ok(change>3.7 && change<5.2);
    else assert.ok(Math.abs(change)<1.65,JSON.stringify({route,change}));
  }
  for (const x of [1113.7,1117.3]) {
    const path=[[x,758],[x,598]];
    assert.ok(trace(path)>1);
    assert.ok(trace(path.reverse())<-1);
  }
  assert.equal(campus.surface(...campus.mapPoint([1115.5,666.5])),null,"the central planter separates the footways");
  assert.ok(Math.abs(trace([[1115.5,571],[1115.5,600]]))<.1);
});

test("C waterfront facades meet two street levels and the marked flights climb inland", () => {
  const surface=p=>campus.surface(...campus.mapPoint(p));
  for(const [north,south] of [
    [[1140,702],[1140,750]],[[1075,718],[1075,750]],[[948,675],[945,709]]
  ]) assert.ok(surface(south)-surface(north)>3.8);

  // The fountain flight is covered by the courtyard test. Walk the other four
  // from the promenade to their upper landings, including the Moon Bridge sidewalk.
  for(const [foot,landing] of [
    [[1106,704],[1106,731]],[[1125,704],[1125,731]],
    [[919,671],[914,701]],[[890.8,664.8],[890.674,671.624]]
  ]) {
    let y=surface(foot),risers=0;
    for(let i=1;i<=200;i++) {
      const p=foot.map((v,k)=>v+(landing[k]-v)*i/200);
      const at=campus.mapPoint(p),next=campus.surface(...at,y);
      assert.equal(campus.buildingAt(...at,.35),undefined);
      assert.notEqual(next,null);
      const rise=next-y;
      assert.ok(rise>=-1e-6 && rise<=.18);
      if(rise>.07) risers++;
      y=next;
    }
    assert.ok(risers>=15 && y-surface(foot)>3);
  }
  const slope=[817,821,825,829,833].map(z=>surface([1145,z]));
  assert.ok(slope[0]-slope.at(-1)>4);
  for(let i=1;i<slope.length;i++) assert.ok(slope[i]<slope[i-1]);
});

test("the D and G approaches continue along both sides of the rainbow bridge", () => {
  const bridge=campus.bridges.find(b=>b.kind==="rainbow");
  const [u,v]=bridge.axis;
  for (const side of [-1.7,1.7]) {
    let floor;
    for (let z=677;z>=511;z-=.2) {
      const [px,pz]=campus.mapPoint([660+(675-z)*.41,z]);
      const x=px-v*side, depth=pz+u*side, next=campus.surface(x,depth,floor);
      assert.equal(campus.buildingAt(x,depth,.35),undefined);
      assert.ok(next!==null && (floor===undefined || Math.abs(floor-next)<.30));
      floor=next;
    }
  }
});

test("the Moon Bridge has a level main span and continuous curved approaches", () => {
  const span=campus.bridges.find(b=>b.kind==="avenue");
  const ramps=campus.bridges.filter(b=>b.kind==="approach");
  assert.equal(ramps.length,2);
  for (const ramp of ramps) {
    assert.ok([span.start,span.end].some(p=>campus.distance(p,ramp.end)<1e-6));
    for (const side of [-6.5,0,6.5]) {
      let floor;
      for (let i=1;i<ramp.path.length;i++) {
        const a=ramp.path[i-1], b=ramp.path[i];
        for (let j=0;j<=12;j++) {
          const x=a[0]+(b[0]-a[0])*j/12-ramp.axis[1]*side;
          const z=a[1]+(b[1]-a[1])*j/12+ramp.axis[0]*side;
          const next=campus.surface(x,z,floor);
          assert.ok(next!==null && (floor===undefined || Math.abs(next-floor)<.3));
          assert.equal(campus.buildingAt(x,z,.35),undefined);
          floor=next;
        }
      }
    }
  }
  const levels=[0,.25,.5,.75,1].map(t=>campus.surface(...span.start.map((v,i)=>v+t*(span.end[i]-v))));
  assert.ok(Math.max(...levels)-Math.min(...levels)<.3);
});

test("the north avenue descends to the gate and stays level across the G–H crossing", () => {
  const approach=campus.bridges.find(b=>b.name==="月亮桥北引桥");
  const avenue=campus.avenues.find(line=>campus.distance(line.at(-1),approach.start)<.01);
  const route=[...approach.path].reverse().concat([...avenue].reverse().slice(1));
  let y=campus.surface(...route[0]);
  const high=y;
  for(let i=1;i<route.length;i++) {
    const a=route[i-1], b=route[i], length=campus.distance(a,b), steps=Math.ceil(length/.25);
    for(let j=1;j<=steps;j++) {
      const p=a.map((v,k)=>v+(b[k]-v)*j/steps), next=campus.surface(...p,y);
      assert.equal(campus.buildingAt(...p,.35),undefined);
      assert.ok(next!==null && next<=y+.001 && y-next<.05*length/steps+.001,`northbound grade at ${p}: ${y} to ${next}`);
      y=next;
    }
  }
  assert.ok(high-y>4.8);
  const floor=(x,z)=>campus.surface(...campus.mapPoint([x,z]));
  assert.ok(floor(997,523)>high-.4 && floor(1035,385)>y+1.5);
  for(const [x,z,dx,dz] of [[978,537,.44,.90],[989,532,.38,.92],[1006,510,.74,.67]]) {
    const point=d=>[x+d*dx,z+d*dz];
    const crossing=[point(-12),point(18)];
    walk(crossing);
    walk(crossing.reverse());
    for(let d=-9;d<=9;d++) assert.ok(Math.abs(floor(...point(d))-floor(x,z))<.18);
  }
  assert.ok(floor(971,560)>high-.2);
});

test("the Moon Bridge descends gradually to the south gate with flush C and D verges", () => {
  const approach=campus.bridges.find(b=>b.name==="月亮桥南引桥");
  const street=campus.bridges.find(b=>b.kind==="southStreet");
  const route=[...approach.path].reverse().concat([...street.path].reverse().slice(1));
  let last=route[0], high=campus.bridgeDeckAt(...last), y=high;
  for(const end of route.slice(1)) {
    const start=last, steps=Math.ceil(campus.distance(start,end));
    for(let i=1;i<=steps;i++) {
      const p=start.map((v,k)=>v+(end[k]-v)*i/steps);
      const next=campus.bridgeDeckAt(...p);
      assert.notEqual(next,null);
      const drop=y-next;
      assert.ok(drop>=-1e-6 && drop<=.05*campus.distance(last,p)+1e-6);
      last=p; y=next;
    }
  }
  assert.ok(high-y>4.8);
  for(const z of [687,705,724,755,794,821]) {
    const deck=campus.bridgeDeckAt(...campus.mapPoint([898,z]));
    for(const direction of [-1,1]) {
      let floor=deck;
      for(let dx=0;dx<=12;dx+=.25) {
        const p=campus.mapPoint([898+dx*direction,z]);
        const next=campus.surface(...p,floor);
        assert.notEqual(next,null);
        assert.ok(Math.abs(next-floor)<.26,`sidewalk step at ${p}`);
        if(dx>=8 && dx<=10) assert.ok(Math.abs(next-deck)<.26);
        floor=next;
      }
    }
  }
  const crossing=campus.mapPoint([903,652.5]);
  assert.ok(campus.bridgeDeckAt(...crossing)-campus.ground(...crossing)>5);
});

test("C bank height layers keep a low quay and railway beneath the raised crossings", () => {
  const terrain=(x,z)=>campus.ground(...campus.mapPoint([x,z]));
  const deck=(x,z)=>campus.bridgeDeckAt(...campus.mapPoint([x,z]));
  assert.ok(terrain(1075,690)<terrain(1075,696)-.35);
  assert.ok(terrain(1075,696)<terrain(1075,740)-1);
  assert.ok(terrain(1115.5,716)>terrain(1115.5,741)+1);
  assert.ok(Math.abs(terrain(1115.5,716)-terrain(1121,716))<.01);
  assert.ok(deck(1115.5,696)-terrain(1115.5,696)>5);
  assert.equal(deck(1075,760),null);
  const moon=campus.bridges.find(b=>b.kind==="avenue");
  const center=moon.start.map((v,i)=>(v+moon.end[i])/2);
  assert.ok(campus.isWater(center));
  assert.ok(Math.abs(campus.bridgeDeckAt(...center)-(12.222-3.3)*moon.width/20.015)<.001);
});

test("the perimeter roads join C at both ends, keep two narrow footways, and can be walked both ways", () => {
  const routes=campus.ringRoads;
  const walkways=routes.filter(road=>road.kind==="walk");
  assert.deepEqual(Array.from(walkways,road=>road.id),["east-footway","west-footway"]);
  assert.ok(walkways.every(road=>road.width<5));
  for(const [i,road] of routes.entries()) {
    assert.ok(campus.distance(road.points.at(-1),routes[(i+1)%routes.length].points[0])<.001,road.id);
    if (road.frames) for(const {x,z} of road.frames) assert.equal(campus.buildingAt(x,z,road.outer),undefined,road.id);
  }
  const cRoad=routes.find(road=>road.id==="c-south");
  assert.deepEqual([...cRoad.points[0]],[...campus.mapPoint([898,821])]);
  assert.deepEqual([...cRoad.points.at(-1)],[...campus.mapPoint([1230,811])]);
  for(const id of ["southwest-road","southeast-road","northwest-road","east-footway"]) {
    const road=routes.find(item=>item.id===id);
    const span=road.frames.filter(frame=>frame.water);
    assert.ok(span.length>=2,`${id} crosses a canal`);
    for(const {x,z,y} of span) assert.ok(y>=2.24 && Math.abs(campus.surface(x,z,y)-y)<.05,id);
  }
  const loop=routes.flatMap(road=>Array.from(road.points).slice(0,-1));
  walkWorldPath([...loop,loop[0]]);
  walkWorldPath([loop[0],...loop.slice(1).reverse(),loop[0]]);
});

test("the southwest tunnel stays at road level below a separate walkable pond garden", () => {
  const road=campus.ringRoads.find(road=>road.kind==="tunnel");
  const {first,last,clearance,roofY}=road.tunnel;
  const garden=campus.tunnelGarden;
  assert.ok(clearance>=4.3);
  const middle=road.frames[Math.floor((first+last)/2)];
  assert.ok(Math.abs(campus.ground(middle.x,middle.z)-middle.y)<.5);
  assert.ok(roofY>=middle.y+clearance+.6);
  assert.equal(campus.surface(middle.x,middle.z),roofY);
  assert.equal(campus.surface(middle.x,middle.z,roofY),roofY);
  assert.equal(campus.surface(middle.x,middle.z,middle.y),middle.y);
  const wet=garden.point(.42,-12), foot=garden.point(.45,-23);
  assert.equal(campus.surface(...wet,roofY),null);
  assert.ok(Math.abs(walkWorldPath([garden.access.a,garden.access.b,foot])-roofY)<.12);
  assert.ok(Math.abs(walkWorldPath([foot,garden.access.b,garden.access.a])-campus.ground(...garden.access.a))<.2);
  walkWorldPath([foot,...garden.bridge,garden.point(.75,-20)],roofY);
});
