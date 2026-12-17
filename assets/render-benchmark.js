const warmupMs=2000,measureMs=8000,roundMs=warmupMs+measureMs;
const rounds=[
  {name:"原始高画质",scale:1,lakeReflection:true},
  {name:"仅降分辨率",scale:.7,lakeReflection:true},
  {name:"仅关湖面倒影",scale:1,lakeReflection:false},
  {name:"原画质复测",scale:1,lakeReflection:true}
];
export const flightTestDurationSeconds=rounds.length*roundMs/1000;

export function distribution(values){
  if(!values.length)return {};
  const mean=values.reduce((sum,value)=>sum+value,0)/values.length;
  values.sort((a,b)=>a-b);
  return {mean,p95:values[Math.ceil(values.length*.95)-1],peak:values[values.length-1]};
}
function median(values){
  if(!values.length)return null;
  values.sort((a,b)=>a-b);
  return values[Math.floor(values.length/2)];
}

function recordRound(round,options){
  const intervals=[],draws=[],triangles=[],gpu=[],completion=[];
  let previous,callbackMs=0,submitMs=0,mirrorFrames=0;
  const observer={
    frame(frame){
      if(previous){
        intervals.push(frame.start-previous.start);
        callbackMs+=previous.cpu;submitMs+=previous.submit;mirrorFrames+=Number(previous.mirror);
      }
      previous=frame;
    },
    passes(rows){
      draws.push(rows.reduce((sum,row)=>sum+row.draws,0));
      triangles.push(rows.reduce((sum,row)=>sum+row.triangles,0));
    },
    gpu(value){if(value!=null)gpu.push(value);},
    completion(value){if(value)completion.push(value);}
  };
  return {name:round.name,options,observer,
    result(){
      const count=intervals.length,{mean,p95}=distribution(intervals);
      let gpuCompletion=null;
      if(completion[0]?.callbackMs!=null)gpuCompletion={callbackMs:median(completion.map(v=>v.callbackMs))};
      else if(completion.length){
        const upper=median(completion.map(v=>v.observedMs??Infinity));
        gpuCompletion={lowerMs:median(completion.map(v=>v.lowerMs)),observedMs:Number.isFinite(upper)?upper:null};
      }
      return {name:round.name,size:options.size,count,mean,p95,callbackMs:count?callbackMs/count:null,
        submitMs:count?submitMs/count:null,draws:median(draws),triangles:median(triangles),mirrorFrames,
        gpuMs:median(gpu),gpuCompletion,completionCount:completion.length};
    }
  };
}

export function createFlightBenchmark({mapPoint,trainPoint,size,tier,timeSeconds,far}){
  const from=mapPoint([1140,637]),to=mapPoint([978,621]),results=[];
  let index=-1,stage,startMs;
  return {results,
    step(nowMs){
      if(index>=rounds.length)return null;
      const changed=!stage || nowMs-startMs>=roundMs;
      if(changed){
        if(stage)results.push(stage.result());
        const round=rounds[++index];
        if(!round)return null;
        const renderSize=size.map(side=>Math.max(1,Math.round(side*round.scale)));
        stage=recordRound(round,{tier,size:renderSize,originalSize:size,lakeReflection:round.lakeReflection});
        startMs=nowMs;
      }
      const routeMs=nowMs-startMs-warmupMs,progress=routeMs/measureMs;
      const x=from[0]+(to[0]-from[0])*progress,z=from[1]+(to[1]-from[1])*progress;
      const camera={eye:[x,64,z],yaw:-1.56+.10*progress,pitch:-.12-.06*progress,far};
      const routeSeconds=routeMs/1000;
      const trains=[0,1,2,3].map(i=>trainPoint(300+14*routeSeconds-i*11.65));
      return {changed,name:stage.name,index,total:rounds.length,measuring:routeMs>=0,
        observer:routeMs>=0?stage.observer:undefined,
        args:[camera,trains,timeSeconds+3+routeSeconds,[],null,0,stage.options]};
    }
  };
}
