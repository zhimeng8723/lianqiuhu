// Regenerate the trial's low-detail landscape from the same builders as index.html.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {gzipSync} = require('node:zlib');
if (process.argv.includes('--cf-district')) {
  console.error('G 区爆破战直接使用漫游场景，无需导出地图。');
  process.exit(1);
}
const root = path.join(__dirname, '..');
const output = path.join(root, 'activities/monster-rise/assets');
const context = vm.createContext({});
for (const name of ['renderer','urban-quarter','plan','architecture','plaza-station','station-halls','fountain-court','island','campus']) {
  vm.runInContext(fs.readFileSync(path.join(root,'assets',name+'.js'),'utf8'),context);
}
const campus = vm.runInContext('Campus', context);
const perimeter = campus.avenues[0];
const bounds = {minX:Math.floor(Math.min(...perimeter.map(p=>p[0])))-8,
  maxX:Math.ceil(Math.max(...perimeter.map(p=>p[0])))+8,
  minZ:Math.floor(Math.min(...perimeter.map(p=>p[1])))-8,
  maxZ:Math.ceil(Math.max(...perimeter.map(p=>p[1])))+8};
const inBounds = (x,z,pad=0) => x>=bounds.minX-pad && x<=bounds.maxX+pad && z>=bounds.minZ-pad && z<=bounds.maxZ+pad;
const parts = new Map(), buildings = [], spans = new Map();
let before, building;
const trees=[],groundLevels=[],festivalRoofs=[];
function onTree(x,y,z,height,variant=1) {
  if(inBounds(x,z,-1)) trees.push([x,y,z,height,variant].map(n=>Math.round(n*100)/100));
}
// Keep each tree out of the terrain mesh. Its destructible entity owns the
// visible trunk and crown, the impact target, and subsequent regrowth.
const scene = campus.build({onTree, onDistrictRoof:site=>festivalRoofs.push(site), onBuilding(lot,mesh) {
  if (lot) {
    building = lot;
    before = new Map(Array.from(mesh.cells.values(),cell=>[cell,cell.used]));
    return;
  }
  if (!inBounds(...building.center)) return;
  const id = buildings.length;
  groundLevels.push(campus.ground(...building.center));
  buildings.push({center:building.center,outline:building.outline,code:building.code,height:0});
  for (const cell of mesh.cells.values()) {
    const start = before.get(cell)||0;
    if (start===cell.used) continue;
    if (!spans.has(cell)) spans.set(cell,[]);
    spans.get(cell).push({start,end:cell.used,id});
  }
}});
for(const {kind,pose} of scene.plants) {
  if(['broad','cypress','stand','grove'].includes(kind))
    onTree(pose[0],pose[1],pose[2],pose[5],kind==='cypress'?0:1);
}

// Unit is 1/16 m. Each flat triangle uses three positions and one lit sRGB color.
function collect(data,used,ranges=[],water=false) {
  let rangeIndex=0;
  for(let i=0;i<used;i+=30) {
    while(rangeIndex<ranges.length && i>=ranges[rangeIndex].end) rangeIndex++;
    const range=ranges[rangeIndex], id=range && i>=range.start ? range.id : undefined;
    const x=(data[i]+data[i+10]+data[i+20])/3,z=(data[i+2]+data[i+12]+data[i+22])/3;
    if(!inBounds(x,z,150)) continue;
    const ux=data[i+10]-data[i],uy=data[i+11]-data[i+1],uz=data[i+12]-data[i+2];
    const vx=data[i+20]-data[i],vy=data[i+21]-data[i+1],vz=data[i+22]-data[i+2];
    const area=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2;
    if(area<(inBounds(x,z,10) ? .12 : 1)) continue;
    const key=id===undefined ? 'tile/'+Math.floor(x/48)+'/'+Math.floor(z/48) : 'building/'+id;
    if(!parts.has(key)) parts.set(key,[]);
    const out=parts.get(key);
    for(const offset of [0,10,20]) {
      for(let k=0;k<3;k++) {
        const v=Math.max(-32768,Math.min(32767,Math.round(data[i+offset+k]*16)));
        out.push(v&255,(v>>8)&255);
      }
      if(id!==undefined) buildings[id].height=Math.max(buildings[id].height,data[i+offset+1]-groundLevels[id]);
    }
    const light=.78+.22*Math.max(-.8,data[i+4]*.8-data[i+3]*.45+data[i+5]*.35);
    if(water) out.push(75,147,156);
    else for(let k=6;k<9;k++) out.push(Math.round(255*data[i+k]*light));
  }
}
for(const cell of scene.solid.cells.values()) collect(cell.data,cell.used,spans.get(cell));
collect(scene.water.data,scene.water.data.length,[],true);
const chunks=[], buffers=[];
for(const [key,bytes] of parts) {
  chunks.push({key,triangles:bytes.length/21});
  buffers.push(Buffer.from(bytes));
}
// Sample the top accessible floor once so path searches and projectiles never
// invoke the full park's layered surface queries in the simulation loop.
const width=bounds.maxX-bounds.minX+1,depth=bounds.maxZ-bounds.minZ+1;
const floor=Buffer.alloc(width*depth*2);
for(let z=bounds.minZ;z<=bounds.maxZ;z++) for(let x=bounds.minX;x<=bounds.maxX;x++) {
  const h=campus.surface(x,z);
  floor.writeInt16LE(h===null ? -32768 : Math.round(h*100),2*((z-bounds.minZ)*width+x-bounds.minX));
}
const roads=[];
for(const [lines,width] of [[campus.avenues,6],[campus.streets,2.5],[campus.bridges.map(b=>b.path),2.5]]) {
  for(const line of lines) for(let i=1;i<line.length;i++) {
    if(inBounds(...line[i-1]) && inBounds(...line[i])) roads.push({points:[line[i-1],line[i]],width});
  }
}
const manifest={bounds,buildings,trees,chunks,roads,shorelines:campus.shorelines,festivalRoofs};
fs.writeFileSync(path.join(output,'campus.json'),JSON.stringify(manifest));
const packageBytes=gzipSync(Buffer.concat([floor,...buffers]),{level:9});
fs.writeFileSync(path.join(output,'campus.bin.gz'),packageBytes);
console.log(chunks.length+' chunks, '+chunks.reduce((n,c)=>n+c.triangles,0)+' triangles, '+packageBytes.length+' compressed bytes');
