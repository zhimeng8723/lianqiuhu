import {distribution,flightTestDurationSeconds} from "./render-benchmark.js?v=3";
export {createFlightBenchmark} from "./render-benchmark.js?v=3";

// Timers are only created for ?debug=1. Keep one asynchronous GPU readback in flight.
export function webgpuTimer(device){
  if(!device.features.has("timestamp-query"))return null;
  const capacity=32,bytes=capacity*16;
  const queries=device.createQuerySet({type:"timestamp",count:capacity*2});
  const resolve=device.createBuffer({size:bytes,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC});
  const read=device.createBuffer({size:bytes,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
  let busy=false,disposed=false;
  return {
    start(){
      if(busy || disposed)return null;
      busy=true;
      let count=0;
      return {
        cancel(){busy=false;},
        beginPass(){
          if(count===capacity)return;
          const index=count++*2;
          return {querySet:queries,beginningOfPassWriteIndex:index,endOfPassWriteIndex:index+1};
        },
        resolve(encoder){
          encoder.resolveQuerySet(queries,0,count*2,resolve,0);
          encoder.copyBufferToBuffer(resolve,0,read,0,count*16);
        },
        collect(rows,ready){
          read.mapAsync(GPUMapMode.READ,0,count*16).then(()=>{
            if(disposed)return;
            const times=new BigUint64Array(read.getMappedRange(0,count*16));
            for(let i=0;i<count;i++){
              const ns=times[i*2+1]-times[i*2];
              if(ns>=0n)rows[i].gpu=Number(ns)/1e6;
            }
            read.unmap();
          }).catch(()=>{}).finally(()=>{busy=false;if(!disposed)ready();});
        }
      };
    },
    dispose(){disposed=true;queries.destroy();resolve.destroy();read.destroy();}
  };
}

export function webglTimer(gl){
  const ext=gl.getExtension("EXT_disjoint_timer_query_webgl2");
  if(!ext || !gl.getQuery(ext.TIME_ELAPSED_EXT,ext.QUERY_COUNTER_BITS_EXT))return null;
  let pending=null;
  function clear(){
    if(pending)for(const query of pending.queries)gl.deleteQuery(query);
    pending=null;
  }
  return {
    start(){
      if(pending)return null;
      gl.getParameter(ext.GPU_DISJOINT_EXT); // Start a fresh disjoint interval.
      const queries=[];
      let active=false;
      pending={queries};
      return {
        beginPass(){const q=gl.createQuery();queries.push(q);gl.beginQuery(ext.TIME_ELAPSED_EXT,q);active=true;},
        endPass(){gl.endQuery(ext.TIME_ELAPSED_EXT);active=false;},
        cancel(){if(active)this.endPass();clear();},
        collect(rows,ready){Object.assign(pending,{rows,ready});}
      };
    },
    poll(){
      if(!pending?.ready)return;
      const {queries,rows,ready}=pending;
      const available=gl.getQueryParameter(queries[queries.length-1],gl.QUERY_RESULT_AVAILABLE);
      const disjoint=gl.getParameter(ext.GPU_DISJOINT_EXT);
      if(!disjoint && !available)return;
      if(!disjoint)queries.forEach((q,i)=>{rows[i].gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;});
      clear();ready();
    },
    dispose:clear
  };
}

export function webglCompletion(gl){
  let cancel;
  return {
    start(ready){
      if(cancel)return false;
      const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      if(!sync)return false;
      const start=performance.now();
      gl.flush();
      let timeout,lowerMs=0;
      cancel=()=>{clearTimeout(timeout);gl.deleteSync(sync);cancel=null;};
      function poll(){
        const checkedMs=performance.now()-start;
        const state=gl.clientWaitSync(sync,0,0);
        if(state===gl.TIMEOUT_EXPIRED){
          lowerMs=checkedMs;
          if(lowerMs<250){timeout=setTimeout(poll,8);return;}
          cancel();ready({lowerMs});
        }else{
          const observedMs=performance.now()-start;
          cancel();
          ready(state===gl.ALREADY_SIGNALED || state===gl.CONDITION_SATISFIED?{lowerMs,observedMs}:null);
        }
      }
      timeout=setTimeout(poll,8);
      return true;
    },
    reset(){cancel?.();}
  };
}

export function webgpuCompletion(queue){
  let pending;
  return {
    start(ready){
      if(pending)return false;
      const start=performance.now();
      pending={ready};
      function complete(result){
        const {ready}=pending;
        pending=null;ready?.(result);
      }
      queue.onSubmittedWorkDone().then(()=>complete({callbackMs:performance.now()-start}),()=>complete(null));
      return true;
    },
    reset(){if(pending)pending.ready=null;}
  };
}

const labels={
  "far shadows":"远景阴影","near shadows":"近景阴影","Street reflection":"街景反射探针",
  Mirror:"湖面倒影",High:"园区主场景",Forward:"园区主场景",ao:"环境遮蔽",temporal:"时域合成",
  bright:"提取高光",blurBloom:"辉光模糊",film:"色调映射",filmPreblurred:"色调映射",fastAA:"抗锯齿与输出"
};
const levels={low:"流畅",balanced:"均衡",high:"高画质",ray:"极高画质"};
const ms=value=>value==null?"—":value.toFixed(2);
const average=(sum,length)=>length?sum/length:null;
const number=value=>value==null?"—":value.toLocaleString("zh-CN");
const gpuTime=rows=>rows.length && rows.every(r=>r.gpu!=null)?rows.reduce((sum,r)=>sum+r.gpu,0):null;

function windowStats(){
  return {intervals:[],callback:[],roam:0,submit:0,ui:0,outside:0,minPasses:Infinity,maxPasses:0};
}
function timingLine(label,{mean,p95,peak}){
  return `${label} 均值 ${ms(mean)} · P95 ${ms(p95)} · 峰值 ${ms(peak)} ms`;
}
function completionTime(result){
  if(!result)return "—";
  if(result.callbackMs!=null)return `${ms(result.callbackMs)} ms`;
  if(result.observedMs==null)return `>${ms(result.lowerMs)} ms`;
  const bound=result.lowerMs?`${ms(result.lowerMs)}–`:"≤";
  return `${bound}${ms(result.observedMs)} ms`;
}
function completionLine(frame){
  if(frame.completionPending)return "GPU 完成观测 · 等待回报";
  const result=frame.completion;
  if(!result)return "GPU 完成观测 —";
  if(result.callbackMs!=null)return `GPU 队列完成回报 ${completionTime(result)}`;
  if(result.observedMs==null)return `GPU 命令超过 ${ms(result.lowerMs)} ms 仍待完成`;
  return `GPU 完成观测 ${completionTime(result)}`;
}
function flightReport(backend,results){
  const lines=[`${backend} · 高画质固定航线`,...results.flatMap(row=>[
    `${row.name} · ${row.size.join("×")} · ${row.mean>0?(1000/row.mean).toFixed(1):"—"} FPS`,
    ` 帧均/P95 ${ms(row.mean)}/${ms(row.p95)} · 回调/提交 ${ms(row.callbackMs)}/${ms(row.submitMs)} ms`,
    ` GPU 查询 ${ms(row.gpuMs)} ms · 完成观测 ${completionTime(row.gpuCompletion)} · ${row.completionCount} 样本`,
    ` ${number(row.draws)} 绘制 · ${number(row.triangles)} 三角面 · 倒影 ${row.mirrorFrames}/${row.count} 帧`
  ])];
  const first=results[0].mean,last=results[results.length-1].mean;
  if(first>0 && last>0)lines.push(`前后基准帧间隔相差 ${Math.round(Math.abs(last/first-1)*100)}%`);
  if(!results[0].mirrorFrames)lines.push("首轮原画质未采到湖面倒影");
  return lines.join("\n");
}

export function createProfiler(backend,canvas,settings,timer,completion){
  if(!document.getElementById("render-debug-style")){
    const style=document.createElement("link");
    style.id="render-debug-style";style.rel="stylesheet";style.href=new URL("./render-debug.css?v=3",import.meta.url);
    document.head.append(style);
  }
  const panel=document.createElement("details"),summary=document.createElement("summary"),body=document.createElement("pre");
  panel.id="render-debug";panel.open=true;summary.textContent="性能分析 · 等待首帧";
  panel.append(summary,body);document.body.append(panel);
  let sample=null,shown=null,lastSample=-Infinity,previous=null,paused=false;
  let frameTime,start,renderStart,renderEnd,passCount,mirrorPass,stats=windowStats(),flightTesting=false;
  function paint(frame){
    if(shown!==frame || flightTesting)return;
    const {rows,interval,callback}=frame;
    const gpu=gpuTime(rows);
    const fps=interval.mean>0?(1000/interval.mean).toFixed(0):"—";
    const preparation=Math.max(0,frame.submitSample-rows.reduce((sum,row)=>sum+row.cpu,0));
    summary.textContent=`性能 · ${fps} FPS · ${rows.length} pass`;
    const lines=[
      `${backend} · ${levels[frame.level]} · ${frame.width}×${frame.height}`,
      timingLine("帧间隔",interval),
      timingLine("回调内",callback),
      `均值 漫游 ${ms(frame.roam)} · 渲染提交 ${ms(frame.submit)} · 界面 ${ms(frame.ui)} ms`,
      `回调外空档均值 ${ms(frame.outside)} ms`,
      `窗口 pass 范围 ${frame.minPasses}–${frame.maxPasses} · ${frame.count} 帧`,
      `采样 CPU ${ms(frame.cpu)} · GPU 查询 ${ms(gpu)} · pass 外 ${ms(preparation)} ms`,
      completionLine(frame),
      " CPUms  GPUms  绘制   三角面  pass",
      ...rows.map(r=>{
        const size=r.width && (r.width!==frame.width || r.height!==frame.height)?` ${r.width}×${r.height}`:"";
        return `${ms(r.cpu).padStart(6)} ${ms(r.gpu).padStart(6)} ${number(r.draws).padStart(5)} ${number(r.triangles).padStart(8)}  ${labels[r.name]||r.name}${size}`;
      })
    ];
    if(!timer)lines.push("当前设备未提供 GPU pass 计时");
    else if(gpu==null)lines.push(frame.timer && !frame.gpuDone?"GPU 结果待回读":"本帧无有效 GPU 样本");
    body.textContent=lines.join("\n");
  }
  function reset(){
    previous=null;stats=windowStats();completion?.reset();
    sample?.timer?.cancel();
    lastSample=-Infinity;shown=null;sample=null;
  }
  return {
    get sample(){return sample;},
    addFlightTest(toggle){
      const controls=document.createElement("div"),button=document.createElement("button"),status=document.createElement("span");
      const result=document.createElement("div");
      controls.className="render-flight-controls";button.id="render-flight-test";button.type="button";
      result.id="render-flight-result";result.hidden=true;
      button.textContent="跑固定航线";status.textContent=`高画质 · 约 ${flightTestDurationSeconds} 秒`;
      status.setAttribute("role","status");button.addEventListener("click",toggle);
      controls.append(button,status);panel.insertBefore(controls,body);panel.insertBefore(result,body);
      return {
        show(message,running=false,results){
          flightTesting=running;
          button.textContent=running?"取消测试":"跑固定航线";
          status.textContent=message;
          body.hidden=running;
          if(running)summary.textContent="性能 · 固定航线测试";
          result.hidden=!results;
          result.textContent=results?flightReport(backend,results):"";
          if(results)panel.scrollTop=0;
        }
      };
    },
    beginFrame(now){
      timer?.poll?.();
      frameTime=now;start=performance.now();renderStart=renderEnd=null;passCount=0;mirrorPass=false;
    },
    beginRender(level=settings.level){
      renderStart=performance.now();
      if(!paused && frameTime-lastSample<500)return;
      sample={rows:[],level,
        beginPass(name,width,height){
          if(!this.rows.length)this.timer=timer?.start();
          this.rows.push({name,width,height,start:performance.now(),draws:0,triangles:0});
          return this.timer?.beginPass();
        },
        draw(vertices,instances=1){
          const row=this.rows[this.rows.length-1];
          row.draws++;row.triangles+=vertices*instances/3;
        },
        endPass(){
          this.timer?.endPass?.();
          const row=this.rows[this.rows.length-1];row.cpu=performance.now()-row.start;
        }
      };
    },
    beginPass(name,width,height){passCount++;if(name==="Mirror")mirrorPass=true;return sample?.beginPass(name,width,height);},
    endRender(){renderEnd=performance.now();},
    endFrame(observer){
      if(renderEnd==null){
        if(!paused){reset();summary.textContent="性能 · 园区渲染已暂停";body.textContent="";paused=true;}
        sample=null;lastSample=frameTime;return;
      }
      paused=false;
      const end=performance.now(),cpu=end-start;
      const current={start,end,cpu,roam:renderStart-start,submit:renderEnd-renderStart,ui:end-renderEnd,passes:passCount,mirror:mirrorPass};
      observer?.frame(current);
      if(previous){
        stats.intervals.push(start-previous.start);
        stats.outside+=start-previous.end;
      }
      // Attribute the work and the gap to the same start-to-start interval.
      const finished=previous??current;
      previous=current;
      stats.callback.push(finished.cpu);
      stats.roam+=finished.roam;stats.submit+=finished.submit;stats.ui+=finished.ui;
      stats.minPasses=Math.min(stats.minPasses,finished.passes);stats.maxPasses=Math.max(stats.maxPasses,finished.passes);
      if(!sample)return;
      const frame=sample;sample=null;shown=frame;
      const count=stats.callback.length;
      Object.assign(frame,{count,cpu,submitSample:current.submit,interval:distribution(stats.intervals),callback:distribution(stats.callback),
        roam:average(stats.roam,count),submit:average(stats.submit,count),ui:average(stats.ui,count),
        outside:average(stats.outside,stats.intervals.length),minPasses:stats.minPasses,maxPasses:stats.maxPasses});
      stats=windowStats();lastSample=frameTime;
      frame.width=canvas.width;frame.height=canvas.height;
      observer?.passes(frame.rows);
      frame.completionPending=completion?.start(result=>{
        frame.completionPending=false;frame.completion=result;observer?.completion(result);paint(frame);
      });
      paint(frame);
      frame.timer?.collect(frame.rows,()=>{frame.gpuDone=true;observer?.gpu(gpuTime(frame.rows));paint(frame);});
    },
    reset,
    dispose(){reset();timer?.dispose();panel.remove();}
  };
}
