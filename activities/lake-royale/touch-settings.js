const storageKey='lakeRoyaleTouchSettings';
const ranges=[
  {name:'look',initial:100,min:40,max:200,step:5,unit:'%'},
  {name:'ads',initial:100,min:40,max:200,step:5,unit:'%'},
  {name:'fireSize',initial:64,min:52,max:80,step:2,unit:' px'}
];

export function mountTouchSettings(root,signal,{coarse,onToggle}) {
  const toggle=root.querySelector('.lr-touch-settings');
  const overlay=root.querySelector('.lr-controls-overlay');
  const panel=overlay.querySelector('section'), close=panel.querySelector('.lr-controls-close');
  const listen=(node,type,callback,options)=>node.addEventListener(type,callback,{signal,...options});
  let saved,available=true,firePosition;
  try {saved=JSON.parse(localStorage.getItem(storageKey));} catch {}
  firePosition=saved?.firePosition==='raised'?'raised':'corner';
  const values={};
  function save() {
    try {localStorage.setItem(storageKey,JSON.stringify({...values,firePosition}));} catch {}
  }
  for(const {name,initial,min,max,step,unit} of ranges) {
    const input=panel.querySelector(`input[name="${name}"]`);
    const output=panel.querySelector(`output[for="${input.id}"]`);
    input.min=min; input.max=max; input.step=step;
    input.value=Number.isFinite(saved?.[name])?Math.max(min,Math.min(max,saved[name])):initial;
    function update() {
      values[name]=Number(input.value);
      output.value=input.value+unit;
      input.setAttribute('aria-valuetext',output.value);
      if(name==='fireSize') root.style.setProperty('--lr-fire-size',input.value+'px');
    }
    listen(input,'input',update);
    listen(input,'change',()=>{update(); save();});
    update();
  }
  root.dataset.firePosition=firePosition;
  const positions=panel.querySelectorAll('input[name="firePosition"]');
  for(const input of positions) {
    input.checked=input.value===firePosition;
    listen(input,'change',()=>{
      if(!input.checked) return;
      root.dataset.firePosition=firePosition=input.value;
      save();
    });
  }

  function setOpen(open) {
    if(open===!overlay.hidden) return;
    overlay.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    onToggle(open);
    if(open) close.focus();
    else if(!toggle.hidden) toggle.focus();
  }
  function sync() {
    toggle.hidden=!coarse.matches || !available;
    if(toggle.hidden) setOpen(false);
  }
  listen(coarse,'change',sync);
  listen(toggle,'click',()=>{if(!toggle.hidden) setOpen(true);});
  listen(close,'click',()=>setOpen(false));
  listen(overlay,'click',event=>{if(event.target===overlay) setOpen(false);});
  listen(window,'keydown',event=>{
    if(overlay.hidden) return;
    if(event.code==='Escape') {
      event.preventDefault(); event.stopPropagation(); setOpen(false);
    } else if(event.code==='Tab') {
      const fields=Array.from(panel.querySelectorAll('button,input:not([type="radio"]),input:checked'));
      const edge=event.shiftKey?fields[0]:fields.at(-1);
      if(document.activeElement!==edge && panel.contains(document.activeElement)) return;
      event.preventDefault();
      (event.shiftKey?fields.at(-1):fields[0]).focus();
    }
  },{capture:true});
  sync();
  return {
    get open(){return !overlay.hidden;},
    sensitivity(aim){return (aim?values.ads:values.look)/100;},
    setAvailable(next){available=next; sync();}
  };
}
