import {ABOARD,GLIDING,GROUND,WAITING,planeAt} from './flight.js';
import {DROP,isTaken} from './loot.js';
import {zoneAt} from './rules.js';
import {closestPass,mapFrame} from './guidance.js';

const districts={A:'山丘花园',B:'水镇',C:'中央站',D:'彩虹桥',E:'春笋站',F:'世博园',G:'红豆街区',H:'贝壳港'};

function path(ctx,points,close=false) {
  ctx.beginPath();
  points.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));
  if(close) ctx.closePath();
}

export function createRadar(canvas,arena,mapPixels=1120) {
  const base=document.createElement('canvas'), terrain=base.getContext('2d'), ctx=canvas.getContext('2d');
  const {minX,maxX,minZ,maxZ}=arena.bounds, width=maxX-minX,depth=maxZ-minZ;
  base.width=width; base.height=depth;
  terrain.translate(-minX,-minZ);
  terrain.fillStyle='#233e48'; terrain.fillRect(minX,minZ,width,depth);
  path(terrain,arena.perimeter,true); terrain.fillStyle='#39574e'; terrain.fill();
  terrain.beginPath();
  for(const [first,...rest] of arena.shorelines) {
    terrain.moveTo(...first);
    for(const point of rest) terrain.lineTo(...point);
    terrain.closePath();
  }
  terrain.fillStyle='#234a60'; terrain.fill('evenodd');
  terrain.strokeStyle='#a5b39c'; terrain.lineWidth=2; terrain.stroke();
  for(const road of arena.roads) {
    path(terrain,road.points); terrain.strokeStyle=road.width>3?'#94a398':'#667f72';
    terrain.lineWidth=road.width; terrain.stroke();
  }
  const labels=new Map();
  terrain.fillStyle='#b3b9a3';
  for(const building of arena.buildings) {
    path(terrain,building.outline,true); terrain.fill();
    const key=building.code?.[0];
    if(!districts[key] || !building.center) continue;
    if(!labels.has(key)) labels.set(key,{x:0,z:0,count:0});
    const label=labels.get(key);
    label.x+=building.center[0]; label.z+=building.center[1]; label.count++;
  }
  terrain.strokeStyle='#dafffa29'; terrain.lineWidth=1;
  terrain.beginPath();
  for(let x=Math.ceil(minX/100)*100;x<=maxX;x+=100){terrain.moveTo(x,minZ); terrain.lineTo(x,maxZ);}
  for(let z=Math.ceil(minZ/100)*100;z<=maxZ;z+=100){terrain.moveTo(minX,z); terrain.lineTo(maxX,z);}
  terrain.stroke();
  let lastLoot, drops;
  function paint(state,match,p,expanded,pin,target) {
    const full=expanded || p.stage!==GROUND;
    const w=expanded?mapPixels:300,h=expanded?Math.round(mapPixels/2.25):full?206:300;
    if(canvas.width!==w || canvas.height!==h) {canvas.width=w; canvas.height=h;}
    const {x,z,scale}=mapFrame(arena.bounds,w,h,full?null:p), units=(expanded?w/800:1)/scale;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.fillStyle='#142c39'; ctx.fillRect(0,0,w,h);
    ctx.setTransform(scale,0,0,scale,w/2-x*scale,h/2-z*scale);
    ctx.drawImage(base,minX,minZ);
    const zone=zoneAt(arena,state.tick,match.world.zonePlan);
    function circle(x,z,radius,color,dash) {
      ctx.strokeStyle=color; ctx.lineWidth=1.8*units; ctx.setLineDash(dash?[5*units,4*units]:[]);
      ctx.beginPath(); ctx.arc(x,z,radius,0,Math.PI*2); ctx.stroke();
    }
    if(zone.radius<arena.radius) {
      ctx.beginPath(); ctx.rect(x-w/scale/2,z-h/scale/2,w/scale,h/scale);
      ctx.moveTo(zone.x+zone.radius,zone.z);
      ctx.arc(zone.x,zone.z,zone.radius,0,Math.PI*2);
      ctx.fillStyle='#1b5ec675'; ctx.fill('evenodd');
    }
    circle(zone.x,zone.z,zone.radius,'#86c1ff',false);
    if(zone.radius-zone.next>3) circle(zone.nextX,zone.nextZ,zone.next,'#fff1cf',true);
    ctx.setLineDash([]);
    const airborne=p.stage===ABOARD || p.stage===GLIDING || p.stage===WAITING;
    if(airborne || !expanded) {
      ctx.fillStyle=expanded?'#ffdb85dd':'#ffdb85bb';
      const size=(full?1.4:2.3)*units;
      for(const [sx,sz] of arena.lootSites || []) {
        if(!full && (Math.abs(sx-x)>170 || Math.abs(sz-z)>170)) continue;
        ctx.fillRect(sx-size,sz-size,size*2,size*2);
      }
    }
    if(expanded) {
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.font='800 '+(16*units)+'px system-ui'; ctx.lineWidth=5*units; ctx.lineJoin='round';
      ctx.strokeStyle='#122531dc'; ctx.fillStyle='#fffef5';
      for(const [key,{x,z,count}] of labels) {
        const label=key+' '+districts[key];
        ctx.strokeText(label,x/count,z/count); ctx.fillText(label,x/count,z/count);
      }
    }
    if(airborne) {
      const route=match.world.route;
      ctx.setLineDash([8*units,5*units]);
      path(ctx,[route.from,route.to]); ctx.strokeStyle='#fff7d5'; ctx.lineWidth=2*units; ctx.stroke();
      if(pin && p.stage!==GLIDING) {
        const pass=closestPass(route,pin,state.tick);
        path(ctx,[[pass.x,pass.z],[pin.x,pin.z]]); ctx.strokeStyle='#ffbf44'; ctx.stroke();
      }
      ctx.setLineDash([]);
      if(p.stage!==GLIDING) {
        const [px,pz]=planeAt(route,state.tick);
        ctx.save(); ctx.translate(px,pz); ctx.rotate(route.yaw);
        path(ctx,[[0,-14],[3,-5],[13,1],[13,4],[2,2],[2,8],[6,11],[6,13],[0,11],[-6,13],[-6,11],[-2,8],[-2,2],[-13,4],[-13,1],[-3,-5]]
          .map(([u,v])=>[u*units,v*units]),true);
        ctx.fillStyle='#fff3cd'; ctx.strokeStyle='#182530'; ctx.lineWidth=2*units; ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }
    if(lastLoot!==match.world.loot) {
      lastLoot=match.world.loot;
      drops=lastLoot.map((item,i)=>item.type===DROP?i:-1).filter(i=>i>=0);
    }
    for(const i of drops) {
      const item=lastLoot[i];
      if(state.tick<item.tick-100 || isTaken(state.taken,i)) continue;
      ctx.fillStyle='#ff9963';
      ctx.fillRect(item.x-4*units,item.z-4*units,8*units,8*units);
    }
    if(target && p.stage!==ABOARD) {
      ctx.setLineDash([4*units,4*units]); ctx.lineWidth=2*units;
      path(ctx,[[p.x,p.z],[target.x,target.z]]);
      ctx.strokeStyle=target.kind==='safe'?'#acfcff':'#ffcf51'; ctx.stroke(); ctx.setLineDash([]);
    }
    if(pin) {
      const edge=full?1:Math.max(1,Math.abs(pin.x-x)/150,Math.abs(pin.z-z)/150);
      const px=x+(pin.x-x)/edge, pz=z+(pin.z-z)/edge;
      ctx.save(); ctx.translate(px,pz);
      path(ctx,[[0,0],[-8*units,-12*units],[0,-21*units],[8*units,-12*units]],true);
      ctx.fillStyle='#ffc442'; ctx.strokeStyle='#442e16'; ctx.lineWidth=2*units; ctx.fill(); ctx.stroke(); ctx.restore();
    }
    if(p.hp && p.stage!==ABOARD && p.stage!==WAITING) {
      const direction=p.yaw*Math.PI/128;
      ctx.save(); ctx.translate(p.x,p.z); ctx.rotate(direction);
      path(ctx,[[0,-12*units],[8*units,8*units],[0,5*units],[-8*units,8*units]],true);
      ctx.lineWidth=1.6*units; ctx.strokeStyle='#132b30'; ctx.fillStyle='#b9ffe8'; ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
  return paint;
}
