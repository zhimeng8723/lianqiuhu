import {cabinAt} from './deck-plan.js';
import {levels,levelAt,cellAt,shaftAt,atDepartureGate} from './spine-plan.js';
import {stops,berths,berthAt,deckM,radiusM,sectorM,toBerthM} from './wheel.js';
import {networkChart,ringChart,deckChart,hangarChart,ringColor} from './atlas-charts.js';
import {fixedChart} from './atlas-fixed.js';
import {mountOverview} from './atlas-3d.js';

const ringId=r=>'R'+r;
const ringAt=r=>stops.find(stop=>stop.r===r);
const overview={id:'all',name:'全站总览',
  hint:'中央竖井连通四层。经转轴机房气闸进入轴心舱，沿 A–H 辐条换乘各环。'};
const fixedHints={
  DOCK:'沿橙线去 01 出发厅，沿蓝线去中央竖井。东西接驳塔可下潜至轿厢旁。',
  CARGO:'八条栈桥通往货运外廊。遇到吊运缺口，走分拣环绕行。',
  DRIVE:'沿环廊到东侧 07 号机房，经过橙色气闸前往旋转区的轴心舱。',
  POWER:'沿中央竖井上浮至 179 m，向两侧进入光伏阵列检修廊。'
};
const fixed=levels.map(level=>({id:level.code,name:level.name,scale:level.y+' m',level,
  hint:fixedHints[level.code]}));
const hangar={id:'hangar',name:'战机库',scale:'33 m',hint:'从 01 出发厅登机闸或舰桥 11.01 出击席进入，也可点「战机库」直达。'};
const rings=stops.map(({r,name})=>({id:ringId(r),name,scale:r+' m',r,
  hint:r===deckM?'A–H 各有一组 07–12 号舱。经 09 舱去 12 号升降厅，或点「径向升降舱」选层。':
    r===0?'舱门通往固定区的转轴机房。回到中央平台，搭乘径向升降舱。':
    '沿环道可走完一圈。到 A–H 任一辐条站搭乘升降舱，可换乘其他层。'}));
const areas=[...fixed,hangar,...rings];

// A fixed-area excursion can retain a previous wheel state. Never use its
// saved berth as the current position until the passenger returns.
export function atlasLocation(player,yaw=player.yaw){
  const f=player.spine,w=player.wheel;
  if(f){
    const floor=levelAt(f.y),shaft=shaftAt(f);
    const cell=floor && cellAt(f.x,floor.y,f.z);
    const name=shaft?.name??(cell?.kind==='departure' && !atDepartureGate(f)?'机库连廊':cell?.name);
    const id=floor?.code??(shaft?.low===0?'DOCK':'all');
    return {id,heightM:f.y,label:(name??'固定舱区')+' · '+Math.round(f.y)+' m',
      position:{x:f.x,z:f.z,yaw}};
  }
  if(w){
    const berth=berthAt(w),angleRad=w.arcM/radiusM;
    const label=w.direction?berths[berth]+' 站 → '+ringAt(w.targetM).name:
      w.floorM?ringAt(w.floorM).name+' · '+berths[berth]+' 站':ringAt(0).name;
    const distanceM=Math.round(Math.abs(toBerthM(w)));
    return {id:w.direction?'all':ringId(w.floorM),berth,label,
      distanceM,rotor:{angleRad,radiusM:w.direction?w.radiusM:w.floorM}};
  }
  const cabin=cabinAt(player),berth=player.berth;
  return {id:ringId(deckM),berth,label:berths[berth]+(cabin?cabin.id+' · '+cabin.name:' 区 · 环形连廊'),
    position:{x:player.x,z:player.z,yaw},rotor:{angleRad:berth*sectorM/radiusM,radiusM:deckM}};
}

export function mountAtlas(panel,listen,close,signal){
  const item=area=>`<button data-chart="${area.id}">${area.name}<small>${area.scale}</small></button>`;
  panel.innerHTML=`
    <div class="atlas-bar">
      <h2>空间站地图</h2>
      <button data-chart="all">全站总览 <small>3D</small></button>
      <button data-action="locate" title="返回当前区域">
        <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/>
          <circle cx="10" cy="10" r="1.5"/><path d="M10 0v5m0 10v5M0 10h5m10 0h5"/></svg>
        <span></span>
      </button>
      <button data-action="close-map" title="关闭地图 (M / Esc)" aria-label="关闭地图">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M4 16L16 4"/></svg>
      </button>
    </div>
    <nav aria-label="查看各区地图">
      <h3>固定舱区 <small>高度</small></h3>${fixed.map(item).join('')}${item(hangar)}
      <h3>旋转舱区 <small>半径</small></h3>${rings.map(item).join('')}
    </nav>
    <div class="atlas-sheet">
      <div class="atlas-title"><strong></strong><span></span>
        <div class="atlas-key">${rings.map(({name},i)=>`<b style="color:${ringColor[i]}">${name}</b>`).join('')}</div>
      </div>
      <div class="atlas-chart"></div>
      <p></p>
      <div class="atlas-3d" hidden></div>
    </div>`;
  const find=q=>panel.querySelector(q);
  const buttons=panel.querySelectorAll('[data-chart]'),nav=find('nav');
  const locate=find('[data-action=locate]'),title=find('strong'),scale=find('.atlas-title span');
  const diagram=find('.atlas-chart'),hint=find('p');
  const key=find('.atlas-key');
  const spatial=mountOverview(find('.atlas-3d'),areas,listen,signal,select);
  let here,rescued;
  function select(id){
    hide();
    const area=areas.find(a=>a.id===id)??overview;
    const position=here.id===id?here.position:null;
    for(const button of buttons){
      button.setAttribute('aria-pressed',String(button.dataset.chart===id));
      button.classList.toggle('atlas-here',button.dataset.chart===here.id);
    }
    if(area===overview){
      panel.classList.add('is-spatial');
      if(spatial.show(here))return;
      panel.classList.remove('is-spatial');
    }
    title.textContent=area.name;
    scale.textContent=area.level?'高度 '+area.scale:area.r!=null?'半径 '+area.scale:
      area===hangar?'01 出发厅':'';
    key.hidden=area!==overview;
    hint.textContent=area.hint;
    if(area===overview)diagram.innerHTML=networkChart(here);
    else if(area===hangar)diagram.innerHTML=hangarChart();
    else if(area.level)diagram.innerHTML=fixedChart(area.level,position);
    else if(area.r===deckM)diagram.innerHTML=deckChart(position,rescued);
    else{
      diagram.innerHTML=ringChart(area.r,here);
      if(here.id===id && here.distanceM>3){
        hint.textContent='最近的升降站为 '+berths[here.berth]+' 站，距离 '+here.distanceM+' m。沿环道可走完一圈。';
      }
    }
  }
  function locateHere(){
    select(here.id);
    nav.scrollTop=0;
    nav.querySelector('.atlas-here')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  for(const button of buttons)listen(button,'click',()=>select(button.dataset.chart));
  listen(locate,'click',locateHere);
  listen(find('[data-action=close-map]'),'click',close);
  function hide(){
    spatial.hide();
    panel.classList.remove('is-spatial');
  }
  function show(player,yaw){
    here=atlasLocation(player,yaw);
    rescued=player.systems.rescued;
    locate.querySelector('span').textContent=here.label;
    locateHere();
    locate.focus({preventScroll:true});
  }
  return {show,hide};
}
