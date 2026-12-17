import {STAGES,OBJECTS,ENEMIES,clamp} from './config.js';
import {entityDistance} from './world.js';

export const STAGE_GOALS=[
  {title:'破坏灌木和木箱，长成野兽',shortTitle:'破坏 → 吸收 → 进化',action:'按住攻击，金色能量自动吸收',locked:'先吃灌木和木箱，长大后解锁更多目标'},
  {title:'冲穿树木与木屋，继续进化',shortTitle:'冲穿树木与木屋',action:'冲刺撞碎目标，连续破坏加快成长',locked:'再进化一次可破坏车辆与仓库'},
  {title:'拆仓库、迎战重装，长成城市巨兽',shortTitle:'拆仓库，迎战重装',action:'攻击仓库和装甲车加快成长',locked:'长成城市巨兽后可拆楼和 G6 高楼'},
  {title:'摧毁金色光柱下的 G6 高楼',shortTitle:'摧毁 G6 高楼',action:'拆楼、攻击坦克获取大量能量，继续强化后拆塔',locked:'桥梁、道路与地面无法破坏'}
];
const newKinds=[['bush','crate','tree'],['fence','hut','stall','hydrant','barrel'],['tractor','car','lamp','container','warehouse','fuelTank'],['shop','building','landmark']];
export function stageGuidance(state){
  const p=state.player,goal=STAGE_GOALS[p.stage],next=STAGES[p.stage+1],landmark=state.world.landmark;
  const result={...goal,tag:`阶段 ${p.stage+1} / 4 · ${STAGES[p.stage].name}`,available:(p.stage?'此前目标 + ':'')+newKinds[p.stage].map(kind=>OBJECTS[kind].name).join('、'),progress:next?`进化能量 ${Math.floor(p.energy)} / ${next.energy} · 还需 ${Math.max(0,Math.ceil(next.energy-p.energy))}`:`G6 高楼耐久 ${Math.ceil(landmark.hp)} / ${landmark.maxHp}`,ratio:next?clamp((p.energy-STAGES[p.stage].energy)/(next.energy-STAGES[p.stage].energy),0,1):clamp(1-landmark.hp/landmark.maxHp,0,1)};
  if(state.world.authored&&p.stage===2)result.action='前往北岸街区，攻击仓库、燃料与装甲车获取能量';
  if(state.finalAlert){
    const guardian=state.enemies?.find(e=>e.kind==='guardian'&&!e.dead&&e.hp>0),health=guardian?clamp(guardian.hp/guardian.maxHp,0,1):null;
    result.title='G6 高楼已摧毁 · 击败光之巨人';result.shortTitle='击败光之巨人';result.action='躲开光束与砸地圈，靠近后攻击、践踏反击';
    result.progress=state.status==='won'?'光之巨人已击败':guardian?`光之巨人生命 ${Math.ceil(health*100)}%`:'寻找光之巨人';result.ratio=state.status==='won'?1:guardian?1-health:0;
  }
  else if(state.finalRetry){result.title=p.stage===3?'返回 G6 高楼废墟，重试决战':'重新成长为城市巨兽，返回 G6 高楼重试';result.shortTitle=p.stage===3?'返回 G6 高楼废墟，重试决战':'重新成长，返回 G6 高楼重试';result.action=p.stage===3?'进入废墟周围 40 米后，重新挑战光之巨人':goal.action; if(p.stage===3)result.progress='G6 高楼已摧毁 · 返回金色标记即可重试';}
  return result;
}

export const TUTORIAL_STORAGE_KEY='lianqiu-monster-tutorial-v1';
const tutorialLessons=['move','attack','dash','stomp'];

/** First-use lessons remember real operations independently of a run or its save. */
export class GameplayGuide {
  constructor({storage=null,key=TUTORIAL_STORAGE_KEY,enabled=true}={}){
    this.enabled=enabled;this.key=key;this.storage=null;this.completed=new Set();this.dismiss=false;this.reset();
    if(!enabled)return;
    try{
      this.storage=typeof storage==='function'?storage():storage;
      const saved=JSON.parse(this.storage?.getItem(key)??'null');
      if(saved?.version===1&&Array.isArray(saved.completed))for(const lesson of saved.completed)if(tutorialLessons.includes(lesson))this.completed.add(lesson);
    }catch{}
  }
  reset(state=null){this.state=state;this.target=null;this.stage=-1;this.nextSearch=0;this.position=null;this.walked=0;}
  complete(lesson){
    if(!this.enabled||this.completed.has(lesson))return;
    this.completed.add(lesson);this.dismiss=true;
    try{this.storage?.setItem(this.key,JSON.stringify({version:1,completed:tutorialLessons.filter(id=>this.completed.has(id))}));}catch{}
  }
  bind(state){
    this.reset(state);
    const p=state.player;
    // Existing progress is evidence that the basic controls have already been used.
    if(p.stage>0||p.attackCount>0||state.stats.destroyed>0){this.complete('move');this.complete('attack');}
    if(p.dashCooldown>0||p.dashTime>0)this.complete('dash');
    if(p.skillCooldown>0||p.skillAnim>0)this.complete('stomp');
  }
  observe(events,state=null){
    if(!this.enabled)return;
    if(state&&this.state!==state)this.bind(state);
    // These events are emitted only by actual input. The frame may have entered
    // evolution or an ability menu since the input, so its final status is irrelevant.
    for(const event of events){
      if(event.type==='attackStart'||event.type==='attack')this.complete('attack');
      else if(event.type==='dash')this.complete('dash');
      else if(event.type==='stompStart')this.complete('stomp');
      else if(event.type==='respawn'||event.type==='death')this.position=null;
    }
  }
  selectTarget(game){
    const s=game.state,p=s.player,valid=e=>e&&!e.destroyed&&e.hp>0&&OBJECTS[e.kind]?.minStage<=p.stage&&OBJECTS[e.kind].energy>0&&(p.stage!==3||['shop','building'].includes(e.kind));
    if(this.stage!==p.stage){this.target=null;this.stage=p.stage;this.nextSearch=0;}
    // A small search cadence avoids scanning the whole island for every rendered frame.
    if(valid(this.target)&&s.time<this.nextSearch&&entityDistance(this.target,p.x,p.z)<90)return this.target;
    this.nextSearch=s.time+.4;
    let best=null,bestScore=Infinity,currentScore=Infinity;
    for(const e of s.world.objects){
      if(!valid(e)||e.kind==='landmark')continue;
      const distance=entityDistance(e,p.x,p.z),tier=OBJECTS[e.kind].minStage,dx=e.x-p.x,dz=e.z-p.z,length=Math.hypot(dx,dz)||1;
      // New tiers give enough energy to matter, without sending a small monster past nearby food.
      const score=distance+Math.max(0,p.stage-tier)*12+(1-(Math.sin(p.yaw)*dx+Math.cos(p.yaw)*dz)/length)*3;
      if(e===this.target)currentScore=score;
      if(score<bestScore){best=e;bestScore=score;}
    }
    // Keep the ring stable while the player approaches; only a clearly better target can replace it.
    if(!valid(this.target)||currentScore>bestScore+14)this.target=best;
    return this.target;
  }
  update(game,{touch=false}={}){
    if(!this.enabled)return null;
    const s=game.state,p=s.player;
    if(this.state!==s)this.bind(s);
    const previous=this.position;this.position={x:p.x,z:p.z,time:s.time,status:s.status};
    if(s.status!=='playing')return null;
    if(previous?.status==='playing'&&!this.completed.has('move')){
      const elapsed=s.time-previous.time,distance=Math.hypot(p.x-previous.x,p.z-previous.z);
      // Ignore teleports and respawns; accumulate actual movement in the live run.
      if(elapsed>0&&distance<=STAGES[p.stage].speed*elapsed*3+.25)this.walked+=distance;
      if(this.walked>=1.5)this.complete('move');
    }
    if(this.dismiss){this.dismiss=false;return null;}
    if(s.finalAlert||s.finalRetry||this.completed.size===tutorialLessons.length)return null;
    if(this.completed.has('move')&&this.completed.has('attack')&&(p.stage===0||p.stage<3&&this.completed.has('dash')))return null;
    const next=STAGES[p.stage+1],base=STAGES[p.stage].energy;
    const progress=next?`能量 ${Math.floor(p.energy)} / ${next.energy}`:'完全进化';
    const ratio=next?clamp((p.energy-base)/(next.energy-base),0,1):1;
    const controls={move:touch?'左手摇杆 · 朝绿圈移动':'WASD · 朝绿圈移动',turn:touch?'摇杆朝绿圈轻推':'WASD · 面向绿圈',attack:touch?'按住攻击':'按住左键 / J',dash:touch?'点击冲刺':'空格 · 冲刺',skill:touch?'点击践踏':'右键 / K · 践踏'};
    const facing=entity=>!!p.upgrades.tail||Math.hypot(entity.x-p.x,entity.z-p.z)<STAGES[p.stage].reach*.3||(Math.sin(p.yaw)*(entity.x-p.x)+Math.cos(p.yaw)*(entity.z-p.z))/Math.max(.01,Math.hypot(entity.x-p.x,entity.z-p.z))>.15;
    const result={entity:null,title:'',hint:'',progress,ratio,step:'',action:'none',distance:0};
    const entity=this.selectTarget(game);
    const distance=entity?entityDistance(entity,p.x,p.z):Infinity,inReach=distance<STAGES[p.stage].reach*.9;
    result.entity=entity;result.distance=entity?Math.ceil(distance):0;
    if(!this.completed.has('move'))return {...result,title:entity?'朝绿圈移动':'试试移动',hint:entity?controls.move:touch?'推动左手摇杆':'WASD / 方向键',step:'move',action:'move'};
    if(!this.completed.has('attack')){
      if(!entity||!inReach)return null;
      return {...result,title:'试试攻击，打碎目标',hint:facing(entity)?controls.attack:controls.turn,step:'attack',action:facing(entity)?'attack':'move'};
    }
    if(p.stage>=1&&!this.completed.has('dash')){
      if(!entity)return {...result,step:'dash',title:'试试冲刺',hint:controls.dash,action:'dash'};
      if(distance>7.5)return null;
      const dx=entity.x-p.x,dz=entity.z-p.z,along=Math.sin(p.yaw)*dx+Math.cos(p.yaw)*dz,across=Math.abs(Math.cos(p.yaw)*dx-Math.sin(p.yaw)*dz);
      const aligned=along>=0&&across<(entity.radius+STAGES[p.stage].radius)*.8;
      return {...result,title:'试试冲刺，撞碎目标',hint:aligned?controls.dash:controls.turn,step:'dash',action:aligned?'dash':'move'};
    }
    if(p.stage===3&&!this.completed.has('stomp')){
      if(entity&&!inReach)return null;
      return {...result,title:'试试践踏，震碎周围目标',hint:controls.skill,step:'stomp',action:'skill'};
    }
    return null;
  }
}

export function targetInfo(state,entity,displayInReach){
  const p=state.player,enemy=!!ENEMIES[entity.kind],def=enemy?ENEMIES[entity.kind]:OBJECTS[entity.kind];
  const air=enemy&&def.movement==='air',required=air?2:enemy?0:def.minStage,unlocked=p.stage>=required;
  const reach=air?(p.stage===3?60:48):STAGES[p.stage].reach*(p.upgrades.tail?1.4+.15*(p.upgrades.tail-1):1);
  const distance=Math.hypot(entity.x-p.x,entity.z-p.z),inReach=air?distance<=reach:entityDistance(entity,p.x,p.z)<reach;
  const hintInReach=displayInReach??inReach;
  return {name:def.name,unlocked,required,inReach,distance,health:`${Math.ceil(entity.hp)} / ${entity.maxHp}`,compactHint:!unlocked?`体型太小 · 需进化到阶段 ${required+1}`:!hintInReach?'靠近后攻击':air?'按住攻击 · 自动投石':enemy?'可攻击':'可破坏',hint:!unlocked?`体型太小 · 需进化\n阶段 ${required+1}（${STAGES[required].name}）后${air?'可攻击':'可破坏'}`:!hintInReach?'可攻击 · 再靠近一点':air?'可攻击 · 按住攻击自动投石':`${enemy?'可攻击':'可破坏'} · 面向目标，按住攻击`};
}

const targetScore=(p,e)=>{const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);return d-e.radius+(1-(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/(d||1))*4;};

// A small retention margin keeps a selected target from flickering at view/range boundaries.
export class TargetTracker {
  constructor(){this.reset();}
  reset(){this.target=null;this.challenger=null;this.since=0;this.hintTarget=null;this.hintCandidate=null;}
  update(candidates,player,time){
    const best=candidates[0]??null;
    if(!this.target||this.target.destroyed||this.target.dead||!candidates.includes(this.target)){
      this.target=best;this.challenger=null;return this.target;
    }
    if(best===this.target||targetScore(player,this.target)-targetScore(player,best)<1.25){this.challenger=null;return this.target;}
    if(this.challenger!==best){this.challenger=best;this.since=time;}
    else if(time-this.since>=.2){this.target=best;this.challenger=null;}
    return this.target;
  }
  info(state,entity){
    const info=targetInfo(state,entity);
    if(this.hintTarget!==entity||this.hintStage!==state.player.stage){this.hintTarget=entity;this.hintStage=state.player.stage;this.hintInReach=info.inReach;this.hintCandidate=null;}
    if(info.inReach===this.hintInReach)this.hintCandidate=null;
    else if(this.hintCandidate!==info.inReach){this.hintCandidate=info.inReach;this.hintSince=state.time;}
    else if(state.time-this.hintSince>=.15){this.hintInReach=info.inReach;this.hintCandidate=null;}
    // Confirm only the displayed range hint; combat keeps its exact reach and instant damage feedback.
    return info.inReach===this.hintInReach?info:targetInfo(state,entity,this.hintInReach);
  }
}

// Prefer what the monster is facing, including locked objects before a wasted hit.
export function nearbyTargets(game,current=null){
  const s=game.state,p=s.player,range=Math.max(9,STAGES[p.stage].reach+8),forward={x:Math.sin(p.yaw),z:Math.cos(p.yaw)};
  return [...game.grid.query(p.x,p.z,range+8),...s.enemies].filter(e=>{
    if(e.destroyed||e.dead)return false;
    const dx=e.x-p.x,dz=e.z-p.z,distance=Math.hypot(dx,dz),air=ENEMIES[e.kind]?.movement==='air';
    return entityDistance(e,p.x,p.z)<range+(e===current?1:0)&&(distance<e.radius+1||(dx*forward.x+dz*forward.z)/distance>(e===current?.1:.25))&&(!air||p.stage>=2);
  }).sort((a,b)=>targetScore(p,a)-targetScore(p,b));
}

export function landmarkGuidance(state,cameraYaw){
  if(state.finalAlert||['menu','dying','won','lost'].includes(state.status))return null;
  const p=state.player,e=state.world.landmark,distance=Math.hypot(e.x-p.x,e.z-p.z);
  if(p.stage<2&&distance>100)return null;
  const unlocked=p.stage>=OBJECTS.landmark.minStage;
  return {entity:e,name:e.destroyed?'G6 高楼 · 废墟':'G6 高楼',distance:Math.ceil(distance),angle:cameraYaw-Math.atan2(e.x-p.x,e.z-p.z),unlocked,hint:e.destroyed?(unlocked?'返回 40 米内重试围剿':'阶段 4 后返回废墟'):unlocked?'摧毁高塔，迎战光之巨人':'阶段 4 可摧毁'};
}

export function placeTargetLabel(anchor,body,viewport,obstacles,width=180,height=64,previous=null){
  const xs=[body.x-body.width/2-width/2-8,body.x+body.width/2+width/2+8,anchor.x-width/2-24,anchor.x+width/2+24,...obstacles.flatMap(r=>[r.right+width/2+8,r.left-width/2-8])];
  const ys=[anchor.y,anchor.y-height-20,Math.max(8,...obstacles.filter(r=>r.top<viewport.height*.3).map(r=>r.bottom+8)),anchor.y+height+20];
  const blocked=[...obstacles,{left:body.x-body.width/2,right:body.x+body.width/2,top:body.y-body.height/2,bottom:body.y+body.height/2}];
  const fits=(left,top)=>left>=8&&left+width<=viewport.width-8&&top>=8&&top+height<=viewport.height-8&&blocked.every(r=>left+width<=r.left||left>=r.right||top+height<=r.top||top>=r.bottom);
  const retained=previous&&previous.width===width&&previous.height===height;
  const candidate=(row,column)=>{
    // Align the text's actual left edge, including odd-width labels, to CSS pixels.
    const left=Math.round(clamp(xs[column]-width/2,8,viewport.width-width-8)),top=Math.round(clamp(ys[row],8,viewport.height-height-8));
    if(!fits(left,top))return null;
    if(retained&&row===previous.row&&column===previous.column&&Math.abs(left-(previous.x-width/2))<=2&&Math.abs(top-previous.y)<=2&&fits(previous.x-width/2,previous.y))return previous;
    return {x:left+width/2,y:top,row,column,width,height};
  };
  if(retained&&previous.row<ys.length&&previous.column<xs.length){const placement=candidate(previous.row,previous.column);if(placement)return placement;}
  for(let row=0;row<ys.length;row++)for(let column=0;column<xs.length;column++){
    if(retained&&row===previous.row&&column===previous.column)continue;
    const placement=candidate(row,column);if(placement)return placement;
  }
  if(retained&&Math.hypot(anchor.x-previous.x,anchor.y-previous.y)<Math.max(width,height)*1.5&&fits(previous.x-width/2,previous.y))return previous;
  return null;
}
