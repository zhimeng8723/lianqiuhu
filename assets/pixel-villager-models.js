"use strict";

// A five-centimetre grid, with local -Z facing forward.
function buildPixelVillagerModels(Mesh) {
  const models={};
  const ink=0x302337, cream=0xffedc0, gold=0xffbf43, leather=0x84442a, sole=0x412736;
  const palettes={
    carpenter:[0x197e86,0xf16a37,0x69372c,0xffbd83],
    clockmaker:[0x334778,0xf7b944,0xdfd6bd,0xe5a16e],
    gardener:[0x39885e,0xff6970,0x493044,0xffc799],
    miner:[0xb34131,0x64d6cb,0x492b2e,0xcd8054]
  };
  function model(name,build) {
    const mesh=new Mesh();
    const box=(x,y,z,w,h,d,color,material)=>mesh.box(x*.05,y*.05,z*.05,w*.05,h*.05,d*.05,color,material);
    build(box,mesh.data);
    models[name]=new Float32Array(mesh.data);
  }

  for (const {id} of PixelVillagers.residents) model("villager-"+id,box=>{
    const [coat,scarf,hair,skin]=palettes[id];
    box(0,11,0,10,12,7,coat);
    box(0,13,0,10.2,1.6,7.2,leather);
    box(0,13,-3.7,2,1.6,.5,gold);
    box(0,15,4.5,8,7,3,leather);
    box(0,19,6,8.3,2.4,.6,0xb56834);
    box(0,18,6.4,1.5,2,.5,gold);
    for (const side of [-1,1]) {
      box(side*3.4,14.6,-3.6,1.4,8,.55,leather);
      box(side*3.4,18,-4,1,1,.4,gold);
    }
    box(0,21,0,11,2.4,8,scarf);
    box(-1.6,17.4,-4.25,2.4,4.8,1,scarf);
    box(-1.6,18.4,-4.8,2.4,.7,.2,cream);

    box(0,23.4,0,13,11,11,skin);
    box(0,26,4.9,14,9,3,hair);
    box(0,33,0,14,3,13,hair);
    box(-2.5,31.9,-5.8,4,2,.9,hair);
    box(0,24.7,-5.6,2.2,.65,.4,0x882933);
    for (const side of [-1,1]) {
      const x=side*3.2;
      box(side*6.5,26.5,0,2,2.4,3,skin);
      box(side*6.4,29.2,.4,1.6,5.2,11,hair);
      box(side*1.35,25.3,-5.6,.65,.65,.4,0x882933);
      box(x,30.8,-5.7,2.7,.65,.5,hair);
      box(side*4.35,26,-5.6,2,1,.4,0xf18568);
    }
    if (id==="carpenter") {
      box(0,34,0,15,3,14,0xc24828);
      box(0,36,0,13,2.6,12,scarf);
      box(0,38,0,10,1.5,10,scarf);
      box(3.7,34.2,-7.1,2.4,2.5,.4,cream);
      box(7.35,28,-2,1,6,1,gold);
      box(7.35,33.9,-2,1,1,1,0xe34a42);
    } else if (id==="clockmaker") {
      box(0,34,0,16,1,15,ink);
      box(0,35,0,13,4,12,coat);
      box(0,35,0,13.2,1.3,12.2,gold);
      box(0,24.4,-6,6,1.8,1.3,hair);
      box(0,28.6,-6.2,2,1,.5,gold);
      for (const x of [-3.2,3.2]) {
        for (const y of [26.2,30.4]) box(x,y,-6.2,5,.55,.55,gold);
        for (const edge of [-2.25,2.25]) box(x+edge,26.6,-6.2,.55,4,.55,gold);
      }
      box(2,15.3,-4.1,2.8,2.8,.7,gold);
      box(2,15.7,-4.5,2,2,.25,cream);
      box(2,16.4,-4.7,.4,1.1,.2,ink);
    } else if (id==="gardener") {
      box(0,34,0,20,1.4,18,0xf5b84c);
      box(0,35.4,0,14,3,12,0xf9cd66);
      box(0,35.4,0,14.3,1.3,12.3,coat);
      box(0,38.4,0,11,1,10,0xffda81);
      box(5,34,-6.7,2,5,1,scarf);
      box(5,35.5,-6.7,5,2,1,scarf);
      box(5,35.6,-7.3,1.8,1.8,.5,cream);
      for (const x of [-6,6]) {
        box(x,21,4,3,7,3,hair);
        box(x,22,4,3.2,1.3,3.2,scarf);
      }
    } else {
      box(0,33.5,0,16,1.6,15,0xe58725);
      box(0,35,0,14,3,13,gold);
      box(0,38,0,11,1.6,10,gold);
      box(0,35,0,14.3,1.7,13.3,ink);
      box(0,33.5,-7.6,5,5,2,0x415068);
      box(0,34.3,-8.7,3.4,3.4,.6,0xffed96);
      box(0,35,-9,2,2,.4,0xffeda0,7);
      box(0,22.3,4.7,12,2.8,3,scarf);
    }
  });

  for (const blink of [true,false]) model(blink ? "villager-blink" : "villager-eyes",box=>{
    for (const x of [-3.2,3.2]) {
      if (blink) box(x,28,-5.7,2.1,.64,.6,ink);
      else {
        box(x,27.1,-5.7,1.8,2.9,.6,ink);
        box(x-.36,29,-6.05,.7,.7,.2,0xfffbe8,7);
      }
    }
  });

  // Bake one shared walk cycle. Rotate the vertices and their normals about
  // the shoulder/hip joints once, so both renderers only need rigid poses.
  function swing(data,start,pivot,angle) {
    const c=Math.cos(angle), s=Math.sin(angle);
    for (let i=start;i<data.length;i+=10) {
      const y=data[i+1]-pivot,z=data[i+2],ny=data[i+4],nz=data[i+5];
      data[i+1]=pivot+y*c-z*s;
      data[i+2]=y*s+z*c;
      data[i+4]=ny*c-nz*s;
      data[i+5]=ny*s+nz*c;
    }
  }
  const {steps}=PixelVillagers;
  // The last pose is stationary, with both soles on the ground.
  for (let i=0;i<=steps;i++) model("villager-step-"+i,(box,data)=>{
    for (const side of [-1,1]) {
      const phase=i/steps*2*Math.PI, angle=side*.44*Math.sin(phase);
      let start=data.length;
      box(side*6.7,15,0,3.5,7,5,cream);
      box(side*6.7,14,0,3.6,1.6,5.1,0xd99451);
      box(side*6.7,11.2,0,3.1,2.8,4.4,leather);
      swing(data,start,1.02,-angle*.85);
      start=data.length;
      const x=side*2.35;
      box(x,3,0,4.3,9.5,5,0x38435a);
      swing(data,start,.6,angle);
      const z=-10*Math.sin(angle), lift=i===steps ? 0 : 1.7*Math.max(0,side*Math.cos(phase));
      box(x,lift,z-.6,4.4,1,6.6,sole);
      box(x,lift+1,z-.6,4.4,2.6,6.6,leather);
      box(x,lift+3.5,z,4.5,1.3,5.6,0xa65a31);
    }
  });
  model("villager-speech",box=>{
    box(0,0,0,11,6,1,0x183539);
    box(-2,-1.5,0,2,2,1,0x183539);
    box(0,.55,-.5,9.9,4.9,.3,cream,7);
    for (const x of [-3,0,3]) box(x,2.35,-.75,1.3,1.3,.3,0x183539);
  });
  return models;
}
