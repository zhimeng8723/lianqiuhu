import {ABOARD,GROUND,WAITING} from './flight.js';
import {closestPass,mapPoint,navigationTarget,projectMarker} from './guidance.js';
import {createRadar} from './radar.js';
import {zoneAt} from './zone.js';

export const navigationMarkup=`
  <div class="lr-compass" hidden aria-hidden="true"><canvas></canvas><b></b></div>
  <div class="lr-waypoint" hidden><span></span><i></i></div>
  <section class="lr-chart" hidden aria-label="战术地图">
    <header><strong>战术地图</strong><span class="lr-map-instruction"></span></header>
    <button class="lr-map-toggle" type="button" aria-label="展开战术地图" aria-expanded="false" aria-keyshortcuts="M">
      <canvas class="lr-radar" aria-label="安全区、航线、补给点和空投"></canvas>
      <span class="lr-map-north" aria-hidden="true">N</span><span class="lr-map-east" aria-hidden="true">E</span>
      <span class="lr-map-south" aria-hidden="true">S</span><span class="lr-map-west" aria-hidden="true">W</span>
    </button>
    <footer>
      <span class="lr-legend"><i></i>补给点<i></i>空投<i></i>下一安全区</span>
      <button class="lr-map-clear" type="button">清除标记</button>
      <button class="lr-map-close" type="button">收起</button>
    </footer>
  </section>`;

// A single, wrapped strip. Turning moves the strip without repainting its ticks.
function createCompass(node) {
  const strip=node.querySelector('canvas'), value=node.querySelector('b'), ctx=strip.getContext('2d');
  const directions=['北','东北','东','东南','南','西南','西','西北'];
  strip.width=2880; strip.height=70;
  ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.shadowColor='#071720'; ctx.shadowBlur=5;
  for(let d=-60;d<=420;d+=5) {
    const x=(d+60)*6, heading=(d+360)%360;
    ctx.fillRect(x-1,2,2,d%15?8:16);
    if(d%15) continue;
    ctx.font=d%45?'600 23px system-ui':'800 26px system-ui';
    ctx.fillText(heading%45?String(heading):directions[heading/45],x,49);
  }
  let last=-1;
  return yawRad=>{
    const degrees=Math.round((yawRad*180/Math.PI+360)*4)/4%360;
    if(last===degrees) return;
    last=degrees;
    strip.style.transform='translateX('+(-(degrees+60)/480*100)+'%)';
    const text=String(Math.round(degrees)%360).padStart(3,'0')+'°';
    if(value.textContent!==text) value.textContent=text;
  };
}

export function mountNavigation(root,arena,mapPixels) {
  const chart=root.querySelector('.lr-chart'), radar=chart.querySelector('canvas');
  const paint=createRadar(radar,arena,mapPixels);
  const clear=chart.querySelector('.lr-map-clear'), prompt=chart.querySelector('.lr-map-instruction');
  const compass=root.querySelector('.lr-compass'), turn=createCompass(compass);
  const marker=root.querySelector('.lr-waypoint'), caption=marker.querySelector('span');
  let pin=null, target=null, expanded=false;
  return {
    get expanded(){return expanded;},
    get pin(){return pin;},
    select(u,v) {
      const next=mapPoint(arena.bounds,radar.width,radar.height,u,v);
      if(next) pin=next;
    },
    clear(){pin=null;},
    hide(){chart.hidden=compass.hidden=marker.hidden=true; expanded=false;},
    update(state,match,p,open) {
      expanded=open;
      chart.hidden=false;
      const own=p===state.players[match.mine] && p.hp>0;
      if(!own || p.stage===GROUND && pin && Math.hypot(p.x-pin.x,p.z-pin.z)<5) pin=null;
      const zone=zoneAt(arena,state.tick,match.world.zonePlan);
      target=own?navigationTarget(p,zone,pin,match.world.loot,state.taken):null;
      compass.hidden=open || !p.hp;
      marker.hidden=open || !target;
      if(target) {
        target.y=arena.heightAt(target.x,target.z)+2.6;
        const label=target.label+'  '+Math.ceil(Math.hypot(p.x-target.x,p.z-target.z))+' m';
        if(caption.textContent!==label) caption.textContent=label;
        if(marker.dataset.kind!==target.kind) marker.dataset.kind=target.kind;
      }
      if(open) {
        clear.disabled=!pin;
        let text=own?'点按地图标记目的地':'观战中';
        if(pin && (p.stage===WAITING || p.stage===ABOARD)) {
          const {seconds}=closestPass(match.world.route,pin,state.tick);
          text=seconds>0?seconds+' 秒后最接近落点':seconds<0?'已飞过最近点':'已到最近点';
        } else if(pin) text='标记距离 '+Math.ceil(Math.hypot(p.x-pin.x,p.z-pin.z))+' m';
        if(prompt.textContent!==text) prompt.textContent=text;
      }
      paint(state,match,p,open,pin,target);
    },
    frame(view,yawRad) {
      if(!compass.hidden) turn(yawRad);
      if(marker.hidden || !target) return;
      const {left,top,side}=projectMarker(view,target);
      marker.style.left=left.toFixed(2)+'%'; marker.style.top=top.toFixed(2)+'%';
      if(marker.dataset.side!==String(side)) marker.dataset.side=String(side);
    }
  };
}
