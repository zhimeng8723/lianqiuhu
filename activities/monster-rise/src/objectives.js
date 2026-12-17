import {STAGES,clamp} from './config.js';
import {stageGuidance} from './guidance.js';

export const OBJECTIVE_BRIEF_DURATION=6;
const stageNames=['小兽','野兽','怪兽','巨兽'];
const stageTitles=['拆草木 / 木箱','冲撞树木 / 木屋','拆仓库 / 战重装','摧毁 G6 高楼'];

/** The route describes the existing progression; energy thresholds stay in config. */
export function objectiveRoute(){
  return STAGES.map((stage,index)=>({
    stage:index,
    name:stageNames[index],
    goal:stageTitles[index],
    condition:index<STAGES.length-1?`累计 ${STAGES[index+1].energy} 能量 → ${STAGES[index+1].name}`:'拆塔后击败光之巨人 → 征服城市'
  }));
}

/** Presentation state belongs to the UI, so existing run saves need no migration. */
export class StageObjectives {
  constructor(){this.state=null;this.key=null;this.previousStatus=null;this.deaths=0;this.remaining=0;this.pending=false;}
  update(state,dt=0){
    const p=state.player,base=stageGuidance(state),next=STAGES[p.stage+1];
    const step=state.finalAlert?'boss':state.finalRetry?'retry':p.stage===3?'tower':'grow';
    const key=`${p.stage}:${step}`,deaths=state.stats?.deaths??0;
    if(this.state!==state||this.key!==key||this.deaths!==deaths||state.status==='dying'&&this.previousStatus!=='dying')this.pending=true;
    this.state=state;this.key=key;this.deaths=deaths;
    const playing=state.status==='playing';
    if(playing){
      if(this.pending){this.remaining=OBJECTIVE_BRIEF_DURATION;this.pending=false;}
      const elapsed=Number.isFinite(dt)?Math.max(0,dt):0;
      this.remaining=Math.max(0,this.remaining-elapsed);
    }
    this.previousStatus=state.status;

    let title=stageTitles[p.stage],detail=next?`累计 ${next.energy} 能量，进化为${next.name}。${base.action}`:`摧毁 G6 高楼，再击败光之巨人征服城市。${base.action}`;
    let progress=next?`${Math.floor(p.energy)} / ${next.energy} 能量`:`G6 高楼剩余 ${Math.ceil(clamp(state.world.landmark.hp/state.world.landmark.maxHp,0,1)*100)}%`;
    let ratio=base.ratio,icon=step==='tower'?'◆':'↑';
    if(step==='boss'){
      title='击败光之巨人';
      detail=`击败光之巨人即可获胜。${base.action}`;
      progress=base.progress;
      icon='✦';
    }else if(step==='retry'){
      title=p.stage===3?'返回 G6 高楼废墟':'重新进化，返回 G6 高楼';
      detail=p.stage===3?'回到金色标记的废墟 40 米内，重新挑战光之巨人。':`累计 ${next.energy} 能量，进化为${next.name}，成长为城市巨兽后返回废墟重试。`;
      if(p.stage===3){progress='回到废墟 40 米内';ratio=0;}
      icon='↩';
    }
    return {title,detail,progress,ratio,stageTag:`第 ${p.stage+1} 阶段 · ${STAGES[p.stage].name}`,step,icon,brief:playing&&this.remaining>0};
  }
}
