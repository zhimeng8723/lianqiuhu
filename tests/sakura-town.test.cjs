const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const layout = import("../activities/sakura-town/source/src/district-layout.js");
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve("../activities/sakura-town/runtime/assets/park-art.js"), "utf8"), context);
for (const name of ["renderer", "render-settings", "urban-quarter", "plan", "architecture", "sakura-district", "plaza-station", "station-halls", "fountain-court", "island", "campus"]) {
  const file = path.join(__dirname, "..", "assets", name + ".js");
  vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
}
const campus = vm.runInContext("Campus", context);

test("the Sakura Lanterns entry is reachable only in virtual D", () => {
  const station = campus.stops.find(stop => stop.id === "D");
  assert.equal(station.name, "城市大学院落");
  assert.equal(station.virtualName, "樱花小镇");
  const stops = campus.viewpoints.filter(spot => spot.activityId === "sakura-town");
  assert.equal(stops.length, 1);
  const [{ view, zone, virtualOnly }] = stops;
  assert.equal(zone, "D");
  assert.equal(virtualOnly, true);
  const height = campus.surface(...view);
  assert.ok(Number.isFinite(height));
  assert.equal(campus.isWater(view), false);
  assert.equal(campus.buildingAt(...view, .35, height), undefined);
  assert.equal(campus.sakuraTownBlocks(...view,.35), false);
});

test("the festival gate, stalls and original D7 doorway leave the flower street walkable", () => {
  for(let x=644;x<=790;x+=.5) {
    assert.equal(campus.sakuraTownBlocks(...campus.mapPoint([x,759]),.35), false, "path at "+x);
  }
  assert.equal(campus.sakuraTownBlocks(...campus.mapPoint([663.8,753]),.35), true);
  for(let depth=-7;depth<=3.5;depth+=.25){
    assert.equal(campus.sakuraTownBlocks(...campus.floorBattleLobby.point(0,depth),.35), false);
  }
});

test("the visor shows the lantern festival name above the arch from the map arrival", async () => {
  const {buildVirtualLandmarks, visibleLabels} = await import("../assets/virtual-world.js");
  const spot = campus.viewpoints.find(view => view.activityId === "sakura-town");
  const [x,z] = spot.target, floor = campus.surface(x,z);
  const target = {id:spot.activityId, kind:"activity", name:"樱花灯会", position:[x,floor,z], yaw:spot.yaw, radius:8};
  const labels = buildVirtualLandmarks(vm.runInContext("new Lake3D.Mesh(48)",context), campus, [target]);
  const [eyeX,eyeZ] = spot.view;
  const render = vm.runInContext("LakeRender",context);
  const camera = {eye:[eyeX,campus.surface(eyeX,eyeZ)+1.7,eyeZ], yaw:spot.yaw, pitch:spot.pitch, glasses:true};
  for (const [width,height,limit] of [[1200,720,5],[844,390,2]]) {
    const [label] = visibleLabels(labels,render.view(camera,width,height),limit,spot.activityId);
    assert.equal(label?.name,"樱花灯会");
    assert.equal(label.position[0],x);
    assert.equal(label.position[2],z);
    assert.ok(label.position[1]>floor+4);
  }
});

test("the illustrated spring sky is local to the visor in D and fades across the outer road", () => {
  const render=vm.runInContext("LakeRender",context);
  const viewAt=(point,options={})=>{
    const [x,z]=campus.mapPoint(point);
    return render.view({eye:[x,8,z],yaw:0,pitch:0,glasses:true,...options},900,600);
  };
  assert.equal(viewAt([644,758]).spring,1);
  assert.equal(viewAt([653,604]).spring,1);
  const edge=viewAt([705,865]).spring;
  assert.ok(edge>0 && edge<1);
  assert.equal(viewAt([993,763]).spring,0);
  assert.equal(viewAt([333,682]).spring,0);
  assert.equal(viewAt([644,758],{district:"cf"}).spring,0);
  assert.equal(viewAt([644,758],{glasses:false}).spring,0);
});

test("both renderers and the lantern game use the same architectural ornaments", async () => {
  const paint = await import("../activities/sakura-town/source/src/festival-style.js");
  const art = vm.runInContext("SakuraTownArt", context);
  for (const [effect, generate] of [["window", paint.windowShader], ["horizon", paint.skylineShader], ["paving", paint.pavingShader],
    ["tile", paint.tileShader], ["blossom", paint.blossomShader], ["petal", paint.petalShader], ["water", paint.waterShader]]) {
    assert.equal(art.style[effect + "GLSL"], generate());
    assert.equal(art.style[effect + "WGSL"], generate(true));
  }
  assert.deepEqual({ ...art.pigments }, paint.pigments);
  for (const name of ["festivalGate", "wallHanging", "silkStandard", "silkLantern0", "silkLantern1", "flowerBed"]) {
    assert.ok(art.models[name].length > 0, name);
  }
  for (const lot of campus.buildings.filter(building => building.zone === "D")) {
    const sites = paint.wallHangingSites(lot);
    assert.deepEqual(JSON.parse(JSON.stringify(art.wallHangingSites(lot))), sites);
    if (lot.code === "D8") assert.equal(sites.length, 2);
    for (const { x, z, nx, nz, lift } of sites) {
      assert.ok(Number.isFinite(x + z + lift) && lift > 3 && Math.abs(Math.hypot(nx, nz) - 1) < 1e-9);
    }
  }
  const window = [[0, 1, 3], [0, 4, 3], [0, 4, 6]];
  assert.deepEqual(JSON.parse(JSON.stringify(art.paneCoordinates(window, 1, 0))), paint.paneCoordinates(window, 1, 0));
});

test("the festival roofs follow the surveyed cornices and leave the round courtyards open", async () => {
  const {drawFestivalRoof}=await import("../activities/sakura-town/source/src/world/festival-roofs.js");
  const {festivalRoofs}=require("../activities/monster-rise/assets/campus.json");
  const art=vm.runInContext("SakuraTownArt",context);
  assert.equal(art.drawFestivalRoof.toString(),drawFestivalRoof.toString());
  const tower=campus.buildings.find(lot=>lot.code==="D8");
  assert.deepEqual(festivalRoofs.find(site=>site.code==="D8").outline,JSON.parse(JSON.stringify(tower.outline)));
  assert.ok(festivalRoofs.some(site=>site.code==="D6" && site.outline.length>4));
  assert.equal(festivalRoofs.filter(site=>site.treatment==="round").length,4);
  assert.ok(festivalRoofs.every(site=>site.code!=="D7"));
  let terraces=0;
  for(const site of festivalRoofs){
    const kinds=new Set(),n=site.outline.length,center=site.outline.reduce(([x,z],[u,v])=>[x+u/n,z+v/n],[0,0]);
    const radius=Math.min(...site.outline.map(([x,z])=>Math.hypot(x-center[0],z-center[1])));
    let top=site.eave,trees=0;
    drawFestivalRoof(site,(kind,a,b,c)=>{
      kinds.add(kind);assert.ok(kind in art.pigments);
      for(const p of [a,b,c]){
        assert.ok(p.length===5 && p.every(Number.isFinite),site.code);
        assert.ok(p[1]>=site.eave-.5 && p[1]<site.eave+8,site.code);
        top=Math.max(top,p[1]);
        if(site.treatment==="round" && ["tile","tileLip","ridge"].includes(kind))
          assert.ok(Math.hypot(p[0]-center[0],p[2]-center[1])>=radius-1.6);
      }
      const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((v,i)=>v-a[i]);
      assert.ok(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>1e-6,site.code);
    },(x,y,z,scale)=>{
      assert.ok(Math.hypot(x-center[0],z-center[1])>radius*.40 && y>site.eave && scale>0);trees++;
    });
    assert.ok(kinds.has("tile") && kinds.has("ridge"));
    assert.equal(trees,site.treatment==="round"?1:0);
    if(site.code==="D8")assert.ok(top>site.eave+3);
    if(kinds.has("leaf") && site.treatment!=="round"){terraces++;assert.ok(kinds.has("bronze") && kinds.has("paving"));}
  }
  assert.ok(terraces>0);
});

test("the park draws the festival's faceted blossoms and lit paper shades", async () => {
  const {PAL}=await import("../activities/sakura-town/source/src/vendor/core/palette.js");
  const {Mesh}=vm.runInContext("Lake3D",context),district=vm.runInContext("SakuraDistrict",context);
  const mesh=new Mesh(48,true),firstTree=campus.mapPoint([636,765]);
  const otherPlots=(x,z)=>Math.hypot(x-firstTree[0],z-firstTree[1])>.01;
  district.layout(campus.mapPoint,()=>0,otherPlots,()=>false).dress(mesh);
  const petals=new Set();
  let litPaper=0;
  for(const {data,used} of mesh.cells.values())for(let i=0;i<used;i+=30){
    const channel=k=>Math.round(data[i+k]*255);
    const rgb=(channel(6)<<16)|(channel(7)<<8)|channel(8);
    if(data[i+9]===Mesh.springPaper && rgb===PAL.lanternLit)litPaper++;
    if(data[i+9]!==Mesh.springBlossom)continue;
    petals.add(rgb);
    for(let k=3;k<6;k++){
      assert.equal(data[i+k],data[i+10+k]);assert.equal(data[i+k],data[i+20+k]);
    }
  }
  assert.deepEqual(petals,new Set([PAL.blossomLight,PAL.blossom,PAL.blossomDeep]));
  assert.ok(litPaper>0);
  const tree=vm.runInContext("SakuraTownArt.models.cherry501",context);
  const detailPaint=new Set(tree.filter(p=>p.nearOnly).map(p=>p.color));
  for(const part of tree)if(!part.nearOnly)detailPaint.delete(part.color);
  assert.ok(detailPaint.size>0);
  for(const layer of [mesh,mesh.details]) {
    const found=new Set();
    for(const {data,used} of layer.cells.values())for(let i=0;i<used;i+=30){
      const rgb=(Math.round(data[i+6]*255)<<16)|(Math.round(data[i+7]*255)<<8)|Math.round(data[i+8]*255);
      if(detailPaint.has(rgb))found.add(rgb);
    }
    assert.deepEqual(found,layer===mesh ? new Set() : detailPaint);
  }
});

test("lantern and puzzle anchors are on walkable D ground and round-trip through the game chart", async () => {
  const { CANDLE_POINT, SPAWN_POINT, PHOTO_POINT, TRAIL_POINT, FOX_COURT, LAMP_POINTS, PUZZLE_COURTS, toCampus, normalAt, campusAt } = await layout;
  const anchors = [SPAWN_POINT, CANDLE_POINT, PHOTO_POINT, TRAIL_POINT, FOX_COURT,
    ...Object.values(LAMP_POINTS), ...Object.values(PUZZLE_COURTS)];
  for (const anchor of anchors) {
    const campusPoint = toCampus(anchor);
    const [x, y, z] = normalAt(...campusPoint);
    assert.ok(Math.abs(Math.hypot(x, y, z) - 1) < 1e-9);
    const recovered = campusAt({ x, y, z });
    assert.ok(campus.distance(campusPoint, recovered) < 1e-8);
    const floor = campus.surface(...campusPoint);
    assert.ok(Number.isFinite(floor), String(anchor));
    assert.equal(campus.isWater(campusPoint), false, String(anchor));
    assert.equal(campus.buildingAt(...campusPoint, .6, floor), undefined, String(anchor));
  }
});
