// Load the arcade's launcher and guide in a landmark's dialog or same-origin frame.
export function landmarkGuide(id,title,exitLabel,instructions) {
  return {id,title,name:title,exitLabel,guide:[
    ['怎么玩？','玩法 怎么玩 操作 控制 开始 规则 技巧',instructions],
    ['怎么返回？','返回 离开 退出 入口','打开快捷助手，点「'+exitLabel+'」即可返回。']
  ]};
}

export async function mountGameAssistant({frame,playArea,game,signal,onExit,onOpenChange,
  container=playArea?.parentElement ?? frame.contentDocument.body,backButton,rotatesWithTour=false}) {
  if(signal.aborted)return;
  const doc=container.ownerDocument;
  const host=doc.createElement('div'), shadow=host.attachShadow({mode:'open'});
  // Anchor inline controls to the dialog, which can rotate with the tour.
  const landscapeDialog = container.closest?.('dialog[data-orientation="landscape"]');
  if(playArea || landscapeDialog) host.style.position='absolute';
  if(rotatesWithTour || landscapeDialog) host.dataset.rotatesWithTour='';
  const styles=doc.createElement('link'), script=doc.createElement('script'), node=doc.createElement('div');
  styles.rel='stylesheet';
  styles.href=new URL('./runtime/landmark.css?v=orientation-1',import.meta.url).href;
  script.type='module';
  script.src=new URL('./runtime/landmark.js?v=orientation-1',import.meta.url).href;
  const loaded=element=>new Promise((resolve,reject)=>{
    element.onload=resolve;
    element.onerror=()=>reject(new Error('游戏助手资源加载失败'));
    signal.addEventListener('abort',resolve,{once:true});
  });
  const ready=Promise.all([loaded(styles),loaded(script)]);
  let assistant;
  let gameFocus=playArea?.contains(doc.activeElement) ? doc.activeElement : null;
  playArea?.addEventListener('focusin',event=>{gameFocus=event.target;},{signal});
  function changeOpen(open) {
    if(playArea) playArea.inert=open;
    onOpenChange?.(open);
    if(playArea && !open) {
      const target=gameFocus?.getClientRects().length && !gameFocus.matches(':disabled') ? gameFocus : frame ?? playArea.querySelector('canvas');
      target?.focus({preventScroll:true});
    }
  }
  signal.addEventListener('abort',()=>{
    assistant?.unmount();
    host.remove();
    script.remove();
    if(backButton)backButton.hidden=false;
  },{once:true});
  // The game also listens for shortcuts on its document.
  for(const type of ['keydown','keyup']) shadow.addEventListener(type,event=>event.stopPropagation());
  shadow.append(styles,node);
  container.append(host,script);
  await ready;
  if(signal.aborted)return;
  assistant=doc.defaultView.ParkGameAssistant.mount(node,{game,onExit,onOpenChange:changeOpen});
  if(backButton)backButton.hidden=true;
}
