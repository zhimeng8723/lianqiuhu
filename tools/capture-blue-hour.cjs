// node tools/capture-blue-hour.cjs <working directory> <ffmpeg> [--daylight] [--ultra] [--stills]
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {spawn} = require("node:child_process");
const {once} = require("node:events");

const [output, ffmpeg, ...options] = process.argv.slice(2);
const daylight = options.includes("--daylight"), stills = options.includes("--stills");
const width = daylight ? 3840 : 1280, height = daylight ? 2160 : 720;
if (!output || !ffmpeg) throw Error("Supply an output directory and an FFmpeg executable.");
const chrome = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const profile = fs.mkdtempSync(path.join(os.tmpdir(),"blue-hour-"));
const browser = spawn(chrome,["--headless=new","--remote-debugging-pipe","--no-first-run",
  "--disable-extensions","--disable-background-networking","--disable-background-timer-throttling",
  "--user-data-dir="+profile,"about:blank"], {windowsHide:true,stdio:["ignore","ignore","ignore","pipe","pipe"]});
const pending = new Map();
let parts=[], sequence=0, session;
browser.stdio[4].setEncoding("utf8").on("data", chunk=>{
  let end;
  while((end=chunk.indexOf("\0"))>=0){
    parts.push(chunk.slice(0,end));
    const reply=JSON.parse(parts.join(""));
    parts=[];
    chunk=chunk.slice(end+1);
    const job=pending.get(reply.id);
    if(job){
      pending.delete(reply.id);
      if(reply.error) job.reject(Error(reply.error.message)); else job.resolve(reply.result);
    }
  }
  if(chunk) parts.push(chunk);
});
browser.on("exit",code=>{
  for(const job of pending.values()) job.reject(Error("Chrome exited with "+code));
  pending.clear();
});
function send(method,params={},sessionId=session){
  const id=++sequence;
  return new Promise((resolve,reject)=>{
    pending.set(id,{resolve,reject});
    browser.stdio[3].write(JSON.stringify({id,method,params,sessionId})+"\0");
  });
}
async function evaluate(expression){
  const r=await send("Runtime.evaluate",{expression,awaitPromise:true,returnByValue:true});
  if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}
async function capture(){
  const format=daylight ? {format:"png",optimizeForSpeed:true} : {format:"jpeg",quality:95};
  const result=await send("Page.captureScreenshot",{...format,fromSurface:true});
  return Buffer.from(result.data,"base64");
}
async function main(){
  const {targetId}=await send("Target.createTarget",{url:"about:blank"});
  session=(await send("Target.attachToTarget",{targetId,flatten:true})).sessionId;
  await send("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
  const url=pathToFileURL(path.join(__dirname,"blue-hour.html"));
  if(daylight) url.searchParams.set("daylight","1");
  if(options.includes("--ultra")) url.searchParams.set("quality","ray");
  await send("Page.navigate",{url:url.href});
  for(let i=0;i<120 && !await evaluate("typeof renderFrame==='function'");i++) await new Promise(r=>setTimeout(r,250));
  await evaluate("ready");
  const cuts=await evaluate("shots.map(s=>s.start).concat(608)");
  for(let shot=0;shot<cuts.length-1;shot++){
    const start=cuts[shot], end=cuts[shot+1], name="shot-"+(shot+1);
    let encoder,closed;
    if(!stills){
      const conversion=daylight ? ["-vf","scale=out_color_matrix=bt709:out_range=tv","-color_range","tv"] : [];
      encoder=spawn(ffmpeg,["-loglevel","error","-y","-f","image2pipe","-framerate","30","-c:v",daylight?"png":"mjpeg","-i","pipe:0",...conversion,
        "-c:v","libx264","-crf",daylight?"14":"15","-preset","fast","-pix_fmt","yuv420p","-colorspace","bt709",
        "-color_primaries","bt709","-color_trc","bt709",path.join(output,name+".mp4")],{windowsHide:true,stdio:["pipe","ignore","inherit"]});
      closed=once(encoder,"close");
    }
    try{
      for(let frame=start;frame<end;frame++){
        if(stills && frame!==start && frame!==end-1) continue;
        await evaluate(!daylight && frame===start ? "(async()=>{for(let i=0;i<6;i++)await renderFrame("+frame+")})()" : "renderFrame("+frame+")");
        if(frame===start && !await evaluate("lake.width==="+width+" && lake.height==="+height)) throw Error("Canvas size differs from capture size");
        const pixels=await capture();
        if(encoder){
          if(!encoder.stdin.write(pixels)) await once(encoder.stdin,"drain");
        }else fs.writeFileSync(path.join(output,name+"-"+frame+(daylight?".png":".jpg")),pixels);
      }
    }finally{encoder?.stdin.end();}
    if(closed && (await closed)[0]!==0) throw Error(name+" encode failed");
    console.log(name, start, end);
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{
  try {await send("Browser.close",{},undefined);} catch {browser.kill();}
  try {fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:150});} catch {}
});
