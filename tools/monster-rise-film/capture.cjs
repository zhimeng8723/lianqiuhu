// Film all shots, or pass individual shot names to reshoot them.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {spawn} = require("node:child_process");

const chrome = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const profile = fs.mkdtempSync(path.join(os.tmpdir(),"lake-film-"));
const browser = spawn(chrome,["--headless=new","--remote-debugging-pipe","--no-first-run",
  "--enable-unsafe-swiftshader","--disable-webgpu","--disable-extensions","--disable-background-networking","--disable-background-timer-throttling",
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
    if(reply.method==='Runtime.exceptionThrown')console.log('PAGE ERROR',reply.params.exceptionDetails.exception?.description);
    if(reply.method==='Runtime.consoleAPICalled' && reply.params.type==='error')console.log('CONSOLE',reply.params.args.map(a=>a.description||a.value));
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
const http=require('node:http');
const root=path.resolve(__dirname,'../..');
const work=path.join(root,'.render-check/lake-film');
const types={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const server=http.createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(!pathname.startsWith('/tools/monster-rise-film/') && !pathname.startsWith('/activities/monster-rise/')){
    res.writeHead(404).end();return;
  }
  try {
    const file=path.join(root,pathname);
    const data=await fs.promises.readFile(file);
    res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
    res.end(data);
  } catch {res.writeHead(404).end();}
});
const shots=[['defeat',0,120],['reborn',0,90],['small',9,30],['beast',4,60],
  ['cars',3,60],['chain',3,60],['evolve',0,90],['city',0,120],['revenge',0,150],['end',18,90]];
async function capture(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});
  session=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId;
  await send('Runtime.enable');
  await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/tools/monster-rise-film/scene.html'});
  const until=Date.now()+45000;
  while(!await evaluate('!!window.__promo')){
    if(Date.now()>until)throw Error('Campus filming stage did not load');
    await new Promise(resolve=>setTimeout(resolve,200));
  }
  for(const [name,start,count] of shots){
    if(process.argv.length>2 && !process.argv.slice(2).includes(name))continue;
    const folder=path.join(work,name);
    fs.mkdirSync(folder,{recursive:true});
    await evaluate('__promo.setup('+JSON.stringify(name)+')');
    for(let frame=0;frame<start+count;frame++){
      if(frame<start){await evaluate('__promo.tick(false)');continue;}
      const jpg=await evaluate("(__promo.tick(),document.querySelector('canvas').toDataURL('image/jpeg',.92).split(',')[1])");
      fs.writeFileSync(path.join(folder,String(frame).padStart(5,'0')+'.jpg'),Buffer.from(jpg,'base64'));
    }
    console.log(name,await evaluate('__promo.state()'));
  }
}
capture().catch(error=>{console.error(error);process.exitCode=1;}).finally(async()=>{
  server.closeAllConnections();server.close();
  try{await send('Browser.close');}catch{browser.kill();}
  await fs.promises.rm(profile,{recursive:true,force:true,maxRetries:4,retryDelay:250}).catch(()=>{});
});
