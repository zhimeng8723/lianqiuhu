const assert=require("node:assert/strict");
const fs=require("node:fs");
const test=require("node:test");
const vm=require("node:vm");

const context=vm.createContext({});
for(const name of ["renderer","urban-quarter","plan","architecture","cyber-district","plaza-station","station-halls","fountain-court","island","campus"]){
  vm.runInContext(fs.readFileSync(require.resolve("../assets/"+name+".js"),"utf8"),context);
}
const {Mesh,art,Campus,wings}=vm.runInContext("({Mesh:Lake3D.Mesh,art:CyberDistrict,Campus,wings:CampusPlan.cityWings})",context);

test("each C tower carries its own upright portrait from the waterfront atlas",()=>{
  for(let i=0;i<6;i++){
    const mesh=new Mesh();
    art.skyline(mesh,{code:"C"+(i+1),entryY:6},Campus.mapPoint);
    const vertices=[];
    for(let j=0;j<mesh.data.length;j+=10){
      if(mesh.data[j+9]===Mesh.cyberScreen && Math.round(mesh.data[j+8]*5)===i)
        vertices.push({y:mesh.data[j+1],v:mesh.data[j+7]});
    }
    assert.ok(vertices.length>=6,"C"+(i+1));
    assert.ok(vertices[0].y>vertices[2].y);
    assert.deepEqual(vertices.slice(0,3).map(p=>p.v),[0,0,i===0 ? 350/608 : 1]);
  }
});

test("C1 identifies the department from the fountain in both worlds and keeps its artwork local",()=>{
  const view=Campus.viewpoints.find(spot=>spot.name==="C1 · 游戏生态开发部");
  assert.ok(view && !view.virtualOnly && view.zone==="C");
  assert.equal(Campus.buildingAt(...view.view,.5),undefined);
  const night=new Mesh(),day=new Mesh(),floor=6;
  art.skyline(night,{code:"C1",entryY:floor},Campus.mapPoint,day);
  const roof=floor+wings.C1[1][4];
  const [a,b]=wings.C1[1][3].slice(0,2).map(Campus.mapPoint);
  const dx=b[0]-a[0],dz=b[1]-a[1];
  for(const [mesh,material,span] of [[night,7,.86],[day,3,.74]]){
    assert.ok(mesh.data.every(Number.isFinite));
    const letters=new Set();
    for(let i=0;i<mesh.data.length;i+=10){
      if(mesh.data[i+9]!==material || mesh.data[i+1]<roof+.62)continue;
      const x=mesh.data[i]-a[0],z=mesh.data[i+2]-a[1];
      if(Math.abs(x*dz-z*dx)/Math.hypot(dx,dz)>.25)continue;
      const offset=(x*dx+z*dz)/(dx*dx+dz*dz)-.5;
      if(Math.abs(offset)<=span/2)letters.add(Math.round(offset*7/span));
    }
    assert.equal(letters.size,7);
  }
  // The two tower faces must both use the original 云港 panel, never the
  // department portrait mounted on the lower fountain wing.
  const splitX=Campus.mapPoint([966,0])[0];
  const tower=[],court=[];
  for(let i=0;i<night.data.length;i+=30){
    if(night.data[i+9]!==Mesh.cyberScreen)continue;
    assert.equal(night.data[i+8],0);
    (night.data[i]>splitX ? tower : court).push(night.data.slice(i,i+30));
  }
  assert.equal(tower.length,4);
  for(const triangle of tower)for(const i of [0,10,20]){
    assert.ok(triangle[i+6]<196/256 && triangle[i+7]<352/608);
  }
  assert.ok(court.some(t=>t[7]>352/608 && t[27]===1),"department portrait");
  assert.equal(court.length,2,"only the portrait remains on the fountain wing");
  const other=new Mesh();
  art.skyline(other,{code:"C5",entryY:floor},Campus.mapPoint);
  for(let i=0;i<other.data.length;i+=10){
    if(other.data[i+9]===Mesh.cyberScreen && other.data[i+8]===0)
      assert.ok(other.data[i+6]<196/256 && other.data[i+7]<352/608);
  }
});

test("the projector carries separate skin, fin and eye vertices for the swimming koi",()=>{
  const mesh=new Mesh(),regions=new Set();
  art.projector(mesh,[0,0],6);
  assert.ok(mesh.data.every(Number.isFinite));
  for(let j=0;j<mesh.data.length;j+=10){
    if(mesh.data[j+9]===Mesh.holoKoi)regions.add(mesh.data[j+8]);
  }
  assert.deepEqual([...regions].sort(),[0,.48,.98]);
});

function traffic(){
  const mesh=new Mesh();
  art.waterfront(mesh,Campus.mapPoint,Campus.ground);
  return mesh.motion;
}

test("shuttles keep their identities and face the direction of flight through every turn",()=>{
  const motion=traffic(),cars=motion.at(0);
  assert.ok(cars.length>2);
  assert.equal(new Set(cars.map(car=>car.id)).size,cars.length);
  for(const car of cars){
    const model=motion.models[car.model];
    assert.ok(model.length>0 && model.every(Number.isFinite));
  }
  const initial=cars.map(car=>[...car.position,car.yaw]);
  const previous=cars.map(car=>[...car.position]);
  for(let frame=1;frame<=450;frame++){
    assert.equal(motion.at(frame/10),cars);
    cars.forEach(({position:[x,y,z],yaw},i)=>{
      const [px,py,pz]=previous[i],dx=x-px,dz=z-pz,d=Math.hypot(dx,dz);
      assert.ok(d>1 && d<2.1 && Math.abs(y-py)<.6);
      assert.ok((dx*Math.cos(yaw)+dz*Math.sin(yaw))/d>.998);
      previous[i]=[x,y,z];
    });
  }
  assert.deepEqual(motion.at(0).map(car=>[...car.position,car.yaw]),initial);
});

test("opposing traffic clears the skywalk and building wings, including at the station turn",()=>{
  const motion=traffic(),directions=new Set();
  const blocks=[];
  for(const lot of Campus.buildings.filter(lot=>lot.zone==="C" && wings[lot.code])){
    for(const [,,,outline,height] of wings[lot.code]){
      const points=outline.map(Campus.mapPoint),xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
      blocks.push({west:Math.min(...xs),east:Math.max(...xs),north:Math.min(...zs),south:Math.max(...zs),
        top:(lot.quayY??lot.entryY)+height,code:lot.code});
    }
  }
  assert.ok(blocks.length>=6);
  const [bridgeX,streetZ]=Campus.mapPoint([1049,760]);
  for(let frame=0;frame<220;frame++){
    for(const {position:[x,y,z],yaw} of motion.at(frame/5)){
      if(Math.abs(x-bridgeX)<3 && Math.abs(z-streetZ)<6){
        assert.ok(y>19);
        directions.add(Math.sign(Math.cos(yaw)));
      }
      for(const b of blocks){
        if(y>b.top+1)continue;
        assert.ok(x<b.west-3 || x>b.east+3 || z<b.north-3 || z>b.south+3,b.code);
      }
    }
  }
  assert.deepEqual(directions,new Set([-1,1]));
  const overlook=Campus.viewpoints.find(v=>v.name==="霓虹水岸 · 空中车流");
  assert.ok(overlook.virtualOnly && overlook.eyeAltitude>0);
  const street=Campus.viewpoints.find(v=>v.name==="霓虹水岸 · 雨夜横街");
  assert.equal(Campus.buildingAt(...street.view,.5),undefined);
});
