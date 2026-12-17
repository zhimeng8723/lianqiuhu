import {cells,halfAt,pointAt,shafts,lockX} from './spine-plan.js';
import {hangarLift} from './hangar-port.js';
import {playerMarker} from './atlas-symbols.js';

export function cellPoints(c,project=(x,z)=>[x,z]){
  return [c.lo,c.hi].flatMap((r,i)=>[i?1:-1,i?-1:1].map(s=>
    project(...pointAt(c,s*halfAt(c,r),r)).map(v=>v.toFixed(2)).join(','))).join(' ');
}

// Compress just the long, straight runs. Project their endpoints, labels
// and passenger with the same scale, retaining the full hub at each end.
const shorten=(v,edge)=>Math.sign(v)*(edge+(Math.abs(v)-edge)*.13);
const projections={
  DOCK:(x,z)=>[300+x*4.75,209+(z< -23?shorten(z,23):z)*4.75],
  CARGO:(x,z)=>[300+x*1.21,170+z*1.21],
  DRIVE:(x,z)=>[300+x*4.65,170+z*4.65],
  POWER:(x,z)=>[300+(Math.abs(x)>29?shorten(x,29):x)*4.1,170+z*4.1]
};
const gold='#ffc276',ice='#cbf3ff';
const colors={arrival:'#167285',link:'#225379',port:'#35899a',tank:'#8271a8',
  tower:'#805a2f',departure:'#805a2f',lock:'#805a2f',solar:'#286183'};

function leader([x,y],endX,endY,text,color=ice,kneeX){
  const side=endX<300?-1:1;
  const knee=kneeX??x+side*Math.min(Math.abs(endY-y),Math.abs(x-endX)*.6);
  const line=`M${x} ${y} L${knee} ${endY} H${endX}`;
  return `<g fill="${color}">
    <path d="${line}" fill="none" stroke="#071b2b" stroke-width="3.5"/>
    <path d="${line}" fill="none" stroke="${color}" stroke-width="1.25"/>
    <circle cx="${x}" cy="${y}" r="3.6" stroke="#071b2b" stroke-width="1.5"/>
    <text x="${endX+side*8}" y="${endY+6}" text-anchor="${side>0?'start':'end'}">${text}</text>
  </g>`;
}

function dockLabels(project){
  const [,west,east]=shafts;
  return `<path d="M300 209V26" stroke="${gold}" stroke-width="2" stroke-dasharray="6 4"/>
    <path d="M300 209V304" stroke="#78dcec" stroke-width="2" stroke-dasharray="6 4"/>`+
    leader(project(hangarLift.x,hangarLift.z),216,26,'01 出发厅 · 战机库',gold)+
    leader(project(0,-80),403,62,'机库连廊（缩绘）')+
    leader(project(-14,-14),157,116,'接驳环')+
    leader(project(3,-3),449,127,'S1 电梯到达厅')+
    leader(project(west.x,west.z),151,209,west.name,gold)+
    leader(project(east.x,east.z),449,209,east.name,gold);
}

function cargoLabels(floor,project){
  function branch(kind,index){
    const c=floor.find(c=>c.kind===kind && c.index===index);
    return project(...pointAt(c,0,(c.lo+c.hi)/2));
  }
  return leader(branch('port',27),139,36,'装卸港')+
    leader(branch('link',22),139,105,'货运栈桥')+
    leader(project(-39,0),139,191,'货运分拣环')+
    leader(branch('STORES',44),139,287,'货箱舱')+
    leader(project(81,-81),461,53,'货运外廊')+
    leader(branch('STORES',11),461,108,'集装仓')+
    leader(branch('tank',12),468,170,'储罐舱')+
    `<g fill="#92b0c5" text-anchor="middle" font-size="15">
      <text x="300" y="29">吊运缺口</text><text x="300" y="320">吊运缺口</text>
    </g>`;
}

function hubLabels(level,floor,project){
  const numbers=floor.filter(c=>c.kind===level.code).map(c=>{
    const [x,y]=project(...pointAt(c,0,(c.lo+c.hi)/2));
    return `<text x="${x}" y="${y+4.6}">${c.name.slice(-2)}</text>`;
  }).join('');
  const drive=level.code==='DRIVE';
  return `<g fill="${ice}" font-size="14" text-anchor="middle">${numbers}</g>`+
    leader(project(-12.18,-15.87),151,50,level.name+'环廊',ice,208)+
    (drive?leader(project(lockX,0),460,146,'气闸 → 轴心舱',gold,441):
      leader(project(-176,0),172,248,'西翼检修廊（缩绘）',ice,188)+
      leader(project(176,0),428,248,'东翼检修廊（缩绘）',ice,412));
}

export function fixedChart(level,position){
  const project=projections[level.code],floor=cells.filter(c=>c.level===level);
  const polygons=floor.map(c=>`<polygon points="${cellPoints(c,project)}"
    fill="${colors[c.kind]??(c.kind?'#1c415f':'#21637b')}"><title>${c.name}</title></polygon>`).join('');
  const labels=level.code==='DOCK'?dockLabels(project):level.code==='CARGO'?cargoLabels(floor,project):
    hubLabels(level,floor,project);
  const [shaft]=shafts,shaftPoint=project(shaft.x,shaft.z);
  const shaftY={DOCK:304,CARGO:253,POWER:299,DRIVE:313}[level.code];
  return `<svg viewBox="0 0 600 340" role="img" aria-label="${level.name}平面图" font-size="17" font-weight="600">
    <g stroke="#78dcec" stroke-width="${level.code==='CARGO'?.8:1.35}" stroke-linejoin="round">${polygons}</g>
    ${labels}
    ${leader(shaftPoint,459,shaftY,shaft.name,gold,level.end?321:undefined)}
    ${position?playerMarker(...project(position.x,position.z),position.yaw):''}
  </svg>`;
}
