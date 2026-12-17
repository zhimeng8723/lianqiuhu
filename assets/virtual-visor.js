export function bearingDegrees(yawRad,northRad){
  return ((yawRad-northRad)*180/Math.PI%360+360)%360;
}

function trace(ctx,points,close=false){
  points.forEach(([x,z],i)=>i ? ctx.lineTo(x,z) : ctx.moveTo(x,z));
  if(close)ctx.closePath();
}

function radarAtlas(campus){
  const left=-820, top=-302, scale=1.5;
  const canvas=document.createElement("canvas");
  canvas.width=2460;canvas.height=906;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#24474a";ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.setTransform(scale,0,0,scale,-left*scale,-top*scale);
  ctx.beginPath();
  for(const shore of campus.shorelines)trace(ctx,shore,true);
  ctx.fillStyle="#123446";ctx.fill("evenodd");ctx.strokeStyle="#519199";ctx.lineWidth=1;ctx.stroke();
  ctx.beginPath();
  for(const route of campus.guideRoutes)if(route.kind==="main" || route.kind==="walk")trace(ctx,route.points);
  for(const line of campus.avenues)trace(ctx,line);
  ctx.strokeStyle="#689392";ctx.lineWidth=1.6;ctx.stroke();
  ctx.beginPath();
  for(const building of campus.buildings)trace(ctx,building.outline,true);
  ctx.fillStyle="#44666c";ctx.fill();ctx.strokeStyle="#749298";ctx.lineWidth=.75;ctx.stroke();
  ctx.beginPath();
  for(const bridge of campus.bridges)trace(ctx,bridge.path);
  ctx.strokeStyle="#99c2b6";ctx.lineWidth=2.7;ctx.stroke();
  ctx.beginPath();trace(ctx,campus.rail,true);
  ctx.setLineDash([3,3]);ctx.lineWidth=1.1;ctx.strokeStyle="#baada0";ctx.stroke();
  return {canvas,left,top,scale};
}

export function createVisorLabels(container,labels) {
  for(const previous of container.querySelectorAll(".visor-landmark-label"))previous.remove();
  const elements=new Map();
  for(const label of labels){
    const element=document.createElement("div");
    element.className="visor-landmark-label";
    if(label.kind==="station")element.classList.add("station");
    element.textContent=label.name;
    element.hidden=true;
    container.appendChild(element);
    elements.set(label,element);
  }
  let previous=[];
  return (visible,activeId)=>{
    for(const label of previous)if(!visible.includes(label))elements.get(label).hidden=true;
    for(const label of visible){
      const element=elements.get(label);
      if(element.hidden)element.hidden=false;
      const active=label.model==="visor-label-"+activeId;
      if(label.active!==active){
        label.active=active;
        element.classList.toggle?.("active",active);
      }
      element.style.left=(label.screenX*100)+"%";
      element.style.top=(label.screenY*100)+"%";
    }
    previous=visible;
  };
}

export function createVisorDisplay(campus,targets,radar) {
  const {guideNorthRad}=campus;
  let atlas;
  function drawRadar(camera,target,visitors){
    atlas??=radarAtlas(campus);
    const ctx=radar.getContext("2d"), mid=radar.width/2, radius=mid-9;
    const [x,,z]=camera.eye, zoom=radius/Math.min(115,camera.far??115), yaw=camera.yaw;
    ctx.clearRect(0,0,radar.width,radar.height);
    ctx.save();ctx.translate(mid,mid);ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.clip();
    ctx.fillStyle="#203e49";ctx.fillRect(-mid,-mid,2*mid,2*mid);
    ctx.save();ctx.rotate(-yaw);ctx.scale(zoom,zoom);ctx.translate(-x,-z);
    ctx.drawImage(atlas.canvas,atlas.left,atlas.top,atlas.canvas.width/atlas.scale,atlas.canvas.height/atlas.scale);
    const dots=target && !targets.includes(target) ? [...targets,target] : targets;
    for(const point of dots){
      const [px,,pz]=point.position;
      if(Math.hypot(px-x,pz-z)*zoom>radius-3)continue;
      const size=(point===target ? 4.6 : 2.7)/zoom;
      ctx.fillStyle=point.kind==="station" ? "#8be8ed" : "#ffcb62";
      ctx.beginPath();ctx.moveTo(px,pz-size);ctx.lineTo(px+size,pz);ctx.lineTo(px,pz+size);ctx.lineTo(px-size,pz);ctx.fill();
    }
    ctx.fillStyle="#a6ffe5";
    for(const visitor of visitors){
      ctx.beginPath();ctx.arc(visitor.position[0],visitor.position[2],2.4/zoom,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle="#9be9f130";ctx.lineWidth=1;
    for(const r of [radius*.45,radius*.78]){ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();}
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,radius,-Math.PI*.65,-Math.PI*.35);ctx.closePath();
    ctx.fillStyle="#93f9e824";ctx.fill();
    ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(6,7);ctx.lineTo(0,3.5);ctx.lineTo(-6,7);ctx.closePath();
    ctx.lineWidth=2;ctx.strokeStyle="#15354a";ctx.stroke();ctx.fillStyle="#a5fff1";ctx.fill();
    ctx.restore();
    ctx.save();ctx.translate(mid,mid);
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18+guideNorthRad-yaw, inner=radius+(i%9===0 ? 1 : 4);
      ctx.beginPath();ctx.moveTo(Math.sin(a)*inner,-Math.cos(a)*inner);
      ctx.lineTo(Math.sin(a)*(radius+7),-Math.cos(a)*(radius+7));
      ctx.strokeStyle=i%9===0 ? "#c0fff7" : "#5ba1b3";ctx.stroke();
    }
    const north=guideNorthRad-yaw;
    ctx.fillStyle="#e5fffb";ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 13px system-ui";
    ctx.fillText("N",Math.sin(north)*(radius-9),-Math.cos(north)*(radius-9));ctx.restore();
  }
  return {drawRadar};
}
