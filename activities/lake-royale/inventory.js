import {DROP_ITEM,HEAL,LOOT_ALL,PICKUP,SELECT_FIRST,SELECT_SECOND,THROW_FRAG,THROW_SMOKE} from './commands.js';
import {AMMO,DROP,FRAG,GUN,HELMET,MAX_DROPS,MED,PACK,SMOKE,VEST,itemCount,lootName,packUsed,supplyLimits} from './loot.js';
import {ammoNames,weapons} from './rifle.js';

const preference='lakeRoyaleAutoPickup';
const weaponLabels=['主武器','副武器'];
const supplyDropSlots=[0,1,2,3,6,7];

function itemKind(type) {
  if(type===GUN) return 'gun';
  if(type===AMMO) return 'ammo';
  if(type===MED) return 'med';
  if(type===FRAG || type===SMOKE) return 'throwable';
  if(type===DROP) return 'drop';
  return 'armor';
}

export function mountInventory(root,signal,{onToggle,onAction}) {
  const el=selector=>root.querySelector(selector);
  const toggle=el('.lr-inventory-toggle'), overlay=el('.lr-inventory-overlay'), dialog=el('#lr-inventory');
  const close=el('.lr-inventory-close'), automatic=el('.lr-auto input'), armor=el('.lr-inventory-armor');
  const quick=el('.lr-nearby'), quickList=quick.querySelector('.lr-pickup-list'), quickAll=quick.querySelector('.lr-loot-all');
  const bagList=dialog.querySelector('.lr-pickup-list'), bagAll=dialog.querySelector('.lr-loot-all');
  const storage=el('.lr-storage'), capacity=storage.querySelector('progress'), used=storage.querySelector('span');
  const slots=Array.from(root.querySelectorAll('.lr-inventory-slot'));
  const supplies=Array.from(root.querySelectorAll('.lr-supplies button'));
  const details=el('.lr-item-actions'), detailName=details.querySelector('strong');
  const amount=details.querySelector('input'), amountLabel=details.querySelector('label');
  const equip=el('.lr-inventory-equip'), heal=el('.lr-inventory-heal'), drop=el('.lr-inventory-drop');
  const listen=(node,type,callback)=>node.addEventListener(type,callback,{signal});
  const rendered=new Map();
  let selected=-1, player, dropSpace=true, playerNames=[];
  try {automatic.checked=localStorage.getItem(preference)!=='0';} catch {}
  listen(automatic,'change',()=>{
    try {localStorage.setItem(preference,automatic.checked?'1':'0');} catch {}
  });

  function setOpen(open) {
    if(open===!overlay.hidden) return;
    overlay.hidden=!open;
    if(open) quick.hidden=true;
    toggle.setAttribute('aria-expanded',String(open));
    onToggle(open);
    if(open) close.focus();
  }

  function itemInfo(slot) {
    if(slot<3) return {name:ammoNames[slot],stock:player.reserve[slot],dropSlot:slot};
    if(slot===3) return {name:'医疗包',stock:player.meds,usable:player.meds-Number(Boolean(player.heal)),dropSlot:3};
    if(slot===4) return {name:'破片手雷',stock:player.frags || 0,dropSlot:6};
    if(slot===5) return {name:'烟雾弹',stock:player.smokes || 0,dropSlot:7};
    const weapon=weapons[player.weapons[slot-6]];
    return {name:weapon?.name,stock:Number(Boolean(weapon)),dropSlot:slot-2};
  }

  function choose(slot) {
    selected=slot;
    amount.value='1';
    updateSelection();
  }

  function updateSelection() {
    const item=selected<0?null:itemInfo(selected);
    supplies.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selected)));
    slots.forEach((button,i)=>button.setAttribute('aria-pressed',String(i+6===selected)));
    details.hidden=!item?.stock;
    if(details.hidden) return;
    const weapon=selected>=6, isMed=selected===3, isThrowable=selected===4 || selected===5;
    detailName.textContent=item.name;
    equip.hidden=!weapon; equip.disabled=player.active===selected-6;
    heal.hidden=!isMed && !isThrowable;
    heal.textContent=isMed?'使用医疗包':selected===4?'手持手雷':'手持烟雾弹';
    heal.disabled=Boolean(player.heal || isMed && (player.hp>=100 || player.reload));
    amountLabel.hidden=weapon;
    amount.max=String(item.usable ?? item.stock);
    if(Number(amount.value)>Number(amount.max)) amount.value=String(Math.max(1,Number(amount.max)));
    drop.disabled=!dropSpace || Number(amount.max)<1;
    drop.textContent=dropSpace?'丢弃':'地面物资已满';
  }

  function groupTitle(source) {
    if(source?.kind==='crate') {
      const name=playerNames[source.ownerIndex];
      return name?'盒子 · '+name:'淘汰盒子';
    }
    if(source?.kind==='drop') return '空投补给箱';
    return '地面物资';
  }

  function isNeeded(item) {
    if(item.type===PACK || item.type===HELMET || item.type===VEST || item.type===DROP) return true;
    if(item.type===GUN) return player.weapons.includes(0);
    if(item.type===AMMO) return player.weapons.some(id=>weapons[id]?.ammoType===item.value);
    return item.type===MED || item.type===FRAG || item.type===SMOKE;
  }

  function updateNearby(list,allBtn,rows,limit) {
    const visible=rows.slice(0,limit);
    const replacing=player.weapons.every(Boolean);
    const hasLootable=rows.some(({item,available})=>available && (item.type!==GUN || !replacing));
    if(allBtn) allBtn.disabled=!hasLootable;
    const key=Number(replacing)+':'+visible.map(({target,item,available,source})=>
      target+'/'+item.stock+'/'+Number(available)+'/'+(source?.kind ?? '')+'/'+(source?.ownerIndex ?? '')).join(',');
    if(rendered.get(list)===key) return;
    rendered.set(list,key);
    if(!visible.length) {
      const empty=document.createElement('p'); empty.textContent='附近没有物资';
      list.replaceChildren(empty); return;
    }
    const focused=list.contains(document.activeElement)?document.activeElement.dataset.target:null;
    const nodes=[];
    let lastGroup='';
    const hasCrateOrDrop=visible.some(r=>r.source?.kind==='crate' || r.source?.kind==='drop');
    for(const {target,item,available,source} of visible) {
      if(hasCrateOrDrop) {
        const group=source?.kind==='crate'?'crate:'+source.ownerIndex:(source?.kind ?? 'ground');
        if(group!==lastGroup) {
          lastGroup=group;
          const header=document.createElement('div');
          header.className='lr-loot-group';
          header.textContent=groupTitle(source);
          nodes.push(header);
        }
      }
      const button=document.createElement('button'), label=document.createElement('strong'), detail=document.createElement('span');
      button.type='button'; button.disabled=!available; button.dataset.target=target;
      button.dataset.kind=itemKind(item.type);
      if(available && isNeeded(item)) button.dataset.needed='true';
      label.textContent=lootName(item);
      detail.textContent=!available?(item.type===AMMO || item.type===MED || item.type===FRAG || item.type===SMOKE?'已满/无空间':'已持有'):
        (item.type===AMMO || item.type===MED || item.type===FRAG || item.type===SMOKE)?'×'+itemCount(item):
        item.type===DROP?'开启':item.type===GUN && replacing?'替换':'拾取';
      button.append(label,detail);
      nodes.push(button);
    }
    list.replaceChildren(...nodes);
    if(focused) {
      const replacement=nodes.find(node=>node.dataset?.target===focused && !node.disabled);
      (replacement ?? (list===bagList?close:el('.lr-field'))).focus();
    }
  }

  for(const list of [quickList,bagList]) listen(list,'click',event=>{
    const button=event.target.closest('button[data-target]');
    if(button && !button.disabled) {
      onAction(PICKUP,Number(button.dataset.target));
      if(list===quickList) el('.lr-field').focus();
    }
  });
  for(const btn of [quickAll,bagAll]) if(btn) listen(btn,'click',()=>{
    onAction(LOOT_ALL);
    if(btn===quickAll) el('.lr-field').focus();
  });
  listen(toggle,'click',()=>setOpen(overlay.hidden));
  listen(close,'click',()=>setOpen(false));
  listen(equip,'click',()=>onAction(selected===6?SELECT_FIRST:SELECT_SECOND));
  listen(heal,'click',()=>{
    if(selected===3) {onAction(HEAL); setOpen(false);}
    else if(selected===4 || selected===5) {
      const action=selected===4?THROW_FRAG:THROW_SMOKE;
      setOpen(false);
      onAction(action);
    }
  });
  listen(drop,'click',()=>{
    const info=itemInfo(selected);
    const stock=info.usable ?? info.stock;
    const count=selected>=6?1:Number(amount.value);
    if(Number.isInteger(count) && count>=1 && count<=stock) onAction(DROP_ITEM,info.dropSlot*256+count);
  });
  slots.forEach((button,i)=>listen(button,'click',()=>choose(i+6)));
  supplies.forEach((button,i)=>listen(button,'click',()=>choose(i)));
  listen(overlay,'click',event=>{if(event.target===overlay) setOpen(false);});
  window.addEventListener('keydown',event=>{
    if(event.repeat || !['Tab','KeyB','Escape'].includes(event.code)) return;
    if(event.code==='Tab' && !toggle.hidden && !event.shiftKey) {
      event.preventDefault(); event.stopPropagation(); setOpen(overlay.hidden);
    } else if(!overlay.hidden && event.code==='Tab') {
      const enabled=Array.from(dialog.querySelectorAll('button:enabled,input:enabled')).filter(node=>node.getClientRects().length);
      const edge=event.shiftKey?enabled[0]:enabled.at(-1);
      if(document.activeElement!==edge && dialog.contains(document.activeElement)) return;
      event.preventDefault();
      (event.shiftKey?enabled.at(-1):enabled[0]).focus();
    } else if(event.code==='KeyB' && !toggle.hidden || event.code==='Escape' && !overlay.hidden) {
      event.preventDefault(); event.stopPropagation(); setOpen(overlay.hidden);
    }
  },{signal,capture:true});

  return {
    get open(){return !overlay.hidden;},
    get auto(){return automatic.checked;},
    setAvailable(available) {
      toggle.hidden=!available;
      if(!available) {quick.hidden=true; setOpen(false);}
    },
    update(next,rows,dropped,names=[]) {
      player=next; dropSpace=dropped<MAX_DROPS; playerNames=names;
      const hasCrate=rows.some(r=>r.source?.kind==='crate' || r.source?.kind==='drop');
      quick.classList.toggle('lr-has-crate',hasCrate);
      quick.hidden=toggle.hidden || !rows.length || !overlay.hidden;
      if(!quick.hidden) updateNearby(quickList,quickAll,rows,10);
      if(overlay.hidden) return;
      updateNearby(bagList,bagAll,rows,Infinity);
      const limits=supplyLimits(player.pack);
      const load=packUsed(player);
      armor.textContent=(player.pack?player.pack+' 级背包':'基础背包')+' · 头盔 '+(player.helmet || '—')+' · 防弹衣 '+(player.vest || '—');
      capacity.max=limits.total; capacity.value=load; used.textContent=load+' / '+limits.total;
      slots.forEach((button,i)=>{
        const weapon=weapons[player.weapons[i]];
        button.disabled=!weapon;
        button.classList.toggle('lr-equipped',Boolean(weapon && player.active===i));
        button.textContent=weapon?weaponLabels[i]+' · '+weapon.name+'　'+player.loaded[i]+'/'+weapon.magazine:weaponLabels[i]+' · 空';
      });
      supplies.forEach((button,i)=>{
        const {name,stock}=itemInfo(i);
        button.disabled=!stock; button.textContent=name+'　×'+stock;
      });
      updateSelection();
    }
  };
}
