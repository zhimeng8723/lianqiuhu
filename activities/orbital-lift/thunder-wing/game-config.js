// 雷霆战机运行时调参表。修改后强制刷新并重新开始一局。
window.THUNDER_WING_CONFIG={
  // 模型本身的朝向；战斗使用独立父节点，机库展示不受影响。
  modelOrientation:{
    enemy:{x:Math.PI/2,y:0,z:Math.PI},
    boss:{x:Math.PI/2,y:0,z:Math.PI},
  },
  // 统一世界坐标：前方 -Z，上方 +Y。速度单位为世界单位/秒。
  flight:{speed:90,boostMultiplier:1.6,lateralSpeed:22,boundsX:22,boundsY:12},
  // 机尾上方的跟随镜头；数值越大，横移和升降后的镜头追上越快。
  camera:{fov:65,follow:8,distance:9,height:3.4,lookDrop:4.5},
  maneuver:{maxEnergy:100,boostDrain:30,recovery:18,rollCost:25,rollDuration:.6,rollCooldown:1},
  shield:{max:20,recovery:15,delay:4},
  // 起始窗口内真正挡住弹丸才触发精准闪避，只强化随后发射的主炮。
  perfectDodge:{window:.18,counterDuration:2,damageMultiplier:1.5},
  // 同时最多三架普通敌机蓄力；预警末段固定瞄点，留出逃离窗口。
  enemyTactics:{maxWarnings:3,lockDuration:.22,single:{warning:.65,recovery:.55},multi:{warning:.9,recovery:.7},cannon:{warning:1.2,recovery:.9}},
  combat:{aimDistance:100,aimTilt:.002,maxAimTilt:.045,shotSpeed:220,enemyShotSpeed:65,spawnDepth:150,despawnDepth:25,weaponRange:190},
  // 四周编队逐架沿弧线接近；到位后平滑转入机动，并保持 2 秒瞄准窗口。
  enemyEntry:{startDepth:150,depth:110,minDepth:95,duration:2.8,stagger:.16,blendDuration:.45,arc:10,attackWindow:2,screenEdge:1.12},
  // 模型键只用于外观；全部机体配备主炮，并可独立装配追踪导弹。
  airframes:{
    bullet:{maxHp:90,mainDamage:16,mainInterval:.18,lanes:[{offset:0,angle:0}]},
    missile:{maxHp:110,mainDamage:6.5,mainInterval:.26,lanes:[{offset:0,angle:0},{offset:-.35,angle:-.025},{offset:.35,angle:.025}]},
    laser:{maxHp:140,mainDamage:12,mainInterval:.36,lanes:[{offset:-.5,angle:0},{offset:.5,angle:0}]},
  },
  weapons:{
    // 主炮只在准星周围 3° 内辅助，需主动对准；0.35° 粘滞减少反复切换。
    // 提前量最多预测 1.1 秒；0.35 的命中宽容只用于己方主炮碰撞。
    main:{radius:.55,upgradeLaneFactor:.35,assistConeCos:Math.cos(3*Math.PI/180),assistStickyAngle:.35*Math.PI/180,maxLeadTime:1.1,collisionGrace:.35},
    missile:{damage:20,warheadDamage:4,interval:2.4,minInterval:1.3,range:125,coneCos:.965925826,relockCos:.906307787,turnRate:1.4,speed:154,splashRadius:2.5,splashUpgrade:.5,splashFraction:.25,extraMissileDamageFactor:.45,fragmentDamage:6},
  },
  // 首领持续横移和升降；频率为弧度/秒，最大横移速度低于玩家。
  boss:{baseHp:1200,stageHpMultiplier:.15,scale:4,amplitudeX:12,amplitudeY:5,frequencyX:.4,frequencyY:.55,centerY:2},
  // 先提示舰影，再从镜头上方远处平滑驶入；到位后才开放锁定与攻击。
  bossEntry:{warningDuration:.8,duration:4,startDepth:320,screenEdge:1.08},
  // 首关拆炮减压，齐射后核心暴露；双炮拆除后核心永久开放。
  cannonBoss:{warningDuration:.85,lockDuration:.3,recoveryDuration:2.4,cycleDelay:1,partHp:180,partRadius:2.6,coreRadius:3,armoredMultiplier:.3,coreMultiplier:1.6,breakDamageFraction:.12},
  // 拆炮同时损伤母舰船体；核心过载后短暂预警、锁定瞄点，再反击。
  mothership:{partBreakDamageFraction:.1,coreMultiplier:4,coreWarningDuration:1,coreLockDuration:.35,coreRecoveryDuration:1.4,coreShotCount:5},
  carrier:{
    spawnInterval:2.6,
    spawnSpeedMultiplier:.55,
    initialCount:6,
    reinforcementCount:4,
    initialShotDelay:1.2,
    initialShotJitter:.8,
  },
  // 预警期间不伤血，正式激光按秒计伤，与普通受击保护分别计算。
  laser:{
    offsets:[-.18,0,.18],
    warningDuration:1.15,
    activeDuration:1.1,
    cooldownDuration:2.8,
    damagePerSecond:24,
    length:150,
    radius:.85,
    // 中央瞄准当前位置，两侧预判横向/纵向移动；静止时覆盖左右闪避。
    leadTimes:[.45,0,.9],
    dodgeSpread:4.5,
    // 最后 0.35 秒停止追踪，发射沿预警路线，留出闪避时间。
    warningLockDuration:.35,
  },
  // Boss 前的小兵战斗时间延长 50%；残骸闪避段不计入 approachDuration。
  stages:[
    {id:'outer-ring',title:'外围星环',boss:null,name:'外围星环',sector:'行星外环 · 侦察战区',duration:55,approachDuration:8,debrisEncounter:true,difficulty:.85,spawnInterval:4.2,refillDelay:.8,enemyCap:12,waveSize:2,scoutsOnly:true,
      objectives:[{id:'scouts',label:'击破侦察机',type:'kill',target:6},{id:'traversal',label:'穿越连续残骸带',type:'hazard',target:1}]},
    {id:'fleet-breakthrough',title:'舰队突破',boss:'cannons',name:'铁幕巡洋舰',sector:'舰队封锁线',duration:90,approachDuration:18,debrisEncounter:false,difficulty:1,spawnInterval:8,refillDelay:1.2,enemyCap:16,waveSize:6,bossHp:1600,bossSize:44,bossRadius:14,partHp:600,partRadius:4,
      objectives:[{id:'fighters',label:'击破敌方战机',type:'kill',target:14},{id:'batteries',label:'摧毁巡洋舰炮台',type:'part',target:2,partIds:['left','right']},{id:'cruiser',label:'击沉铁幕巡洋舰',type:'boss',target:1}]},
    {id:'graveyard',title:'舰骸墓场',boss:'carrier',name:'幽冥精英航母',sector:'废弃轨道巨构',duration:100,approachDuration:15,debrisEncounter:true,difficulty:1.1,spawnInterval:7,enemyCap:18,bossHp:3000,bossSize:52,bossRadius:16,partHp:900,partRadius:3.4,
      objectives:[{id:'generators',label:'摧毁护盾发生器',type:'part',target:4,partIds:['generator-1','generator-2','generator-3','generator-4']},{id:'carrier',label:'击沉精英航母',type:'boss',target:1}]},
    {id:'final-battle',title:'母舰决战',boss:'mothership',name:'虚空君主',sector:'深空核心 · 最终战区',duration:110,approachDuration:15,debrisEncounter:false,difficulty:1.15,spawnInterval:8,enemyCap:14,bossHp:6500,bossSize:68,bossRadius:20,bossDepth:-50,bossCenterY:4,partHp:1400,partRadius:4.2,
      objectives:[{id:'weapons',label:'拆除母舰武器弱点',type:'part',target:4,partIds:['weapon-1','weapon-2','weapon-3','weapon-4']},{id:'mothership',label:'摧毁开放核心',type:'boss',target:1}]},
  ],
};
