const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {gunzipSync} = require('node:zlib');

async function loadTerrain() {
  const assets = path.join(__dirname,'../activities/monster-rise/assets');
  const manifest = JSON.parse(fs.readFileSync(path.join(assets,'campus.json')));
  const bytes = gunzipSync(fs.readFileSync(path.join(assets,'campus.bin.gz')));
  const {installTerrain,origin,districtHeight} = await import('../activities/plant-vs-zoo/src/district-terrain.js');
  installTerrain(manifest,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length));
  return {manifest,origin,districtHeight};
}

test('both raids use accessible campus floors and have a continuous route to each objective', async () => {
  const {manifest,origin,districtHeight} = await loadTerrain();
  const {MOUNTAIN_MAP,TUTORIAL_MAP,sampleSurface,findPath} = await import('../activities/plant-vs-zoo/src/mountain-map.js');
  function insideLot(wx,wz,outline) {
    let inside = false;
    for (let i=0,j=outline.length-1; i<outline.length; j=i++) {
      const [ax,az] = outline[i], [bx,bz] = outline[j];
      if ((az>wz)!==(bz>wz) && wx<(bx-ax)*(wz-az)/(bz-az)+ax) inside = !inside;
    }
    return inside;
  }
  for (const map of [TUTORIAL_MAP,MOUNTAIN_MAP]) {
    const game = {map,plants:[],regionStates:Object.fromEntries(map.regions.map(r=>[r.id,'owned']))};
    const nodes = new Map(map.graph.nodes.map(n=>[n.id,n]));
    for (const [from,to] of map.graph.edges) {
      assert.ok(findPath(game,nodes.get(from),nodes.get(to)).length,from+' to '+to);
    }
    for (const p of [map.spawn,map.core,...map.graveSlots,...map.regions.map(r=>r.flag),...map.spawnSlots]) {
      const floor = sampleSurface(p.x,p.z,p.surfaceId,map);
      assert.ok(floor && Math.abs(floor.y-p.y)<.03,p.id ?? 'objective');
    }
    for (const s of map.surfaces.filter(s=>s.kind==='platform')) {
      for (let x=s.minX; x<=s.maxX; x+=1) for (let z=s.minZ; z<=s.maxZ; z+=1) {
        const wx=origin.x-z, wz=origin.z+x;
        assert.ok(districtHeight(x,z)>0 && !manifest.buildings.some(lot=>insideLot(wx,wz,lot.outline)),s.id);
      }
    }
  }
  assert.ok(MOUNTAIN_MAP.regions[1].flag.y > MOUNTAIN_MAP.spawn.y+3);
  assert.ok(MOUNTAIN_MAP.regions[2].flag.y > MOUNTAIN_MAP.core.y+2);
});

test('a mixed group of reinforcements clears the A7 corner and reaches the A4 front', async () => {
  await loadTerrain();
  const {Game} = await import('../activities/plant-vs-zoo/src/engine.js');
  const {GRAVES} = await import('../activities/plant-vs-zoo/src/config.js');
  const {sampleSurface} = await import('../activities/plant-vs-zoo/src/mountain-map.js');
  const {updateRaidAllies} = await import('../activities/plant-vs-zoo/src/zombie-rules.js');
  const game = new Game(29);
  game.start({mode:'zombie',raidId:'raid-2'});
  Object.assign(game,{stageIndex:2,activeRegionId:'fort',respawnRegionId:'water',
    regionStates:{camp:'owned',farm:'owned',water:'owned',fort:'contested'}});
  game.plants = game.plants.filter(p=>p.regionId==='fort' && !(p.isGate && p.gateOrder===1));
  const rally = game.map.regions.find(r=>r.id==='farm').rally;
  for (const [i,type] of ['cone','normal','football','cone','normal','football'].entries()) {
    const pos = sampleSurface(rally.x+i%3-1,rally.z+Math.floor(i/3),undefined,game.map);
    const spec = GRAVES[type];
    game.enemies.push({...pos,...spec,id:game.nextId++,type,team:'zombie',interval:spec.attackInterval,
      attack:0,slowFactor:1,path:[],pathTimer:0});
  }
  // Exercise steering, separation, collision and melee independently of incoming fire.
  for (let tick=0; tick<7200; tick++) updateRaidAllies(game,1/60);
  for (const ally of game.enemies) assert.equal(ally.regionId,'fort',ally.type+' stranded at '+ally.z);
  assert.ok(game.plants.filter(p=>p.isGate).every(p=>p.hp<=0));
});
