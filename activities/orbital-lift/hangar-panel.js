import './thunder-wing/game-config.js';
import {EQUIPMENT,EQUIPMENT_SLOTS,getLoadoutStats,loadLoadouts,saveLoadouts}
  from './thunder-wing/hangar-loadout.js';

export function mountPanel(panel,view,signal){
  let storage;
  try{storage=window.localStorage;}catch{}
  const loadouts=loadLoadouts(storage);
  for(const [id,parts] of Object.entries(loadouts))view.equip(id,parts);
  let berth,slot='main';
  panel.innerHTML=`
    <header><b></b><span></span><small role="status"></small></header>
    <dl></dl>
    <div class="deck-slots" role="group" aria-label="装配部位">
      ${EQUIPMENT_SLOTS.map(s=>`<button data-slot="${s.id}"><small>${s.label}</small><b></b></button>`).join('')}
    </div>
    <div class="deck-parts" role="group" aria-label="选择零件"></div>
    <p></p>`;
  const title=panel.querySelector('header b'),role=panel.querySelector('header span');
  const status=panel.querySelector('[role=status]'),stats=panel.querySelector('dl');
  const slots=panel.querySelectorAll('[data-slot]'),parts=panel.querySelector('.deck-parts');
  const effect=panel.querySelector('p');
  function refresh(){
    const loadout=loadouts[berth.id];
    const s=getLoadoutStats(window.THUNDER_WING_CONFIG,berth.id,loadout);
    const metrics=[['装甲',s.hp],['护盾',s.maxShield],['能量',s.maxEnergy],
      ['单发伤害',s.mainDamage],['射速 / 秒',1/s.mainInterval],['导弹 / 轮',s.missileCount]];
    stats.innerHTML=metrics.map(([label,value])=>
      `<div><dt>${label}</dt><dd>${Number(value.toFixed(2))}</dd></div>`).join('');
    for(const button of slots){
      const id=button.dataset.slot;
      button.setAttribute('aria-pressed',String(id===slot));
      button.querySelector('b').textContent=EQUIPMENT[id].find(item=>item.id===loadout[id]).name;
    }
    for(const button of parts.children){
      button.setAttribute('aria-pressed',String(button.dataset.part===loadout[slot]));
    }
    effect.textContent=EQUIPMENT[slot].find(item=>item.id===loadout[slot]).detail;
  }
  function showSlot(id){
    slot=id;
    parts.innerHTML=EQUIPMENT[slot].map(item=>
      `<button data-part="${item.id}" title="${item.detail}">${item.name}</button>`).join('');
    refresh();
  }
  panel.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button || panel.hidden)return;
    const {slot:id,part}=button.dataset;
    if(id)return showSlot(id);
    const loadout=loadouts[berth.id];
    if(!part || loadout[slot]===part)return;
    loadout[slot]=part;
    view.equip(berth.id,loadout);
    status.textContent=saveLoadouts(storage,loadouts)?'已保存':'本次有效';
    refresh();
  },{signal});
  function show(selected){
    panel.hidden=!selected;
    if(!selected || selected===berth)return;
    berth=selected;
    title.textContent=berth.number+'  '+berth.name;
    role.textContent=berth.role;
    status.textContent='';
    showSlot(slot);
  }
  return {show,loadout:id=>({...loadouts[id]})};
}
