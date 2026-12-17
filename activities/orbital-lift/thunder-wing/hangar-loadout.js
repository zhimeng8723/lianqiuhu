export const LOADOUT_STORAGE_KEY = 'thunder-wing.loadouts.v1';
export const AIRFRAME_IDS = ['bullet', 'missile', 'laser'];

export const EQUIPMENT_SLOTS = [
  {id:'main', label:'主炮系统', caption:'PRIMARY', icon:'⌁'},
  {id:'missile', label:'导弹挂载', caption:'SECONDARY', icon:'↗'},
  {id:'armor', label:'机体装甲', caption:'PROTECTION', icon:'⬡'},
  {id:'engine', label:'推进引擎', caption:'PROPULSION', icon:'»'},
];

export const EQUIPMENT = {
  main:[
    {id:'standard',name:'制式机炮',desc:'保留机体原生火力与弹道',detail:'标准伤害 · 标准射速',icon:'⌁'},
    {id:'rapid',name:'速射炮组',desc:'高频供弹，持续压制敌机',detail:'射击间隔 −25% · 单发伤害 −15%',icon:'»'},
    {id:'heavy',name:'重型炮组',desc:'强化炮管，提升单次打击',detail:'单发伤害 +50% · 射击间隔 +30%',icon:'╋'},
  ],
  missile:[
    {id:'none',name:'空载挂架',desc:'不携带导弹，保持简洁机体',detail:'可在关间强化中获得导弹',icon:'—'},
    {id:'tracking',name:'追踪导弹',desc:'锁定前方目标后自动发射',detail:'每轮 1 枚 · 装填 2.4 秒',icon:'↗'},
    {id:'swarm',name:'蜂群弹舱',desc:'连续发射三枚追踪导弹',detail:'每轮 3 枚 · 装填 3.6 秒 · 追加弹伤害 45%',icon:'⋮'},
  ],
  armor:[
    {id:'light',name:'轻量装甲',desc:'减轻机体负担，灵活转向',detail:'横移与升降速度 +8%',icon:'◇'},
    {id:'reinforced',name:'强化装甲',desc:'加装复合护板，提升生存',detail:'生命 +35 · 横移与升降速度 −12%',icon:'⬡'},
    {id:'shield',name:'相位护盾',desc:'扩展护盾容量，加快脱战修复',detail:'护盾上限 +30 · 护盾恢复速度 +25%',icon:'◉'},
  ],
  engine:[
    {id:'cruise',name:'巡航引擎',desc:'稳定输出，快速恢复机动能量',detail:'能量恢复 +25%',icon:'≋'},
    {id:'afterburner',name:'加力引擎',desc:'提升加速性能，扩大能量储备',detail:'加速倍率 +25% · 能量 +20% · 加速消耗 +20%',icon:'»'},
  ],
};

export function defaultLoadout() {
  return {main:'standard',missile:'tracking',armor:'light',engine:'cruise'};
}

export function normalizeLoadout(plane, value) {
  const result=defaultLoadout(plane);
  if(!value || typeof value!=='object' || Array.isArray(value))return result;
  for(const {id} of EQUIPMENT_SLOTS) {
    if(EQUIPMENT[id].some(item=>item.id===value[id]))result[id]=value[id];
  }
  return result;
}

export function getLoadoutStats(config, plane, value) {
  const loadout=normalizeLoadout(plane,value), frame=config.airframes[plane]||config.airframes.bullet;
  const rapid=loadout.main==='rapid',heavy=loadout.main==='heavy',reinforced=loadout.armor==='reinforced',afterburner=loadout.engine==='afterburner';
  return {
    hp:frame.maxHp+(reinforced?35:0),
    mainDamage:frame.mainDamage*(rapid?.85:heavy?1.5:1),
    mainInterval:frame.mainInterval*(rapid?.75:heavy?1.3:1),
    missileCount:loadout.missile==='none'?0:loadout.missile==='swarm'?3:1,
    missileInterval:config.weapons.missile.interval*(loadout.missile==='swarm'?1.5:1),
    lateralSpeed:config.flight.lateralSpeed*(loadout.armor==='light'?1.08:reinforced?.88:1),
    maxEnergy:config.maneuver.maxEnergy*(afterburner?1.2:1),
    boostMultiplier:config.flight.boostMultiplier*(afterburner?1.25:1),
    recovery:config.maneuver.recovery*(afterburner?1:1.25),
    boostDrain:config.maneuver.boostDrain*(afterburner?1.2:1),
    maxShield:(config.shield?.max??20)+(loadout.armor==='shield'?30:0),
    shieldRecovery:(config.shield?.recovery??15)*(loadout.armor==='shield'?1.25:1),
    shieldDelay:config.shield?.delay??4,
    shield:loadout.armor==='shield',
  };
}

export function loadLoadouts(storage) {
  let saved;
  try {saved=JSON.parse(storage?.getItem(LOADOUT_STORAGE_KEY)||'null');}catch {}
  return Object.fromEntries(AIRFRAME_IDS.map(plane=>[plane,normalizeLoadout(plane,saved?.[plane])]));
}

export function saveLoadouts(storage, loadouts) {
  try {
    if(!storage)return false;
    storage.setItem(LOADOUT_STORAGE_KEY,JSON.stringify(Object.fromEntries(AIRFRAME_IDS.map(plane=>[plane,normalizeLoadout(plane,loadouts?.[plane])]))));
    return true;
  }catch {return false;}
}
