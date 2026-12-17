// Deterministic input fixture for tests and render captures. All routes use
// normal movement/interaction; there are no edits to the simulation state.
const open = i => g => g.bridges[i];
const aligned = i => g => g.angles[i]===0;
const safe = i => g => Math.abs(g.pendulums[i].x-g.level.pendulums[i].x)>2.37;
const lit = g => g.pressed.every(Boolean);
const routes=[
  [
    [[-3.55,0]],
    [[3.55,0]]
  ],[
    [[0,0],[-6,0]],
    [[0,0],[6,0]],
    [[0,-3.65]]
  ],[
    [[-6,-3.5]],
    [[-6,0],open(0),[6,0],[6,3.5],'wind',[6,-3.5]]
  ],[
    [[-6,4]],
    [[6,4],open(0),[6,-4]],
    [[6,4],open(0),[6,-4],open(1),[-6,-4]]
  ],[
    [[-6,4],[-6,1],'wind',[-6,-4]],
    [[6,3.7],'wind',open(0),[6,-4.25],open(1),[0,-4.25]]
  ],[
    [[-6.4,-3.65]],
    [[-6.4,0],open(0),[0,0],'wind',aligned(0),[0,-4.55]]
  ],[
    [[-6,4],[-6,1.5],safe(0),[-6,-3.9]],
    [[6,4],[6,1.5],safe(1),[6,-3.9]],
    [[0,3],open(0),[0,-3.9]]
  ],[
    [[-5,4.3],'wind',[-2.1,4.3]],
    [[-5,4.3],aligned(0),[-5,-4.3]],
    [[5,4.3],aligned(1),[5,1.5],safe(0),[5,-4.3]]
  ],[
    [[0,4.25]],
    [[-1,0],open(0),[-5.75,0],'wind',aligned(0),[-5.75,-4.25]],
    [[1,0],open(1),[5.75,0],'wind',aligned(1),[5.75,-4.25]],
    [[0,-1],open(2),[0,-4.25]]
  ],[
    [[3,4.25],'wind',[6,4.25]],
    [[6,4.25],aligned(0),[6,1.5],safe(0),[6,-4.25]],
    [[6,4.25],aligned(0),[6,1.5],safe(0),[6,-4.25],open(0),[0,-4.25]],
    [[-6,4.25],'wind',aligned(1),[-6,-4.25]]
  ],[
    [[-6,4.25]],
    [[6,4.25]],
    [[-6,4.25],aligned(0),[-6,1.5],safe(0),[-6,-4.25]],
    [[6,4.25],aligned(1),[6,1.5],safe(1),[6,-4.25]],
    [[0,3],open(0),[0,-3.8]]
  ],[
    [[-6.35,1.35]],
    [[6.35,1.35]],
    [[-6.35,1.35],open(0),[-6.35,-4.1]],
    [[6.35,1.35],open(1),[6.35,-4.1]],
    [[0,4.85]],
    [[0,-1],open(2),[0,-4.1]]
  ]
];

const cursors=new WeakMap();
export function nextInput(g) {
  if(g.mode!=='play' || g.paused) return {};
  const round=g.tapes.length;
  const path=routes[g.index][round];
  if(!g.tick || !cursors.has(g)) cursors.set(g,0);
  for(let i=cursors.get(g);i<path.length;i++) {
    const goal=path[i];
    cursors.set(g,i);
    if(goal==='wind') {
      cursors.set(g,i+1);
      return {interact:true};
    }
    if(typeof goal==='function') {
      if(!goal(g)) return {};
      continue;
    }
    const x=goal[0]-g.player.x,z=goal[1]-g.player.z;
    const distance=Math.hypot(x,z);
    if(distance>.04) return {x:x/distance,z:z/distance};
  }
  return round===g.level.limit ? {interact:lit(g)} : {record:true};
}
