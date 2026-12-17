const assert = require("node:assert/strict");
const test = require("node:test");

const view = {
  eye:[0,2,0], forward:[0,0,-1], right:[1,0,0], up:[0,1,0], fx:1, fy:1, far:200
};
function plaque(id,x,y,meters=18,name="试炼入口"){
  const position=[(2*x-1)*meters,2+(1-2*y)*meters,-meters];
  return {model:"visor-label-"+id,name,position,anchor:{min:position,max:position}};
}

test("C6 station signage remains clear of duplicate plaques",async()=>{
  const {visibleLabels}=await import("../assets/virtual-world.js");
  const labels=[plaque("station-C",.25,.5),plaque("train-snake",.65,.5),plaque("monster-rise",.5,.5)];
  const screen={width:1280,height:720,guided:true};
  for(const id of ["station-ticket","train-snake"])assert.deepEqual(visibleLabels(labels,view,2,id,screen),[]);
});

test("occluded anchors and labels overlapping the radar or joystick are hidden",async()=>{
  const {visibleLabels}=await import("../assets/virtual-world.js");
  const hidden=plaque("blocked",.25,.5), radar=plaque("radar",.86,.23);
  const stick=plaque("joystick",.14,.73), goal=plaque("goal",.5,.5);
  const screen={width:844,height:390,occluded:anchor=>anchor===hidden.anchor};
  assert.deepEqual(visibleLabels([hidden,radar,stick,goal],view,2,"goal",screen),[goal]);
  assert.deepEqual(visibleLabels([hidden],view,1,"blocked",screen),[]);
});

test("mobile labels respect the projected text width and reserve center framing",async()=>{
  const {visibleLabels}=await import("../assets/virtual-world.js");
  const goal=plaque("goal",.36,.5,25,"跑跑卡丁车试炼");
  const neighbor=plaque("next",.19,.48,9,"方块小火车");
  const distraction=plaque("other",.51,.36);
  const screen={width:667,height:375};
  assert.deepEqual(visibleLabels([neighbor,distraction,goal],view,2,"goal",screen),[goal]);
});

test("station approach and central bridge stay clear of route arrows",async()=>{
  const {addWelcomeMarks}=await import("../assets/welcome-marks.js");
  const {buildVirtualLandmarks}=await import("../assets/virtual-world.js");
  const toPlatform=[[0,0],[0,10],[0,20],[0,30]];
  const campus={
    surface:()=>0,buildingAt:()=>false,distance:()=>10,
    welcomeRoute:{toPlatform},
    guideRoutes:[],bridges:[{kind:"avenue",path:[[0,0],[0,80]],width:10}]
  };
  const marks={beam(){},quad(){}};
  addWelcomeMarks(marks,{train:{quad:()=>assert.fail("station arrow")}},campus);
  buildVirtualLandmarks({quad:()=>assert.fail("bridge arrow")},campus,[]);
});
