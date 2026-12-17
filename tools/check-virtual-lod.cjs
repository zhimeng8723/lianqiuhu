// Touch virtual at 200 m by default. --real selects the full-range park,
// --full uses desktop settings, --tier=low|balanced|high selects quality.
// --multi-draw allows splitting smaller gaps. Counts are before backend batching.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script defer src="\.\/([^"?]+)/g),m=>m[1]);
const end=scripts.indexOf('assets/campus.js');
if(end<0)throw Error('Cannot find the campus entry in index.html');
const {Campus,LakeRender}=new Function(scripts.slice(0,end+1).map(read).join('\n')+'\nreturn {Campus,LakeRender}')();
const touch=!process.argv.includes('--full'),glasses=!process.argv.includes('--real');
const multiDraw=process.argv.includes('--multi-draw'),far=touch && glasses?200:LakeRender.defaultFar;
const level=process.argv.find(arg=>arg.startsWith('--tier='))?.slice(7)??'high';
if(!['low','balanced','high'].includes(level))throw Error('Expected --tier=low, --tier=balanced or --tier=high');
const settings=LakeRender.controller('WebGL 2',level,touch),tier=settings.tier;
globalThis.devicePixelRatio=3;
const [width,height]=touch?settings.size({clientWidth:844,clientHeight:390}):[2110,975];
let resident=0,peak=0;
const scene=LakeRender.prepare(Campus.build({alternateTown:true,partition:true}));
const treeLevels=new Map();
for(const stream of [scene.plants,scene.festival,scene.garden,scene.virtualTrees]){
  for(const group of stream.groups)if(group.tree){
    for(const level of ['near','mid','far'])treeLevels.set(group[level],level);
  }
}
const geometry=LakeRender.upload(scene,(data,streamed,indices)=>{
  const bytes=data.byteLength+(indices?.byteLength??0);
  resident+=bytes;
  peak=Math.max(peak,resident);
  return {count:indices?.length??data.length/10,treeLevel:treeLevels.get(data),dispose(){resident-=bytes;}};
},undefined,touch);
const initial=resident;
function sample(stop,heading){
  const [x,z]=stop.view;
  const camera={eye:[x,Campus.surface(x,z)+1.7,z],yaw:stop.yaw+heading*Math.PI/4,pitch:stop.pitch||0,glasses,far};
  const v=LakeRender.view(camera,width,height);
  // Drain pending uploads so a cold arrival cannot artificially lower the result.
  for(let i=0;i<32;i++)geometry.updateRegions(camera,tier,touch);
  let triangles=0,draws=0,trees=0,nearTrees=0,treeTriangles=0;
  geometry.campus(LakeRender.frustum(v),v.eye,tier.foliage,mesh=>{triangles+=mesh.count/3;draws++;},LakeRender.detailPlane(v,height),{
    view:v,glasses,multiDraw,sight:LakeRender.sightSphere(v),farPlane:LakeRender.distantPlane(v,height,1,tier.farErrorPixels),
    drawPlants(mesh,first,count){
      const cost=mesh.count*count/3;
      triangles+=cost;draws++;
      if(mesh.treeLevel){trees+=count;treeTriangles+=cost;}
      if(mesh.treeLevel==='near')nearTrees+=count;
    }
  });
  return {triangles,draws,trees,nearTrees,treeTriangles};
}
function summary(samples){
  const mean=key=>Math.round(samples.reduce((total,s)=>total+s[key],0)/samples.length);
  return {views:samples.length,meanTriangles:mean('triangles'),maxTriangles:Math.max(...samples.map(s=>s.triangles)),
    meanDraws:mean('draws'),maxDraws:Math.max(...samples.map(s=>s.draws)),
    meanTrees:mean('trees'),maxNearTrees:Math.max(...samples.map(s=>s.nearTrees)),meanTreeTriangles:mean('treeTriangles')};
}
const stops=Campus.stops.map(stop=>Array.from({length:8},(_,i)=>sample(stop,i)));
console.table(Campus.stops.map((stop,i)=>({stop:stop.id,...summary(stops[i])})));
console.log({touch,glasses,multiDraw,level,width,height,far,...summary(stops.flat()),
  solidTriangles:scene.solid.reduce((sum,c)=>sum+c.data.length/30,0),waterTriangles:scene.water.data.length/30,
  initialMeshBytes:initial,peakMeshBytes:peak});
geometry.releaseRegions();
if(resident!==initial)throw Error('Streamed buffers remained after leaving the virtual world');
