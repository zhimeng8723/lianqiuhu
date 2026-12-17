// The silent film owns the clock until the transfer blackout. The HUD and
// the original sound mix stay live, including when the decoder buffers.
export function mountAscentVideo(view,endSec){
  const video=view.ownerDocument.createElement('video');
  video.className='lift-film';
  video.muted=true;
  video.playsInline=true;
  video.disablePictureInPicture=true;
  video.setAttribute('aria-hidden','true');
  video.hidden=true;
  view.querySelector('.lift-shade').before(video);
  let failed=false,active=false,requested=false,epoch=0;
  let targetSec=null,lastSec=0,stalledMs=0;

  function pause(){
    if(!requested)return;
    epoch++;
    requested=false;
    video.pause();
  }
  function stop(){
    pause();
    video.hidden=true;
    if(active){
      active=false;
      video.removeAttribute('src');
      video.load();
    }
  }
  function fail(){
    failed=true;
    stop();
  }
  function seek(sec){
    if(sec>=endSec || failed)return stop();
    const fresh=!active;
    if(fresh){
      active=true;
      video.src=new URL('./assets/ascent.mp4',import.meta.url).href;
    }
    targetSec=fresh && sec===0?null:sec;
    lastSec=sec;
    stalledMs=0;
  }
  function update(dt,playing){
    if(!active)return null;
    if(video.error){fail();return null;}
    if(!playing)pause();
    if(targetSec!==null && video.readyState>=1){
      video.currentTime=targetSec;
      targetSec=null;
    }
    if(video.ended && targetSec===null){
      stop();
      return {sec:endSec,playing:false};
    }
    if(playing && !requested){
      requested=true;
      const run=++epoch;
      video.play().catch(()=>{if(run===epoch)fail();});
    }
    const sec=targetSec??video.currentTime;
    const advancing=playing && sec>lastSec && !video.seeking;
    if(advancing)stalledMs=0;
    else if(playing)stalledMs+=dt*1000;
    if(stalledMs>3000){fail();return null;}
    lastSec=sec;
    if(video.readyState>=2 && !video.seeking)video.hidden=false;
    return {sec,visible:!video.hidden,playing:playing && !video.paused && !video.seeking && video.readyState>=3};
  }
  seek(0);
  return {seek,update,stop,pause,dispose(){stop();video.remove();}};
}
