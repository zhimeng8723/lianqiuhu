const {test}=require('node:test');
const assert=require('node:assert/strict');

test('nearby opponents firing do not add markers to either map view',async t=>{
  const {createRadar}=await import('./radar.js');
  const {GROUND}=await import('./flight.js');
  const {DROP}=await import('./loot.js');
  const noop=()=>{};
  const circles=[], fills=[], rectangles=[];
  const ctx={translate:noop,rotate:noop,beginPath:noop,moveTo:noop,lineTo:noop,closePath:noop,
    stroke:noop,setTransform:noop,drawImage:noop,setLineDash:noop,save:noop,restore:noop,fillText:noop,
    arc(x,z){circles.push([x,z]);},fill(){fills.push(this.fillStyle);},fillRect(){rectangles.push(this.fillStyle);}};
  global.document={createElement:()=>({getContext:()=>({...ctx,fill:noop,fillRect:noop})})};
  t.after(()=>delete global.document);
  const arena={bounds:{minX:-200,maxX:200,minZ:-200,maxZ:200},perimeter:[],shorelines:[],roads:[],
    buildings:[],cx:0,cz:0,radius:150};
  const paint=createRadar({getContext:()=>ctx},arena);
  const me={stage:GROUND,x:10,z:20,yaw:0,hp:100};
  const opponents=[{stage:GROUND,x:40,z:20,shot:199},{stage:GROUND,x:65,z:20,shot:200}];
  const state={tick:200,taken:[],players:[me,...opponents]};
  const match={mine:0,world:{loot:[{type:DROP,tick:200,x:90,z:20}]}};

  for(const expanded of [false,true]) {
    circles.length=fills.length=rectangles.length=0;
    paint(state,match,me,expanded);
    assert.deepEqual(circles,[[0,0],[0,0]]);
    assert.deepEqual(fills,['#b9ffe8']);
    assert.deepEqual(rectangles,['#142c39','#ff9963']);
  }
});
