import {clamp} from './flight.js?v=drive-1';
import {projectAnchor,sectors} from './terminal-plan.js';

// Only lens controls and labels live here. Moving between inspection views
// never changes the player's location, gravity or deck selection.
export function mountTerminalView(stage,watch,listen,touch){
  const {player}=watch;
  const overlay=document.createElement('section');
  overlay.className='terminal-view';
  overlay.hidden=true;
  overlay.innerHTML=`
    <svg aria-hidden="true">${Array.from({length:Math.max(...sectors.map(s=>s.labels.length))},
      ()=>'<g><path/><circle r="3.5"/><text/></g>').join('')}</svg>
    <div class="terminal-controls" role="group" aria-label="舱外视角">
      ${sectors.map(({id,name},i)=>`<button data-sector="${id}">${touch?'':'<small>'+(i+1)+'</small>'}${name}</button>`).join('')}
    </div>
    <div class="terminal-zoom">
      <button aria-label="缩小">−</button><button aria-label="重置视角"></button><button aria-label="放大">+</button>
    </div>`;
  stage.querySelector('.lift-watch').append(overlay);
  const buttons=overlay.querySelectorAll('[data-sector]');
  const [less,scale,more]=overlay.querySelectorAll('.terminal-zoom button');
  const markers=Array.from(overlay.querySelectorAll('g'),group=>({
    group,line:group.children[0],dot:group.children[1],text:group.children[2]
  }));
  function select(index){
    const sector=sectors[index];
    if(!player.exterior || !sector)return;
    watch.clearInput();
    player.yaw=player.pitch=0;
    player.zoom=1;
    player.sector=sector.id;
  }
  function zoom(delta){
    player.zoom=clamp(player.zoom*Math.exp(delta),.72,3);
  }
  buttons.forEach((b,i)=>listen(b,'click',()=>select(i)));
  listen(less,'click',()=>zoom(-.22));
  listen(more,'click',()=>zoom(.22));
  listen(scale,'click',()=>select(sectors.findIndex(s=>s.id===player.sector)));
  listen(stage.querySelector('.lift-view'),'wheel',e=>{
    if(!player.exterior || stage.inert)return;
    e.preventDefault();
    zoom(-clamp(e.deltaY*(e.deltaMode ? .06 : .0018),-.25,.25));
  });
  const animatedColumns=new Set();
  let previous='';
  function update(pose,width,height,timeSec){
    if(overlay.hidden===player.exterior){
      overlay.hidden=!player.exterior;
      stage.classList.toggle('show-terminal',player.exterior);
      previous='';
    }
    if(overlay.hidden)return;
    const key=[width,height,player.sector,player.yaw,player.pitch,player.zoom].join('/');
    const moved=key!==previous;
    if(!moved && !animatedColumns.size)return;
    const sector=sectors.find(s=>s.id===player.sector);
    if(moved){
      previous=key;
      animatedColumns.clear();
      for(const [,target,column] of sector.labels)if(typeof target==='function')animatedColumns.add(column);
      for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.sector===sector.id));
      less.disabled=player.zoom<=.72;more.disabled=player.zoom>=3;
      scale.textContent=player.zoom.toFixed(1)+'×';
      for(const {group} of markers)group.style.display='none';
    }
    // Leaders fan out into two columns. Keep labels clear of the controls,
    // also when the target points coincide in an edge-on view.
    const compact=width<760 || height<460;
    const gutter=Math.min(width*.28,Math.max(97,width*.24));
    const gap=compact?27:36,top=compact?74:98,bottom=height-(compact?80:105);
    for(const side of [-1,1]){
      if(!moved && !animatedColumns.has(side))continue;
      const labels=[];
      sector.labels.forEach(([name,target,column],i)=>{
        if(column!==side)return;
        const point=typeof target==='function'?target(timeSec,player.berth):target;
        const anchor=projectAnchor(pose,point,width,height);
        const [x,y]=anchor??[];
        if(!anchor || x<2 || x>width-2 || y<2 || y>height-2){
          markers[i].group.style.display='none';
          return;
        }
        labels.push({x,y,name,...markers[i]});
      });
      labels.sort((a,b)=>a.y-b.y);
      let last=top-gap;
      labels.forEach(({name,x,y,group,line,dot,text},i)=>{
        const ty=clamp(y,last+gap,bottom-gap*(labels.length-i-1));
        const tx=side<0?gutter:width-gutter;
        last=ty;
        group.style.display='';
        line.setAttribute('d',`M${x} ${y} L${tx-side*18} ${ty} H${tx}`);
        dot.setAttribute('cx',x);dot.setAttribute('cy',y);
        text.setAttribute('x',tx+side*7);text.setAttribute('y',ty);
        text.setAttribute('text-anchor',side<0?'end':'start');
        if(text.textContent!==name)text.textContent=name;
      });
    }
  }
  return {update,select};
}
