/** Objective-driven progression. Only explicit combat events count; removal never does. */
export function createMissionDirector(stages) {
  if(!Array.isArray(stages)||!stages.length)throw new TypeError('Mission stages are required');
  let index=0,elapsed=0,counts=new Map(),seen=new Set();
  const definition=()=>stages[index];
  const objectives=()=>definition().objectives||[];
  function resetStage(){elapsed=0;counts=new Map();seen=new Set();}
  function snapshot(){
    const stage=definition();
    const items=objectives().map(objective=>{
      const current=Math.min(objective.target,counts.get(objective.id)||0);
      return {id:objective.id,label:objective.label,current,target:objective.target,complete:current>=objective.target};
    });
    return {stage:index+1,id:stage.id||`stage-${index+1}`,title:stage.title||stage.sector||stage.name,objectives:items,complete:items.length>0&&items.every(objective=>objective.complete),elapsed};
  }
  return {
    reset(){index=0;resetStage();return snapshot();},
    update(dt){if(Number.isFinite(dt)&&dt>0)elapsed+=dt;return snapshot();},
    record(event){
      if(!event||!['kill','part','hazard','boss'].includes(event.type)||event.id===undefined||event.id===null||event.id==='')return false;
      if(event.type==='part'&&(typeof event.partId!=='string'||!event.partId))return false;
      const key=JSON.stringify([event.type,event.id,event.type==='part'?event.partId:null]);
      if(seen.has(key))return false;
      const matches=objectives().filter(objective=>objective.type===event.type&&(!objective.partIds||objective.partIds.includes(event.partId)));
      if(!matches.length)return false;
      seen.add(key);
      for(const objective of matches)counts.set(objective.id,Math.min(objective.target,(counts.get(objective.id)||0)+1));
      return true;
    },
    snapshot,
    advance(){if(!snapshot().complete||index>=stages.length-1)return false;index++;resetStage();return true;},
    setStage(stage){if(!Number.isInteger(stage)||stage<1||stage>stages.length)throw new RangeError('Unknown mission stage');index=stage-1;resetStage();return snapshot();},
  };
}
