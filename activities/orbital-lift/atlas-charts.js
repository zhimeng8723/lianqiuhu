import {levels,lockY} from './spine-plan.js';
import {stops,berths,spokes,tau,deckM,radiusM,gravity,gravityAt} from './wheel.js';
import {cabins,sections,beds,helms,flightSeat,exhibits,pad} from './deck-plan.js';
import {berths as hangarBerths} from './hangar-plan.js';
import {rampDoor} from './hangar-port.js';
import {playerMarker} from './atlas-symbols.js';

const cyan='#82e1f7',amber='#ffca7b',white='#edf8ff',muted='#98bcd1';
const chart=(title,body)=>`<svg viewBox="0 0 600 340" role="img" aria-label="${title}"
  fill="${white}" font-size="17" font-weight="600">${body}</svg>`;
const text=(x,y,label,fill=white,anchor='start')=>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}">${label}</text>`;

// Use the geometry that drives the bulkheads. Labels sit outside the rooms
// so the location arrow never hides a room name or the lift number.
export function deckChart(position,rescued){
  const x=v=>258+v*8,y=v=>46+v*8;
  const labels=[
    [174,51,'end','M193 46H180'],[342,89,'start','M304 115L333 86'],
    [448,239,'start','M431 206V233H440'],[122,91,'middle','M122 110V97'],
    [346,298,'start','M306 292H337'],[506,105,'middle','M482 126V113']
  ];
  const rooms=sections.map(c=>{
    const color=c.color?'#'+c.color.toString(16):'#649ebb';
    return `<rect x="${x(c.x0)}" y="${y(c.z0)}" width="${8*(c.x1-c.x0)}" height="${8*(c.z1-c.z0)}"
      rx="${c.id?5:0}" fill="${color}" fill-opacity="${c.id?.19:.32}" stroke="${color}" stroke-width="${c.id?1.8:.7}"/>`;
  }).join('');
  const furniture=[...beds,...helms,pad].map(item=>
    `<rect x="${x(item.x-item.w/2)}" y="${y(item.z-item.d/2)}" width="${8*item.w}" height="${8*item.d}" rx="2"
      fill="${item===flightSeat?(rescued?'#73f6bf':amber):item===pad?amber:'#97ced9'}" opacity="${item===flightSeat?1:.58}"/>`).join('');
  const names=cabins.map(({name,id,color},i)=>{
    const [tx,ty,align,path]=labels[i],tint='#'+color.toString(16);
    return `<path d="${path}" fill="none" stroke="${tint}" stroke-width="1.5"/>
      <text x="${tx}" y="${ty}" text-anchor="${align}"><tspan fill="${tint}">${id}</tspan>  ${name}</text>`;
  }).join('');
  return chart('观景层平面图',rooms+furniture+names+
    exhibits.map(e=>`<circle cx="${x(e.x)}" cy="${y(e.z)}" r="${e.w*4}" stroke="${muted}" stroke-width="2" fill="#0c263a"/>`).join('')+
    text(346,321,'11.01 出击席',rescued?'#73f6bf':amber)+
    (position?playerMarker(x(position.x),y(position.z),position.yaw):''));
}

export const ringColor=['#b0eeff','#63d3f4','#ffcd85','#7de4bb','#acb8ff'];
// Projection onto the rotor plane. Each 88 m wing is a separate stop,
// while the three continuous circular tracks connect adjacent spokes.
function rotor(cx,cy,selected,location){
  const scale=129/radiusM;
  const project=(a,r)=>[Math.sin(a)*r,-Math.cos(a)*r];
  const tracks=stops.map(({r},i)=>{
    if(!r || r===deckM)return '';
    const active=r===selected;
    return `<circle r="${scale*r}" fill="none" stroke="${ringColor[i]}" stroke-width="${active?9:5}"
      opacity="${active || selected==null?1:.46}"/>`;
  }).join('');
  const arms=berths.map((name,i)=>{
    const a=tau*i/spokes,[x,y]=project(a,129),[tx,ty]=project(a,151);
    return `<path d="M0 0L${x} ${y}" stroke="#729eb7" stroke-width="2"/>`+
      stops.map(({r},j)=>{
        if(!r)return '';
        const [u,v]=project(a,scale*r);
        return r===deckM?
          `<rect x="${u-5}" y="${v-5}" width="10" height="10" rx="2" fill="${amber}" stroke="#092136" stroke-width="1.5"/>`:
          `<circle cx="${u}" cy="${v}" r="4.3" fill="#0b2338" stroke="${ringColor[j]}" stroke-width="2"/>`;
      }).join('')+text(tx,ty+6,name,location.berth===i?amber:white,'middle');
  }).join('');
  const point=location.rotor;
  return `<g transform="translate(${cx} ${cy})">${tracks}${arms}
    <circle r="10" fill="#10334b" stroke="${selected===0?amber:cyan}" stroke-width="4"/>
    ${point?playerMarker(...project(point.angleRad,point.radiusM*scale)):''}</g>`;
}

export function ringChart(selected,location){
  const key=stops.map(({name,r},i)=>{
    const active=r===selected,y=65+i*52;
    return `${active?`<rect x="350" y="${y-28}" width="235" height="44" rx="7" fill="#24516a" stroke="#629db4"/>`:''}
      <circle cx="370" cy="${y-6}" r="5" fill="${ringColor[i]}"/>
      ${text(388,y,name,active?white:muted)}
      ${text(568,y,r+' m',ringColor[i],'end')}`;
  }).join('');
  return chart('旋转区径向升降路线',rotor(171,170,selected,location)+key+
    text(365,319,'人工重力　'+(gravityAt(selected)/gravity).toFixed(2)+' g',cyan));
}

export function networkChart(location){
  // Heights use an expanded interval between stops for legibility. When
  // inside the central shaft, interpolate along the same broken scale.
  const y=i=>[264,216,166,52][i];
  let markerY=y(0);
  const nodes=levels.map(({name,y:height},i)=>{
    const above=levels[i+1];
    if(above && location.heightM>=height){
      markerY=y(i)+(y(i+1)-y(i))*Math.min(1,(location.heightM-height)/(above.y-height));
    }
    return `<circle cx="80" cy="${y(i)}" r="7" fill="#0b2435" stroke="${cyan}" stroke-width="3"/>
      ${text(59,y(i)+6,height+' m',muted,'end')}
      ${text(101,y(i)+6,name,location.id===levels[i].code?amber:white)}`;
  }).join('');
  const driveY=y(levels.findIndex(l=>l.y===lockY));
  return chart('全站总览 · 竖井与旋转区换乘图',`
    <path d="M80 ${y(3)}V${y(0)}" stroke="#4db8dc" stroke-width="5"/>
    <path d="M80 267V311H96M192 ${driveY}H260M288 ${driveY}H425" stroke="${amber}" stroke-width="2.5" stroke-dasharray="5 4" fill="none"/>
    ${text(101,114,'中央竖井',cyan)}
    ${nodes}${text(101,316,'01 出发厅 · 战机库',amber)}
    ${text(210,driveY-10,'气闸',amber)}
    ${location.heightM!=null?playerMarker(80,markerY):''}
    ${rotor(425,driveY,null,location)}`);
}

export function hangarChart(){
  const x=u=>300+u*3.6,y=v=>169+v*3.6;
  return chart('战机库泊位图',`
    <path d="M163 22H437V239H282V316H239V239H163Z" fill="#15364b" stroke="${cyan}" stroke-width="2"/>
    <path d="M201 22H399M${x(rampDoor.x)} 247V303" stroke="${amber}" stroke-width="5"/>
    ${text(300,52,'出舱口',amber,'middle')}${text(296,302,'01 出发厅',amber)}
    ${hangarBerths.map(b=>`<g transform="translate(${x(b.x)} ${y(b.z)})">
      <circle r="31" fill="#071e31" stroke="#70b8da" stroke-width="2" stroke-dasharray="7 4"/>
      <path d="M0 -24L5 -6 22 8 22 13 5 8 8 19 0 16 -8 19 -5 8 -22 13 -22 8 -5 -6Z"
        transform="rotate(${-b.yawRad*180/Math.PI})" fill="#a7e8f6"/>
      ${text(0,-41,b.number+' '+b.name,white,'middle')}</g>`).join('')}`);
}
