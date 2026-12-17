// Shared collision and art layout. Coordinates are in metres, +Y up, -Z towards the lake.
const box = (kind,x,z,w,d,h) => ({kind,x,z,w,d,h});
const crate = (x,z,w=2.5,d=2,h=2.1) => box('crate',x,z,w,d,h);
const wall = (x,z,w=4.5) => box('barrier',x,z,w,.95,1.14);
const unit = (x,z) => box('generator',x,z,3.8,3.2,2.85);
const pillars = [];
for (const x of [-11,11]) for (const z of [19,-5,-31,-52]) pillars.push(box('column',x,z,2.1,2.1,9));

export function lampLayout(map) {
  if (map.id===3) return [];
  const lamps = [], count = map.id===2 ? 4 : 8;
  for (const side of [-1,1]) {
    const x = side*(map.halfWidth+.45-3.11), y = map.id===1 ? 6.72 : 5.35;
    for (let index=0;index<count;index++) {
      const z = map.nearZ-2.5-index*(map.nearZ-map.farZ-5)/(count-1);
      lamps.push({x,y,z,side,index});
    }
  }
  return lamps;
}

export const maps = [
  {
    id:0, title:'失联街区', location:'红豆站 / 二层横街',
    halfWidth:16, nearZ:32, farZ:-55, spawn:{x:0,z:27},
    boxes:[wall(-6,18), crate(9,14), crate(-11,9,3.2,2.6,2.6), wall(4,6),
      unit(-6,-3),wall(11,-8),crate(4,-13),crate(6.3,-13,1.8,1.6,1.65),
      wall(-10,-16),wall(-1,-23),unit(10,-26),crate(-7,-31),
      wall(4,-35),unit(-12,-42),wall(-4,-45),crate(11,-47)],
    terminals:[{x:-9,z:1},{x:8,z:-22},{x:0,z:-51}]
  },
  {
    id:1, title:'深潜', location:'白壳实验室 / 地下三层',
    halfWidth:18, nearZ:34, farZ:-60, spawn:{x:0,z:29},
    boxes:[...pillars, wall(5,21),crate(-5,15),unit(7,8),unit(-11,2),
      wall(-3,-4),crate(5,-10),wall(12,-15),unit(-6,-17),wall(1,-24),
      crate(9,-28),unit(5,-35),crate(-7,-38),wall(-13,-42),wall(4,-48),unit(-6,-52)],
    terminals:[{x:11,z:12},{x:-13,z:-20},{x:12,z:-39},{x:0,z:-57}]
  },
  {
    id:2, title:'湖心巨像', location:'练秋湖 / 能源平台',
    halfWidth:21, nearZ:22, farZ:-24, spawn:{x:0,z:17},
    boxes:[unit(-14,10),unit(14,10),wall(-6,6),wall(6,6),
      crate(-15,-3,3,2.2,2.75),crate(15,-3,3,2.2,2.75),wall(-10,-13),wall(10,-13)],
    terminals:[]
  },
  {
    id:3, title:'高架飞驰', location:'练秋湖 / 抢修列车',
    halfWidth:6, nearZ:6, farZ:-5, spawn:{x:0,z:2.7},
    boxes:[], terminals:[]
  }
];
