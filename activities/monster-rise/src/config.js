/** @typedef {{name:string, height:number, radius:number, hp:number, damage:number, reach:number, speed:number, turn:number, attackTime:number, energy:number}} StageDef */
export const STAGES = [
  {name:'小型生物',height:.6,radius:.48,hp:100,damage:24,reach:2.3,speed:5,turn:8,attackTime:.40,energy:0},
  {name:'野兽',height:1.4,radius:.95,hp:190,damage:78,reach:4.1,speed:6.5,turn:7,attackTime:.46,energy:60},
  {name:'大型怪兽',height:3.6,radius:1.9,hp:420,damage:230,reach:7.6,speed:8,turn:5.5,attackTime:.53,energy:450},
  {name:'城市巨兽',height:12,radius:4.2,hp:1100,damage:620,reach:14,speed:10,turn:4,attackTime:.60,energy:1500}
];
export const DASH_COOLDOWN=3.2;
export const dashDurationSeconds=chargeRank=>.85*(1+.5*chargeRank);
export const DASH_SPEED_MULTIPLIER=4.4;
export const stompCooldown=stage=>5.5-stage*.3;
export const FIRST_UPGRADE_ENERGY=220;
export const UPGRADE_SPACING_SECONDS=18;
export const upgradeInterval=level=>Math.max(280,60+40*level+20*level*(level-1));
/** @typedef {{name:string,hp:number,minStage:number,radius:number,energy:number,value:number,height:number,building?:boolean,vehicle?:boolean}} DestructibleDef */
export const OBJECTS = {
  bush:{name:'灌木',hp:24,minStage:0,radius:.65,energy:6,value:5,height:.7},
  crate:{name:'木箱',hp:40,minStage:0,radius:.7,energy:10,value:12,height:1},
  tree:{name:'树木',hp:48,minStage:0,radius:.8,energy:24,value:30,height:7,solid:true},
  fence:{name:'栅栏',hp:35,minStage:1,radius:1.1,energy:5,value:12,height:1.1},
  hut:{name:'木屋',hp:230,minStage:1,radius:3.4,energy:90,value:180,height:5,building:true},
  tractor:{name:'拖拉机',hp:210,minStage:2,radius:1.7,energy:30,value:170,height:2.1,vehicle:true},
  car:{name:'汽车',hp:170,minStage:2,radius:1.6,energy:22,value:150,height:1.35,vehicle:true},
  lamp:{name:'路灯',hp:75,minStage:2,radius:.4,energy:8,value:35,height:5},
  shop:{name:'商店',hp:620,minStage:3,radius:4,energy:180,value:500,height:6,building:true},
  building:{name:'小型楼房',hp:1100,minStage:3,radius:4.8,energy:360,value:1100,height:16,building:true},
  landmark:{name:'G6 高楼',hp:3600,minStage:3,radius:7,energy:1080,value:4500,height:36,building:true},
  stall:{name:'街边摊位',hp:100,minStage:1,radius:1.2,energy:14,value:45,height:2},
  hydrant:{name:'消防栓',hp:60,minStage:1,radius:.35,energy:8,value:25,height:.8},
  barrel:{name:'燃料桶',hp:65,minStage:1,radius:.5,energy:16,value:80,height:1.2,explosive:true},
  container:{name:'集装箱',hp:330,minStage:2,radius:2.1,energy:45,value:240,height:2.7,solid:true},
  warehouse:{name:'仓库',hp:900,minStage:2,radius:5.2,energy:270,value:1200,height:9,building:true},
  fuelTank:{name:'燃料储罐',hp:600,minStage:2,radius:2.2,energy:100,value:700,height:5.5,solid:true,explosive:true}
};
export const ENEMIES = {
  hunter:{name:'猎人',hp:45,radius:.45,speed:2.7,detection:24,range:14,damage:3,interval:3.2,minThreat:1,value:30,energy:6,movement:'foot'},
  police:{name:'警察',hp:90,radius:.5,speed:3.1,detection:30,range:20,damage:6,interval:2.2,minThreat:1,value:50,energy:10,movement:'foot'},
  policecar:{name:'警车',hp:260,radius:1.65,speed:6,detection:36,range:23,damage:13,interval:1.7,minThreat:2,value:220,energy:35,vehicle:true,movement:'road'},
  swat:{name:'特警',hp:220,radius:.55,speed:3.8,detection:36,range:24,damage:12,interval:1.4,minThreat:3,value:110,energy:22,movement:'foot'},
  armored:{name:'装甲车',hp:1400,radius:2,speed:4.5,detection:44,range:29,damage:24,interval:1.8,minThreat:3,value:450,energy:320,vehicle:true,movement:'road'},
  helicopter:{name:'直升机',hp:1200,radius:2.7,speed:7,detection:58,range:38,damage:55,interval:3.6,minThreat:4,value:600,energy:360,vehicle:true,movement:'air',altitude:16},
  tank:{name:'坦克',hp:2400,radius:2.3,speed:3.2,detection:48,range:37,damage:80,interval:4,minThreat:5,value:700,energy:600,vehicle:true,movement:'road'},
  guardian:{name:'光之巨人',hp:32000,radius:3.2,height:15,speed:11.5,detection:120,range:52,damage:340,interval:2.8,minThreat:6,value:2200,energy:2000,movement:'giant',boss:true}
};
export const WANTED_THRESHOLDS = [0,100,400,1000,2200,4500,7500];
export const RESPONSE_CAPS = [0,4,8,12,18,32,44];
// Defeated units need time to regroup before reinforcements of the same type arrive.
export const REINFORCEMENT_COOLDOWNS = {hunter:6,police:6,swat:6,policecar:10,armored:10,helicopter:15,tank:15,guardian:45};
// Every wave starts with its defining unit; the guardian slot unlocks only in the final siege.
export const RESPONSE_WAVES = [[],['police','police'],['policecar','police','police'],['armored','swat','swat'],['helicopter','armored','swat'],['tank','tank','helicopter','armored','swat','armored'],['guardian','tank','tank','armored','helicopter','swat','armored','tank']];
export const ACTIVE_SKILLS = {
  heal:{cooldown:24,heal:[.3,.45]},
  shield:{cooldown:28,duration:[6,8],capacity:[.35,.5]}
};
export const UPGRADES = [
  {id:'heal',name:'生命脉冲',icon:'✚',color:'#8ce7a0',active:true,desc:['主动释放：立即恢复 30% 最大生命，冷却 24 秒','主动释放：立即恢复 45% 最大生命，冷却 24 秒']},
  {id:'shield',name:'能量护盾',icon:'⬡',color:'#6bd4ff',active:true,desc:['主动释放：获得 35% 最大生命的护盾，持续 6 秒，冷却 28 秒','主动释放：获得 50% 最大生命的护盾，持续 8 秒，冷却 28 秒']},
  {id:'charge',name:'冲撞进化',icon:'➟',color:'#ff9066',desc:['冲刺距离 +50%，撞击掀起冲击波','冲刺穿透可破坏墙体，震波更强']},
  {id:'tail',name:'巨尾横扫',icon:'〰',color:'#d897ff',desc:['攻击化为巨尾横扫，范围 +40%','横扫掀飞车辆，飞车撞击伤害 +35%']},
  {id:'shell',name:'甲壳强化',icon:'⬡',color:'#6bd4ff',desc:['受到伤害减少 30%，长出厚甲','减伤提升至 45%，子弹弹射']},
  {id:'stomp',name:'裂地践踏',icon:'◎',color:'#ffbd66',desc:['践踏覆盖更大范围，震塌更坚固的目标','产生第二道震波，飞车撞击伤害 +35%']},
  {id:'devour',name:'吞噬本能',icon:'◉',color:'#8ce7a0',desc:['能量吸收范围翻倍','靠近时直接吞噬低级小物体']},
  {id:'core',name:'爆裂核心',icon:'✹',color:'#ff786a',desc:['摧毁大型目标触发连锁爆炸','爆炸范围和连锁伤害提升']},
  {id:'regen',name:'再生',icon:'✚',color:'#8ce7a0',weight:4,desc:['脱离战斗后的回血速度提升至 2 倍','脱离战斗后的回血速度提升至 3 倍']},
  {id:'rage',name:'狂暴',icon:'ϟ',color:'#ff786a',desc:['连续破坏充满狂暴，移动和攻速提升','狂暴持续更久，破坏延长狂暴']},
  {id:'combo',name:'连环爪击',icon:'≋',color:'#ffbd66',desc:['每第三次攻击追加一次爪击','每第二次攻击追加爪击']},
  {id:'roar',name:'震慑咆哮',icon:'◈',color:'#d897ff',desc:['践踏时咆哮，敌人惊慌 2 秒','惊慌持续 4 秒，波及范围更大']},
  {id:'spikes',name:'尖刺反击',icon:'▲',color:'#6bd4ff',desc:['近距离受击时背刺反伤','反伤提升，并震退附近敌人']},
  {id:'overload',name:'能量过载',icon:'✧',color:'#ffe27a',desc:['每收集 8 次能量释放电能震波','每收集 5 次释放更强震波']}
];
export const DEFAULT_CONFIG = {enemyCap:48,finalEnemyCap:64,energyCap:96,projectileCap:128,finalDuration:60,evolutionDuration:1.2,deathDuration:1.4,enemySpawns:true,traffic:true};
export const solidObject = e => !!(OBJECTS[e.kind]?.building||OBJECTS[e.kind]?.solid);
export const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
export const angleDelta = (a,b) => Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function random(seed) {
  let a=seed>>>0;
  const next=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};
  next.getState=()=>a;next.setState=value=>{a=value>>>0;};return next;
}
