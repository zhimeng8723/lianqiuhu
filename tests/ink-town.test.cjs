const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const test=require("node:test");

const context=vm.createContext({});
for(const script of ["renderer","render-settings","urban-quarter","plan","architecture","ink-town","plaza-station","station-halls","fountain-court","island","campus"]){
  vm.runInContext(fs.readFileSync(require.resolve("../assets/"+script+".js"),"utf8"),context);
}
const {Campus,InkTown,Mesh}=vm.runInContext("({Campus,InkTown,Mesh:Lake3D.Mesh})",context);

test("the ink-town trees stand on open land and the moored skiff sits in the water",()=>{
  const mesh=new Mesh();
  const onBank=point=>{
    const pos=Campus.mapPoint(point);
    assert.notEqual(Campus.surface(...pos),null,String(point));
    assert.equal(Campus.buildingAt(...pos,.35),undefined,String(point));
    return pos;
  };
  InkTown.willows(mesh,onBank,Campus.ground);
  InkTown.pines(mesh,onBank,Campus.ground);
  InkTown.skiff(mesh,point=>{
    const pos=Campus.mapPoint(point);
    assert.ok(Campus.isWater(pos),String(point));
    return pos;
  });
  assert.ok(mesh.data.length>0 && mesh.data.every(Number.isFinite));
});

test("ink trees use a single placement for all three levels and keep their painted foliage",()=>{
  for(const [kind,place,count] of [["willow",InkTown.willows,9],["pine",InkTown.pines,14]]){
    const mesh=new Mesh();
    mesh.instances=[];
    place(mesh,Campus.mapPoint,Campus.ground);
    assert.equal(mesh.data.length,0,"no duplicate trees baked into the buildings");
    assert.equal(mesh.instances.length,count);
    const angles=new Set();
    for(const item of mesh.instances){
      const [x,y,z,yaw,w,h,d,tint]=item.pose;
      assert.equal(item.kind,kind);
      assert.equal(y,Campus.ground(x,z));
      assert.ok(item.pose.every(Number.isFinite) && w===h && d===h && h>5);
      assert.equal(tint,0);
      angles.add(yaw);
    }
    assert.equal(angles.size,count);
    const levels=["near","mid","far"].map(lod=>{
      const {data}=InkTown.treeModel(kind,lod),colors=new Set();
      assert.ok(data.every(Number.isFinite) && data.length%30===0);
      let top=0,foot=Infinity;
      for(let i=0;i<data.length;i+=10){
        top=Math.max(top,data[i+1]);
        if(data[i+9]===21)foot=Math.min(foot,data[i+1]);
        else{
          assert.equal(data[i+9],5);
          colors.add(data.slice(i+6,i+9).join(","));
        }
      }
      assert.ok(Math.abs(foot)<.02 && top>1 && top<1.1,kind+" "+lod);
      return {colors,triangles:data.length/30};
    });
    const [near,mid,far]=levels;
    assert.ok(near.triangles>mid.triangles*2 && mid.triangles>far.triangles*2 && far.triangles<=100);
    assert.ok(near.colors.size>=4);
    assert.deepEqual(mid.colors,near.colors);
    assert.deepEqual(far.colors,near.colors);
  }
});

test("the four swept eave corners rise above their midpoints on a rotated roof",()=>{
  const mesh=new Mesh(),edges=[];
  const beam=mesh.beam.bind(mesh);
  mesh.beam=(a,b,r,...rest)=>{if(r===.13)edges.push([a,b]);beam(a,b,r,...rest);};
  InkTown.roof(mesh,[[0,0],[12,12],[6,18],[-6,6]],13);
  assert.ok(edges.length>0 && mesh.data.every(Number.isFinite));
  const corners=edges.filter(([a])=>a[1]>14.39);
  assert.equal(corners.length,4);
  assert.ok(edges.some(([a])=>a[1]<13.49));
});

test("the clay accent and blue-grey roofs keep the same swept tile courses",()=>{
  function tiles(clay){
    const colors=[],faces=[];
    const face=(...args)=>{faces.push(args.slice(0,-2));colors.push(args.at(-2));};
    InkTown.roof({tri:face,quad:face,beam(){}},[[0,0],[18,0],[18,8],[0,8]],13,clay);
    return {faces,colors};
  }
  const slate=tiles(false),clay=tiles(true);
  assert.ok(slate.faces.length>0);
  assert.deepEqual(slate.faces,clay.faces);
  assert.ok(slate.colors.every(color=>(color&255)>(color>>16)));
  assert.ok(clay.colors.every(color=>(color>>16)>((color>>8)&255)));
});
