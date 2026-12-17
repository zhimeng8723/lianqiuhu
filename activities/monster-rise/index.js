import {landmarkGuide,mountGameAssistant} from '../../game-assistant/index.js?v=landmark-assistants';

const guide=landmarkGuide('monster-rise','怪兽试炼','返回月亮桥','从桥面寻找补给、破坏目标来积累进化能量。键鼠用 WASD 移动，左键攻击，触屏用摇杆和攻击按钮。');

export function start({host,level,signal,finish}) {
  const frame=document.createElement('iframe');
  frame.title='练秋湖 · 巨兽进化';
  // An iframe with a different color scheme gets an opaque browser backdrop.
  frame.style.colorScheme='light';
  frame.style.visibility='hidden';
  frame.inert=true;
  const url=new URL('./index.html',import.meta.url);
  url.searchParams.set('v','direct-start1');
  url.searchParams.set('playloopSound',Number(host.sound.getEnabled()));
  frame.src=url.href;
  const back=host.surface.querySelector('#monster-cancel');
  let session;
  const leave=()=>finish(session?.result() ?? {status:'exit'});
  const timeout=setTimeout(()=>finish({status:'error'}),45000);
  frame.addEventListener('load',async ()=>{
    try {
      session=await frame.contentWindow.MonsterRise.play({level,quality:host.quality,viewDistance:host.viewDistance,campus:host.mountCampusView?.(),
        sound:host.sound,audioContext:host.audioContext,signal,finish});
      if(signal.aborted) return;
      clearTimeout(timeout);
      host.surface.querySelector('p').hidden=true;
      frame.inert=false;
      frame.style.visibility='visible';
      frame.focus();
      mountGameAssistant({frame,game:guide,sound:host.sound,signal,backButton:back,onExit:leave,
        onOpenChange:session.setAssistantOpen}).catch(error=>console.warn(error));
    } catch(error) {
      if(!signal.aborted) { console.error(error); finish({status:'error'}); }
    }
  },{once:true,signal});
  signal.addEventListener('abort',()=>{
    clearTimeout(timeout);
    frame.contentWindow?.MonsterRise?.stop();
    frame.remove();
    host.surface.querySelector('p').hidden=false;
  },{once:true});
  host.surface.append(frame);
  return {leave};
}
