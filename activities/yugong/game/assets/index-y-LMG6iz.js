(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))i(n);new MutationObserver(n=>{for(const s of n)if(s.type==="childList")for(const r of s.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&i(r)}).observe(document,{childList:!0,subtree:!0});function e(n){const s={};return n.integrity&&(s.integrity=n.integrity),n.referrerPolicy&&(s.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?s.credentials="include":n.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(n){if(n.ep)return;n.ep=!0;const s=e(n);fetch(n.href,s)}})();const z={AIR:0,GRASS:1,DIRT:2,STONE:3,COAL_ORE:4,IRON_ORE:5,HARD_ROCK:6,GOLD_ORE:7,RARE_ORE:8,SNOW_ROCK:9,BEDROCK:10,VILLAGE_GRASS:11,COBBLESTONE:12,WOOD:13,LEAVES:14,PLANKS:15,ROOF_TILE:16,PLATFORM:17,WATER:18,LANTERN:19,SELL_PAD:20,WALL_WHITE:21,RAIL_BED:22,REDSTONE_ORE:23,WORKBENCH:24,FURNACE:25,ENCHANT_TABLE:26,STORAGE_CHEST:27},ge=[{id:"wood",name:"原木",price:2,color:"#8f693e",blockId:z.WOOD,placeable:!1},{id:"dirt",name:"泥土",price:1,color:"#9c7850",blockId:z.DIRT,placeable:!0},{id:"stone",name:"山石",price:1,color:"#8f948e",blockId:z.STONE,placeable:!0},{id:"coal",name:"煤炭",price:3,color:"#393d3b",blockId:z.COAL_ORE,placeable:!1},{id:"iron",name:"铁矿",price:8,color:"#d09f80",blockId:z.IRON_ORE,placeable:!1},{id:"redstone",name:"红石",price:12,color:"#d9382e",blockId:z.REDSTONE_ORE,placeable:!1},{id:"gold",name:"金矿",price:20,color:"#f0cc4b",blockId:z.GOLD_ORE,placeable:!1},{id:"rare",name:"玄玉晶",price:50,color:"#53e0cb",blockId:z.RARE_ORE,placeable:!1}],me=Object.fromEntries(ge.map(o=>[o.id,o])),Va=[{id:"iron_ingot",name:"铁锭",color:"#d7dce0"},{id:"gold_ingot",name:"金锭",color:"#f5cc42"},{id:"rail",name:"普通铁轨",color:"#9ea7b0"},{id:"powered_rail",name:"动力铁轨",color:"#e5b83b"},{id:"minecart",name:"标准矿车",color:"#6b7682"},{id:"minecart_lv2",name:"加高矿车",color:"#8ea0b2"},{id:"minecart_lv3",name:"重型矿斗车",color:"#537399"},{id:"minecart_lv4",name:"巨载运矿车",color:"#53e0cb"},{id:"minecart_lv5",name:"重载列斗车",color:"#b478f0"},{id:"minecart_lv6",name:"玄玉巨无霸矿车",color:"#ffd452"},{id:"minecart_lv7",name:"泰坦超载矿车",color:"#ff6e52"},{id:"minecart_lv8",name:"愚公玄穹巨列车",color:"#70ffea"},{id:"temp_sell",name:"中转站",color:"#8f673c"}],Xi=Object.fromEntries(Va.map(o=>[o.id,o])),jh=[{id:z.AIR,key:"air",name:"空气",solid:!1,transparent:!0,mineable:!1},{id:z.GRASS,key:"grass",name:"山坡草土",solid:!0,transparent:!1,mineable:!0,hardness:.55,minPower:0,dropResource:"dirt",dropAmount:1,texture:"grass",topColor:"#84ad50",sideColor:"#92724d",bottomColor:"#866642"},{id:z.DIRT,key:"dirt",name:"泥土",solid:!0,transparent:!1,mineable:!0,hardness:.5,minPower:0,dropResource:"dirt",dropAmount:1,texture:"dirt",color:"#92724d"},{id:z.STONE,key:"stone",name:"山石",solid:!0,transparent:!1,mineable:!0,hardness:1,minPower:0,dropResource:"stone",dropAmount:1,texture:"stone",color:"#888c86"},{id:z.COAL_ORE,key:"coal_ore",name:"煤矿石",solid:!0,transparent:!1,mineable:!0,hardness:1.25,minPower:0,dropResource:"coal",dropAmount:1,isOre:!0,texture:"coal",color:"#81857f"},{id:z.IRON_ORE,key:"iron_ore",name:"铁矿石",solid:!0,transparent:!1,mineable:!0,hardness:1.65,minPower:1,dropResource:"iron",dropAmount:1,isOre:!0,texture:"iron",color:"#858882"},{id:z.HARD_ROCK,key:"hard_rock",name:"深层硬岩",solid:!0,transparent:!1,mineable:!0,hardness:2.2,minPower:2,dropResource:"stone",dropAmount:2,texture:"hard_rock",color:"#575e64"},{id:z.GOLD_ORE,key:"gold_ore",name:"金矿石",solid:!0,transparent:!1,mineable:!0,hardness:2.4,minPower:2,dropResource:"gold",dropAmount:1,isOre:!0,texture:"gold",color:"#7c817d"},{id:z.RARE_ORE,key:"rare_ore",name:"玄玉晶矿",solid:!0,transparent:!1,mineable:!0,hardness:3,minPower:3,dropResource:"rare",dropAmount:1,isOre:!0,texture:"rare",color:"#5a6368"},{id:z.SNOW_ROCK,key:"snow_rock",name:"峰顶雪岩",solid:!0,transparent:!1,mineable:!0,hardness:1.15,minPower:1,dropResource:"stone",dropAmount:1,texture:"snow_rock",topColor:"#edf4f7",sideColor:"#8d9290",bottomColor:"#7f8482"},{id:z.BEDROCK,key:"bedrock",name:"基岩",solid:!0,transparent:!1,mineable:!1,texture:"bedrock",color:"#3b3e40"},{id:z.VILLAGE_GRASS,key:"village_grass",name:"平地草坪",solid:!0,transparent:!1,mineable:!1,texture:"grass",topColor:"#7ea84c",sideColor:"#8d6e4a",bottomColor:"#7e603e"},{id:z.COBBLESTONE,key:"cobblestone",name:"青石路砖",solid:!0,transparent:!1,mineable:!1,texture:"cobblestone",color:"#8f948e"},{id:z.WOOD,key:"wood",name:"原木",solid:!0,transparent:!1,mineable:!0,hardness:.75,minPower:0,dropResource:"wood",dropAmount:1,texture:"wood",topColor:"#bd9b67",sideColor:"#7c5d3b",bottomColor:"#bd9b67"},{id:z.LEAVES,key:"leaves",name:"树叶",solid:!0,transparent:!1,mineable:!0,hardness:.25,minPower:0,dropResource:null,dropAmount:0,texture:"leaves",color:"#5c913b"},{id:z.PLANKS,key:"planks",name:"木板",solid:!0,transparent:!1,mineable:!1,texture:"planks",color:"#b8925a"},{id:z.ROOF_TILE,key:"roof_tile",name:"黛瓦屋顶",solid:!0,transparent:!1,mineable:!1,texture:"roof_tile",color:"#9e4736"},{id:z.PLATFORM,key:"platform",name:"工程平台",solid:!0,transparent:!1,mineable:!1,texture:"platform",topColor:"#7a838b",sideColor:"#5c646c",bottomColor:"#4c5359"},{id:z.WATER,key:"water",name:"清溪水",solid:!1,transparent:!0,mineable:!1,texture:"water",color:"#64b5cf"},{id:z.LANTERN,key:"lantern",name:"工地灯笼",solid:!0,transparent:!1,mineable:!1,emissive:!0,texture:"lantern",color:"#f3be4e"},{id:z.SELL_PAD,key:"sell_pad",name:"村庄主售卖点",solid:!0,transparent:!1,mineable:!1,texture:"sell_pad",topColor:"#e2b642",sideColor:"#7a7054",bottomColor:"#5e5642"},{id:z.WALL_WHITE,key:"wall_white",name:"白墙",solid:!0,transparent:!1,mineable:!1,texture:"wall_white",color:"#e5dfd1"},{id:z.RAIL_BED,key:"rail_bed",name:"碎石道床",solid:!0,transparent:!1,mineable:!1,texture:"rail_bed",color:"#787b76"},{id:z.REDSTONE_ORE,key:"redstone_ore",name:"红石矿",solid:!0,transparent:!1,mineable:!0,hardness:1.9,minPower:2,dropResource:"redstone",dropAmount:1,isOre:!0,texture:"redstone",color:"#7d807e"},{id:z.WORKBENCH,key:"workbench",name:"工程工作台",solid:!0,transparent:!1,mineable:!1,texture:"workbench",topColor:"#b98d4e",sideColor:"#966d39",bottomColor:"#7b582d"},{id:z.FURNACE,key:"furnace",name:"村营熔炉",solid:!0,transparent:!1,mineable:!1,texture:"furnace",topColor:"#737773",sideColor:"#666a66",bottomColor:"#565956"},{id:z.ENCHANT_TABLE,key:"enchant_table",name:"附魔台",solid:!0,transparent:!1,mineable:!1,texture:"enchant_table",topColor:"#6b3e99",sideColor:"#372a45",bottomColor:"#251c30"},{id:z.STORAGE_CHEST,key:"storage_chest",name:"村营储物箱",solid:!0,transparent:!1,mineable:!1,texture:"storage_chest",topColor:"#b58442",sideColor:"#996b32",bottomColor:"#7a5223"}];class Jh{constructor(){this.byId=new Map,this.byKey=new Map;for(const t of jh)this.byId.set(t.id,t),this.byKey.set(t.key,t)}get(t){return this.byId.get(t)??null}byName(t){return this.byKey.get(t)??null}all(){return[...this.byId.values()]}}class Qh{constructor(){this.listeners=new Map}on(t,e){return this.listeners.has(t)||this.listeners.set(t,new Set),this.listeners.get(t).add(e),()=>this.off(t,e)}off(t,e){this.listeners.get(t)?.delete(e)}emit(t,e){const i=this.listeners.get(t);if(i)for(const n of[...i])n(e)}}const As=[{id:"hand",name:"徒手采掘",power:0,stoneTime:1.6,color:"#d4a379",buyPrice:0,craft:null,desc:"可砍伐周边原木、清理山脚泥土与松散山石"},{id:"wood_pick",name:"木镐",power:1,stoneTime:1.2,color:"#b5894f",buyPrice:25,craft:{wood:4},desc:"工具台制作（4 原木）· 稳定开采山石、煤矿与铁矿"},{id:"stone_pick",name:"石镐",power:1,stoneTime:.8,color:"#8d938e",buyPrice:50,craft:{wood:2,stone:6},desc:"工具台制作（2 原木 + 6 山石）· 采石提速"},{id:"iron_pick",name:"铁镐",power:2,stoneTime:.48,color:"#c2cad1",buyPrice:240,craft:{wood:2,iron_ingot:8},desc:"工具台制作（2 原木 + 8 铁锭）· 解锁硬岩、红石与金矿"},{id:"diamond_pick",name:"钻石镐",power:3,stoneTime:.25,color:"#58e2da",buyPrice:900,craft:{wood:2,iron_ingot:10,rare:6},desc:"工具台制作（2 原木 + 10 铁锭 + 6 玄玉晶）· 极速破岩解锁深矿"},{id:"industrial_drill",name:"工业钻头",power:4,stoneTime:.12,color:"#f1b238",buyPrice:3200,craft:{iron_ingot:20,redstone:12,gold_ingot:8,goldCoins:1500},desc:"顶级手持钻头 · 瞬碎一切硬岩与玄玉晶脉"}],Ki=Object.fromEntries(As.map(o=>[o.id,o])),Vn=[{level:0,capacity:20,price:0,name:"粗布背篓"},{level:1,capacity:40,price:80,name:"加固竹筐"},{level:2,capacity:80,price:260,name:"铁框工包"},{level:3,capacity:160,price:700,name:"矿工重背囊"},{level:4,capacity:320,price:1800,name:"工程扩容箱"}],yr={efficiency:{id:"efficiency",name:"效率",maxLevel:5,prices:[120,260,550,1100,2200],desc:"每级缩短 15% 挖掘耗时（最低 0.08 秒/块）"},range:{id:"range",name:"范围",maxLevel:9,prices:[180,320,500,750,1050,1450,1950,2600,3400],desc:"共 9 级，每级每次挖掘多连挖 1 格（满级单次连挖 10 格）"},fortune:{id:"fortune",name:"时运",maxLevel:3,prices:[240,650,1600],desc:"开采煤/铁/红石/金/玄玉时概率多倍掉落（不虚增山体进度）"}},bs=[{level:0,speedMult:1,price:0,name:"基础村营熔炉 (1 锭/秒)"},{level:1,speedMult:3,price:1800,name:"鼓风高炉 · 一级加速 (3 锭/秒)"},{level:2,speedMult:8,price:8e3,name:"工业电弧炉 · 二级加速 (8 锭/秒)"}],Jc=[{id:"smelt_iron",name:"烧制铁锭",input:"iron",output:"iron_ingot",coalPerBatch:1,maxPerCoal:4,secondsPerUnit:1,desc:"1 煤 + 4 铁矿 → 4 铁锭"},{id:"smelt_gold",name:"烧制金锭",input:"gold",output:"gold_ingot",coalPerBatch:1,maxPerCoal:4,secondsPerUnit:1,desc:"1 煤 + 4 金矿 → 4 金锭"}],Qc=[{id:"craft_rail",name:"普通铁轨 × 8",output:"rail",outputCount:8,cost:{iron_ingot:4,wood:2},fallbackGold:96,fallbackUnitGold:12,desc:"支持直行、拐弯与 1 格爬坡"},{id:"craft_powered_rail",name:"动力铁轨 × 6",output:"powered_rail",outputCount:6,cost:{gold_ingot:4,redstone:4,wood:2},fallbackGold:240,fallbackUnitGold:40,desc:"加速至 8.5 格/秒，约每 10 格铺 1 根"},{id:"craft_minecart",name:"矿车 × 1",output:"minecart",outputCount:1,cost:{iron_ingot:12,goldCoins:150},fallbackGold:500,fallbackUnitGold:500,desc:"沿铁轨自动运货，在出发的中转站可升级容量"},{id:"craft_temp_sell",name:"中转站 × 1",output:"temp_sell",outputCount:1,cost:{wood:8,stone:12,iron_ingot:6},fallbackGold:260,fallbackUnitGold:260,desc:"矿区前沿卸货点，连铁轨后自动运回变现"}],dl=[{level:0,cap:1,price:0,name:"简陋草庐 (1人)"},{level:1,cap:3,price:200,name:"木构族居 (3人)"},{level:2,cap:5,price:650,name:"青砖大院 (5人)"},{level:3,cap:8,price:1800,name:"愚公宗祠 (8人)"},{level:4,cap:10,price:4e3,name:"愚公世家 (10人上限)"}],th=[150,220,320,450,620,850,1150,1550,2050,2700],cn=[{id:"wood_pick",name:"木镐",power:1,rate:.65,price:0,color:"#b5894f"},{id:"stone_pick",name:"石镐",power:1,rate:1.05,price:80,color:"#9ca29d"},{id:"iron_pick",name:"铁镐",power:2,rate:1.65,price:260,color:"#d7dce0"},{id:"diamond_pick",name:"钻石镐",power:3,rate:2.65,price:900,color:"#58e2da"},{id:"industrial_drill",name:"工业钻头",power:4,rate:4.2,price:2400,color:"#f1b238"},{id:"small_excavator",name:"小挖机",power:4,rate:5,price:3600,color:"#e6b83a",isMachine:!0},{id:"drill_rig",name:"凿岩钻",power:4,rate:8,price:6e3,color:"#58b4e2",isMachine:!0,topDown:!0},{id:"large_excavator",name:"大挖机",power:4,rate:15,price:1e4,color:"#e0842c",isMachine:!0,topDown:!0},{id:"mega_digger",name:"掘进机",power:4,rate:26,price:18e3,color:"#d9483b",isMachine:!0,topDown:!0},{id:"titan_excavator",name:"泰坦机",power:4,rate:52,price:45e3,color:"#a855f7",isMachine:!0,topDown:!0},{id:"yugong_colossus",name:"愚公神机",power:4,rate:104,price:12e4,color:"#fde047",isMachine:!0,topDown:!0}],Ti=Object.fromEntries(cn.map(o=>[o.id,o])),Ei=[{level:0,capacity:20,price:0,name:"基础背篓 (20格)"},{level:1,capacity:40,price:180,name:"加固矿篓 (40格)"},{level:2,capacity:80,price:520,name:"铁架背囊 (80格)"},{level:3,capacity:150,price:1350,name:"重型工包 (150格)"},{level:4,capacity:260,price:3e3,name:"超大集料囊 (260格)"},{level:5,capacity:500,price:6500,name:"车载矿斗 (500格)"},{level:6,capacity:900,price:14e3,name:"重型货箱 (900格)"},{level:7,capacity:1500,price:3e4,name:"巨载集料仓 (1500格)"},{level:8,capacity:2500,price:65e3,name:"神机超载仓 (2500格)"}],eh=[{id:"small_excavator",name:"小型挖掘机",size:[2,2],workWidth:4,workHeight:6,workDepth:6,rate:5,power:2,hopperCapacity:120,price:2200,craftCost:{iron_ingot:16,redstone:6,goldCoins:1400},desc:"需指派 1 名工人驾驶 · 前方 4宽×6高×6深 · 5 块/秒 · 车载货斗 120 格"},{id:"drill_rig",name:"深层凿岩钻机",size:[2,2],workWidth:5,workHeight:8,workDepth:5,rate:8,power:4,hopperCapacity:200,price:4200,craftCost:{iron_ingot:24,redstone:14,gold_ingot:6,goldCoins:2600},desc:"需指派 1 名工人驾驶 · 无视高度优先削平高处 · 专破硬岩与深脉 · 8 块/秒 · 货斗 200 格"},{id:"large_excavator",name:"大型矿山挖掘机",size:[3,3],workWidth:7,workHeight:10,workDepth:10,rate:15,power:4,hopperCapacity:350,price:7800,craftCost:{iron_ingot:36,redstone:20,gold_ingot:12,goldCoins:5200},desc:"需指派 1 名工人驾驶 · 无视高度优先削平高处 · 前方 7宽×10深全高 · 15 块/秒 · 车载货斗 350 格"},{id:"mega_digger",name:"超级掘进机",size:[3,3],workWidth:9,workHeight:14,workDepth:12,rate:26,power:4,hopperCapacity:600,price:16e3,craftCost:{iron_ingot:50,redstone:32,gold_ingot:20,rare:12,goldCoins:10500},desc:"需指派 1 名工人驾驶 · 无视高度优先削平高处 · 前方 9宽×12深全高 · 26 块/秒 · 货斗 600 格"},{id:"titan_excavator",name:"泰坦移山挖掘机",size:[3,3],workWidth:11,workHeight:18,workDepth:14,rate:52,power:4,hopperCapacity:1200,price:45e3,craftCost:{iron_ingot:90,redstone:60,gold_ingot:40,rare:24,goldCoins:3e4},desc:"需指派 1 名工人驾驶 · 无视高度优先削平高处 · 11宽×14深全高 · 52 块/秒（速度翻倍）· 货斗 1200 格"},{id:"yugong_colossus",name:"愚公神机·移山巨擘",size:[3,3],workWidth:13,workHeight:22,workDepth:16,rate:104,power:4,hopperCapacity:2400,price:12e4,craftCost:{iron_ingot:160,redstone:120,gold_ingot:80,rare:50,goldCoins:85e3},desc:"需指派 1 名工人驾驶 · 无视高度优先削平高处 · 13宽×16深全高 · 104 块/秒（极速平山）· 货斗 2400 格"}],Rs=Object.fromEntries(eh.map(o=>[o.id,o])),hn=[{level:0,capacity:300,price:0,name:"基础中转仓 (300)"},{level:1,capacity:500,price:400,name:"加固中转仓 (500)"},{level:2,capacity:800,price:1100,name:"大型中转仓 (800)"},{level:3,capacity:1400,price:2600,name:"枢纽集料站 (1400)"},{level:4,capacity:2400,price:5200,name:"重型转运库 (2400)"},{level:5,capacity:4e3,price:9800,name:"巨型物流枢纽 (4000)"},{level:6,capacity:7e3,price:2e4,name:"泰坦物流总站 (7000)"},{level:7,capacity:12e3,price:42e3,name:"移山超级集散中心 (12000)"}],ze=[{level:0,materialId:"minecart",capacity:60,price:0,name:"标准矿车"},{level:1,materialId:"minecart_lv2",capacity:120,price:0,name:"加高矿车"},{level:2,materialId:"minecart_lv3",capacity:200,price:0,name:"重型矿斗车"},{level:3,materialId:"minecart_lv4",capacity:320,price:0,name:"巨载运矿车"},{level:4,materialId:"minecart_lv5",capacity:500,price:0,name:"重载列斗车"},{level:5,materialId:"minecart_lv6",capacity:800,price:0,name:"玄玉巨无霸矿车"},{level:6,materialId:"minecart_lv7",capacity:1300,price:0,name:"泰坦超载矿车"},{level:7,materialId:"minecart_lv8",capacity:2e3,price:0,name:"愚公玄穹巨列车"}],ih=[{id:"upgrade_cart_lv2",name:"加高矿车（120格）",fromTier:0,toTier:1,input:"minecart",output:"minecart_lv2",cost:{minecart:1,iron_ingot:10,wood:12}},{id:"upgrade_cart_lv3",name:"重型矿斗车（200格）",fromTier:1,toTier:2,input:"minecart_lv2",output:"minecart_lv3",cost:{minecart_lv2:1,iron_ingot:16,gold_ingot:4,redstone:8}},{id:"upgrade_cart_lv4",name:"巨载运矿车（320格）",fromTier:2,toTier:3,input:"minecart_lv3",output:"minecart_lv4",cost:{minecart_lv3:1,iron_ingot:24,gold_ingot:10,rare:4}},{id:"upgrade_cart_lv5",name:"重载列斗车（500格）",fromTier:3,toTier:4,input:"minecart_lv4",output:"minecart_lv5",cost:{minecart_lv4:1,iron_ingot:36,gold_ingot:16,redstone:20,rare:6}},{id:"upgrade_cart_lv6",name:"玄玉巨无霸矿车（800格）",fromTier:4,toTier:5,input:"minecart_lv5",output:"minecart_lv6",cost:{minecart_lv5:1,iron_ingot:50,gold_ingot:24,redstone:32,rare:12}},{id:"upgrade_cart_lv7",name:"泰坦超载矿车（1300格）",fromTier:5,toTier:6,input:"minecart_lv6",output:"minecart_lv7",cost:{minecart_lv6:1,iron_ingot:70,gold_ingot:36,redstone:48,rare:20}},{id:"upgrade_cart_lv8",name:"愚公玄穹巨列车（2000格）",fromTier:6,toTier:7,input:"minecart_lv7",output:"minecart_lv8",cost:{minecart_lv7:1,iron_ingot:100,gold_ingot:56,redstone:72,rare:36}}],td=[{pct:25,taihangGold:800,wangwuGold:2800,rep:25,label:"25% 阶段竣工奖"},{pct:50,taihangGold:2e3,wangwuGold:6200,rep:50,label:"50% 半山削平奖"},{pct:75,taihangGold:4200,wangwuGold:11e3,rep:80,label:"75% 决战冲刺奖"},{pct:100,taihangGold:9e3,wangwuGold:22e3,rep:150,label:"100% 移山大捷奖"}],ul=[{id:"fence_wood",title:"村栏备木",resource:"wood",amount:12,reward:120,rep:8,tier:0},{id:"road_stone",title:"村道铺石",resource:"stone",amount:35,reward:180,rep:10,tier:0},{id:"farm_dirt",title:"农田垫土",resource:"dirt",amount:40,reward:198,rep:10,tier:0},{id:"smithy_coal",title:"熔炉备炭",resource:"coal",amount:20,reward:285,rep:15,tier:0},{id:"rail_iron",title:"锻造矿轨",resource:"iron",amount:18,reward:660,rep:22,tier:1},{id:"red_signal",title:"红石机芯",resource:"redstone",amount:14,reward:780,rep:28,tier:1},{id:"gilded_hall",title:"村祠鎏金",resource:"gold",amount:15,reward:1380,rep:40,tier:2},{id:"jade_monument",title:"移山玉碑",resource:"rare",amount:8,reward:1920,rep:60,tier:2}],je=[{id:"tool",label:"工具",kind:"tool"},{id:"rail",label:"普通铁轨",kind:"material",materialId:"rail"},{id:"powered_rail",label:"动力铁轨",kind:"material",materialId:"powered_rail"},{id:"temp_sell",label:"中转站",kind:"material",materialId:"temp_sell"},{id:"minecart",label:"矿车",kind:"material",materialId:"minecart"}],qi=10,ls=12,qr=10,$r=64;function nh(o){return(Array.isArray(o)||o instanceof Uint32Array)&&o.length%2===0}class ed{constructor(){this.offsets=new Map,this.pairs=new Uint32Array(0)}clear(){this.offsets.clear(),this.pairs=new Uint32Array(0)}set(t,e){let i=this.offsets.get(t);if(i===void 0){if(i=this.offsets.size*2,i===this.pairs.length){const n=new Uint32Array(Math.max(128,i*2));n.set(this.pairs),this.pairs=n}this.offsets.set(t,i),this.pairs[i]=t}this.pairs[i+1]=e}snapshot(t){const e=this.pairs.subarray(0,this.offsets.size*2);return t?e.slice():Array.from(e)}}const id=256,nd=256,sd=84,Cs=16,nt=4,Wn=0,ri=1,hi=2,Ko=4,pe=8,Ts=16;class fl{constructor(t,e=2026){this.registry=t,this.seed=e,this.sizeX=id,this.sizeY=sd,this.sizeZ=nd,this.chunkSize=Cs,this.chunksX=Math.ceil(this.sizeX/this.chunkSize),this.chunksZ=Math.ceil(this.sizeZ/this.chunkSize),this.volume=this.sizeX*this.sizeY*this.sizeZ,this.blocks=new Uint8Array(this.volume),this.flags=new Uint8Array(this.volume),this.dirtyChunks=new Set,this.edits=new ed,this.treeSpots=[],this.mountainTotals={taihang:0,wangwu:0},this.mountainRemaining={taihang:0,wangwu:0},this.landmarks={spawn:{x:95.5,y:5,z:138.5},mainSellCenter:{x:95,y:5,z:148},mainSellBounds:{minX:92,maxX:98,minZ:146,maxZ:150},chiefPos:{x:95.5,y:5,z:151.6},stations:{workbench:{x:90,y:5,z:143},furnace:{x:88,y:5,z:143},storage:{x:100,y:5,z:143},enchant:{x:102,y:5,z:143}},wangwuGateZ:128,taihangBounds:{minX:8,maxX:126,minZ:8,maxZ:128},wangwuBounds:{minX:130,maxX:248,minZ:8,maxZ:128}}}inBounds(t,e,i){return t>=0&&t<this.sizeX&&e>=0&&e<this.sizeY&&i>=0&&i<this.sizeZ}index(t,e,i){return(e*this.sizeZ+i)*this.sizeX+t}getBlock(t,e,i){const n=Math.floor(t),s=Math.floor(e),r=Math.floor(i);return s<0?z.BEDROCK:this.inBounds(n,s,r)?this.blocks[this.index(n,s,r)]:z.AIR}getFlags(t,e,i){const n=Math.floor(t),s=Math.floor(e),r=Math.floor(i);return this.inBounds(n,s,r)?this.flags[this.index(n,s,r)]:Wn}isSolid(t,e,i){const n=this.getBlock(t,e,i);return n===z.AIR?!1:!!this.registry.get(n)?.solid}isTargetMountain(t,e,i){return(this.getFlags(t,e,i)&(ri|hi))!==0}isPlayerBuild(t,e,i){return(this.getFlags(t,e,i)&Ko)!==0}isTree(t,e,i){return(this.getFlags(t,e,i)&Ts)!==0}getMountainZone(t,e,i){const n=this.getFlags(t,e,i);return n&ri?"taihang":n&hi?"wangwu":null}isProtected(t,e,i){return Math.floor(e)<=nt?!0:(this.getFlags(t,e,i)&pe)!==0}setRaw(t,e,i,n,s=Wn){if(!this.inBounds(t,e,i))return;const r=this.index(t,e,i);this.blocks[r]=n,this.flags[r]=s}recountMountains(t=!1){let e=0,i=0;const n=this.blocks,s=this.flags;for(let r=0;r<this.volume;r++){if(n[r]===z.AIR)continue;const a=s[r];a&ri?e++:a&hi&&i++}this.mountainRemaining.taihang=e,this.mountainRemaining.wangwu=i,t&&(this.mountainTotals.taihang=e,this.mountainTotals.wangwu=i)}setBlock(t,e,i,n,{flag:s=null,markDirty:r=!0,recordEdit:a=!0}={}){const l=Math.floor(t),c=Math.floor(e),h=Math.floor(i);if(!this.inBounds(l,c,h))return!1;const d=this.index(l,c,h),f=this.blocks[d],p=this.flags[d],g=s!==null?s:n===z.AIR?Wn:p&-20|Ko;return f===n&&p===g?!1:(f!==z.AIR&&(p&ri?this.mountainRemaining.taihang=Math.max(0,this.mountainRemaining.taihang-1):p&hi&&(this.mountainRemaining.wangwu=Math.max(0,this.mountainRemaining.wangwu-1))),this.blocks[d]=n,this.flags[d]=g,n!==z.AIR&&(g&ri?this.mountainRemaining.taihang++:g&hi&&this.mountainRemaining.wangwu++),a&&this.edits.set(d,n&31|(g&31)<<5),r&&this.markDirtyAround(l,h),!0)}addProtectedFlag(t,e,i){const n=Math.floor(t),s=Math.floor(e),r=Math.floor(i);if(!this.inBounds(n,s,r))return;const a=this.index(n,s,r);this.flags[a]|=pe}removeProtectedFlag(t,e,i){const n=Math.floor(t),s=Math.floor(e),r=Math.floor(i);if(!this.inBounds(n,s,r))return;const a=this.index(n,s,r);this.flags[a]&=~pe}collapseFloatingAround(t,e,i,n=24){const s=[[t,e+1,i],[t,e-1,i],[t+1,e,i],[t-1,e,i],[t,e,i+1],[t,e,i-1]],r=new Set,a=[];for(;s.length>0&&a.length<n;){const[l,c,h]=s.shift();if(c<=nt+1||!this.inBounds(l,c,h))continue;const d=`${l},${c},${h}`;if(r.has(d))continue;r.add(d);const f=this.getBlock(l,c,h);if(f===z.AIR)continue;const p=this.getFlags(l,c,h);if((p&(ri|hi))===0||this.isSolid(l,c+1,h)||this.isSolid(l,c-1,h)||this.isSolid(l+1,c,h)||this.isSolid(l-1,c,h)||this.isSolid(l,c,h+1)||this.isSolid(l,c,h-1))continue;let g=c-1;for(;g>nt+1&&!this.isSolid(l,g-1,h);)g--;g<c&&!this.isSolid(l,g,h)&&(this.setBlock(l,c,h,z.AIR,{flag:Wn}),this.setBlock(l,g,h,f,{flag:p}),a.push({from:{x:l,y:c,z:h},to:{x:l,y:g,z:h},blockId:f}),s.push([l,c+1,h],[l,c-1,h],[l+1,c,h],[l-1,c,h],[l,c,h+1],[l,c,h-1]))}return a}tickTreeRegrowth(t,e=null){for(const i of this.treeSpots){if(this.getBlock(i.x,nt+1,i.z)===z.WOOD){i.timer=0;continue}if(i.timer+=t,i.timer<42||e&&Math.hypot(e.x-(i.x+.5),e.z-(i.z+.5))<2.2)continue;i.timer=0;const n=i.height||4;for(let r=nt+1;r<=nt+n;r++)this.getBlock(i.x,r,i.z)===z.AIR&&this.setBlock(i.x,r,i.z,z.WOOD,{flag:Ts});const s=nt+n;for(let r=-1;r<=2;r++){const a=r>=2?1:2;for(let l=-a;l<=a;l++)for(let c=-a;c<=a;c++){if(Math.abs(l)===a&&Math.abs(c)===a&&r===2||l===0&&c===0&&r<=0)continue;const h=i.x+l,d=s+r,f=i.z+c;this.inBounds(h,d,f)&&this.getBlock(h,d,f)===z.AIR&&this.setBlock(h,d,f,z.LEAVES,{flag:Ts})}}}}markDirtyAround(t,e){const i=Math.floor(t/this.chunkSize),n=Math.floor(e/this.chunkSize),s=t-i*this.chunkSize,r=e-n*this.chunkSize;this.markChunkDirty(i,n),s===0&&i>0&&this.markChunkDirty(i-1,n),s===this.chunkSize-1&&i+1<this.chunksX&&this.markChunkDirty(i+1,n),r===0&&n>0&&this.markChunkDirty(i,n-1),r===this.chunkSize-1&&n+1<this.chunksZ&&this.markChunkDirty(i,n+1)}markChunkDirty(t,e){t<0||e<0||t>=this.chunksX||e>=this.chunksZ||this.dirtyChunks.add(`${t},${e}`)}markAllDirty(){for(let t=0;t<this.chunksX;t++)for(let e=0;e<this.chunksZ;e++)this.dirtyChunks.add(`${t},${e}`)}consumeDirtyChunks(){const t=[];for(const e of this.dirtyChunks){const[i,n]=e.split(",").map(Number);t.push({cx:i,cz:n,key:e})}return this.dirtyChunks.clear(),t}getSurfaceY(t,e){const i=Math.floor(t),n=Math.floor(e);if(i<0||i>=this.sizeX||n<0||n>=this.sizeZ)return nt+1;for(let s=this.sizeY-1;s>=0;s--)if(this.isSolid(i,s,n))return s+1;return 1}isExposed(t,e,i){const n=Math.floor(t),s=Math.floor(e),r=Math.floor(i);return this.isSolid(n,s,r)?!this.isSolid(n+1,s,r)||!this.isSolid(n-1,s,r)||!this.isSolid(n,s+1,r)||!this.isSolid(n,s-1,r)||!this.isSolid(n,s,r+1)||!this.isSolid(n,s,r-1):!1}getMountainProgress(t){const e=this.mountainTotals[t]||1,i=this.mountainRemaining[t]||0,n=Math.max(0,e-i),s=i===0?1:Math.min(.9999,n/e);return{total:e,remaining:i,removed:n,ratio:s,percent:s*100}}getOverallProgress(){const t=(this.mountainTotals.taihang||0)+(this.mountainTotals.wangwu||0),e=(this.mountainRemaining.taihang||0)+(this.mountainRemaining.wangwu||0),i=Math.max(0,t-e),n=t>0?e===0?1:i/t:0;return{total:t,remaining:e,removed:i,ratio:n,percent:n*100}}raycast(t,e,i=48){let n=Math.floor(t.x),s=Math.floor(t.y),r=Math.floor(t.z);const a=e.x,l=e.y,c=e.z,h=Math.hypot(a,l,c);if(h<1e-8)return null;const d=a/h,f=l/h,p=c/h,g=d>=0?1:-1,_=f>=0?1:-1,m=p>=0?1:-1,u=Math.abs(d)<1e-8?1/0:Math.abs(1/d),y=Math.abs(f)<1e-8?1/0:Math.abs(1/f),v=Math.abs(p)<1e-8?1/0:Math.abs(1/p);let x=Math.abs(d)<1e-8?1/0:(d>0?n+1-t.x:t.x-n)*u,E=Math.abs(f)<1e-8?1/0:(f>0?s+1-t.y:t.y-s)*y,w=Math.abs(p)<1e-8?1/0:(p>0?r+1-t.z:t.z-r)*v,S=0,R=0,b=0,M=0;for(let k=0;k<256&&M<=i;k++){if(this.inBounds(n,s,r)&&this.isSolid(n,s,r))return{x:n,y:s,z:r,normal:{x:S,y:R,z:b},distance:M,blockId:this.getBlock(n,s,r)};x<E&&x<w?(M=x,x+=u,n+=g,S=-g,R=0,b=0):E<w?(M=E,E+=y,s+=_,S=0,R=-_,b=0):(M=w,w+=v,r+=m,S=0,R=0,b=-m)}return null}exportDelta({binary:t=!1}={}){return{delta:this.edits.snapshot(t),totals:{...this.mountainTotals}}}importDelta(t){if(!nh(t?.delta))return!1;this.edits.clear();for(let e=0;e<t.delta.length;e+=2){const i=t.delta[e],n=t.delta[e+1];if(!Number.isInteger(i)||i<0||i>=this.volume||!Number.isInteger(n))return!1;this.blocks[i]=n&31,this.flags[i]=n>>>5&31,this.edits.set(i,n)}return t.totals&&Number.isInteger(t.totals.taihang)&&Number.isInteger(t.totals.wangwu)&&(this.mountainTotals.taihang=t.totals.taihang,this.mountainTotals.wangwu=t.totals.wangwu),this.recountMountains(!1),this.markAllDirty(),!0}}function rd(o){let t=o>>>0||1;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Us(o,t,e){let i=Math.imul(o,374761393)+Math.imul(t,668265263)+Math.imul(e,1442695041);return i=(i^i>>>13)>>>0,i=Math.imul(i,1274126177)>>>0,((i^i>>>16)>>>0)/4294967296}function qn(o,t,e){const i=Math.floor(o),n=Math.floor(t),s=o-i,r=t-n,a=s*s*(3-2*s),l=r*r*(3-2*r),c=Us(i,n,e),h=Us(i+1,n,e),d=Us(i,n+1,e),f=Us(i+1,n+1,e);return c+(h-c)*a+(d-c)*l+(c-h-d+f)*a*l}function pl(o,t,e){return qn(o*.045,t*.045,e)*.56+qn(o*.11,t*.11,e+17)*.28+qn(o*.24,t*.24,e+53)*.16}function ml(o,t,e,i){let n=Math.imul(o,374761393)+Math.imul(t,668265263)+Math.imul(e,2147483647)+Math.imul(i,1597334677);return n=(n^n>>>13)>>>0,n=Math.imul(n,1274126177)>>>0,((n^n>>>16)>>>0)/4294967296}function od(o,t,e,i){const n=4+Math.floor(i()*2);o.treeSpots.push({x:t,z:e,height:n,timer:0});for(let r=nt+1;r<=nt+n;r++)o.setRaw(t,r,e,z.WOOD,Ts);const s=nt+n;for(let r=-1;r<=2;r++){const a=r>=2?1:2;for(let l=-a;l<=a;l++)for(let c=-a;c<=a;c++){if(Math.abs(l)===a&&Math.abs(c)===a&&(r===2||i()<.4)||l===0&&c===0&&r<=0)continue;const h=t+l,d=s+r,f=e+c;o.inBounds(h,d,f)&&o.getBlock(h,d,f)===z.AIR&&o.setRaw(h,d,f,z.LEAVES,Ts)}}}function Yr(o,t,e,i,n,s=4){for(let a=t-1;a<=t+i;a++)for(let l=e-1;l<=e+n;l++)o.setRaw(a,nt,l,z.COBBLESTONE,pe);for(let a=nt+1;a<=nt+s;a++)for(let l=t;l<t+i;l++)for(let c=e;c<e+n;c++){const h=l===t||l===t+i-1,d=c===e||c===e+n-1;if(!h&&!d||c===e&&l===t+Math.floor(i/2)&&a<=nt+2)continue;const g=h&&d?z.WOOD:a===nt+1?z.COBBLESTONE:z.WALL_WHITE;o.setRaw(l,a,c,g,pe)}const r=nt+s+1;for(let a=0;a<3;a++)for(let l=t-1+a;l<=t+i-a;l++)for(let c=e-1+a;c<=e+n-a;c++)(a<2||l>=t+a-1)&&o.setRaw(l,r+a,c,z.ROOF_TILE,pe);o.setRaw(t,nt+3,e-1,z.LANTERN,pe),o.setRaw(t+i-1,nt+3,e-1,z.LANTERN,pe)}function gl(o){const t=Number(o.seed)||2026,e=rd(t);o.edits.clear(),o.treeSpots=[];const i=o.sizeX*o.sizeZ;o.blocks.fill(z.AIR),o.flags.fill(Wn);const n=(l,c,h)=>{const d=l*i;o.blocks.fill(c,d,d+i),o.flags.fill(h,d,d+i)};n(0,z.BEDROCK,pe),n(1,z.STONE,pe),n(2,z.STONE,pe),n(3,z.DIRT,pe),n(nt,z.VILLAGE_GRASS,pe);const s={x:68,z:68};for(let l=10;l<=124;l++)for(let c=10;c<=126;c++){const h=(l-s.x)/56,d=(c-s.z)/57,f=h*h+d*d,p=Math.exp(-((h-.08)**2*2.1+(d+.12)**2*2)),g=Math.exp(-((h+.42)**2*3+(d-.16)**2*2.5))*.74,_=Math.exp(-((h-.42)**2*3.4+(d-.34)**2*3.2))*.56,m=Math.exp(-((h-.24)**2*4.2+(d-.68)**2*4.6))*.34,u=Math.max(0,1-f*.94),y=pl(l,c,t+101),v=qn(l*.16,c*.16,t+223);let x=Math.floor((p*48+g*34+_*26+m*16+u*14)*(.84+y*.32));if(c>=118&&c<=126&&l>=82&&l<=108){const R=Math.max(0,127-c)*1.15;x=Math.max(x,Math.floor(R+y*1.8))}if(f>1.07&&!(c>=118&&c<=126&&l>=82&&l<=108)&&(x=0),x<=0)continue;const E=Math.min(o.sizeY-5,nt+x),w=Math.sqrt(f),S=E>=nt+34&&v>.54;for(let R=nt+1;R<=E;R++){const b=E-R,M=Math.max(0,126-c),k=ml(l,R,c,t+777),P=qn(l*.18+R*.14,c*.18-R*.12,t+303);let I=z.STONE;b===0&&E>=nt+52?I=z.SNOW_ROCK:!S&&b===0&&E<=nt+42?I=z.GRASS:!S&&b<=1&&E<=nt+38?I=z.DIRT:b>=2&&(k>.9985&&R<=nt+14&&w<.45?I=z.RARE_ORE:R<=nt+14&&w<.42&&P>.64?I=z.HARD_ROCK:k>.994&&R<=nt+18&&w<.48?I=z.GOLD_ORE:k>.985&&R<=nt+20&&M>10?I=z.REDSTONE_ORE:k>.965&&M>4||P>.85&&k>.9&&M>6?I=z.IRON_ORE:(k>.94||P<.17&&k>.86)&&(I=z.COAL_ORE)),o.setRaw(l,R,c,I,ri)}}for(let l=90;l<=100;l++)for(let c=124;c<=126;c++)if(o.getBlock(l,nt+1,c)===z.AIR&&((l+c)%2===0||c<=125)){const h=c===126?z.DIRT:l===95&&c===125?z.COAL_ORE:z.STONE;o.setRaw(l,nt+1,c,h,ri)}const r={x:188,z:66};for(let l=132;l<=246;l++)for(let c=10;c<=126;c++){const h=(l-r.x)/56,d=(c-r.z)/57,f=h*h+d*d,p=Math.exp(-((h+.08)**2*1.9+(d+.1)**2*1.9)),g=Math.exp(-((h-.36)**2*2.7+(d-.16)**2*2.4))*.82,_=Math.exp(-((h+.2)**2*3.2+(d-.46)**2*3.4))*.56,m=Math.max(0,1-f*.94),u=pl(l,c,t+409);let y=Math.floor((p*59+g*46+_*28+m*16)*(.85+u*.3));if(f>1.07&&(y=0),y<=0)continue;const v=Math.min(o.sizeY-4,nt+y),x=Math.sqrt(f);for(let E=nt+1;E<=v;E++){const w=v-E,S=ml(l,E,c,t+999),R=qn(l*.18-E*.14,c*.18+E*.16,t+613);let b=z.STONE;w<=1&&E>=nt+48?b=z.SNOW_ROCK:w===0&&E<=nt+22?b=z.GRASS:w===1&&E<=nt+20?b=z.DIRT:w>=2&&((S>.972||R>.78&&S>.89)&&x<.96&&E<=nt+46?b=z.RARE_ORE:S>.965&&E<=nt+42?b=z.GOLD_ORE:S>.935&&E<=nt+36?b=z.REDSTONE_ORE:S>.885?b=z.IRON_ORE:S>.835&&E<=nt+30?b=z.COAL_ORE:(x<.72||R<.45)&&(b=z.HARD_ROCK)),o.setRaw(l,E,c,b,hi)}}for(let l=20;l<=236;l++)for(let c=128;c<=145;c++)for(let h=nt+1;h<o.sizeY;h++)o.getBlock(l,h,c)!==z.AIR&&o.setRaw(l,h,c,z.AIR,Wn);for(let l=80;l<=112;l++)for(let c=142;c<=156;c++)o.setRaw(l,nt,c,z.COBBLESTONE,pe);for(let l=93;l<=97;l++)for(let c=128;c<=145;c++)o.setRaw(l,nt,c,z.COBBLESTONE,pe);for(let l=92;l<=98;l++)for(let c=146;c<=150;c++)o.setRaw(l,nt,c,z.SELL_PAD,pe);o.setRaw(88,nt+1,143,z.FURNACE,pe),o.setRaw(90,nt+1,143,z.WORKBENCH,pe),o.setRaw(100,nt+1,143,z.STORAGE_CHEST,pe),o.setRaw(102,nt+1,143,z.ENCHANT_TABLE,pe);for(const[l,c]of[[86,145],[104,145],[86,155],[104,155],[91,145],[99,145]])o.setRaw(l,nt+1,c,z.WOOD,pe),o.setRaw(l,nt+2,c,z.WOOD,pe),o.setRaw(l,nt+3,c,z.LANTERN,pe);Yr(o,76,158,7,5,4),Yr(o,91,159,8,6,4),Yr(o,108,158,7,5,4);for(let l=122;l<=140;l++)for(let c=152;c<=166;c++){const h=(l-131)/9,d=(c-159)/7;h*h+d*d<=1&&(o.setRaw(l,nt,c,z.WATER,pe),o.setRaw(l,nt-1,c,z.DIRT,pe))}const a=[[84,134],[87,139],[104,134],[107,139],[76,134],[72,144],[66,154],[68,166],[114,136],[120,142],[128,136],[142,140],[152,136],[164,140],[178,138],[192,136],[206,140],[220,138],[58,136],[46,140],[34,138],[24,144],[84,170],[98,172],[114,170],[130,172],[146,164],[160,154],[54,156],[42,160]];for(const[l,c]of a)od(o,l,c,e);return o.landmarks.spawn={x:95.5,y:nt+1,z:138.5},o.landmarks.mainSellCenter={x:95,y:nt+1,z:148},o.landmarks.mainSellBounds={minX:92,maxX:98,minZ:146,maxZ:150},o.landmarks.chiefPos={x:95.5,y:nt+1,z:151.6},o.landmarks.stations={workbench:{x:90,y:nt+1,z:143},furnace:{x:88,y:nt+1,z:143},storage:{x:100,y:nt+1,z:143},enchant:{x:102,y:nt+1,z:143}},o.landmarks.wangwuGateZ=128,o.recountMountains(!0),o.markAllDirty(),o}class ad{constructor(t,e){this.world=t,this.bus=e,this.drops=[],this.nextId=1}reset(){this.drops=[],this.nextId=1}spawn(t,e,i,n,s,{vx:r=0,vy:a=2.2,vz:l=0,pickupDelay:c=.35}={}){const h=Math.floor(e);if(!me[t]||h<=0)return null;const d=c>.5;for(const p of this.drops)if(!(p.resourceId!==t||p.count>=64)&&!(d&&p.age>=p.pickupDelay)&&Math.hypot(p.x-i,p.y-n,p.z-s)<=2.4){const g=64-p.count,_=Math.min(g,h);return p.count+=_,d&&(p.pickupDelay=Math.max(p.pickupDelay,p.age+c)),h-_>0?this.spawn(t,h-_,i,n,s,{vx:r,vy:a,vz:l,pickupDelay:c}):p}for(;this.drops.length>=$r;)this.drops.shift();const f={id:`dr_${this.nextId++}`,resourceId:t,count:Math.min(64,h),x:i,y:n,z:s,vx:r,vy:a,vz:l,age:0,pickupDelay:c,phase:this.nextId*1.7%(Math.PI*2),grounded:!1};return this.drops.push(f),h>f.count&&this.spawn(t,h-f.count,i,n,s,{vx:r,vy:a,vz:l,pickupDelay:c}),f}update(t,e,i){for(let n=this.drops.length-1;n>=0;n--){const s=this.drops[n];if(s.age+=t,Math.abs(s.vx)>.02||Math.abs(s.vz)>.02){const r=s.x+s.vx*t,a=s.z+s.vz*t,l=Math.floor(s.y);this.world.isSolid(Math.floor(r),l,Math.floor(s.z))?s.vx=-s.vx*.25:s.x=r,this.world.isSolid(Math.floor(s.x),l,Math.floor(a))?s.vz=-s.vz*.25:s.z=a;const c=Math.exp(-(s.grounded?7.5:1.8)*t);s.vx*=c,s.vz*=c}if(!s.grounded||!this.world.isSolid(Math.floor(s.x),Math.floor(s.y-.16),Math.floor(s.z))){s.grounded=!1,s.vy=Math.max(-18,s.vy-18*t);const r=s.y+s.vy*t,a=this.world.isSolid(Math.floor(s.x),Math.floor(r-.14),Math.floor(s.z));s.vy<=0&&a?(s.y=Math.floor(r-.14)+1.15,s.vy=0,s.grounded=!0):r<=nt+1.15?(s.y=nt+1.15,s.vy=0,s.grounded=!0):s.y=r}if(e&&i&&s.age>=(s.pickupDelay??.35)&&i.getBackpackFree()>0&&Math.hypot(s.x-e.x,s.y-(e.y+.8),s.z-e.z)<=2.3){const a=i.addResource(s.resourceId,s.count);a.added>0&&(s.count-=a.added,this.bus?.emit("dropPickedUp",{resourceId:s.resourceId,count:a.added})),s.count<=0&&this.drops.splice(n,1)}}}serialize(){return this.drops.slice(0,$r).map(t=>({resourceId:t.resourceId,count:t.count,x:Number(t.x.toFixed(2)),y:Number(t.y.toFixed(2)),z:Number(t.z.toFixed(2))}))}deserialize(t){if(this.reset(),!Array.isArray(t))return!1;for(const e of t.slice(0,$r))!e||!me[e.resourceId]||!Number.isFinite(e.x)||!Number.isFinite(e.y)||!Number.isFinite(e.z)||this.spawn(e.resourceId,Math.max(1,Math.min(64,Math.floor(e.count||1))),e.x,e.y,e.z);return!0}}function Xe(){const o={};for(const t of ge)o[t.id]=0;return o}function ld(){const o={};for(const t of Va)o[t.id]=0;return o}function se(o){let t=0;for(const e of ge)t+=o[e.id]||0;return t}class cd{constructor(t){this.bus=t,this.reset()}reset(){this.gold=0,this.totalGoldEarned=0,this.reputation=0,this.backpack=Xe(),this.storage=Xe(),this.sellLocks=new Set,this.materials=ld(),this.smeltJobs=[],this.nextSmeltId=1,this.backpackTier=0,this.toolId="hand",this.unlockedTools=new Set(["hand"]),this.enchants={efficiency:0,range:0,fortune:0},this.dormitoryTier=0,this.workerBagTier=0,this.furnaceTier=0,this.wangwuUnlocked=!1,this.claimedMilestones=new Set,this.totalBlocksMined=0,this.playTime=0,this.victoryAchieved=!1,this.freeBuildMode=!1,this.nextOrderUid=1,this.completedOrders=new Set,this.orders=[],this.refreshOrders()}getTool(t=this.toolId){return Ki[t]??As[0]}getBackpackTier(){return Vn[this.backpackTier]??Vn[0]}getBackpackCapacity(){return this.getBackpackTier().capacity}getBackpackUsed(){return se(this.backpack)}getBackpackFree(){return Math.max(0,this.getBackpackCapacity()-this.getBackpackUsed())}isBackpackFull(){return this.getBackpackFree()<=0}getDormitoryCap(){return qi}getWorkerBagCapacity(){return(Ei[this.workerBagTier]??Ei[0]).capacity}getCartCapacity(t=0){const e=Math.max(0,Math.min(ze.length-1,Math.floor(t||0)));return(ze[e]??ze[0]).capacity}getCartTierSpec(t=0){const e=Math.max(0,Math.min(ze.length-1,Math.floor(t||0)));return ze[e]??ze[0]}getTotalMinecartMaterials(){let t=0;for(const e of ze)t+=this.materials[e.materialId]||0;return t}getBestMinecartTierInInventory(){for(let t=ze.length-1;t>=0;t--){const e=ze[t];if((this.materials[e.materialId]||0)>0)return{tier:e.level,materialId:e.materialId,spec:e}}return null}addGold(t,e="sale",i=null){const n=Math.floor(t);return n<=0?0:(this.gold+=n,this.totalGoldEarned+=n,this.bus?.emit("goldChanged",{gold:this.gold,delta:n,reason:e,worldPos:i}),n)}canAfford(t){return Number.isFinite(t)&&t>=0&&this.gold>=t}spendGold(t,e="purchase"){const i=Math.floor(t);return i<0||this.gold<i?!1:(this.gold-=i,this.bus?.emit("goldChanged",{gold:this.gold,delta:-i,reason:e}),!0)}addResource(t,e){if(!me[t]||e<=0)return{added:0,overflow:Math.max(0,e),full:this.isBackpackFull()};const i=this.getBackpackFree(),n=Math.min(i,Math.floor(e));return n>0&&(this.backpack[t]=(this.backpack[t]||0)+n,this.bus?.emit("backpackChanged",{backpack:this.backpack,used:this.getBackpackUsed(),capacity:this.getBackpackCapacity()})),{added:n,overflow:Math.floor(e)-n,full:this.isBackpackFull()}}consumeResource(t,e=1){const i=Math.floor(e);return i<=0||(this.backpack[t]||0)<i?!1:(this.backpack[t]-=i,this.bus?.emit("backpackChanged",{backpack:this.backpack,used:this.getBackpackUsed(),capacity:this.getBackpackCapacity()}),!0)}addMaterial(t,e=1){!Xi[t]||e<=0||(this.materials[t]=(this.materials[t]||0)+Math.floor(e))}consumeMaterial(t,e=1){const i=Math.floor(e);return i<=0||(this.materials[t]||0)<i?!1:(this.materials[t]-=i,!0)}getStorageUsed(){return se(this.storage)}getAvailableResource(t){return(this.backpack[t]||0)+(this.storage[t]||0)}consumeAvailableResource(t,e=1){const i=Math.floor(e);if(i<=0||this.getAvailableResource(t)<i)return!1;const n=Math.min(this.backpack[t]||0,i),s=i-n;return n>0&&(this.backpack[t]-=n),s>0&&(this.storage[t]-=s),this.bus?.emit("backpackChanged",{backpack:this.backpack,used:this.getBackpackUsed(),capacity:this.getBackpackCapacity()}),!0}depositToStorage(t,e=null){if(!me[t])return{moved:0};const i=this.backpack[t]||0,n=e===null?i:Math.min(i,Math.max(0,Math.floor(e)));return n<=0?{moved:0}:(this.backpack[t]=i-n,this.storage[t]=(this.storage[t]||0)+n,this.bus?.emit("backpackChanged",{backpack:this.backpack,used:this.getBackpackUsed(),capacity:this.getBackpackCapacity()}),{moved:n})}withdrawFromStorage(t,e=null){if(!me[t])return{moved:0};const i=this.storage[t]||0,n=this.getBackpackFree(),s=e===null?i:Math.max(0,Math.floor(e)),r=Math.min(i,n,s);return r<=0?{moved:0}:(this.storage[t]=i-r,this.backpack[t]=(this.backpack[t]||0)+r,this.bus?.emit("backpackChanged",{backpack:this.backpack,used:this.getBackpackUsed(),capacity:this.getBackpackCapacity()}),{moved:r})}isSellLocked(t){return this.sellLocks.has(t)}toggleSellLock(t){return me[t]?this.sellLocks.has(t)?(this.sellLocks.delete(t),!1):(this.sellLocks.add(t),!0):!1}setSellLock(t,e){return me[t]?(e?this.sellLocks.add(t):this.sellLocks.delete(t),e):!1}setAllSellLocks(t){for(const e of ge)t?this.sellLocks.add(e.id):this.sellLocks.delete(e.id);return t}getMissingForRecipe(t){if(!t)return[];const e=[];for(const[i,n]of Object.entries(t)){let s=0,r=i;i==="goldCoins"?(s=this.gold,r="金币"):me[i]?(s=this.getAvailableResource(i),r=me[i].name):Xi[i]&&(s=this.materials[i]||0,r=Xi[i].name),s<n&&e.push({key:i,name:r,have:s,need:n,missing:n-s})}return e}canAffordRecipe(t){return t?this.getMissingForRecipe(t).length===0:!1}spendRecipe(t,e="craft"){if(!this.canAffordRecipe(t))return!1;for(const[i,n]of Object.entries(t))if(i==="goldCoins")this.spendGold(n,e);else if(me[i]){const s=Math.min(this.backpack[i]||0,n),r=n-s;s>0&&(this.backpack[i]-=s),r>0&&(this.storage[i]-=r)}else Xi[i]&&(this.materials[i]-=n);return this.bus?.emit("backpackChanged",{backpack:this.backpack,used:this.getBackpackUsed(),capacity:this.getBackpackCapacity()}),!0}sellAllBackpack(t=null,{atMainSell:e=!1}={}){if(!e)return{totalSold:0,totalGold:0,totalStored:0,blocked:"not_at_sell_point"};let i=0,n=0,s=0;const r={};for(const a of ge){const l=this.backpack[a.id]||0;if(l<=0)continue;if(this.backpack[a.id]=0,this.sellLocks.has(a.id)){this.storage[a.id]=(this.storage[a.id]||0)+l,s+=l;continue}const c=l*a.price;i+=l,n+=c,r[a.id]={count:l,gold:c}}return(i>0||s>0)&&(n>0&&this.addGold(n,"sale",t),this.bus?.emit("backpackChanged",{backpack:this.backpack,used:this.getBackpackUsed(),capacity:this.getBackpackCapacity()}),this.bus?.emit("sold",{totalSold:i,totalGold:n,totalStored:s,breakdown:r,worldPos:t})),{totalSold:i,totalGold:n,totalStored:s,breakdown:r}}sellResource(t,e=null,{atMainSell:i=!1}={}){if(!i)return{sold:0,gold:0,blocked:"not_at_sell_point"};const n=me[t];if(!n)return{sold:0,gold:0};const s=this.backpack[t]||0,r=e===null?s:Math.min(s,Math.floor(e));if(r<=0)return{sold:0,gold:0};this.backpack[t]=s-r;const a=r*n.price;return this.addGold(a,"sale"),this.bus?.emit("backpackChanged",{backpack:this.backpack,used:this.getBackpackUsed(),capacity:this.getBackpackCapacity()}),{sold:r,gold:a}}sellStorageResource(t){const e=me[t];if(!e)return{sold:0,gold:0};const i=this.storage[t]||0;if(i<=0)return{sold:0,gold:0};this.storage[t]=0;const n=i*e.price;return this.addGold(n,"sale"),{sold:i,gold:n}}settleDelivery(t,e=null,i="logistics"){if(!t)return{totalSold:0,totalGold:0,totalStored:0};let n=0,s=0,r=0;for(const a of ge){const l=Math.floor(t[a.id]||0);if(!(l<=0)){if(this.sellLocks.has(a.id)){this.storage[a.id]=(this.storage[a.id]||0)+l,r+=l;continue}n+=l,s+=l*a.price}}return(s>0||r>0)&&(s>0&&this.addGold(s,i,e),this.bus?.emit("logisticsSold",{totalSold:n,totalGold:s,totalStored:r,worldPos:e,source:i})),{totalSold:n,totalGold:s,totalStored:r}}refreshOrders(){const t=this.wangwuUnlocked?2:this.unlockedTools.has("iron_pick")?1:0,e=ul.filter(i=>i.tier<=t&&!this.completedOrders.has(i.id));for(;this.orders.length<3;){const i=new Set(this.orders.map(r=>r.templateId)),n=e.filter(r=>!i.has(r.id));if(n.length===0)break;const s=n[0];this.orders.push({uid:this.nextOrderUid++,templateId:s.id,title:s.title,resource:s.resource,amount:s.amount,reward:s.reward,rep:s.rep})}}deliverOrder(t,{atMainSell:e=!1}={}){if(!e)return{ok:!1,reason:"请返回愚公村主售卖点向村长交付订单"};const i=this.orders.findIndex(r=>r.uid===t);if(i<0)return{ok:!1,reason:"订单不存在"};const n=this.orders[i];return this.getAvailableResource(n.resource)<n.amount?{ok:!1,reason:`背包与储物箱中${me[n.resource].name}不足（需 ${n.amount}）`}:(this.consumeAvailableResource(n.resource,n.amount),this.addGold(n.reward,"order"),this.reputation+=n.rep,this.completedOrders.add(n.templateId),this.orders.splice(i,1),this.refreshOrders(),this.bus?.emit("orderCompleted",{order:n}),{ok:!0,order:n})}startSmelt(t,e=4){const i=Jc.find(f=>f.id===t);if(!i)return{ok:!1,reason:"未知烧炼配方"};const n=this.getAvailableResource(i.input),s=this.getAvailableResource("coal");if(n<=0)return{ok:!1,reason:`背包与储物箱中${me[i.input].name}不足`};if(s<=0)return{ok:!1,reason:"燃料不足（需要煤炭）"};const r=s*i.maxPerCoal,a=e===1/0||e===null?n:Math.max(1,Math.floor(e)),l=Math.min(n,r,a),c=Math.ceil(l/i.maxPerCoal);this.consumeAvailableResource(i.input,l),this.consumeAvailableResource("coal",c);const h=this.smeltJobs.find(f=>f.recipeId===i.id);if(h)return h.remaining+=l,h.total+=l,{ok:!0,job:h,count:l,coalNeeded:c};const d={id:`sm_${this.nextSmeltId++}`,recipeId:i.id,output:i.output,remaining:l,total:l,progress:0,secondsPerUnit:i.secondsPerUnit};return this.smeltJobs.push(d),{ok:!0,job:d,count:l,coalNeeded:c}}getFurnaceTier(){return bs[this.furnaceTier]??bs[0]}getFurnaceSpeedMult(){return this.getFurnaceTier().speedMult}upgradeFurnaceSpeed(){const t=bs[this.furnaceTier+1];return t?this.spendGold(t.price,"furnace_speed")?(this.furnaceTier++,{ok:!0,tier:t}):{ok:!1,reason:`金币不足（需 ${t.price} 金）`}:{ok:!1,reason:"熔炉加速已满级"}}updateSmelting(t){if(this.smeltJobs.length===0)return;const e=this.smeltJobs[0];for(e.progress+=t*this.getFurnaceSpeedMult()/e.secondsPerUnit;e.progress>=1&&e.remaining>0;)e.progress-=1,e.remaining-=1,this.addMaterial(e.output,1);e.remaining<=0&&(this.smeltJobs.shift(),this.bus?.emit("smeltCompleted",{output:e.output,total:e.total}))}craftTool(t){const e=Ki[t];return!e||!e.craft?{ok:!1,reason:"该工具无需合成"}:this.unlockedTools.has(t)?(this.toolId=t,this.bus?.emit("toolChanged",{tool:e}),{ok:!0,equippedOnly:!0,tool:e}):this.spendRecipe(e.craft,"craft_tool")?(this.unlockedTools.add(t),this.toolId=t,this.refreshOrders(),this.bus?.emit("toolChanged",{tool:e}),{ok:!0,tool:e}):{ok:!1,reason:`缺少材料：${this.getMissingForRecipe(e.craft).map(n=>`${n.name}×${n.missing}`).join("、")}`}}craftSupply(t){const e=Qc.find(i=>i.id===t);return e?this.spendRecipe(e.cost,"craft_supply")?(this.addMaterial(e.output,e.outputCount),this.bus?.emit("crafted",{recipe:e}),{ok:!0,recipe:e}):{ok:!1,reason:`缺少材料：${this.getMissingForRecipe(e.cost).map(n=>`${n.name}×${n.missing}`).join("、")}`}:{ok:!1,reason:"未知配方"}}craftCartUpgrade(t){const e=ih.find(n=>n.id===t);if(!e)return{ok:!1,reason:"未知矿车升级配方"};if(!this.spendRecipe(e.cost,"upgrade_cart"))return{ok:!1,reason:`缺少材料：${this.getMissingForRecipe(e.cost).map(s=>`${s.name}×${s.missing}`).join("、")}`};this.addMaterial(e.output,1);const i=this.getCartTierSpec(e.toTier);return this.bus?.emit("crafted",{recipe:e,cartUpgrade:!0,tierSpec:i}),{ok:!0,recipe:e,tierSpec:i}}upgradeBackpack(){const t=Vn[this.backpackTier+1];return t?this.spendGold(t.price,"backpack")?(this.backpackTier++,this.bus?.emit("backpackChanged",{backpack:this.backpack,used:this.getBackpackUsed(),capacity:this.getBackpackCapacity()}),{ok:!0,tier:t}):{ok:!1,reason:"金币不足"}:{ok:!1,reason:"背包已满级"}}buyEnchant(t){const e=yr[t];if(!e)return{ok:!1,reason:"未知附魔"};const i=this.enchants[t]||0;if(i>=e.maxLevel)return{ok:!1,reason:"已达最高等级"};const n=e.prices[i];return this.spendGold(n,"enchant")?(this.enchants[t]=i+1,this.bus?.emit("enchantChanged",{enchantId:t,level:i+1}),{ok:!0,level:i+1}):{ok:!1,reason:`金币不足（需 ${n} 金）`}}upgradeDormitory(){const t=dl[this.dormitoryTier+1];return t?this.spendGold(t.price,"dormitory")?(this.dormitoryTier++,this.bus?.emit("dormitoryUpgraded",{tier:t}),{ok:!0,tier:t}):{ok:!1,reason:"金币不足"}:{ok:!1,reason:"宿舍已满级（10人上限）"}}upgradeWorkerBag(){const t=Ei[this.workerBagTier+1];return t?this.spendGold(t.price,"worker_bag")?(this.workerBagTier++,{ok:!0,tier:t}):{ok:!1,reason:"金币不足"}:{ok:!1,reason:"工人背包已满级"}}checkMilestones(t){const e=[];for(const i of["taihang","wangwu"]){const n=t.getMountainProgress(i);for(const s of td){const r=`${i}:${s.pct}`;if(!this.claimedMilestones.has(r)&&(n.percent>=s.pct||s.pct===100&&n.remaining===0)){this.claimedMilestones.add(r);const a=i==="taihang"?s.taihangGold:s.wangwuGold;this.addGold(a,"milestone"),this.reputation+=s.rep;const l={zone:i,pct:s.pct,gold:a,rep:s.rep,label:s.label};e.push(l),this.bus?.emit("milestoneClaimed",l),i==="taihang"&&s.pct>=25&&!this.wangwuUnlocked&&(this.wangwuUnlocked=!0,this.refreshOrders(),this.bus?.emit("wangwuUnlocked",{byMilestone:!0}))}}}return t.mountainRemaining.taihang===0&&t.mountainRemaining.wangwu===0&&!this.victoryAchieved&&(this.victoryAchieved=!0,this.freeBuildMode=!0,this.bus?.emit("victory",{totalGoldEarned:this.totalGoldEarned,totalBlocksMined:this.totalBlocksMined,playTime:this.playTime})),e}serialize(){return{gold:this.gold,totalGoldEarned:this.totalGoldEarned,reputation:this.reputation,backpack:{...this.backpack},storage:{...this.storage},sellLocks:[...this.sellLocks],materials:{...this.materials},smeltJobs:this.smeltJobs.map(t=>({...t})),backpackTier:this.backpackTier,toolId:this.toolId,unlockedTools:[...this.unlockedTools],enchants:{...this.enchants},dormitoryTier:this.dormitoryTier,workerBagTier:this.workerBagTier,furnaceTier:this.furnaceTier,wangwuUnlocked:this.wangwuUnlocked,claimedMilestones:[...this.claimedMilestones],totalBlocksMined:this.totalBlocksMined,playTime:this.playTime,victoryAchieved:this.victoryAchieved,freeBuildMode:this.freeBuildMode,orders:this.orders.map(t=>({...t})),completedOrders:[...this.completedOrders],nextOrderUid:this.nextOrderUid}}deserialize(t){if(!t||typeof t!="object")return!1;this.reset(),this.gold=Math.max(0,Math.floor(t.gold||0)),this.totalGoldEarned=Math.max(this.gold,Math.floor(t.totalGoldEarned||0)),this.reputation=Math.max(0,Math.floor(t.reputation||0));for(const e of ge)this.backpack[e.id]=Math.max(0,Math.floor(t.backpack?.[e.id]||0)),this.storage[e.id]=Math.max(0,Math.floor(t.storage?.[e.id]||0));this.sellLocks=new Set(Array.isArray(t.sellLocks)?t.sellLocks.filter(e=>!!me[e]):[]);for(const e of Va)this.materials[e.id]=Math.max(0,Math.floor(t.materials?.[e.id]||0));Array.isArray(t.smeltJobs)&&(this.smeltJobs=t.smeltJobs.slice(0,16).map(e=>({...e}))),this.backpackTier=Math.max(0,Math.min(Vn.length-1,Math.floor(t.backpackTier||0))),this.unlockedTools=new Set(["hand",...Array.isArray(t.unlockedTools)?t.unlockedTools:[]]),this.toolId=this.unlockedTools.has(t.toolId)?t.toolId:"hand";for(const e of Object.keys(yr))this.enchants[e]=Math.max(0,Math.min(yr[e].maxLevel,Math.floor(t.enchants?.[e]||0)));if(this.dormitoryTier=Math.max(0,Math.min(dl.length-1,Math.floor(t.dormitoryTier||0))),this.workerBagTier=Math.max(0,Math.min(Ei.length-1,Math.floor(t.workerBagTier||0))),this.furnaceTier=Math.max(0,Math.min(bs.length-1,Math.floor(t.furnaceTier||0))),this.wangwuUnlocked=!!t.wangwuUnlocked,this.claimedMilestones=new Set(Array.isArray(t.claimedMilestones)?t.claimedMilestones:[]),this.totalBlocksMined=Math.max(0,Math.floor(t.totalBlocksMined||0)),this.playTime=Math.max(0,Number(t.playTime)||0),this.victoryAchieved=!!t.victoryAchieved,this.freeBuildMode=!!t.freeBuildMode,this.completedOrders=new Set(Array.isArray(t.completedOrders)?t.completedOrders:[]),Array.isArray(t.orders)){const e=new Map(ul.map(i=>[i.id,i]));this.orders=t.orders.filter(i=>i&&!this.completedOrders.has(i.templateId)).map(i=>{const n=e.get(i.templateId);return n?{...i,title:n.title,resource:n.resource,amount:n.amount,reward:n.reward,rep:n.rep}:{...i}}),this.nextOrderUid=Math.max(this.orders.length+1,Math.floor(t.nextOrderUid||1)),this.refreshOrders()}else this.refreshOrders();return!0}}const si=5.5,hd=60;class dd{constructor(t,e,i,n){this.world=t,this.economy=e,this.drops=i,this.bus=n,this.activeTarget=null,this.activeUsingTool=!0,this.progress=0,this.warningCooldown=0,this.overflowWarningCooldown=0}getEffectiveTool(t=!0){return t?this.economy.getTool():Ki.hand}getToolPower(t=!0){return this.getEffectiveTool(t).power}getBreakDuration(t,e=!1,i=!0){if(e)return .15;const n=this.getEffectiveTool(i),s=i&&this.economy.enchants.efficiency||0,r=n.stoneTime*(t.hardness??1)*.85**s;return Math.max(.08,r)}validateTarget(t,e,i,n=null,s=si,r=!0){if(!this.world.inBounds(t,e,i))return{ok:!1,code:"bounds"};const a=this.world.getBlock(t,e,i);if(a===z.AIR)return{ok:!1,code:"air"};const l=this.world.registry.get(a);if(!l||!l.mineable||this.world.isProtected(t,e,i))return{ok:!1,code:"protected",name:l?.name};const c=this.world.isPlayerBuild(t,e,i),h=this.world.getMountainZone(t,e,i);if(h==="wangwu"&&!this.economy.wangwuUnlocked)return{ok:!1,code:"wangwu_locked",message:"王屋山施工区未开放（太行山达 25% 或向村长购买许可解锁）"};if(n){const f=Math.hypot(t+.5-n.x,e+.5-(n.y+1.1),i+.5-n.z);if(f>s)return{ok:!1,code:"too_far",distance:f}}const d=this.getToolPower(r);if(!c&&(l.minPower??0)>d){const f=this.economy.getTool(),p=!r&&f.power>=(l.minPower??0);return{ok:!1,code:"too_hard",needToolSwitch:p,message:p?`${l.name}（切换到${f.name}开采）`:`${l.name}硬度太高（需破岩 Lv.${l.minPower}，当前 Lv.${d} · 请手搓更强镐具）`}}return{ok:!0,id:a,def:l,zone:h,isPlayerBuild:c}}getRangeTargets(t,e,i=!0){if(!t)return[];const n=this.validateTarget(t.x,t.y,t.z,e,si,i);if(!n.ok)return[];const s=[{x:t.x,y:t.y,z:t.z,...n}],r=i&&this.economy.enchants.range||0;if(r<=0||n.isPlayerBuild)return s;const a=t.normal??{x:0,y:0,z:1},l=-Math.sign(a.x||0),c=-Math.sign(a.y||0),h=-Math.sign(a.z||0);let d=[];Math.abs(a.y)>.5?d=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,c||-1,0],[2,0,0],[-2,0,0],[0,0,2],[0,0,-2],[1,c||-1,0],[-1,c||-1,0],[0,c||-1,1],[0,c||-1,-1]]:Math.abs(a.x)>.5?d=[[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[0,1,1],[0,1,-1],[0,-1,1],[0,-1,-1],[l||-1,0,0],[0,2,0],[0,-2,0],[0,0,2],[0,0,-2],[l||-1,1,0],[l||-1,-1,0],[l||-1,0,1],[l||-1,0,-1]]:d=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[0,0,h||-1],[2,0,0],[-2,0,0],[0,2,0],[0,-2,0],[1,0,h||-1],[-1,0,h||-1],[0,1,h||-1],[0,-1,h||-1]];const f=Math.min(9,Math.max(0,Math.floor(r)));for(const[p,g,_]of d){if(s.length>=1+f)break;const m=t.x+p,u=t.y+g,y=t.z+_,v=this.validateTarget(m,u,y,e,si+1.8,i);v.ok&&!v.isPlayerBuild&&s.push({x:m,y:u,z:y,...v})}return s}harvestTargets(t,{rng:e=Math.random,usingTool:i=!0}={}){const n=[],s=i&&this.economy.enchants.fortune||0;let r=!1;for(const a of t){const l=this.world.getBlock(a.x,a.y,a.z);if(l===z.AIR)continue;const c=this.world.registry.get(l);if(!c||!c.mineable||this.world.isProtected(a.x,a.y,a.z))continue;const h=this.world.isPlayerBuild(a.x,a.y,a.z),d=this.world.isTargetMountain(a.x,a.y,a.z);this.world.setBlock(a.x,a.y,a.z,z.AIR),d&&this.world.collapseFloatingAround(a.x,a.y,a.z,18);let f=0,p=0;if(c.dropResource){const g=h?1:c.dropAmount??1;let _=0;!h&&c.isOre&&s>0&&e()<s*.28&&(_+=1+(s>=3&&e()<.35?1:0));const m=g+_,u=this.economy.addResource(c.dropResource,m);f=u.added,u.overflow>0&&this.drops&&(this.drops.spawn(c.dropResource,u.overflow,a.x+.5,a.y+.45,a.z+.5),p=u.overflow,r=!0)}h||d&&this.economy.totalBlocksMined++,n.push({x:a.x,y:a.y,z:a.z,blockId:l,resource:c.dropResource,added:f,dropped:p})}return n.length>0&&(this.economy.checkMilestones(this.world),this.bus?.emit("blocksMined",{blocks:n,source:"player"})),r&&this.overflowWarningCooldown<=0&&(this.overflowWarningCooldown=hd,this.bus?.emit("warning",{code:"backpack_overflow",message:"背包已满！请去售卖点"})),n}update(t,{isMining:e,hit:i,playerPos:n,usingTool:s=!0}){if(this.warningCooldown=Math.max(0,this.warningCooldown-t),this.overflowWarningCooldown=Math.max(0,this.overflowWarningCooldown-t),!e||!i)return this.progress=0,this.activeTarget=null,{mining:!1,progress:0};const r=this.validateTarget(i.x,i.y,i.z,n,si,s);if(!r.ok)return this.progress=0,this.activeTarget=null,(r.code==="too_hard"||r.code==="wangwu_locked")&&this.warningCooldown<=0&&(this.warningCooldown=2,this.bus?.emit("warning",{code:r.code,message:r.message})),{mining:!1,progress:0,blocked:r.code};this.activeTarget&&this.activeUsingTool===s&&this.activeTarget.x===i.x&&this.activeTarget.y===i.y&&this.activeTarget.z===i.z||(this.activeTarget={x:i.x,y:i.y,z:i.z,normal:i.normal},this.activeUsingTool=s,this.progress=0);const l=this.getBreakDuration(r.def,r.isPlayerBuild,s);if(this.progress+=t/l,this.progress>=1){const c=this.getRangeTargets(i,n,s);return this.harvestTargets(c,{usingTool:s}),this.progress=0,this.activeTarget=null,{mining:!0,progress:0,broke:!0,blockId:r.id}}return{mining:!0,progress:this.progress,target:this.activeTarget,blockId:r.id}}}const _l=[{dx:0,dz:-1},{dx:1,dz:0},{dx:0,dz:1},{dx:-1,dz:0}],le=(o,t)=>`${Math.floor(o)},${Math.floor(t)}`,ud=new Map(ih.map(o=>{const t={...o.cost};return delete t[o.input],[o.fromTier,{cost:t,tier:ze[o.toTier]}]}));class fd{constructor(t,e,i){this.world=t,this.economy=e,this.bus=i,this.stations=new Map,this.rails=new Map,this.railTopologyListeners=new Set,this.minecarts=[],this.nextStationId=1,this.nextCartId=1,this.bottleneckNoticeTimer=0}reset(){const t=this.rails.size>0;this._clearState(),t&&this._notifyRailTopologyChanged(null)}setupStarterDemoLine(){if(this.stations.size>0||this.rails.size>0||this.minecarts.length>0)return!1;const t=97,e=5,i=139,n=90,s=132,r=104,a=this.world.landmarks.mainSellBounds.minZ-1;this.addTempSellPoint(t,e,i,{name:"中转站 #1（枢纽）"});for(let l=i+1;l<=a;l++)this.addRail(t,e,l,!1);this.addTempSellPoint(n,e,s,{name:"中转站 #2（西山支线）"});for(let l=n+1;l<=t;l++)this.addRail(l,e,s,!1);for(let l=s+1;l<i;l++)this.addRail(t,e,l,!1);this.addTempSellPoint(r,e,i,{name:"中转站 #3（东山支线）"});for(let l=t+1;l<r;l++)this.addRail(l,e,i,!1);return this.deployMinecartOnRail(t,i+2,0),this.deployMinecartOnRail(n+3,s,0),this.deployMinecartOnRail(r-2,i,0),!0}_clearState(){this.stations.clear(),this.rails.clear(),this.minecarts=[],this.nextStationId=1,this.nextCartId=1}onRailTopologyChange(t){return this.railTopologyListeners.add(t),()=>this.railTopologyListeners.delete(t)}_notifyRailTopologyChanged(t){for(const e of this.railTopologyListeners)e(t)}isMainSellTile(t,e){const i=this.world.landmarks.mainSellBounds;return t>=i.minX&&t<=i.maxX&&e>=i.minZ&&e<=i.maxZ}isAdjacentToMainSell(t,e){const i=this.world.landmarks.mainSellBounds;return t>=i.minX-1&&t<=i.maxX+1&&e>=i.minZ-1&&e<=i.maxZ+1&&(t<i.minX||t>i.maxX||e<i.minZ||e>i.maxZ)&&(t>=i.minX&&t<=i.maxX||e>=i.minZ&&e<=i.maxZ)}getStationCapacity(t=null){const e=Math.max(0,Math.min(hn.length-1,Math.floor(t?.capTier??0)));return(hn[e]??hn[0]).capacity}upgradeStationCapacity(t){const e=this.stations.get(t);if(!e)return{ok:!1,reason:"中转站不存在"};const i=Math.max(0,Math.min(hn.length-1,Math.floor(e.capTier??0))),n=hn[i+1];return n?this.economy.spendGold(n.price,"station_cap")?(e.capTier=i+1,e.full=this.getStationUsed(e)>=this.getStationCapacity(e),this.bus?.emit("logisticsChanged",{}),{ok:!0,station:e,tier:n}):{ok:!1,reason:`金币不足（需 ${n.price} 金）`}:{ok:!1,reason:"该中转站容量已满级"}}getStationUsed(t){return se(t.inventory)}addTempSellPoint(t,e,i,{name:n=null}={}){const s=Math.floor(t),r=Math.floor(e),a=Math.floor(i),l=`ts_${this.nextStationId++}`,c=s>=128?"wangwu":"taihang",h={id:l,name:n??`中转站 #${this.nextStationId-1}`,x:s,y:r,z:a,zone:c,capTier:0,inventory:Xe(),full:!1,connected:!1,distToMain:1/0,nextHop:null},d=!!this.getStationAt(s,a);return this.stations.set(l,h),this.world.addProtectedFlag(s,r-1,a),this.refreshConnectivity(),d||this._notifyRailTopologyChanged({x:s,z:a,neighborsChanged:!0}),this.bus?.emit("logisticsChanged",{}),h}removeTempSellPoint(t){const e=this.stations.get(t);if(!e)return null;this.stations.delete(t),this.world.removeProtectedFlag(e.x,e.y-1,e.z);for(const i of this.minecarts)(i.stationId===t||i.targetStationId===t)&&(i.stationId===t&&(i.stationId=null),i.targetStationId===t&&(i.targetStationId=null),i.path=[],i.status="blocked",i.reason="绑定的中转站已拆除");return this.refreshConnectivity(),this.getStationAt(e.x,e.z)||this._notifyRailTopologyChanged({x:e.x,z:e.z,neighborsChanged:!0}),this.bus?.emit("logisticsChanged",{}),e}getStationAt(t,e){const i=Math.floor(t),n=Math.floor(e);for(const s of this.stations.values())if(s.x===i&&s.z===n)return s;return null}addRail(t,e,i,n=!1){const s=Math.floor(t),r=Math.floor(e),a=Math.floor(i),l=le(s,a),c=this.rails.get(l),h={x:s,y:r,z:a,powered:!!n};return c?.y===h.y&&c.powered===h.powered?c:(this.rails.set(l,h),this.world.addProtectedFlag(s,r-1,a),this.refreshConnectivity(),this._notifyRailTopologyChanged({x:s,z:a,neighborsChanged:!c}),this.bus?.emit("logisticsChanged",{}),h)}removeRail(t,e){const i=le(t,e),n=this.rails.get(i);return n?(this.rails.delete(i),this.world.removeProtectedFlag(n.x,n.y-1,n.z),this.refreshConnectivity(),this._notifyRailTopologyChanged({x:n.x,z:n.z,neighborsChanged:!0}),this.bus?.emit("logisticsChanged",{}),n):null}findRailPath(t,e,i){const n=Math.floor(t),s=Math.floor(e),r=le(n,s),a=this.isMainSellTile(n,s),l=i==="main_sell",c=l?null:le(i.x,i.z),h=(m,u)=>{const y=le(m,u),v=this.rails.get(y);if(v)return v.y;const x=this.getStationAt(m,u);return x?x.y:this.isMainSellTile(m,u)?this.world.landmarks.mainSellCenter.y:null},d=(m,u)=>l?this.isMainSellTile(m,u):le(m,u)===c,f=[{x:n,z:s}],p=new Set([r]),g=new Map;let _=0;for(;f.length>0&&_++<4e3;){const m=f.shift();if(le(m.x,m.z)!==r&&d(m.x,m.z)){const v=[];let x=m;for(;x;){const E=h(x.x,x.z)??this.world.landmarks.mainSellCenter.y;v.push({x:x.x,y:E,z:x.z}),x=g.get(le(x.x,x.z))??null}return v.reverse(),v.length>=2?v:null}const y=h(m.x,m.z);if(y!==null)for(const{dx:v,dz:x}of _l){const E=m.x+v,w=m.z+x,S=le(E,w);if(p.has(S)||!(d(E,w)||this.rails.has(S)||a&&this.isMainSellTile(E,w)))continue;const M=h(E,w);M===null||Math.abs(M-y)>1||(p.add(S),g.set(S,m),f.push({x:E,z:w}))}}return null}getDirectRailEndpointsFrom(t,e){const i=Math.floor(t),n=Math.floor(e),s=le(i,n),r=(g,_)=>{const m=le(g,_),u=this.rails.get(m);if(u)return u.y;const y=this.getStationAt(g,_);return y?y.y:this.isMainSellTile(g,_)?this.world.landmarks.mainSellCenter.y:null},a=r(i,n),l={reachesMain:!1,mainDist:1/0,stations:new Map};if(a===null)return l;const c=this.isMainSellTile(i,n);c&&(l.reachesMain=!0,l.mainDist=0);const h=this.getStationAt(i,n);h&&l.stations.set(h.id,0);const d=[{x:i,z:n,y:a,dist:0}],f=new Set([s]);let p=0;for(;d.length>0&&p++<4e3;){const g=d.shift();for(const{dx:_,dz:m}of _l){const u=g.x+_,y=g.z+m,v=le(u,y);if(f.has(v))continue;const x=r(u,y);if(x===null||Math.abs(x-g.y)>1)continue;const E=g.dist+1;if(this.isMainSellTile(u,y)){l.reachesMain=!0,E<l.mainDist&&(l.mainDist=E),f.add(v),c&&d.push({x:u,z:y,y:x,dist:E});continue}const w=this.getStationAt(u,y);if(w){const S=l.stations.get(w.id)??1/0;E<S&&l.stations.set(w.id,E),f.add(v);continue}this.rails.has(v)&&(f.add(v),d.push({x:u,z:y,y:x,dist:E}))}}return l}refreshConnectivity(){const t=new Map;for(const r of this.stations.values()){const a=this.getDirectRailEndpointsFrom(r.x,r.z);a.stations.delete(r.id),t.set(r.id,a),r.distToMain=1/0,r.connected=!1,r.nextHop=null,r.downstreamRoutes=new Map}const e=new Map,i=new Map,n=[];for(const[r,a]of t)a.reachesMain&&(e.set(r,a.mainDist),i.set(r,{kind:"main_sell"}),n.push({id:r,d:a.mainDist}));const s=new Set;for(;n.length>0;){let r=0;for(let c=1;c<n.length;c++)n[c].d<n[r].d&&(r=c);const a=n.splice(r,1)[0];if(s.has(a.id))continue;s.add(a.id);const l=t.get(a.id);if(l)for(const[c,h]of l.stations){if(s.has(c))continue;const d=a.d+h,f=e.get(c)??1/0;d<f&&(e.set(c,d),i.set(c,{kind:"temp_sell",stationId:a.id}),n.push({id:c,d}))}}for(const r of this.stations.values()){const a=e.get(r.id)??1/0;r.distToMain=a,r.connected=Number.isFinite(a),r.nextHop=r.connected?i.get(r.id)??null:null}}pickRouteForRail(t,e){const i=this.getDirectRailEndpointsFrom(t,e);let n=null,s=1/0;for(const[l,c]of i.stations){const h=this.stations.get(l);if(!(!h||!h.connected)){if(i.reachesMain){const f=(h.nextHop?.kind==="main_sell"?0:1e3)+c;f<s&&(s=f,n={station:h,targetStation:null,connected:!0})}for(const[d]of i.stations){if(d===l)continue;const f=this.stations.get(d);if(!f||!f.connected||f.distToMain>=h.distToMain)continue;const g=(h.nextHop?.kind==="temp_sell"&&h.nextHop.stationId===f.id?0:500)+c+f.distToMain*.01;g<s&&(s=g,n={station:h,targetStation:f,connected:!0})}}}if(n)return n;let r=null,a=1/0;for(const[l,c]of i.stations)c<a&&(a=c,r=this.stations.get(l)??null);return r?{station:r,targetStation:null,connected:!1}:null}findConnectedStationFromRail(t,e){return this.pickRouteForRail(t,e)?.station??null}getCartCapacity(t=null){const e=Math.max(0,Math.min(ze.length-1,Math.floor(t?.tier??0)));return(ze[e]??ze[0]).capacity}getCartVisualPos(t){if(!t)return{x:0,y:5,z:0,yaw:0};const e=this.stations.get(t.stationId),i=t.path;let n;if(e&&t.status==="waiting_load"){n=this._resolveDownstreamTarget(e,t.targetStationId)?.path[1];const r=i.at(-1);!n&&r?.x===e.x&&r.z===e.z&&(n=i.at(-2))}else e&&(t.status==="loading"||t.status==="outbound"&&t.pathIndex===0)?i[0]?.x===e.x&&i[0].z===e.z&&(n=i[1]):e&&t.status==="returning"&&t.pathIndex===i.length-2&&(n=i[t.pathIndex]);const s=n&&this.rails.get(le(n.x,n.z));return s?{x:s.x+.5,y:s.y,z:s.z+.5,yaw:Math.atan2(s.x-e.x,s.z-e.z)}:{x:t.x,y:t.y,z:t.z,yaw:t.yaw}}deployMinecartOnRail(t,e,i=0){if(this.minecarts.length>=ls)return{ok:!1,reason:`矿车数量已达上限（${ls} 辆）`};const n=Math.floor(t),s=Math.floor(e),r=this.rails.get(le(n,s));if(!r)return{ok:!1,reason:"请瞄准已铺设的铁轨放置矿车"};const a=this.pickRouteForRail(n,s),l=a?.station??null;return{ok:!0,cart:this._createCart(r,i,l,a?.targetStation?.id,l?"returning":"blocked",l?this.findRailPath(n,s,l)??[]:[]),connected:!!a?.connected}}getDispatchIssue(t){return t?t.connected?this.minecarts.length>=ls?`矿车数量已达上限（${ls} 辆）`:this.economy.getBestMinecartTierInInventory()?"":"背包没有矿车，可在制作页打造":"请先铺轨连通主售卖点":"中转站不存在"}dispatchStationCart(t){const e=this.stations.get(t),i=this.getDispatchIssue(e);if(i)return{ok:!1,reason:i};const n=this.economy.getBestMinecartTierInInventory();return this.economy.consumeMaterial(n.materialId),{ok:!0,cart:this._createCart(e,n.tier,e,e.nextHop.stationId,"waiting_load",[]),label:`${n.spec.name}已在本站等候装货`}}_createCart(t,e,i,n,s,r){const a={id:`cart_${this.nextCartId++}`,tier:Math.max(0,Math.min(ze.length-1,Math.floor(e||0))),stationId:i?.id??null,targetStationId:n??null,status:s,reason:i?"":"该轨道尚未连通中转站",recallAfterDelivery:!1,cargo:Xe(),x:t.x+.5,y:t.y,z:t.z+.5,yaw:0,path:r,pathIndex:0,segmentProgress:0,actionTimer:0};return this.minecarts.push(a),this.bus?.emit("logisticsChanged",{}),a}getCartUpgrade(t){return ud.get(t.tier??0)}upgradeStationCart(t,e){const i=this.minecarts.find(s=>s.id===e&&s.stationId===t);if(!i)return{ok:!1,reason:"本站找不到这辆矿车"};const n=this.getCartUpgrade(i);return n?this.economy.spendRecipe(n.cost,"upgrade_cart")?(i.tier=n.tier.level,this.bus?.emit("logisticsChanged",{}),{ok:!0,label:`已升级为${n.tier.name}（${n.tier.capacity} 格）`}):{ok:!1,reason:"升级材料不足"}:{ok:!1,reason:"矿车已满级"}}recallStationCart(t,e,i,n){const s=this.minecarts.find(r=>r.id===e&&r.stationId===t);return s?se(s.cargo)===0||s.status==="blocked"&&i?this.reclaimMinecart(s.id,n):(s.recallAfterDelivery=!0,{ok:!0,label:"送完本趟货后，矿车将自动收回随身栏"}):{ok:!1,reason:"本站找不到这辆矿车"}}reclaimMinecart(t,e){const i=this.removeMinecart(t);if(!i)return{ok:!1,reason:"回收失败"};const n=this.economy.getCartTierSpec(i.tier??0);this.economy.addMaterial(n.materialId,1);const s=Object.entries(i.cargo).filter(([,r])=>r>0);return s.forEach(([r,a],l)=>{const c=l/Math.max(1,s.length)*Math.PI*2+.4,h=2.4+l%3*.7;e.spawn(r,a,i.x+Math.cos(c)*.35,i.y+.6,i.z+Math.sin(c)*.35,{vx:Math.cos(c)*h,vy:3.1,vz:Math.sin(c)*h,pickupDelay:.65})}),{ok:!0,label:s.length>0?`${n.name}（已收回随身栏，车内矿物已散落地面）`:`${n.name}（已收回随身栏）`}}removeMinecart(t){const e=this.minecarts.findIndex(n=>n.id===t);if(e<0)return null;const[i]=this.minecarts.splice(e,1);return this.bus?.emit("logisticsChanged",{}),i}findNearestSellTarget(t,e){const i=this.world.landmarks.mainSellCenter,n=Math.hypot(i.x+.5-t,i.z+.5-e),s={kind:"main_sell",x:i.x+.5,z:i.z+.5,dist:n,station:null};let r=null;for(const a of this.stations.values()){if(this.getStationUsed(a)>=this.getStationCapacity(a))continue;const l=Math.hypot(a.x+.5-t,a.z+.5-e);(!r||l<r.dist)&&(r={kind:"temp_sell",x:a.x+.5,z:a.z+.5,dist:l,station:a})}return r&&(r.dist<=n*1.5||n>16)?r:s}depositBagToStation(t,e){const i=this.stations.get(t);if(!i)return{moved:0,full:!0};const n=this.getStationCapacity(i);let s=Math.max(0,n-this.getStationUsed(i)),r=0;for(const a of ge){if(s<=0)break;const l=e[a.id]||0;if(l<=0)continue;const c=Math.min(l,s);e[a.id]=l-c,i.inventory[a.id]=(i.inventory[a.id]||0)+c,s-=c,r+=c}return i.full=this.getStationUsed(i)>=n,{moved:r,full:i.full}}depositBagToNearbyTempSell(t,e,i,n){let s=null,r=i;for(const l of this.stations.values()){if(this.getStationUsed(l)>=this.getStationCapacity(l))continue;const c=Math.hypot(l.x+.5-t,l.z+.5-e);c<=r&&(r=c,s=l)}return s?{...this.depositBagToStation(s.id,n),station:s}:{moved:0,station:null}}depositPlayerBackpackToStation(t,{respectLocks:e=!1}={}){const i=this.stations.get(t);if(!i)return{moved:0,full:!0};const n=this.getStationCapacity(i);let s=Math.max(0,n-this.getStationUsed(i)),r=0;for(const a of ge){if(s<=0)break;if(e&&this.economy.isSellLocked(a.id))continue;const l=this.economy.backpack[a.id]||0;if(l<=0)continue;const c=Math.min(l,s);this.economy.backpack[a.id]=l-c,i.inventory[a.id]=(i.inventory[a.id]||0)+c,s-=c,r+=c}return i.full=this.getStationUsed(i)>=n,r>0&&this.bus?.emit("backpackChanged",{backpack:this.economy.backpack,used:this.economy.getBackpackUsed(),capacity:this.economy.getBackpackCapacity()}),{moved:r,full:i.full}}withdrawFromStationToBackpack(t){const e=this.stations.get(t);if(!e)return{moved:0};let i=0;for(const n of ge){const s=this.economy.getBackpackFree();if(s<=0)break;const r=e.inventory[n.id]||0;if(r<=0)continue;const a=Math.min(r,s);e.inventory[n.id]=r-a,this.economy.addResource(n.id,a),i+=a}return e.full=this.getStationUsed(e)>=this.getStationCapacity(e),{moved:i}}_isNodeStillValid(t,e,i=null){return t?this.isMainSellTile(t.x,t.z)||e&&t.x===e.x&&t.z===e.z||i&&t.x===i.x&&t.z===i.z?!0:this.rails.has(le(t.x,t.z)):!1}_resolveDownstreamTarget(t,e=null){if(!t||!t.connected)return null;if(t.downstreamRoutes.has(e))return t.downstreamRoutes.get(e);const i=this._findDownstreamRoute(t,e);return t.downstreamRoutes.set(e,i),i}_findDownstreamRoute(t,e){if(e){const i=this.stations.get(e);if(i&&i.connected&&i.distToMain<t.distToMain){const n=this.findRailPath(t.x,t.z,{x:i.x,z:i.z});if(n)return{kind:"temp_sell",station:i,path:n}}}if(t.nextHop?.kind==="main_sell"){const i=this.findRailPath(t.x,t.z,"main_sell");if(i)return{kind:"main_sell",station:null,path:i}}if(t.nextHop?.kind==="temp_sell"){const i=this.stations.get(t.nextHop.stationId);if(i&&i.connected&&i.distToMain<t.distToMain){const n=this.findRailPath(t.x,t.z,{x:i.x,z:i.z});if(n)return{kind:"temp_sell",station:i,path:n}}}return null}update(t){let e=!1;for(const r of this.stations.values())r.full=this.getStationUsed(r)>=this.getStationCapacity(r),r.full&&(e=!0);const i=new Map,n=new Map;for(const r of this.minecarts)if(r.status==="outbound"){const a=r.path[r.pathIndex];a&&i.set(le(a.x,a.z),r.id)}else if(r.status==="returning"){const a=r.path[r.pathIndex];a&&n.set(le(a.x,a.z),r.id)}const s=[];for(const r of this.minecarts){let a=r.stationId?this.stations.get(r.stationId):null,l=r.targetStationId?this.stations.get(r.targetStationId):null;if(!a){const c=this.pickRouteForRail(Math.floor(r.x),Math.floor(r.z));c?.station&&(a=c.station,l=c.targetStation,r.stationId=a.id,r.targetStationId=l?.id??null)}if(r.status==="blocked"){const c=se(r.cargo),h=Math.floor(r.x),d=Math.floor(r.z);if(c>0){if(this.isMainSellTile(h,d)){r.targetStationId=null,r.status="unloading",r.actionTimer=.2,r.reason="";continue}if(l&&h===l.x&&d===l.z){r.status="unloading",r.actionTimer=.2,r.reason="";continue}let f=null;if(l&&l.connected&&(!a||l.distToMain<a.distToMain)&&(f=this.findRailPath(h,d,{x:l.x,z:l.z})),!f){const p=this.findRailPath(h,d,"main_sell");if(p)f=p,r.targetStationId=null,l=null;else if(a){const g=this._resolveDownstreamTarget(a);if(g&&g.kind==="temp_sell"){const _=this.findRailPath(h,d,{x:g.station.x,z:g.station.z});_&&(f=_,r.targetStationId=g.station.id,l=g.station)}}}f&&(r.path=f,r.pathIndex=0,r.segmentProgress=0,r.status="outbound",r.reason="")}else if(a)if(h===a.x&&d===a.z)r.status="waiting_load",r.reason="";else{const f=this.findRailPath(h,d,{x:a.x,z:a.z});f&&(r.path=f,r.pathIndex=0,r.segmentProgress=0,r.status="returning",r.reason="")}continue}if(!a){r.status="blocked",r.reason="轨道未连通中转站";continue}if(r.status==="waiting_load"){if(r.x=a.x+.5,r.y=a.y,r.z=a.z+.5,r.waitTimer=0,r.boostTimer=0,this.getStationUsed(a)<=0){r.reason="等待装货";continue}const c=this._resolveDownstreamTarget(a,r.targetStationId);if(!c){r.reason="轨道尚未连通至主售卖点（孤立环路不发车）";continue}if(c.kind==="temp_sell"&&this.getStationUsed(c.station)>=this.getStationCapacity(c.station)){r.reason=`等待下游「${c.station.name}」腾出仓位`;continue}r.targetStationId=c.kind==="temp_sell"?c.station.id:null,r.path=c.path,r.pathIndex=0,r.segmentProgress=0,r.actionTimer=.85,r.status="loading",r.reason="";continue}if(r.status==="loading"){if(r.actionTimer-=t,r.actionTimer>0)continue;const c=this.getCartCapacity(r);let h=Math.max(0,c-se(r.cargo));for(let d=ge.length-1;d>=0&&!(h<=0);d--){const f=ge[d],p=a.inventory[f.id]||0;if(p<=0)continue;const g=Math.min(p,h);a.inventory[f.id]=p-g,r.cargo[f.id]=(r.cargo[f.id]||0)+g,h-=g}a.full=this.getStationUsed(a)>=this.getStationCapacity(a),r.status=se(r.cargo)>0?"outbound":"waiting_load";continue}if(r.status==="outbound"||r.status==="returning"){const c=r.path[r.pathIndex],h=r.path[r.pathIndex+1];if(!h){r.status==="outbound"?(r.status="unloading",r.actionTimer=.7):r.status="waiting_load";continue}if(!this._isNodeStillValid(c,a,l)||!this._isNodeStillValid(h,a,l)){r.status="blocked",r.reason="轨道中断（货物已保留）";continue}const d=le(h.x,h.z),f=le(c.x,c.z),p=this.isMainSellTile(h.x,h.z)||h.x===a.x&&h.z===a.z||l&&h.x===l.x&&h.z===l.z,g=r.status==="outbound"?i:n,_=g.get(d);if(!p&&d!==f&&_&&_!==r.id&&r.segmentProgress>.72&&(r.waitTimer=(r.waitTimer||0)+t,r.waitTimer<1.5)){r.reason="等待同向前车通过";continue}r.waitTimer=0,r.reason="",(this.rails.get(f)??this.rails.get(d))?.powered?r.boostTimer=2.6:(r.boostTimer||0)>0&&(r.boostTimer=Math.max(0,r.boostTimer-t));const y=3.5+5*(r.boostTimer>1?1:Math.max(0,(r.boostTimer||0)/1));if(r.segmentProgress+=t*y,r.segmentProgress>=1)r.segmentProgress=0,r.pathIndex++,g.get(f)===r.id&&g.delete(f),g.set(d,r.id),r.x=h.x+.5,r.y=h.y,r.z=h.z+.5,r.pathIndex>=r.path.length-1&&(r.status==="outbound"?(r.status="unloading",r.actionTimer=.7):r.status="waiting_load");else{const v=r.segmentProgress;r.x=c.x+.5+(h.x-c.x)*v,r.y=c.y+(h.y-c.y)*v,r.z=c.z+.5+(h.z-c.z)*v,r.yaw=Math.atan2(h.x-c.x,h.z-c.z)}continue}if(r.status==="unloading"){if(r.actionTimer-=t,r.actionTimer>0)continue;if(r.targetStationId){const h=this.stations.get(r.targetStationId);if(!h||!h.connected||h.distToMain>=a.distToMain){r.status="blocked",r.reason="下游中转站路线失效（货物已保留）";continue}const d=this.depositBagToStation(h.id,r.cargo);if(se(r.cargo)>0){r.actionTimer=.35,r.reason=`下游「${h.name}」已满，等待卸货`;continue}d.moved>0&&this.bus?.emit("relayTransferred",{fromId:a.id,toId:h.id,moved:d.moved})}else{const h={...r.cargo};r.cargo=Xe();const d=this.world.landmarks.mainSellCenter;this.economy.settleDelivery(h,{x:d.x+.5,y:d.y+1.8,z:d.z+.5},"minecart")}if(r.recallAfterDelivery){s.push(r.id);continue}const c=this.findRailPath(Math.floor(r.x),Math.floor(r.z),{x:a.x,z:a.z});c?(r.path=c,r.pathIndex=0,r.segmentProgress=0,r.status="returning",r.reason=""):(r.status="blocked",r.reason="返程轨道中断")}}for(const r of s){const a=this.reclaimMinecart(r);a.ok&&this.bus?.emit("cartRecalled",a)}this.bottleneckNoticeTimer=Math.max(0,this.bottleneckNoticeTimer-t),e&&this.bottleneckNoticeTimer<=0&&(this.bottleneckNoticeTimer=15,this.bus?.emit("bottleneck",{code:"station_full",message:"有中转站已满仓！请铺通铁轨连通主售卖点，或增加矿车 / 动力铁轨"}))}getSummary(){let t=0,e=0,i=0,n=0,s=0;for(const r of this.stations.values())t+=this.getStationUsed(r),e+=this.getStationCapacity(r),r.full&&i++,r.connected&&n++;for(const r of this.minecarts)r.status==="blocked"&&s++;return{stationCount:this.stations.size,connectedStations:n,railCount:this.rails.size,cartCount:this.minecarts.length,totalStored:t,totalCap:e,fullCount:i,blockedCarts:s}}serialize(){return{nextStationId:this.nextStationId,nextCartId:this.nextCartId,stations:[...this.stations.values()].map(t=>({id:t.id,name:t.name,x:t.x,y:t.y,z:t.z,zone:t.zone,capTier:t.capTier??0,inventory:{...t.inventory}})),rails:[...this.rails.values()].map(t=>({x:t.x,y:t.y,z:t.z,powered:t.powered})),minecarts:this.minecarts.map(t=>({id:t.id,tier:t.tier??0,stationId:t.stationId,targetStationId:t.targetStationId??null,status:t.status,reason:t.reason,recallAfterDelivery:!!t.recallAfterDelivery,cargo:{...t.cargo},x:t.x,y:t.y,z:t.z,yaw:t.yaw}))}}deserialize(t){if(!t||typeof t!="object")return this.reset(),!1;const e=this.rails.size>0;if(this._clearState(),this.nextStationId=Math.max(1,Math.floor(t.nextStationId||1)),this.nextCartId=Math.max(1,Math.floor(t.nextCartId||1)),Array.isArray(t.stations))for(const i of t.stations){const n=Xe();for(const r of ge)n[r.id]=Math.max(0,Math.floor(i.inventory?.[r.id]||0));const s=Math.max(0,Math.min(hn.length-1,Math.floor(i.capTier||0)));this.stations.set(i.id,{id:i.id,name:i.name||"中转站",x:Math.floor(i.x),y:Math.floor(i.y),z:Math.floor(i.z),zone:i.zone==="wangwu"?"wangwu":"taihang",capTier:s,inventory:n,full:!1,connected:!1}),this.world.addProtectedFlag(i.x,i.y-1,i.z)}if(Array.isArray(t.rails))for(const i of t.rails)this.rails.set(le(i.x,i.z),{x:Math.floor(i.x),y:Math.floor(i.y),z:Math.floor(i.z),powered:!!i.powered}),this.world.addProtectedFlag(i.x,i.y-1,i.z);if(Array.isArray(t.minecarts))for(const i of t.minecarts.slice(0,ls)){const n=Xe();for(const r of ge)n[r.id]=Math.max(0,Math.floor(i.cargo?.[r.id]||0));const s=Math.max(0,Math.min(ze.length-1,Math.floor(i.tier||0)));this.minecarts.push({id:i.id,tier:s,stationId:i.stationId||null,targetStationId:i.targetStationId||null,recallAfterDelivery:i.recallAfterDelivery===!0,status:"blocked",reason:"",cargo:n,x:Number.isFinite(i.x)?i.x:95.5,y:Number.isFinite(i.y)?i.y:5,z:Number.isFinite(i.z)?i.z:140.5,yaw:Number.isFinite(i.yaw)?i.yaw:0,path:[],pathIndex:0,segmentProgress:0,actionTimer:0})}return this.refreshConnectivity(),(e||this.rails.size>0)&&this._notifyRailTopologyChanged(null),!0}}const Zr=[{dx:0,dz:-1,rx:1,rz:0},{dx:1,dz:0,rx:0,rz:1},{dx:0,dz:1,rx:-1,rz:0},{dx:-1,dz:0,rx:0,rz:-1}],tn=[{dx:0,dz:-1},{dx:1,dz:0},{dx:0,dz:1},{dx:-1,dz:0}],pd=4.6,md=3.5,cs=3,gd=2,_d=32,xl=14,Kr=new Set(["drill_rig","large_excavator","mega_digger","titan_excavator","yugong_colossus"]);class xd{constructor(t,e,i,n,s){this.world=t,this.economy=e,this.logistics=i,this.drops=n,this.bus=s,this.workers=[],this.machines=[],this.machinePlans=new Map,this.tallMachineReach=new WeakMap,this.nextWorkerId=1,this.nextMachineId=1}reset(){this.workers=[],this.machines=[],this.machinePlans.clear(),this.nextWorkerId=1,this.nextMachineId=1}getNextHirePrice(){return this.workers.length>=qi?null:th[this.workers.length]??2700}hireWorker(t="taihang"){const e=Math.min(qi,this.economy.getDormitoryCap());if(this.workers.length>=e)return{ok:!1,reason:`宿舍人数已满（${this.workers.length}/${e}），请先扩建宿舍`};const i=this.getNextHirePrice();if(i===null||!this.economy.spendGold(i,"hire_worker"))return{ok:!1,reason:`金币不足（需 ${i} 金）`};const n=t==="wangwu"&&this.economy.wangwuUnlocked?"wangwu":"taihang",s=this.world.landmarks.mainSellCenter,r=this.workers.length,a={id:`wk_${this.nextWorkerId++}`,name:`愚公子孙 #${this.nextWorkerId-1}`,zone:n,toolId:"wood_pick",bagTier:0,backpack:Xe(),x:s.x-4+r%5*2,y:nt+1,z:s.z-5-Math.floor(r/5)*1.8,yaw:Math.PI,state:"seeking_mine",assignedMachineId:null,path:[],pathIdx:0,targetBlock:null,sellTarget:null,mineAccum:0,stuckTimer:0,lastX:0,lastZ:0,animPhase:r*.9,totalMined:0};return this.workers.push(a),this.bus?.emit("workersChanged",{workers:this.workers}),{ok:!0,worker:a}}getWorkerBagCapacity(t){const e=Math.max(0,Math.min(Ei.length-1,t?.bagTier??0));return Ei[e].capacity}getWorkerNextBag(t){const e=t?.bagTier??0;return e<0||e>=Ei.length-1?null:Ei[e+1]}upgradeWorkerBag(t){const e=this.workers.find(n=>n.id===t);if(!e)return{ok:!1,reason:"工人不存在"};const i=this.getWorkerNextBag(e);return i?this.economy.spendGold(i.price,"worker_bag")?(e.bagTier=i.level,this.bus?.emit("workersChanged",{workers:this.workers}),{ok:!0,worker:e,tier:i}):{ok:!1,reason:`金币不足（需 ${i.price} 金）`}:{ok:!1,reason:`${e.name}背篓已满级`}}getWorkerNextTool(t){const e=cn.findIndex(i=>i.id===t.toolId);return e<0||e>=cn.length-1?null:cn[e+1]}upgradeWorkerTool(t){const e=this.workers.find(n=>n.id===t);if(!e)return{ok:!1,reason:"工人不存在"};const i=this.getWorkerNextTool(e);return i?this.economy.spendGold(i.price,"worker_tool")?(e.toolId=i.id,i.isMachine&&(e.y=nt+1,e.targetBlock=null,e.path=[],e.pathIdx=0,e.state!=="returning_sell"&&(e.state="seeking_mine")),this.bus?.emit("workersChanged",{workers:this.workers}),{ok:!0,worker:e,tool:i}):{ok:!1,reason:`金币不足（需 ${i.price} 金）`}:{ok:!1,reason:`${e.name}已装备最高级工具`}}reassignWorkerZone(t,e){const i=this.workers.find(n=>n.id===t);return!i||i.assignedMachineId||e==="wangwu"&&!this.economy.wangwuUnlocked?!1:(i.zone=e,i.targetBlock=null,i.path=[],i.state="seeking_mine",this.bus?.emit("workersChanged",{workers:this.workers}),!0)}assignDriver(t,e=null){const i=this.machines.find(s=>s.id===t);if(!i)return{ok:!1,reason:"机械不存在"};i.driverId&&this.unassignDriver(t);const n=e?this.workers.find(s=>s.id===e):this.workers.find(s=>!s.assignedMachineId);return n?n.assignedMachineId?{ok:!1,reason:"该工人正在驾驶其他机械"}:(n.assignedMachineId=i.id,n.state="piloting",n.path=[],n.targetBlock=null,n.x=i.x+i.sizeX/2,n.y=i.y+.9,n.z=i.z+i.sizeZ/2,i.driverId=n.id,i.status="working",this.bus?.emit("machinesChanged",{machines:this.machines}),this.bus?.emit("workersChanged",{workers:this.workers}),{ok:!0,machine:i,worker:n}):{ok:!1,reason:"没有空闲子孙可指派，请先召集子孙或让其他驾驶子孙下机"}}unassignDriver(t){const e=this.machines.find(n=>n.id===t);if(!e||!e.driverId)return!1;const i=this.workers.find(n=>n.id===e.driverId);return e.driverId=null,e.status="no_driver",this.machinePlans.delete(e),e.rockTarget=null,e.movePath=[],i&&(i.assignedMachineId=null,i.x=e.x+e.sizeX+.6,i.z=e.z+e.sizeZ/2,i.y=this.world.getSurfaceY(i.x,i.z),i.state=se(i.backpack)>=this.getWorkerBagCapacity(i)?"returning_sell":"seeking_mine"),this.bus?.emit("machinesChanged",{machines:this.machines}),this.bus?.emit("workersChanged",{workers:this.workers}),!0}addMachine(t,e,i,n,s=0){if(this.machines.length>=qr)return{ok:!1,reason:`工程机械数量已达上限（${qr} 台）`};const r=Rs[t];if(!r)return{ok:!1,reason:"未知机械类型"};const a=Math.floor(e),l=Math.floor(i),c=Math.floor(n),[h,d]=r.size;for(let g=0;g<h;g++)for(let _=0;_<d;_++)this.world.addProtectedFlag(a+g,l-1,c+_);const f={id:`mc_${this.nextMachineId++}`,type:t,name:r.name,x:a,y:l,z:c,sizeX:h,sizeZ:d,dir:(s%4+4)%4,workWidth:r.workWidth,workHeight:r.workHeight,workDepth:r.workDepth,rate:r.rate,power:r.power,hopperCapacity:r.hopperCapacity,hopper:Xe(),driverId:null,status:"no_driver",mineAccum:0,armAngle:0,spinAngle:0,totalMined:0};this.machines.push(f);const p=this.workers.find(g=>!g.assignedMachineId);return p&&this.assignDriver(f.id,p.id),this.bus?.emit("machinesChanged",{machines:this.machines}),{ok:!0,machine:f}}removeMachine(t){const e=this.machines.findIndex(n=>n.id===t);if(e<0)return null;this.unassignDriver(t);const[i]=this.machines.splice(e,1);for(let n=0;n<i.sizeX;n++)for(let s=0;s<i.sizeZ;s++)this.world.removeProtectedFlag(i.x+n,i.y-1,i.z+s);for(const n of ge)(i.hopper[n.id]||0)>0&&this.drops?.spawn(n.id,i.hopper[n.id],i.x+.5,i.y+.6,i.z+.5);return this.bus?.emit("machinesChanged",{machines:this.machines}),i}getWalkableY(t,e,i){const n=Math.floor(t),s=Math.floor(e);if(n<2||n>=this.world.sizeX-2||s<2||s>=this.world.sizeZ-2)return null;const r=Math.max(nt+1,Math.min(this.world.sizeY-3,Math.floor(i)));for(const a of[0,1,-1,-2,-3]){const l=r+a;if(!(l<nt+1||l>=this.world.sizeY-2||this.world.getBlock(n,l-1,s)===z.WATER||!this.world.isSolid(n,l-1,s))&&!this.world.isSolid(n,l,s)&&!this.world.isSolid(n,l+1,s))return l}return null}findSurfacePath(t,e,i,n,s=700,r=null,a=null,l=null){const c=Math.floor(t),h=Math.floor(e),d=Math.floor(i),f=Math.floor(n),p=r!==null?this.getWalkableY(c,h,r)??Math.floor(r):this.world.getSurfaceY(c,h),g=(S,R,b)=>`${S},${R},${b}`,_=(S,R,b)=>Math.hypot(d-S,f-b)+(a!==null?Math.abs(a-R)*2.5:0),m=[{x:c,y:p,z:h,g:0,f:Math.abs(d-c)+Math.abs(f-h)+(a!==null?Math.abs(a-p)*2:0)}],u=new Map([[g(c,p,h),0]]),y=new Map,v=new Set;let x=m[0],E=_(c,p,h),w=0;for(;m.length>0&&w++<s;){let S=0;for(let P=1;P<m.length;P++)m[P].f<m[S].f&&(S=P);const R=m.splice(S,1)[0],b=g(R.x,R.y,R.z);if(v.has(b))continue;v.add(b);const M=Math.hypot(d-R.x,f-R.z),k=_(R.x,R.y,R.z);if(k<E&&(E=k,x=R),M<=1.6&&(a===null||Math.abs(R.y-a)<=2))return this._reconstructPath3D(R,y,!0);for(const{dx:P,dz:I}of tn){const L=R.x+P,G=R.z+I;if(L<3||L>=this.world.sizeX-3||G<3||G>=this.world.sizeZ-3)continue;const F=this.getWalkableY(L,G,R.y);if(F===null||l!==null&&F>l)continue;const Z=g(L,F,G);if(v.has(Z))continue;const W=R.g+1+(F>R.y?.35:0);W<(u.get(Z)??1/0)&&(u.set(Z,W),y.set(Z,R),m.push({x:L,y:F,z:G,g:W,f:W+Math.abs(d-L)+Math.abs(f-G)+(a!==null?Math.abs(a-F)*2:0)}))}}return x&&x.g>0&&E<_(c,p,h)-.5?this._reconstructPath3D(x,y,!1):{nodes:[],reached:!1,trapped:w<16}}_reconstructPath3D(t,e,i){const n=[];let s=t;for(;s;)n.push({x:s.x+.5,y:s.y,z:s.z+.5}),s=e.get(`${s.x},${s.y},${s.z}`)??null;return n.reverse(),n.length>1&&n.shift(),{nodes:n,reached:i,trapped:!1}}_reconstructPath(t,e,i){return this._reconstructPath3D(t,e,i)}isBlockWithinWorkerReach(t,e,i,n,s,r,a=null){const l=Math.hypot(t+.5-n,i+.5-r),c=md+(a?.topDown?2.5:a?.isMachine?1.5:0);if(l>c)return!1;if(a?.topDown)return e>=Math.floor(s)-1&&e<this.world.sizeY-1;const h=cs+(a?.isMachine?4:0);return e>=Math.floor(s)-1&&e<=Math.floor(s)+h}_hasReachableStandNear(t,e,i,n=1/0,s=!1){const r=s?nt+1:Math.max(nt+1,e-cs);for(const{dx:a,dz:l}of tn){const c=t+a,h=i+l;for(let d=r;d<=Math.min(n,e+1);d++)if(!(d>=this.world.sizeY-2)&&this.world.getBlock(c,d-1,h)!==z.WATER&&this.world.isSolid(c,d-1,h)&&!this.world.isSolid(c,d,h)&&!this.world.isSolid(c,d+1,h))return{x:c,y:d,z:h}}return null}_findNearestZoneBlock(t){const e=Ti[t.toolId]??cn[0],i=t.zone==="wangwu"?hi:ri,n=t.zone==="wangwu"?this.world.landmarks.wangwuBounds:this.world.landmarks.taihangBounds;if(!n)return null;let s=null,r=1/0;const a=t.x,l=t.y,c=t.z,h=e.isMachine?nt+1:Math.max(nt+3,Math.floor(l)+1),d=e.topDown?this.world.sizeY-2:h+cs+(e.isMachine?6:0),f=Math.min(d,this.world.sizeY-2);for(let p=n.minX;p<=n.maxX;p+=2)for(let g=n.minZ;g<=n.maxZ;g+=2){const _=Math.hypot(p+.5-a,g+.5-c);if(_>r)continue;const m=e.topDown?f:nt+1,u=e.topDown?nt+1:f,y=e.topDown?-1:1;for(let v=m;e.topDown?v>=u:v<=u;v+=y){const x=this.world.getBlock(p,v,g);if(x===z.AIR||(this.world.getFlags(p,v,g)&i)===0)continue;const E=this.world.registry.get(x);if(!E?.mineable||(E.minPower??0)>e.power||!this.world.isExposed(p,v,g))continue;const w=this._hasReachableStandNear(p,v,g,h,!!e.topDown);if(!w||w.y>h)continue;const S=_+Math.abs(w.y-l)*1.5;S<r&&(r=S,s={x:p,y:v,z:g,id:x,def:E,stand:w});break}}return s}findMineJobForWorker(t){const e=Ti[t.toolId]??cn[0],i=t.zone==="wangwu"?hi:ri;if(t.zone==="wangwu"&&!this.economy.wangwuUnlocked)return null;const n=Math.floor(t.x),s=Math.floor(t.y),r=Math.floor(t.z),a=e.topDown?6:e.isMachine?5:3;let l=null,c=1/0;for(let u=-a;u<=a;u++)for(let y=-a;y<=a;y++){const v=Math.max(nt+1,s-1),x=e.topDown?this.world.sizeY-2:Math.min(this.world.sizeY-2,s+cs+(e.isMachine?4:0));for(let E=x;E>=v;E--){const w=n+u,S=r+y;if(!this.isBlockWithinWorkerReach(w,E,S,t.x,t.y,t.z,e))continue;const R=this.world.getBlock(w,E,S);if(R===z.AIR||(this.world.getFlags(w,E,S)&i)===0||!this.world.isExposed(w,E,S))continue;const b=this.world.registry.get(R);if(!b?.mineable||(b.minPower??0)>e.power)continue;const M=e.topDown?-E*100+Math.hypot(u,y):Math.hypot(u,y)+Math.abs(E-s)*.3;if(M<c&&(c=M,l={x:w,y:E,z:S,id:R,def:b}),e.topDown)break}}if(l)return{stand:null,block:l};const h=this.getWalkableY(n,r,s)??s,d=new Set([`${n},${h},${r}`]),f=[{x:n,y:h,z:r}],p=new Map;let g=0;for(;f.length>0&&g++<1200;){const u=f.shift(),y=e.topDown?this.world.sizeY-2:Math.min(this.world.sizeY-2,u.y+cs+(e.isMachine?4:0));for(const{dx:v,dz:x}of tn){const E=u.x+v,w=u.z+x;for(let S=y;S>=u.y;S--){const R=this.world.getBlock(E,S,w);if(R===z.AIR||(this.world.getFlags(E,S,w)&i)===0)continue;const b=this.world.registry.get(R);if(!b?.mineable||(b.minPower??0)>e.power)continue;const M=this._reconstructPath3D(u,p,!0);return{stand:u,path:M.nodes,block:{x:E,y:S,z:w,id:R,def:b}}}}for(let v=y;v>=u.y+2;v--){const x=this.world.getBlock(u.x,v,u.z);if(x!==z.AIR&&(this.world.getFlags(u.x,v,u.z)&i)!==0){const E=this.world.registry.get(x);if(E?.mineable&&(E.minPower??0)<=e.power){const w=this._reconstructPath3D(u,p,!0);return{stand:u,path:w.nodes,block:{x:u.x,y:v,z:u.z,id:x,def:E}}}}}if(u.y>nt+1){const v=u.y-1,x=this.world.getBlock(u.x,v,u.z);if(x!==z.AIR&&(this.world.getFlags(u.x,v,u.z)&i)!==0){const E=this.world.registry.get(x);if(E?.mineable&&(E.minPower??0)<=e.power){const w=this._reconstructPath3D(u,p,!0);return{stand:u,path:w.nodes,block:{x:u.x,y:v,z:u.z,id:x,def:E}}}}}for(const{dx:v,dz:x}of tn){const E=u.x+v,w=u.z+x;if(E<6||E>=this.world.sizeX-6||w<6||w>=this.world.sizeZ-6)continue;const S=this.getWalkableY(E,w,u.y);if(S===null||e.isMachine&&S>nt+1)continue;const R=`${E},${S},${w}`;d.has(R)||(d.add(R),p.set(R,u),f.push({x:E,y:S,z:w}))}}const _=this._findNearestZoneBlock(t);if(!_)return null;const m=this.findSurfacePath(t.x,t.z,_.stand.x,_.stand.z,700,t.y,_.stand.y,e.isMachine?nt+1:null);return m.nodes.length>0?{stand:null,path:m.nodes,block:null}:null}_selfRescueWorker(t,e,i){const n=Math.floor(t.x),s=Math.floor(t.y),r=Math.floor(t.z),a=tn.every(({dx:f,dz:p})=>this.getWalkableY(n+f,r+p,s)===null),l=(t.backpack.dirt||0)>0?{res:"dirt",block:z.DIRT}:(t.backpack.stone||0)>0?{res:"stone",block:z.STONE}:null;if(a&&l&&s<=nt+3&&!this.world.isSolid(n,s+2,r))return t.backpack[l.res]--,this.world.setBlock(n,s,r,l.block,{flag:Ko}),t.y=s+1,t.stuckTimer=0,!0;const c=Math.sign(e-t.x)||0,h=Math.sign(i-t.z)||1,d=[[n+c,s,r+h],[n+c,s+1,r+h],[n,s,r+h],[n+c,s,r]];for(const[f,p,g]of d){if(!this.world.inBounds(f,p,g)||this.world.isProtected(f,p,g))continue;const _=this.world.getBlock(f,p,g);if(_===z.AIR)continue;const m=this.world.registry.get(_);if(m?.mineable){if(this.world.setBlock(f,p,g,z.AIR),m.dropResource){const u=this.getWorkerBagCapacity(t);se(t.backpack)<u?t.backpack[m.dropResource]=(t.backpack[m.dropResource]||0)+1:this.drops?.spawn(m.dropResource,1,f+.5,p+.45,g+.5)}return t.stuckTimer=0,!0}}for(let f=1;f<=4;f++)for(const{dx:p,dz:g}of tn){const _=n+p*f,m=r+g*f;if(_<4||_>=this.world.sizeX-4||m<4||m>=this.world.sizeZ-4)continue;const u=this.world.getSurfaceY(_,m);if(this.world.getBlock(_,u-1,m)!==z.WATER)return t.x=_+.5,t.y=u,t.z=m+.5,t.stuckTimer=0,!0}return!1}_snapWorkerToGround(t){if(Ti[t.toolId]?.isMachine){t.y=nt+1;return}const i=Math.floor(t.x),n=Math.floor(t.z),s=Math.floor(t.y);if(this.world.inBounds(i,s-1,n)&&!this.world.isSolid(i,s-1,n)){for(let r=s-1;r>=nt+1;r--)if(this.world.isSolid(i,r-1,n)&&!this.world.isSolid(i,r,n)){t.y=r;return}t.y=nt+1}}_moveWorkerAlongPath(t,e){if(!t.path||t.pathIdx>=t.path.length)return!0;const i=t.path[t.pathIdx],n=i.x-t.x,s=i.z-t.z,r=Math.hypot(n,s),a=pd*e,l=Ti[t.toolId];return r<=a+.08?(t.x=i.x,t.z=i.z,t.y=l?.isMachine?nt+1:this.getWalkableY(t.x,t.z,i.y)??i.y,t.pathIdx++):(t.x+=n/r*a,t.z+=s/r*a,t.y=l?.isMachine?nt+1:this.getWalkableY(t.x,t.z,t.y)??i.y,t.yaw=Math.atan2(n,s)),t.pathIdx>=t.path.length}_getTallMachineReach(t,e,i){const n=this.tallMachineReach.get(t),s=n?.x===t.x&&n.z===t.z;if(s&&(n.dir===t.dir||t.type==="drill_rig"))return n;const r={upper:[],lower:[]},a=s?n.areas[1]:{upper:[],lower:[]},l=(h,d,f,p)=>{const g=e+d,_=i+f;if(!this.world.inBounds(g,nt+1,_))return;const m=this.world.index(g,0,_);h.upper.push(m),p||h.lower.push(m)};if(t.type==="drill_rig"){const h=Math.max(3,Math.floor(t.workWidth/2)+1);for(let d=-h;d<=h;d++)for(let f=-h;f<=h;f++)l(r,d,f,!1)}else{const h=Zr[t.dir],d=Math.floor(t.workWidth/2),f=(p,g)=>{const _=e+p,m=i+g;return _>=t.x&&_<t.x+t.sizeX&&m>=t.z&&m<t.z+t.sizeZ};for(let p=0;p<=t.workDepth;p++)for(let g=-d;g<=d;g++){const _=h.dx*p+h.rx*g,m=h.dz*p+h.rz*g;l(r,_,m,p===0||f(_,m))}if(!s){const p=Math.max(3,Math.floor(t.workDepth));for(let g=1;g<=p;g++)for(let _=-g;_<=g;_++){const m=Math.abs(_)===g?1:2*g;for(let u=-g;u<=g;u+=m)l(a,_,u,f(_,u))}}}const c={x:t.x,z:t.z,dir:t.dir,areas:t.type==="drill_rig"?[r]:[r,a]};return this.tallMachineReach.set(t,c),c}_findTallMachineTarget(t,e,i){const{areas:n}=this._getTallMachineReach(t,e,i),{blocks:s,registry:r,sizeX:a,sizeY:l}=this.world;let c=!1;for(let h=0;h<n.length;h++){const{upper:d,lower:f}=n[h];for(let p=l-2;p>=nt+1;p--){const g=this.world.index(0,p,0),_=p<t.y+3?f:d;for(let m=0;m<_.length;m++){const u=_[m],y=s[g+u];if(y===z.AIR||y===z.WOOD||y===z.LEAVES)continue;const v=u%a,x=Math.floor(u/a);if(this.world.isProtected(v,p,x))continue;const E=r.get(y);if(E?.mineable){if(!this.economy.wangwuUnlocked&&this.world.getMountainZone(v,p,x)==="wangwu"){c=!0;continue}if((E.minPower??0)<=t.power){if(h===1){const w=v-e,S=x-i;Math.abs(w)>=Math.abs(S)?t.dir=w>=0?1:3:t.dir=S>=0?2:0}return{target:{x:v,y:p,z:x,id:y,def:E},locked:!1}}}}}}return{target:null,locked:c}}findMachineTarget(t){const e=t.x+Math.floor(t.sizeX/2),i=t.z+Math.floor(t.sizeZ/2);if(Kr.has(t.type))return this._findTallMachineTarget(t,e,i);const n=Zr[t.dir],s=Math.floor(t.workWidth/2);let r=!1;for(let l=0;l<=t.workDepth;l++)for(let c=t.workHeight+2;c>=0;c--){if(l===0&&c<3)continue;const h=Math.max(nt+1,t.y+c);if(!(h>=this.world.sizeY-1))for(let d=-s;d<=s;d++){const f=e+n.dx*l+n.rx*d,p=i+n.dz*l+n.rz*d;if(!this.world.inBounds(f,h,p))continue;const g=this.world.getBlock(f,h,p);if(g===z.AIR||g===z.WOOD||g===z.LEAVES||this.world.isProtected(f,h,p))continue;const _=this.world.registry.get(g);if(_?.mineable){if(this.world.getMountainZone(f,h,p)==="wangwu"&&!this.economy.wangwuUnlocked){r=!0;continue}if((_.minPower??0)<=t.power)return{target:{x:f,y:h,z:p,id:g,def:_},locked:!1}}}}const a=Math.max(3,Math.floor(t.workDepth));for(let l=1;l<=a;l++)for(let c=t.workHeight+2;c>=0;c--){const h=Math.max(nt+1,t.y+c);if(!(h>=this.world.sizeY-1))for(let d=-l;d<=l;d++){const f=Math.abs(d)===l?1:2*l;for(let p=-l;p<=l;p+=f){const g=e+d,_=i+p;if(!this.world.inBounds(g,h,_)||g>=t.x&&g<t.x+t.sizeX&&_>=t.z&&_<t.z+t.sizeZ&&c<3)continue;const m=this.world.getBlock(g,h,_);if(m===z.AIR||m===z.WOOD||m===z.LEAVES||this.world.isProtected(g,h,_))continue;const u=this.world.registry.get(m);if(u?.mineable){if(this.world.getMountainZone(g,h,_)==="wangwu"&&!this.economy.wangwuUnlocked){r=!0;continue}if((u.minPower??0)<=t.power)return Math.abs(d)>=Math.abs(p)?t.dir=d>=0?1:3:t.dir=p>=0?2:0,{target:{x:g,y:h,z:_,id:m,def:u},locked:!1}}}}}return{target:null,locked:r}}_canMachineStandAt(t,e,i,{allowNearVillage:n=!1}={}){const s=n?156:150;if(e<4||e+t.sizeX>=this.world.sizeX-4||i<4||i+t.sizeZ>=s)return!1;for(const r of this.machines)if(r.id!==t.id&&e<r.x+r.sizeX&&e+t.sizeX>r.x&&i<r.z+r.sizeZ&&i+t.sizeZ>r.z)return!1;for(let r=0;r<t.sizeX;r++)for(let a=0;a<t.sizeZ;a++){const l=e+r,c=i+a;if(!this.world.isSolid(l,t.y-1,c)||this.world.isSolid(l,t.y,c)||this.world.isSolid(l,t.y+1,c)||this.logistics?.getStationAt?.(l,c)||this.logistics?.isMainSellTile?.(l,c))return!1}return!0}_setMachinePos(t,e,i){for(let r=0;r<t.sizeX;r++)for(let a=0;a<t.sizeZ;a++)this.world.removeProtectedFlag(t.x+r,t.y-1,t.z+a);const n=e-t.x,s=i-t.z;n===0&&s<0?t.dir=0:n>0&&s===0?t.dir=1:n===0&&s>0?t.dir=2:n<0&&s===0&&(t.dir=3),t.x=e,t.z=i;for(let r=0;r<t.sizeX;r++)for(let a=0;a<t.sizeZ;a++)this.world.addProtectedFlag(t.x+r,t.y-1,t.z+a)}*_planMachinePath(t,e,i,n,s=900){const r=t.x,a=t.z,l=Math.floor(e-t.sizeX/2),c=Math.floor(i-t.sizeZ/2),h=(v,x)=>x*this.world.sizeX+v,d={allowNearVillage:!0},f=n**2,p=[{x:r,z:a,g:0,f:Math.abs(l-r)+Math.abs(c-a)}],g=new Map([[h(r,a),0]]),_=new Set;let m=p[0],u=(e-(r+t.sizeX/2))**2+(i-(a+t.sizeZ/2))**2,y=0;for(;p.length>0&&y<s;){y>0&&y%24===0&&(yield),y++;let v=0;for(let S=1;S<p.length;S++)p[S].f<p[v].f&&(v=S);const x=p.splice(v,1)[0],E=h(x.x,x.z);if(_.has(E))continue;_.add(E);const w=(e-(x.x+t.sizeX/2))**2+(i-(x.z+t.sizeZ/2))**2;if(w<u&&(u=w,m=x),w<=f)return{nodes:this._machinePathNodes(x),reached:!0};for(const{dx:S,dz:R}of tn){const b=x.x+S,M=x.z+R,k=h(b,M),P=x.g+1;!_.has(k)&&P<(g.get(k)??1/0)&&this._canMachineStandAt(t,b,M,d)&&(g.set(k,P),p.push({x:b,z:M,g:P,f:P+Math.abs(l-b)+Math.abs(c-M),parent:x}))}}return{nodes:m.g>0?this._machinePathNodes(m):[],reached:!1}}_machinePathNodes(t){const e=[];for(let i=t;i;i=i.parent)e.push({x:i.x,z:i.z});return e.length>1&&e.pop(),e.reverse()}_getMachinePlan(t,e,i,n,s){const r=this.machinePlans.get(t);if(r&&r.kind===e&&r.x===t.x&&r.y===t.y&&r.z===t.z&&r.goalX===i&&r.goalZ===n)return r.result&&this.machinePlans.delete(t),r.result;const a=e==="rock"?this._planMachineRockSearch(t):this._planMachinePath(t,i,n,s);return this.machinePlans.set(t,{kind:e,x:t.x,y:t.y,z:t.z,goalX:i,goalZ:n,task:a,result:null}),null}advanceMachinePlans(){if(this.machinePlans.size===0)return;const t=performance.now()+gd;for(let e=0;e<_d;e++){let i;for(const a of this.machinePlans)if(!a[1].result){i=a;break}if(!i)break;const[n,s]=i,r=s.task.next();if(r.done&&(s.result=r.value),this.machinePlans.delete(n),this.machinePlans.set(n,s),performance.now()>=t)break}}_startMachineReturn(t){this.machinePlans.delete(t),t.sellTarget=null,t.movePath=[],t.moveIdx=0,t.returnStuckTimer=0,t.status=t.workHome?"returning_work":"working"}_canAdvanceMachineTo(t,e,i){if(!this._canMachineStandAt(t,e,i,{allowNearVillage:!1}))return!1;for(let n=0;n<t.sizeX;n++)for(let s=0;s<t.sizeZ;s++)if(this.logistics?.rails?.has(`${e+n},${i+s}`))return!1;return!0}*_planMachineAdvance(t){const e=Zr[t.dir],i=t.x+e.dx,n=t.z+e.dz;if(!this._canAdvanceMachineTo(t,i,n))return null;const r=Kr.has(t.type)?this.world.sizeY-2:Math.min(this.world.sizeY-2,t.y+t.workHeight+2),a=i+Math.floor(t.sizeX/2),l=n+Math.floor(t.sizeZ/2),c=Math.floor(t.workWidth/2);let h=0;for(let d=1;d<=24;d++)for(let f=-c;f<=c;f++){h>0&&h%16===0&&(yield),h++;const p=a+e.dx*d+e.rx*f,g=l+e.dz*d+e.rz*f;if(!(p<2||p>=this.world.sizeX-2||g<2||g>=this.world.sizeZ-2))for(let _=r;_>=Math.max(nt+1,t.y);_--){const m=this.world.getBlock(p,_,g);if(m===z.AIR||m===z.WOOD||m===z.LEAVES||this.world.isProtected(p,_,g))continue;const u=this.world.registry.get(m);if(!(!u?.mineable||(u.minPower??0)>t.power)&&!(this.world.getMountainZone(p,_,g)==="wangwu"&&!this.economy.wangwuUnlocked))return{x:i,z:n}}}return null}_isMachineRockCandidate(t,e,i,n){const s=this.world.getBlock(e,i,n);if(s===z.AIR||s===z.WOOD||s===z.LEAVES||this.world.isProtected(e,i,n))return!1;const r=this.world.registry.get(s);return r?.mineable&&(r.minPower??0)<=t.power&&(this.economy.wangwuUnlocked||this.world.getMountainZone(e,i,n)!=="wangwu")&&this.world.isExposed(e,i,n)}*_planMachineRockSearch(t){const e=yield*this._planMachineAdvance(t);if(e)return{advance:e};const i=t.x+t.sizeX/2,n=t.z+t.sizeZ/2,s=Math.max(8,Math.floor(i-56)),r=Math.min(this.world.sizeX-8,Math.floor(i+56)),a=Math.max(8,Math.floor(n-56)),l=Math.min(144,Math.floor(n+56)),h=Kr.has(t.type)?this.world.sizeY-2:Math.min(this.world.sizeY-2,t.y+t.workHeight+2),d=Math.max(nt+1,t.y),f=this.economy?.playTime||0;t.seekBlacklist&&(t.seekBlacklist=t.seekBlacklist.filter(u=>u.until>f));const p=[];let g=0;for(let u=s;u<=r;u+=2)for(let y=a;y<=l;y+=2){g>0&&g%16===0&&(yield),g++;const v=Math.hypot(u+.5-i,y+.5-n);if(!(p.length===xl&&v>=p.at(-1).d)&&!t.seekBlacklist?.some(x=>(x.x-u)**2+(x.z-y)**2<=4.5**2))for(let x=h;x>=d;x--){if(!this._isMachineRockCandidate(t,u,x,y))continue;let E=p.length;for(;E>0&&v<p[E-1].d;)E--;p.splice(E,0,{x:u,y:x,z:y,d:v}),p.length>xl&&p.pop();break}}const _=t.type==="drill_rig"?2.2:Math.max(2,Math.min(3,t.workDepth-1.5));let m=null;for(const u of p){if(!this._isMachineRockCandidate(t,u.x,u.y,u.z))continue;const y=yield*this._planMachinePath(t,u.x+.5,u.z+.5,_);if(this._isMachineRockCandidate(t,u.x,u.y,u.z)){if(y.reached&&y.nodes.length>0)return{rock:u,nodes:y.nodes};if(!m&&y.nodes.length>=2){const v=y.nodes[y.nodes.length-1];Math.hypot(u.x+.5-(v.x+t.sizeX/2),u.z+.5-(v.z+t.sizeZ/2))<u.d-2.5&&(m={rock:u,nodes:y.nodes})}yield}}return m??{rock:null,nodes:[]}}update(t,e=!0){const i=[];for(const n of this.workers){if(n.assignedMachineId){n.state="piloting";continue}const s=this.getWorkerBagCapacity(n);if(this._snapWorkerToGround(n),n.animPhase+=t*(n.state==="mining"?7.5:n.state==="walking_mine"||n.state==="returning_sell"?9:1.8),Math.hypot(n.x-n.lastX,n.z-n.lastZ)<.05&&(n.state==="walking_mine"||n.state==="returning_sell")?n.stuckTimer+=t:(n.stuckTimer=0,n.lastX=n.x,n.lastZ=n.z),se(n.backpack)>=s&&n.state!=="returning_sell"){n.state="returning_sell",n.targetBlock=null,n.sellTarget=this.logistics.findNearestSellTarget(n.x,n.z);const a=this.findSurfacePath(n.x,n.z,n.sellTarget.x,n.sellTarget.z,800,n.y);n.path=a.nodes,n.pathIdx=0,a.trapped&&this._selfRescueWorker(n,n.sellTarget.x,n.sellTarget.z)}if(n.state==="returning_sell"){if(n.sellTarget||(n.sellTarget=this.logistics.findNearestSellTarget(n.x,n.z)),n.sellTarget.kind==="temp_sell"){const c=this.logistics.stations.get(n.sellTarget.station.id);if(!c||this.logistics.getStationUsed(c)>=this.logistics.getStationCapacity(c)){n.sellTarget=this.logistics.findNearestSellTarget(n.x,n.z);const h=this.findSurfacePath(n.x,n.z,n.sellTarget.x,n.sellTarget.z,800,n.y);n.path=h.nodes,n.pathIdx=0}}else if(n.sellTarget.kind==="main_sell"&&this.logistics.stations.size>0){const c=this.logistics.findNearestSellTarget(n.x,n.z);if(c.kind==="temp_sell"&&c.dist+2<Math.hypot(n.sellTarget.x-n.x,n.sellTarget.z-n.z)){n.sellTarget=c;const h=this.findSurfacePath(n.x,n.z,n.sellTarget.x,n.sellTarget.z,800,n.y);n.path=h.nodes,n.pathIdx=0}}if(Math.hypot(n.sellTarget.x-n.x,n.sellTarget.z-n.z)<=3){if(n.sellTarget.kind==="main_sell"){const c={...n.backpack};n.backpack=Xe(),this.economy.settleDelivery(c,{x:n.x,y:n.y+1.8,z:n.z},"worker")}else this.logistics.depositBagToStation(n.sellTarget.station.id,n.backpack);n.sellTarget=null,n.path=[],n.state=se(n.backpack)>=s?"returning_sell":"seeking_mine";continue}if(this._moveWorkerAlongPath(n,t)){const c=this.findSurfacePath(n.x,n.z,n.sellTarget.x,n.sellTarget.z,800,n.y);n.path=c.nodes,n.pathIdx=0,(c.trapped||n.path.length===0)&&this._selfRescueWorker(n,n.sellTarget.x,n.sellTarget.z)}else n.stuckTimer>5&&this._selfRescueWorker(n,n.sellTarget.x,n.sellTarget.z);continue}if(n.state==="seeking_mine"||n.state==="done"){const a=this.findMineJobForWorker(n);if(!a){const l=n.zone==="taihang"?"wangwu":"taihang";if(l==="taihang"||this.economy.wangwuUnlocked){const c=n.zone;n.zone=l;const h=this.findMineJobForWorker(n);if(!h){n.zone=c,n.state="done";continue}n.targetBlock=h.block,n.path=h.path??[],n.pathIdx=0,n.state=n.path.length>0?"walking_mine":"mining";continue}n.state="done";continue}n.targetBlock=a.block,n.path=a.path??[],n.pathIdx=0,n.state=n.path.length>0?"walking_mine":a.block?"mining":"seeking_mine";continue}if(n.state==="walking_mine"){if(this._moveWorkerAlongPath(n,t))n.state=n.targetBlock?"mining":"seeking_mine";else if(n.stuckTimer>5){const l=n.targetBlock?.x??(n.zone==="wangwu"?188:95),c=n.targetBlock?.z??126;this._selfRescueWorker(n,l,c)}continue}if(n.state==="mining"){const a=n.targetBlock;if(!a){n.state="seeking_mine";continue}const l=Ti[n.toolId]??cn[0],c=this.world.getBlock(a.x,a.y,a.z);if(c===z.AIR||!this.isBlockWithinWorkerReach(a.x,a.y,a.z,n.x,n.y,n.z,l)){n.targetBlock=null,n.state="seeking_mine";continue}if(n.yaw=Math.atan2(a.x+.5-n.x,a.z+.5-n.z),n.mineAccum+=t*l.rate,n.mineAccum>=1){const h=(d,f,p,g)=>{const _=this.world.registry.get(g);if(!_?.mineable||(_.minPower??0)>l.power)return!1;if(this.world.setBlock(d,f,p,z.AIR),this.world.collapseFloatingAround(d,f,p,12),this.economy.totalBlocksMined++,n.totalMined=(n.totalMined||0)+1,_.dropResource){const m=_.dropAmount??1,u=Math.max(0,s-se(n.backpack)),y=Math.min(u,m);y>0&&(n.backpack[_.dropResource]=(n.backpack[_.dropResource]||0)+y),m-y>0&&this.drops?.spawn(_.dropResource,m-y,d+.5,f+.45,p+.5)}return i.push({x:d,y:f,z:p,blockId:g}),!0};if(n.mineAccum-=1,h(a.x,a.y,a.z,c),l.isMachine&&n.mineAccum>=1&&se(n.backpack)<s){const d=n.zone==="wangwu"?hi:ri,f=Math.min(16,Math.floor(n.mineAccum));let p=0;for(let g=2;g>=-1&&p<f&&se(n.backpack)<s;g--)for(let _=-1;_<=1&&p<f&&se(n.backpack)<s;_++)for(let m=-1;m<=1&&p<f&&se(n.backpack)<s;m++){if(_===0&&g===0&&m===0)continue;const u=a.x+_,y=a.y+g,v=a.z+m;if(!this.world.inBounds(u,y,v)||(this.world.getFlags(u,y,v)&d)===0)continue;const x=this.world.getBlock(u,y,v);x!==z.AIR&&h(u,y,v,x)&&(n.mineAccum-=1,p++)}}n.targetBlock=null,n.state=se(n.backpack)>=s?"returning_sell":"seeking_mine"}}}for(const n of this.machines){if(!n.driverId){this.machinePlans.delete(n),n.status="no_driver";continue}const s=this.workers.find(h=>h.id===n.driverId);if(!s){this.machinePlans.delete(n),n.driverId=null,n.status="no_driver";continue}if(s.x=n.x+n.sizeX/2,s.y=n.y+.9,s.z=n.z+n.sizeZ/2,se(n.hopper)>0&&this.logistics.depositBagToNearbyTempSell(n.x+n.sizeX/2,n.z+n.sizeZ/2,12.5,n.hopper),n.status==="hauling_sell"){if(se(n.hopper)<=0){this._startMachineReturn(n);continue}const h=n.sellTarget?.kind==="temp_sell"?this.logistics.stations.get(n.sellTarget.station.id):null;if((!n.sellTarget||n.sellTarget.kind==="temp_sell"&&(!h||this.logistics.getStationUsed(h)>=this.logistics.getStationCapacity(h)))&&(n.sellTarget=this.logistics.findNearestSellTarget(n.x+n.sizeX/2,n.z+n.sizeZ/2),this.machinePlans.delete(n),n.movePath=[],n.moveIdx=0),Math.hypot(n.sellTarget.x-(n.x+n.sizeX/2),n.sellTarget.z-(n.z+n.sizeZ/2))<=6.5){if(n.sellTarget.kind==="main_sell"){const f={...n.hopper};n.hopper=Xe(),this.economy.settleDelivery(f,{x:n.x+n.sizeX/2,y:n.y+1.8,z:n.z+n.sizeZ/2},"machine")}else this.logistics.depositBagToStation(n.sellTarget.station.id,n.hopper);se(n.hopper)<=0?this._startMachineReturn(n):n.sellTarget=null;continue}if(n.moveAccum=(n.moveAccum||0)+t*3.8,n.moveAccum>=1){const f=n.movePath?.[n.moveIdx];if(f&&this._canMachineStandAt(n,f.x,f.z,{allowNearVillage:!0}))this.machinePlans.delete(n),n.moveAccum-=1,this._setMachinePos(n,f.x,f.z),s.x=n.x+n.sizeX/2,s.z=n.z+n.sizeZ/2,n.moveIdx++;else{n.moveAccum=1;const p=this._getMachinePlan(n,"haul",n.sellTarget.x,n.sellTarget.z,6);if(!p)continue;n.movePath=p.nodes,n.moveIdx=0,n.movePath.length===0&&(n.haulRetry=.5,n.status="hopper_full")}}continue}if(n.status==="returning_work"){if(!n.workHome){this.machinePlans.delete(n),n.status="working";continue}if(Math.hypot(n.workHome.x-n.x,n.workHome.z-n.z)<=2.4){this.machinePlans.delete(n),n.dir=n.workHome.dir,n.workHome=null,n.movePath=[],n.returnStuckTimer=0,n.status="working";continue}if(this.machinePlans.has(n)||(n.returnStuckTimer=(n.returnStuckTimer||0)+t),n.returnStuckTimer>12){n.dir=n.workHome.dir,n.workHome=null,n.movePath=[],n.returnStuckTimer=0,n.status="working";continue}if(n.moveAccum=(n.moveAccum||0)+t*3.8,n.moveAccum>=1){const d=n.movePath?.[n.moveIdx];if(d&&this._canMachineStandAt(n,d.x,d.z,{allowNearVillage:!0})){this.machinePlans.delete(n),n.moveAccum-=1;const f=Math.hypot(n.workHome.x-n.x,n.workHome.z-n.z);this._setMachinePos(n,d.x,d.z),s.x=n.x+n.sizeX/2,s.z=n.z+n.sizeZ/2,n.moveIdx++,Math.hypot(n.workHome.x-n.x,n.workHome.z-n.z)<f-.1&&(n.returnStuckTimer=0)}else{n.moveAccum=1;const f=this._getMachinePlan(n,"return",n.workHome.x+n.sizeX/2,n.workHome.z+n.sizeZ/2,1.5);if(!f)continue;n.movePath=f.nodes,n.moveIdx=0,n.movePath.length===0&&(n.dir=n.workHome.dir,n.workHome=null,n.returnStuckTimer=0,n.status="working")}}continue}if(n.status==="seeking_rock"&&n.rockTarget){if(this.findMachineTarget(n).target){n.movePath=[],n.rockTarget=null,n.seekTimer=0,n.status="working";continue}n.seekTimer=(n.seekTimer||0)+t;const d=n.seekTimer>15;if(n.moveAccum=(n.moveAccum||0)+t*3.8,d||n.moveAccum>=1){d||(n.moveAccum-=1);const f=d?null:n.movePath?.[n.moveIdx];if(f&&this._canMachineStandAt(n,f.x,f.z,{allowNearVillage:!0}))this._setMachinePos(n,f.x,f.z),s.x=n.x+n.sizeX/2,s.z=n.z+n.sizeZ/2,n.moveIdx++;else{if(n.rockTarget){const p=n.rockTarget.x+.5-(n.x+n.sizeX/2),g=n.rockTarget.z+.5-(n.z+n.sizeZ/2);Math.abs(p)>=Math.abs(g)?n.dir=p>=0?1:3:n.dir=g>=0?2:0,!f&&!this.findMachineTarget(n).target&&(n.seekBlacklist||(n.seekBlacklist=[]),n.seekBlacklist.push({x:n.rockTarget.x,z:n.rockTarget.z,until:(this.economy?.playTime||0)+20}))}n.movePath=[],n.rockTarget=null,n.seekTimer=0,n.status="working"}}continue}if(se(n.hopper)>=n.hopperCapacity){if(n.status="hopper_full",n.haulRetry>0){n.haulRetry-=t;continue}const h=this.logistics.findNearestSellTarget(n.x+n.sizeX/2,n.z+n.sizeZ/2),d=this._getMachinePlan(n,"haul",h.x,h.z,6);if(!d)continue;if(d.nodes.length>0||d.reached){n.workHome={x:n.x,z:n.z,dir:n.dir},n.sellTarget=h,n.movePath=d.nodes,n.moveIdx=0,n.moveAccum=0,n.status="hauling_sell";continue}n.haulRetry=.5;continue}this.machinePlans.get(n)?.kind==="haul"&&this.machinePlans.delete(n),n.haulRetry=0;const{target:r,locked:a}=this.findMachineTarget(n);if(!r){if(a)this.machinePlans.delete(n);else if(n.advanceTimer=(n.advanceTimer||0)+t,n.advanceTimer>=.5||this.machinePlans.has(n)){n.advanceTimer=0;const h=this._getMachinePlan(n,"rock");if(h?.advance&&this._canAdvanceMachineTo(n,h.advance.x,h.advance.z)){this._setMachinePos(n,h.advance.x,h.advance.z),s.x=n.x+n.sizeX/2,s.z=n.z+n.sizeZ/2,n.status="working";continue}if(!h||h.rock&&this._isMachineRockCandidate(n,h.rock.x,h.rock.y,h.rock.z)){n.status="seeking_rock",h&&(n.rockTarget=h.rock,n.movePath=h.nodes,n.moveIdx=0,n.moveAccum=0,n.seekTimer=0);continue}}n.status=a?"locked_zone":"exhausted";continue}this.machinePlans.delete(n),n.advanceTimer=0,n.status="working",n.armAngle+=t*4.5,n.spinAngle+=t*9.5,n.mineAccum+=t*n.rate;const l=Math.max(4,Math.ceil(n.rate*t)+2);let c=0;for(;n.mineAccum>=1&&c<l;){n.mineAccum-=1,c++;const h=c===1?r:this.findMachineTarget(n).target;if(!h){n.status="exhausted";break}const d=Math.max(0,n.hopperCapacity-se(n.hopper));if(d<=0){n.status="hopper_full";break}if(this.world.setBlock(h.x,h.y,h.z,z.AIR),this.world.collapseFloatingAround(h.x,h.y,h.z,10),this.economy.totalBlocksMined++,n.totalMined++,h.def.dropResource){const f=Math.min(d,h.def.dropAmount??1);n.hopper[h.def.dropResource]=(n.hopper[h.def.dropResource]||0)+f}i.push({x:h.x,y:h.y,z:h.z,blockId:h.id})}}e&&this.advanceMachinePlans(),i.length>0&&(this.economy.checkMilestones(this.world),this.bus?.emit("blocksMined",{blocks:i.slice(0,6),totalCount:i.length,source:"automation"}))}serialize(){return{nextWorkerId:this.nextWorkerId,nextMachineId:this.nextMachineId,workers:this.workers.map(t=>({id:t.id,name:t.name,zone:t.zone,toolId:t.toolId,bagTier:t.bagTier??0,backpack:{...t.backpack},x:t.x,y:t.y,z:t.z,yaw:t.yaw,assignedMachineId:t.assignedMachineId,totalMined:t.totalMined||0})),machines:this.machines.map(t=>({id:t.id,type:t.type,name:t.name,x:t.x,y:t.y,z:t.z,sizeX:t.sizeX,sizeZ:t.sizeZ,dir:t.dir,driverId:t.driverId,hopper:{...t.hopper},totalMined:t.totalMined}))}}deserialize(t){if(this.reset(),!t||typeof t!="object")return!1;if(this.nextWorkerId=Math.max(1,Math.floor(t.nextWorkerId||1)),this.nextMachineId=Math.max(1,Math.floor(t.nextMachineId||1)),Array.isArray(t.workers))for(const e of t.workers.slice(0,qi)){const i=Xe();for(const n of ge)i[n.id]=Math.max(0,Math.floor(e.backpack?.[n.id]||0));this.workers.push({id:e.id,name:e.name||"愚公子孙",zone:e.zone==="wangwu"?"wangwu":"taihang",toolId:Ti[e.toolId]?e.toolId:"wood_pick",bagTier:Math.max(0,Math.min(Ei.length-1,Math.floor(e.bagTier??this.economy.workerBagTier??0))),backpack:i,totalMined:Math.max(0,Math.floor(e.totalMined||0)),x:Number.isFinite(e.x)?e.x:95,y:Number.isFinite(e.y)?e.y:nt+1,z:Number.isFinite(e.z)?e.z:142,yaw:Number.isFinite(e.yaw)?e.yaw:Math.PI,state:e.assignedMachineId?"piloting":"seeking_mine",assignedMachineId:e.assignedMachineId||null,path:[],pathIdx:0,targetBlock:null,sellTarget:null,mineAccum:0,stuckTimer:0,lastX:0,lastZ:0,animPhase:0})}if(Array.isArray(t.machines))for(const e of t.machines.slice(0,qr)){const i=Rs[e.type];if(!i)continue;const n=Math.floor(e.x),s=Math.floor(e.y),r=Math.floor(e.z);for(let l=0;l<i.size[0];l++)for(let c=0;c<i.size[1];c++)this.world.addProtectedFlag(n+l,s-1,r+c);const a=Xe();for(const l of ge)a[l.id]=Math.max(0,Math.floor(e.hopper?.[l.id]||0));this.machines.push({id:e.id,type:e.type,name:i.name,x:n,y:s,z:r,sizeX:i.size[0],sizeZ:i.size[1],dir:(Math.floor(e.dir)%4+4)%4,workWidth:i.workWidth,workHeight:i.workHeight,workDepth:i.workDepth,rate:i.rate,power:i.power,hopperCapacity:i.hopperCapacity,hopper:a,driverId:e.driverId||null,status:e.driverId?"working":"no_driver",mineAccum:0,armAngle:0,spinAngle:0,totalMined:Math.max(0,Math.floor(e.totalMined||0))})}return!0}}class vd{constructor(t,e,i,n,s){this.world=t,this.economy=e,this.logistics=i,this.workerMachine=n,this.bus=s,this.active=!1,this.selectedId="small_excavator",this.rotation=0,this.cursor=null}enter(t=null){this.active=!0,t&&(this.selectedId=t),this.bus?.emit("buildModeChanged",{active:!0,selectedId:this.selectedId,rotation:this.rotation})}exit(){this.active=!1,this.cursor=null,this.bus?.emit("buildModeChanged",{active:!1,selectedId:this.selectedId,rotation:this.rotation})}select(t){this.selectedId=t,this.bus?.emit("buildModeChanged",{active:this.active,selectedId:this.selectedId,rotation:this.rotation})}rotate(){this.rotation=(this.rotation+1)%4,this.bus?.emit("buildModeChanged",{active:this.active,selectedId:this.selectedId,rotation:this.rotation})}getSpec(t=this.selectedId){return t==="reclaim"?{id:"reclaim",name:"回收拆除",price:0,size:[1,1],category:"reclaim"}:Rs[t]??null}isOccupiedByEntity(t,e){const i=le(t,e);if(this.logistics.rails.has(i))return{type:"rail",x:t,z:e};const n=this.logistics.getStationAt(t,e);if(n)return{type:"temp_sell",entity:n};if(this.logistics.isMainSellTile(t,e))return{type:"main_sell"};for(const s of this.workerMachine.machines)if(t>=s.x&&t<s.x+s.sizeX&&e>=s.z&&e<s.z+s.sizeZ)return{type:"machine",entity:s};for(const s of this.logistics.minecarts)if(Math.floor(s.x)===t&&Math.floor(s.z)===e)return{type:"minecart",entity:s};return null}placeFromHotbar(t,e,i){if(!t||!e)return{ok:!1,reason:"请对准可放置的方块表面"};const n=e.x+e.normal.x,s=e.y+e.normal.y,r=e.z+e.normal.z;if(!this.world.inBounds(n,s,r))return{ok:!1,reason:"超出地图边界"};if(t.materialId==="rail"||t.materialId==="powered_rail"){const a=t.materialId;if((this.economy.materials[a]||0)<=0)return{ok:!1,reason:`没有${a==="powered_rail"?"动力铁轨":"普通铁轨"}，请去工具台制作或向村长采购`};if(s<=nt||!this.world.isSolid(n,s-1,r)||this.world.isSolid(n,s,r))return{ok:!1,reason:"铁轨须铺设在实体方块顶面"};if(this.logistics.isMainSellTile(n,r))return{ok:!1,reason:"铁轨铺至主售卖点边缘即可自动连通"};const l=this.isOccupiedByEntity(n,r);return l&&!(a==="powered_rail"&&l.type==="rail")?{ok:!1,reason:"该位置已被其他设施占用"}:(this.economy.consumeMaterial(a,1),this.logistics.addRail(n,s,r,a==="powered_rail"),{ok:!0,placed:a==="powered_rail"?"动力铁轨":"普通铁轨"})}if(t.materialId==="temp_sell"){if((this.economy.materials.temp_sell||0)<=0)return{ok:!1,reason:"没有中转站，请去工具台制作或向村长采购"};if(s<=nt||!this.world.isSolid(n,s-1,r)||this.world.isSolid(n,s,r))return{ok:!1,reason:"中转站需建在平整地面上"};if(this.isOccupiedByEntity(n,r))return{ok:!1,reason:"该位置已被占用"};this.economy.consumeMaterial("temp_sell",1);const a=this.logistics.addTempSellPoint(n,s,r);return{ok:!0,placed:a.connected?`${a.name}（已连通主售卖点！）`:`${a.name}（铺通铁轨连回主售卖点即可通车）`}}if(t.materialId==="minecart"){const a=this.economy.getBestMinecartTierInInventory();if(!a)return{ok:!1,reason:"没有矿车，请去工作台烧铁手搓或向村长采购"};const l=this.logistics.rails.has(le(n,r))?n:e.x,c=this.logistics.rails.has(le(n,r))?r:e.z,h=this.logistics.deployMinecartOnRail(l,c,a.tier);if(!h.ok)return h;this.economy.consumeMaterial(a.materialId,1);const d=`${a.spec.name}（${a.spec.capacity}格）`;return{ok:!0,placed:h.connected?`${d}已发车运行！`:`${d}已上轨（请确保铁轨两端连通中转站与主售卖点）`}}return{ok:!1,reason:"该快捷栏物品不可放置"}}validatePlacement(t,e,i,n=this.selectedId){const s=Math.floor(t),r=Math.floor(e),a=Math.floor(i);if(n==="reclaim"){const p=this.isOccupiedByEntity(s,a);return p?p.type==="main_sell"?{valid:!1,reason:"村庄主售卖点不可拆除"}:{valid:!0,target:p,reason:"点击回收设施（铁轨/矿车/中转站回背包，机械 100% 返金）"}:{valid:!1,reason:"此处无可回收设施"}}const l=this.getSpec(n);if(!l)return{valid:!1,reason:"请选择工程机械或回收工具"};const c=this.economy.canAffordRecipe(l.craftCost),h=this.economy.canAfford(l.price);if(!c&&!h)return{valid:!1,reason:`资源或金币不足（需 ${l.price} 金，或用铁锭/红石抵扣建造）`};if(a>=152)return{valid:!1,reason:"愚公村核心区不可架设重型机械"};const[d,f]=l.size;for(let p=0;p<d;p++)for(let g=0;g<f;g++){const _=s+p,m=a+g;if(!this.world.inBounds(_,r,m))return{valid:!1,reason:"超出地图边界"};if(r<=nt||r>this.world.sizeY-6)return{valid:!1,reason:"地基高度超出范围"};if(!this.world.isSolid(_,r-1,m))return{valid:!1,reason:"机械底座需要平整实体地基"};if(this.world.isSolid(_,r,m)||this.world.isSolid(_,r+1,m))return{valid:!1,reason:"放置位置被山体阻挡"};if(this.isOccupiedByEntity(_,m))return{valid:!1,reason:"该位置已被其他设施占用"}}return{valid:!0,spec:l,useCraft:c}}updateCursor(t,e,i){const n=Math.floor(t),s=Math.floor(e),r=Math.floor(i),a=this.validatePlacement(n,s,r);return this.cursor={x:n,y:s,z:r,...a},this.cursor}confirm(t=null,e=null,i=null){const n=t!==null?Math.floor(t):this.cursor?.x,s=e!==null?Math.floor(e):this.cursor?.y,r=i!==null?Math.floor(i):this.cursor?.z;if(n===void 0||s===void 0||r===void 0)return{ok:!1,reason:"请瞄准地面位置"};const a=this.validatePlacement(n,s,r);if(!a.valid)return{ok:!1,reason:a.reason};if(this.selectedId==="reclaim")return this._reclaimTarget(a.target);const l=a.spec;let c=!1;if(a.useCraft&&this.economy.spendRecipe(l.craftCost,`build:${l.id}`))c=!0;else if(!this.economy.spendGold(l.price,`build:${l.id}`))return{ok:!1,reason:"金币不足"};const h=this.workerMachine.addMachine(this.selectedId,n,s,r,this.rotation);return h.ok?(this.bus?.emit("built",{id:this.selectedId,x:n,y:s,z:r,spec:l,machine:h.machine}),{ok:!0,spec:l,machine:h.machine}):(c||this.economy.addGold(l.price,"refund"),h)}_reclaimTarget(t){if(t.type==="rail"){const e=this.logistics.removeRail(t.x,t.z);return e?(this.economy.addMaterial(e.powered?"powered_rail":"rail",1),{ok:!0,label:e.powered?"动力铁轨（已收回随身栏）":"普通铁轨（已收回随身栏）"}):{ok:!1,reason:"拆除失败"}}if(t.type==="temp_sell"){const e=this.logistics.removeTempSellPoint(t.entity.id);if(!e)return{ok:!1,reason:"拆除失败"};this.economy.addMaterial("temp_sell",1);for(const[i,n]of Object.entries(e.inventory))n>0&&this.workerMachine.drops?.spawn(i,n,e.x+.5,e.y+.5,e.z+.5);return{ok:!0,label:`${e.name}（已收回随身栏）`}}if(t.type==="minecart")return this.logistics.reclaimMinecart(t.entity.id,this.workerMachine.drops);if(t.type==="machine"){const e=this.workerMachine.removeMachine(t.entity.id);if(!e)return{ok:!1,reason:"回收失败"};const i=Rs[e.type]?.price??0;return i>0&&this.economy.addGold(i,"reclaim"),{ok:!0,label:e.name,refund:i}}return{ok:!1,reason:"无法回收"}}}const Ze=.3,vl=1.8,sh=1.62,en=1e-4,yd=24,Md=5.6,bd=8.4,yl=8.5;class Sd{constructor(t,e,i,n,s){this.world=t,this.economy=e,this.logistics=i,this.workerMachine=n,this.bus=s,this.x=0,this.y=0,this.z=0,this.vx=0,this.vy=0,this.vz=0,this.yaw=0,this.pitch=.16,this.grounded=!0,this.inWater=!1,this.walking=!1,this.reset()}reset(){const t=this.world.landmarks.spawn;this.x=t.x,this.y=t.y,this.z=t.z,this.vx=this.vy=this.vz=0,this.yaw=0,this.pitch=.16,this.grounded=this._collidesAt(this.x,this.y-.03,this.z),this.walking=!1,this.sellCooldown=0,this.nearbyInteract=null}getEyePosition(){return{x:this.x,y:this.y+sh,z:this.z}}getLookDirection(){const t=Math.cos(this.pitch);return{x:-Math.sin(this.yaw)*t,y:Math.sin(this.pitch),z:-Math.cos(this.yaw)*t}}intersectsBlock(t,e,i){return this.x+Ze>t&&this.x-Ze<t+1&&this.y+vl>e&&this.y<e+1&&this.z+Ze>i&&this.z-Ze<i+1}isNearMainSell(){const t=this.world.landmarks.mainSellCenter;return Math.hypot(this.x-(t.x+.5),this.z-(t.z+.5))<=9.5}_collidesAt(t,e,i){const n=Math.floor(t-Ze+en),s=Math.floor(t+Ze-en),r=Math.floor(e+en),a=Math.floor(e+vl-en),l=Math.floor(i-Ze+en),c=Math.floor(i+Ze-en);for(let h=n;h<=s;h++)for(let d=r;d<=a;d++)for(let f=l;f<=c;f++)if(this.world.isSolid(h,d,f))return!0;return!1}_moveAxis(t,e){if(!e)return!1;const i=Math.max(1,Math.ceil(Math.abs(e)/.12)),n=e/i;for(let s=0;s<i;s++){const r=this[t];if(this[t]+=n,this._collidesAt(this.x,this.y,this.z)){let a=r,l=this[t];for(let c=0;c<9;c++)this[t]=(a+l)/2,this._collidesAt(this.x,this.y,this.z)?l=this[t]:a=this[t];return this[t]=a,t==="y"&&n<0&&(this.grounded=!0),t==="x"?this.vx=0:t==="y"?this.vy=0:this.vz=0,!0}}return!1}applyLook(t,e){this.yaw-=t,this.pitch=Math.max(-1.5,Math.min(1.5,this.pitch-e))}update(t,{moveX:e=0,moveZ:i=0,jump:n=!1,sprint:s=!1}={}){if(!Number.isFinite(t)||t<=0)return;t=Math.min(t,.06),this.pitch=Math.max(-1.5,Math.min(1.5,this.pitch));let r=Number(e)||0,a=Number(i)||0;const l=Math.hypot(r,a);l>1&&(r/=l,a/=l),this.walking=l>.08;const c=Math.max(1,Math.ceil(t/.012)),h=t/c;for(let f=0;f<c;f++){const p=this.world.getBlock(Math.floor(this.x),Math.floor(this.y+en),Math.floor(this.z));this.inWater=p===z.WATER;const g=this.inWater?3.2:s?bd:Md;this.vx=(r*Math.cos(this.yaw)-a*Math.sin(this.yaw))*g,this.vz=(-r*Math.sin(this.yaw)-a*Math.cos(this.yaw))*g;const _=this._moveAxis("x",this.vx*h),m=this._moveAxis("z",this.vz*h);this.inWater?(this.vy=n?4.2:Math.max(-2.5,this.vy-8*h),n&&(_||m)&&(this.vy=yl)):(n&&this.grounded&&(this.vy=yl,this.grounded=!1),this.vy=Math.max(-32,this.vy-yd*h)),this.grounded=!1,this._moveAxis("y",this.vy*h),this.x=Math.max(2+Ze,Math.min(this.world.sizeX-2-Ze,this.x)),this.z=Math.max(2+Ze,Math.min(this.world.sizeZ-2-Ze,this.z)),this.y<nt+1&&!this.inWater&&(this.y=nt+1,this.vy=0,this.grounded=!0)}this.sellCooldown=Math.max(0,this.sellCooldown-t);const d=this.world.landmarks.mainSellBounds;if(this.x>=d.minX-.1&&this.x<=d.maxX+1.1&&this.z>=d.minZ-.1&&this.z<=d.maxZ+1.1&&this.economy.getBackpackUsed()>0&&this.sellCooldown<=0)this.sellCooldown=.6,this.economy.sellAllBackpack({x:this.x,y:this.y+1.8,z:this.z},{atMainSell:!0});else if(this.economy.getBackpackUsed()>0&&this.sellCooldown<=0&&this.logistics?.stations?.size>0){for(const f of this.logistics.stations.values())if(Math.hypot(this.x-(f.x+.5),this.z-(f.z+.5))<=2.2){const p=this.logistics.depositPlayerBackpackToStation(f.id,{respectLocks:!1});p.moved>0&&(this.sellCooldown=.6,this.bus?.emit("stationDeposited",{station:f,moved:p.moved,worldPos:{x:f.x+.5,y:f.y+1.6,z:f.z+.5}}));break}}this.nearbyInteract=this._findNearbyInteract()}_findNearbyInteract(){let t=null,e=4.6;const i=this.world.landmarks.chiefPos,n=Math.hypot(this.x-i.x,this.z-i.z);n<e&&(e=n,t={kind:"chief",id:"chief",label:"与「愚公村长」交谈（仓库 / 订单 / 召集子孙）"});const s=[{kind:"workbench",pos:this.world.landmarks.stations.workbench,label:"使用「工具台」"},{kind:"furnace",pos:this.world.landmarks.stations.furnace,label:"使用「村营熔炉」"},{kind:"chief",pos:this.world.landmarks.stations.storage,label:"打开「村营仓库」"},{kind:"enchant",pos:this.world.landmarks.stations.enchant,label:"使用「附魔台」"}];for(const r of s){const a=Math.hypot(this.x-(r.pos.x+.5),this.z-(r.pos.z+.5));a<e&&(e=a,t={kind:r.kind,id:r.kind,label:r.label})}for(const r of this.logistics.stations.values()){const a=Math.hypot(this.x-(r.x+.5),this.z-(r.z+.5));a<1.8&&a<e&&(e=a,t={kind:"station",id:r.id,label:`管理 ${r.name}`,station:r})}if(this.workerMachine){const r={working:"运转中",seeking_rock:"自动转向寻找新矿壁",hauling_sell:"自动前往中转站卸货",returning_work:"卸货完毕返岗中",no_driver:"待机·缺司机",hopper_full:"货斗已满",exhausted:"周边已挖空",locked_zone:"王屋山未解锁"};for(const a of this.workerMachine.machines){const l=Math.hypot(this.x-(a.x+a.sizeX/2),this.z-(a.z+a.sizeZ/2));if(l<4.8&&l<e){e=l;const c=r[a.status]||a.status;t={kind:"machine",id:a.id,label:`调度 ${a.name}（${c} · 指派司机 / 回收）`,machine:a}}}}return t}serialize(){return{x:this.x,y:this.y,z:this.z,yaw:this.yaw,pitch:this.pitch}}deserialize(t){return!t||!Number.isFinite(t.x)||!Number.isFinite(t.y)||!Number.isFinite(t.z)?!1:(this.x=Math.max(2,Math.min(this.world.sizeX-2,t.x)),this.z=Math.max(2,Math.min(this.world.sizeZ-2,t.z)),this.y=Math.max(nt+1,Math.min(this.world.sizeY-2,t.y)),this.yaw=Number.isFinite(t.yaw)?t.yaw:0,this.pitch=Number.isFinite(t.pitch)?Math.max(-1.5,Math.min(1.5,t.pitch)):.16,this.vx=this.vy=this.vz=0,this.grounded=this._collidesAt(this.x,this.y-.03,this.z),!0)}}const Ml=.42,bl=1.5,jr=55,Jr=360,zi=16,Mr={panorama:{id:"panorama",label:"全景",targetX:128,targetY:16,targetZ:88,yaw:0,pitch:1,distance:215},topdown:{id:"topdown",label:"正俯视",targetX:128,targetY:14,targetZ:88,yaw:0,pitch:1.48,distance:235},taihang:{id:"taihang",label:"太行山",targetX:68,targetY:22,targetZ:68,yaw:.12,pitch:.92,distance:138},wangwu:{id:"wangwu",label:"王屋山",targetX:188,targetY:26,targetZ:66,yaw:-.12,pitch:.92,distance:148},village:{id:"village",label:"愚公村",targetX:96,targetY:8,targetZ:144,yaw:0,pitch:.88,distance:92}};function _i(o,t,e){return Math.max(t,Math.min(e,o))}function wd(o,t,e){let i=(t-o+Math.PI)%(Math.PI*2)-Math.PI;return i<-Math.PI&&(i+=Math.PI*2),o+i*e}class Td{constructor(t=256,e=256){this.worldSizeX=t,this.worldSizeZ=e,this.active=!1,this.presetId="panorama";const i=Mr.panorama;this.targetX=i.targetX,this.targetY=i.targetY,this.targetZ=i.targetZ,this.yaw=i.yaw,this.pitch=i.pitch,this.distance=i.distance,this.desiredTargetX=i.targetX,this.desiredTargetY=i.targetY,this.desiredTargetZ=i.targetZ,this.desiredYaw=i.yaw,this.desiredPitch=i.pitch,this.desiredDistance=i.distance}enter(t="panorama",{snap:e=!0}={}){this.active=!0,this.applyPreset(t,{snap:e})}exit(){this.active=!1}applyPreset(t,{snap:e=!1}={}){const i=Mr[t]||Mr.panorama;this.presetId=i.id,this.desiredTargetX=_i(i.targetX,zi,this.worldSizeX-zi),this.desiredTargetY=i.targetY,this.desiredTargetZ=_i(i.targetZ,zi,this.worldSizeZ-zi),this.desiredYaw=i.yaw,this.desiredPitch=_i(i.pitch,Ml,bl),this.desiredDistance=_i(i.distance,jr,Jr),e&&(this.targetX=this.desiredTargetX,this.targetY=this.desiredTargetY,this.targetZ=this.desiredTargetZ,this.yaw=this.desiredYaw,this.pitch=this.desiredPitch,this.distance=this.desiredDistance)}pan(t,e){if(!t&&!e)return;this.presetId=null;const i=Math.sin(this.desiredYaw),n=Math.cos(this.desiredYaw),s=t*n-e*i,r=-t*i-e*n;this.desiredTargetX=_i(this.desiredTargetX+s,zi,this.worldSizeX-zi),this.desiredTargetZ=_i(this.desiredTargetZ+r,zi,this.worldSizeZ-zi)}panByPixels(t,e){const i=this.desiredDistance*.0018;this.pan(-t*i,e*i)}orbit(t,e){!t&&!e||(this.presetId=null,this.desiredYaw+=t,this.desiredPitch=_i(this.desiredPitch+e,Ml,bl))}zoom(t){t&&(this.presetId=null,this.desiredDistance=_i(this.desiredDistance+t,jr,Jr))}zoomByFactor(t){!Number.isFinite(t)||t<=0||(this.presetId=null,this.desiredDistance=_i(this.desiredDistance*t,jr,Jr))}update(t,{moveX:e=0,moveZ:i=0,rotateYaw:n=0,sprint:s=!1}={}){if(!this.active)return;const r=Math.min(.1,Math.max(0,t));if(e||i){const l=(s?1.8:1)*Math.max(45,this.desiredDistance*.65);this.pan(e*l*r,i*l*r)}n&&this.orbit(n*1.45*r,0);const a=1-Math.exp(-10*r);this.targetX+=(this.desiredTargetX-this.targetX)*a,this.targetY+=(this.desiredTargetY-this.targetY)*a,this.targetZ+=(this.desiredTargetZ-this.targetZ)*a,this.yaw=wd(this.yaw,this.desiredYaw,a),this.pitch+=(this.desiredPitch-this.pitch)*a,this.distance+=(this.desiredDistance-this.distance)*a}getCameraPose(){const t=Math.cos(this.pitch),e=Math.sin(this.pitch),i=this.distance*t,n=this.targetX+Math.sin(this.yaw)*i,s=this.targetY+this.distance*e,r=this.targetZ+Math.cos(this.yaw)*i;return{position:[n,s,r],lookAt:[this.targetX,this.targetY,this.targetZ],wide:.78}}}const dn=Ki.wood_pick,Sl=Ki.stone_pick,Pr=Ki.iron_pick,wl=Rs.small_excavator,Ns=th[0],br=5,rh=[{id:0,title:"双山压村口",from:{position:[127,94,196],lookAt:[124,27,93]},to:{position:[95.5,8.2,134],lookAt:[95.5,25,108]},lines:[{speaker:"旁白",mood:"normal",cue:"scene",emote:"",text:"太行、王屋二山，方七百里，高万仞。北山愚公者，年且九十，面山而居。",duration:4.3,stage:{chief:{x:95.5,y:5,z:145.6,yaw:Math.PI,action:"idle"},zhisou:null}},{speaker:"老愚公",mood:"grumpy",cue:"grumpy",emote:"💢 挡路！",text:"啧，出门买斤盐都得绕山走三天……这破山，挡路挡得老夫心烦！",duration:3.9,stage:{chief:{x:95.5,y:5,z:145.2,yaw:Math.PI,action:"point_north"},zhisou:{x:98.4,y:5,z:146.5,yaw:-Math.PI*.72,action:"idle"}}}]},{id:1,title:"智叟来访",from:{position:[95.2,7.6,139],lookAt:[95.2,6.2,146.2]},to:{position:[95.2,7.1,141.4],lookAt:[95.2,6.3,146.2]},lines:[{speaker:"智叟",mood:"mock",cue:"mock",emote:"😏 就凭你？",text:"老头儿你疯啦？就凭你残年余力，连山上一根毛都削不动，还想把太行、王屋全搬空？",duration:4.3,stage:{chief:{x:93.6,y:5,z:146.2,yaw:Math.PI/2,action:"listen_annoyed"},zhisou:{x:96.8,y:5,z:146.2,yaw:-Math.PI/2,action:"mock"}}},{speaker:"老愚公",mood:"rally",cue:"rally",emote:"🔥 无穷匮也！",text:"我死了有儿子，儿子又有孙子。子子孙孙无穷匮也！山又不会自己长高，怕什么挖不平？",duration:4.5,stage:{chief:{x:93.8,y:5,z:146.2,yaw:Math.PI/2,action:"rally"},zhisou:{x:96.8,y:5,z:146.2,yaw:-Math.PI/2,action:"idle"}}}]},{id:2,title:"祖传基建",from:{position:[86.5,8.2,138.4],lookAt:[91.5,6,144.4]},to:{position:[99.2,7.6,138.6],lookAt:[94,6,144.8]},lines:[{speaker:"老愚公",mood:"laugh",cue:"laugh",emote:"🚜 上挖掘机！",text:"谁规定移山只能拿小锄头啃？先砍树搓镐子，再烧铁铺铁路、上矿车。回头连挖掘机我都给你整上！",duration:4.8,stage:{chief:{x:91.8,y:5,z:145,yaw:Math.PI*.78,action:"present"},zhisou:{x:95.6,y:5,z:145.4,yaw:-Math.PI*.58,action:"idle"}}},{speaker:"智叟",mood:"shock",cue:"shock",emote:"⁉️ 啥玩意儿?!",text:"……啥玩意儿？你管这叫愚公移山？！",duration:3.1,stage:{chief:{x:91.8,y:5,z:145,yaw:Math.PI*.55,action:"laugh"},zhisou:{x:95.8,y:5,z:145.4,yaw:-Math.PI*.55,action:"shock"}}}]},{id:3,title:"总工到任",from:{position:[95.5,7.5,140.4],lookAt:[95.5,6.4,145.6]},lines:[{speaker:"老愚公",mood:"rally",cue:"rally",emote:"👋 交给你了！",text:"乖孙，移山工程交给你当总工了！先从手边第一棵树干起，让智叟那老小子开开眼！",duration:5.2,stage:{chief:{x:95.5,y:5,z:145.6,yaw:Math.PI,action:"wave"},zhisou:{x:98.2,y:5,z:146.6,yaw:-Math.PI*.78,action:"listen_annoyed"}},choices:[{label:"包在我身上，先砍树！",reply:{speaker:"老愚公",mood:"laugh",cue:"laugh",emote:"😄 痛快！",text:"痛快！快去砍下第一棵树搓木镐，老夫在村口给你压阵！",duration:2.8,stage:{chief:{x:95.5,y:5,z:145.6,yaw:Math.PI,action:"laugh"},zhisou:{x:98.6,y:5,z:147.2,yaw:-Math.PI*.8,action:"listen_annoyed"}}}},{label:"挖掘机安排，智叟等着瞧！",reply:{speaker:"智叟",mood:"shock",cue:"shock",emote:"😱 先撤了！",text:"真、真要上挖掘机啊？！溜了溜了，你们爷孙俩慢慢挖！",duration:2.8,stage:{chief:{x:95.5,y:5,z:145.6,yaw:Math.PI,action:"laugh"},zhisou:{x:99.6,y:5,z:148.2,yaw:-Math.PI*.4,action:"shock"}}}}]}]}],Ed=rh.flatMap(o=>{const t=o.lines.reduce((i,n)=>i+n.duration,0);let e=0;return o.lines.map(i=>{const n={...i,scene:o,offset:e,sceneDuration:t};return e+=i.duration,n})}),Ad=[{text:"好身手！转身回村口，咱们去搓把趁手的家伙！"},{text:`木镐到手！破岩等级升到 Lv.${dn.power}，现在能稳稳凿开山石、煤矿和铁矿了！`},{text:"咔咔带劲！看看右上角的太行山进度，山已经开始掉血啦！"},{text:"叮当响，进账啦！村长那儿还有高薪订单，交货能拿金币。"},{title:"新手开荒完成",text:"瞧见没？子孙自己扛着镐子上山，满包还会自己跑回来卖钱！接下来烧铁、铺铁路、造挖掘机，咱们把两座山都移平！",reply:"……等等，你们家怎么真的越生越多？！",duration:10}],Qr={coal:{text:"哟，挖出煤炭了！这玩意儿能烧铁锭，先别急着全卖光。"},iron:{title:"开炉炼铁",text:`挖到铁矿了！去村营熔炉加煤炼铁，攒齐 ${Pr.craft.iron_ingot} 铁锭和 ${Pr.craft.wood} 原木就能打铁镐。铁矿和煤炭可以在「仓库」设为「留存入库」。`,target:"furnace"},rails:{title:"修第一条铁路",text:"去「制作」页做中转站、铁轨和矿车。从随身栏建好前线中转站，铺轨连到村口主售卖点，再点开中转站派车。以后扩容、收车也在站里操作。"},railway:{title:"铁路通车",text:"矿车一响，黄金万两！回头用红石和金锭做动力铁轨，约每隔 10 格铺一根，让矿车加速滑行！"},excavator:{title:"机械上场",text:"时代变了，乖孙！打开底部「工程」，在「子孙」页把工具升级成挖掘机和神机，就能自动平山开矿！"},wangwu:{title:"王屋山开放",text:"王屋山开放了！往东北走，那儿有金矿、红石和玄玉晶。",reply:"还真让你们挖出一条路来了？！",target:"wangwu"}},Rd={text:"太行已平，王屋已夷！智叟老弟，这回服气了吧？",reply:"服了服了……你家挖掘机招不招门卫，我也想入伙！"};function Es(o,t,e,i){return{label:o,x:t,y:e,z:i}}function Tl(o,t,e){const{x:i,y:n,z:s}=o.landmarks.stations[t];return Es(e,i+.5,n+1.25,s+.5)}function to(o){const{y:t}=o.landmarks.spawn;return[[87,139],[107,139]].map(([e,i])=>{let n=t;for(;n<t+4&&o.getBlock(e,n,i)!==z.WOOD;)n++;return Es("原木",e+.5,n===t+4?t+1.2:n+.75,i+.5)})}function eo(o,t){const e=Ki[t].stoneTime;return[...o.unlockedTools].some(i=>Ki[i]?.stoneTime<=e)}function Ui(o,t,e){return o.map((i,n)=>i+(t[n]-i)*e)}class Cd{constructor(){this.reset()}reset(){this.storySeen=!1,this.tutorialStep=0,this.tipsShown=new Set,this.pendingTips=new Set,this.soldAtVillage=!1,this.introLines=[...Ed],this.lineIndex=0,this.lineElapsed=0,this.feedback=null,this.notice=null,this.noticeRemaining=0,this.dirty=!1}restore(t,e){if(this.reset(),this.storySeen=!0,!t)this.soldAtVillage=e.economy.totalGoldEarned>0,this.sync(e,{feedback:!1});else{this.tutorialStep=Number.isInteger(t.tutorialStep)?Math.min(br,Math.max(0,t.tutorialStep)):0,this.soldAtVillage=t.soldAtVillage===!0;for(const i of["tipsShown","pendingTips"])Array.isArray(t[i])&&(this[i]=new Set(t[i].filter(n=>Object.hasOwn(Qr,n))));for(const i of this.tipsShown)this.pendingTips.delete(i)}this.dirty=!1}serialize(){return{storySeen:this.storySeen,tutorialStep:this.tutorialStep,tipsShown:[...this.tipsShown],pendingTips:[...this.pendingTips],soldAtVillage:this.soldAtVillage}}get introLine(){return this.introLines[this.lineIndex]}get introLineProgress(){const t=this.introLine;return!t||!t.duration?1:Math.min(1,Math.max(0,this.lineElapsed/t.duration))}updateIntro(t){for(this.lineElapsed+=t;this.introLine&&this.lineElapsed>=this.introLine.duration;)this.lineElapsed-=this.introLine.duration,this.lineIndex++}get introClosing(){return!!this.introLine&&this.lineIndex===this.introLines.length-1&&this.introLine.duration-this.lineElapsed<.35}advanceIntro(){this.lineIndex++,this.lineElapsed=0}chooseIntroReply(t){const e=this.introLine,i=e?.choices?.[t];if(!i?.reply)return!1;const n={...i.reply,scene:e.scene,offset:e.offset+e.duration,sceneDuration:e.sceneDuration+i.reply.duration,isReply:!0};return this.introLines.splice(this.lineIndex+1,0,n),this.lineIndex++,this.lineElapsed=0,!0}introStageBeat(t=!1){const e=this.introLine;return e?{speaker:e.speaker,mood:e.mood??"normal",emote:e.emote??"",stage:e.stage??null,talking:t}:null}introCamera(t){const e=this.introLine;if(!e)return null;const{scene:i,offset:n,sceneDuration:s}=e,r=t.getEyePosition(),a=t.getLookDirection(),l={position:[r.x,r.y,r.z],lookAt:[r.x+a.x*25,r.y+a.y*25,r.z+a.z*25]};if(i.id===3){const f={position:[95.5,7.1,141.6],lookAt:[95.5,6.4,145.6]};if(e.isReply){const m=Math.min(1,this.lineElapsed/e.duration),u=m*m*(3-2*m);return{position:Ui(f.position,l.position,u),lookAt:Ui(f.lookAt,l.lookAt,u),wide:0}}const p=Math.min(1,this.lineElapsed/e.duration);if(p<.6){const m=p/.6,u=m*m*(3-2*m);return{position:Ui(i.from.position,f.position,u),lookAt:Ui(i.from.lookAt,f.lookAt,u),wide:0}}const g=(p-.6)/.4,_=g*g*(3-2*g);return{position:Ui(f.position,l.position,_),lookAt:Ui(f.lookAt,l.lookAt,_),wide:0}}const c=Math.min(1,(n+this.lineElapsed)/s),h=c*c*(3-2*c),d=i.to??l;return{position:Ui(i.from.position,d.position,h),lookAt:Ui(i.from.lookAt,d.lookAt,h),wide:i===rh[0]?1-h:0}}finishIntro(){this.storySeen=!0}skipTutorial(){this.tutorialStep=br,this.feedback=this.notice=null}get tutorialActive(){return this.tutorialStep<br}hubTab(t,e){return this.tutorialStep===1||this.tutorialStep===2?"equip":this.tutorialStep===4&&t.gold>=Ns?"crew":e}recordSale(t){t<=0||this.soldAtVillage||(this.soldAtVillage=!0,this.dirty=!0)}recordMined(t){for(const e of t)(e.resource==="coal"||e.resource==="iron")&&this.queueTip(e.resource)}queueTip(t){this.tipsShown.has(t)||this.pendingTips.has(t)||(this.pendingTips.add(t),this.dirty=!0)}sync({economy:t,logistics:e,workerMachine:i},{feedback:n=!0}={}){const s=eo(t,dn.id),r=eo(t,Sl.id),a=[t.getAvailableResource("wood")>=dn.craft.wood||s,s,r,this.soldAtVillage,i.workers.length>0];for(;this.tutorialActive&&a[this.tutorialStep];)n&&(this.feedback=Ad[this.tutorialStep]),this.tutorialStep++,this.dirty=!0;t.getAvailableResource("iron")>0&&this.queueTip("iron"),t.getAvailableResource("coal")>0&&this.queueTip("coal"),(t.materials.iron_ingot>=Pr.craft.iron_ingot||eo(t,Pr.id))&&this.queueTip("rails"),!this.tutorialActive&&(e.stations?.size>3||e.rails?.size>28)&&e.minecarts.some(l=>e.stations.get(l.stationId)?.connected)&&this.queueTip("railway"),(t.gold>=wl.price||t.canAffordRecipe(wl.craftCost)||i.machines.length)&&this.queueTip("excavator"),t.wangwuUnlocked&&this.queueTip("wangwu")}updateNotice(t,e){if(!e)return null;if(this.notice){if(this.noticeRemaining-=t,this.noticeRemaining>0)return this.notice;this.notice=null}if(this.feedback)this.notice=this.feedback,this.feedback=null;else{const i=Object.keys(Qr).find(n=>this.pendingTips.has(n)&&(!this.tutorialActive||n==="coal"&&this.tutorialStep>=2));if(!i)return null;this.notice=Qr[i],this.tipsShown.add(i),this.pendingTips.delete(i),this.dirty=!0}return this.noticeRemaining=this.notice.duration??(this.notice.title?8:4),this.notice}guide({economy:t,world:e}){const i=t.getAvailableResource("wood"),n=t.getAvailableResource("stone"),s=e.landmarks.spawn.y,r=()=>[Tl(e,"workbench","工程工作台")],a="使用工程工作台，或打开底部「工程」的「装备」页。";switch(this.tutorialStep){case 0:return{title:"收集原木",progress:`${i} / ${dn.craft.wood} 原木`,text:"走近村旁的树，瞄准树干并持续砍伐，收集原木。村里的树会再长。",targets:to(e)};case 1:return{title:"制作木镐",progress:`${i} / ${dn.craft.wood} 原木`,text:`${a} 用 ${dn.craft.wood} 原木做木镐。工具永不损坏！`,action:"equip",targets:i>=dn.craft.wood?r():to(e)};case 2:{const l=Sl.craft,c=i>=l.wood&&n>=l.stone;return{title:"初凿太行，打造石镐",progress:`原木 ${i}/${l.wood} · 山石 ${n}/${l.stone}`,text:c?`${a} 做把石镐，挖山石更快。`:n>=l.stone?`山石够了！再去砍原木，凑齐 ${l.wood} 原木后回工作台。`:`沿石板路往北走，切换到${t.getTool().name}开采山石。凑齐 ${l.wood} 原木和 ${l.stone} 山石后回工作台。`,action:c?"equip":"",targets:c?r():n>=l.stone?to(e):[Es("太行山脚",95.5,s+3,125.5)]}}case 3:{const l=e.landmarks.mainSellCenter;return{title:"在主售卖点赚第一笔金币",text:"带着土石走上村口金色售卖台，背包里的货就会自动换成金币。想留的矿石可在「仓库」设为留存入库。",targets:[Es("主售卖点",l.x+.5,l.y+.8,l.z+.5)]}}case 4:{const l=t.gold>=Ns;return{title:"召集第一位愚公子孙",progress:`${t.gold} / ${Ns} 金`,text:l?"打开底部「工程」，到「子孙」页召集第一位子孙！":`一个人挖山哪够？再挖几趟土石来卖，或者交村长订单，攒够 ${Ns} 金来找我摇人！`,action:l?"crew":"",targets:[]}}default:return null}}noticeTargets(t,e){return t?.target==="furnace"?[Tl(e,"furnace","村营熔炉")]:t?.target==="wangwu"?[Es("王屋山",174.5,e.landmarks.spawn.y+5,123.5)]:[]}}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Wa="170",kd=0,El=1,Pd=2,oh=1,Id=2,Si=3,Pi=0,Fe=1,oi=2,Yi=0,$n=1,Al=2,Rl=3,Cl=4,Ld=5,pn=100,Dd=101,zd=102,Ud=103,Nd=104,Bd=200,Od=201,Fd=202,Hd=203,jo=204,Jo=205,Gd=206,Vd=207,Wd=208,Xd=209,qd=210,$d=211,Yd=212,Zd=213,Kd=214,Qo=0,ta=1,ea=2,Kn=3,ia=4,na=5,sa=6,ra=7,Xa=0,jd=1,Jd=2,Ri=0,Qd=1,tu=2,eu=3,iu=4,nu=5,su=6,ru=7,ah=300,jn=301,Jn=302,oa=303,aa=304,Hr=306,la=1e3,gn=1001,ca=1002,Se=1003,ou=1004,Bs=1005,fi=1006,io=1007,$i=1008,Ii=1009,lh=1010,ch=1011,ks=1012,qa=1013,_n=1014,pi=1015,Ps=1016,$a=1017,Ya=1018,Qn=1020,hh=35902,dh=1021,uh=1022,ai=1023,fh=1024,ph=1025,Yn=1026,ts=1027,Za=1028,Ka=1029,mh=1030,ja=1031,Ja=1033,Sr=33776,wr=33777,Tr=33778,Er=33779,ha=35840,da=35841,ua=35842,fa=35843,pa=36196,ma=37492,ga=37496,_a=37808,xa=37809,va=37810,ya=37811,Ma=37812,ba=37813,Sa=37814,wa=37815,Ta=37816,Ea=37817,Aa=37818,Ra=37819,Ca=37820,ka=37821,Ar=36492,Pa=36494,Ia=36495,gh=36283,La=36284,Da=36285,za=36286,au=3200,lu=3201,_h=0,cu=1,Wi="",be="srgb",is="srgb-linear",Gr="linear",oe="srgb",bn=7680,kl=519,hu=512,du=513,uu=514,xh=515,fu=516,pu=517,mu=518,gu=519,Ua=35044,Pl="300 es",Ai=2e3,Ir=2001;class ns{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const n=this._listeners[t];if(n!==void 0){const s=n.indexOf(e);s!==-1&&n.splice(s,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const n=i.slice(0);for(let s=0,r=n.length;s<r;s++)n[s].call(this,t);t.target=null}}}const ke=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Rr=Math.PI/180,Na=180/Math.PI;function Zi(){const o=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ke[o&255]+ke[o>>8&255]+ke[o>>16&255]+ke[o>>24&255]+"-"+ke[t&255]+ke[t>>8&255]+"-"+ke[t>>16&15|64]+ke[t>>24&255]+"-"+ke[e&63|128]+ke[e>>8&255]+"-"+ke[e>>16&255]+ke[e>>24&255]+ke[i&255]+ke[i>>8&255]+ke[i>>16&255]+ke[i>>24&255]).toLowerCase()}function Oe(o,t,e){return Math.max(t,Math.min(e,o))}function _u(o,t){return(o%t+t)%t}function no(o,t,e){return(1-e)*o+e*t}function ui(o,t){switch(t.constructor){case Float32Array:return o;case Uint32Array:return o/4294967295;case Uint16Array:return o/65535;case Uint8Array:return o/255;case Int32Array:return Math.max(o/2147483647,-1);case Int16Array:return Math.max(o/32767,-1);case Int8Array:return Math.max(o/127,-1);default:throw new Error("Invalid component type.")}}function ae(o,t){switch(t.constructor){case Float32Array:return o;case Uint32Array:return Math.round(o*4294967295);case Uint16Array:return Math.round(o*65535);case Uint8Array:return Math.round(o*255);case Int32Array:return Math.round(o*2147483647);case Int16Array:return Math.round(o*32767);case Int8Array:return Math.round(o*127);default:throw new Error("Invalid component type.")}}class Xt{constructor(t=0,e=0){Xt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Oe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),n=Math.sin(e),s=this.x-t.x,r=this.y-t.y;return this.x=s*i-r*n+t.x,this.y=s*n+r*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ht{constructor(t,e,i,n,s,r,a,l,c){Ht.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,s,r,a,l,c)}set(t,e,i,n,s,r,a,l,c){const h=this.elements;return h[0]=t,h[1]=n,h[2]=a,h[3]=e,h[4]=s,h[5]=l,h[6]=i,h[7]=r,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,s=this.elements,r=i[0],a=i[3],l=i[6],c=i[1],h=i[4],d=i[7],f=i[2],p=i[5],g=i[8],_=n[0],m=n[3],u=n[6],y=n[1],v=n[4],x=n[7],E=n[2],w=n[5],S=n[8];return s[0]=r*_+a*y+l*E,s[3]=r*m+a*v+l*w,s[6]=r*u+a*x+l*S,s[1]=c*_+h*y+d*E,s[4]=c*m+h*v+d*w,s[7]=c*u+h*x+d*S,s[2]=f*_+p*y+g*E,s[5]=f*m+p*v+g*w,s[8]=f*u+p*x+g*S,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],r=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*r*h-e*a*c-i*s*h+i*a*l+n*s*c-n*r*l}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],r=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=h*r-a*c,f=a*l-h*s,p=c*s-r*l,g=e*d+i*f+n*p;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=d*_,t[1]=(n*c-h*i)*_,t[2]=(a*i-n*r)*_,t[3]=f*_,t[4]=(h*e-n*l)*_,t[5]=(n*s-a*e)*_,t[6]=p*_,t[7]=(i*l-c*e)*_,t[8]=(r*e-i*s)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,s,r,a){const l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*r+c*a)+r+t,-n*c,n*l,-n*(-c*r+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(so.makeScale(t,e)),this}rotate(t){return this.premultiply(so.makeRotation(-t)),this}translate(t,e){return this.premultiply(so.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const so=new Ht;function vh(o){for(let t=o.length-1;t>=0;--t)if(o[t]>=65535)return!0;return!1}function Lr(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}function xu(){const o=Lr("canvas");return o.style.display="block",o}const Il={};function Ss(o){o in Il||(Il[o]=!0,console.warn(o))}function vu(o,t,e){return new Promise(function(i,n){function s(){switch(o.clientWaitSync(t,o.SYNC_FLUSH_COMMANDS_BIT,0)){case o.WAIT_FAILED:n();break;case o.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:i()}}setTimeout(s,e)})}function yu(o){const t=o.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Mu(o){const t=o.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Zt={enabled:!0,workingColorSpace:is,spaces:{},convert:function(o,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===oe&&(o.r=Ci(o.r),o.g=Ci(o.g),o.b=Ci(o.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(o.applyMatrix3(this.spaces[t].toXYZ),o.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===oe&&(o.r=Zn(o.r),o.g=Zn(o.g),o.b=Zn(o.b))),o},fromWorkingColorSpace:function(o,t){return this.convert(o,this.workingColorSpace,t)},toWorkingColorSpace:function(o,t){return this.convert(o,t,this.workingColorSpace)},getPrimaries:function(o){return this.spaces[o].primaries},getTransfer:function(o){return o===Wi?Gr:this.spaces[o].transfer},getLuminanceCoefficients:function(o,t=this.workingColorSpace){return o.fromArray(this.spaces[t].luminanceCoefficients)},define:function(o){Object.assign(this.spaces,o)},_getMatrix:function(o,t,e){return o.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(o){return this.spaces[o].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(o=this.workingColorSpace){return this.spaces[o].workingColorSpaceConfig.unpackColorSpace}};function Ci(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function Zn(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}const Ll=[.64,.33,.3,.6,.15,.06],Dl=[.2126,.7152,.0722],zl=[.3127,.329],Ul=new Ht().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Nl=new Ht().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Zt.define({[is]:{primaries:Ll,whitePoint:zl,transfer:Gr,toXYZ:Ul,fromXYZ:Nl,luminanceCoefficients:Dl,workingColorSpaceConfig:{unpackColorSpace:be},outputColorSpaceConfig:{drawingBufferColorSpace:be}},[be]:{primaries:Ll,whitePoint:zl,transfer:oe,toXYZ:Ul,fromXYZ:Nl,luminanceCoefficients:Dl,outputColorSpaceConfig:{drawingBufferColorSpace:be}}});let Sn;class bu{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Sn===void 0&&(Sn=Lr("canvas")),Sn.width=t.width,Sn.height=t.height;const i=Sn.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=Sn}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Lr("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const n=i.getImageData(0,0,t.width,t.height),s=n.data;for(let r=0;r<s.length;r++)s[r]=Ci(s[r]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(Ci(e[i]/255)*255):e[i]=Ci(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Su=0;class yh{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Su++}),this.uuid=Zi(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let s;if(Array.isArray(n)){s=[];for(let r=0,a=n.length;r<a;r++)n[r].isDataTexture?s.push(ro(n[r].image)):s.push(ro(n[r]))}else s=ro(n);i.url=s}return e||(t.images[this.uuid]=i),i}}function ro(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?bu.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let wu=0;class Ie extends ns{constructor(t=Ie.DEFAULT_IMAGE,e=Ie.DEFAULT_MAPPING,i=gn,n=gn,s=fi,r=$i,a=ai,l=Ii,c=Ie.DEFAULT_ANISOTROPY,h=Wi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wu++}),this.uuid=Zi(),this.name="",this.source=new yh(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=s,this.minFilter=r,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Xt(0,0),this.repeat=new Xt(1,1),this.center=new Xt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ht,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ah)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case la:t.x=t.x-Math.floor(t.x);break;case gn:t.x=t.x<0?0:1;break;case ca:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case la:t.y=t.y-Math.floor(t.y);break;case gn:t.y=t.y<0?0:1;break;case ca:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ie.DEFAULT_IMAGE=null;Ie.DEFAULT_MAPPING=ah;Ie.DEFAULT_ANISOTROPY=1;class xe{constructor(t=0,e=0,i=0,n=1){xe.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,s=this.w,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n+r[12]*s,this.y=r[1]*e+r[5]*i+r[9]*n+r[13]*s,this.z=r[2]*e+r[6]*i+r[10]*n+r[14]*s,this.w=r[3]*e+r[7]*i+r[11]*n+r[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,s;const l=t.elements,c=l[0],h=l[4],d=l[8],f=l[1],p=l[5],g=l[9],_=l[2],m=l[6],u=l[10];if(Math.abs(h-f)<.01&&Math.abs(d-_)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+_)<.1&&Math.abs(g+m)<.1&&Math.abs(c+p+u-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const v=(c+1)/2,x=(p+1)/2,E=(u+1)/2,w=(h+f)/4,S=(d+_)/4,R=(g+m)/4;return v>x&&v>E?v<.01?(i=0,n=.707106781,s=.707106781):(i=Math.sqrt(v),n=w/i,s=S/i):x>E?x<.01?(i=.707106781,n=0,s=.707106781):(n=Math.sqrt(x),i=w/n,s=R/n):E<.01?(i=.707106781,n=.707106781,s=0):(s=Math.sqrt(E),i=S/s,n=R/s),this.set(i,n,s,e),this}let y=Math.sqrt((m-g)*(m-g)+(d-_)*(d-_)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(m-g)/y,this.y=(d-_)/y,this.z=(f-h)/y,this.w=Math.acos((c+p+u-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Tu extends ns{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new xe(0,0,t,e),this.scissorTest=!1,this.viewport=new xe(0,0,t,e);const n={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:fi,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const s=new Ie(n,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);s.flipY=!1,s.generateMipmaps=i.generateMipmaps,s.internalFormat=i.internalFormat,this.textures=[];const r=i.count;for(let a=0;a<r;a++)this.textures[a]=s.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,s=this.textures.length;n<s;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,n=t.textures.length;i<n;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new yh(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class xn extends Tu{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class Mh extends Ie{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Se,this.minFilter=Se,this.wrapR=gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Eu extends Ie{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Se,this.minFilter=Se,this.wrapR=gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Is{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,s,r,a){let l=i[n+0],c=i[n+1],h=i[n+2],d=i[n+3];const f=s[r+0],p=s[r+1],g=s[r+2],_=s[r+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d;return}if(a===1){t[e+0]=f,t[e+1]=p,t[e+2]=g,t[e+3]=_;return}if(d!==_||l!==f||c!==p||h!==g){let m=1-a;const u=l*f+c*p+h*g+d*_,y=u>=0?1:-1,v=1-u*u;if(v>Number.EPSILON){const E=Math.sqrt(v),w=Math.atan2(E,u*y);m=Math.sin(m*w)/E,a=Math.sin(a*w)/E}const x=a*y;if(l=l*m+f*x,c=c*m+p*x,h=h*m+g*x,d=d*m+_*x,m===1-a){const E=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=E,c*=E,h*=E,d*=E}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,i,n,s,r){const a=i[n],l=i[n+1],c=i[n+2],h=i[n+3],d=s[r],f=s[r+1],p=s[r+2],g=s[r+3];return t[e]=a*g+h*d+l*p-c*f,t[e+1]=l*g+h*f+c*d-a*p,t[e+2]=c*g+h*p+a*f-l*d,t[e+3]=h*g-a*d-l*f-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,n=t._y,s=t._z,r=t._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(n/2),d=a(s/2),f=l(i/2),p=l(n/2),g=l(s/2);switch(r){case"XYZ":this._x=f*h*d+c*p*g,this._y=c*p*d-f*h*g,this._z=c*h*g+f*p*d,this._w=c*h*d-f*p*g;break;case"YXZ":this._x=f*h*d+c*p*g,this._y=c*p*d-f*h*g,this._z=c*h*g-f*p*d,this._w=c*h*d+f*p*g;break;case"ZXY":this._x=f*h*d-c*p*g,this._y=c*p*d+f*h*g,this._z=c*h*g+f*p*d,this._w=c*h*d-f*p*g;break;case"ZYX":this._x=f*h*d-c*p*g,this._y=c*p*d+f*h*g,this._z=c*h*g-f*p*d,this._w=c*h*d+f*p*g;break;case"YZX":this._x=f*h*d+c*p*g,this._y=c*p*d+f*h*g,this._z=c*h*g-f*p*d,this._w=c*h*d-f*p*g;break;case"XZY":this._x=f*h*d-c*p*g,this._y=c*p*d-f*h*g,this._z=c*h*g+f*p*d,this._w=c*h*d+f*p*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],n=e[4],s=e[8],r=e[1],a=e[5],l=e[9],c=e[2],h=e[6],d=e[10],f=i+a+d;if(f>0){const p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-l)*p,this._y=(s-c)*p,this._z=(r-n)*p}else if(i>a&&i>d){const p=2*Math.sqrt(1+i-a-d);this._w=(h-l)/p,this._x=.25*p,this._y=(n+r)/p,this._z=(s+c)/p}else if(a>d){const p=2*Math.sqrt(1+a-i-d);this._w=(s-c)/p,this._x=(n+r)/p,this._y=.25*p,this._z=(l+h)/p}else{const p=2*Math.sqrt(1+d-i-a);this._w=(r-n)/p,this._x=(s+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Oe(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,n=t._y,s=t._z,r=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+r*a+n*c-s*l,this._y=n*h+r*l+s*a-i*c,this._z=s*h+r*c+i*l-n*a,this._w=r*h-i*a-n*l-s*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,n=this._y,s=this._z,r=this._w;let a=r*t._w+i*t._x+n*t._y+s*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=r,this._x=i,this._y=n,this._z=s,this;const l=1-a*a;if(l<=Number.EPSILON){const p=1-e;return this._w=p*r+e*this._w,this._x=p*i+e*this._x,this._y=p*n+e*this._y,this._z=p*s+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,a),d=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=r*d+this._w*f,this._x=i*d+this._x*f,this._y=n*d+this._y*f,this._z=s*d+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class O{constructor(t=0,e=0,i=0){O.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Bl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Bl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,n=this.z,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6]*n,this.y=s[1]*e+s[4]*i+s[7]*n,this.z=s[2]*e+s[5]*i+s[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,n=this.z,s=t.elements,r=1/(s[3]*e+s[7]*i+s[11]*n+s[15]);return this.x=(s[0]*e+s[4]*i+s[8]*n+s[12])*r,this.y=(s[1]*e+s[5]*i+s[9]*n+s[13])*r,this.z=(s[2]*e+s[6]*i+s[10]*n+s[14])*r,this}applyQuaternion(t){const e=this.x,i=this.y,n=this.z,s=t.x,r=t.y,a=t.z,l=t.w,c=2*(r*n-a*i),h=2*(a*e-s*n),d=2*(s*i-r*e);return this.x=e+l*c+r*d-a*h,this.y=i+l*h+a*c-s*d,this.z=n+l*d+s*h-r*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,n=this.z,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*n,this.y=s[1]*e+s[5]*i+s[9]*n,this.z=s[2]*e+s[6]*i+s[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,n=t.y,s=t.z,r=e.x,a=e.y,l=e.z;return this.x=n*l-s*a,this.y=s*r-i*l,this.z=i*a-n*r,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return oo.copy(this).projectOnVector(t),this.sub(oo)}reflect(t){return this.sub(oo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Oe(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const oo=new O,Bl=new Is;class Ji{constructor(t=new O(1/0,1/0,1/0),e=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(ti.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(ti.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=ti.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const s=i.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let r=0,a=s.count;r<a;r++)t.isMesh===!0?t.getVertexPosition(r,ti):ti.fromBufferAttribute(s,r),ti.applyMatrix4(t.matrixWorld),this.expandByPoint(ti);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Os.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Os.copy(i.boundingBox)),Os.applyMatrix4(t.matrixWorld),this.union(Os)}const n=t.children;for(let s=0,r=n.length;s<r;s++)this.expandByObject(n[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,ti),ti.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(hs),Fs.subVectors(this.max,hs),wn.subVectors(t.a,hs),Tn.subVectors(t.b,hs),En.subVectors(t.c,hs),Ni.subVectors(Tn,wn),Bi.subVectors(En,Tn),nn.subVectors(wn,En);let e=[0,-Ni.z,Ni.y,0,-Bi.z,Bi.y,0,-nn.z,nn.y,Ni.z,0,-Ni.x,Bi.z,0,-Bi.x,nn.z,0,-nn.x,-Ni.y,Ni.x,0,-Bi.y,Bi.x,0,-nn.y,nn.x,0];return!ao(e,wn,Tn,En,Fs)||(e=[1,0,0,0,1,0,0,0,1],!ao(e,wn,Tn,En,Fs))?!1:(Hs.crossVectors(Ni,Bi),e=[Hs.x,Hs.y,Hs.z],ao(e,wn,Tn,En,Fs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ti).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ti).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(xi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),xi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),xi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),xi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),xi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),xi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),xi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),xi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(xi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const xi=[new O,new O,new O,new O,new O,new O,new O,new O],ti=new O,Os=new Ji,wn=new O,Tn=new O,En=new O,Ni=new O,Bi=new O,nn=new O,hs=new O,Fs=new O,Hs=new O,sn=new O;function ao(o,t,e,i,n){for(let s=0,r=o.length-3;s<=r;s+=3){sn.fromArray(o,s);const a=n.x*Math.abs(sn.x)+n.y*Math.abs(sn.y)+n.z*Math.abs(sn.z),l=t.dot(sn),c=e.dot(sn),h=i.dot(sn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const Au=new Ji,ds=new O,lo=new O;class ss{constructor(t=new O,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):Au.setFromPoints(t).getCenter(i);let n=0;for(let s=0,r=t.length;s<r;s++)n=Math.max(n,i.distanceToSquared(t[s]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ds.subVectors(t,this.center);const e=ds.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(ds,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(lo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ds.copy(t.center).add(lo)),this.expandByPoint(ds.copy(t.center).sub(lo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const vi=new O,co=new O,Gs=new O,Oi=new O,ho=new O,Vs=new O,uo=new O;class bh{constructor(t=new O,e=new O(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,vi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=vi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(vi.copy(this.origin).addScaledVector(this.direction,e),vi.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){co.copy(t).add(e).multiplyScalar(.5),Gs.copy(e).sub(t).normalize(),Oi.copy(this.origin).sub(co);const s=t.distanceTo(e)*.5,r=-this.direction.dot(Gs),a=Oi.dot(this.direction),l=-Oi.dot(Gs),c=Oi.lengthSq(),h=Math.abs(1-r*r);let d,f,p,g;if(h>0)if(d=r*l-a,f=r*a-l,g=s*h,d>=0)if(f>=-g)if(f<=g){const _=1/h;d*=_,f*=_,p=d*(d+r*f+2*a)+f*(r*d+f+2*l)+c}else f=s,d=Math.max(0,-(r*f+a)),p=-d*d+f*(f+2*l)+c;else f=-s,d=Math.max(0,-(r*f+a)),p=-d*d+f*(f+2*l)+c;else f<=-g?(d=Math.max(0,-(-r*s+a)),f=d>0?-s:Math.min(Math.max(-s,-l),s),p=-d*d+f*(f+2*l)+c):f<=g?(d=0,f=Math.min(Math.max(-s,-l),s),p=f*(f+2*l)+c):(d=Math.max(0,-(r*s+a)),f=d>0?s:Math.min(Math.max(-s,-l),s),p=-d*d+f*(f+2*l)+c);else f=r>0?-s:s,d=Math.max(0,-(r*f+a)),p=-d*d+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),n&&n.copy(co).addScaledVector(Gs,f),p}intersectSphere(t,e){vi.subVectors(t.center,this.origin);const i=vi.dot(this.direction),n=vi.dot(vi)-i*i,s=t.radius*t.radius;if(n>s)return null;const r=Math.sqrt(s-n),a=i-r,l=i+r;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,s,r,a,l;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,n=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,n=(t.min.x-f.x)*c),h>=0?(s=(t.min.y-f.y)*h,r=(t.max.y-f.y)*h):(s=(t.max.y-f.y)*h,r=(t.min.y-f.y)*h),i>r||s>n||((s>i||isNaN(i))&&(i=s),(r<n||isNaN(n))&&(n=r),d>=0?(a=(t.min.z-f.z)*d,l=(t.max.z-f.z)*d):(a=(t.max.z-f.z)*d,l=(t.min.z-f.z)*d),i>l||a>n)||((a>i||i!==i)&&(i=a),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,vi)!==null}intersectTriangle(t,e,i,n,s){ho.subVectors(e,t),Vs.subVectors(i,t),uo.crossVectors(ho,Vs);let r=this.direction.dot(uo),a;if(r>0){if(n)return null;a=1}else if(r<0)a=-1,r=-r;else return null;Oi.subVectors(this.origin,t);const l=a*this.direction.dot(Vs.crossVectors(Oi,Vs));if(l<0)return null;const c=a*this.direction.dot(ho.cross(Oi));if(c<0||l+c>r)return null;const h=-a*Oi.dot(uo);return h<0?null:this.at(h/r,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class re{constructor(t,e,i,n,s,r,a,l,c,h,d,f,p,g,_,m){re.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,s,r,a,l,c,h,d,f,p,g,_,m)}set(t,e,i,n,s,r,a,l,c,h,d,f,p,g,_,m){const u=this.elements;return u[0]=t,u[4]=e,u[8]=i,u[12]=n,u[1]=s,u[5]=r,u[9]=a,u[13]=l,u[2]=c,u[6]=h,u[10]=d,u[14]=f,u[3]=p,u[7]=g,u[11]=_,u[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new re().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,n=1/An.setFromMatrixColumn(t,0).length(),s=1/An.setFromMatrixColumn(t,1).length(),r=1/An.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*s,e[5]=i[5]*s,e[6]=i[6]*s,e[7]=0,e[8]=i[8]*r,e[9]=i[9]*r,e[10]=i[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,n=t.y,s=t.z,r=Math.cos(i),a=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(s),d=Math.sin(s);if(t.order==="XYZ"){const f=r*h,p=r*d,g=a*h,_=a*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=p+g*c,e[5]=f-_*c,e[9]=-a*l,e[2]=_-f*c,e[6]=g+p*c,e[10]=r*l}else if(t.order==="YXZ"){const f=l*h,p=l*d,g=c*h,_=c*d;e[0]=f+_*a,e[4]=g*a-p,e[8]=r*c,e[1]=r*d,e[5]=r*h,e[9]=-a,e[2]=p*a-g,e[6]=_+f*a,e[10]=r*l}else if(t.order==="ZXY"){const f=l*h,p=l*d,g=c*h,_=c*d;e[0]=f-_*a,e[4]=-r*d,e[8]=g+p*a,e[1]=p+g*a,e[5]=r*h,e[9]=_-f*a,e[2]=-r*c,e[6]=a,e[10]=r*l}else if(t.order==="ZYX"){const f=r*h,p=r*d,g=a*h,_=a*d;e[0]=l*h,e[4]=g*c-p,e[8]=f*c+_,e[1]=l*d,e[5]=_*c+f,e[9]=p*c-g,e[2]=-c,e[6]=a*l,e[10]=r*l}else if(t.order==="YZX"){const f=r*l,p=r*c,g=a*l,_=a*c;e[0]=l*h,e[4]=_-f*d,e[8]=g*d+p,e[1]=d,e[5]=r*h,e[9]=-a*h,e[2]=-c*h,e[6]=p*d+g,e[10]=f-_*d}else if(t.order==="XZY"){const f=r*l,p=r*c,g=a*l,_=a*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=f*d+_,e[5]=r*h,e[9]=p*d-g,e[2]=g*d-p,e[6]=a*h,e[10]=_*d+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Ru,t,Cu)}lookAt(t,e,i){const n=this.elements;return Ve.subVectors(t,e),Ve.lengthSq()===0&&(Ve.z=1),Ve.normalize(),Fi.crossVectors(i,Ve),Fi.lengthSq()===0&&(Math.abs(i.z)===1?Ve.x+=1e-4:Ve.z+=1e-4,Ve.normalize(),Fi.crossVectors(i,Ve)),Fi.normalize(),Ws.crossVectors(Ve,Fi),n[0]=Fi.x,n[4]=Ws.x,n[8]=Ve.x,n[1]=Fi.y,n[5]=Ws.y,n[9]=Ve.y,n[2]=Fi.z,n[6]=Ws.z,n[10]=Ve.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,n=e.elements,s=this.elements,r=i[0],a=i[4],l=i[8],c=i[12],h=i[1],d=i[5],f=i[9],p=i[13],g=i[2],_=i[6],m=i[10],u=i[14],y=i[3],v=i[7],x=i[11],E=i[15],w=n[0],S=n[4],R=n[8],b=n[12],M=n[1],k=n[5],P=n[9],I=n[13],L=n[2],G=n[6],F=n[10],Z=n[14],W=n[3],ct=n[7],rt=n[11],xt=n[15];return s[0]=r*w+a*M+l*L+c*W,s[4]=r*S+a*k+l*G+c*ct,s[8]=r*R+a*P+l*F+c*rt,s[12]=r*b+a*I+l*Z+c*xt,s[1]=h*w+d*M+f*L+p*W,s[5]=h*S+d*k+f*G+p*ct,s[9]=h*R+d*P+f*F+p*rt,s[13]=h*b+d*I+f*Z+p*xt,s[2]=g*w+_*M+m*L+u*W,s[6]=g*S+_*k+m*G+u*ct,s[10]=g*R+_*P+m*F+u*rt,s[14]=g*b+_*I+m*Z+u*xt,s[3]=y*w+v*M+x*L+E*W,s[7]=y*S+v*k+x*G+E*ct,s[11]=y*R+v*P+x*F+E*rt,s[15]=y*b+v*I+x*Z+E*xt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],n=t[8],s=t[12],r=t[1],a=t[5],l=t[9],c=t[13],h=t[2],d=t[6],f=t[10],p=t[14],g=t[3],_=t[7],m=t[11],u=t[15];return g*(+s*l*d-n*c*d-s*a*f+i*c*f+n*a*p-i*l*p)+_*(+e*l*p-e*c*f+s*r*f-n*r*p+n*c*h-s*l*h)+m*(+e*c*d-e*a*p-s*r*d+i*r*p+s*a*h-i*c*h)+u*(-n*a*h-e*l*d+e*a*f+n*r*d-i*r*f+i*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],r=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=t[9],f=t[10],p=t[11],g=t[12],_=t[13],m=t[14],u=t[15],y=d*m*c-_*f*c+_*l*p-a*m*p-d*l*u+a*f*u,v=g*f*c-h*m*c-g*l*p+r*m*p+h*l*u-r*f*u,x=h*_*c-g*d*c+g*a*p-r*_*p-h*a*u+r*d*u,E=g*d*l-h*_*l-g*a*f+r*_*f+h*a*m-r*d*m,w=e*y+i*v+n*x+s*E;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const S=1/w;return t[0]=y*S,t[1]=(_*f*s-d*m*s-_*n*p+i*m*p+d*n*u-i*f*u)*S,t[2]=(a*m*s-_*l*s+_*n*c-i*m*c-a*n*u+i*l*u)*S,t[3]=(d*l*s-a*f*s-d*n*c+i*f*c+a*n*p-i*l*p)*S,t[4]=v*S,t[5]=(h*m*s-g*f*s+g*n*p-e*m*p-h*n*u+e*f*u)*S,t[6]=(g*l*s-r*m*s-g*n*c+e*m*c+r*n*u-e*l*u)*S,t[7]=(r*f*s-h*l*s+h*n*c-e*f*c-r*n*p+e*l*p)*S,t[8]=x*S,t[9]=(g*d*s-h*_*s-g*i*p+e*_*p+h*i*u-e*d*u)*S,t[10]=(r*_*s-g*a*s+g*i*c-e*_*c-r*i*u+e*a*u)*S,t[11]=(h*a*s-r*d*s-h*i*c+e*d*c+r*i*p-e*a*p)*S,t[12]=E*S,t[13]=(h*_*n-g*d*n+g*i*f-e*_*f-h*i*m+e*d*m)*S,t[14]=(g*a*n-r*_*n-g*i*l+e*_*l+r*i*m-e*a*m)*S,t[15]=(r*d*n-h*a*n+h*i*l-e*d*l-r*i*f+e*a*f)*S,this}scale(t){const e=this.elements,i=t.x,n=t.y,s=t.z;return e[0]*=i,e[4]*=n,e[8]*=s,e[1]*=i,e[5]*=n,e[9]*=s,e[2]*=i,e[6]*=n,e[10]*=s,e[3]*=i,e[7]*=n,e[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),n=Math.sin(e),s=1-i,r=t.x,a=t.y,l=t.z,c=s*r,h=s*a;return this.set(c*r+i,c*a-n*l,c*l+n*a,0,c*a+n*l,h*a+i,h*l-n*r,0,c*l-n*a,h*l+n*r,s*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,s,r){return this.set(1,i,s,0,t,1,r,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){const n=this.elements,s=e._x,r=e._y,a=e._z,l=e._w,c=s+s,h=r+r,d=a+a,f=s*c,p=s*h,g=s*d,_=r*h,m=r*d,u=a*d,y=l*c,v=l*h,x=l*d,E=i.x,w=i.y,S=i.z;return n[0]=(1-(_+u))*E,n[1]=(p+x)*E,n[2]=(g-v)*E,n[3]=0,n[4]=(p-x)*w,n[5]=(1-(f+u))*w,n[6]=(m+y)*w,n[7]=0,n[8]=(g+v)*S,n[9]=(m-y)*S,n[10]=(1-(f+_))*S,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){const n=this.elements;let s=An.set(n[0],n[1],n[2]).length();const r=An.set(n[4],n[5],n[6]).length(),a=An.set(n[8],n[9],n[10]).length();this.determinant()<0&&(s=-s),t.x=n[12],t.y=n[13],t.z=n[14],ei.copy(this);const c=1/s,h=1/r,d=1/a;return ei.elements[0]*=c,ei.elements[1]*=c,ei.elements[2]*=c,ei.elements[4]*=h,ei.elements[5]*=h,ei.elements[6]*=h,ei.elements[8]*=d,ei.elements[9]*=d,ei.elements[10]*=d,e.setFromRotationMatrix(ei),i.x=s,i.y=r,i.z=a,this}makePerspective(t,e,i,n,s,r,a=Ai){const l=this.elements,c=2*s/(e-t),h=2*s/(i-n),d=(e+t)/(e-t),f=(i+n)/(i-n);let p,g;if(a===Ai)p=-(r+s)/(r-s),g=-2*r*s/(r-s);else if(a===Ir)p=-r/(r-s),g=-r*s/(r-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,i,n,s,r,a=Ai){const l=this.elements,c=1/(e-t),h=1/(i-n),d=1/(r-s),f=(e+t)*c,p=(i+n)*h;let g,_;if(a===Ai)g=(r+s)*d,_=-2*d;else if(a===Ir)g=s*d,_=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=_,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const An=new O,ei=new re,Ru=new O(0,0,0),Cu=new O(1,1,1),Fi=new O,Ws=new O,Ve=new O,Ol=new re,Fl=new Is;class li{constructor(t=0,e=0,i=0,n=li.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const n=t.elements,s=n[0],r=n[4],a=n[8],l=n[1],c=n[5],h=n[9],d=n[2],f=n[6],p=n[10];switch(e){case"XYZ":this._y=Math.asin(Oe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-r,s)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Oe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(Oe(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-r,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Oe(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-r,c));break;case"YZX":this._z=Math.asin(Oe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-Oe(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Ol.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Ol,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Fl.setFromEuler(this),this.setFromQuaternion(Fl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}li.DEFAULT_ORDER="XYZ";class Sh{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let ku=0;const Hl=new O,Rn=new Is,yi=new re,Xs=new O,us=new O,Pu=new O,Iu=new Is,Gl=new O(1,0,0),Vl=new O(0,1,0),Wl=new O(0,0,1),Xl={type:"added"},Lu={type:"removed"},Cn={type:"childadded",child:null},fo={type:"childremoved",child:null};class we extends ns{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ku++}),this.uuid=Zi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=we.DEFAULT_UP.clone();const t=new O,e=new li,i=new Is,n=new O(1,1,1);function s(){i.setFromEuler(e,!1)}function r(){e.setFromQuaternion(i,void 0,!1)}e._onChange(s),i._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new re},normalMatrix:{value:new Ht}}),this.matrix=new re,this.matrixWorld=new re,this.matrixAutoUpdate=we.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=we.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Sh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Rn.setFromAxisAngle(t,e),this.quaternion.multiply(Rn),this}rotateOnWorldAxis(t,e){return Rn.setFromAxisAngle(t,e),this.quaternion.premultiply(Rn),this}rotateX(t){return this.rotateOnAxis(Gl,t)}rotateY(t){return this.rotateOnAxis(Vl,t)}rotateZ(t){return this.rotateOnAxis(Wl,t)}translateOnAxis(t,e){return Hl.copy(t).applyQuaternion(this.quaternion),this.position.add(Hl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Gl,t)}translateY(t){return this.translateOnAxis(Vl,t)}translateZ(t){return this.translateOnAxis(Wl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(yi.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Xs.copy(t):Xs.set(t,e,i);const n=this.parent;this.updateWorldMatrix(!0,!1),us.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?yi.lookAt(us,Xs,this.up):yi.lookAt(Xs,us,this.up),this.quaternion.setFromRotationMatrix(yi),n&&(yi.extractRotation(n.matrixWorld),Rn.setFromRotationMatrix(yi),this.quaternion.premultiply(Rn.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Xl),Cn.child=t,this.dispatchEvent(Cn),Cn.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Lu),fo.child=t,this.dispatchEvent(fo),fo.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),yi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),yi.multiply(t.parent.matrixWorld)),t.applyMatrix4(yi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Xl),Cn.child=t,this.dispatchEvent(Cn),Cn.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){const r=this.children[i].getObjectByProperty(t,e);if(r!==void 0)return r}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const n=this.children;for(let s=0,r=n.length;s<r;s++)n[s].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(us,t,Pu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(us,Iu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const n=this.children;for(let s=0,r=n.length;s<r;s++)n[s].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const n={};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.castShadow===!0&&(n.castShadow=!0),this.receiveShadow===!0&&(n.receiveShadow=!0),this.visible===!1&&(n.visible=!1),this.frustumCulled===!1&&(n.frustumCulled=!1),this.renderOrder!==0&&(n.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(n.matrixAutoUpdate=!1),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.visibility=this._visibility,n.active=this._active,n.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.geometryCount=this._geometryCount,n.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere={center:n.boundingSphere.center.toArray(),radius:n.boundingSphere.radius}),this.boundingBox!==null&&(n.boundingBox={min:n.boundingBox.min.toArray(),max:n.boundingBox.max.toArray()}));function s(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=s(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const d=l[c];s(t.shapes,d)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(s(t.materials,this.material[l]));n.material=a}else n.material=s(t.materials,this.material);if(this.children.length>0){n.children=[];for(let a=0;a<this.children.length;a++)n.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];n.animations.push(s(t.animations,l))}}if(e){const a=r(t.geometries),l=r(t.materials),c=r(t.textures),h=r(t.images),d=r(t.shapes),f=r(t.skeletons),p=r(t.animations),g=r(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),f.length>0&&(i.skeletons=f),p.length>0&&(i.animations=p),g.length>0&&(i.nodes=g)}return i.object=n,i;function r(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const n=t.children[i];this.add(n.clone())}return this}}we.DEFAULT_UP=new O(0,1,0);we.DEFAULT_MATRIX_AUTO_UPDATE=!0;we.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const ii=new O,Mi=new O,po=new O,bi=new O,kn=new O,Pn=new O,ql=new O,mo=new O,go=new O,_o=new O,xo=new xe,vo=new xe,yo=new xe;class $e{constructor(t=new O,e=new O,i=new O){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),ii.subVectors(t,e),n.cross(ii);const s=n.lengthSq();return s>0?n.multiplyScalar(1/Math.sqrt(s)):n.set(0,0,0)}static getBarycoord(t,e,i,n,s){ii.subVectors(n,e),Mi.subVectors(i,e),po.subVectors(t,e);const r=ii.dot(ii),a=ii.dot(Mi),l=ii.dot(po),c=Mi.dot(Mi),h=Mi.dot(po),d=r*c-a*a;if(d===0)return s.set(0,0,0),null;const f=1/d,p=(c*l-a*h)*f,g=(r*h-a*l)*f;return s.set(1-p-g,g,p)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,bi)===null?!1:bi.x>=0&&bi.y>=0&&bi.x+bi.y<=1}static getInterpolation(t,e,i,n,s,r,a,l){return this.getBarycoord(t,e,i,n,bi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,bi.x),l.addScaledVector(r,bi.y),l.addScaledVector(a,bi.z),l)}static getInterpolatedAttribute(t,e,i,n,s,r){return xo.setScalar(0),vo.setScalar(0),yo.setScalar(0),xo.fromBufferAttribute(t,e),vo.fromBufferAttribute(t,i),yo.fromBufferAttribute(t,n),r.setScalar(0),r.addScaledVector(xo,s.x),r.addScaledVector(vo,s.y),r.addScaledVector(yo,s.z),r}static isFrontFacing(t,e,i,n){return ii.subVectors(i,e),Mi.subVectors(t,e),ii.cross(Mi).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ii.subVectors(this.c,this.b),Mi.subVectors(this.a,this.b),ii.cross(Mi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return $e.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return $e.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,s){return $e.getInterpolation(t,this.a,this.b,this.c,e,i,n,s)}containsPoint(t){return $e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return $e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,n=this.b,s=this.c;let r,a;kn.subVectors(n,i),Pn.subVectors(s,i),mo.subVectors(t,i);const l=kn.dot(mo),c=Pn.dot(mo);if(l<=0&&c<=0)return e.copy(i);go.subVectors(t,n);const h=kn.dot(go),d=Pn.dot(go);if(h>=0&&d<=h)return e.copy(n);const f=l*d-h*c;if(f<=0&&l>=0&&h<=0)return r=l/(l-h),e.copy(i).addScaledVector(kn,r);_o.subVectors(t,s);const p=kn.dot(_o),g=Pn.dot(_o);if(g>=0&&p<=g)return e.copy(s);const _=p*c-l*g;if(_<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(i).addScaledVector(Pn,a);const m=h*g-p*d;if(m<=0&&d-h>=0&&p-g>=0)return ql.subVectors(s,n),a=(d-h)/(d-h+(p-g)),e.copy(n).addScaledVector(ql,a);const u=1/(m+_+f);return r=_*u,a=f*u,e.copy(i).addScaledVector(kn,r).addScaledVector(Pn,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const wh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Hi={h:0,s:0,l:0},qs={h:0,s:0,l:0};function Mo(o,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?o+(t-o)*6*e:e<1/2?t:e<2/3?o+(t-o)*6*(2/3-e):o}class Ut{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=be){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Zt.toWorkingColorSpace(this,e),this}setRGB(t,e,i,n=Zt.workingColorSpace){return this.r=t,this.g=e,this.b=i,Zt.toWorkingColorSpace(this,n),this}setHSL(t,e,i,n=Zt.workingColorSpace){if(t=_u(t,1),e=Oe(e,0,1),i=Oe(i,0,1),e===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+e):i+e-i*e,r=2*i-s;this.r=Mo(r,s,t+1/3),this.g=Mo(r,s,t),this.b=Mo(r,s,t-1/3)}return Zt.toWorkingColorSpace(this,n),this}setStyle(t,e=be){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let s;const r=n[1],a=n[2];switch(r){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){const s=n[1],r=s.length;if(r===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=be){const i=wh[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ci(t.r),this.g=Ci(t.g),this.b=Ci(t.b),this}copyLinearToSRGB(t){return this.r=Zn(t.r),this.g=Zn(t.g),this.b=Zn(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=be){return Zt.fromWorkingColorSpace(Pe.copy(this),t),Math.round(Oe(Pe.r*255,0,255))*65536+Math.round(Oe(Pe.g*255,0,255))*256+Math.round(Oe(Pe.b*255,0,255))}getHexString(t=be){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Zt.workingColorSpace){Zt.fromWorkingColorSpace(Pe.copy(this),e);const i=Pe.r,n=Pe.g,s=Pe.b,r=Math.max(i,n,s),a=Math.min(i,n,s);let l,c;const h=(a+r)/2;if(a===r)l=0,c=0;else{const d=r-a;switch(c=h<=.5?d/(r+a):d/(2-r-a),r){case i:l=(n-s)/d+(n<s?6:0);break;case n:l=(s-i)/d+2;break;case s:l=(i-n)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Zt.workingColorSpace){return Zt.fromWorkingColorSpace(Pe.copy(this),e),t.r=Pe.r,t.g=Pe.g,t.b=Pe.b,t}getStyle(t=be){Zt.fromWorkingColorSpace(Pe.copy(this),t);const e=Pe.r,i=Pe.g,n=Pe.b;return t!==be?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(Hi),this.setHSL(Hi.h+t,Hi.s+e,Hi.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Hi),t.getHSL(qs);const i=no(Hi.h,qs.h,e),n=no(Hi.s,qs.s,e),s=no(Hi.l,qs.l,e);return this.setHSL(i,n,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,n=this.b,s=t.elements;return this.r=s[0]*e+s[3]*i+s[6]*n,this.g=s[1]*e+s[4]*i+s[7]*n,this.b=s[2]*e+s[5]*i+s[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Pe=new Ut;Ut.NAMES=wh;let Du=0;class yn extends ns{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Du++}),this.uuid=Zi(),this.name="",this.blending=$n,this.side=Pi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=jo,this.blendDst=Jo,this.blendEquation=pn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ut(0,0,0),this.blendAlpha=0,this.depthFunc=Kn,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=kl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=bn,this.stencilZFail=bn,this.stencilZPass=bn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const n=this[e];if(n===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==$n&&(i.blending=this.blending),this.side!==Pi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==jo&&(i.blendSrc=this.blendSrc),this.blendDst!==Jo&&(i.blendDst=this.blendDst),this.blendEquation!==pn&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Kn&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==kl&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==bn&&(i.stencilFail=this.stencilFail),this.stencilZFail!==bn&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==bn&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(s){const r=[];for(const a in s){const l=s[a];delete l.metadata,r.push(l)}return r}if(e){const s=n(t.textures),r=n(t.images);s.length>0&&(i.textures=s),r.length>0&&(i.images=r)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const n=e.length;i=new Array(n);for(let s=0;s!==n;++s)i[s]=e[s].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Me extends yn{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Ut(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new li,this.combine=Xa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ye=new O,$s=new Xt;class Ue{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Ua,this.updateRanges=[],this.gpuType=pi,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,s=this.itemSize;n<s;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)$s.fromBufferAttribute(this,e),$s.applyMatrix3(t),this.setXY(e,$s.x,$s.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix3(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix4(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)ye.fromBufferAttribute(this,e),ye.applyNormalMatrix(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)ye.fromBufferAttribute(this,e),ye.transformDirection(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=ui(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ae(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ui(e,this.array)),e}setX(t,e){return this.normalized&&(e=ae(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ui(e,this.array)),e}setY(t,e){return this.normalized&&(e=ae(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ui(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ae(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ui(e,this.array)),e}setW(t,e){return this.normalized&&(e=ae(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=ae(e,this.array),i=ae(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=ae(e,this.array),i=ae(i,this.array),n=ae(n,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,s){return t*=this.itemSize,this.normalized&&(e=ae(e,this.array),i=ae(i,this.array),n=ae(n,this.array),s=ae(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ua&&(t.usage=this.usage),t}}class Th extends Ue{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class Eh extends Ue{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class ve extends Ue{constructor(t,e,i){super(new Float32Array(t),e,i)}}let zu=0;const Ke=new re,bo=new we,In=new O,We=new Ji,fs=new Ji,Ae=new O;class He extends ns{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:zu++}),this.uuid=Zi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(vh(t)?Eh:Th)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Ht().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}const n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ke.makeRotationFromQuaternion(t),this.applyMatrix4(Ke),this}rotateX(t){return Ke.makeRotationX(t),this.applyMatrix4(Ke),this}rotateY(t){return Ke.makeRotationY(t),this.applyMatrix4(Ke),this}rotateZ(t){return Ke.makeRotationZ(t),this.applyMatrix4(Ke),this}translate(t,e,i){return Ke.makeTranslation(t,e,i),this.applyMatrix4(Ke),this}scale(t,e,i){return Ke.makeScale(t,e,i),this.applyMatrix4(Ke),this}lookAt(t){return bo.lookAt(t),bo.updateMatrix(),this.applyMatrix4(bo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(In).negate(),this.translate(In.x,In.y,In.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let n=0,s=t.length;n<s;n++){const r=t[n];i.push(r.x,r.y,r.z||0)}this.setAttribute("position",new ve(i,3))}else{for(let i=0,n=e.count;i<n;i++){const s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ji);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){const s=e[i];We.setFromBufferAttribute(s),this.morphTargetsRelative?(Ae.addVectors(this.boundingBox.min,We.min),this.boundingBox.expandByPoint(Ae),Ae.addVectors(this.boundingBox.max,We.max),this.boundingBox.expandByPoint(Ae)):(this.boundingBox.expandByPoint(We.min),this.boundingBox.expandByPoint(We.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ss);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(t){const i=this.boundingSphere.center;if(We.setFromBufferAttribute(t),e)for(let s=0,r=e.length;s<r;s++){const a=e[s];fs.setFromBufferAttribute(a),this.morphTargetsRelative?(Ae.addVectors(We.min,fs.min),We.expandByPoint(Ae),Ae.addVectors(We.max,fs.max),We.expandByPoint(Ae)):(We.expandByPoint(fs.min),We.expandByPoint(fs.max))}We.getCenter(i);let n=0;for(let s=0,r=t.count;s<r;s++)Ae.fromBufferAttribute(t,s),n=Math.max(n,i.distanceToSquared(Ae));if(e)for(let s=0,r=e.length;s<r;s++){const a=e[s],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Ae.fromBufferAttribute(a,c),l&&(In.fromBufferAttribute(t,c),Ae.add(In)),n=Math.max(n,i.distanceToSquared(Ae))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,n=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ue(new Float32Array(4*i.count),4));const r=this.getAttribute("tangent"),a=[],l=[];for(let R=0;R<i.count;R++)a[R]=new O,l[R]=new O;const c=new O,h=new O,d=new O,f=new Xt,p=new Xt,g=new Xt,_=new O,m=new O;function u(R,b,M){c.fromBufferAttribute(i,R),h.fromBufferAttribute(i,b),d.fromBufferAttribute(i,M),f.fromBufferAttribute(s,R),p.fromBufferAttribute(s,b),g.fromBufferAttribute(s,M),h.sub(c),d.sub(c),p.sub(f),g.sub(f);const k=1/(p.x*g.y-g.x*p.y);isFinite(k)&&(_.copy(h).multiplyScalar(g.y).addScaledVector(d,-p.y).multiplyScalar(k),m.copy(d).multiplyScalar(p.x).addScaledVector(h,-g.x).multiplyScalar(k),a[R].add(_),a[b].add(_),a[M].add(_),l[R].add(m),l[b].add(m),l[M].add(m))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let R=0,b=y.length;R<b;++R){const M=y[R],k=M.start,P=M.count;for(let I=k,L=k+P;I<L;I+=3)u(t.getX(I+0),t.getX(I+1),t.getX(I+2))}const v=new O,x=new O,E=new O,w=new O;function S(R){E.fromBufferAttribute(n,R),w.copy(E);const b=a[R];v.copy(b),v.sub(E.multiplyScalar(E.dot(b))).normalize(),x.crossVectors(w,b);const k=x.dot(l[R])<0?-1:1;r.setXYZW(R,v.x,v.y,v.z,k)}for(let R=0,b=y.length;R<b;++R){const M=y[R],k=M.start,P=M.count;for(let I=k,L=k+P;I<L;I+=3)S(t.getX(I+0)),S(t.getX(I+1)),S(t.getX(I+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Ue(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,p=i.count;f<p;f++)i.setXYZ(f,0,0,0);const n=new O,s=new O,r=new O,a=new O,l=new O,c=new O,h=new O,d=new O;if(t)for(let f=0,p=t.count;f<p;f+=3){const g=t.getX(f+0),_=t.getX(f+1),m=t.getX(f+2);n.fromBufferAttribute(e,g),s.fromBufferAttribute(e,_),r.fromBufferAttribute(e,m),h.subVectors(r,s),d.subVectors(n,s),h.cross(d),a.fromBufferAttribute(i,g),l.fromBufferAttribute(i,_),c.fromBufferAttribute(i,m),a.add(h),l.add(h),c.add(h),i.setXYZ(g,a.x,a.y,a.z),i.setXYZ(_,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,p=e.count;f<p;f+=3)n.fromBufferAttribute(e,f+0),s.fromBufferAttribute(e,f+1),r.fromBufferAttribute(e,f+2),h.subVectors(r,s),d.subVectors(n,s),h.cross(d),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Ae.fromBufferAttribute(t,e),Ae.normalize(),t.setXYZ(e,Ae.x,Ae.y,Ae.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,d=a.normalized,f=new c.constructor(l.length*h);let p=0,g=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?p=l[_]*a.data.stride+a.offset:p=l[_]*h;for(let u=0;u<h;u++)f[g++]=c[p++]}return new Ue(f,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new He,i=this.index.array,n=this.attributes;for(const a in n){const l=n[a],c=t(l,i);e.setAttribute(a,c)}const s=this.morphAttributes;for(const a in s){const l=[],c=s[a];for(let h=0,d=c.length;h<d;h++){const f=c[h],p=t(f,i);l.push(p)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let a=0,l=r.length;a<l;a++){const c=r[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const l in i){const c=i[l];t.data.attributes[l]=c.toJSON(t.data)}const n={};let s=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let d=0,f=c.length;d<f;d++){const p=c[d];h.push(p.toJSON(t.data))}h.length>0&&(n[l]=h,s=!0)}s&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const n=t.attributes;for(const c in n){const h=n[c];this.setAttribute(c,h.clone(e))}const s=t.morphAttributes;for(const c in s){const h=[],d=s[c];for(let f=0,p=d.length;f<p;f++)h.push(d[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const r=t.groups;for(let c=0,h=r.length;c<h;c++){const d=r[c];this.addGroup(d.start,d.count,d.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const $l=new re,rn=new bh,Ys=new ss,Yl=new O,Zs=new O,Ks=new O,js=new O,So=new O,Js=new O,Zl=new O,Qs=new O;class it extends we{constructor(t=new He,e=new Me){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=n.length;s<r;s++){const a=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(t,e){const i=this.geometry,n=i.attributes.position,s=i.morphAttributes.position,r=i.morphTargetsRelative;e.fromBufferAttribute(n,t);const a=this.morphTargetInfluences;if(s&&a){Js.set(0,0,0);for(let l=0,c=s.length;l<c;l++){const h=a[l],d=s[l];h!==0&&(So.fromBufferAttribute(d,t),r?Js.addScaledVector(So,h):Js.addScaledVector(So.sub(e),h))}e.add(Js)}return e}raycast(t,e){const i=this.geometry,n=this.material,s=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Ys.copy(i.boundingSphere),Ys.applyMatrix4(s),rn.copy(t.ray).recast(t.near),!(Ys.containsPoint(rn.origin)===!1&&(rn.intersectSphere(Ys,Yl)===null||rn.origin.distanceToSquared(Yl)>(t.far-t.near)**2))&&($l.copy(s).invert(),rn.copy(t.ray).applyMatrix4($l),!(i.boundingBox!==null&&rn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,rn)))}_computeIntersections(t,e,i){let n;const s=this.geometry,r=this.material,a=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,d=s.attributes.normal,f=s.groups,p=s.drawRange;if(a!==null)if(Array.isArray(r))for(let g=0,_=f.length;g<_;g++){const m=f[g],u=r[m.materialIndex],y=Math.max(m.start,p.start),v=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let x=y,E=v;x<E;x+=3){const w=a.getX(x),S=a.getX(x+1),R=a.getX(x+2);n=tr(this,u,t,i,c,h,d,w,S,R),n&&(n.faceIndex=Math.floor(x/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{const g=Math.max(0,p.start),_=Math.min(a.count,p.start+p.count);for(let m=g,u=_;m<u;m+=3){const y=a.getX(m),v=a.getX(m+1),x=a.getX(m+2);n=tr(this,r,t,i,c,h,d,y,v,x),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(r))for(let g=0,_=f.length;g<_;g++){const m=f[g],u=r[m.materialIndex],y=Math.max(m.start,p.start),v=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let x=y,E=v;x<E;x+=3){const w=x,S=x+1,R=x+2;n=tr(this,u,t,i,c,h,d,w,S,R),n&&(n.faceIndex=Math.floor(x/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{const g=Math.max(0,p.start),_=Math.min(l.count,p.start+p.count);for(let m=g,u=_;m<u;m+=3){const y=m,v=m+1,x=m+2;n=tr(this,r,t,i,c,h,d,y,v,x),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}}}function Uu(o,t,e,i,n,s,r,a){let l;if(t.side===Fe?l=i.intersectTriangle(r,s,n,!0,a):l=i.intersectTriangle(n,s,r,t.side===Pi,a),l===null)return null;Qs.copy(a),Qs.applyMatrix4(o.matrixWorld);const c=e.ray.origin.distanceTo(Qs);return c<e.near||c>e.far?null:{distance:c,point:Qs.clone(),object:o}}function tr(o,t,e,i,n,s,r,a,l,c){o.getVertexPosition(a,Zs),o.getVertexPosition(l,Ks),o.getVertexPosition(c,js);const h=Uu(o,t,e,i,Zs,Ks,js,Zl);if(h){const d=new O;$e.getBarycoord(Zl,Zs,Ks,js,d),n&&(h.uv=$e.getInterpolatedAttribute(n,a,l,c,d,new Xt)),s&&(h.uv1=$e.getInterpolatedAttribute(s,a,l,c,d,new Xt)),r&&(h.normal=$e.getInterpolatedAttribute(r,a,l,c,d,new O),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const f={a,b:l,c,normal:new O,materialIndex:0};$e.getNormal(Zs,Ks,js,f.normal),h.face=f,h.barycoord=d}return h}class st extends He{constructor(t=1,e=1,i=1,n=1,s=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:s,depthSegments:r};const a=this;n=Math.floor(n),s=Math.floor(s),r=Math.floor(r);const l=[],c=[],h=[],d=[];let f=0,p=0;g("z","y","x",-1,-1,i,e,t,r,s,0),g("z","y","x",1,-1,i,e,-t,r,s,1),g("x","z","y",1,1,t,i,e,n,r,2),g("x","z","y",1,-1,t,i,-e,n,r,3),g("x","y","z",1,-1,t,e,i,n,s,4),g("x","y","z",-1,-1,t,e,-i,n,s,5),this.setIndex(l),this.setAttribute("position",new ve(c,3)),this.setAttribute("normal",new ve(h,3)),this.setAttribute("uv",new ve(d,2));function g(_,m,u,y,v,x,E,w,S,R,b){const M=x/S,k=E/R,P=x/2,I=E/2,L=w/2,G=S+1,F=R+1;let Z=0,W=0;const ct=new O;for(let rt=0;rt<F;rt++){const xt=rt*k-I;for(let Pt=0;Pt<G;Pt++){const Dt=Pt*M-P;ct[_]=Dt*y,ct[m]=xt*v,ct[u]=L,c.push(ct.x,ct.y,ct.z),ct[_]=0,ct[m]=0,ct[u]=w>0?1:-1,h.push(ct.x,ct.y,ct.z),d.push(Pt/S),d.push(1-rt/R),Z+=1}}for(let rt=0;rt<R;rt++)for(let xt=0;xt<S;xt++){const Pt=f+xt+G*rt,Dt=f+xt+G*(rt+1),H=f+(xt+1)+G*(rt+1),Y=f+(xt+1)+G*rt;l.push(Pt,Dt,Y),l.push(Dt,H,Y),W+=6}a.addGroup(p,W,b),p+=W,f+=Z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new st(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function es(o){const t={};for(const e in o){t[e]={};for(const i in o[e]){const n=o[e][i];n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)?n.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone():Array.isArray(n)?t[e][i]=n.slice():t[e][i]=n}}return t}function De(o){const t={};for(let e=0;e<o.length;e++){const i=es(o[e]);for(const n in i)t[n]=i[n]}return t}function Nu(o){const t=[];for(let e=0;e<o.length;e++)t.push(o[e].clone());return t}function Ah(o){const t=o.getRenderTarget();return t===null?o.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Zt.workingColorSpace}const Bu={clone:es,merge:De};var Ou=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Fu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ji extends yn{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ou,this.fragmentShader=Fu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=es(t.uniforms),this.uniformsGroups=Nu(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const n in this.uniforms){const r=this.uniforms[n].value;r&&r.isTexture?e.uniforms[n]={type:"t",value:r.toJSON(t).uuid}:r&&r.isColor?e.uniforms[n]={type:"c",value:r.getHex()}:r&&r.isVector2?e.uniforms[n]={type:"v2",value:r.toArray()}:r&&r.isVector3?e.uniforms[n]={type:"v3",value:r.toArray()}:r&&r.isVector4?e.uniforms[n]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?e.uniforms[n]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?e.uniforms[n]={type:"m4",value:r.toArray()}:e.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class Rh extends we{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new re,this.projectionMatrix=new re,this.projectionMatrixInverse=new re,this.coordinateSystem=Ai}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Gi=new O,Kl=new Xt,jl=new Xt;class qe extends Rh{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Na*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Rr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Na*2*Math.atan(Math.tan(Rr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Gi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Gi.x,Gi.y).multiplyScalar(-t/Gi.z),Gi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Gi.x,Gi.y).multiplyScalar(-t/Gi.z)}getViewSize(t,e){return this.getViewBounds(t,Kl,jl),e.subVectors(jl,Kl)}setViewOffset(t,e,i,n,s,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Rr*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,s=-.5*n;const r=this.view;if(this.view!==null&&this.view.enabled){const l=r.fullWidth,c=r.fullHeight;s+=r.offsetX*n/l,e-=r.offsetY*i/c,n*=r.width/l,i*=r.height/c}const a=this.filmOffset;a!==0&&(s+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+n,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Ln=-90,Dn=1;class Hu extends we{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const n=new qe(Ln,Dn,t,e);n.layers=this.layers,this.add(n);const s=new qe(Ln,Dn,t,e);s.layers=this.layers,this.add(s);const r=new qe(Ln,Dn,t,e);r.layers=this.layers,this.add(r);const a=new qe(Ln,Dn,t,e);a.layers=this.layers,this.add(a);const l=new qe(Ln,Dn,t,e);l.layers=this.layers,this.add(l);const c=new qe(Ln,Dn,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,n,s,r,a,l]=e;for(const c of e)this.remove(c);if(t===Ai)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ir)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[s,r,a,l,c,h]=this.children,d=t.getRenderTarget(),f=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,n),t.render(e,s),t.setRenderTarget(i,1,n),t.render(e,r),t.setRenderTarget(i,2,n),t.render(e,a),t.setRenderTarget(i,3,n),t.render(e,l),t.setRenderTarget(i,4,n),t.render(e,c),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,n),t.render(e,h),t.setRenderTarget(d,f,p),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Ch extends Ie{constructor(t,e,i,n,s,r,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:jn,super(t,e,i,n,s,r,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Gu extends xn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new Ch(n,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:fi}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new st(5,5,5),s=new ji({name:"CubemapFromEquirect",uniforms:es(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Fe,blending:Yi});s.uniforms.tEquirect.value=e;const r=new it(n,s),a=e.minFilter;return e.minFilter===$i&&(e.minFilter=fi),new Hu(1,10,this).update(t,r),e.minFilter=a,r.geometry.dispose(),r.material.dispose(),this}clear(t,e,i,n){const s=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,i,n);t.setRenderTarget(s)}}const wo=new O,Vu=new O,Wu=new Ht;class un{constructor(t=new O(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const n=wo.subVectors(i,e).cross(Vu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(wo),n=this.normal.dot(i);if(n===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const s=-(t.start.dot(this.normal)+this.constant)/n;return s<0||s>1?null:e.copy(t.start).addScaledVector(i,s)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Wu.getNormalMatrix(t),n=this.coplanarPoint(wo).applyMatrix4(t),s=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const on=new ss,er=new O;class Vr{constructor(t=new un,e=new un,i=new un,n=new un,s=new un,r=new un){this.planes=[t,e,i,n,s,r]}set(t,e,i,n,s,r){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(n),a[4].copy(s),a[5].copy(r),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Ai){const i=this.planes,n=t.elements,s=n[0],r=n[1],a=n[2],l=n[3],c=n[4],h=n[5],d=n[6],f=n[7],p=n[8],g=n[9],_=n[10],m=n[11],u=n[12],y=n[13],v=n[14],x=n[15];if(i[0].setComponents(l-s,f-c,m-p,x-u).normalize(),i[1].setComponents(l+s,f+c,m+p,x+u).normalize(),i[2].setComponents(l+r,f+h,m+g,x+y).normalize(),i[3].setComponents(l-r,f-h,m-g,x-y).normalize(),i[4].setComponents(l-a,f-d,m-_,x-v).normalize(),e===Ai)i[5].setComponents(l+a,f+d,m+_,x+v).normalize();else if(e===Ir)i[5].setComponents(a,d,_,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),on.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),on.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(on)}intersectsSprite(t){return on.center.set(0,0,0),on.radius=.7071067811865476,on.applyMatrix4(t.matrixWorld),this.intersectsSphere(on)}intersectsSphere(t){const e=this.planes,i=t.center,n=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const n=e[i];if(er.x=n.normal.x>0?t.max.x:t.min.x,er.y=n.normal.y>0?t.max.y:t.min.y,er.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(er)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function kh(){let o=null,t=!1,e=null,i=null;function n(s,r){e(s,r),i=o.requestAnimationFrame(n)}return{start:function(){t!==!0&&e!==null&&(i=o.requestAnimationFrame(n),t=!0)},stop:function(){o.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){o=s}}}function Xu(o){const t=new WeakMap;function e(a,l){const c=a.array,h=a.usage,d=c.byteLength,f=o.createBuffer();o.bindBuffer(l,f),o.bufferData(l,c,h),a.onUploadCallback();let p;if(c instanceof Float32Array)p=o.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?p=o.HALF_FLOAT:p=o.UNSIGNED_SHORT;else if(c instanceof Int16Array)p=o.SHORT;else if(c instanceof Uint32Array)p=o.UNSIGNED_INT;else if(c instanceof Int32Array)p=o.INT;else if(c instanceof Int8Array)p=o.BYTE;else if(c instanceof Uint8Array)p=o.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)p=o.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:p,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function i(a,l,c){const h=l.array,d=l.updateRanges;if(o.bindBuffer(c,a),d.length===0)o.bufferSubData(c,0,h);else{d.sort((p,g)=>p.start-g.start);let f=0;for(let p=1;p<d.length;p++){const g=d[f],_=d[p];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++f,d[f]=_)}d.length=f+1;for(let p=0,g=d.length;p<g;p++){const _=d[p];o.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(o.deleteBuffer(l.buffer),t.delete(a))}function r(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:n,remove:s,update:r}}class Ls extends He{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};const s=t/2,r=e/2,a=Math.floor(i),l=Math.floor(n),c=a+1,h=l+1,d=t/a,f=e/l,p=[],g=[],_=[],m=[];for(let u=0;u<h;u++){const y=u*f-r;for(let v=0;v<c;v++){const x=v*d-s;g.push(x,-y,0),_.push(0,0,1),m.push(v/a),m.push(1-u/l)}}for(let u=0;u<l;u++)for(let y=0;y<a;y++){const v=y+c*u,x=y+c*(u+1),E=y+1+c*(u+1),w=y+1+c*u;p.push(v,x,w),p.push(x,E,w)}this.setIndex(p),this.setAttribute("position",new ve(g,3)),this.setAttribute("normal",new ve(_,3)),this.setAttribute("uv",new ve(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ls(t.width,t.height,t.widthSegments,t.heightSegments)}}var qu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,$u=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Yu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Zu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Ku=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ju=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ju=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Qu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,tf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,ef=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,nf=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,sf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,rf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,of=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,af=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,lf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,cf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,df=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,uf=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ff=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,pf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,mf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,gf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,_f=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,xf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,vf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,yf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Mf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,bf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Sf="gl_FragColor = linearToOutputTexel( gl_FragColor );",wf=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Tf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,Ef=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Af=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Rf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Cf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,kf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Pf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,If=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Lf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Df=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,zf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Uf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Nf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Bf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Of=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Ff=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Hf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Gf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Vf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Wf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Xf=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,qf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,$f=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Yf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Zf=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Kf=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jf=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Jf=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Qf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ep=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,ip=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,np=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,sp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,rp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,op=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,ap=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,cp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,dp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,up=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,mp=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,gp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,_p=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,xp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,vp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,yp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Mp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,bp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Sp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,wp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Tp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ep=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ap=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Rp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Cp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,kp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Pp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Ip=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Lp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Dp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,zp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Up=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Np=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Bp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Op=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Fp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Hp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Gp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Vp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Wp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Xp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const qp=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,$p=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Zp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Kp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,jp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Jp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Qp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,tm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,em=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,im=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,nm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sm=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,rm=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,om=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,am=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,cm=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hm=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,dm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,um=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,fm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,pm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,mm=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,_m=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,xm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,vm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ym=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Mm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,bm=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Sm=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,wm=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Tm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Vt={alphahash_fragment:qu,alphahash_pars_fragment:$u,alphamap_fragment:Yu,alphamap_pars_fragment:Zu,alphatest_fragment:Ku,alphatest_pars_fragment:ju,aomap_fragment:Ju,aomap_pars_fragment:Qu,batching_pars_vertex:tf,batching_vertex:ef,begin_vertex:nf,beginnormal_vertex:sf,bsdfs:rf,iridescence_fragment:of,bumpmap_pars_fragment:af,clipping_planes_fragment:lf,clipping_planes_pars_fragment:cf,clipping_planes_pars_vertex:hf,clipping_planes_vertex:df,color_fragment:uf,color_pars_fragment:ff,color_pars_vertex:pf,color_vertex:mf,common:gf,cube_uv_reflection_fragment:_f,defaultnormal_vertex:xf,displacementmap_pars_vertex:vf,displacementmap_vertex:yf,emissivemap_fragment:Mf,emissivemap_pars_fragment:bf,colorspace_fragment:Sf,colorspace_pars_fragment:wf,envmap_fragment:Tf,envmap_common_pars_fragment:Ef,envmap_pars_fragment:Af,envmap_pars_vertex:Rf,envmap_physical_pars_fragment:Of,envmap_vertex:Cf,fog_vertex:kf,fog_pars_vertex:Pf,fog_fragment:If,fog_pars_fragment:Lf,gradientmap_pars_fragment:Df,lightmap_pars_fragment:zf,lights_lambert_fragment:Uf,lights_lambert_pars_fragment:Nf,lights_pars_begin:Bf,lights_toon_fragment:Ff,lights_toon_pars_fragment:Hf,lights_phong_fragment:Gf,lights_phong_pars_fragment:Vf,lights_physical_fragment:Wf,lights_physical_pars_fragment:Xf,lights_fragment_begin:qf,lights_fragment_maps:$f,lights_fragment_end:Yf,logdepthbuf_fragment:Zf,logdepthbuf_pars_fragment:Kf,logdepthbuf_pars_vertex:jf,logdepthbuf_vertex:Jf,map_fragment:Qf,map_pars_fragment:tp,map_particle_fragment:ep,map_particle_pars_fragment:ip,metalnessmap_fragment:np,metalnessmap_pars_fragment:sp,morphinstance_vertex:rp,morphcolor_vertex:op,morphnormal_vertex:ap,morphtarget_pars_vertex:lp,morphtarget_vertex:cp,normal_fragment_begin:hp,normal_fragment_maps:dp,normal_pars_fragment:up,normal_pars_vertex:fp,normal_vertex:pp,normalmap_pars_fragment:mp,clearcoat_normal_fragment_begin:gp,clearcoat_normal_fragment_maps:_p,clearcoat_pars_fragment:xp,iridescence_pars_fragment:vp,opaque_fragment:yp,packing:Mp,premultiplied_alpha_fragment:bp,project_vertex:Sp,dithering_fragment:wp,dithering_pars_fragment:Tp,roughnessmap_fragment:Ep,roughnessmap_pars_fragment:Ap,shadowmap_pars_fragment:Rp,shadowmap_pars_vertex:Cp,shadowmap_vertex:kp,shadowmask_pars_fragment:Pp,skinbase_vertex:Ip,skinning_pars_vertex:Lp,skinning_vertex:Dp,skinnormal_vertex:zp,specularmap_fragment:Up,specularmap_pars_fragment:Np,tonemapping_fragment:Bp,tonemapping_pars_fragment:Op,transmission_fragment:Fp,transmission_pars_fragment:Hp,uv_pars_fragment:Gp,uv_pars_vertex:Vp,uv_vertex:Wp,worldpos_vertex:Xp,background_vert:qp,background_frag:$p,backgroundCube_vert:Yp,backgroundCube_frag:Zp,cube_vert:Kp,cube_frag:jp,depth_vert:Jp,depth_frag:Qp,distanceRGBA_vert:tm,distanceRGBA_frag:em,equirect_vert:im,equirect_frag:nm,linedashed_vert:sm,linedashed_frag:rm,meshbasic_vert:om,meshbasic_frag:am,meshlambert_vert:lm,meshlambert_frag:cm,meshmatcap_vert:hm,meshmatcap_frag:dm,meshnormal_vert:um,meshnormal_frag:fm,meshphong_vert:pm,meshphong_frag:mm,meshphysical_vert:gm,meshphysical_frag:_m,meshtoon_vert:xm,meshtoon_frag:vm,points_vert:ym,points_frag:Mm,shadow_vert:bm,shadow_frag:Sm,sprite_vert:wm,sprite_frag:Tm},ht={common:{diffuse:{value:new Ut(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ht},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ht}},envmap:{envMap:{value:null},envMapRotation:{value:new Ht},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ht}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ht}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ht},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ht},normalScale:{value:new Xt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ht},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ht}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ht}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ht}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ut(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ut(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0},uvTransform:{value:new Ht}},sprite:{diffuse:{value:new Ut(16777215)},opacity:{value:1},center:{value:new Xt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ht},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0}}},di={basic:{uniforms:De([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.fog]),vertexShader:Vt.meshbasic_vert,fragmentShader:Vt.meshbasic_frag},lambert:{uniforms:De([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,ht.lights,{emissive:{value:new Ut(0)}}]),vertexShader:Vt.meshlambert_vert,fragmentShader:Vt.meshlambert_frag},phong:{uniforms:De([ht.common,ht.specularmap,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,ht.lights,{emissive:{value:new Ut(0)},specular:{value:new Ut(1118481)},shininess:{value:30}}]),vertexShader:Vt.meshphong_vert,fragmentShader:Vt.meshphong_frag},standard:{uniforms:De([ht.common,ht.envmap,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.roughnessmap,ht.metalnessmap,ht.fog,ht.lights,{emissive:{value:new Ut(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag},toon:{uniforms:De([ht.common,ht.aomap,ht.lightmap,ht.emissivemap,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.gradientmap,ht.fog,ht.lights,{emissive:{value:new Ut(0)}}]),vertexShader:Vt.meshtoon_vert,fragmentShader:Vt.meshtoon_frag},matcap:{uniforms:De([ht.common,ht.bumpmap,ht.normalmap,ht.displacementmap,ht.fog,{matcap:{value:null}}]),vertexShader:Vt.meshmatcap_vert,fragmentShader:Vt.meshmatcap_frag},points:{uniforms:De([ht.points,ht.fog]),vertexShader:Vt.points_vert,fragmentShader:Vt.points_frag},dashed:{uniforms:De([ht.common,ht.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Vt.linedashed_vert,fragmentShader:Vt.linedashed_frag},depth:{uniforms:De([ht.common,ht.displacementmap]),vertexShader:Vt.depth_vert,fragmentShader:Vt.depth_frag},normal:{uniforms:De([ht.common,ht.bumpmap,ht.normalmap,ht.displacementmap,{opacity:{value:1}}]),vertexShader:Vt.meshnormal_vert,fragmentShader:Vt.meshnormal_frag},sprite:{uniforms:De([ht.sprite,ht.fog]),vertexShader:Vt.sprite_vert,fragmentShader:Vt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ht},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Vt.background_vert,fragmentShader:Vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ht}},vertexShader:Vt.backgroundCube_vert,fragmentShader:Vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Vt.cube_vert,fragmentShader:Vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Vt.equirect_vert,fragmentShader:Vt.equirect_frag},distanceRGBA:{uniforms:De([ht.common,ht.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Vt.distanceRGBA_vert,fragmentShader:Vt.distanceRGBA_frag},shadow:{uniforms:De([ht.lights,ht.fog,{color:{value:new Ut(0)},opacity:{value:1}}]),vertexShader:Vt.shadow_vert,fragmentShader:Vt.shadow_frag}};di.physical={uniforms:De([di.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ht},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ht},clearcoatNormalScale:{value:new Xt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ht},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ht},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ht},sheen:{value:0},sheenColor:{value:new Ut(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ht},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ht},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ht},transmissionSamplerSize:{value:new Xt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ht},attenuationDistance:{value:0},attenuationColor:{value:new Ut(0)},specularColor:{value:new Ut(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ht},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ht},anisotropyVector:{value:new Xt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ht}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag};const ir={r:0,b:0,g:0},an=new li,Em=new re;function Am(o,t,e,i,n,s,r){const a=new Ut(0);let l=s===!0?0:1,c,h,d=null,f=0,p=null;function g(y){let v=y.isScene===!0?y.background:null;return v&&v.isTexture&&(v=(y.backgroundBlurriness>0?e:t).get(v)),v}function _(y){let v=!1;const x=g(y);x===null?u(a,l):x&&x.isColor&&(u(x,1),v=!0);const E=o.xr.getEnvironmentBlendMode();E==="additive"?i.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,r),(o.autoClear||v)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),o.clear(o.autoClearColor,o.autoClearDepth,o.autoClearStencil))}function m(y,v){const x=g(v);x&&(x.isCubeTexture||x.mapping===Hr)?(h===void 0&&(h=new it(new st(1,1,1),new ji({name:"BackgroundCubeMaterial",uniforms:es(di.backgroundCube.uniforms),vertexShader:di.backgroundCube.vertexShader,fragmentShader:di.backgroundCube.fragmentShader,side:Fe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(E,w,S){this.matrixWorld.copyPosition(S.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(h)),an.copy(v.backgroundRotation),an.x*=-1,an.y*=-1,an.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(an.y*=-1,an.z*=-1),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Em.makeRotationFromEuler(an)),h.material.toneMapped=Zt.getTransfer(x.colorSpace)!==oe,(d!==x||f!==x.version||p!==o.toneMapping)&&(h.material.needsUpdate=!0,d=x,f=x.version,p=o.toneMapping),h.layers.enableAll(),y.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new it(new Ls(2,2),new ji({name:"BackgroundMaterial",uniforms:es(di.background.uniforms),vertexShader:di.background.vertexShader,fragmentShader:di.background.fragmentShader,side:Pi,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,c.material.toneMapped=Zt.getTransfer(x.colorSpace)!==oe,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(d!==x||f!==x.version||p!==o.toneMapping)&&(c.material.needsUpdate=!0,d=x,f=x.version,p=o.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function u(y,v){y.getRGB(ir,Ah(o)),i.buffers.color.setClear(ir.r,ir.g,ir.b,v,r)}return{getClearColor:function(){return a},setClearColor:function(y,v=1){a.set(y),l=v,u(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,u(a,l)},render:_,addToRenderList:m}}function Rm(o,t){const e=o.getParameter(o.MAX_VERTEX_ATTRIBS),i={},n=f(null);let s=n,r=!1;function a(M,k,P,I,L){let G=!1;const F=d(I,P,k);s!==F&&(s=F,c(s.object)),G=p(M,I,P,L),G&&g(M,I,P,L),L!==null&&t.update(L,o.ELEMENT_ARRAY_BUFFER),(G||r)&&(r=!1,x(M,k,P,I),L!==null&&o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,t.get(L).buffer))}function l(){return o.createVertexArray()}function c(M){return o.bindVertexArray(M)}function h(M){return o.deleteVertexArray(M)}function d(M,k,P){const I=P.wireframe===!0;let L=i[M.id];L===void 0&&(L={},i[M.id]=L);let G=L[k.id];G===void 0&&(G={},L[k.id]=G);let F=G[I];return F===void 0&&(F=f(l()),G[I]=F),F}function f(M){const k=[],P=[],I=[];for(let L=0;L<e;L++)k[L]=0,P[L]=0,I[L]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:P,attributeDivisors:I,object:M,attributes:{},index:null}}function p(M,k,P,I){const L=s.attributes,G=k.attributes;let F=0;const Z=P.getAttributes();for(const W in Z)if(Z[W].location>=0){const rt=L[W];let xt=G[W];if(xt===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(xt=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(xt=M.instanceColor)),rt===void 0||rt.attribute!==xt||xt&&rt.data!==xt.data)return!0;F++}return s.attributesNum!==F||s.index!==I}function g(M,k,P,I){const L={},G=k.attributes;let F=0;const Z=P.getAttributes();for(const W in Z)if(Z[W].location>=0){let rt=G[W];rt===void 0&&(W==="instanceMatrix"&&M.instanceMatrix&&(rt=M.instanceMatrix),W==="instanceColor"&&M.instanceColor&&(rt=M.instanceColor));const xt={};xt.attribute=rt,rt&&rt.data&&(xt.data=rt.data),L[W]=xt,F++}s.attributes=L,s.attributesNum=F,s.index=I}function _(){const M=s.newAttributes;for(let k=0,P=M.length;k<P;k++)M[k]=0}function m(M){u(M,0)}function u(M,k){const P=s.newAttributes,I=s.enabledAttributes,L=s.attributeDivisors;P[M]=1,I[M]===0&&(o.enableVertexAttribArray(M),I[M]=1),L[M]!==k&&(o.vertexAttribDivisor(M,k),L[M]=k)}function y(){const M=s.newAttributes,k=s.enabledAttributes;for(let P=0,I=k.length;P<I;P++)k[P]!==M[P]&&(o.disableVertexAttribArray(P),k[P]=0)}function v(M,k,P,I,L,G,F){F===!0?o.vertexAttribIPointer(M,k,P,L,G):o.vertexAttribPointer(M,k,P,I,L,G)}function x(M,k,P,I){_();const L=I.attributes,G=P.getAttributes(),F=k.defaultAttributeValues;for(const Z in G){const W=G[Z];if(W.location>=0){let ct=L[Z];if(ct===void 0&&(Z==="instanceMatrix"&&M.instanceMatrix&&(ct=M.instanceMatrix),Z==="instanceColor"&&M.instanceColor&&(ct=M.instanceColor)),ct!==void 0){const rt=ct.normalized,xt=ct.itemSize,Pt=t.get(ct);if(Pt===void 0)continue;const Dt=Pt.buffer,H=Pt.type,Y=Pt.bytesPerElement,dt=H===o.INT||H===o.UNSIGNED_INT||ct.gpuType===qa;if(ct.isInterleavedBufferAttribute){const K=ct.data,lt=K.stride,Ct=ct.offset;if(K.isInstancedInterleavedBuffer){for(let Nt=0;Nt<W.locationSize;Nt++)u(W.location+Nt,K.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let Nt=0;Nt<W.locationSize;Nt++)m(W.location+Nt);o.bindBuffer(o.ARRAY_BUFFER,Dt);for(let Nt=0;Nt<W.locationSize;Nt++)v(W.location+Nt,xt/W.locationSize,H,rt,lt*Y,(Ct+xt/W.locationSize*Nt)*Y,dt)}else{if(ct.isInstancedBufferAttribute){for(let K=0;K<W.locationSize;K++)u(W.location+K,ct.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=ct.meshPerAttribute*ct.count)}else for(let K=0;K<W.locationSize;K++)m(W.location+K);o.bindBuffer(o.ARRAY_BUFFER,Dt);for(let K=0;K<W.locationSize;K++)v(W.location+K,xt/W.locationSize,H,rt,xt*Y,xt/W.locationSize*K*Y,dt)}}else if(F!==void 0){const rt=F[Z];if(rt!==void 0)switch(rt.length){case 2:o.vertexAttrib2fv(W.location,rt);break;case 3:o.vertexAttrib3fv(W.location,rt);break;case 4:o.vertexAttrib4fv(W.location,rt);break;default:o.vertexAttrib1fv(W.location,rt)}}}}y()}function E(){R();for(const M in i){const k=i[M];for(const P in k){const I=k[P];for(const L in I)h(I[L].object),delete I[L];delete k[P]}delete i[M]}}function w(M){if(i[M.id]===void 0)return;const k=i[M.id];for(const P in k){const I=k[P];for(const L in I)h(I[L].object),delete I[L];delete k[P]}delete i[M.id]}function S(M){for(const k in i){const P=i[k];if(P[M.id]===void 0)continue;const I=P[M.id];for(const L in I)h(I[L].object),delete I[L];delete P[M.id]}}function R(){b(),r=!0,s!==n&&(s=n,c(s.object))}function b(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:a,reset:R,resetDefaultState:b,dispose:E,releaseStatesOfGeometry:w,releaseStatesOfProgram:S,initAttributes:_,enableAttribute:m,disableUnusedAttributes:y}}function Cm(o,t,e){let i;function n(c){i=c}function s(c,h){o.drawArrays(i,c,h),e.update(h,i,1)}function r(c,h,d){d!==0&&(o.drawArraysInstanced(i,c,h,d),e.update(h,i,d))}function a(c,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,h,0,d);let p=0;for(let g=0;g<d;g++)p+=h[g];e.update(p,i,1)}function l(c,h,d,f){if(d===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let g=0;g<c.length;g++)r(c[g],h[g],f[g]);else{p.multiDrawArraysInstancedWEBGL(i,c,0,h,0,f,0,d);let g=0;for(let _=0;_<d;_++)g+=h[_]*f[_];e.update(g,i,1)}}this.setMode=n,this.render=s,this.renderInstances=r,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function km(o,t,e,i){let n;function s(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){const S=t.get("EXT_texture_filter_anisotropic");n=o.getParameter(S.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(S){return!(S!==ai&&i.convert(S)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(S){const R=S===Ps&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(S!==Ii&&i.convert(S)!==o.getParameter(o.IMPLEMENTATION_COLOR_READ_TYPE)&&S!==pi&&!R)}function l(S){if(S==="highp"){if(o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.HIGH_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.HIGH_FLOAT).precision>0)return"highp";S="mediump"}return S==="mediump"&&o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.MEDIUM_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const d=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=o.getParameter(o.MAX_TEXTURE_IMAGE_UNITS),g=o.getParameter(o.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=o.getParameter(o.MAX_TEXTURE_SIZE),m=o.getParameter(o.MAX_CUBE_MAP_TEXTURE_SIZE),u=o.getParameter(o.MAX_VERTEX_ATTRIBS),y=o.getParameter(o.MAX_VERTEX_UNIFORM_VECTORS),v=o.getParameter(o.MAX_VARYING_VECTORS),x=o.getParameter(o.MAX_FRAGMENT_UNIFORM_VECTORS),E=g>0,w=o.getParameter(o.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:r,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reverseDepthBuffer:f,maxTextures:p,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:m,maxAttributes:u,maxVertexUniforms:y,maxVaryings:v,maxFragmentUniforms:x,vertexTextures:E,maxSamples:w}}function Pm(o){const t=this;let e=null,i=0,n=!1,s=!1;const r=new un,a=new Ht,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){const p=d.length!==0||f||i!==0||n;return n=f,i=d.length,p},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(d,f){e=h(d,f,0)},this.setState=function(d,f,p){const g=d.clippingPlanes,_=d.clipIntersection,m=d.clipShadows,u=o.get(d);if(!n||g===null||g.length===0||s&&!m)s?h(null):c();else{const y=s?0:i,v=y*4;let x=u.clippingState||null;l.value=x,x=h(g,f,v,p);for(let E=0;E!==v;++E)x[E]=e[E];u.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(d,f,p,g){const _=d!==null?d.length:0;let m=null;if(_!==0){if(m=l.value,g!==!0||m===null){const u=p+_*4,y=f.matrixWorldInverse;a.getNormalMatrix(y),(m===null||m.length<u)&&(m=new Float32Array(u));for(let v=0,x=p;v!==_;++v,x+=4)r.copy(d[v]).applyMatrix4(y,a),r.normal.toArray(m,x),m[x+3]=r.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,m}}function Im(o){let t=new WeakMap;function e(r,a){return a===oa?r.mapping=jn:a===aa&&(r.mapping=Jn),r}function i(r){if(r&&r.isTexture){const a=r.mapping;if(a===oa||a===aa)if(t.has(r)){const l=t.get(r).texture;return e(l,r.mapping)}else{const l=r.image;if(l&&l.height>0){const c=new Gu(l.height);return c.fromEquirectangularTexture(o,r),t.set(r,c),r.addEventListener("dispose",n),e(c.texture,r.mapping)}else return null}}return r}function n(r){const a=r.target;a.removeEventListener("dispose",n);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function s(){t=new WeakMap}return{get:i,dispose:s}}class Ph extends Rh{constructor(t=-1,e=1,i=1,n=-1,s=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=s,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,s,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2;let s=i-t,r=i+t,a=n+e,l=n-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,r=s+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(s,r,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Xn=4,Jl=[.125,.215,.35,.446,.526,.582],mn=20,To=new Ph,Ql=new Ut;let Eo=null,Ao=0,Ro=0,Co=!1;const fn=(1+Math.sqrt(5))/2,zn=1/fn,tc=[new O(-fn,zn,0),new O(fn,zn,0),new O(-zn,0,fn),new O(zn,0,fn),new O(0,fn,-zn),new O(0,fn,zn),new O(-1,1,-1),new O(1,1,-1),new O(-1,1,1),new O(1,1,1)];class ec{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,n=100){Eo=this._renderer.getRenderTarget(),Ao=this._renderer.getActiveCubeFace(),Ro=this._renderer.getActiveMipmapLevel(),Co=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(t,i,n,s),e>0&&this._blur(s,0,0,e),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=sc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=nc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Eo,Ao,Ro),this._renderer.xr.enabled=Co,t.scissorTest=!1,nr(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===jn||t.mapping===Jn?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Eo=this._renderer.getRenderTarget(),Ao=this._renderer.getActiveCubeFace(),Ro=this._renderer.getActiveMipmapLevel(),Co=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:fi,minFilter:fi,generateMipmaps:!1,type:Ps,format:ai,colorSpace:is,depthBuffer:!1},n=ic(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=ic(t,e,i);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Lm(s)),this._blurMaterial=Dm(s,t,e)}return n}_compileMaterial(t){const e=new it(this._lodPlanes[0],t);this._renderer.compile(e,To)}_sceneToCubeUV(t,e,i,n){const a=new qe(90,1,e,i),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(Ql),h.toneMapping=Ri,h.autoClear=!1;const p=new Me({name:"PMREM.Background",side:Fe,depthWrite:!1,depthTest:!1}),g=new it(new st,p);let _=!1;const m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,_=!0):(p.color.copy(Ql),_=!0);for(let u=0;u<6;u++){const y=u%3;y===0?(a.up.set(0,l[u],0),a.lookAt(c[u],0,0)):y===1?(a.up.set(0,0,l[u]),a.lookAt(0,c[u],0)):(a.up.set(0,l[u],0),a.lookAt(0,0,c[u]));const v=this._cubeSize;nr(n,y*v,u>2?v:0,v,v),h.setRenderTarget(n),_&&h.render(g,a),h.render(t,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=f,h.autoClear=d,t.background=m}_textureToCubeUV(t,e){const i=this._renderer,n=t.mapping===jn||t.mapping===Jn;n?(this._cubemapMaterial===null&&(this._cubemapMaterial=sc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=nc());const s=n?this._cubemapMaterial:this._equirectMaterial,r=new it(this._lodPlanes[0],s),a=s.uniforms;a.envMap.value=t;const l=this._cubeSize;nr(e,0,0,3*l,2*l),i.setRenderTarget(e),i.render(r,To)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;const n=this._lodPlanes.length;for(let s=1;s<n;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=tc[(n-s-1)%tc.length];this._blur(t,s-1,s,r,a)}e.autoClear=i}_blur(t,e,i,n,s){const r=this._pingPongRenderTarget;this._halfBlur(t,r,e,i,n,"latitudinal",s),this._halfBlur(r,t,i,i,n,"longitudinal",s)}_halfBlur(t,e,i,n,s,r,a){const l=this._renderer,c=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,d=new it(this._lodPlanes[n],c),f=c.uniforms,p=this._sizeLods[i]-1,g=isFinite(s)?Math.PI/(2*p):2*Math.PI/(2*mn-1),_=s/g,m=isFinite(s)?1+Math.floor(h*_):mn;m>mn&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${mn}`);const u=[];let y=0;for(let S=0;S<mn;++S){const R=S/_,b=Math.exp(-R*R/2);u.push(b),S===0?y+=b:S<m&&(y+=2*b)}for(let S=0;S<u.length;S++)u[S]=u[S]/y;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=u,f.latitudinal.value=r==="latitudinal",a&&(f.poleAxis.value=a);const{_lodMax:v}=this;f.dTheta.value=g,f.mipInt.value=v-i;const x=this._sizeLods[n],E=3*x*(n>v-Xn?n-v+Xn:0),w=4*(this._cubeSize-x);nr(e,E,w,3*x,2*x),l.setRenderTarget(e),l.render(d,To)}}function Lm(o){const t=[],e=[],i=[];let n=o;const s=o-Xn+1+Jl.length;for(let r=0;r<s;r++){const a=Math.pow(2,n);e.push(a);let l=1/a;r>o-Xn?l=Jl[r-o+Xn-1]:r===0&&(l=0),i.push(l);const c=1/(a-2),h=-c,d=1+c,f=[h,h,d,h,d,d,h,h,d,d,h,d],p=6,g=6,_=3,m=2,u=1,y=new Float32Array(_*g*p),v=new Float32Array(m*g*p),x=new Float32Array(u*g*p);for(let w=0;w<p;w++){const S=w%3*2/3-1,R=w>2?0:-1,b=[S,R,0,S+2/3,R,0,S+2/3,R+1,0,S,R,0,S+2/3,R+1,0,S,R+1,0];y.set(b,_*g*w),v.set(f,m*g*w);const M=[w,w,w,w,w,w];x.set(M,u*g*w)}const E=new He;E.setAttribute("position",new Ue(y,_)),E.setAttribute("uv",new Ue(v,m)),E.setAttribute("faceIndex",new Ue(x,u)),t.push(E),n>Xn&&n--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function ic(o,t,e){const i=new xn(o,t,e);return i.texture.mapping=Hr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function nr(o,t,e,i,n){o.viewport.set(t,e,i,n),o.scissor.set(t,e,i,n)}function Dm(o,t,e){const i=new Float32Array(mn),n=new O(0,1,0);return new ji({name:"SphericalGaussianBlur",defines:{n:mn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${o}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:n}},vertexShader:Qa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function nc(){return new ji({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Qa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function sc(){return new ji({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Qa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function Qa(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function zm(o){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){const l=a.mapping,c=l===oa||l===aa,h=l===jn||l===Jn;if(c||h){let d=t.get(a);const f=d!==void 0?d.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new ec(o)),d=c?e.fromEquirectangular(a,d):e.fromCubemap(a,d),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),d.texture;if(d!==void 0)return d.texture;{const p=a.image;return c&&p&&p.height>0||h&&p&&n(p)?(e===null&&(e=new ec(o)),d=c?e.fromEquirectangular(a):e.fromCubemap(a),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),a.addEventListener("dispose",s),d.texture):null}}}return a}function n(a){let l=0;const c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function s(a){const l=a.target;l.removeEventListener("dispose",s);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function r(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:r}}function Um(o){const t={};function e(i){if(t[i]!==void 0)return t[i];let n;switch(i){case"WEBGL_depth_texture":n=o.getExtension("WEBGL_depth_texture")||o.getExtension("MOZ_WEBGL_depth_texture")||o.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":n=o.getExtension("EXT_texture_filter_anisotropic")||o.getExtension("MOZ_EXT_texture_filter_anisotropic")||o.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":n=o.getExtension("WEBGL_compressed_texture_s3tc")||o.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":n=o.getExtension("WEBGL_compressed_texture_pvrtc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:n=o.getExtension(i)}return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const n=e(i);return n===null&&Ss("THREE.WebGLRenderer: "+i+" extension not supported."),n}}}function Nm(o,t,e,i){const n={},s=new WeakMap;function r(d){const f=d.target;f.index!==null&&t.remove(f.index);for(const g in f.attributes)t.remove(f.attributes[g]);for(const g in f.morphAttributes){const _=f.morphAttributes[g];for(let m=0,u=_.length;m<u;m++)t.remove(_[m])}f.removeEventListener("dispose",r),delete n[f.id];const p=s.get(f);p&&(t.remove(p),s.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(d,f){return n[f.id]===!0||(f.addEventListener("dispose",r),n[f.id]=!0,e.memory.geometries++),f}function l(d){const f=d.attributes;for(const g in f)t.update(f[g],o.ARRAY_BUFFER);const p=d.morphAttributes;for(const g in p){const _=p[g];for(let m=0,u=_.length;m<u;m++)t.update(_[m],o.ARRAY_BUFFER)}}function c(d){const f=[],p=d.index,g=d.attributes.position;let _=0;if(p!==null){const y=p.array;_=p.version;for(let v=0,x=y.length;v<x;v+=3){const E=y[v+0],w=y[v+1],S=y[v+2];f.push(E,w,w,S,S,E)}}else if(g!==void 0){const y=g.array;_=g.version;for(let v=0,x=y.length/3-1;v<x;v+=3){const E=v+0,w=v+1,S=v+2;f.push(E,w,w,S,S,E)}}else return;const m=new(vh(f)?Eh:Th)(f,1);m.version=_;const u=s.get(d);u&&t.remove(u),s.set(d,m)}function h(d){const f=s.get(d);if(f){const p=d.index;p!==null&&f.version<p.version&&c(d)}else c(d);return s.get(d)}return{get:a,update:l,getWireframeAttribute:h}}function Bm(o,t,e){let i;function n(f){i=f}let s,r;function a(f){s=f.type,r=f.bytesPerElement}function l(f,p){o.drawElements(i,p,s,f*r),e.update(p,i,1)}function c(f,p,g){g!==0&&(o.drawElementsInstanced(i,p,s,f*r,g),e.update(p,i,g))}function h(f,p,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,s,f,0,g);let m=0;for(let u=0;u<g;u++)m+=p[u];e.update(m,i,1)}function d(f,p,g,_){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let u=0;u<f.length;u++)c(f[u]/r,p[u],_[u]);else{m.multiDrawElementsInstancedWEBGL(i,p,0,s,f,0,_,0,g);let u=0;for(let y=0;y<g;y++)u+=p[y]*_[y];e.update(u,i,1)}}this.setMode=n,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function Om(o){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,r,a){switch(e.calls++,r){case o.TRIANGLES:e.triangles+=a*(s/3);break;case o.LINES:e.lines+=a*(s/2);break;case o.LINE_STRIP:e.lines+=a*(s-1);break;case o.LINE_LOOP:e.lines+=a*s;break;case o.POINTS:e.points+=a*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function Fm(o,t,e){const i=new WeakMap,n=new xe;function s(r,a,l){const c=r.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0;let f=i.get(a);if(f===void 0||f.count!==d){let M=function(){R.dispose(),i.delete(a),a.removeEventListener("dispose",M)};var p=M;f!==void 0&&f.texture.dispose();const g=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,u=a.morphAttributes.position||[],y=a.morphAttributes.normal||[],v=a.morphAttributes.color||[];let x=0;g===!0&&(x=1),_===!0&&(x=2),m===!0&&(x=3);let E=a.attributes.position.count*x,w=1;E>t.maxTextureSize&&(w=Math.ceil(E/t.maxTextureSize),E=t.maxTextureSize);const S=new Float32Array(E*w*4*d),R=new Mh(S,E,w,d);R.type=pi,R.needsUpdate=!0;const b=x*4;for(let k=0;k<d;k++){const P=u[k],I=y[k],L=v[k],G=E*w*4*k;for(let F=0;F<P.count;F++){const Z=F*b;g===!0&&(n.fromBufferAttribute(P,F),S[G+Z+0]=n.x,S[G+Z+1]=n.y,S[G+Z+2]=n.z,S[G+Z+3]=0),_===!0&&(n.fromBufferAttribute(I,F),S[G+Z+4]=n.x,S[G+Z+5]=n.y,S[G+Z+6]=n.z,S[G+Z+7]=0),m===!0&&(n.fromBufferAttribute(L,F),S[G+Z+8]=n.x,S[G+Z+9]=n.y,S[G+Z+10]=n.z,S[G+Z+11]=L.itemSize===4?n.w:1)}}f={count:d,texture:R,size:new Xt(E,w)},i.set(a,f),a.addEventListener("dispose",M)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)l.getUniforms().setValue(o,"morphTexture",r.morphTexture,e);else{let g=0;for(let m=0;m<c.length;m++)g+=c[m];const _=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(o,"morphTargetBaseInfluence",_),l.getUniforms().setValue(o,"morphTargetInfluences",c)}l.getUniforms().setValue(o,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(o,"morphTargetsTextureSize",f.size)}return{update:s}}function Hm(o,t,e,i){let n=new WeakMap;function s(l){const c=i.render.frame,h=l.geometry,d=t.get(l,h);if(n.get(d)!==c&&(t.update(d),n.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),n.get(l)!==c&&(e.update(l.instanceMatrix,o.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,o.ARRAY_BUFFER),n.set(l,c))),l.isSkinnedMesh){const f=l.skeleton;n.get(f)!==c&&(f.update(),n.set(f,c))}return d}function r(){n=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:s,dispose:r}}class Ih extends Ie{constructor(t,e,i,n,s,r,a,l,c,h=Yn){if(h!==Yn&&h!==ts)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===Yn&&(i=_n),i===void 0&&h===ts&&(i=Qn),super(null,n,s,r,a,l,h,i,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Se,this.minFilter=l!==void 0?l:Se,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const Lh=new Ie,rc=new Ih(1,1),Dh=new Mh,zh=new Eu,Uh=new Ch,oc=[],ac=[],lc=new Float32Array(16),cc=new Float32Array(9),hc=new Float32Array(4);function rs(o,t,e){const i=o[0];if(i<=0||i>0)return o;const n=t*e;let s=oc[n];if(s===void 0&&(s=new Float32Array(n),oc[n]=s),t!==0){i.toArray(s,0);for(let r=1,a=0;r!==t;++r)a+=e,o[r].toArray(s,a)}return s}function Te(o,t){if(o.length!==t.length)return!1;for(let e=0,i=o.length;e<i;e++)if(o[e]!==t[e])return!1;return!0}function Ee(o,t){for(let e=0,i=t.length;e<i;e++)o[e]=t[e]}function Wr(o,t){let e=ac[t];e===void 0&&(e=new Int32Array(t),ac[t]=e);for(let i=0;i!==t;++i)e[i]=o.allocateTextureUnit();return e}function Gm(o,t){const e=this.cache;e[0]!==t&&(o.uniform1f(this.addr,t),e[0]=t)}function Vm(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(o.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;o.uniform2fv(this.addr,t),Ee(e,t)}}function Wm(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(o.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(o.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Te(e,t))return;o.uniform3fv(this.addr,t),Ee(e,t)}}function Xm(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(o.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;o.uniform4fv(this.addr,t),Ee(e,t)}}function qm(o,t){const e=this.cache,i=t.elements;if(i===void 0){if(Te(e,t))return;o.uniformMatrix2fv(this.addr,!1,t),Ee(e,t)}else{if(Te(e,i))return;hc.set(i),o.uniformMatrix2fv(this.addr,!1,hc),Ee(e,i)}}function $m(o,t){const e=this.cache,i=t.elements;if(i===void 0){if(Te(e,t))return;o.uniformMatrix3fv(this.addr,!1,t),Ee(e,t)}else{if(Te(e,i))return;cc.set(i),o.uniformMatrix3fv(this.addr,!1,cc),Ee(e,i)}}function Ym(o,t){const e=this.cache,i=t.elements;if(i===void 0){if(Te(e,t))return;o.uniformMatrix4fv(this.addr,!1,t),Ee(e,t)}else{if(Te(e,i))return;lc.set(i),o.uniformMatrix4fv(this.addr,!1,lc),Ee(e,i)}}function Zm(o,t){const e=this.cache;e[0]!==t&&(o.uniform1i(this.addr,t),e[0]=t)}function Km(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(o.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;o.uniform2iv(this.addr,t),Ee(e,t)}}function jm(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(o.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;o.uniform3iv(this.addr,t),Ee(e,t)}}function Jm(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(o.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;o.uniform4iv(this.addr,t),Ee(e,t)}}function Qm(o,t){const e=this.cache;e[0]!==t&&(o.uniform1ui(this.addr,t),e[0]=t)}function t0(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(o.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;o.uniform2uiv(this.addr,t),Ee(e,t)}}function e0(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(o.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;o.uniform3uiv(this.addr,t),Ee(e,t)}}function i0(o,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(o.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;o.uniform4uiv(this.addr,t),Ee(e,t)}}function n0(o,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(o.uniform1i(this.addr,n),i[0]=n);let s;this.type===o.SAMPLER_2D_SHADOW?(rc.compareFunction=xh,s=rc):s=Lh,e.setTexture2D(t||s,n)}function s0(o,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(o.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||zh,n)}function r0(o,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(o.uniform1i(this.addr,n),i[0]=n),e.setTextureCube(t||Uh,n)}function o0(o,t,e){const i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(o.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||Dh,n)}function a0(o){switch(o){case 5126:return Gm;case 35664:return Vm;case 35665:return Wm;case 35666:return Xm;case 35674:return qm;case 35675:return $m;case 35676:return Ym;case 5124:case 35670:return Zm;case 35667:case 35671:return Km;case 35668:case 35672:return jm;case 35669:case 35673:return Jm;case 5125:return Qm;case 36294:return t0;case 36295:return e0;case 36296:return i0;case 35678:case 36198:case 36298:case 36306:case 35682:return n0;case 35679:case 36299:case 36307:return s0;case 35680:case 36300:case 36308:case 36293:return r0;case 36289:case 36303:case 36311:case 36292:return o0}}function l0(o,t){o.uniform1fv(this.addr,t)}function c0(o,t){const e=rs(t,this.size,2);o.uniform2fv(this.addr,e)}function h0(o,t){const e=rs(t,this.size,3);o.uniform3fv(this.addr,e)}function d0(o,t){const e=rs(t,this.size,4);o.uniform4fv(this.addr,e)}function u0(o,t){const e=rs(t,this.size,4);o.uniformMatrix2fv(this.addr,!1,e)}function f0(o,t){const e=rs(t,this.size,9);o.uniformMatrix3fv(this.addr,!1,e)}function p0(o,t){const e=rs(t,this.size,16);o.uniformMatrix4fv(this.addr,!1,e)}function m0(o,t){o.uniform1iv(this.addr,t)}function g0(o,t){o.uniform2iv(this.addr,t)}function _0(o,t){o.uniform3iv(this.addr,t)}function x0(o,t){o.uniform4iv(this.addr,t)}function v0(o,t){o.uniform1uiv(this.addr,t)}function y0(o,t){o.uniform2uiv(this.addr,t)}function M0(o,t){o.uniform3uiv(this.addr,t)}function b0(o,t){o.uniform4uiv(this.addr,t)}function S0(o,t,e){const i=this.cache,n=t.length,s=Wr(e,n);Te(i,s)||(o.uniform1iv(this.addr,s),Ee(i,s));for(let r=0;r!==n;++r)e.setTexture2D(t[r]||Lh,s[r])}function w0(o,t,e){const i=this.cache,n=t.length,s=Wr(e,n);Te(i,s)||(o.uniform1iv(this.addr,s),Ee(i,s));for(let r=0;r!==n;++r)e.setTexture3D(t[r]||zh,s[r])}function T0(o,t,e){const i=this.cache,n=t.length,s=Wr(e,n);Te(i,s)||(o.uniform1iv(this.addr,s),Ee(i,s));for(let r=0;r!==n;++r)e.setTextureCube(t[r]||Uh,s[r])}function E0(o,t,e){const i=this.cache,n=t.length,s=Wr(e,n);Te(i,s)||(o.uniform1iv(this.addr,s),Ee(i,s));for(let r=0;r!==n;++r)e.setTexture2DArray(t[r]||Dh,s[r])}function A0(o){switch(o){case 5126:return l0;case 35664:return c0;case 35665:return h0;case 35666:return d0;case 35674:return u0;case 35675:return f0;case 35676:return p0;case 5124:case 35670:return m0;case 35667:case 35671:return g0;case 35668:case 35672:return _0;case 35669:case 35673:return x0;case 5125:return v0;case 36294:return y0;case 36295:return M0;case 36296:return b0;case 35678:case 36198:case 36298:case 36306:case 35682:return S0;case 35679:case 36299:case 36307:return w0;case 35680:case 36300:case 36308:case 36293:return T0;case 36289:case 36303:case 36311:case 36292:return E0}}class R0{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=a0(e.type)}}class C0{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=A0(e.type)}}class k0{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const n=this.seq;for(let s=0,r=n.length;s!==r;++s){const a=n[s];a.setValue(t,e[a.id],i)}}}const ko=/(\w+)(\])?(\[|\.)?/g;function dc(o,t){o.seq.push(t),o.map[t.id]=t}function P0(o,t,e){const i=o.name,n=i.length;for(ko.lastIndex=0;;){const s=ko.exec(i),r=ko.lastIndex;let a=s[1];const l=s[2]==="]",c=s[3];if(l&&(a=a|0),c===void 0||c==="["&&r+2===n){dc(e,c===void 0?new R0(a,o,t):new C0(a,o,t));break}else{let d=e.map[a];d===void 0&&(d=new k0(a),dc(e,d)),e=d}}}class Cr{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let n=0;n<i;++n){const s=t.getActiveUniform(e,n),r=t.getUniformLocation(e,s.name);P0(s,r,this)}}setValue(t,e,i,n){const s=this.map[e];s!==void 0&&s.setValue(t,i,n)}setOptional(t,e,i){const n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let s=0,r=e.length;s!==r;++s){const a=e[s],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,n)}}static seqWithValue(t,e){const i=[];for(let n=0,s=t.length;n!==s;++n){const r=t[n];r.id in e&&i.push(r)}return i}}function uc(o,t,e){const i=o.createShader(t);return o.shaderSource(i,e),o.compileShader(i),i}const I0=37297;let L0=0;function D0(o,t){const e=o.split(`
`),i=[],n=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let r=n;r<s;r++){const a=r+1;i.push(`${a===t?">":" "} ${a}: ${e[r]}`)}return i.join(`
`)}const fc=new Ht;function z0(o){Zt._getMatrix(fc,Zt.workingColorSpace,o);const t=`mat3( ${fc.elements.map(e=>e.toFixed(4))} )`;switch(Zt.getTransfer(o)){case Gr:return[t,"LinearTransferOETF"];case oe:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",o),[t,"LinearTransferOETF"]}}function pc(o,t,e){const i=o.getShaderParameter(t,o.COMPILE_STATUS),n=o.getShaderInfoLog(t).trim();if(i&&n==="")return"";const s=/ERROR: 0:(\d+)/.exec(n);if(s){const r=parseInt(s[1]);return e.toUpperCase()+`

`+n+`

`+D0(o.getShaderSource(t),r)}else return n}function U0(o,t){const e=z0(t);return[`vec4 ${o}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function N0(o,t){let e;switch(t){case Qd:e="Linear";break;case tu:e="Reinhard";break;case eu:e="Cineon";break;case iu:e="ACESFilmic";break;case su:e="AgX";break;case ru:e="Neutral";break;case nu:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+o+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const sr=new O;function B0(){Zt.getLuminanceCoefficients(sr);const o=sr.x.toFixed(4),t=sr.y.toFixed(4),e=sr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${o}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function O0(o){return[o.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",o.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ws).join(`
`)}function F0(o){const t=[];for(const e in o){const i=o[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function H0(o,t){const e={},i=o.getProgramParameter(t,o.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){const s=o.getActiveAttrib(t,n),r=s.name;let a=1;s.type===o.FLOAT_MAT2&&(a=2),s.type===o.FLOAT_MAT3&&(a=3),s.type===o.FLOAT_MAT4&&(a=4),e[r]={type:s.type,location:o.getAttribLocation(t,r),locationSize:a}}return e}function ws(o){return o!==""}function mc(o,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return o.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function gc(o,t){return o.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const G0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ba(o){return o.replace(G0,W0)}const V0=new Map;function W0(o,t){let e=Vt[t];if(e===void 0){const i=V0.get(t);if(i!==void 0)e=Vt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Ba(e)}const X0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _c(o){return o.replace(X0,q0)}function q0(o,t,e,i){let n="";for(let s=parseInt(t);s<parseInt(e);s++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return n}function xc(o){let t=`precision ${o.precision} float;
	precision ${o.precision} int;
	precision ${o.precision} sampler2D;
	precision ${o.precision} samplerCube;
	precision ${o.precision} sampler3D;
	precision ${o.precision} sampler2DArray;
	precision ${o.precision} sampler2DShadow;
	precision ${o.precision} samplerCubeShadow;
	precision ${o.precision} sampler2DArrayShadow;
	precision ${o.precision} isampler2D;
	precision ${o.precision} isampler3D;
	precision ${o.precision} isamplerCube;
	precision ${o.precision} isampler2DArray;
	precision ${o.precision} usampler2D;
	precision ${o.precision} usampler3D;
	precision ${o.precision} usamplerCube;
	precision ${o.precision} usampler2DArray;
	`;return o.precision==="highp"?t+=`
#define HIGH_PRECISION`:o.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:o.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function $0(o){let t="SHADOWMAP_TYPE_BASIC";return o.shadowMapType===oh?t="SHADOWMAP_TYPE_PCF":o.shadowMapType===Id?t="SHADOWMAP_TYPE_PCF_SOFT":o.shadowMapType===Si&&(t="SHADOWMAP_TYPE_VSM"),t}function Y0(o){let t="ENVMAP_TYPE_CUBE";if(o.envMap)switch(o.envMapMode){case jn:case Jn:t="ENVMAP_TYPE_CUBE";break;case Hr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Z0(o){let t="ENVMAP_MODE_REFLECTION";if(o.envMap)switch(o.envMapMode){case Jn:t="ENVMAP_MODE_REFRACTION";break}return t}function K0(o){let t="ENVMAP_BLENDING_NONE";if(o.envMap)switch(o.combine){case Xa:t="ENVMAP_BLENDING_MULTIPLY";break;case jd:t="ENVMAP_BLENDING_MIX";break;case Jd:t="ENVMAP_BLENDING_ADD";break}return t}function j0(o){const t=o.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function J0(o,t,e,i){const n=o.getContext(),s=e.defines;let r=e.vertexShader,a=e.fragmentShader;const l=$0(e),c=Y0(e),h=Z0(e),d=K0(e),f=j0(e),p=O0(e),g=F0(s),_=n.createProgram();let m,u,y=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ws).join(`
`),m.length>0&&(m+=`
`),u=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ws).join(`
`),u.length>0&&(u+=`
`)):(m=[xc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ws).join(`
`),u=[xc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ri?"#define TONE_MAPPING":"",e.toneMapping!==Ri?Vt.tonemapping_pars_fragment:"",e.toneMapping!==Ri?N0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Vt.colorspace_pars_fragment,U0("linearToOutputTexel",e.outputColorSpace),B0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ws).join(`
`)),r=Ba(r),r=mc(r,e),r=gc(r,e),a=Ba(a),a=mc(a,e),a=gc(a,e),r=_c(r),a=_c(a),e.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,u=["#define varying in",e.glslVersion===Pl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Pl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+u);const v=y+m+r,x=y+u+a,E=uc(n,n.VERTEX_SHADER,v),w=uc(n,n.FRAGMENT_SHADER,x);n.attachShader(_,E),n.attachShader(_,w),e.index0AttributeName!==void 0?n.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&n.bindAttribLocation(_,0,"position"),n.linkProgram(_);function S(k){if(o.debug.checkShaderErrors){const P=n.getProgramInfoLog(_).trim(),I=n.getShaderInfoLog(E).trim(),L=n.getShaderInfoLog(w).trim();let G=!0,F=!0;if(n.getProgramParameter(_,n.LINK_STATUS)===!1)if(G=!1,typeof o.debug.onShaderError=="function")o.debug.onShaderError(n,_,E,w);else{const Z=pc(n,E,"vertex"),W=pc(n,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(_,n.VALIDATE_STATUS)+`

Material Name: `+k.name+`
Material Type: `+k.type+`

Program Info Log: `+P+`
`+Z+`
`+W)}else P!==""?console.warn("THREE.WebGLProgram: Program Info Log:",P):(I===""||L==="")&&(F=!1);F&&(k.diagnostics={runnable:G,programLog:P,vertexShader:{log:I,prefix:m},fragmentShader:{log:L,prefix:u}})}n.deleteShader(E),n.deleteShader(w),R=new Cr(n,_),b=H0(n,_)}let R;this.getUniforms=function(){return R===void 0&&S(this),R};let b;this.getAttributes=function(){return b===void 0&&S(this),b};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=n.getProgramParameter(_,I0)),M},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=L0++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=E,this.fragmentShader=w,this}let Q0=0;class tg{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,n=this._getShaderStage(e),s=this._getShaderStage(i),r=this._getShaderCacheForMaterial(t);return r.has(n)===!1&&(r.add(n),n.usedTimes++),r.has(s)===!1&&(r.add(s),s.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new eg(t),e.set(t,i)),i}}class eg{constructor(t){this.id=Q0++,this.code=t,this.usedTimes=0}}function ig(o,t,e,i,n,s,r){const a=new Sh,l=new tg,c=new Set,h=[],d=n.logarithmicDepthBuffer,f=n.vertexTextures;let p=n.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(b){return c.add(b),b===0?"uv":`uv${b}`}function m(b,M,k,P,I){const L=P.fog,G=I.geometry,F=b.isMeshStandardMaterial?P.environment:null,Z=(b.isMeshStandardMaterial?e:t).get(b.envMap||F),W=Z&&Z.mapping===Hr?Z.image.height:null,ct=g[b.type];b.precision!==null&&(p=n.getMaxPrecision(b.precision),p!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",p,"instead."));const rt=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,xt=rt!==void 0?rt.length:0;let Pt=0;G.morphAttributes.position!==void 0&&(Pt=1),G.morphAttributes.normal!==void 0&&(Pt=2),G.morphAttributes.color!==void 0&&(Pt=3);let Dt,H,Y,dt;if(ct){const ne=di[ct];Dt=ne.vertexShader,H=ne.fragmentShader}else Dt=b.vertexShader,H=b.fragmentShader,l.update(b),Y=l.getVertexShaderID(b),dt=l.getFragmentShaderID(b);const K=o.getRenderTarget(),lt=o.state.buffers.depth.getReversed(),Ct=I.isInstancedMesh===!0,Nt=I.isBatchedMesh===!0,Qt=!!b.map,zt=!!b.matcap,ce=!!Z,B=!!b.aoMap,Ne=!!b.lightMap,Bt=!!b.bumpMap,bt=!!b.normalMap,Et=!!b.displacementMap,Kt=!!b.emissiveMap,_t=!!b.metalnessMap,C=!!b.roughnessMap,T=b.anisotropy>0,V=b.clearcoat>0,Q=b.dispersion>0,et=b.iridescence>0,J=b.sheen>0,At=b.transmission>0,ft=T&&!!b.anisotropyMap,vt=V&&!!b.clearcoatMap,$t=V&&!!b.clearcoatNormalMap,ot=V&&!!b.clearcoatRoughnessMap,yt=et&&!!b.iridescenceMap,kt=et&&!!b.iridescenceThicknessMap,It=J&&!!b.sheenColorMap,Mt=J&&!!b.sheenRoughnessMap,qt=!!b.specularMap,Gt=!!b.specularColorMap,he=!!b.specularIntensityMap,D=At&&!!b.transmissionMap,ut=At&&!!b.thicknessMap,$=!!b.gradientMap,tt=!!b.alphaMap,gt=b.alphaTest>0,pt=!!b.alphaHash,Ot=!!b.extensions;let _e=Ri;b.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(_e=o.toneMapping);const Ce={shaderID:ct,shaderType:b.type,shaderName:b.name,vertexShader:Dt,fragmentShader:H,defines:b.defines,customVertexShaderID:Y,customFragmentShaderID:dt,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:p,batching:Nt,batchingColor:Nt&&I._colorsTexture!==null,instancing:Ct,instancingColor:Ct&&I.instanceColor!==null,instancingMorph:Ct&&I.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:K===null?o.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:is,alphaToCoverage:!!b.alphaToCoverage,map:Qt,matcap:zt,envMap:ce,envMapMode:ce&&Z.mapping,envMapCubeUVHeight:W,aoMap:B,lightMap:Ne,bumpMap:Bt,normalMap:bt,displacementMap:f&&Et,emissiveMap:Kt,normalMapObjectSpace:bt&&b.normalMapType===cu,normalMapTangentSpace:bt&&b.normalMapType===_h,metalnessMap:_t,roughnessMap:C,anisotropy:T,anisotropyMap:ft,clearcoat:V,clearcoatMap:vt,clearcoatNormalMap:$t,clearcoatRoughnessMap:ot,dispersion:Q,iridescence:et,iridescenceMap:yt,iridescenceThicknessMap:kt,sheen:J,sheenColorMap:It,sheenRoughnessMap:Mt,specularMap:qt,specularColorMap:Gt,specularIntensityMap:he,transmission:At,transmissionMap:D,thicknessMap:ut,gradientMap:$,opaque:b.transparent===!1&&b.blending===$n&&b.alphaToCoverage===!1,alphaMap:tt,alphaTest:gt,alphaHash:pt,combine:b.combine,mapUv:Qt&&_(b.map.channel),aoMapUv:B&&_(b.aoMap.channel),lightMapUv:Ne&&_(b.lightMap.channel),bumpMapUv:Bt&&_(b.bumpMap.channel),normalMapUv:bt&&_(b.normalMap.channel),displacementMapUv:Et&&_(b.displacementMap.channel),emissiveMapUv:Kt&&_(b.emissiveMap.channel),metalnessMapUv:_t&&_(b.metalnessMap.channel),roughnessMapUv:C&&_(b.roughnessMap.channel),anisotropyMapUv:ft&&_(b.anisotropyMap.channel),clearcoatMapUv:vt&&_(b.clearcoatMap.channel),clearcoatNormalMapUv:$t&&_(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ot&&_(b.clearcoatRoughnessMap.channel),iridescenceMapUv:yt&&_(b.iridescenceMap.channel),iridescenceThicknessMapUv:kt&&_(b.iridescenceThicknessMap.channel),sheenColorMapUv:It&&_(b.sheenColorMap.channel),sheenRoughnessMapUv:Mt&&_(b.sheenRoughnessMap.channel),specularMapUv:qt&&_(b.specularMap.channel),specularColorMapUv:Gt&&_(b.specularColorMap.channel),specularIntensityMapUv:he&&_(b.specularIntensityMap.channel),transmissionMapUv:D&&_(b.transmissionMap.channel),thicknessMapUv:ut&&_(b.thicknessMap.channel),alphaMapUv:tt&&_(b.alphaMap.channel),vertexTangents:!!G.attributes.tangent&&(bt||T),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!G.attributes.uv&&(Qt||tt),fog:!!L,useFog:b.fog===!0,fogExp2:!!L&&L.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:lt,skinning:I.isSkinnedMesh===!0,morphTargets:G.morphAttributes.position!==void 0,morphNormals:G.morphAttributes.normal!==void 0,morphColors:G.morphAttributes.color!==void 0,morphTargetsCount:xt,morphTextureStride:Pt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:b.dithering,shadowMapEnabled:o.shadowMap.enabled&&k.length>0,shadowMapType:o.shadowMap.type,toneMapping:_e,decodeVideoTexture:Qt&&b.map.isVideoTexture===!0&&Zt.getTransfer(b.map.colorSpace)===oe,decodeVideoTextureEmissive:Kt&&b.emissiveMap.isVideoTexture===!0&&Zt.getTransfer(b.emissiveMap.colorSpace)===oe,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===oi,flipSided:b.side===Fe,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Ot&&b.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ot&&b.extensions.multiDraw===!0||Nt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Ce.vertexUv1s=c.has(1),Ce.vertexUv2s=c.has(2),Ce.vertexUv3s=c.has(3),c.clear(),Ce}function u(b){const M=[];if(b.shaderID?M.push(b.shaderID):(M.push(b.customVertexShaderID),M.push(b.customFragmentShaderID)),b.defines!==void 0)for(const k in b.defines)M.push(k),M.push(b.defines[k]);return b.isRawShaderMaterial===!1&&(y(M,b),v(M,b),M.push(o.outputColorSpace)),M.push(b.customProgramCacheKey),M.join()}function y(b,M){b.push(M.precision),b.push(M.outputColorSpace),b.push(M.envMapMode),b.push(M.envMapCubeUVHeight),b.push(M.mapUv),b.push(M.alphaMapUv),b.push(M.lightMapUv),b.push(M.aoMapUv),b.push(M.bumpMapUv),b.push(M.normalMapUv),b.push(M.displacementMapUv),b.push(M.emissiveMapUv),b.push(M.metalnessMapUv),b.push(M.roughnessMapUv),b.push(M.anisotropyMapUv),b.push(M.clearcoatMapUv),b.push(M.clearcoatNormalMapUv),b.push(M.clearcoatRoughnessMapUv),b.push(M.iridescenceMapUv),b.push(M.iridescenceThicknessMapUv),b.push(M.sheenColorMapUv),b.push(M.sheenRoughnessMapUv),b.push(M.specularMapUv),b.push(M.specularColorMapUv),b.push(M.specularIntensityMapUv),b.push(M.transmissionMapUv),b.push(M.thicknessMapUv),b.push(M.combine),b.push(M.fogExp2),b.push(M.sizeAttenuation),b.push(M.morphTargetsCount),b.push(M.morphAttributeCount),b.push(M.numDirLights),b.push(M.numPointLights),b.push(M.numSpotLights),b.push(M.numSpotLightMaps),b.push(M.numHemiLights),b.push(M.numRectAreaLights),b.push(M.numDirLightShadows),b.push(M.numPointLightShadows),b.push(M.numSpotLightShadows),b.push(M.numSpotLightShadowsWithMaps),b.push(M.numLightProbes),b.push(M.shadowMapType),b.push(M.toneMapping),b.push(M.numClippingPlanes),b.push(M.numClipIntersection),b.push(M.depthPacking)}function v(b,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),b.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reverseDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),b.push(a.mask)}function x(b){const M=g[b.type];let k;if(M){const P=di[M];k=Bu.clone(P.uniforms)}else k=b.uniforms;return k}function E(b,M){let k;for(let P=0,I=h.length;P<I;P++){const L=h[P];if(L.cacheKey===M){k=L,++k.usedTimes;break}}return k===void 0&&(k=new J0(o,M,b,s),h.push(k)),k}function w(b){if(--b.usedTimes===0){const M=h.indexOf(b);h[M]=h[h.length-1],h.pop(),b.destroy()}}function S(b){l.remove(b)}function R(){l.dispose()}return{getParameters:m,getProgramCacheKey:u,getUniforms:x,acquireProgram:E,releaseProgram:w,releaseShaderCache:S,programs:h,dispose:R}}function ng(){let o=new WeakMap;function t(r){return o.has(r)}function e(r){let a=o.get(r);return a===void 0&&(a={},o.set(r,a)),a}function i(r){o.delete(r)}function n(r,a,l){o.get(r)[a]=l}function s(){o=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:s}}function sg(o,t){return o.groupOrder!==t.groupOrder?o.groupOrder-t.groupOrder:o.renderOrder!==t.renderOrder?o.renderOrder-t.renderOrder:o.material.id!==t.material.id?o.material.id-t.material.id:o.z!==t.z?o.z-t.z:o.id-t.id}function vc(o,t){return o.groupOrder!==t.groupOrder?o.groupOrder-t.groupOrder:o.renderOrder!==t.renderOrder?o.renderOrder-t.renderOrder:o.z!==t.z?t.z-o.z:o.id-t.id}function yc(){const o=[];let t=0;const e=[],i=[],n=[];function s(){t=0,e.length=0,i.length=0,n.length=0}function r(d,f,p,g,_,m){let u=o[t];return u===void 0?(u={id:d.id,object:d,geometry:f,material:p,groupOrder:g,renderOrder:d.renderOrder,z:_,group:m},o[t]=u):(u.id=d.id,u.object=d,u.geometry=f,u.material=p,u.groupOrder=g,u.renderOrder=d.renderOrder,u.z=_,u.group=m),t++,u}function a(d,f,p,g,_,m){const u=r(d,f,p,g,_,m);p.transmission>0?i.push(u):p.transparent===!0?n.push(u):e.push(u)}function l(d,f,p,g,_,m){const u=r(d,f,p,g,_,m);p.transmission>0?i.unshift(u):p.transparent===!0?n.unshift(u):e.unshift(u)}function c(d,f){e.length>1&&e.sort(d||sg),i.length>1&&i.sort(f||vc),n.length>1&&n.sort(f||vc)}function h(){for(let d=t,f=o.length;d<f;d++){const p=o[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:n,init:s,push:a,unshift:l,finish:h,sort:c}}function rg(){let o=new WeakMap;function t(i,n){const s=o.get(i);let r;return s===void 0?(r=new yc,o.set(i,[r])):n>=s.length?(r=new yc,s.push(r)):r=s[n],r}function e(){o=new WeakMap}return{get:t,dispose:e}}function og(){const o={};return{get:function(t){if(o[t.id]!==void 0)return o[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new O,color:new Ut};break;case"SpotLight":e={position:new O,direction:new O,color:new Ut,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new O,color:new Ut,distance:0,decay:0};break;case"HemisphereLight":e={direction:new O,skyColor:new Ut,groundColor:new Ut};break;case"RectAreaLight":e={color:new Ut,position:new O,halfWidth:new O,halfHeight:new O};break}return o[t.id]=e,e}}}function ag(){const o={};return{get:function(t){if(o[t.id]!==void 0)return o[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xt,shadowCameraNear:1,shadowCameraFar:1e3};break}return o[t.id]=e,e}}}let lg=0;function cg(o,t){return(t.castShadow?2:0)-(o.castShadow?2:0)+(t.map?1:0)-(o.map?1:0)}function hg(o){const t=new og,e=ag(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new O);const n=new O,s=new re,r=new re;function a(c){let h=0,d=0,f=0;for(let b=0;b<9;b++)i.probe[b].set(0,0,0);let p=0,g=0,_=0,m=0,u=0,y=0,v=0,x=0,E=0,w=0,S=0;c.sort(cg);for(let b=0,M=c.length;b<M;b++){const k=c[b],P=k.color,I=k.intensity,L=k.distance,G=k.shadow&&k.shadow.map?k.shadow.map.texture:null;if(k.isAmbientLight)h+=P.r*I,d+=P.g*I,f+=P.b*I;else if(k.isLightProbe){for(let F=0;F<9;F++)i.probe[F].addScaledVector(k.sh.coefficients[F],I);S++}else if(k.isDirectionalLight){const F=t.get(k);if(F.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){const Z=k.shadow,W=e.get(k);W.shadowIntensity=Z.intensity,W.shadowBias=Z.bias,W.shadowNormalBias=Z.normalBias,W.shadowRadius=Z.radius,W.shadowMapSize=Z.mapSize,i.directionalShadow[p]=W,i.directionalShadowMap[p]=G,i.directionalShadowMatrix[p]=k.shadow.matrix,y++}i.directional[p]=F,p++}else if(k.isSpotLight){const F=t.get(k);F.position.setFromMatrixPosition(k.matrixWorld),F.color.copy(P).multiplyScalar(I),F.distance=L,F.coneCos=Math.cos(k.angle),F.penumbraCos=Math.cos(k.angle*(1-k.penumbra)),F.decay=k.decay,i.spot[_]=F;const Z=k.shadow;if(k.map&&(i.spotLightMap[E]=k.map,E++,Z.updateMatrices(k),k.castShadow&&w++),i.spotLightMatrix[_]=Z.matrix,k.castShadow){const W=e.get(k);W.shadowIntensity=Z.intensity,W.shadowBias=Z.bias,W.shadowNormalBias=Z.normalBias,W.shadowRadius=Z.radius,W.shadowMapSize=Z.mapSize,i.spotShadow[_]=W,i.spotShadowMap[_]=G,x++}_++}else if(k.isRectAreaLight){const F=t.get(k);F.color.copy(P).multiplyScalar(I),F.halfWidth.set(k.width*.5,0,0),F.halfHeight.set(0,k.height*.5,0),i.rectArea[m]=F,m++}else if(k.isPointLight){const F=t.get(k);if(F.color.copy(k.color).multiplyScalar(k.intensity),F.distance=k.distance,F.decay=k.decay,k.castShadow){const Z=k.shadow,W=e.get(k);W.shadowIntensity=Z.intensity,W.shadowBias=Z.bias,W.shadowNormalBias=Z.normalBias,W.shadowRadius=Z.radius,W.shadowMapSize=Z.mapSize,W.shadowCameraNear=Z.camera.near,W.shadowCameraFar=Z.camera.far,i.pointShadow[g]=W,i.pointShadowMap[g]=G,i.pointShadowMatrix[g]=k.shadow.matrix,v++}i.point[g]=F,g++}else if(k.isHemisphereLight){const F=t.get(k);F.skyColor.copy(k.color).multiplyScalar(I),F.groundColor.copy(k.groundColor).multiplyScalar(I),i.hemi[u]=F,u++}}m>0&&(o.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ht.LTC_FLOAT_1,i.rectAreaLTC2=ht.LTC_FLOAT_2):(i.rectAreaLTC1=ht.LTC_HALF_1,i.rectAreaLTC2=ht.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=d,i.ambient[2]=f;const R=i.hash;(R.directionalLength!==p||R.pointLength!==g||R.spotLength!==_||R.rectAreaLength!==m||R.hemiLength!==u||R.numDirectionalShadows!==y||R.numPointShadows!==v||R.numSpotShadows!==x||R.numSpotMaps!==E||R.numLightProbes!==S)&&(i.directional.length=p,i.spot.length=_,i.rectArea.length=m,i.point.length=g,i.hemi.length=u,i.directionalShadow.length=y,i.directionalShadowMap.length=y,i.pointShadow.length=v,i.pointShadowMap.length=v,i.spotShadow.length=x,i.spotShadowMap.length=x,i.directionalShadowMatrix.length=y,i.pointShadowMatrix.length=v,i.spotLightMatrix.length=x+E-w,i.spotLightMap.length=E,i.numSpotLightShadowsWithMaps=w,i.numLightProbes=S,R.directionalLength=p,R.pointLength=g,R.spotLength=_,R.rectAreaLength=m,R.hemiLength=u,R.numDirectionalShadows=y,R.numPointShadows=v,R.numSpotShadows=x,R.numSpotMaps=E,R.numLightProbes=S,i.version=lg++)}function l(c,h){let d=0,f=0,p=0,g=0,_=0;const m=h.matrixWorldInverse;for(let u=0,y=c.length;u<y;u++){const v=c[u];if(v.isDirectionalLight){const x=i.directional[d];x.direction.setFromMatrixPosition(v.matrixWorld),n.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(n),x.direction.transformDirection(m),d++}else if(v.isSpotLight){const x=i.spot[p];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),x.direction.setFromMatrixPosition(v.matrixWorld),n.setFromMatrixPosition(v.target.matrixWorld),x.direction.sub(n),x.direction.transformDirection(m),p++}else if(v.isRectAreaLight){const x=i.rectArea[g];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),r.identity(),s.copy(v.matrixWorld),s.premultiply(m),r.extractRotation(s),x.halfWidth.set(v.width*.5,0,0),x.halfHeight.set(0,v.height*.5,0),x.halfWidth.applyMatrix4(r),x.halfHeight.applyMatrix4(r),g++}else if(v.isPointLight){const x=i.point[f];x.position.setFromMatrixPosition(v.matrixWorld),x.position.applyMatrix4(m),f++}else if(v.isHemisphereLight){const x=i.hemi[_];x.direction.setFromMatrixPosition(v.matrixWorld),x.direction.transformDirection(m),_++}}}return{setup:a,setupView:l,state:i}}function Mc(o){const t=new hg(o),e=[],i=[];function n(h){c.camera=h,e.length=0,i.length=0}function s(h){e.push(h)}function r(h){i.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:n,state:c,setupLights:a,setupLightsView:l,pushLight:s,pushShadow:r}}function dg(o){let t=new WeakMap;function e(n,s=0){const r=t.get(n);let a;return r===void 0?(a=new Mc(o),t.set(n,[a])):s>=r.length?(a=new Mc(o),r.push(a)):a=r[s],a}function i(){t=new WeakMap}return{get:e,dispose:i}}class ug extends yn{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=au,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class fg extends yn{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const pg=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,mg=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function gg(o,t,e){let i=new Vr;const n=new Xt,s=new Xt,r=new xe,a=new ug({depthPacking:lu}),l=new fg,c={},h=e.maxTextureSize,d={[Pi]:Fe,[Fe]:Pi,[oi]:oi},f=new ji({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Xt},radius:{value:4}},vertexShader:pg,fragmentShader:mg}),p=f.clone();p.defines.HORIZONTAL_PASS=1;const g=new He;g.setAttribute("position",new Ue(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new it(g,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=oh;let u=this.type;this.render=function(w,S,R){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;const b=o.getRenderTarget(),M=o.getActiveCubeFace(),k=o.getActiveMipmapLevel(),P=o.state;P.setBlending(Yi),P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);const I=u!==Si&&this.type===Si,L=u===Si&&this.type!==Si;for(let G=0,F=w.length;G<F;G++){const Z=w[G],W=Z.shadow;if(W===void 0){console.warn("THREE.WebGLShadowMap:",Z,"has no shadow.");continue}if(W.autoUpdate===!1&&W.needsUpdate===!1)continue;n.copy(W.mapSize);const ct=W.getFrameExtents();if(n.multiply(ct),s.copy(W.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(s.x=Math.floor(h/ct.x),n.x=s.x*ct.x,W.mapSize.x=s.x),n.y>h&&(s.y=Math.floor(h/ct.y),n.y=s.y*ct.y,W.mapSize.y=s.y)),W.map===null||I===!0||L===!0){const xt=this.type!==Si?{minFilter:Se,magFilter:Se}:{};W.map!==null&&W.map.dispose(),W.map=new xn(n.x,n.y,xt),W.map.texture.name=Z.name+".shadowMap",W.camera.updateProjectionMatrix()}o.setRenderTarget(W.map),o.clear();const rt=W.getViewportCount();for(let xt=0;xt<rt;xt++){const Pt=W.getViewport(xt);r.set(s.x*Pt.x,s.y*Pt.y,s.x*Pt.z,s.y*Pt.w),P.viewport(r),W.updateMatrices(Z,xt),i=W.getFrustum(),x(S,R,W.camera,Z,this.type)}W.isPointLightShadow!==!0&&this.type===Si&&y(W,R),W.needsUpdate=!1}u=this.type,m.needsUpdate=!1,o.setRenderTarget(b,M,k)};function y(w,S){const R=t.update(_);f.defines.VSM_SAMPLES!==w.blurSamples&&(f.defines.VSM_SAMPLES=w.blurSamples,p.defines.VSM_SAMPLES=w.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new xn(n.x,n.y)),f.uniforms.shadow_pass.value=w.map.texture,f.uniforms.resolution.value=w.mapSize,f.uniforms.radius.value=w.radius,o.setRenderTarget(w.mapPass),o.clear(),o.renderBufferDirect(S,null,R,f,_,null),p.uniforms.shadow_pass.value=w.mapPass.texture,p.uniforms.resolution.value=w.mapSize,p.uniforms.radius.value=w.radius,o.setRenderTarget(w.map),o.clear(),o.renderBufferDirect(S,null,R,p,_,null)}function v(w,S,R,b){let M=null;const k=R.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(k!==void 0)M=k;else if(M=R.isPointLight===!0?l:a,o.localClippingEnabled&&S.clipShadows===!0&&Array.isArray(S.clippingPlanes)&&S.clippingPlanes.length!==0||S.displacementMap&&S.displacementScale!==0||S.alphaMap&&S.alphaTest>0||S.map&&S.alphaTest>0){const P=M.uuid,I=S.uuid;let L=c[P];L===void 0&&(L={},c[P]=L);let G=L[I];G===void 0&&(G=M.clone(),L[I]=G,S.addEventListener("dispose",E)),M=G}if(M.visible=S.visible,M.wireframe=S.wireframe,b===Si?M.side=S.shadowSide!==null?S.shadowSide:S.side:M.side=S.shadowSide!==null?S.shadowSide:d[S.side],M.alphaMap=S.alphaMap,M.alphaTest=S.alphaTest,M.map=S.map,M.clipShadows=S.clipShadows,M.clippingPlanes=S.clippingPlanes,M.clipIntersection=S.clipIntersection,M.displacementMap=S.displacementMap,M.displacementScale=S.displacementScale,M.displacementBias=S.displacementBias,M.wireframeLinewidth=S.wireframeLinewidth,M.linewidth=S.linewidth,R.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const P=o.properties.get(M);P.light=R}return M}function x(w,S,R,b,M){if(w.visible===!1)return;if(w.layers.test(S.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&M===Si)&&(!w.frustumCulled||i.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,w.matrixWorld);const I=t.update(w),L=w.material;if(Array.isArray(L)){const G=I.groups;for(let F=0,Z=G.length;F<Z;F++){const W=G[F],ct=L[W.materialIndex];if(ct&&ct.visible){const rt=v(w,ct,b,M);w.onBeforeShadow(o,w,S,R,I,rt,W),o.renderBufferDirect(R,null,I,rt,w,W),w.onAfterShadow(o,w,S,R,I,rt,W)}}}else if(L.visible){const G=v(w,L,b,M);w.onBeforeShadow(o,w,S,R,I,G,null),o.renderBufferDirect(R,null,I,G,w,null),w.onAfterShadow(o,w,S,R,I,G,null)}}const P=w.children;for(let I=0,L=P.length;I<L;I++)x(P[I],S,R,b,M)}function E(w){w.target.removeEventListener("dispose",E);for(const R in c){const b=c[R],M=w.target.uuid;M in b&&(b[M].dispose(),delete b[M])}}}const _g={[Qo]:ta,[ea]:sa,[ia]:ra,[Kn]:na,[ta]:Qo,[sa]:ea,[ra]:ia,[na]:Kn};function xg(o,t){function e(){let D=!1;const ut=new xe;let $=null;const tt=new xe(0,0,0,0);return{setMask:function(gt){$!==gt&&!D&&(o.colorMask(gt,gt,gt,gt),$=gt)},setLocked:function(gt){D=gt},setClear:function(gt,pt,Ot,_e,Ce){Ce===!0&&(gt*=_e,pt*=_e,Ot*=_e),ut.set(gt,pt,Ot,_e),tt.equals(ut)===!1&&(o.clearColor(gt,pt,Ot,_e),tt.copy(ut))},reset:function(){D=!1,$=null,tt.set(-1,0,0,0)}}}function i(){let D=!1,ut=!1,$=null,tt=null,gt=null;return{setReversed:function(pt){if(ut!==pt){const Ot=t.get("EXT_clip_control");ut?Ot.clipControlEXT(Ot.LOWER_LEFT_EXT,Ot.ZERO_TO_ONE_EXT):Ot.clipControlEXT(Ot.LOWER_LEFT_EXT,Ot.NEGATIVE_ONE_TO_ONE_EXT);const _e=gt;gt=null,this.setClear(_e)}ut=pt},getReversed:function(){return ut},setTest:function(pt){pt?K(o.DEPTH_TEST):lt(o.DEPTH_TEST)},setMask:function(pt){$!==pt&&!D&&(o.depthMask(pt),$=pt)},setFunc:function(pt){if(ut&&(pt=_g[pt]),tt!==pt){switch(pt){case Qo:o.depthFunc(o.NEVER);break;case ta:o.depthFunc(o.ALWAYS);break;case ea:o.depthFunc(o.LESS);break;case Kn:o.depthFunc(o.LEQUAL);break;case ia:o.depthFunc(o.EQUAL);break;case na:o.depthFunc(o.GEQUAL);break;case sa:o.depthFunc(o.GREATER);break;case ra:o.depthFunc(o.NOTEQUAL);break;default:o.depthFunc(o.LEQUAL)}tt=pt}},setLocked:function(pt){D=pt},setClear:function(pt){gt!==pt&&(ut&&(pt=1-pt),o.clearDepth(pt),gt=pt)},reset:function(){D=!1,$=null,tt=null,gt=null,ut=!1}}}function n(){let D=!1,ut=null,$=null,tt=null,gt=null,pt=null,Ot=null,_e=null,Ce=null;return{setTest:function(ne){D||(ne?K(o.STENCIL_TEST):lt(o.STENCIL_TEST))},setMask:function(ne){ut!==ne&&!D&&(o.stencilMask(ne),ut=ne)},setFunc:function(ne,Je,mi){($!==ne||tt!==Je||gt!==mi)&&(o.stencilFunc(ne,Je,mi),$=ne,tt=Je,gt=mi)},setOp:function(ne,Je,mi){(pt!==ne||Ot!==Je||_e!==mi)&&(o.stencilOp(ne,Je,mi),pt=ne,Ot=Je,_e=mi)},setLocked:function(ne){D=ne},setClear:function(ne){Ce!==ne&&(o.clearStencil(ne),Ce=ne)},reset:function(){D=!1,ut=null,$=null,tt=null,gt=null,pt=null,Ot=null,_e=null,Ce=null}}}const s=new e,r=new i,a=new n,l=new WeakMap,c=new WeakMap;let h={},d={},f=new WeakMap,p=[],g=null,_=!1,m=null,u=null,y=null,v=null,x=null,E=null,w=null,S=new Ut(0,0,0),R=0,b=!1,M=null,k=null,P=null,I=null,L=null;const G=o.getParameter(o.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let F=!1,Z=0;const W=o.getParameter(o.VERSION);W.indexOf("WebGL")!==-1?(Z=parseFloat(/^WebGL (\d)/.exec(W)[1]),F=Z>=1):W.indexOf("OpenGL ES")!==-1&&(Z=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),F=Z>=2);let ct=null,rt={};const xt=o.getParameter(o.SCISSOR_BOX),Pt=o.getParameter(o.VIEWPORT),Dt=new xe().fromArray(xt),H=new xe().fromArray(Pt);function Y(D,ut,$,tt){const gt=new Uint8Array(4),pt=o.createTexture();o.bindTexture(D,pt),o.texParameteri(D,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(D,o.TEXTURE_MAG_FILTER,o.NEAREST);for(let Ot=0;Ot<$;Ot++)D===o.TEXTURE_3D||D===o.TEXTURE_2D_ARRAY?o.texImage3D(ut,0,o.RGBA,1,1,tt,0,o.RGBA,o.UNSIGNED_BYTE,gt):o.texImage2D(ut+Ot,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,gt);return pt}const dt={};dt[o.TEXTURE_2D]=Y(o.TEXTURE_2D,o.TEXTURE_2D,1),dt[o.TEXTURE_CUBE_MAP]=Y(o.TEXTURE_CUBE_MAP,o.TEXTURE_CUBE_MAP_POSITIVE_X,6),dt[o.TEXTURE_2D_ARRAY]=Y(o.TEXTURE_2D_ARRAY,o.TEXTURE_2D_ARRAY,1,1),dt[o.TEXTURE_3D]=Y(o.TEXTURE_3D,o.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),a.setClear(0),K(o.DEPTH_TEST),r.setFunc(Kn),Bt(!1),bt(El),K(o.CULL_FACE),B(Yi);function K(D){h[D]!==!0&&(o.enable(D),h[D]=!0)}function lt(D){h[D]!==!1&&(o.disable(D),h[D]=!1)}function Ct(D,ut){return d[D]!==ut?(o.bindFramebuffer(D,ut),d[D]=ut,D===o.DRAW_FRAMEBUFFER&&(d[o.FRAMEBUFFER]=ut),D===o.FRAMEBUFFER&&(d[o.DRAW_FRAMEBUFFER]=ut),!0):!1}function Nt(D,ut){let $=p,tt=!1;if(D){$=f.get(ut),$===void 0&&($=[],f.set(ut,$));const gt=D.textures;if($.length!==gt.length||$[0]!==o.COLOR_ATTACHMENT0){for(let pt=0,Ot=gt.length;pt<Ot;pt++)$[pt]=o.COLOR_ATTACHMENT0+pt;$.length=gt.length,tt=!0}}else $[0]!==o.BACK&&($[0]=o.BACK,tt=!0);tt&&o.drawBuffers($)}function Qt(D){return g!==D?(o.useProgram(D),g=D,!0):!1}const zt={[pn]:o.FUNC_ADD,[Dd]:o.FUNC_SUBTRACT,[zd]:o.FUNC_REVERSE_SUBTRACT};zt[Ud]=o.MIN,zt[Nd]=o.MAX;const ce={[Bd]:o.ZERO,[Od]:o.ONE,[Fd]:o.SRC_COLOR,[jo]:o.SRC_ALPHA,[qd]:o.SRC_ALPHA_SATURATE,[Wd]:o.DST_COLOR,[Gd]:o.DST_ALPHA,[Hd]:o.ONE_MINUS_SRC_COLOR,[Jo]:o.ONE_MINUS_SRC_ALPHA,[Xd]:o.ONE_MINUS_DST_COLOR,[Vd]:o.ONE_MINUS_DST_ALPHA,[$d]:o.CONSTANT_COLOR,[Yd]:o.ONE_MINUS_CONSTANT_COLOR,[Zd]:o.CONSTANT_ALPHA,[Kd]:o.ONE_MINUS_CONSTANT_ALPHA};function B(D,ut,$,tt,gt,pt,Ot,_e,Ce,ne){if(D===Yi){_===!0&&(lt(o.BLEND),_=!1);return}if(_===!1&&(K(o.BLEND),_=!0),D!==Ld){if(D!==m||ne!==b){if((u!==pn||x!==pn)&&(o.blendEquation(o.FUNC_ADD),u=pn,x=pn),ne)switch(D){case $n:o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Al:o.blendFunc(o.ONE,o.ONE);break;case Rl:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case Cl:o.blendFuncSeparate(o.ZERO,o.SRC_COLOR,o.ZERO,o.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case $n:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Al:o.blendFunc(o.SRC_ALPHA,o.ONE);break;case Rl:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case Cl:o.blendFunc(o.ZERO,o.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}y=null,v=null,E=null,w=null,S.set(0,0,0),R=0,m=D,b=ne}return}gt=gt||ut,pt=pt||$,Ot=Ot||tt,(ut!==u||gt!==x)&&(o.blendEquationSeparate(zt[ut],zt[gt]),u=ut,x=gt),($!==y||tt!==v||pt!==E||Ot!==w)&&(o.blendFuncSeparate(ce[$],ce[tt],ce[pt],ce[Ot]),y=$,v=tt,E=pt,w=Ot),(_e.equals(S)===!1||Ce!==R)&&(o.blendColor(_e.r,_e.g,_e.b,Ce),S.copy(_e),R=Ce),m=D,b=!1}function Ne(D,ut){D.side===oi?lt(o.CULL_FACE):K(o.CULL_FACE);let $=D.side===Fe;ut&&($=!$),Bt($),D.blending===$n&&D.transparent===!1?B(Yi):B(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),r.setFunc(D.depthFunc),r.setTest(D.depthTest),r.setMask(D.depthWrite),s.setMask(D.colorWrite);const tt=D.stencilWrite;a.setTest(tt),tt&&(a.setMask(D.stencilWriteMask),a.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),a.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),Kt(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?K(o.SAMPLE_ALPHA_TO_COVERAGE):lt(o.SAMPLE_ALPHA_TO_COVERAGE)}function Bt(D){M!==D&&(D?o.frontFace(o.CW):o.frontFace(o.CCW),M=D)}function bt(D){D!==kd?(K(o.CULL_FACE),D!==k&&(D===El?o.cullFace(o.BACK):D===Pd?o.cullFace(o.FRONT):o.cullFace(o.FRONT_AND_BACK))):lt(o.CULL_FACE),k=D}function Et(D){D!==P&&(F&&o.lineWidth(D),P=D)}function Kt(D,ut,$){D?(K(o.POLYGON_OFFSET_FILL),(I!==ut||L!==$)&&(o.polygonOffset(ut,$),I=ut,L=$)):lt(o.POLYGON_OFFSET_FILL)}function _t(D){D?K(o.SCISSOR_TEST):lt(o.SCISSOR_TEST)}function C(D){D===void 0&&(D=o.TEXTURE0+G-1),ct!==D&&(o.activeTexture(D),ct=D)}function T(D,ut,$){$===void 0&&(ct===null?$=o.TEXTURE0+G-1:$=ct);let tt=rt[$];tt===void 0&&(tt={type:void 0,texture:void 0},rt[$]=tt),(tt.type!==D||tt.texture!==ut)&&(ct!==$&&(o.activeTexture($),ct=$),o.bindTexture(D,ut||dt[D]),tt.type=D,tt.texture=ut)}function V(){const D=rt[ct];D!==void 0&&D.type!==void 0&&(o.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function Q(){try{o.compressedTexImage2D.apply(o,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function et(){try{o.compressedTexImage3D.apply(o,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function J(){try{o.texSubImage2D.apply(o,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function At(){try{o.texSubImage3D.apply(o,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ft(){try{o.compressedTexSubImage2D.apply(o,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function vt(){try{o.compressedTexSubImage3D.apply(o,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function $t(){try{o.texStorage2D.apply(o,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ot(){try{o.texStorage3D.apply(o,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function yt(){try{o.texImage2D.apply(o,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function kt(){try{o.texImage3D.apply(o,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function It(D){Dt.equals(D)===!1&&(o.scissor(D.x,D.y,D.z,D.w),Dt.copy(D))}function Mt(D){H.equals(D)===!1&&(o.viewport(D.x,D.y,D.z,D.w),H.copy(D))}function qt(D,ut){let $=c.get(ut);$===void 0&&($=new WeakMap,c.set(ut,$));let tt=$.get(D);tt===void 0&&(tt=o.getUniformBlockIndex(ut,D.name),$.set(D,tt))}function Gt(D,ut){const tt=c.get(ut).get(D);l.get(ut)!==tt&&(o.uniformBlockBinding(ut,tt,D.__bindingPointIndex),l.set(ut,tt))}function he(){o.disable(o.BLEND),o.disable(o.CULL_FACE),o.disable(o.DEPTH_TEST),o.disable(o.POLYGON_OFFSET_FILL),o.disable(o.SCISSOR_TEST),o.disable(o.STENCIL_TEST),o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.blendEquation(o.FUNC_ADD),o.blendFunc(o.ONE,o.ZERO),o.blendFuncSeparate(o.ONE,o.ZERO,o.ONE,o.ZERO),o.blendColor(0,0,0,0),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.depthMask(!0),o.depthFunc(o.LESS),r.setReversed(!1),o.clearDepth(1),o.stencilMask(4294967295),o.stencilFunc(o.ALWAYS,0,4294967295),o.stencilOp(o.KEEP,o.KEEP,o.KEEP),o.clearStencil(0),o.cullFace(o.BACK),o.frontFace(o.CCW),o.polygonOffset(0,0),o.activeTexture(o.TEXTURE0),o.bindFramebuffer(o.FRAMEBUFFER,null),o.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),o.bindFramebuffer(o.READ_FRAMEBUFFER,null),o.useProgram(null),o.lineWidth(1),o.scissor(0,0,o.canvas.width,o.canvas.height),o.viewport(0,0,o.canvas.width,o.canvas.height),h={},ct=null,rt={},d={},f=new WeakMap,p=[],g=null,_=!1,m=null,u=null,y=null,v=null,x=null,E=null,w=null,S=new Ut(0,0,0),R=0,b=!1,M=null,k=null,P=null,I=null,L=null,Dt.set(0,0,o.canvas.width,o.canvas.height),H.set(0,0,o.canvas.width,o.canvas.height),s.reset(),r.reset(),a.reset()}return{buffers:{color:s,depth:r,stencil:a},enable:K,disable:lt,bindFramebuffer:Ct,drawBuffers:Nt,useProgram:Qt,setBlending:B,setMaterial:Ne,setFlipSided:Bt,setCullFace:bt,setLineWidth:Et,setPolygonOffset:Kt,setScissorTest:_t,activeTexture:C,bindTexture:T,unbindTexture:V,compressedTexImage2D:Q,compressedTexImage3D:et,texImage2D:yt,texImage3D:kt,updateUBOMapping:qt,uniformBlockBinding:Gt,texStorage2D:$t,texStorage3D:ot,texSubImage2D:J,texSubImage3D:At,compressedTexSubImage2D:ft,compressedTexSubImage3D:vt,scissor:It,viewport:Mt,reset:he}}function bc(o,t,e,i){const n=vg(i);switch(e){case dh:return o*t;case fh:return o*t;case ph:return o*t*2;case Za:return o*t/n.components*n.byteLength;case Ka:return o*t/n.components*n.byteLength;case mh:return o*t*2/n.components*n.byteLength;case ja:return o*t*2/n.components*n.byteLength;case uh:return o*t*3/n.components*n.byteLength;case ai:return o*t*4/n.components*n.byteLength;case Ja:return o*t*4/n.components*n.byteLength;case Sr:case wr:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*8;case Tr:case Er:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*16;case da:case fa:return Math.max(o,16)*Math.max(t,8)/4;case ha:case ua:return Math.max(o,8)*Math.max(t,8)/2;case pa:case ma:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*8;case ga:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*16;case _a:return Math.floor((o+3)/4)*Math.floor((t+3)/4)*16;case xa:return Math.floor((o+4)/5)*Math.floor((t+3)/4)*16;case va:return Math.floor((o+4)/5)*Math.floor((t+4)/5)*16;case ya:return Math.floor((o+5)/6)*Math.floor((t+4)/5)*16;case Ma:return Math.floor((o+5)/6)*Math.floor((t+5)/6)*16;case ba:return Math.floor((o+7)/8)*Math.floor((t+4)/5)*16;case Sa:return Math.floor((o+7)/8)*Math.floor((t+5)/6)*16;case wa:return Math.floor((o+7)/8)*Math.floor((t+7)/8)*16;case Ta:return Math.floor((o+9)/10)*Math.floor((t+4)/5)*16;case Ea:return Math.floor((o+9)/10)*Math.floor((t+5)/6)*16;case Aa:return Math.floor((o+9)/10)*Math.floor((t+7)/8)*16;case Ra:return Math.floor((o+9)/10)*Math.floor((t+9)/10)*16;case Ca:return Math.floor((o+11)/12)*Math.floor((t+9)/10)*16;case ka:return Math.floor((o+11)/12)*Math.floor((t+11)/12)*16;case Ar:case Pa:case Ia:return Math.ceil(o/4)*Math.ceil(t/4)*16;case gh:case La:return Math.ceil(o/4)*Math.ceil(t/4)*8;case Da:case za:return Math.ceil(o/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function vg(o){switch(o){case Ii:case lh:return{byteLength:1,components:1};case ks:case ch:case Ps:return{byteLength:2,components:1};case $a:case Ya:return{byteLength:2,components:4};case _n:case qa:case pi:return{byteLength:4,components:1};case hh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${o}.`)}function yg(o,t,e,i,n,s,r){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Xt,h=new WeakMap;let d;const f=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,T){return p?new OffscreenCanvas(C,T):Lr("canvas")}function _(C,T,V){let Q=1;const et=_t(C);if((et.width>V||et.height>V)&&(Q=V/Math.max(et.width,et.height)),Q<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){const J=Math.floor(Q*et.width),At=Math.floor(Q*et.height);d===void 0&&(d=g(J,At));const ft=T?g(J,At):d;return ft.width=J,ft.height=At,ft.getContext("2d").drawImage(C,0,0,J,At),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+J+"x"+At+")."),ft}else return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),C;return C}function m(C){return C.generateMipmaps}function u(C){o.generateMipmap(C)}function y(C){return C.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?o.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function v(C,T,V,Q,et=!1){if(C!==null){if(o[C]!==void 0)return o[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let J=T;if(T===o.RED&&(V===o.FLOAT&&(J=o.R32F),V===o.HALF_FLOAT&&(J=o.R16F),V===o.UNSIGNED_BYTE&&(J=o.R8)),T===o.RED_INTEGER&&(V===o.UNSIGNED_BYTE&&(J=o.R8UI),V===o.UNSIGNED_SHORT&&(J=o.R16UI),V===o.UNSIGNED_INT&&(J=o.R32UI),V===o.BYTE&&(J=o.R8I),V===o.SHORT&&(J=o.R16I),V===o.INT&&(J=o.R32I)),T===o.RG&&(V===o.FLOAT&&(J=o.RG32F),V===o.HALF_FLOAT&&(J=o.RG16F),V===o.UNSIGNED_BYTE&&(J=o.RG8)),T===o.RG_INTEGER&&(V===o.UNSIGNED_BYTE&&(J=o.RG8UI),V===o.UNSIGNED_SHORT&&(J=o.RG16UI),V===o.UNSIGNED_INT&&(J=o.RG32UI),V===o.BYTE&&(J=o.RG8I),V===o.SHORT&&(J=o.RG16I),V===o.INT&&(J=o.RG32I)),T===o.RGB_INTEGER&&(V===o.UNSIGNED_BYTE&&(J=o.RGB8UI),V===o.UNSIGNED_SHORT&&(J=o.RGB16UI),V===o.UNSIGNED_INT&&(J=o.RGB32UI),V===o.BYTE&&(J=o.RGB8I),V===o.SHORT&&(J=o.RGB16I),V===o.INT&&(J=o.RGB32I)),T===o.RGBA_INTEGER&&(V===o.UNSIGNED_BYTE&&(J=o.RGBA8UI),V===o.UNSIGNED_SHORT&&(J=o.RGBA16UI),V===o.UNSIGNED_INT&&(J=o.RGBA32UI),V===o.BYTE&&(J=o.RGBA8I),V===o.SHORT&&(J=o.RGBA16I),V===o.INT&&(J=o.RGBA32I)),T===o.RGB&&V===o.UNSIGNED_INT_5_9_9_9_REV&&(J=o.RGB9_E5),T===o.RGBA){const At=et?Gr:Zt.getTransfer(Q);V===o.FLOAT&&(J=o.RGBA32F),V===o.HALF_FLOAT&&(J=o.RGBA16F),V===o.UNSIGNED_BYTE&&(J=At===oe?o.SRGB8_ALPHA8:o.RGBA8),V===o.UNSIGNED_SHORT_4_4_4_4&&(J=o.RGBA4),V===o.UNSIGNED_SHORT_5_5_5_1&&(J=o.RGB5_A1)}return(J===o.R16F||J===o.R32F||J===o.RG16F||J===o.RG32F||J===o.RGBA16F||J===o.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function x(C,T){let V;return C?T===null||T===_n||T===Qn?V=o.DEPTH24_STENCIL8:T===pi?V=o.DEPTH32F_STENCIL8:T===ks&&(V=o.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===_n||T===Qn?V=o.DEPTH_COMPONENT24:T===pi?V=o.DEPTH_COMPONENT32F:T===ks&&(V=o.DEPTH_COMPONENT16),V}function E(C,T){return m(C)===!0||C.isFramebufferTexture&&C.minFilter!==Se&&C.minFilter!==fi?Math.log2(Math.max(T.width,T.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?T.mipmaps.length:1}function w(C){const T=C.target;T.removeEventListener("dispose",w),R(T),T.isVideoTexture&&h.delete(T)}function S(C){const T=C.target;T.removeEventListener("dispose",S),M(T)}function R(C){const T=i.get(C);if(T.__webglInit===void 0)return;const V=C.source,Q=f.get(V);if(Q){const et=Q[T.__cacheKey];et.usedTimes--,et.usedTimes===0&&b(C),Object.keys(Q).length===0&&f.delete(V)}i.remove(C)}function b(C){const T=i.get(C);o.deleteTexture(T.__webglTexture);const V=C.source,Q=f.get(V);delete Q[T.__cacheKey],r.memory.textures--}function M(C){const T=i.get(C);if(C.depthTexture&&(C.depthTexture.dispose(),i.remove(C.depthTexture)),C.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(T.__webglFramebuffer[Q]))for(let et=0;et<T.__webglFramebuffer[Q].length;et++)o.deleteFramebuffer(T.__webglFramebuffer[Q][et]);else o.deleteFramebuffer(T.__webglFramebuffer[Q]);T.__webglDepthbuffer&&o.deleteRenderbuffer(T.__webglDepthbuffer[Q])}else{if(Array.isArray(T.__webglFramebuffer))for(let Q=0;Q<T.__webglFramebuffer.length;Q++)o.deleteFramebuffer(T.__webglFramebuffer[Q]);else o.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&o.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&o.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let Q=0;Q<T.__webglColorRenderbuffer.length;Q++)T.__webglColorRenderbuffer[Q]&&o.deleteRenderbuffer(T.__webglColorRenderbuffer[Q]);T.__webglDepthRenderbuffer&&o.deleteRenderbuffer(T.__webglDepthRenderbuffer)}const V=C.textures;for(let Q=0,et=V.length;Q<et;Q++){const J=i.get(V[Q]);J.__webglTexture&&(o.deleteTexture(J.__webglTexture),r.memory.textures--),i.remove(V[Q])}i.remove(C)}let k=0;function P(){k=0}function I(){const C=k;return C>=n.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+n.maxTextures),k+=1,C}function L(C){const T=[];return T.push(C.wrapS),T.push(C.wrapT),T.push(C.wrapR||0),T.push(C.magFilter),T.push(C.minFilter),T.push(C.anisotropy),T.push(C.internalFormat),T.push(C.format),T.push(C.type),T.push(C.generateMipmaps),T.push(C.premultiplyAlpha),T.push(C.flipY),T.push(C.unpackAlignment),T.push(C.colorSpace),T.join()}function G(C,T){const V=i.get(C);if(C.isVideoTexture&&Et(C),C.isRenderTargetTexture===!1&&C.version>0&&V.__version!==C.version){const Q=C.image;if(Q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{H(V,C,T);return}}e.bindTexture(o.TEXTURE_2D,V.__webglTexture,o.TEXTURE0+T)}function F(C,T){const V=i.get(C);if(C.version>0&&V.__version!==C.version){H(V,C,T);return}e.bindTexture(o.TEXTURE_2D_ARRAY,V.__webglTexture,o.TEXTURE0+T)}function Z(C,T){const V=i.get(C);if(C.version>0&&V.__version!==C.version){H(V,C,T);return}e.bindTexture(o.TEXTURE_3D,V.__webglTexture,o.TEXTURE0+T)}function W(C,T){const V=i.get(C);if(C.version>0&&V.__version!==C.version){Y(V,C,T);return}e.bindTexture(o.TEXTURE_CUBE_MAP,V.__webglTexture,o.TEXTURE0+T)}const ct={[la]:o.REPEAT,[gn]:o.CLAMP_TO_EDGE,[ca]:o.MIRRORED_REPEAT},rt={[Se]:o.NEAREST,[ou]:o.NEAREST_MIPMAP_NEAREST,[Bs]:o.NEAREST_MIPMAP_LINEAR,[fi]:o.LINEAR,[io]:o.LINEAR_MIPMAP_NEAREST,[$i]:o.LINEAR_MIPMAP_LINEAR},xt={[hu]:o.NEVER,[gu]:o.ALWAYS,[du]:o.LESS,[xh]:o.LEQUAL,[uu]:o.EQUAL,[mu]:o.GEQUAL,[fu]:o.GREATER,[pu]:o.NOTEQUAL};function Pt(C,T){if(T.type===pi&&t.has("OES_texture_float_linear")===!1&&(T.magFilter===fi||T.magFilter===io||T.magFilter===Bs||T.magFilter===$i||T.minFilter===fi||T.minFilter===io||T.minFilter===Bs||T.minFilter===$i)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),o.texParameteri(C,o.TEXTURE_WRAP_S,ct[T.wrapS]),o.texParameteri(C,o.TEXTURE_WRAP_T,ct[T.wrapT]),(C===o.TEXTURE_3D||C===o.TEXTURE_2D_ARRAY)&&o.texParameteri(C,o.TEXTURE_WRAP_R,ct[T.wrapR]),o.texParameteri(C,o.TEXTURE_MAG_FILTER,rt[T.magFilter]),o.texParameteri(C,o.TEXTURE_MIN_FILTER,rt[T.minFilter]),T.compareFunction&&(o.texParameteri(C,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(C,o.TEXTURE_COMPARE_FUNC,xt[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===Se||T.minFilter!==Bs&&T.minFilter!==$i||T.type===pi&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){const V=t.get("EXT_texture_filter_anisotropic");o.texParameterf(C,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,n.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function Dt(C,T){let V=!1;C.__webglInit===void 0&&(C.__webglInit=!0,T.addEventListener("dispose",w));const Q=T.source;let et=f.get(Q);et===void 0&&(et={},f.set(Q,et));const J=L(T);if(J!==C.__cacheKey){et[J]===void 0&&(et[J]={texture:o.createTexture(),usedTimes:0},r.memory.textures++,V=!0),et[J].usedTimes++;const At=et[C.__cacheKey];At!==void 0&&(et[C.__cacheKey].usedTimes--,At.usedTimes===0&&b(T)),C.__cacheKey=J,C.__webglTexture=et[J].texture}return V}function H(C,T,V){let Q=o.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(Q=o.TEXTURE_2D_ARRAY),T.isData3DTexture&&(Q=o.TEXTURE_3D);const et=Dt(C,T),J=T.source;e.bindTexture(Q,C.__webglTexture,o.TEXTURE0+V);const At=i.get(J);if(J.version!==At.__version||et===!0){e.activeTexture(o.TEXTURE0+V);const ft=Zt.getPrimaries(Zt.workingColorSpace),vt=T.colorSpace===Wi?null:Zt.getPrimaries(T.colorSpace),$t=T.colorSpace===Wi||ft===vt?o.NONE:o.BROWSER_DEFAULT_WEBGL;o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,T.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,T.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,$t);let ot=_(T.image,!1,n.maxTextureSize);ot=Kt(T,ot);const yt=s.convert(T.format,T.colorSpace),kt=s.convert(T.type);let It=v(T.internalFormat,yt,kt,T.colorSpace,T.isVideoTexture);Pt(Q,T);let Mt;const qt=T.mipmaps,Gt=T.isVideoTexture!==!0,he=At.__version===void 0||et===!0,D=J.dataReady,ut=E(T,ot);if(T.isDepthTexture)It=x(T.format===ts,T.type),he&&(Gt?e.texStorage2D(o.TEXTURE_2D,1,It,ot.width,ot.height):e.texImage2D(o.TEXTURE_2D,0,It,ot.width,ot.height,0,yt,kt,null));else if(T.isDataTexture)if(qt.length>0){Gt&&he&&e.texStorage2D(o.TEXTURE_2D,ut,It,qt[0].width,qt[0].height);for(let $=0,tt=qt.length;$<tt;$++)Mt=qt[$],Gt?D&&e.texSubImage2D(o.TEXTURE_2D,$,0,0,Mt.width,Mt.height,yt,kt,Mt.data):e.texImage2D(o.TEXTURE_2D,$,It,Mt.width,Mt.height,0,yt,kt,Mt.data);T.generateMipmaps=!1}else Gt?(he&&e.texStorage2D(o.TEXTURE_2D,ut,It,ot.width,ot.height),D&&e.texSubImage2D(o.TEXTURE_2D,0,0,0,ot.width,ot.height,yt,kt,ot.data)):e.texImage2D(o.TEXTURE_2D,0,It,ot.width,ot.height,0,yt,kt,ot.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){Gt&&he&&e.texStorage3D(o.TEXTURE_2D_ARRAY,ut,It,qt[0].width,qt[0].height,ot.depth);for(let $=0,tt=qt.length;$<tt;$++)if(Mt=qt[$],T.format!==ai)if(yt!==null)if(Gt){if(D)if(T.layerUpdates.size>0){const gt=bc(Mt.width,Mt.height,T.format,T.type);for(const pt of T.layerUpdates){const Ot=Mt.data.subarray(pt*gt/Mt.data.BYTES_PER_ELEMENT,(pt+1)*gt/Mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,$,0,0,pt,Mt.width,Mt.height,1,yt,Ot)}T.clearLayerUpdates()}else e.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,$,0,0,0,Mt.width,Mt.height,ot.depth,yt,Mt.data)}else e.compressedTexImage3D(o.TEXTURE_2D_ARRAY,$,It,Mt.width,Mt.height,ot.depth,0,Mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Gt?D&&e.texSubImage3D(o.TEXTURE_2D_ARRAY,$,0,0,0,Mt.width,Mt.height,ot.depth,yt,kt,Mt.data):e.texImage3D(o.TEXTURE_2D_ARRAY,$,It,Mt.width,Mt.height,ot.depth,0,yt,kt,Mt.data)}else{Gt&&he&&e.texStorage2D(o.TEXTURE_2D,ut,It,qt[0].width,qt[0].height);for(let $=0,tt=qt.length;$<tt;$++)Mt=qt[$],T.format!==ai?yt!==null?Gt?D&&e.compressedTexSubImage2D(o.TEXTURE_2D,$,0,0,Mt.width,Mt.height,yt,Mt.data):e.compressedTexImage2D(o.TEXTURE_2D,$,It,Mt.width,Mt.height,0,Mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Gt?D&&e.texSubImage2D(o.TEXTURE_2D,$,0,0,Mt.width,Mt.height,yt,kt,Mt.data):e.texImage2D(o.TEXTURE_2D,$,It,Mt.width,Mt.height,0,yt,kt,Mt.data)}else if(T.isDataArrayTexture)if(Gt){if(he&&e.texStorage3D(o.TEXTURE_2D_ARRAY,ut,It,ot.width,ot.height,ot.depth),D)if(T.layerUpdates.size>0){const $=bc(ot.width,ot.height,T.format,T.type);for(const tt of T.layerUpdates){const gt=ot.data.subarray(tt*$/ot.data.BYTES_PER_ELEMENT,(tt+1)*$/ot.data.BYTES_PER_ELEMENT);e.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,tt,ot.width,ot.height,1,yt,kt,gt)}T.clearLayerUpdates()}else e.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,ot.width,ot.height,ot.depth,yt,kt,ot.data)}else e.texImage3D(o.TEXTURE_2D_ARRAY,0,It,ot.width,ot.height,ot.depth,0,yt,kt,ot.data);else if(T.isData3DTexture)Gt?(he&&e.texStorage3D(o.TEXTURE_3D,ut,It,ot.width,ot.height,ot.depth),D&&e.texSubImage3D(o.TEXTURE_3D,0,0,0,0,ot.width,ot.height,ot.depth,yt,kt,ot.data)):e.texImage3D(o.TEXTURE_3D,0,It,ot.width,ot.height,ot.depth,0,yt,kt,ot.data);else if(T.isFramebufferTexture){if(he)if(Gt)e.texStorage2D(o.TEXTURE_2D,ut,It,ot.width,ot.height);else{let $=ot.width,tt=ot.height;for(let gt=0;gt<ut;gt++)e.texImage2D(o.TEXTURE_2D,gt,It,$,tt,0,yt,kt,null),$>>=1,tt>>=1}}else if(qt.length>0){if(Gt&&he){const $=_t(qt[0]);e.texStorage2D(o.TEXTURE_2D,ut,It,$.width,$.height)}for(let $=0,tt=qt.length;$<tt;$++)Mt=qt[$],Gt?D&&e.texSubImage2D(o.TEXTURE_2D,$,0,0,yt,kt,Mt):e.texImage2D(o.TEXTURE_2D,$,It,yt,kt,Mt);T.generateMipmaps=!1}else if(Gt){if(he){const $=_t(ot);e.texStorage2D(o.TEXTURE_2D,ut,It,$.width,$.height)}D&&e.texSubImage2D(o.TEXTURE_2D,0,0,0,yt,kt,ot)}else e.texImage2D(o.TEXTURE_2D,0,It,yt,kt,ot);m(T)&&u(Q),At.__version=J.version,T.onUpdate&&T.onUpdate(T)}C.__version=T.version}function Y(C,T,V){if(T.image.length!==6)return;const Q=Dt(C,T),et=T.source;e.bindTexture(o.TEXTURE_CUBE_MAP,C.__webglTexture,o.TEXTURE0+V);const J=i.get(et);if(et.version!==J.__version||Q===!0){e.activeTexture(o.TEXTURE0+V);const At=Zt.getPrimaries(Zt.workingColorSpace),ft=T.colorSpace===Wi?null:Zt.getPrimaries(T.colorSpace),vt=T.colorSpace===Wi||At===ft?o.NONE:o.BROWSER_DEFAULT_WEBGL;o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,T.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,T.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,vt);const $t=T.isCompressedTexture||T.image[0].isCompressedTexture,ot=T.image[0]&&T.image[0].isDataTexture,yt=[];for(let tt=0;tt<6;tt++)!$t&&!ot?yt[tt]=_(T.image[tt],!0,n.maxCubemapSize):yt[tt]=ot?T.image[tt].image:T.image[tt],yt[tt]=Kt(T,yt[tt]);const kt=yt[0],It=s.convert(T.format,T.colorSpace),Mt=s.convert(T.type),qt=v(T.internalFormat,It,Mt,T.colorSpace),Gt=T.isVideoTexture!==!0,he=J.__version===void 0||Q===!0,D=et.dataReady;let ut=E(T,kt);Pt(o.TEXTURE_CUBE_MAP,T);let $;if($t){Gt&&he&&e.texStorage2D(o.TEXTURE_CUBE_MAP,ut,qt,kt.width,kt.height);for(let tt=0;tt<6;tt++){$=yt[tt].mipmaps;for(let gt=0;gt<$.length;gt++){const pt=$[gt];T.format!==ai?It!==null?Gt?D&&e.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,gt,0,0,pt.width,pt.height,It,pt.data):e.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,gt,qt,pt.width,pt.height,0,pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Gt?D&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,gt,0,0,pt.width,pt.height,It,Mt,pt.data):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,gt,qt,pt.width,pt.height,0,It,Mt,pt.data)}}}else{if($=T.mipmaps,Gt&&he){$.length>0&&ut++;const tt=_t(yt[0]);e.texStorage2D(o.TEXTURE_CUBE_MAP,ut,qt,tt.width,tt.height)}for(let tt=0;tt<6;tt++)if(ot){Gt?D&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,yt[tt].width,yt[tt].height,It,Mt,yt[tt].data):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,qt,yt[tt].width,yt[tt].height,0,It,Mt,yt[tt].data);for(let gt=0;gt<$.length;gt++){const Ot=$[gt].image[tt].image;Gt?D&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,gt+1,0,0,Ot.width,Ot.height,It,Mt,Ot.data):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,gt+1,qt,Ot.width,Ot.height,0,It,Mt,Ot.data)}}else{Gt?D&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,It,Mt,yt[tt]):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,qt,It,Mt,yt[tt]);for(let gt=0;gt<$.length;gt++){const pt=$[gt];Gt?D&&e.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,gt+1,0,0,It,Mt,pt.image[tt]):e.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+tt,gt+1,qt,It,Mt,pt.image[tt])}}}m(T)&&u(o.TEXTURE_CUBE_MAP),J.__version=et.version,T.onUpdate&&T.onUpdate(T)}C.__version=T.version}function dt(C,T,V,Q,et,J){const At=s.convert(V.format,V.colorSpace),ft=s.convert(V.type),vt=v(V.internalFormat,At,ft,V.colorSpace),$t=i.get(T),ot=i.get(V);if(ot.__renderTarget=T,!$t.__hasExternalTextures){const yt=Math.max(1,T.width>>J),kt=Math.max(1,T.height>>J);et===o.TEXTURE_3D||et===o.TEXTURE_2D_ARRAY?e.texImage3D(et,J,vt,yt,kt,T.depth,0,At,ft,null):e.texImage2D(et,J,vt,yt,kt,0,At,ft,null)}e.bindFramebuffer(o.FRAMEBUFFER,C),bt(T)?a.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,Q,et,ot.__webglTexture,0,Bt(T)):(et===o.TEXTURE_2D||et>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,Q,et,ot.__webglTexture,J),e.bindFramebuffer(o.FRAMEBUFFER,null)}function K(C,T,V){if(o.bindRenderbuffer(o.RENDERBUFFER,C),T.depthBuffer){const Q=T.depthTexture,et=Q&&Q.isDepthTexture?Q.type:null,J=x(T.stencilBuffer,et),At=T.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,ft=Bt(T);bt(T)?a.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,ft,J,T.width,T.height):V?o.renderbufferStorageMultisample(o.RENDERBUFFER,ft,J,T.width,T.height):o.renderbufferStorage(o.RENDERBUFFER,J,T.width,T.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,At,o.RENDERBUFFER,C)}else{const Q=T.textures;for(let et=0;et<Q.length;et++){const J=Q[et],At=s.convert(J.format,J.colorSpace),ft=s.convert(J.type),vt=v(J.internalFormat,At,ft,J.colorSpace),$t=Bt(T);V&&bt(T)===!1?o.renderbufferStorageMultisample(o.RENDERBUFFER,$t,vt,T.width,T.height):bt(T)?a.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,$t,vt,T.width,T.height):o.renderbufferStorage(o.RENDERBUFFER,vt,T.width,T.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function lt(C,T){if(T&&T.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(o.FRAMEBUFFER,C),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Q=i.get(T.depthTexture);Q.__renderTarget=T,(!Q.__webglTexture||T.depthTexture.image.width!==T.width||T.depthTexture.image.height!==T.height)&&(T.depthTexture.image.width=T.width,T.depthTexture.image.height=T.height,T.depthTexture.needsUpdate=!0),G(T.depthTexture,0);const et=Q.__webglTexture,J=Bt(T);if(T.depthTexture.format===Yn)bt(T)?a.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,et,0,J):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,et,0);else if(T.depthTexture.format===ts)bt(T)?a.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,et,0,J):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,et,0);else throw new Error("Unknown depthTexture format")}function Ct(C){const T=i.get(C),V=C.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==C.depthTexture){const Q=C.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),Q){const et=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,Q.removeEventListener("dispose",et)};Q.addEventListener("dispose",et),T.__depthDisposeCallback=et}T.__boundDepthTexture=Q}if(C.depthTexture&&!T.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");lt(T.__webglFramebuffer,C)}else if(V){T.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(e.bindFramebuffer(o.FRAMEBUFFER,T.__webglFramebuffer[Q]),T.__webglDepthbuffer[Q]===void 0)T.__webglDepthbuffer[Q]=o.createRenderbuffer(),K(T.__webglDepthbuffer[Q],C,!1);else{const et=C.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,J=T.__webglDepthbuffer[Q];o.bindRenderbuffer(o.RENDERBUFFER,J),o.framebufferRenderbuffer(o.FRAMEBUFFER,et,o.RENDERBUFFER,J)}}else if(e.bindFramebuffer(o.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=o.createRenderbuffer(),K(T.__webglDepthbuffer,C,!1);else{const Q=C.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,et=T.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,et),o.framebufferRenderbuffer(o.FRAMEBUFFER,Q,o.RENDERBUFFER,et)}e.bindFramebuffer(o.FRAMEBUFFER,null)}function Nt(C,T,V){const Q=i.get(C);T!==void 0&&dt(Q.__webglFramebuffer,C,C.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),V!==void 0&&Ct(C)}function Qt(C){const T=C.texture,V=i.get(C),Q=i.get(T);C.addEventListener("dispose",S);const et=C.textures,J=C.isWebGLCubeRenderTarget===!0,At=et.length>1;if(At||(Q.__webglTexture===void 0&&(Q.__webglTexture=o.createTexture()),Q.__version=T.version,r.memory.textures++),J){V.__webglFramebuffer=[];for(let ft=0;ft<6;ft++)if(T.mipmaps&&T.mipmaps.length>0){V.__webglFramebuffer[ft]=[];for(let vt=0;vt<T.mipmaps.length;vt++)V.__webglFramebuffer[ft][vt]=o.createFramebuffer()}else V.__webglFramebuffer[ft]=o.createFramebuffer()}else{if(T.mipmaps&&T.mipmaps.length>0){V.__webglFramebuffer=[];for(let ft=0;ft<T.mipmaps.length;ft++)V.__webglFramebuffer[ft]=o.createFramebuffer()}else V.__webglFramebuffer=o.createFramebuffer();if(At)for(let ft=0,vt=et.length;ft<vt;ft++){const $t=i.get(et[ft]);$t.__webglTexture===void 0&&($t.__webglTexture=o.createTexture(),r.memory.textures++)}if(C.samples>0&&bt(C)===!1){V.__webglMultisampledFramebuffer=o.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(o.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let ft=0;ft<et.length;ft++){const vt=et[ft];V.__webglColorRenderbuffer[ft]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,V.__webglColorRenderbuffer[ft]);const $t=s.convert(vt.format,vt.colorSpace),ot=s.convert(vt.type),yt=v(vt.internalFormat,$t,ot,vt.colorSpace,C.isXRRenderTarget===!0),kt=Bt(C);o.renderbufferStorageMultisample(o.RENDERBUFFER,kt,yt,C.width,C.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+ft,o.RENDERBUFFER,V.__webglColorRenderbuffer[ft])}o.bindRenderbuffer(o.RENDERBUFFER,null),C.depthBuffer&&(V.__webglDepthRenderbuffer=o.createRenderbuffer(),K(V.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(o.FRAMEBUFFER,null)}}if(J){e.bindTexture(o.TEXTURE_CUBE_MAP,Q.__webglTexture),Pt(o.TEXTURE_CUBE_MAP,T);for(let ft=0;ft<6;ft++)if(T.mipmaps&&T.mipmaps.length>0)for(let vt=0;vt<T.mipmaps.length;vt++)dt(V.__webglFramebuffer[ft][vt],C,T,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+ft,vt);else dt(V.__webglFramebuffer[ft],C,T,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0);m(T)&&u(o.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(At){for(let ft=0,vt=et.length;ft<vt;ft++){const $t=et[ft],ot=i.get($t);e.bindTexture(o.TEXTURE_2D,ot.__webglTexture),Pt(o.TEXTURE_2D,$t),dt(V.__webglFramebuffer,C,$t,o.COLOR_ATTACHMENT0+ft,o.TEXTURE_2D,0),m($t)&&u(o.TEXTURE_2D)}e.unbindTexture()}else{let ft=o.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(ft=C.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),e.bindTexture(ft,Q.__webglTexture),Pt(ft,T),T.mipmaps&&T.mipmaps.length>0)for(let vt=0;vt<T.mipmaps.length;vt++)dt(V.__webglFramebuffer[vt],C,T,o.COLOR_ATTACHMENT0,ft,vt);else dt(V.__webglFramebuffer,C,T,o.COLOR_ATTACHMENT0,ft,0);m(T)&&u(ft),e.unbindTexture()}C.depthBuffer&&Ct(C)}function zt(C){const T=C.textures;for(let V=0,Q=T.length;V<Q;V++){const et=T[V];if(m(et)){const J=y(C),At=i.get(et).__webglTexture;e.bindTexture(J,At),u(J),e.unbindTexture()}}}const ce=[],B=[];function Ne(C){if(C.samples>0){if(bt(C)===!1){const T=C.textures,V=C.width,Q=C.height;let et=o.COLOR_BUFFER_BIT;const J=C.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,At=i.get(C),ft=T.length>1;if(ft)for(let vt=0;vt<T.length;vt++)e.bindFramebuffer(o.FRAMEBUFFER,At.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+vt,o.RENDERBUFFER,null),e.bindFramebuffer(o.FRAMEBUFFER,At.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+vt,o.TEXTURE_2D,null,0);e.bindFramebuffer(o.READ_FRAMEBUFFER,At.__webglMultisampledFramebuffer),e.bindFramebuffer(o.DRAW_FRAMEBUFFER,At.__webglFramebuffer);for(let vt=0;vt<T.length;vt++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(et|=o.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(et|=o.STENCIL_BUFFER_BIT)),ft){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,At.__webglColorRenderbuffer[vt]);const $t=i.get(T[vt]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,$t,0)}o.blitFramebuffer(0,0,V,Q,0,0,V,Q,et,o.NEAREST),l===!0&&(ce.length=0,B.length=0,ce.push(o.COLOR_ATTACHMENT0+vt),C.depthBuffer&&C.resolveDepthBuffer===!1&&(ce.push(J),B.push(J),o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,B)),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,ce))}if(e.bindFramebuffer(o.READ_FRAMEBUFFER,null),e.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),ft)for(let vt=0;vt<T.length;vt++){e.bindFramebuffer(o.FRAMEBUFFER,At.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+vt,o.RENDERBUFFER,At.__webglColorRenderbuffer[vt]);const $t=i.get(T[vt]).__webglTexture;e.bindFramebuffer(o.FRAMEBUFFER,At.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+vt,o.TEXTURE_2D,$t,0)}e.bindFramebuffer(o.DRAW_FRAMEBUFFER,At.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&l){const T=C.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[T])}}}function Bt(C){return Math.min(n.maxSamples,C.samples)}function bt(C){const T=i.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function Et(C){const T=r.render.frame;h.get(C)!==T&&(h.set(C,T),C.update())}function Kt(C,T){const V=C.colorSpace,Q=C.format,et=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||V!==is&&V!==Wi&&(Zt.getTransfer(V)===oe?(Q!==ai||et!==Ii)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),T}function _t(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=I,this.resetTextureUnits=P,this.setTexture2D=G,this.setTexture2DArray=F,this.setTexture3D=Z,this.setTextureCube=W,this.rebindTextures=Nt,this.setupRenderTarget=Qt,this.updateRenderTargetMipmap=zt,this.updateMultisampleRenderTarget=Ne,this.setupDepthRenderbuffer=Ct,this.setupFrameBufferTexture=dt,this.useMultisampledRTT=bt}function Mg(o,t){function e(i,n=Wi){let s;const r=Zt.getTransfer(n);if(i===Ii)return o.UNSIGNED_BYTE;if(i===$a)return o.UNSIGNED_SHORT_4_4_4_4;if(i===Ya)return o.UNSIGNED_SHORT_5_5_5_1;if(i===hh)return o.UNSIGNED_INT_5_9_9_9_REV;if(i===lh)return o.BYTE;if(i===ch)return o.SHORT;if(i===ks)return o.UNSIGNED_SHORT;if(i===qa)return o.INT;if(i===_n)return o.UNSIGNED_INT;if(i===pi)return o.FLOAT;if(i===Ps)return o.HALF_FLOAT;if(i===dh)return o.ALPHA;if(i===uh)return o.RGB;if(i===ai)return o.RGBA;if(i===fh)return o.LUMINANCE;if(i===ph)return o.LUMINANCE_ALPHA;if(i===Yn)return o.DEPTH_COMPONENT;if(i===ts)return o.DEPTH_STENCIL;if(i===Za)return o.RED;if(i===Ka)return o.RED_INTEGER;if(i===mh)return o.RG;if(i===ja)return o.RG_INTEGER;if(i===Ja)return o.RGBA_INTEGER;if(i===Sr||i===wr||i===Tr||i===Er)if(r===oe)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===Sr)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===wr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Tr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Er)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===Sr)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===wr)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Tr)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Er)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===ha||i===da||i===ua||i===fa)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===ha)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===da)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===ua)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===fa)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===pa||i===ma||i===ga)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===pa||i===ma)return r===oe?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===ga)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===_a||i===xa||i===va||i===ya||i===Ma||i===ba||i===Sa||i===wa||i===Ta||i===Ea||i===Aa||i===Ra||i===Ca||i===ka)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===_a)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===xa)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===va)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ya)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ma)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ba)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Sa)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===wa)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ta)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Ea)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Aa)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ra)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Ca)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ka)return r===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ar||i===Pa||i===Ia)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===Ar)return r===oe?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Pa)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Ia)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===gh||i===La||i===Da||i===za)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===Ar)return s.COMPRESSED_RED_RGTC1_EXT;if(i===La)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Da)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===za)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Qn?o.UNSIGNED_INT_24_8:o[i]!==void 0?o[i]:null}return{convert:e}}class bg extends qe{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Yt extends we{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Sg={type:"move"};class Po{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Yt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Yt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Yt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,s=null,r=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){r=!0;for(const _ of t.hand.values()){const m=e.getJointPose(_,i),u=this._getHandJoint(c,_);m!==null&&(u.matrix.fromArray(m.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=m.radius),u.visible=m!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],f=h.position.distanceTo(d.position),p=.02,g=.005;c.inputState.pinching&&f>p+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=p-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&s!==null&&(n=s),n!==null&&(a.matrix.fromArray(n.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,n.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(n.linearVelocity)):a.hasLinearVelocity=!1,n.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(n.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Sg)))}return a!==null&&(a.visible=n!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Yt;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const wg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Tg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Eg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){const n=new Ie,s=t.properties.get(n);s.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new ji({vertexShader:wg,fragmentShader:Tg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new it(new Ls(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Ag extends ns{constructor(t,e){super();const i=this;let n=null,s=1,r=null,a="local-floor",l=1,c=null,h=null,d=null,f=null,p=null,g=null;const _=new Eg,m=e.getContextAttributes();let u=null,y=null;const v=[],x=[],E=new Xt;let w=null;const S=new qe;S.viewport=new xe;const R=new qe;R.viewport=new xe;const b=[S,R],M=new bg;let k=null,P=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(H){let Y=v[H];return Y===void 0&&(Y=new Po,v[H]=Y),Y.getTargetRaySpace()},this.getControllerGrip=function(H){let Y=v[H];return Y===void 0&&(Y=new Po,v[H]=Y),Y.getGripSpace()},this.getHand=function(H){let Y=v[H];return Y===void 0&&(Y=new Po,v[H]=Y),Y.getHandSpace()};function I(H){const Y=x.indexOf(H.inputSource);if(Y===-1)return;const dt=v[Y];dt!==void 0&&(dt.update(H.inputSource,H.frame,c||r),dt.dispatchEvent({type:H.type,data:H.inputSource}))}function L(){n.removeEventListener("select",I),n.removeEventListener("selectstart",I),n.removeEventListener("selectend",I),n.removeEventListener("squeeze",I),n.removeEventListener("squeezestart",I),n.removeEventListener("squeezeend",I),n.removeEventListener("end",L),n.removeEventListener("inputsourceschange",G);for(let H=0;H<v.length;H++){const Y=x[H];Y!==null&&(x[H]=null,v[H].disconnect(Y))}k=null,P=null,_.reset(),t.setRenderTarget(u),p=null,f=null,d=null,n=null,y=null,Dt.stop(),i.isPresenting=!1,t.setPixelRatio(w),t.setSize(E.width,E.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(H){s=H,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(H){a=H,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||r},this.setReferenceSpace=function(H){c=H},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return n},this.setSession=async function(H){if(n=H,n!==null){if(u=t.getRenderTarget(),n.addEventListener("select",I),n.addEventListener("selectstart",I),n.addEventListener("selectend",I),n.addEventListener("squeeze",I),n.addEventListener("squeezestart",I),n.addEventListener("squeezeend",I),n.addEventListener("end",L),n.addEventListener("inputsourceschange",G),m.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(E),n.renderState.layers===void 0){const Y={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(n,e,Y),n.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),y=new xn(p.framebufferWidth,p.framebufferHeight,{format:ai,type:Ii,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let Y=null,dt=null,K=null;m.depth&&(K=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Y=m.stencil?ts:Yn,dt=m.stencil?Qn:_n);const lt={colorFormat:e.RGBA8,depthFormat:K,scaleFactor:s};d=new XRWebGLBinding(n,e),f=d.createProjectionLayer(lt),n.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),y=new xn(f.textureWidth,f.textureHeight,{format:ai,type:Ii,depthTexture:new Ih(f.textureWidth,f.textureHeight,dt,void 0,void 0,void 0,void 0,void 0,void 0,Y),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,r=await n.requestReferenceSpace(a),Dt.setContext(n),Dt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function G(H){for(let Y=0;Y<H.removed.length;Y++){const dt=H.removed[Y],K=x.indexOf(dt);K>=0&&(x[K]=null,v[K].disconnect(dt))}for(let Y=0;Y<H.added.length;Y++){const dt=H.added[Y];let K=x.indexOf(dt);if(K===-1){for(let Ct=0;Ct<v.length;Ct++)if(Ct>=x.length){x.push(dt),K=Ct;break}else if(x[Ct]===null){x[Ct]=dt,K=Ct;break}if(K===-1)break}const lt=v[K];lt&&lt.connect(dt)}}const F=new O,Z=new O;function W(H,Y,dt){F.setFromMatrixPosition(Y.matrixWorld),Z.setFromMatrixPosition(dt.matrixWorld);const K=F.distanceTo(Z),lt=Y.projectionMatrix.elements,Ct=dt.projectionMatrix.elements,Nt=lt[14]/(lt[10]-1),Qt=lt[14]/(lt[10]+1),zt=(lt[9]+1)/lt[5],ce=(lt[9]-1)/lt[5],B=(lt[8]-1)/lt[0],Ne=(Ct[8]+1)/Ct[0],Bt=Nt*B,bt=Nt*Ne,Et=K/(-B+Ne),Kt=Et*-B;if(Y.matrixWorld.decompose(H.position,H.quaternion,H.scale),H.translateX(Kt),H.translateZ(Et),H.matrixWorld.compose(H.position,H.quaternion,H.scale),H.matrixWorldInverse.copy(H.matrixWorld).invert(),lt[10]===-1)H.projectionMatrix.copy(Y.projectionMatrix),H.projectionMatrixInverse.copy(Y.projectionMatrixInverse);else{const _t=Nt+Et,C=Qt+Et,T=Bt-Kt,V=bt+(K-Kt),Q=zt*Qt/C*_t,et=ce*Qt/C*_t;H.projectionMatrix.makePerspective(T,V,Q,et,_t,C),H.projectionMatrixInverse.copy(H.projectionMatrix).invert()}}function ct(H,Y){Y===null?H.matrixWorld.copy(H.matrix):H.matrixWorld.multiplyMatrices(Y.matrixWorld,H.matrix),H.matrixWorldInverse.copy(H.matrixWorld).invert()}this.updateCamera=function(H){if(n===null)return;let Y=H.near,dt=H.far;_.texture!==null&&(_.depthNear>0&&(Y=_.depthNear),_.depthFar>0&&(dt=_.depthFar)),M.near=R.near=S.near=Y,M.far=R.far=S.far=dt,(k!==M.near||P!==M.far)&&(n.updateRenderState({depthNear:M.near,depthFar:M.far}),k=M.near,P=M.far),S.layers.mask=H.layers.mask|2,R.layers.mask=H.layers.mask|4,M.layers.mask=S.layers.mask|R.layers.mask;const K=H.parent,lt=M.cameras;ct(M,K);for(let Ct=0;Ct<lt.length;Ct++)ct(lt[Ct],K);lt.length===2?W(M,S,R):M.projectionMatrix.copy(S.projectionMatrix),rt(H,M,K)};function rt(H,Y,dt){dt===null?H.matrix.copy(Y.matrixWorld):(H.matrix.copy(dt.matrixWorld),H.matrix.invert(),H.matrix.multiply(Y.matrixWorld)),H.matrix.decompose(H.position,H.quaternion,H.scale),H.updateMatrixWorld(!0),H.projectionMatrix.copy(Y.projectionMatrix),H.projectionMatrixInverse.copy(Y.projectionMatrixInverse),H.isPerspectiveCamera&&(H.fov=Na*2*Math.atan(1/H.projectionMatrix.elements[5]),H.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(H){l=H,f!==null&&(f.fixedFoveation=H),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=H)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)};let xt=null;function Pt(H,Y){if(h=Y.getViewerPose(c||r),g=Y,h!==null){const dt=h.views;p!==null&&(t.setRenderTargetFramebuffer(y,p.framebuffer),t.setRenderTarget(y));let K=!1;dt.length!==M.cameras.length&&(M.cameras.length=0,K=!0);for(let Ct=0;Ct<dt.length;Ct++){const Nt=dt[Ct];let Qt=null;if(p!==null)Qt=p.getViewport(Nt);else{const ce=d.getViewSubImage(f,Nt);Qt=ce.viewport,Ct===0&&(t.setRenderTargetTextures(y,ce.colorTexture,f.ignoreDepthValues?void 0:ce.depthStencilTexture),t.setRenderTarget(y))}let zt=b[Ct];zt===void 0&&(zt=new qe,zt.layers.enable(Ct),zt.viewport=new xe,b[Ct]=zt),zt.matrix.fromArray(Nt.transform.matrix),zt.matrix.decompose(zt.position,zt.quaternion,zt.scale),zt.projectionMatrix.fromArray(Nt.projectionMatrix),zt.projectionMatrixInverse.copy(zt.projectionMatrix).invert(),zt.viewport.set(Qt.x,Qt.y,Qt.width,Qt.height),Ct===0&&(M.matrix.copy(zt.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),K===!0&&M.cameras.push(zt)}const lt=n.enabledFeatures;if(lt&&lt.includes("depth-sensing")){const Ct=d.getDepthInformation(dt[0]);Ct&&Ct.isValid&&Ct.texture&&_.init(t,Ct,n.renderState)}}for(let dt=0;dt<v.length;dt++){const K=x[dt],lt=v[dt];K!==null&&lt!==void 0&&lt.update(K,Y,c||r)}xt&&xt(H,Y),Y.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:Y}),g=null}const Dt=new kh;Dt.setAnimationLoop(Pt),this.setAnimationLoop=function(H){xt=H},this.dispose=function(){}}}const ln=new li,Rg=new re;function Cg(o,t){function e(m,u){m.matrixAutoUpdate===!0&&m.updateMatrix(),u.value.copy(m.matrix)}function i(m,u){u.color.getRGB(m.fogColor.value,Ah(o)),u.isFog?(m.fogNear.value=u.near,m.fogFar.value=u.far):u.isFogExp2&&(m.fogDensity.value=u.density)}function n(m,u,y,v,x){u.isMeshBasicMaterial||u.isMeshLambertMaterial?s(m,u):u.isMeshToonMaterial?(s(m,u),d(m,u)):u.isMeshPhongMaterial?(s(m,u),h(m,u)):u.isMeshStandardMaterial?(s(m,u),f(m,u),u.isMeshPhysicalMaterial&&p(m,u,x)):u.isMeshMatcapMaterial?(s(m,u),g(m,u)):u.isMeshDepthMaterial?s(m,u):u.isMeshDistanceMaterial?(s(m,u),_(m,u)):u.isMeshNormalMaterial?s(m,u):u.isLineBasicMaterial?(r(m,u),u.isLineDashedMaterial&&a(m,u)):u.isPointsMaterial?l(m,u,y,v):u.isSpriteMaterial?c(m,u):u.isShadowMaterial?(m.color.value.copy(u.color),m.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function s(m,u){m.opacity.value=u.opacity,u.color&&m.diffuse.value.copy(u.color),u.emissive&&m.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(m.map.value=u.map,e(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,e(u.alphaMap,m.alphaMapTransform)),u.bumpMap&&(m.bumpMap.value=u.bumpMap,e(u.bumpMap,m.bumpMapTransform),m.bumpScale.value=u.bumpScale,u.side===Fe&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,e(u.normalMap,m.normalMapTransform),m.normalScale.value.copy(u.normalScale),u.side===Fe&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,e(u.displacementMap,m.displacementMapTransform),m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias),u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap,e(u.emissiveMap,m.emissiveMapTransform)),u.specularMap&&(m.specularMap.value=u.specularMap,e(u.specularMap,m.specularMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest);const y=t.get(u),v=y.envMap,x=y.envMapRotation;v&&(m.envMap.value=v,ln.copy(x),ln.x*=-1,ln.y*=-1,ln.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(ln.y*=-1,ln.z*=-1),m.envMapRotation.value.setFromMatrix4(Rg.makeRotationFromEuler(ln)),m.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=u.reflectivity,m.ior.value=u.ior,m.refractionRatio.value=u.refractionRatio),u.lightMap&&(m.lightMap.value=u.lightMap,m.lightMapIntensity.value=u.lightMapIntensity,e(u.lightMap,m.lightMapTransform)),u.aoMap&&(m.aoMap.value=u.aoMap,m.aoMapIntensity.value=u.aoMapIntensity,e(u.aoMap,m.aoMapTransform))}function r(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,u.map&&(m.map.value=u.map,e(u.map,m.mapTransform))}function a(m,u){m.dashSize.value=u.dashSize,m.totalSize.value=u.dashSize+u.gapSize,m.scale.value=u.scale}function l(m,u,y,v){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.size.value=u.size*y,m.scale.value=v*.5,u.map&&(m.map.value=u.map,e(u.map,m.uvTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,e(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function c(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.rotation.value=u.rotation,u.map&&(m.map.value=u.map,e(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,e(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function h(m,u){m.specular.value.copy(u.specular),m.shininess.value=Math.max(u.shininess,1e-4)}function d(m,u){u.gradientMap&&(m.gradientMap.value=u.gradientMap)}function f(m,u){m.metalness.value=u.metalness,u.metalnessMap&&(m.metalnessMap.value=u.metalnessMap,e(u.metalnessMap,m.metalnessMapTransform)),m.roughness.value=u.roughness,u.roughnessMap&&(m.roughnessMap.value=u.roughnessMap,e(u.roughnessMap,m.roughnessMapTransform)),u.envMap&&(m.envMapIntensity.value=u.envMapIntensity)}function p(m,u,y){m.ior.value=u.ior,u.sheen>0&&(m.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),m.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(m.sheenColorMap.value=u.sheenColorMap,e(u.sheenColorMap,m.sheenColorMapTransform)),u.sheenRoughnessMap&&(m.sheenRoughnessMap.value=u.sheenRoughnessMap,e(u.sheenRoughnessMap,m.sheenRoughnessMapTransform))),u.clearcoat>0&&(m.clearcoat.value=u.clearcoat,m.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(m.clearcoatMap.value=u.clearcoatMap,e(u.clearcoatMap,m.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,e(u.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(m.clearcoatNormalMap.value=u.clearcoatNormalMap,e(u.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===Fe&&m.clearcoatNormalScale.value.negate())),u.dispersion>0&&(m.dispersion.value=u.dispersion),u.iridescence>0&&(m.iridescence.value=u.iridescence,m.iridescenceIOR.value=u.iridescenceIOR,m.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(m.iridescenceMap.value=u.iridescenceMap,e(u.iridescenceMap,m.iridescenceMapTransform)),u.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=u.iridescenceThicknessMap,e(u.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),u.transmission>0&&(m.transmission.value=u.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),u.transmissionMap&&(m.transmissionMap.value=u.transmissionMap,e(u.transmissionMap,m.transmissionMapTransform)),m.thickness.value=u.thickness,u.thicknessMap&&(m.thicknessMap.value=u.thicknessMap,e(u.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=u.attenuationDistance,m.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(m.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(m.anisotropyMap.value=u.anisotropyMap,e(u.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=u.specularIntensity,m.specularColor.value.copy(u.specularColor),u.specularColorMap&&(m.specularColorMap.value=u.specularColorMap,e(u.specularColorMap,m.specularColorMapTransform)),u.specularIntensityMap&&(m.specularIntensityMap.value=u.specularIntensityMap,e(u.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,u){u.matcap&&(m.matcap.value=u.matcap)}function _(m,u){const y=t.get(u).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function kg(o,t,e,i){let n={},s={},r=[];const a=o.getParameter(o.MAX_UNIFORM_BUFFER_BINDINGS);function l(y,v){const x=v.program;i.uniformBlockBinding(y,x)}function c(y,v){let x=n[y.id];x===void 0&&(g(y),x=h(y),n[y.id]=x,y.addEventListener("dispose",m));const E=v.program;i.updateUBOMapping(y,E);const w=t.render.frame;s[y.id]!==w&&(f(y),s[y.id]=w)}function h(y){const v=d();y.__bindingPointIndex=v;const x=o.createBuffer(),E=y.__size,w=y.usage;return o.bindBuffer(o.UNIFORM_BUFFER,x),o.bufferData(o.UNIFORM_BUFFER,E,w),o.bindBuffer(o.UNIFORM_BUFFER,null),o.bindBufferBase(o.UNIFORM_BUFFER,v,x),x}function d(){for(let y=0;y<a;y++)if(r.indexOf(y)===-1)return r.push(y),y;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(y){const v=n[y.id],x=y.uniforms,E=y.__cache;o.bindBuffer(o.UNIFORM_BUFFER,v);for(let w=0,S=x.length;w<S;w++){const R=Array.isArray(x[w])?x[w]:[x[w]];for(let b=0,M=R.length;b<M;b++){const k=R[b];if(p(k,w,b,E)===!0){const P=k.__offset,I=Array.isArray(k.value)?k.value:[k.value];let L=0;for(let G=0;G<I.length;G++){const F=I[G],Z=_(F);typeof F=="number"||typeof F=="boolean"?(k.__data[0]=F,o.bufferSubData(o.UNIFORM_BUFFER,P+L,k.__data)):F.isMatrix3?(k.__data[0]=F.elements[0],k.__data[1]=F.elements[1],k.__data[2]=F.elements[2],k.__data[3]=0,k.__data[4]=F.elements[3],k.__data[5]=F.elements[4],k.__data[6]=F.elements[5],k.__data[7]=0,k.__data[8]=F.elements[6],k.__data[9]=F.elements[7],k.__data[10]=F.elements[8],k.__data[11]=0):(F.toArray(k.__data,L),L+=Z.storage/Float32Array.BYTES_PER_ELEMENT)}o.bufferSubData(o.UNIFORM_BUFFER,P,k.__data)}}}o.bindBuffer(o.UNIFORM_BUFFER,null)}function p(y,v,x,E){const w=y.value,S=v+"_"+x;if(E[S]===void 0)return typeof w=="number"||typeof w=="boolean"?E[S]=w:E[S]=w.clone(),!0;{const R=E[S];if(typeof w=="number"||typeof w=="boolean"){if(R!==w)return E[S]=w,!0}else if(R.equals(w)===!1)return R.copy(w),!0}return!1}function g(y){const v=y.uniforms;let x=0;const E=16;for(let S=0,R=v.length;S<R;S++){const b=Array.isArray(v[S])?v[S]:[v[S]];for(let M=0,k=b.length;M<k;M++){const P=b[M],I=Array.isArray(P.value)?P.value:[P.value];for(let L=0,G=I.length;L<G;L++){const F=I[L],Z=_(F),W=x%E,ct=W%Z.boundary,rt=W+ct;x+=ct,rt!==0&&E-rt<Z.storage&&(x+=E-rt),P.__data=new Float32Array(Z.storage/Float32Array.BYTES_PER_ELEMENT),P.__offset=x,x+=Z.storage}}}const w=x%E;return w>0&&(x+=E-w),y.__size=x,y.__cache={},this}function _(y){const v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=48,v.storage=48):y.isMatrix4?(v.boundary=64,v.storage=64):y.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",y),v}function m(y){const v=y.target;v.removeEventListener("dispose",m);const x=r.indexOf(v.__bindingPointIndex);r.splice(x,1),o.deleteBuffer(n[v.id]),delete n[v.id],delete s[v.id]}function u(){for(const y in n)o.deleteBuffer(n[y]);r=[],n={},s={}}return{bind:l,update:c,dispose:u}}class Pg{constructor(t={}){const{canvas:e=xu(),context:i=null,depth:n=!0,stencil:s=!1,alpha:r=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=r;const g=new Uint32Array(4),_=new Int32Array(4);let m=null,u=null;const y=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=be,this.toneMapping=Ri,this.toneMappingExposure=1;const x=this;let E=!1,w=0,S=0,R=null,b=-1,M=null;const k=new xe,P=new xe;let I=null;const L=new Ut(0);let G=0,F=e.width,Z=e.height,W=1,ct=null,rt=null;const xt=new xe(0,0,F,Z),Pt=new xe(0,0,F,Z);let Dt=!1;const H=new Vr;let Y=!1,dt=!1;const K=new re,lt=new re,Ct=new O,Nt=new xe,Qt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let zt=!1;function ce(){return R===null?W:1}let B=i;function Ne(A,U){return e.getContext(A,U)}try{const A={alpha:!0,depth:n,stencil:s,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Wa}`),e.addEventListener("webglcontextlost",tt,!1),e.addEventListener("webglcontextrestored",gt,!1),e.addEventListener("webglcontextcreationerror",pt,!1),B===null){const U="webgl2";if(B=Ne(U,A),B===null)throw Ne(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(A){throw console.error("THREE.WebGLRenderer: "+A.message),A}let Bt,bt,Et,Kt,_t,C,T,V,Q,et,J,At,ft,vt,$t,ot,yt,kt,It,Mt,qt,Gt,he,D;function ut(){Bt=new Um(B),Bt.init(),Gt=new Mg(B,Bt),bt=new km(B,Bt,t,Gt),Et=new xg(B,Bt),bt.reverseDepthBuffer&&f&&Et.buffers.depth.setReversed(!0),Kt=new Om(B),_t=new ng,C=new yg(B,Bt,Et,_t,bt,Gt,Kt),T=new Im(x),V=new zm(x),Q=new Xu(B),he=new Rm(B,Q),et=new Nm(B,Q,Kt,he),J=new Hm(B,et,Q,Kt),It=new Fm(B,bt,C),ot=new Pm(_t),At=new ig(x,T,V,Bt,bt,he,ot),ft=new Cg(x,_t),vt=new rg,$t=new dg(Bt),kt=new Am(x,T,V,Et,J,p,l),yt=new gg(x,J,bt),D=new kg(B,Kt,bt,Et),Mt=new Cm(B,Bt,Kt),qt=new Bm(B,Bt,Kt),Kt.programs=At.programs,x.capabilities=bt,x.extensions=Bt,x.properties=_t,x.renderLists=vt,x.shadowMap=yt,x.state=Et,x.info=Kt}ut();const $=new Ag(x,B);this.xr=$,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){const A=Bt.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){const A=Bt.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(A){A!==void 0&&(W=A,this.setSize(F,Z,!1))},this.getSize=function(A){return A.set(F,Z)},this.setSize=function(A,U,X=!0){if($.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}F=A,Z=U,e.width=Math.floor(A*W),e.height=Math.floor(U*W),X===!0&&(e.style.width=A+"px",e.style.height=U+"px"),this.setViewport(0,0,A,U)},this.getDrawingBufferSize=function(A){return A.set(F*W,Z*W).floor()},this.setDrawingBufferSize=function(A,U,X){F=A,Z=U,W=X,e.width=Math.floor(A*X),e.height=Math.floor(U*X),this.setViewport(0,0,A,U)},this.getCurrentViewport=function(A){return A.copy(k)},this.getViewport=function(A){return A.copy(xt)},this.setViewport=function(A,U,X,q){A.isVector4?xt.set(A.x,A.y,A.z,A.w):xt.set(A,U,X,q),Et.viewport(k.copy(xt).multiplyScalar(W).round())},this.getScissor=function(A){return A.copy(Pt)},this.setScissor=function(A,U,X,q){A.isVector4?Pt.set(A.x,A.y,A.z,A.w):Pt.set(A,U,X,q),Et.scissor(P.copy(Pt).multiplyScalar(W).round())},this.getScissorTest=function(){return Dt},this.setScissorTest=function(A){Et.setScissorTest(Dt=A)},this.setOpaqueSort=function(A){ct=A},this.setTransparentSort=function(A){rt=A},this.getClearColor=function(A){return A.copy(kt.getClearColor())},this.setClearColor=function(){kt.setClearColor.apply(kt,arguments)},this.getClearAlpha=function(){return kt.getClearAlpha()},this.setClearAlpha=function(){kt.setClearAlpha.apply(kt,arguments)},this.clear=function(A=!0,U=!0,X=!0){let q=0;if(A){let N=!1;if(R!==null){const at=R.texture.format;N=at===Ja||at===ja||at===Ka}if(N){const at=R.texture.type,mt=at===Ii||at===_n||at===ks||at===Qn||at===$a||at===Ya,St=kt.getClearColor(),wt=kt.getClearAlpha(),Lt=St.r,Ft=St.g,Tt=St.b;mt?(g[0]=Lt,g[1]=Ft,g[2]=Tt,g[3]=wt,B.clearBufferuiv(B.COLOR,0,g)):(_[0]=Lt,_[1]=Ft,_[2]=Tt,_[3]=wt,B.clearBufferiv(B.COLOR,0,_))}else q|=B.COLOR_BUFFER_BIT}U&&(q|=B.DEPTH_BUFFER_BIT),X&&(q|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",tt,!1),e.removeEventListener("webglcontextrestored",gt,!1),e.removeEventListener("webglcontextcreationerror",pt,!1),vt.dispose(),$t.dispose(),_t.dispose(),T.dispose(),V.dispose(),J.dispose(),he.dispose(),D.dispose(),At.dispose(),$.dispose(),$.removeEventListener("sessionstart",nl),$.removeEventListener("sessionend",sl),Qi.stop()};function tt(A){A.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function gt(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;const A=Kt.autoReset,U=yt.enabled,X=yt.autoUpdate,q=yt.needsUpdate,N=yt.type;ut(),Kt.autoReset=A,yt.enabled=U,yt.autoUpdate=X,yt.needsUpdate=q,yt.type=N}function pt(A){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Ot(A){const U=A.target;U.removeEventListener("dispose",Ot),_e(U)}function _e(A){Ce(A),_t.remove(A)}function Ce(A){const U=_t.get(A).programs;U!==void 0&&(U.forEach(function(X){At.releaseProgram(X)}),A.isShaderMaterial&&At.releaseShaderCache(A))}this.renderBufferDirect=function(A,U,X,q,N,at){U===null&&(U=Qt);const mt=N.isMesh&&N.matrixWorld.determinant()<0,St=Yh(A,U,X,q,N);Et.setMaterial(q,mt);let wt=X.index,Lt=1;if(q.wireframe===!0){if(wt=et.getWireframeAttribute(X),wt===void 0)return;Lt=2}const Ft=X.drawRange,Tt=X.attributes.position;let jt=Ft.start*Lt,de=(Ft.start+Ft.count)*Lt;at!==null&&(jt=Math.max(jt,at.start*Lt),de=Math.min(de,(at.start+at.count)*Lt)),wt!==null?(jt=Math.max(jt,0),de=Math.min(de,wt.count)):Tt!=null&&(jt=Math.max(jt,0),de=Math.min(de,Tt.count));const ue=de-jt;if(ue<0||ue===1/0)return;he.setup(N,q,St,X,wt);let Be,te=Mt;if(wt!==null&&(Be=Q.get(wt),te=qt,te.setIndex(Be)),N.isMesh)q.wireframe===!0?(Et.setLineWidth(q.wireframeLinewidth*ce()),te.setMode(B.LINES)):te.setMode(B.TRIANGLES);else if(N.isLine){let Rt=q.linewidth;Rt===void 0&&(Rt=1),Et.setLineWidth(Rt*ce()),N.isLineSegments?te.setMode(B.LINES):N.isLineLoop?te.setMode(B.LINE_LOOP):te.setMode(B.LINE_STRIP)}else N.isPoints?te.setMode(B.POINTS):N.isSprite&&te.setMode(B.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)te.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(Bt.get("WEBGL_multi_draw"))te.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{const Rt=N._multiDrawStarts,gi=N._multiDrawCounts,ee=N._multiDrawCount,Qe=wt?Q.get(wt).bytesPerElement:1,Mn=_t.get(q).currentProgram.getUniforms();for(let Ge=0;Ge<ee;Ge++)Mn.setValue(B,"_gl_DrawID",Ge),te.render(Rt[Ge]/Qe,gi[Ge])}else if(N.isInstancedMesh)te.renderInstances(jt,ue,N.count);else if(X.isInstancedBufferGeometry){const Rt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,gi=Math.min(X.instanceCount,Rt);te.renderInstances(jt,ue,gi)}else te.render(jt,ue)};function ne(A,U,X){A.transparent===!0&&A.side===oi&&A.forceSinglePass===!1?(A.side=Fe,A.needsUpdate=!0,zs(A,U,X),A.side=Pi,A.needsUpdate=!0,zs(A,U,X),A.side=oi):zs(A,U,X)}this.compile=function(A,U,X=null){X===null&&(X=A),u=$t.get(X),u.init(U),v.push(u),X.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(u.pushLight(N),N.castShadow&&u.pushShadow(N))}),A!==X&&A.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(u.pushLight(N),N.castShadow&&u.pushShadow(N))}),u.setupLights();const q=new Set;return A.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;const at=N.material;if(at)if(Array.isArray(at))for(let mt=0;mt<at.length;mt++){const St=at[mt];ne(St,X,N),q.add(St)}else ne(at,X,N),q.add(at)}),v.pop(),u=null,q},this.compileAsync=function(A,U,X=null){const q=this.compile(A,U,X);return new Promise(N=>{function at(){if(q.forEach(function(mt){_t.get(mt).currentProgram.isReady()&&q.delete(mt)}),q.size===0){N(A);return}setTimeout(at,10)}Bt.get("KHR_parallel_shader_compile")!==null?at():setTimeout(at,10)})};let Je=null;function mi(A){Je&&Je(A)}function nl(){Qi.stop()}function sl(){Qi.start()}const Qi=new kh;Qi.setAnimationLoop(mi),typeof self<"u"&&Qi.setContext(self),this.setAnimationLoop=function(A){Je=A,$.setAnimationLoop(A),A===null?Qi.stop():Qi.start()},$.addEventListener("sessionstart",nl),$.addEventListener("sessionend",sl),this.render=function(A,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),$.enabled===!0&&$.isPresenting===!0&&($.cameraAutoUpdate===!0&&$.updateCamera(U),U=$.getCamera()),A.isScene===!0&&A.onBeforeRender(x,A,U,R),u=$t.get(A,v.length),u.init(U),v.push(u),lt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),H.setFromProjectionMatrix(lt),dt=this.localClippingEnabled,Y=ot.init(this.clippingPlanes,dt),m=vt.get(A,y.length),m.init(),y.push(m),$.enabled===!0&&$.isPresenting===!0){const at=x.xr.getDepthSensingMesh();at!==null&&Xr(at,U,-1/0,x.sortObjects)}Xr(A,U,0,x.sortObjects),m.finish(),x.sortObjects===!0&&m.sort(ct,rt),zt=$.enabled===!1||$.isPresenting===!1||$.hasDepthSensing()===!1,zt&&kt.addToRenderList(m,A),this.info.render.frame++,Y===!0&&ot.beginShadows();const X=u.state.shadowsArray;yt.render(X,A,U),Y===!0&&ot.endShadows(),this.info.autoReset===!0&&this.info.reset();const q=m.opaque,N=m.transmissive;if(u.setupLights(),U.isArrayCamera){const at=U.cameras;if(N.length>0)for(let mt=0,St=at.length;mt<St;mt++){const wt=at[mt];ol(q,N,A,wt)}zt&&kt.render(A);for(let mt=0,St=at.length;mt<St;mt++){const wt=at[mt];rl(m,A,wt,wt.viewport)}}else N.length>0&&ol(q,N,A,U),zt&&kt.render(A),rl(m,A,U);R!==null&&(C.updateMultisampleRenderTarget(R),C.updateRenderTargetMipmap(R)),A.isScene===!0&&A.onAfterRender(x,A,U),he.resetDefaultState(),b=-1,M=null,v.pop(),v.length>0?(u=v[v.length-1],Y===!0&&ot.setGlobalState(x.clippingPlanes,u.state.camera)):u=null,y.pop(),y.length>0?m=y[y.length-1]:m=null};function Xr(A,U,X,q){if(A.visible===!1)return;if(A.layers.test(U.layers)){if(A.isGroup)X=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(U);else if(A.isLight)u.pushLight(A),A.castShadow&&u.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||H.intersectsSprite(A)){q&&Nt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(lt);const mt=J.update(A),St=A.material;St.visible&&m.push(A,mt,St,X,Nt.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||H.intersectsObject(A))){const mt=J.update(A),St=A.material;if(q&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Nt.copy(A.boundingSphere.center)):(mt.boundingSphere===null&&mt.computeBoundingSphere(),Nt.copy(mt.boundingSphere.center)),Nt.applyMatrix4(A.matrixWorld).applyMatrix4(lt)),Array.isArray(St)){const wt=mt.groups;for(let Lt=0,Ft=wt.length;Lt<Ft;Lt++){const Tt=wt[Lt],jt=St[Tt.materialIndex];jt&&jt.visible&&m.push(A,mt,jt,X,Nt.z,Tt)}}else St.visible&&m.push(A,mt,St,X,Nt.z,null)}}const at=A.children;for(let mt=0,St=at.length;mt<St;mt++)Xr(at[mt],U,X,q)}function rl(A,U,X,q){const N=A.opaque,at=A.transmissive,mt=A.transparent;u.setupLightsView(X),Y===!0&&ot.setGlobalState(x.clippingPlanes,X),q&&Et.viewport(k.copy(q)),N.length>0&&Ds(N,U,X),at.length>0&&Ds(at,U,X),mt.length>0&&Ds(mt,U,X),Et.buffers.depth.setTest(!0),Et.buffers.depth.setMask(!0),Et.buffers.color.setMask(!0),Et.setPolygonOffset(!1)}function ol(A,U,X,q){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;u.state.transmissionRenderTarget[q.id]===void 0&&(u.state.transmissionRenderTarget[q.id]=new xn(1,1,{generateMipmaps:!0,type:Bt.has("EXT_color_buffer_half_float")||Bt.has("EXT_color_buffer_float")?Ps:Ii,minFilter:$i,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Zt.workingColorSpace}));const at=u.state.transmissionRenderTarget[q.id],mt=q.viewport||k;at.setSize(mt.z,mt.w);const St=x.getRenderTarget();x.setRenderTarget(at),x.getClearColor(L),G=x.getClearAlpha(),G<1&&x.setClearColor(16777215,.5),x.clear(),zt&&kt.render(X);const wt=x.toneMapping;x.toneMapping=Ri;const Lt=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),u.setupLightsView(q),Y===!0&&ot.setGlobalState(x.clippingPlanes,q),Ds(A,X,q),C.updateMultisampleRenderTarget(at),C.updateRenderTargetMipmap(at),Bt.has("WEBGL_multisampled_render_to_texture")===!1){let Ft=!1;for(let Tt=0,jt=U.length;Tt<jt;Tt++){const de=U[Tt],ue=de.object,Be=de.geometry,te=de.material,Rt=de.group;if(te.side===oi&&ue.layers.test(q.layers)){const gi=te.side;te.side=Fe,te.needsUpdate=!0,al(ue,X,q,Be,te,Rt),te.side=gi,te.needsUpdate=!0,Ft=!0}}Ft===!0&&(C.updateMultisampleRenderTarget(at),C.updateRenderTargetMipmap(at))}x.setRenderTarget(St),x.setClearColor(L,G),Lt!==void 0&&(q.viewport=Lt),x.toneMapping=wt}function Ds(A,U,X){const q=U.isScene===!0?U.overrideMaterial:null;for(let N=0,at=A.length;N<at;N++){const mt=A[N],St=mt.object,wt=mt.geometry,Lt=q===null?mt.material:q,Ft=mt.group;St.layers.test(X.layers)&&al(St,U,X,wt,Lt,Ft)}}function al(A,U,X,q,N,at){A.onBeforeRender(x,U,X,q,N,at),A.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),N.onBeforeRender(x,U,X,q,A,at),N.transparent===!0&&N.side===oi&&N.forceSinglePass===!1?(N.side=Fe,N.needsUpdate=!0,x.renderBufferDirect(X,U,q,N,A,at),N.side=Pi,N.needsUpdate=!0,x.renderBufferDirect(X,U,q,N,A,at),N.side=oi):x.renderBufferDirect(X,U,q,N,A,at),A.onAfterRender(x,U,X,q,N,at)}function zs(A,U,X){U.isScene!==!0&&(U=Qt);const q=_t.get(A),N=u.state.lights,at=u.state.shadowsArray,mt=N.state.version,St=At.getParameters(A,N.state,at,U,X),wt=At.getProgramCacheKey(St);let Lt=q.programs;q.environment=A.isMeshStandardMaterial?U.environment:null,q.fog=U.fog,q.envMap=(A.isMeshStandardMaterial?V:T).get(A.envMap||q.environment),q.envMapRotation=q.environment!==null&&A.envMap===null?U.environmentRotation:A.envMapRotation,Lt===void 0&&(A.addEventListener("dispose",Ot),Lt=new Map,q.programs=Lt);let Ft=Lt.get(wt);if(Ft!==void 0){if(q.currentProgram===Ft&&q.lightsStateVersion===mt)return cl(A,St),Ft}else St.uniforms=At.getUniforms(A),A.onBeforeCompile(St,x),Ft=At.acquireProgram(St,wt),Lt.set(wt,Ft),q.uniforms=St.uniforms;const Tt=q.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Tt.clippingPlanes=ot.uniform),cl(A,St),q.needsLights=Kh(A),q.lightsStateVersion=mt,q.needsLights&&(Tt.ambientLightColor.value=N.state.ambient,Tt.lightProbe.value=N.state.probe,Tt.directionalLights.value=N.state.directional,Tt.directionalLightShadows.value=N.state.directionalShadow,Tt.spotLights.value=N.state.spot,Tt.spotLightShadows.value=N.state.spotShadow,Tt.rectAreaLights.value=N.state.rectArea,Tt.ltc_1.value=N.state.rectAreaLTC1,Tt.ltc_2.value=N.state.rectAreaLTC2,Tt.pointLights.value=N.state.point,Tt.pointLightShadows.value=N.state.pointShadow,Tt.hemisphereLights.value=N.state.hemi,Tt.directionalShadowMap.value=N.state.directionalShadowMap,Tt.directionalShadowMatrix.value=N.state.directionalShadowMatrix,Tt.spotShadowMap.value=N.state.spotShadowMap,Tt.spotLightMatrix.value=N.state.spotLightMatrix,Tt.spotLightMap.value=N.state.spotLightMap,Tt.pointShadowMap.value=N.state.pointShadowMap,Tt.pointShadowMatrix.value=N.state.pointShadowMatrix),q.currentProgram=Ft,q.uniformsList=null,Ft}function ll(A){if(A.uniformsList===null){const U=A.currentProgram.getUniforms();A.uniformsList=Cr.seqWithValue(U.seq,A.uniforms)}return A.uniformsList}function cl(A,U){const X=_t.get(A);X.outputColorSpace=U.outputColorSpace,X.batching=U.batching,X.batchingColor=U.batchingColor,X.instancing=U.instancing,X.instancingColor=U.instancingColor,X.instancingMorph=U.instancingMorph,X.skinning=U.skinning,X.morphTargets=U.morphTargets,X.morphNormals=U.morphNormals,X.morphColors=U.morphColors,X.morphTargetsCount=U.morphTargetsCount,X.numClippingPlanes=U.numClippingPlanes,X.numIntersection=U.numClipIntersection,X.vertexAlphas=U.vertexAlphas,X.vertexTangents=U.vertexTangents,X.toneMapping=U.toneMapping}function Yh(A,U,X,q,N){U.isScene!==!0&&(U=Qt),C.resetTextureUnits();const at=U.fog,mt=q.isMeshStandardMaterial?U.environment:null,St=R===null?x.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:is,wt=(q.isMeshStandardMaterial?V:T).get(q.envMap||mt),Lt=q.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,Ft=!!X.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Tt=!!X.morphAttributes.position,jt=!!X.morphAttributes.normal,de=!!X.morphAttributes.color;let ue=Ri;q.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(ue=x.toneMapping);const Be=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,te=Be!==void 0?Be.length:0,Rt=_t.get(q),gi=u.state.lights;if(Y===!0&&(dt===!0||A!==M)){const Ye=A===M&&q.id===b;ot.setState(q,A,Ye)}let ee=!1;q.version===Rt.__version?(Rt.needsLights&&Rt.lightsStateVersion!==gi.state.version||Rt.outputColorSpace!==St||N.isBatchedMesh&&Rt.batching===!1||!N.isBatchedMesh&&Rt.batching===!0||N.isBatchedMesh&&Rt.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Rt.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Rt.instancing===!1||!N.isInstancedMesh&&Rt.instancing===!0||N.isSkinnedMesh&&Rt.skinning===!1||!N.isSkinnedMesh&&Rt.skinning===!0||N.isInstancedMesh&&Rt.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Rt.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Rt.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Rt.instancingMorph===!1&&N.morphTexture!==null||Rt.envMap!==wt||q.fog===!0&&Rt.fog!==at||Rt.numClippingPlanes!==void 0&&(Rt.numClippingPlanes!==ot.numPlanes||Rt.numIntersection!==ot.numIntersection)||Rt.vertexAlphas!==Lt||Rt.vertexTangents!==Ft||Rt.morphTargets!==Tt||Rt.morphNormals!==jt||Rt.morphColors!==de||Rt.toneMapping!==ue||Rt.morphTargetsCount!==te)&&(ee=!0):(ee=!0,Rt.__version=q.version);let Qe=Rt.currentProgram;ee===!0&&(Qe=zs(q,U,N));let Mn=!1,Ge=!1,os=!1;const fe=Qe.getUniforms(),ci=Rt.uniforms;if(Et.useProgram(Qe.program)&&(Mn=!0,Ge=!0,os=!0),q.id!==b&&(b=q.id,Ge=!0),Mn||M!==A){Et.buffers.depth.getReversed()?(K.copy(A.projectionMatrix),yu(K),Mu(K),fe.setValue(B,"projectionMatrix",K)):fe.setValue(B,"projectionMatrix",A.projectionMatrix),fe.setValue(B,"viewMatrix",A.matrixWorldInverse);const Li=fe.map.cameraPosition;Li!==void 0&&Li.setValue(B,Ct.setFromMatrixPosition(A.matrixWorld)),bt.logarithmicDepthBuffer&&fe.setValue(B,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&fe.setValue(B,"isOrthographic",A.isOrthographicCamera===!0),M!==A&&(M=A,Ge=!0,os=!0)}if(N.isSkinnedMesh){fe.setOptional(B,N,"bindMatrix"),fe.setOptional(B,N,"bindMatrixInverse");const Ye=N.skeleton;Ye&&(Ye.boneTexture===null&&Ye.computeBoneTexture(),fe.setValue(B,"boneTexture",Ye.boneTexture,C))}N.isBatchedMesh&&(fe.setOptional(B,N,"batchingTexture"),fe.setValue(B,"batchingTexture",N._matricesTexture,C),fe.setOptional(B,N,"batchingIdTexture"),fe.setValue(B,"batchingIdTexture",N._indirectTexture,C),fe.setOptional(B,N,"batchingColorTexture"),N._colorsTexture!==null&&fe.setValue(B,"batchingColorTexture",N._colorsTexture,C));const as=X.morphAttributes;if((as.position!==void 0||as.normal!==void 0||as.color!==void 0)&&It.update(N,X,Qe),(Ge||Rt.receiveShadow!==N.receiveShadow)&&(Rt.receiveShadow=N.receiveShadow,fe.setValue(B,"receiveShadow",N.receiveShadow)),q.isMeshGouraudMaterial&&q.envMap!==null&&(ci.envMap.value=wt,ci.flipEnvMap.value=wt.isCubeTexture&&wt.isRenderTargetTexture===!1?-1:1),q.isMeshStandardMaterial&&q.envMap===null&&U.environment!==null&&(ci.envMapIntensity.value=U.environmentIntensity),Ge&&(fe.setValue(B,"toneMappingExposure",x.toneMappingExposure),Rt.needsLights&&Zh(ci,os),at&&q.fog===!0&&ft.refreshFogUniforms(ci,at),ft.refreshMaterialUniforms(ci,q,W,Z,u.state.transmissionRenderTarget[A.id]),Cr.upload(B,ll(Rt),ci,C)),q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(Cr.upload(B,ll(Rt),ci,C),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&fe.setValue(B,"center",N.center),fe.setValue(B,"modelViewMatrix",N.modelViewMatrix),fe.setValue(B,"normalMatrix",N.normalMatrix),fe.setValue(B,"modelMatrix",N.matrixWorld),q.isShaderMaterial||q.isRawShaderMaterial){const Ye=q.uniformsGroups;for(let Li=0,Di=Ye.length;Li<Di;Li++){const hl=Ye[Li];D.update(hl,Qe),D.bind(hl,Qe)}}return Qe}function Zh(A,U){A.ambientLightColor.needsUpdate=U,A.lightProbe.needsUpdate=U,A.directionalLights.needsUpdate=U,A.directionalLightShadows.needsUpdate=U,A.pointLights.needsUpdate=U,A.pointLightShadows.needsUpdate=U,A.spotLights.needsUpdate=U,A.spotLightShadows.needsUpdate=U,A.rectAreaLights.needsUpdate=U,A.hemisphereLights.needsUpdate=U}function Kh(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(A,U,X){_t.get(A.texture).__webglTexture=U,_t.get(A.depthTexture).__webglTexture=X;const q=_t.get(A);q.__hasExternalTextures=!0,q.__autoAllocateDepthBuffer=X===void 0,q.__autoAllocateDepthBuffer||Bt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),q.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(A,U){const X=_t.get(A);X.__webglFramebuffer=U,X.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(A,U=0,X=0){R=A,w=U,S=X;let q=!0,N=null,at=!1,mt=!1;if(A){const wt=_t.get(A);if(wt.__useDefaultFramebuffer!==void 0)Et.bindFramebuffer(B.FRAMEBUFFER,null),q=!1;else if(wt.__webglFramebuffer===void 0)C.setupRenderTarget(A);else if(wt.__hasExternalTextures)C.rebindTextures(A,_t.get(A.texture).__webglTexture,_t.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){const Tt=A.depthTexture;if(wt.__boundDepthTexture!==Tt){if(Tt!==null&&_t.has(Tt)&&(A.width!==Tt.image.width||A.height!==Tt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");C.setupDepthRenderbuffer(A)}}const Lt=A.texture;(Lt.isData3DTexture||Lt.isDataArrayTexture||Lt.isCompressedArrayTexture)&&(mt=!0);const Ft=_t.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Ft[U])?N=Ft[U][X]:N=Ft[U],at=!0):A.samples>0&&C.useMultisampledRTT(A)===!1?N=_t.get(A).__webglMultisampledFramebuffer:Array.isArray(Ft)?N=Ft[X]:N=Ft,k.copy(A.viewport),P.copy(A.scissor),I=A.scissorTest}else k.copy(xt).multiplyScalar(W).floor(),P.copy(Pt).multiplyScalar(W).floor(),I=Dt;if(Et.bindFramebuffer(B.FRAMEBUFFER,N)&&q&&Et.drawBuffers(A,N),Et.viewport(k),Et.scissor(P),Et.setScissorTest(I),at){const wt=_t.get(A.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+U,wt.__webglTexture,X)}else if(mt){const wt=_t.get(A.texture),Lt=U||0;B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,wt.__webglTexture,X||0,Lt)}b=-1},this.readRenderTargetPixels=function(A,U,X,q,N,at,mt){if(!(A&&A.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let St=_t.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&mt!==void 0&&(St=St[mt]),St){Et.bindFramebuffer(B.FRAMEBUFFER,St);try{const wt=A.texture,Lt=wt.format,Ft=wt.type;if(!bt.textureFormatReadable(Lt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!bt.textureTypeReadable(Ft)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=A.width-q&&X>=0&&X<=A.height-N&&B.readPixels(U,X,q,N,Gt.convert(Lt),Gt.convert(Ft),at)}finally{const wt=R!==null?_t.get(R).__webglFramebuffer:null;Et.bindFramebuffer(B.FRAMEBUFFER,wt)}}},this.readRenderTargetPixelsAsync=async function(A,U,X,q,N,at,mt){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let St=_t.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&mt!==void 0&&(St=St[mt]),St){const wt=A.texture,Lt=wt.format,Ft=wt.type;if(!bt.textureFormatReadable(Lt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!bt.textureTypeReadable(Ft))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(U>=0&&U<=A.width-q&&X>=0&&X<=A.height-N){Et.bindFramebuffer(B.FRAMEBUFFER,St);const Tt=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,Tt),B.bufferData(B.PIXEL_PACK_BUFFER,at.byteLength,B.STREAM_READ),B.readPixels(U,X,q,N,Gt.convert(Lt),Gt.convert(Ft),0);const jt=R!==null?_t.get(R).__webglFramebuffer:null;Et.bindFramebuffer(B.FRAMEBUFFER,jt);const de=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await vu(B,de,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,Tt),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,at),B.deleteBuffer(Tt),B.deleteSync(de),at}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(A,U=null,X=0){A.isTexture!==!0&&(Ss("WebGLRenderer: copyFramebufferToTexture function signature has changed."),U=arguments[0]||null,A=arguments[1]);const q=Math.pow(2,-X),N=Math.floor(A.image.width*q),at=Math.floor(A.image.height*q),mt=U!==null?U.x:0,St=U!==null?U.y:0;C.setTexture2D(A,0),B.copyTexSubImage2D(B.TEXTURE_2D,X,0,0,mt,St,N,at),Et.unbindTexture()},this.copyTextureToTexture=function(A,U,X=null,q=null,N=0){A.isTexture!==!0&&(Ss("WebGLRenderer: copyTextureToTexture function signature has changed."),q=arguments[0]||null,A=arguments[1],U=arguments[2],N=arguments[3]||0,X=null);let at,mt,St,wt,Lt,Ft,Tt,jt,de;const ue=A.isCompressedTexture?A.mipmaps[N]:A.image;X!==null?(at=X.max.x-X.min.x,mt=X.max.y-X.min.y,St=X.isBox3?X.max.z-X.min.z:1,wt=X.min.x,Lt=X.min.y,Ft=X.isBox3?X.min.z:0):(at=ue.width,mt=ue.height,St=ue.depth||1,wt=0,Lt=0,Ft=0),q!==null?(Tt=q.x,jt=q.y,de=q.z):(Tt=0,jt=0,de=0);const Be=Gt.convert(U.format),te=Gt.convert(U.type);let Rt;U.isData3DTexture?(C.setTexture3D(U,0),Rt=B.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(C.setTexture2DArray(U,0),Rt=B.TEXTURE_2D_ARRAY):(C.setTexture2D(U,0),Rt=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,U.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,U.unpackAlignment);const gi=B.getParameter(B.UNPACK_ROW_LENGTH),ee=B.getParameter(B.UNPACK_IMAGE_HEIGHT),Qe=B.getParameter(B.UNPACK_SKIP_PIXELS),Mn=B.getParameter(B.UNPACK_SKIP_ROWS),Ge=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,ue.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,ue.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,wt),B.pixelStorei(B.UNPACK_SKIP_ROWS,Lt),B.pixelStorei(B.UNPACK_SKIP_IMAGES,Ft);const os=A.isDataArrayTexture||A.isData3DTexture,fe=U.isDataArrayTexture||U.isData3DTexture;if(A.isRenderTargetTexture||A.isDepthTexture){const ci=_t.get(A),as=_t.get(U),Ye=_t.get(ci.__renderTarget),Li=_t.get(as.__renderTarget);Et.bindFramebuffer(B.READ_FRAMEBUFFER,Ye.__webglFramebuffer),Et.bindFramebuffer(B.DRAW_FRAMEBUFFER,Li.__webglFramebuffer);for(let Di=0;Di<St;Di++)os&&B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,_t.get(A).__webglTexture,N,Ft+Di),A.isDepthTexture?(fe&&B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,_t.get(U).__webglTexture,N,de+Di),B.blitFramebuffer(wt,Lt,at,mt,Tt,jt,at,mt,B.DEPTH_BUFFER_BIT,B.NEAREST)):fe?B.copyTexSubImage3D(Rt,N,Tt,jt,de+Di,wt,Lt,at,mt):B.copyTexSubImage2D(Rt,N,Tt,jt,de+Di,wt,Lt,at,mt);Et.bindFramebuffer(B.READ_FRAMEBUFFER,null),Et.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else fe?A.isDataTexture||A.isData3DTexture?B.texSubImage3D(Rt,N,Tt,jt,de,at,mt,St,Be,te,ue.data):U.isCompressedArrayTexture?B.compressedTexSubImage3D(Rt,N,Tt,jt,de,at,mt,St,Be,ue.data):B.texSubImage3D(Rt,N,Tt,jt,de,at,mt,St,Be,te,ue):A.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,N,Tt,jt,at,mt,Be,te,ue.data):A.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,N,Tt,jt,ue.width,ue.height,Be,ue.data):B.texSubImage2D(B.TEXTURE_2D,N,Tt,jt,at,mt,Be,te,ue);B.pixelStorei(B.UNPACK_ROW_LENGTH,gi),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,ee),B.pixelStorei(B.UNPACK_SKIP_PIXELS,Qe),B.pixelStorei(B.UNPACK_SKIP_ROWS,Mn),B.pixelStorei(B.UNPACK_SKIP_IMAGES,Ge),N===0&&U.generateMipmaps&&B.generateMipmap(Rt),Et.unbindTexture()},this.copyTextureToTexture3D=function(A,U,X=null,q=null,N=0){return A.isTexture!==!0&&(Ss("WebGLRenderer: copyTextureToTexture3D function signature has changed."),X=arguments[0]||null,q=arguments[1]||null,A=arguments[2],U=arguments[3],N=arguments[4]||0),Ss('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(A,U,X,q,N)},this.initRenderTarget=function(A){_t.get(A).__webglFramebuffer===void 0&&C.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?C.setTextureCube(A,0):A.isData3DTexture?C.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?C.setTexture2DArray(A,0):C.setTexture2D(A,0),Et.unbindTexture()},this.resetState=function(){w=0,S=0,R=null,Et.reset(),he.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ai}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Zt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Zt._getUnpackColorSpace()}}class tl{constructor(t,e=1,i=1e3){this.isFog=!0,this.name="",this.color=new Ut(t),this.near=e,this.far=i}clone(){return new tl(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Nh extends we{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new li,this.environmentIntensity=1,this.environmentRotation=new li,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class Ig{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Ua,this.updateRanges=[],this.version=0,this.uuid=Zi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let n=0,s=this.stride;n<s;n++)this.array[t+n]=e.array[i+n];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Zi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(e,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Zi()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Le=new O;class Dr{constructor(t,e,i,n=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=n}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix4(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Le.fromBufferAttribute(this,e),Le.applyNormalMatrix(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Le.fromBufferAttribute(this,e),Le.transformDirection(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=ui(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ae(i,this.array)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=ae(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ae(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ae(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ae(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=ui(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=ui(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=ui(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=ui(e,this.array)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=ae(e,this.array),i=ae(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ae(e,this.array),i=ae(i,this.array),n=ae(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this}setXYZW(t,e,i,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=ae(e,this.array),i=ae(i,this.array),n=ae(n,this.array),s=ae(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this.data.array[t+3]=s,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const n=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[n+s])}return new Ue(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Dr(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let i=0;i<this.count;i++){const n=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[n+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class zr extends yn{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new Ut(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let Un;const ps=new O,Nn=new O,Bn=new O,On=new Xt,ms=new Xt,Bh=new re,rr=new O,gs=new O,or=new O,Sc=new Xt,Io=new Xt,wc=new Xt;class Oa extends we{constructor(t=new zr){if(super(),this.isSprite=!0,this.type="Sprite",Un===void 0){Un=new He;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Ig(e,5);Un.setIndex([0,1,2,0,2,3]),Un.setAttribute("position",new Dr(i,3,0,!1)),Un.setAttribute("uv",new Dr(i,2,3,!1))}this.geometry=Un,this.material=t,this.center=new Xt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Nn.setFromMatrixScale(this.matrixWorld),Bh.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Bn.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Nn.multiplyScalar(-Bn.z);const i=this.material.rotation;let n,s;i!==0&&(s=Math.cos(i),n=Math.sin(i));const r=this.center;ar(rr.set(-.5,-.5,0),Bn,r,Nn,n,s),ar(gs.set(.5,-.5,0),Bn,r,Nn,n,s),ar(or.set(.5,.5,0),Bn,r,Nn,n,s),Sc.set(0,0),Io.set(1,0),wc.set(1,1);let a=t.ray.intersectTriangle(rr,gs,or,!1,ps);if(a===null&&(ar(gs.set(-.5,.5,0),Bn,r,Nn,n,s),Io.set(0,1),a=t.ray.intersectTriangle(rr,or,gs,!1,ps),a===null))return;const l=t.ray.origin.distanceTo(ps);l<t.near||l>t.far||e.push({distance:l,point:ps.clone(),uv:$e.getInterpolation(ps,rr,gs,or,Sc,Io,wc,new Xt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function ar(o,t,e,i,n,s){On.subVectors(o,e).addScalar(.5).multiply(i),n!==void 0?(ms.x=s*On.x-n*On.y,ms.y=n*On.x+s*On.y):ms.copy(On),o.copy(t),o.x+=ms.x,o.y+=ms.y,o.applyMatrix4(Bh)}class Lg extends Ie{constructor(t=null,e=1,i=1,n,s,r,a,l,c=Se,h=Se,d,f){super(null,r,a,l,c,h,n,s,d,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Tc extends Ue{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Fn=new re,Ec=new re,lr=[],Ac=new Ji,Dg=new re,_s=new it,xs=new ss;class zg extends it{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Tc(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,Dg)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ji),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Fn),Ac.copy(t.boundingBox).applyMatrix4(Fn),this.boundingBox.union(Ac)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ss),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Fn),xs.copy(t.boundingSphere).applyMatrix4(Fn),this.boundingSphere.union(xs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const i=e.morphTargetInfluences,n=this.morphTexture.source.data.data,s=i.length+1,r=t*s+1;for(let a=0;a<i.length;a++)i[a]=n[r+a]}raycast(t,e){const i=this.matrixWorld,n=this.count;if(_s.geometry=this.geometry,_s.material=this.material,_s.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),xs.copy(this.boundingSphere),xs.applyMatrix4(i),t.ray.intersectsSphere(xs)!==!1))for(let s=0;s<n;s++){this.getMatrixAt(s,Fn),Ec.multiplyMatrices(i,Fn),_s.matrixWorld=Ec,_s.raycast(t,lr);for(let r=0,a=lr.length;r<a;r++){const l=lr[r];l.instanceId=s,l.object=this,e.push(l)}lr.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Tc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const i=e.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new Lg(new Float32Array(n*this.count),n,this.count,Za,pi));const s=this.morphTexture.source.data.data;let r=0;for(let c=0;c<i.length;c++)r+=i[c];const a=this.geometry.morphTargetsRelative?1:1-r,l=n*t;s[l]=a,s.set(i,l+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class Ur extends yn{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new Ut(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Nr=new O,Br=new O,Rc=new re,vs=new bh,cr=new ss,Lo=new O,Cc=new O;class Ug extends we{constructor(t=new He,e=new Ur){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let n=1,s=e.count;n<s;n++)Nr.fromBufferAttribute(e,n-1),Br.fromBufferAttribute(e,n),i[n]=i[n-1],i[n]+=Nr.distanceTo(Br);t.setAttribute("lineDistance",new ve(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const i=this.geometry,n=this.matrixWorld,s=t.params.Line.threshold,r=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),cr.copy(i.boundingSphere),cr.applyMatrix4(n),cr.radius+=s,t.ray.intersectsSphere(cr)===!1)return;Rc.copy(n).invert(),vs.copy(t.ray).applyMatrix4(Rc);const a=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=i.index,f=i.attributes.position;if(h!==null){const p=Math.max(0,r.start),g=Math.min(h.count,r.start+r.count);for(let _=p,m=g-1;_<m;_+=c){const u=h.getX(_),y=h.getX(_+1),v=hr(this,t,vs,l,u,y);v&&e.push(v)}if(this.isLineLoop){const _=h.getX(g-1),m=h.getX(p),u=hr(this,t,vs,l,_,m);u&&e.push(u)}}else{const p=Math.max(0,r.start),g=Math.min(f.count,r.start+r.count);for(let _=p,m=g-1;_<m;_+=c){const u=hr(this,t,vs,l,_,_+1);u&&e.push(u)}if(this.isLineLoop){const _=hr(this,t,vs,l,g-1,p);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,r=n.length;s<r;s++){const a=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}}function hr(o,t,e,i,n,s){const r=o.geometry.attributes.position;if(Nr.fromBufferAttribute(r,n),Br.fromBufferAttribute(r,s),e.distanceSqToSegment(Nr,Br,Lo,Cc)>i)return;Lo.applyMatrix4(o.matrixWorld);const l=t.ray.origin.distanceTo(Lo);if(!(l<t.near||l>t.far))return{distance:l,point:Cc.clone().applyMatrix4(o.matrixWorld),index:n,face:null,faceIndex:null,barycoord:null,object:o}}const kc=new O,Pc=new O;class Fa extends Ug{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[];for(let n=0,s=e.count;n<s;n+=2)kc.fromBufferAttribute(e,n),Pc.fromBufferAttribute(e,n+1),i[n]=n===0?0:i[n-1],i[n+1]=i[n]+kc.distanceTo(Pc);t.setAttribute("lineDistance",new ve(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class vn extends Ie{constructor(t,e,i,n,s,r,a,l,c){super(t,e,i,n,s,r,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class el extends He{constructor(t=1,e=1,i=1,n=32,s=1,r=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:l};const c=this;n=Math.floor(n),s=Math.floor(s);const h=[],d=[],f=[],p=[];let g=0;const _=[],m=i/2;let u=0;y(),r===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new ve(d,3)),this.setAttribute("normal",new ve(f,3)),this.setAttribute("uv",new ve(p,2));function y(){const x=new O,E=new O;let w=0;const S=(e-t)/i;for(let R=0;R<=s;R++){const b=[],M=R/s,k=M*(e-t)+t;for(let P=0;P<=n;P++){const I=P/n,L=I*l+a,G=Math.sin(L),F=Math.cos(L);E.x=k*G,E.y=-M*i+m,E.z=k*F,d.push(E.x,E.y,E.z),x.set(G,S,F).normalize(),f.push(x.x,x.y,x.z),p.push(I,1-M),b.push(g++)}_.push(b)}for(let R=0;R<n;R++)for(let b=0;b<s;b++){const M=_[b][R],k=_[b+1][R],P=_[b+1][R+1],I=_[b][R+1];(t>0||b!==0)&&(h.push(M,k,I),w+=3),(e>0||b!==s-1)&&(h.push(k,P,I),w+=3)}c.addGroup(u,w,0),u+=w}function v(x){const E=g,w=new Xt,S=new O;let R=0;const b=x===!0?t:e,M=x===!0?1:-1;for(let P=1;P<=n;P++)d.push(0,m*M,0),f.push(0,M,0),p.push(.5,.5),g++;const k=g;for(let P=0;P<=n;P++){const L=P/n*l+a,G=Math.cos(L),F=Math.sin(L);S.x=b*F,S.y=m*M,S.z=b*G,d.push(S.x,S.y,S.z),f.push(0,M,0),w.x=G*.5+.5,w.y=F*.5*M+.5,p.push(w.x,w.y),g++}for(let P=0;P<n;P++){const I=E+P,L=k+P;x===!0?h.push(L,L+1,I):h.push(L+1,L,I),R+=3}c.addGroup(u,R,x===!0?1:2),u+=R}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new el(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class il extends el{constructor(t=1,e=1,i=32,n=1,s=!1,r=0,a=Math.PI*2){super(0,t,e,i,n,s,r,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:n,openEnded:s,thetaStart:r,thetaLength:a}}static fromJSON(t){return new il(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}const dr=new O,ur=new O,Do=new O,fr=new $e;class Oh extends He{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){const n=Math.pow(10,4),s=Math.cos(Rr*e),r=t.getIndex(),a=t.getAttribute("position"),l=r?r.count:a.count,c=[0,0,0],h=["a","b","c"],d=new Array(3),f={},p=[];for(let g=0;g<l;g+=3){r?(c[0]=r.getX(g),c[1]=r.getX(g+1),c[2]=r.getX(g+2)):(c[0]=g,c[1]=g+1,c[2]=g+2);const{a:_,b:m,c:u}=fr;if(_.fromBufferAttribute(a,c[0]),m.fromBufferAttribute(a,c[1]),u.fromBufferAttribute(a,c[2]),fr.getNormal(Do),d[0]=`${Math.round(_.x*n)},${Math.round(_.y*n)},${Math.round(_.z*n)}`,d[1]=`${Math.round(m.x*n)},${Math.round(m.y*n)},${Math.round(m.z*n)}`,d[2]=`${Math.round(u.x*n)},${Math.round(u.y*n)},${Math.round(u.z*n)}`,!(d[0]===d[1]||d[1]===d[2]||d[2]===d[0]))for(let y=0;y<3;y++){const v=(y+1)%3,x=d[y],E=d[v],w=fr[h[y]],S=fr[h[v]],R=`${x}_${E}`,b=`${E}_${x}`;b in f&&f[b]?(Do.dot(f[b].normal)<=s&&(p.push(w.x,w.y,w.z),p.push(S.x,S.y,S.z)),f[b]=null):R in f||(f[R]={index0:c[y],index1:c[v],normal:Do.clone()})}}for(const g in f)if(f[g]){const{index0:_,index1:m}=f[g];dr.fromBufferAttribute(a,_),ur.fromBufferAttribute(a,m),p.push(dr.x,dr.y,dr.z),p.push(ur.x,ur.y,ur.z)}this.setAttribute("position",new ve(p,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class Jt extends yn{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new Ut(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ut(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=_h,this.normalScale=new Xt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new li,this.combine=Xa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Fh extends we{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ut(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Hh extends Fh{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(we.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ut(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const zo=new re,Ic=new O,Lc=new O;class Ng{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Xt(512,512),this.map=null,this.mapPass=null,this.matrix=new re,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Vr,this._frameExtents=new Xt(1,1),this._viewportCount=1,this._viewports=[new xe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;Ic.setFromMatrixPosition(t.matrixWorld),e.position.copy(Ic),Lc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Lc),e.updateMatrixWorld(),zo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(zo),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(zo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Bg extends Ng{constructor(){super(new Ph(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Ha extends Fh{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(we.DEFAULT_UP),this.updateMatrix(),this.target=new we,this.shadow=new Bg}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Wa}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Wa);const Og=[{axis:0,dir:1,uAxis:2,vAxis:1,normal:[1,0,0],shade:.84,tileSlot:1},{axis:0,dir:-1,uAxis:2,vAxis:1,normal:[-1,0,0],shade:.74,tileSlot:1},{axis:1,dir:1,uAxis:0,vAxis:2,normal:[0,1,0],shade:1,tileSlot:0},{axis:1,dir:-1,uAxis:0,vAxis:2,normal:[0,-1,0],shade:.56,tileSlot:2},{axis:2,dir:1,uAxis:0,vAxis:1,normal:[0,0,1],shade:.92,tileSlot:1},{axis:2,dir:-1,uAxis:0,vAxis:1,normal:[0,0,-1],shade:.78,tileSlot:1}];function Dc(o,t,e,i,n,s){let r=o.index(t,s,e);for(let a=0;a<n;a++,r+=o.sizeX)for(let l=0;l<i;l++)if(o.blocks[r+l]!==z.AIR)return!0;return!1}function Fg(o,t,e,i,n){let s=0;for(;s<o.sizeY&&!Dc(o,t,e,i,n,s);)s++;if(s===o.sizeY)return null;let r=o.sizeY-1;for(;r>s&&!Dc(o,t,e,i,n,r);)r--;const a=r-s+1,l=i+2,c=l*(n+2),h=new Uint8Array(c*(a+2));s===0&&h.fill(z.BEDROCK,0,c);const d=Math.max(0,t-1),f=Math.min(o.sizeX,t+i+1),p=Math.max(0,e-1),g=Math.min(o.sizeZ,e+n+1),_=f-d;for(let m=Math.max(0,s-1);m<Math.min(o.sizeY,r+2);m++){let u=o.index(d,m,p),y=(m-s+1)*c+(p-e+1)*l+d-t+1;for(let v=p;v<g;v++,u+=o.sizeX,y+=l)h.set(o.blocks.subarray(u,u+_),y)}return{voxels:h,minY:s,height:a,rowStride:l,layerStride:c}}function Uo(){return{positions:[],normals:[],colors:[],uvs:[],tileRects:[],indices:[]}}function Hg(o,t){return o===z.WATER?1:t.get(o)?.emissive?2:0}function Gg(o,t,e,i){const n=o.chunkSize,s=t*n,r=e*n,a=Math.min(n,o.sizeX-s),l=Math.min(n,o.sizeZ-r),c=[Uo(),Uo(),Uo()],h=Fg(o,s,r,a,l);if(!h)return{cx:t,cz:e,originX:s,originZ:r,buckets:c,quadCount:0};const{voxels:d,minY:f,height:p,rowStride:g,layerStride:_}=h,m=[a,p,l],u=[1,_,g],y=1+_+g,v=o.registry,x=new Uint8Array(256);for(const{id:E,transparent:w}of v.all())E!==z.AIR&&!w&&(x[E]=1);for(const E of Og){const{axis:w,dir:S,uAxis:R,vAxis:b,normal:M,shade:k,tileSlot:P}=E,I=m[w],L=m[R],G=m[b],F=u[w],Z=u[R],W=u[b],ct=S*F,rt=new Uint16Array(L*G);for(let xt=0;xt<I;xt++){let Pt=!1,Dt=y+xt*F;for(let H=0;H<G;H++){let Y=Dt,dt=H*L;for(let K=0;K<L;K++,Y+=Z,dt++){const lt=d[Y];if(lt===z.AIR){rt[dt]=0;continue}const Ct=Y+ct,Nt=d[Ct];if(lt===z.WATER?Nt!==z.AIR:x[Nt]){rt[dt]=0;continue}const Qt=Y+_,zt=w!==1?d[Ct+_]!==z.AIR:S===1&&(d[Qt-1]!==z.AIR||d[Qt-g]!==z.AIR);rt[dt]=lt|(zt?256:0),Pt=!0}Dt+=W}if(Pt)for(let H=0;H<G;H++)for(let Y=0;Y<L;){const dt=rt[H*L+Y];if(dt===0){Y++;continue}let K=1;for(;Y+K<L&&rt[H*L+Y+K]===dt;)K++;let lt=1;t:for(;H+lt<G;){const _t=(H+lt)*L+Y;for(let C=0;C<K;C++)if(rt[_t+C]!==dt)break t;lt++}for(let _t=0;_t<lt;_t++){const C=(H+_t)*L+Y;for(let T=0;T<K;T++)rt[C+T]=0}const Ct=dt&255,Qt=dt>>>8&1?k*.87:k,zt=c[Hg(Ct,v)],ce=i?.(Ct,P)??{u0:0,v0:0,uSize:1,vSize:1},B=xt+(S>0?1:0),Ne=Ct===z.WATER&&w===1&&S===1?.12:0,Bt=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],bt=(_t,C,T)=>{Bt[_t][w]=B,Bt[_t][R]=C,Bt[_t][b]=T};let Et;w===0&&S===1?(bt(0,Y+K,H),bt(1,Y,H),bt(2,Y,H+lt),bt(3,Y+K,H+lt),Et=[0,0,K,0,K,lt,0,lt]):w===0&&S===-1?(bt(0,Y,H),bt(1,Y+K,H),bt(2,Y+K,H+lt),bt(3,Y,H+lt),Et=[0,0,K,0,K,lt,0,lt]):w===1&&S===1?(bt(0,Y,H+lt),bt(1,Y+K,H+lt),bt(2,Y+K,H),bt(3,Y,H),Et=[0,0,K,0,K,lt,0,lt]):w===1&&S===-1?(bt(0,Y,H),bt(1,Y+K,H),bt(2,Y+K,H+lt),bt(3,Y,H+lt),Et=[0,0,K,0,K,lt,0,lt]):w===2&&S===1?(bt(0,Y,H),bt(1,Y+K,H),bt(2,Y+K,H+lt),bt(3,Y,H+lt),Et=[0,0,K,0,K,lt,0,lt]):(bt(0,Y+K,H),bt(1,Y,H),bt(2,Y,H+lt),bt(3,Y+K,H+lt),Et=[0,0,K,0,K,lt,0,lt]);const Kt=zt.positions.length/3;for(let _t=0;_t<4;_t++)zt.positions.push(Bt[_t][0],Bt[_t][1]+f-Ne,Bt[_t][2]),zt.normals.push(M[0],M[1],M[2]),zt.colors.push(Qt,Qt,Qt),zt.tileRects.push(ce.u0,ce.v0,ce.uSize,ce.vSize);zt.uvs.push(...Et),zt.indices.push(Kt,Kt+1,Kt+2,Kt,Kt+2,Kt+3),Y+=K}}}return{cx:t,cz:e,originX:s,originZ:r,buckets:c,quadCount:c.reduce((E,w)=>E+w.indices.length/6,0)}}const Re=16,Vg=Re*Re,zc=new Map;function ki(o,t){const e=`${o}|${t}`,i=zc.get(e);if(i)return i;const n=parseInt(o.slice(1),16);let s=n>>16&255,r=n>>8&255,a=n&255;t>=0?(s+=(255-s)*t,r+=(255-r)*t,a+=(255-a)*t):(s*=1+t,r*=1+t,a*=1+t);const l=h=>Math.max(0,Math.min(255,Math.round(h))).toString(16).padStart(2,"0"),c=`#${l(s)}${l(r)}${l(a)}`;return zc.set(e,c),c}function Gh(o,t,e=7){let i=Math.imul(o+1,374761393)^Math.imul(t+1,668265263)^Math.imul(e,2147483647);return i=Math.imul(i^i>>>13,1274126177),((i^i>>>16)>>>0)/4294967296}function Or(o,t){const e=new Array(Vg).fill(null);for(let i=0;i<Re;i++){const n=o[i];if(n)for(let s=0;s<Re;s++){const r=n[s];if(!r||r===".")continue;const a=t[r];a&&(e[i*Re+s]=a)}}return e}const Uc=["................",".....OOOOOO.....","....OHHHHMMOO...","...OHMMMMMHHMO..","...OOOOOOBMHMO..",".........dBMHMO.","........dWoBMMO.",".......dwo.OBMO.","......dWo..OBMO.",".....dwo...OBMO.","....dWo....OBMO.","...dwo.....OBOO.","..dWo......OOO..",".dwo............",".do.............","................"],Wg={wood_pick:{O:"#52381c",B:"#8c6334",M:"#b8884d",H:"#d9ae6e",d:"#634321",o:"#4a3016",W:"#a47440",w:"#8a5f32"},stone_pick:{O:"#434847",B:"#787f7d",M:"#a0a7a4",H:"#cbd1ce",d:"#634321",o:"#4a3016",W:"#a47440",w:"#8a5f32"},iron_pick:{O:"#4c545c",B:"#9aa4ae",M:"#d8e0e7",H:"#f7fbff",d:"#634321",o:"#4a3016",W:"#a47440",w:"#8a5f32"},diamond_pick:{O:"#16635f",B:"#28b5ad",M:"#55ede4",H:"#b8fffb",d:"#634321",o:"#4a3016",W:"#a47440",w:"#8a5f32"}};function Xg(o){const t=Wg[o.id];if(t)return Or(Uc,t);const e=o.color||"#b5894f";return Or(Uc,{O:ki(e,-.58),B:ki(e,-.22),M:e,H:ki(e,.34),d:"#54381c",o:"#3c2612",W:"#966838",w:"#7b5329"})}const qg=["............KK..","...........KWSK.","..........KWTSK.",".........KWSTSK.","........KWSTKK..",".......KLLKK....",".....KKGHLK.....","....KLGHAGK.....","...KGHAAADK.....","..KGAADGGK......","..KGDGGKK.......","..KRRGK.........",".KRRKK..........",".KRK............","..K.............","................"];function $g(o){const t=o.color||"#f1b238";return Or(qg,{K:"#1b1f24",G:"#47505a",L:"#8a96a3",A:t,H:ki(t,.38),D:ki(t,-.32),S:"#d6e0e8",W:"#ffffff",T:"#798591",R:"#2e3338"})}const Yg=["................","................","....OOOOOOOO....","...OHHHHHHHHO...","...OMMOMMOMMO...","..OOMMOMMOMMO...",".OHMOMMOMMOMMO..",".OHMMMMMMMMMMO..",".OHMMBBBBBBMMO..","..OMMMMMMMMMBO..","...OMMMMMMMBO...","...OBBBBBBBBO...","....OOOOOOOO....","................","................","................"];function Zg(){const o="#d9a47a";return Or(Yg,{O:ki(o,-.52),B:ki(o,-.18),M:o,H:ki(o,.2)})}function Vh(o){return o.id==="hand"?Zg():o.id==="industrial_drill"?$g(o):Xg(o)}function Kg(o,{scale:t=4,mirror:e=!1}={}){const i=Re*t,n=document.createElement("canvas");n.width=n.height=i;const s=n.getContext("2d");s.imageSmoothingEnabled=!1;for(let r=0;r<Re;r++)for(let a=0;a<Re;a++){const l=o[r*Re+a];if(!l)continue;const c=e?Re-1-a:a;s.fillStyle=l,s.fillRect(c*t,r*t,t,t)}return n}function jg(o,{scale:t=4,mirror:e=!1}={}){return Kg(Vh(o),{scale:t,mirror:e})}function Jg(o,{width:t=.58,depthScale:e=1,mirror:i=!1}={}){const n=Vh(o),s=t/Re,r=t*.5,a=s*.5*e,l=(v,x)=>{if(v<0||x<0||v>=Re||x>=Re)return null;const E=i?Re-1-v:v;return n[x*Re+E]},c=[],h=[],d=[],f=[],p=new Ut,g=(v,x,E,w,S,R,b,M,k,P)=>{const I=c.length/3;c.push(v[0],v[1],v[2],x[0],x[1],x[2],E[0],E[1],E[2],w[0],w[1],w[2]);for(let L=0;L<4;L++)h.push(S,R,b),d.push(M,k,P);f.push(I,I+1,I+2,I,I+2,I+3)};for(let v=0;v<Re;v++)for(let x=0;x<Re;x++){const E=l(x,v);if(!E)continue;p.setStyle(E);const w=p.r,S=p.g,R=p.b,b=w*.88,M=S*.88,k=R*.88,P=-r+x*s,I=P+s,L=r-v*s,G=L-s,F=-a,Z=a;g([P,G,Z],[I,G,Z],[I,L,Z],[P,L,Z],0,0,1,w,S,R),g([I,G,F],[P,G,F],[P,L,F],[I,L,F],0,0,-1,w,S,R),l(x-1,v)||g([P,G,F],[P,G,Z],[P,L,Z],[P,L,F],-1,0,0,b,M,k),l(x+1,v)||g([I,G,Z],[I,G,F],[I,L,F],[I,L,Z],1,0,0,b,M,k),l(x,v-1)||g([P,L,Z],[I,L,Z],[I,L,F],[P,L,F],0,1,0,w,S,R),l(x,v+1)||g([P,G,F],[I,G,F],[I,G,Z],[P,G,Z],0,-1,0,b*.9,M*.9,k*.9)}const _=new He;_.setAttribute("position",new ve(c,3)),_.setAttribute("normal",new ve(h,3)),_.setAttribute("color",new ve(d,3)),_.setIndex(f),_.computeBoundingSphere();const m=new Jt({vertexColors:!0}),u=new it(_,m),y=new Yt;return y.add(u),y.userData.width=t,y.userData.texture=null,y}function Qg(){const o=(t,e,{cuff:i=!1}={})=>{const s=document.createElement("canvas");s.width=s.height=16;const r=s.getContext("2d");r.imageSmoothingEnabled=!1;for(let l=0;l<16;l++)for(let c=0;c<16;c++){let d=(Gh(c,l,e)-.5)*.14;i&&l<3&&(d-=.16),(c===0||c===15)&&(d-=.08),r.fillStyle=ki(t,d),r.fillRect(c,l,1,1)}const a=new vn(s);return a.magFilter=Se,a.minFilter=Se,a.generateMipmaps=!1,a.colorSpace=be,a};return{skin:o("#d8a178",31),sleeve:o("#4c8549",57,{cuff:!0})}}function t_(o,t=32){const e=document.createElement("canvas");e.width=e.height=t;const i=e.getContext("2d");i.imageSmoothingEnabled=!1;const n=2,s=new Ut(o).multiplyScalar(.82);for(let a=0;a<t;a+=n)for(let l=0;l<t;l+=n){const c=(Gh(l/n,a/n,17)-.5)*.34,h=s.clone().multiplyScalar(1+c);i.fillStyle=`#${h.getHexString()}`,i.fillRect(l,a,n,n)}i.fillStyle=`#${s.clone().lerp(new Ut("#ffffff"),.22).getHexString()}`,i.fillRect(0,0,t,n),i.fillRect(0,0,n,t),i.fillStyle=`#${s.clone().multiplyScalar(.5).getHexString()}`,i.fillRect(0,t-n,t,n),i.fillRect(t-n,0,n,t);const r=new vn(e);return r.magFilter=Se,r.minFilter=Se,r.generateMipmaps=!1,r.colorSpace=be,r}const Wt=16,Ga=8,Hn=Wt+Ga*2,pr=512;function e_(o){let t=o|0;return()=>(t=Math.imul(t^t>>>15,1|t),t^=t+Math.imul(t^t>>>7,61|t),((t^t>>>14)>>>0)/4294967296)}function mr(o,t){const e=new Ut(o??"#888888");return e.multiplyScalar(t),`#${e.getHexString()}`}function i_(o,t){const e=document.createElement("canvas");e.width=e.height=Wt;const i=e.getContext("2d"),n=e_(o.id*941+t*137+73),s=o.texture??"";let r=[o.topColor,o.sideColor,o.bottomColor][t]??o.color??"#888888";i.fillStyle=r,i.fillRect(0,0,Wt,Wt);for(let a=0;a<Wt;a++)for(let l=0;l<Wt;l++)i.fillStyle=mr(r,.88+n()*.24),i.fillRect(l,a,1,1);if(s==="grass"){if(t===0)for(let a=0;a<24;a++)i.fillStyle=n()>.5?"#96be60":"#6c9642",i.fillRect(Math.floor(n()*15),Math.floor(n()*15),2,1);else if(t===1)for(let a=0;a<Wt;a++){const l=3+Math.floor(n()*3);i.fillStyle=mr("#78a343",.9+n()*.2),i.fillRect(a,0,1,l)}}else if(s==="snow_rock"){if(t===0)for(let a=0;a<18;a++)i.fillStyle=n()>.5?"#ffffff":"#dce8ef",i.fillRect(Math.floor(n()*15),Math.floor(n()*15),2,1);else if(t===1)for(let a=0;a<Wt;a++){const l=4+Math.floor(n()*4);i.fillStyle=n()>.3?"#edf5f8":"#d5e4ec",i.fillRect(a,0,1,l)}}else if(s==="stone"||s==="hard_rock"||s==="bedrock"||s==="rail_bed"){for(let a=0;a<24;a++)i.fillStyle=mr(r,.72+n()*.52),i.fillRect(Math.floor(n()*14),Math.floor(n()*15),2+Math.floor(n()*3),1);s==="hard_rock"&&(i.fillStyle="#3a4046",i.fillRect(2,5,11,1),i.fillRect(5,11,9,1))}else if(["coal","iron","redstone","gold","rare"].includes(s)){for(let c=0;c<18;c++)i.fillStyle=mr(r,.78+n()*.44),i.fillRect(Math.floor(n()*14),Math.floor(n()*15),2,1);const a={coal:{dark:"#1e2120",mid:"#323735",light:"#545b58"},iron:{dark:"#8d644c",mid:"#d6a485",light:"#f4d3b8"},redstone:{dark:"#7a1612",mid:"#e0332b",light:"#ff968a"},gold:{dark:"#a67b1c",mid:"#f2ca43",light:"#fff2a6"},rare:{dark:"#1c7c72",mid:"#4be3cc",light:"#c7fff6"}}[s],l=[[2,3],[9,2],[6,8],[2,12],[11,11]];for(const[c,h]of l)i.fillStyle=a.dark,i.fillRect(c,h,3,3),i.fillStyle=a.mid,i.fillRect(c,h,2,2),i.fillStyle=a.light,i.fillRect(c,h,1,1)}else if(s==="cobblestone"){i.fillStyle="#535854";for(let a=3;a<Wt;a+=4){i.fillRect(0,a,Wt,1);for(let l=a%8===3?3:7;l<Wt;l+=8)i.fillRect(l,a-3,1,3)}for(let a=0;a<16;a++)i.fillStyle=n()>.5?"#a7aca5":"#6c726d",i.fillRect(Math.floor(n()*14),Math.floor(n()*14),2,2)}else if(s==="wood")if(t===1)for(let a=1;a<Wt;a+=3)i.fillStyle="#5d442b",i.fillRect(a,Math.floor(n()*3),1,Wt),i.fillStyle="#997549",i.fillRect(a+1,0,1,Wt);else{i.strokeStyle="#85653d",i.lineWidth=1;for(let a=2;a<8;a+=3)i.strokeRect(a+.5,a+.5,15-a*2,15-a*2)}else if(s==="leaves")for(let a=0;a<36;a++)i.fillStyle=n()>.5?"#79a84a":"#487632",i.fillRect(Math.floor(n()*15),Math.floor(n()*15),2,2);else if(s==="planks")for(let a=3;a<Wt;a+=4)i.fillStyle="#8f6b3d",i.fillRect(0,a,Wt,1),i.fillRect(a===7?4:11,a-3,1,3),i.fillStyle="#cfa96e",i.fillRect(0,a+1,Wt,1);else if(s==="roof_tile")for(let a=0;a<Wt;a+=4){i.fillStyle="#6e2d21",i.fillRect(0,a+3,Wt,1),i.fillStyle="#bc5b47",i.fillRect(0,a,Wt,1);for(let l=a%8===0?0:2;l<Wt;l+=4)i.fillStyle="#7e3526",i.fillRect(l,a,1,4)}else if(s==="platform")if(i.strokeStyle="#3d444b",i.lineWidth=1,i.strokeRect(.5,.5,15,15),t===0)i.fillStyle="#d4a638",i.fillRect(1,1,2,2),i.fillRect(13,1,2,2),i.fillRect(1,13,2,2),i.fillRect(13,13,2,2);else{i.fillStyle="#d4a638",i.fillRect(0,1,Wt,2),i.fillStyle="#2d3136";for(let a=0;a<Wt;a+=4)i.fillRect(a,1,2,2)}else if(s==="water"){i.fillStyle="#97d4e6";for(let a=0;a<10;a++)i.fillRect(Math.floor(n()*13),Math.floor(n()*16),3,1)}else if(s==="lantern")i.fillStyle="#f8c84b",i.fillRect(0,0,Wt,Wt),i.fillStyle="#fff1a8",i.fillRect(3,3,10,10),i.fillStyle="#fff9d6",i.fillRect(5,5,6,6),i.strokeStyle="#5c3c22",i.lineWidth=2,i.strokeRect(1,1,14,14),i.fillStyle="#5c3c22",i.fillRect(7,1,2,14);else if(s==="sell_pad")t===0?(i.fillStyle="#c2922a",i.fillRect(0,0,Wt,Wt),i.fillStyle="#f5cf58",i.fillRect(2,2,12,12),i.fillStyle="#fff0a0",i.fillRect(4,4,8,8),i.fillStyle="#b57b1b",i.fillRect(6,5,4,6),i.fillStyle="#ffe985",i.fillRect(7,6,2,4)):(i.fillStyle="#d8a632",i.fillRect(0,0,Wt,3));else if(s==="wall_white")i.fillStyle="#cfc7b6",i.fillRect(0,7,Wt,1),i.fillRect(0,15,Wt,1),i.fillRect(7,0,1,7),i.fillRect(14,8,1,7);else if(s==="workbench")if(i.strokeStyle="#553a1e",i.lineWidth=2,i.strokeRect(1,1,14,14),t===0){i.fillStyle="#684624";for(const a of[5,10])i.fillRect(a,2,1,12),i.fillRect(2,a,12,1)}else i.fillStyle="#474c52",i.fillRect(3,4,3,7),i.fillRect(10,4,3,6),i.fillStyle="#c49b5c",i.fillRect(4,9,1,4),i.fillRect(11,8,1,5);else s==="furnace"?(i.strokeStyle="#424642",i.lineWidth=2,i.strokeRect(1,1,14,14),t===1&&(i.fillStyle="#212420",i.fillRect(3,3,10,4),i.fillRect(3,9,10,5),i.fillStyle="#eb7c28",i.fillRect(4,10,8,3),i.fillStyle="#ffe073",i.fillRect(6,11,4,2))):s==="enchant_table"?(i.strokeStyle="#1f1629",i.lineWidth=2,i.strokeRect(1,1,14,14),t===0?(i.fillStyle="#8f47c4",i.fillRect(2,2,12,12),i.fillStyle="#5ee8dc",i.fillRect(3,3,2,2),i.fillRect(11,3,2,2),i.fillRect(3,11,2,2),i.fillRect(11,11,2,2),i.fillStyle="#f2d974",i.fillRect(6,6,4,4)):(i.fillStyle="#8f47c4",i.fillRect(1,1,14,4),i.fillStyle="#5ee8dc",i.fillRect(3,2,2,2),i.fillRect(11,2,2,2))):s==="storage_chest"&&(i.strokeStyle="#3b2610",i.lineWidth=2,i.strokeRect(1,1,14,14),t===1?(i.fillStyle="#3b2610",i.fillRect(1,5,14,2),i.fillStyle="#e8c454",i.fillRect(6,4,4,4),i.fillStyle="#8f6c1c",i.fillRect(7,5,2,2)):t===0&&(i.fillStyle="#6e4a1f",i.fillRect(2,7,12,1),i.fillRect(2,11,12,1)));return e}function n_(o){const t=document.createElement("canvas");t.width=t.height=64;const e=t.getContext("2d");e.imageSmoothingEnabled=!1;const i=(n,s,r)=>{e.save(),e.setTransform(...s),e.drawImage(n,0,0),e.fillStyle=`rgba(0,0,0,${r})`,e.fillRect(0,0,Wt,Wt),e.restore()};return i(o[1],[1.75,.875,0,1.75,4,18],.14),i(o[1],[1.75,-.875,0,1.75,32,32],.28),i(o[0],[1.75,.875,-1.75,.875,32,4],0),t.toDataURL()}function s_(o){return jg(o,{scale:4})}function r_(o){return s_(o).toDataURL()}function o_(o){const t=document.createElement("canvas");t.width=t.height=32;const e=t.getContext("2d");e.imageSmoothingEnabled=!1;const i=(n,s,r,a,l)=>{e.fillStyle=n,e.fillRect(s*2,r*2,a*2,l*2)};if(o==="iron_ingot"||o==="gold_ingot"){const n=o==="gold_ingot"?"#f0c438":"#d4dae0",s=o==="gold_ingot"?"#9c7316":"#6f7780",r=o==="gold_ingot"?"#fff2a6":"#ffffff";i(s,2,7,12,5),i(s,4,4,8,7),i(n,3,7,10,4),i(r,5,5,7,3),i(r,3,8,10,1)}else if(o==="rail"||o==="powered_rail"){const n=o==="powered_rail"?"#ebb938":"#a9b2ba";for(const s of[3,7,11])i("#7a552e",2,s,12,2);i("#2f3338",3,1,3,14),i("#2f3338",10,1,3,14),i(n,4,1,1,14),i(n,11,1,1,14),o==="powered_rail"&&i("#eb3f34",7,2,2,12)}else if(o==="minecart"||o==="minecart_lv2"||o==="minecart_lv3"||o==="minecart_lv4"||o==="minecart_lv5"||o==="minecart_lv6"||o==="minecart_lv7"||o==="minecart_lv8"){const s=["minecart","minecart_lv2","minecart_lv3","minecart_lv4","minecart_lv5","minecart_lv6","minecart_lv7","minecart_lv8"].indexOf(o),r=[{top:6,h:6,body:"#8c969e",rim:"#e2b33b",accent:null,glow:null},{top:5,h:7,body:"#9bb0c4",rim:"#f0c438",accent:"#9c7140",glow:null},{top:5,h:7,body:"#5a789c",rim:"#f7c948",accent:"#e04238",glow:"#ff493d"},{top:4,h:8,body:"#374859",rim:"#53e0cb",accent:"#ffd452",glow:"#53ffe6"},{top:4,h:8,body:"#4a3a66",rim:"#d98eff",accent:"#ffd452",glow:"#e09eff"},{top:3,h:9,body:"#1f3d42",rim:"#ffd452",accent:"#53ffe6",glow:"#53ffe6"},{top:3,h:9,body:"#5c2620",rim:"#ff704d",accent:"#ffd452",glow:"#ff704d"},{top:3,h:9,body:"#162836",rim:"#70ffea",accent:"#ffe169",glow:"#70ffea"}][s];s>=4&&(i(r.rim,4,1,8,1),i(r.rim,4,2,1,2),i(r.rim,11,2,1,2)),s>=7&&(i(r.glow,6,0,4,1),i(r.accent,7,1,2,2)),s>=6&&(i(r.body,0,6,2,5),i(r.body,14,6,2,5),i(r.rim,0,6,2,1),i(r.rim,14,6,2,1)),i("#23272c",2,r.top,12,r.h),i(r.body,3,r.top+1,10,r.h-2),i(r.rim,2,r.top,12,1),r.accent&&i(r.accent,3,r.top+3,10,1),r.glow&&i(r.glow,7,r.top+2,2,2),s>=4?(i("#1b1d20",2,12,2,2),i("#1b1d20",5,12,2,2),i("#1b1d20",9,12,2,2),i("#1b1d20",12,12,2,2)):s>=2?(i("#1b1d20",3,12,2,2),i("#1b1d20",7,12,2,2),i("#1b1d20",11,12,2,2)):(i("#1b1d20",4,11,3,3),i("#1b1d20",9,11,3,3))}else o==="temp_sell"&&(i("#4d351d",2,5,12,9),i("#8f6538",3,6,10,7),i("#e2b642",4,4,8,3),i("#5ce074",11,2,3,3));return t.toDataURL()}function a_(){const o=[[[8,8],[7,6],[5,5],[5,2],[3,0]],[[8,8],[10,7],[11,4],[14,3],[15,1]],[[8,8],[7,10],[8,12],[6,14],[6,15]],[[8,8],[10,10],[13,10],[14,13],[15,14]],[[7,10],[4,10],[2,12],[0,11]],[[5,5],[3,6],[1,4],[0,4]],[[11,4],[10,2],[11,0]],[[13,10],[14,7],[15,7]],[[8,12],[11,14],[12,15]],[[4,10],[3,8],[0,8]]];return Array.from({length:10},(t,e)=>{const i=document.createElement("canvas");i.width=i.height=Wt;const n=i.getContext("2d"),s=(a,l)=>{let[c,h]=a;const[d,f]=l,p=Math.abs(d-c),g=-Math.abs(f-h),_=c<d?1:-1,m=h<f?1:-1;let u=p+g;for(;n.fillStyle="rgba(240,240,230,0.25)",n.fillRect(c+1,h+1,1,1),n.fillStyle="rgba(20,18,14,0.9)",n.fillRect(c,h,e>7?2:1,1),!(c===d&&h===f);){const y=u*2;y>=g&&(u+=g,c+=_),y<=p&&(u+=p,h+=m)}};o.forEach((a,l)=>{const c=e+1-Math.max(0,l-2),h=Math.min(a.length-1,Math.ceil(c/2));for(let d=0;d<h;d++)s(a[d],a[d+1])});const r=new vn(i);return r.magFilter=r.minFilter=Se,r.generateMipmaps=!1,r.colorSpace=be,r})}function l_(o,{anisotropy:t=1}={}){const e=o.all().filter(p=>p.id!==0),i=Math.floor(pr/Hn),n=Math.ceil(e.length*3/i),s=Math.max(128,2**Math.ceil(Math.log2(n*Hn))),r=document.createElement("canvas");r.width=pr,r.height=s;const a=r.getContext("2d");a.imageSmoothingEnabled=!1;const l=new Map,c=new Map;let h=0;for(const p of e){const g=[],_=[];for(let m=0;m<3;m++){const u=i_(p,m);_.push(u);const y=h%i*Hn,v=Math.floor(h/i)*Hn,x=y+Ga,E=v+Ga;a.save(),a.beginPath(),a.rect(y,v,Hn,Hn),a.clip();for(const w of[-Wt,0,Wt])for(const S of[-Wt,0,Wt])a.drawImage(u,x+S,E+w);a.restore(),g.push({u0:x/pr,v0:1-(E+Wt)/s,uSize:Wt/pr,vSize:Wt/s}),h++}l.set(p.id,g),c.set(p.id,n_(_))}const d=new vn(r);return d.magFilter=Se,d.minFilter=$i,d.generateMipmaps=!0,d.anisotropy=t,d.colorSpace=be,d.needsUpdate=!0,{texture:d,tiles:l,icons:c,lookup:(p,g)=>{const _=l.get(p)??l.get(3);return _[g]??_[0]}}}function No(o,{emissive:t=!1,transparent:e=!1,opacity:i=1,side:n=Pi}={}){const s=t?Me:Jt,r=new s({map:o,vertexColors:!0,transparent:e,opacity:i,depthWrite:!e,side:n});return r.customProgramCacheKey=()=>`greedy-atlas-${t?"basic":"lambert"}`,r.onBeforeCompile=a=>{a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
attribute vec4 aTileRect;
varying vec4 vTileRect;`).replace("#include <uv_vertex>",`#include <uv_vertex>
vTileRect = aTileRect;`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
varying vec4 vTileRect;`).replace("#include <map_fragment>",`#ifdef USE_MAP
          vec2 rawDx = dFdx(vMapUv);
          vec2 rawDy = dFdy(vMapUv);
          float maxGrad = max(length(rawDx), length(rawDy));
          float gradScale = maxGrad > 0.5 ? (0.5 / maxGrad) : 1.0;
          vec2 duvdx = rawDx * gradScale * vTileRect.zw;
          vec2 duvdy = rawDy * gradScale * vTileRect.zw;
          vec2 tileFrac = fract(vMapUv);
          vec2 atlasUv = vTileRect.xy + tileFrac * vTileRect.zw;
          vec4 sampledDiffuseColor = textureGrad( map, atlasUv, duvdx, duvdy );
          diffuseColor *= sampledDiffuseColor;
        #endif`)},r}function Wh(o,t=!1){const e=o[0].index!==null,i=new Set(Object.keys(o[0].attributes)),n=new Set(Object.keys(o[0].morphAttributes)),s={},r={},a=o[0].morphTargetsRelative,l=new He;let c=0;for(let h=0;h<o.length;++h){const d=o[h];let f=0;if(e!==(d.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in d.attributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;s[p]===void 0&&(s[p]=[]),s[p].push(d.attributes[p]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==d.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in d.morphAttributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;r[p]===void 0&&(r[p]=[]),r[p].push(d.morphAttributes[p])}if(t){let p;if(e)p=d.index.count;else if(d.attributes.position!==void 0)p=d.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(e){let h=0;const d=[];for(let f=0;f<o.length;++f){const p=o[f].index;for(let g=0;g<p.count;++g)d.push(p.getX(g)+h);h+=o[f].attributes.position.count}l.setIndex(d)}for(const h in s){const d=Nc(s[h]);if(!d)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,d)}for(const h in r){const d=r[h][0].length;if(d===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let f=0;f<d;++f){const p=[];for(let _=0;_<r[h].length;++_)p.push(r[h][_][f]);const g=Nc(p);if(!g)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(g)}}return l}function Nc(o){let t,e,i,n=-1,s=0;for(let c=0;c<o.length;++c){const h=o[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(n===-1&&(n=h.gpuType),n!==h.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=h.count*e}const r=new t(s),a=new Ue(r,e,i);let l=0;for(let c=0;c<o.length;++c){const h=o[c];if(h.isInterleavedBufferAttribute){const d=l/e;for(let f=0,p=h.count;f<p;f++)for(let g=0;g<e;g++){const _=h.getComponent(f,g);a.setComponent(f+d,g,_)}}else r.set(h.array,l);l+=h.count*e}return n!==void 0&&(a.gpuType=n),a}const c_=[[1,0],[-1,0],[0,1],[0,-1]];function Bc(o,t){return`${Math.floor(o/Cs)},${Math.floor(t/Cs)}`}function h_(o){const t=[],e=(s,r,a,l,c,h,d)=>{const f=new st(s,r,a).translate(l,c,h),p=new Ut(d),g=new Float32Array(f.attributes.position.count*3);for(let _=0;_<g.length;_+=3)p.toArray(g,_);f.setAttribute("color",new Ue(g,3)),t.push(f)};for(const s of[-.34,0,.34])e(.86,.06,.14,0,.03,s,"#6b4d2e");const i=o?"#e5b83b":"#9ca5ad";for(const s of[-.28,.28])e(.1,.09,1,s,.08,0,i);o&&e(.14,.05,.96,0,.06,0,"#ff493d");const n=Wh(t,o);for(const s of t)s.dispose();if(o){const s=n.groups[n.groups.length-1];n.clearGroups(),n.addGroup(0,s.start,0),n.addGroup(s.start,s.count,1)}return n}function d_(o){const t=[],e=(l,c,h,d,f,p,g,_)=>{const m=new st(l,c,h);g&&m.rotateY(g),m.translate(d,f,p);const u=new Ut(_),y=new Float32Array(m.attributes.position.count*3);for(let v=0;v<y.length;v+=3)u.toArray(y,v);m.setAttribute("color",new Ue(y,3)),t.push(m)};for(const l of[.16,.5,.84]){const c=Math.PI+l*(Math.PI/2),h=.5+.5*Math.cos(c),d=.5+.5*Math.sin(c),f=Math.atan2(Math.sin(c),-Math.cos(c));e(.86,.06,.14,h,.03,d,f,"#6b4d2e")}const i=o?"#e5b83b":"#9ca5ad",n=6,s=Math.PI/2/n,r=(l,c,h,d,f)=>{for(let p=0;p<n;p++){const g=Math.PI+p*s,_=g+s,m=.5+l*Math.cos(g),u=.5+l*Math.sin(g),y=.5+l*Math.cos(_),v=.5+l*Math.sin(_),x=Math.hypot(y-m,v-u)+.02,E=Math.atan2(y-m,v-u);e(c,h,x,(m+y)*.5,d,(u+v)*.5,E,f)}};r(.22,.1,.09,.08,i),r(.78,.1,.09,.08,i),o&&r(.5,.14,.05,.06,"#ff493d");const a=Wh(t,o);for(const l of t)l.dispose();if(o){const l=t.slice(0,t.length-n).reduce((h,d)=>h+d.index.count,0),c=a.index.count;a.clearGroups(),a.addGroup(0,l,0),a.addGroup(l,c-l,1)}return a}class u_{constructor(t){this.parent=t,this.logistics=null,this.unsubscribe=null,this.needsFullSync=!0,this.railsByChunk=new Map,this.dirtyChunks=new Set,this.railMaterial=new Jt({vertexColors:!0}),this.glowMaterial=new Me({vertexColors:!0}),this.layers=[{powered:!1,curved:!1,material:this.railMaterial,geometry:null,meshes:new Map},{powered:!1,curved:!0,material:this.railMaterial,geometry:null,meshes:new Map},{powered:!0,curved:!1,material:[this.railMaterial,this.glowMaterial],geometry:null,meshes:new Map},{powered:!0,curved:!0,material:[this.railMaterial,this.glowMaterial],geometry:null,meshes:new Map}],this.matrix=new re}sync(t){if(this.logistics!==t&&(this.unsubscribe?.(),this.logistics=t,this.unsubscribe=t.onRailTopologyChange(e=>this._onTopologyChange(e)),this.needsFullSync=!0),this.needsFullSync){this.railsByChunk.clear();for(const e of this.layers)for(const i of e.meshes.keys())this.dirtyChunks.add(i);for(const e of t.rails.values())this._indexRail(e.x,e.z);this.needsFullSync=!1}if(this.dirtyChunks.size){for(const e of this.dirtyChunks)this._rebuildChunk(e);this.dirtyChunks.clear();for(const e of this.layers)e.meshes.size||(e.geometry?.dispose(),e.geometry=null)}}_onTopologyChange(t){if(!t){this.needsFullSync=!0;return}if(this.needsFullSync)return;const{x:e,z:i,neighborsChanged:n}=t;if(this._indexRail(e,i),n)for(const[s,r]of c_){const a=e+s,l=i+r;this.logistics.rails.has(le(a,l))&&this.dirtyChunks.add(Bc(a,l))}}_indexRail(t,e){const i=le(t,e),n=Bc(t,e),s=this.logistics.rails.get(i);let r=this.railsByChunk.get(n);s!==r?.get(i)&&(s?(r||(r=new Map,this.railsByChunk.set(n,r)),r.set(i,s)):(r.delete(i),r.size||this.railsByChunk.delete(n)),this.dirtyChunks.add(n))}_rebuildChunk(t){const e=new Map(this.layers.map(a=>[a,[]]));for(const a of this.railsByChunk.get(t)?.values()??[]){const l=this._getShape(a.x,a.z),c=this.layers.find(h=>h.powered===!!a.powered&&h.curved===l.curved);e.get(c).push({rail:a,yaw:l.yaw})}const[i,n]=t.split(",").map(Number),s=i*Cs,r=n*Cs;for(const a of this.layers){this._removeMesh(a,t);const l=e.get(a);if(!l.length)continue;a.geometry??=a.curved?d_(a.powered):h_(a.powered);const c=new zg(a.geometry,a.material,l.length);c.name=`${a.powered?"Powered":"Ordinary"} ${a.curved?"curved":"straight"} rails`,c.position.set(s,0,r),l.forEach(({rail:h,yaw:d},f)=>{this.matrix.makeRotationY(d),this.matrix.setPosition(h.x-s+.5,h.y,h.z-r+.5),c.setMatrixAt(f,this.matrix)}),c.instanceMatrix.needsUpdate=!0,this.parent.add(c),a.meshes.set(t,c)}}_getShape(t,e){const i=this._hasConnection(t+1,e),n=this._hasConnection(t-1,e),s=this._hasConnection(t,e+1),r=this._hasConnection(t,e-1),a=Number(i)+Number(n),l=Number(s)+Number(r);if(a===1&&l===1){if(s&&i)return{curved:!0,yaw:0};if(i&&r)return{curved:!0,yaw:Math.PI/2};if(r&&n)return{curved:!0,yaw:Math.PI};if(n&&s)return{curved:!0,yaw:-Math.PI/2}}return{curved:!1,yaw:a>0&&l===0?Math.PI/2:0}}_hasConnection(t,e){return this.logistics.rails.has(le(t,e))||this.logistics.isMainSellTile(t,e)||!!this.logistics.getStationAt(t,e)}_removeMesh(t,e){const i=t.meshes.get(e);i&&(i.removeFromParent(),i.dispose(),t.meshes.delete(e))}dispose(){this.unsubscribe?.(),this.unsubscribe=null,this.logistics=null,this.railsByChunk.clear(),this.dirtyChunks.clear();for(const t of this.layers){for(const e of t.meshes.keys())this._removeMesh(t,e);t.geometry?.dispose(),t.geometry=null}this.railMaterial.dispose(),this.glowMaterial.dispose()}}const Oc=[0,-Math.PI/2,Math.PI,Math.PI/2];function ni(o,t){const e=new Set;o.traverse(i=>{if(i.isMesh&&i.geometry!==t&&e.add(i.geometry),!i.material)return;const n=Array.isArray(i.material)?i.material:[i.material];for(const s of n)e.add(s),s.map&&e.add(s.map)}),o.removeFromParent();for(const i of e)i.dispose()}function ys(o,t="#241e18dd",e="#d6b46c",i="#fff7df"){const n=document.createElement("canvas");n.width=420,n.height=76;const s=n.getContext("2d");s.fillStyle=t,s.fillRect(4,4,412,68),s.strokeStyle=e,s.lineWidth=4,s.strokeRect(4,4,412,68),s.font='bold 28px "Microsoft YaHei", "PingFang SC", sans-serif',s.textAlign="center",s.textBaseline="middle",s.fillStyle=i,s.fillText(o,210,39,392);const r=new vn(n);r.colorSpace=be;const a=new zr({map:r,depthWrite:!1}),l=new Oa(a);return l.scale.set(3.4,.62,1),{sprite:l,tex:r,mat:a}}function Bo({shirt:o="#4c7ca8",pants:t="#3d485c",hat:e="#e5b93a",skin:i="#cfa07a",hasPick:n=!1,hasBag:s=!1,hasBeard:r=!1}){const a=new Yt,l=(u,y,v,x,E,w,S,R=a)=>{const b=new it(new st(u,y,v),new Jt({color:x}));return b.position.set(E,w,S),R.add(b),b};l(.54,.62,.3,o,0,1,0);const c=new Yt;c.position.set(0,1.56,0),a.add(c),l(.46,.44,.46,i,0,0,0,c),l(.52,.16,.52,e,0,.2,0,c),l(.56,.05,.58,e,0,.12,.04,c),l(.06,.06,.02,"#1f2328",-.1,.02,.235,c),l(.06,.06,.02,"#1f2328",.1,.02,.235,c),r&&(l(.32,.16,.08,"#ece4d3",0,-.14,.23,c),l(.2,.14,.06,"#ece4d3",0,-.25,.22,c));const h=new Yt;h.position.set(-.37,1.26,0),a.add(h),l(.18,.56,.2,o,0,-.22,0,h),l(.18,.18,.2,i,0,-.52,0,h);const d=new Yt;d.position.set(.37,1.26,0),a.add(d),l(.18,.56,.2,o,0,-.22,0,d),l(.18,.18,.2,i,0,-.52,0,d);const f=new Yt;f.position.set(0,-.52,.16),d.add(f),l(.07,.07,.62,"#7d5630",0,0,.22,f);const p=l(.48,.11,.11,"#b5894f",0,.02,.5,f);f.visible=n;let g=null;s&&(l(.42,.48,.22,"#755331",0,.98,-.24),g=l(.34,.4,.16,"#9fa69d",0,.85,-.25));const _=new Yt;_.position.set(-.14,.68,0),a.add(_),l(.22,.68,.24,t,0,-.34,0,_);const m=new Yt;return m.position.set(.14,.68,0),a.add(m),l(.22,.68,.24,t,0,-.34,0,m),{group:a,head:c,leftArm:h,rightArm:d,leftLeg:_,rightLeg:m,toolGroup:f,headTool:p,bagFill:g}}class f_{constructor(t,e){this.world=e,this.root=new Yt,t.add(this.root),this.chiefNpc=null,this.zhisouNpc=null,this.wangwuGateGroup=null,this.workerMeshes=new Map,this.stationMeshes=new Map,this.railRenderer=new u_(this.root),this.cartMeshes=new Map,this.machineMeshes=new Map,this.dropMeshes=new Map,this.floatingTexts=[],this.dropBoxGeo=new st(.32,.32,.32),this._initVillageLandmarks()}_initVillageLandmarks(){const t=this.world.landmarks.chiefPos,e=Bo({shirt:"#9c4c34",pants:"#3b3733",hat:"#d4a638",hasPick:!1,hasBeard:!0});e.group.position.set(t.x,t.y,t.z),e.group.rotation.y=Math.PI;const i=ys("愚公村长 · 订单与仓库","#3d2814dd","#f5cb4d","#fff4c2");i.sprite.position.set(0,2.55,0),i.sprite.scale.set(4,.68,1),e.group.add(i.sprite),e.signSprite=i.sprite,e.emote=this._createEmoteBubble("#3b2610ee","#f6cb52"),e.emote.sprite.position.set(0,3.05,0),e.emote.sprite.visible=!1,e.group.add(e.emote.sprite),this.root.add(e.group),this.chiefNpc=e;const n=Bo({shirt:"#4b647d",pants:"#2e3845",hat:"#3a4b61",skin:"#e0b58d",hasPick:!1,hasBeard:!0});n.group.position.set(t.x+2.2,t.y,t.z-5.8),n.group.rotation.y=-Math.PI/2,n.group.visible=!1;const s=ys("河曲智叟","#1e2c3bdd","#8ec0e8","#e6f4ff");s.sprite.position.set(0,2.5,0),s.sprite.scale.set(2.5,.56,1),n.group.add(s.sprite),n.emote=this._createEmoteBubble("#1b2838ee","#8cc4f0"),n.emote.sprite.position.set(0,3.05,0),n.emote.sprite.visible=!1,n.group.add(n.emote.sprite),this.root.add(n.group),this.zhisouNpc=n;const r=this.world.landmarks.mainSellCenter,a=ys("村庄主售卖点 · 踏上变现 / 铁路终点","#473308dd","#f5cb4d","#fff4b8");a.sprite.position.set(r.x+.5,r.y+2.8,r.z+.5),a.sprite.scale.set(5.2,.78,1),this.root.add(a.sprite);const l=new Yt,c=new Jt({color:"#e6b432"}),h=new Jt({color:"#33363b"}),d=this.world.landmarks.wangwuGateZ-.5;for(let g=134;g<=238;g+=13){const _=new it(new st(.36,2.5,.36),h);_.position.set(g,6.25,d),l.add(_)}const f=new it(new st(106,.38,.22),c);f.position.set(186,6.8,d),l.add(f);const p=ys("王屋山封锁区 · 太行25%或向村长购许可解锁","#4a1c1cdd","#f26d5b","#ffe0dc");p.sprite.position.set(186,8.8,d),p.sprite.scale.set(8.2,1.1,1),l.add(p.sprite),this.root.add(l),this.wangwuGateGroup=l}spawnFloatingText(t,e,i,n,s="#ffe566"){if(this.floatingTexts.length>24){const d=this.floatingTexts.shift();this.root.remove(d.sprite),d.tex.dispose(),d.mat.dispose()}const r=document.createElement("canvas");r.width=280,r.height=64;const a=r.getContext("2d");a.font='bold 32px Consolas, "Microsoft YaHei", sans-serif',a.textAlign="center",a.textBaseline="middle",a.lineWidth=6,a.strokeStyle="#18140d",a.strokeText(t,140,32),a.fillStyle=s,a.fillText(t,140,32);const l=new vn(r);l.colorSpace=be;const c=new zr({map:l,transparent:!0,depthWrite:!1}),h=new Oa(c);h.position.set(e,i,n),h.scale.set(2.8,.64,1),this.root.add(h),this.floatingTexts.push({sprite:h,tex:l,mat:c,life:1.3,maxLife:1.3})}_buildStationMesh(t){const e=new Yt,i=new it(new st(.96,.85,.96),new Jt({color:"#7a5836"}));i.position.y=.425,e.add(i);const n=new it(new st(1.02,.14,1.02),new Jt({color:"#d4a638"}));n.position.y=.88,e.add(n);const s=new it(new st(.76,.6,.76),new Jt({color:"#9aa09a"}));s.position.y=.85,e.add(s);const r=new Me({color:"#58e06e"}),a=new it(new st(.26,.26,.26),r);a.position.set(.38,1.4,-.38),e.add(a);const l=new it(new st(.08,.5,.08),new Jt({color:"#454a4f"}));l.position.set(.38,1.1,-.38),e.add(l);const c=ys(t.name,"#1d272edd","#e2b642","#fff7d6");return c.sprite.position.set(0,2.15,0),c.sprite.scale.set(2.8,.52,1),e.add(c.sprite),e.position.set(t.x+.5,t.y,t.z+.5),this.root.add(e),{group:e,fill:s,beaconMat:r,sign:c,station:t}}_buildCartMesh(t=0){const e=Math.max(0,Math.min(7,t||0)),i=new Yt,s=[{body:"#5c6670",trim:"#d49e35",accent:null,w:.74,h:.42,l:.86},{body:"#7c8fa3",trim:"#e8b838",accent:"#9c6e3b",w:.78,h:.56,l:.9},{body:"#496485",trim:"#f5c43d",accent:"#e04238",w:.84,h:.64,l:.96},{body:"#2f3e4d",trim:"#53e0cb",accent:"#ffd452",w:.9,h:.74,l:1.02},{body:"#473663",trim:"#d98eff",accent:"#ffd452",w:.94,h:.82,l:1.12},{body:"#1f3d42",trim:"#ffd452",accent:"#53ffe6",w:1,h:.9,l:1.18},{body:"#5c241e",trim:"#ff704d",accent:"#ffd452",w:1.06,h:.98,l:1.24},{body:"#142634",trim:"#70ffea",accent:"#ffe169",w:1.1,h:1.06,l:1.32}][e],r=new Jt({color:s.body}),a=new Jt({color:s.trim}),l=new Jt({color:"#23262b"}),c=new Jt({color:"#8f9aa6"}),h=s.accent?new Jt({color:s.accent}):null,d=new Me({color:e>=7?"#70ffea":e>=6?"#ff6a3d":e>=5?"#53ffe6":e>=4?"#d98eff":"#ff4038"}),f=.18+s.h/2,p=new it(new st(s.w,s.h,s.l),r);p.position.y=f,i.add(p);const g=.18+s.h+.03,_=new it(new st(s.w+.08,.08,s.l+.08),a);_.position.y=g,i.add(_);const m=e>=4?[-.46,-.16,.16,.46]:e>=2?[-.36,0,.36]:[-.26,.26],u=s.w/2+.02;for(const E of m)for(const w of[-1,1]){const S=new it(new st(.11,.24,.24),l);S.position.set(w*u,.14,E),i.add(S)}if(e>=1){const E=s.w/2+.01,w=s.l/2+.01;for(const[S,R]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const b=new it(new st(.08,s.h+.14,.08),h||a);b.position.set(S*E,f+.04,R*w),i.add(b)}}if(e>=2){const E=new it(new st(s.w+.06,.1,s.l+.06),h||a);E.position.y=f,i.add(E);const w=new it(new st(.24,.14,.08),d);w.position.set(0,f+.08,s.l/2+.05),i.add(w)}if(e>=3)for(const E of[-1,1]){const w=new it(new st(.11,.44,.11),c);w.position.set(E*(s.w*.34),g+.14,-s.l/2-.04),i.add(w);const S=new it(new st(.05,.09,s.l*.72),d);S.position.set(E*(s.w/2+.04),f-.08,0),i.add(S)}if(e>=4){const E=new it(new st(s.w+.12,.18,.18),a);E.position.set(0,.24,s.l/2+.1),i.add(E);const w=new it(new st(s.w+.16,.1,.14),a);w.position.set(0,g+.42,0),i.add(w);for(const S of[-1,1]){const R=new it(new st(.1,.44,.12),a);R.position.set(S*(s.w/2+.04),g+.2,0),i.add(R)}}if(e>=5){const E=new it(new st(.32,.32,.16),d);E.position.set(0,f+.08,s.l/2+.08),i.add(E)}if(e>=6)for(const E of[-1,1]){const w=new it(new st(.24,s.h*.62,s.l*.62),r);w.position.set(E*(s.w/2+.14),f-.04,0),i.add(w);const S=new it(new st(.26,.08,s.l*.64),a);S.position.set(E*(s.w/2+.14),f+s.h*.28,0),i.add(S);const R=new it(new st(.16,.16,.14),d);R.position.set(E*(s.w*.36),.36,-s.l/2-.08),i.add(R)}let y=null;if(e>=7){y=new Yt,y.position.set(0,g+.64,0);for(let w=0;w<4;w++){const S=w/4*Math.PI*2,R=new it(new st(.18,.18,.18),w%2===0?d:a);R.position.set(Math.cos(S)*.48,0,Math.sin(S)*.48),y.add(R)}const E=new it(new st(.24,.24,.24),d);y.add(E),i.add(y)}const v=new it(new st(s.w-.14,s.h*.72,s.l-.16),new Jt({color:"#9ca39b"}));v.position.y=g-.04,i.add(v);const x=new it(new st(.24,.24,.24),new Me({color:"#ff4d4d"}));return x.position.y=g+(e>=7?1.05:e>=4?.75:.44),x.visible=!1,i.add(x),this.root.add(i),{group:i,cargoMesh:v,alertDot:x,haloPivot:y,tier:e,initialized:!1}}_buildMachineMesh(t){const e=new Yt,i=t.type,n=new Jt({color:"#2b3036"}),s=new Jt({color:"#9aa4ae"}),r=new Jt({color:"#e6b832"}),a=new Jt({color:"#87c5d9",transparent:!0,opacity:.42}),l=t.sizeX/2,c=t.sizeZ/2;e.position.set(t.x+l,t.y,t.z+c),e.rotation.y=Oc[t.dir];let h=null,d=null,f=null,p=[],g=null,_=2.6;const m=(v,x,E,w,S,R=0)=>{const b=new Yt;b.position.set(v,x,E);const M=new it(new st(.28*w,.3*w,1.65*w),S);M.position.set(0,.44*w,-.72*w),M.rotation.x=.45,b.add(M);const k=new it(new st(.24*w,1.25*w,.24*w),s);k.position.set(0,.3*w,-1.6*w),k.rotation.x=-.35,b.add(k);const P=(R>0?.92:.72)*w,I=new it(new st(P,.5*w,.62*w),n);I.position.set(0,-.32*w,-1.85*w),b.add(I);for(let L=0;L<R;L++){const G=(L/Math.max(1,R-1)-.5)*(P*.82),F=new it(new st(.1*w,.14*w,.28*w),s);F.position.set(G,-.5*w,-2.18*w),b.add(F)}return b};if(i==="drill_rig"){const v=new Jt({color:"#ebbc34"}),x=new it(new st(1.9,.35,1.9),n);x.position.y=.18,e.add(x);for(const[S,R]of[[-.78,-.78],[.78,-.78],[-.78,.78],[.78,.78]]){const b=new it(new st(.18,3.4,.18),v);b.position.set(S,1.85,R),e.add(b)}const E=new it(new st(1.8,.34,1.8),v);E.position.y=3.55,e.add(E),f=new Yt;const w=new it(new st(.32,3.3,.32),s);w.position.y=1.75,f.add(w);for(let S=.5;S<=2.6;S+=.52){const R=new it(new st(.82,.12,.34),n);R.position.y=S,R.rotation.y=S*1.4,f.add(R)}e.add(f),_=4.05}else if(i==="small_excavator"){const v=new Jt({color:"#ebbc34"});for(const w of[-.72,.72]){const S=new it(new st(.38,.44,1.75),n);S.position.set(w,.22,0),e.add(S)}const x=new it(new st(1.32,.74,1.45),v);x.position.set(0,.78,.1),e.add(x);const E=new it(new st(.84,.85,.88),a);E.position.set(0,1.52,0),e.add(E),h=m(.34,1.05,-.45,1,v,0),e.add(h),_=2.45}else if(i==="large_excavator"){const v=new Jt({color:"#e68c1e"}),x=1.38;for(const b of[-.82*x,.82*x]){const M=new it(new st(.46*x,.5*x,1.95*x),n);M.position.set(b,.25*x,0),e.add(M)}const E=new it(new st(1.52*x,.82*x,1.72*x),v);E.position.set(0,.88*x,.18*x),e.add(E);const w=new it(new st(1.62*x,.92*x,.58*x),n);w.position.set(0,1.02*x,.95*x),e.add(w);for(const b of[-.52*x,.52*x]){const M=new it(new st(.14*x,.85*x,.14*x),s);M.position.set(b,1.72*x,.92*x),e.add(M)}const S=new it(new st(.88*x,.92*x,.95*x),a);S.position.set(-.22*x,1.68*x,-.1*x),e.add(S);const R=new Me({color:"#fff3a8"});for(const b of[-.58*x,.58*x]){const M=new it(new st(.22,.16,.12),R);M.position.set(b,1.25*x,-.72*x),e.add(M)}h=m(.46*x,1.18*x,-.55*x,x,v,4),e.add(h),_=3.25}else if(i==="mega_digger"){const v=new Jt({color:"#3899b5"}),x=new Me({color:"#5ef2ff"});for(const M of[-1.18,1.18]){const k=new it(new st(.56,.62,2.7),n);k.position.set(M,.31,.1),e.add(k)}const E=new it(new st(2.15,1.68,2.45),v);E.position.set(0,1.38,.18),e.add(E);const w=new it(new st(.85,.38,2.55),s);w.position.set(0,2.34,.18),e.add(w);for(const M of[-1.22,1.22]){const k=new it(new st(.34,.72,1.55),n);k.position.set(M,1.42,.25),e.add(k);const P=new it(new st(.38,.18,1.25),x);P.position.set(M,1.42,.25),e.add(P)}const S=new it(new st(1.1,.85,1.05),a);S.position.set(0,2.75,.2),e.add(S);const R=new Yt;R.position.set(0,1.42,-1.28);const b=new it(new st(.65,.65,.36),r);R.add(b);for(let M=0;M<4;M++){const k=new it(new st(2.45,.32,.24),s);k.rotation.z=M*Math.PI/4,R.add(k);const P=new it(new st(.32,.38,.36),n);P.position.set(Math.cos(M*Math.PI/4)*1.15,Math.sin(M*Math.PI/4)*1.15,-.1),R.add(P);const I=new it(new st(.32,.38,.36),n);I.position.set(-Math.cos(M*Math.PI/4)*1.15,-Math.sin(M*Math.PI/4)*1.15,-.1),R.add(I)}e.add(R),p.push(R),_=3.55}else if(i==="titan_excavator"){const v=new Jt({color:"#b5342b"}),x=new Me({color:"#ff5242"});for(const R of[-1.24,1.24])for(const b of[-.95,.95]){const M=new it(new st(.62,.68,1.18),n);M.position.set(R,.34,b),e.add(M)}const E=new it(new st(2.35,1.15,2.65),v);E.position.set(0,1.18,.15),e.add(E);const w=new it(new st(2.5,.26,2.75),r);w.position.set(0,1.78,.15),e.add(w);for(const R of[-.72,.72]){const b=new it(new st(.34,1.5,.34),n);b.position.set(R,2.45,1.1),e.add(b);const M=new it(new st(.38,.24,.38),x);M.position.set(R,2.85,1.1),e.add(M)}const S=new it(new st(1.18,1.05,1.18),a);S.position.set(0,2.38,-.05),e.add(S),h=m(-1.05,1.62,-.78,1.38,v,4),d=m(1.05,1.62,-.78,1.38,v,4),e.add(h),e.add(d),_=3.6}else{const v=new Jt({color:"#1b2630"}),x=new Me({color:"#53ffe6"}),E=new Me({color:"#ffe46b"});for(const M of[-1.32,1.32])for(const k of[-1,1]){const P=new it(new st(.68,.74,1.28),n);P.position.set(M,.37,k),e.add(P);const I=new it(new st(.72,.14,1.3),r);I.position.set(M,.74,k),e.add(I)}const w=new it(new st(2.55,1.3,2.85),v);w.position.set(0,1.35,.15),e.add(w);const S=new it(new st(2.7,.24,2.95),r);S.position.set(0,2.04,.15),e.add(S);for(const M of[-1.05,1.05]){const k=new it(new st(.36,1.9,.36),v);k.position.set(M,2.95,1.15),e.add(k);const P=new it(new st(.42,.42,.42),x);P.position.set(M,3.95,1.15),e.add(P)}const R=new it(new st(1.25,1.12,1.25),a);R.position.set(0,2.72,-.05),e.add(R);for(const M of[-1.05,0,1.05]){const k=new Yt;k.position.set(M,1.25,-1.58);const P=new it(new st(.38,.38,.38),x);k.add(P);for(let I=0;I<4;I++){const L=new it(new st(.95,.2,.22),I%2===0?r:x);L.rotation.z=I*Math.PI/4,k.add(L)}e.add(k),p.push(k)}h=m(-1.28,1.95,-.65,1.35,r,4),d=m(1.28,1.95,-.65,1.35,r,4),e.add(h),e.add(d),g=new Yt,g.position.set(0,3.85,0);const b=new it(new st(.56,.56,.56),x);g.add(b);for(let M=0;M<6;M++){const k=M/6*Math.PI*2,P=new it(new st(.24,.24,.24),M%2===0?E:x);P.position.set(Math.cos(k)*.95,0,Math.sin(k)*.95),g.add(P)}e.add(g),_=4.65}const u=new Me({color:"#8ea2b8"}),y=new it(new st(.28,.28,.28),u);return y.position.set(0,_,0),e.add(y),this.root.add(e),{group:e,armPivot:h,armPivot2:d,drillBit:f,cutterWheels:p,coreHalo:g,beaconMat:u,type:i}}_createEmoteBubble(t,e){const i=document.createElement("canvas");i.width=220,i.height=68;const n=new vn(i);n.colorSpace=be;const s=new zr({map:n,transparent:!0,depthWrite:!1}),r=new Oa(s);return r.scale.set(2.1,.65,1),{canvas:i,tex:n,mat:s,sprite:r,bg:t,border:e,label:""}}_setEmoteBubble(t,e){if(!t)return;if(!e){t.sprite.visible=!1,t.label="";return}if(t.sprite.visible=!0,t.label===e)return;t.label=e;const i=t.canvas.getContext("2d");i.fillStyle=t.bg,i.fillRect(6,6,208,56),i.strokeStyle=t.border,i.lineWidth=4,i.strokeRect(6,6,208,56),i.font='bold 28px "Microsoft YaHei", "PingFang SC", sans-serif',i.textAlign="center",i.textBaseline="middle",i.fillStyle="#fff9e6",i.fillText(e,110,35,192),t.tex.needsUpdate=!0}_applyActorPose(t,e,i,n){const s=i*(n?8.5:3.2);return t.leftArm.rotation.set(0,0,0),t.rightArm.rotation.set(0,0,0),t.leftLeg.rotation.x=0,t.rightLeg.rotation.x=0,t.head.rotation.set(0,0,0),e==="point_north"?(t.rightArm.rotation.x=-2.1+Math.sin(s*.7)*.16,t.leftArm.rotation.x=-.35,t.head.rotation.x=-.22,t.head.rotation.y=Math.sin(s*.8)*.25,Math.abs(Math.sin(s*.7))*.08):e==="mock"?(t.rightArm.rotation.x=-1.25+Math.sin(s)*.35,t.rightArm.rotation.z=.25,t.leftArm.rotation.x=-.6+Math.cos(s)*.2,t.head.rotation.y=Math.sin(s*1.1)*.32,t.head.rotation.z=Math.sin(s*.7)*.14,Math.abs(Math.sin(s))*.06):e==="rally"?(t.leftArm.rotation.x=-2.25+Math.sin(s)*.28,t.rightArm.rotation.x=-2.25+Math.cos(s)*.28,t.head.rotation.x=-.12+Math.sin(s*.8)*.12,Math.abs(Math.sin(s*.9))*.14):e==="present"?(t.leftArm.rotation.x=-1.4+Math.sin(s)*.3,t.leftArm.rotation.z=-.45,t.rightArm.rotation.x=-1.55+Math.cos(s)*.35,t.rightArm.rotation.z=.35,t.head.rotation.y=Math.sin(s*.7)*.32,Math.abs(Math.sin(s))*.09):e==="shock"?(t.leftArm.rotation.x=-2.75+Math.sin(s*1.6)*.2,t.leftArm.rotation.z=-.35,t.rightArm.rotation.x=-2.75-Math.sin(s*1.6)*.2,t.rightArm.rotation.z=.35,t.head.rotation.x=-.25,t.head.rotation.y=Math.sin(s*2.2)*.28,Math.abs(Math.sin(s*1.4))*.34):e==="wave"||e==="laugh"?(t.rightArm.rotation.x=-2.45,t.rightArm.rotation.z=.35+Math.sin(s*1.3)*.42,t.leftArm.rotation.x=e==="laugh"?-1.4+Math.sin(s)*.2:-.25,t.head.rotation.x=Math.sin(s*1.1)*.14,Math.abs(Math.sin(s*1.1))*(e==="laugh"?.18:.1)):e==="listen_annoyed"?(t.leftArm.rotation.x=-.75,t.rightArm.rotation.x=-.75,t.head.rotation.y=Math.sin(i*2.6)*.18,0):(t.head.rotation.y=Math.sin(i*1.4)*.16,0)}_syncStoryActors(t,e,i,n){if(!this.chiefNpc)return;const s=this.world.landmarks.chiefPos,r=1-Math.exp(-10*t);if(i){const c=i.stage,h=c?.chief??{x:s.x,y:s.y,z:s.z,yaw:Math.PI,action:"idle"},d=c?.zhisou??null,f=i.speaker==="老愚公"&&i.talking,p=i.speaker==="智叟"&&i.talking,g=this._applyActorPose(this.chiefNpc,h.action,e,f);if(this.chiefNpc.group.position.x+=(h.x-this.chiefNpc.group.position.x)*r,this.chiefNpc.group.position.z+=(h.z-this.chiefNpc.group.position.z)*r,this.chiefNpc.group.position.y=h.y+g,this.chiefNpc.group.rotation.y=h.yaw,this.chiefNpc.signSprite&&(this.chiefNpc.signSprite.visible=!1),this._setEmoteBubble(this.chiefNpc.emote,i.speaker==="老愚公"?i.emote:""),this.chiefNpc.emote?.sprite.visible&&(this.chiefNpc.emote.sprite.position.y=2.85+Math.sin(e*5.2)*.08),this.zhisouNpc&&(this.zhisouNpc.group.visible=!!d,d)){const _=this._applyActorPose(this.zhisouNpc,d.action,e,p);this.zhisouNpc.group.position.x+=(d.x-this.zhisouNpc.group.position.x)*r,this.zhisouNpc.group.position.z+=(d.z-this.zhisouNpc.group.position.z)*r,this.zhisouNpc.group.position.y=d.y+_,this.zhisouNpc.group.rotation.y=d.yaw,this._setEmoteBubble(this.zhisouNpc.emote,i.speaker==="智叟"?i.emote:""),this.zhisouNpc.emote?.sprite.visible&&(this.zhisouNpc.emote.sprite.position.y=2.85+Math.sin(e*5.8)*.08)}return}this.chiefNpc.group.position.set(s.x,s.y,s.z),this.chiefNpc.signSprite&&(this.chiefNpc.signSprite.visible=!0),this._setEmoteBubble(this.chiefNpc.emote,""),this.zhisouNpc&&(this.zhisouNpc.group.visible=!1,this._setEmoteBubble(this.zhisouNpc.emote,""));let a=Math.PI,l=!1;if(n){const c=n.x-s.x,h=n.z-s.z;Math.hypot(c,h)<8.5&&(l=!0,a=Math.atan2(c,h))}this.chiefNpc.group.rotation.y=a,this.chiefNpc.leftArm.rotation.set(0,0,0),this.chiefNpc.head.rotation.set(0,l?Math.sin(e*2.2)*.12:Math.sin(e*1.1)*.25,0),l?(this.chiefNpc.rightArm.rotation.x=-2.25,this.chiefNpc.rightArm.rotation.z=.28+Math.sin(e*6.5)*.28):this.chiefNpc.rightArm.rotation.set(0,0,0)}sync(t,{economy:e,logistics:i,workerMachine:n,drops:s,player:r=null,storyBeat:a=null}){const l=performance.now()*.001;this._syncStoryActors(t,l,a,r),this.wangwuGateGroup&&(this.wangwuGateGroup.visible=!e.wangwuUnlocked);const c=new Set,h=e.getWorkerBagCapacity();for(const m of n.workers){c.add(m.id);let u=this.workerMeshes.get(m.id);if(!u){const b=Bo({shirt:"#4c7ca8",hat:"#e8bc3a",hasPick:!0,hasBag:!0}),M=new Me({color:"#58e06e"}),k=new it(new st(.18,.18,.18),M);k.position.y=2.08,b.group.add(k),this.root.add(b.group),u={model:b,badgeMat:M,initialized:!1,pos:{x:m.x,y:m.y,z:m.z}},this.workerMeshes.set(m.id,u)}const y=1-Math.exp(-16*t);u.initialized?(u.pos.x+=(m.x-u.pos.x)*y,u.pos.y+=(m.y-u.pos.y)*y,u.pos.z+=(m.z-u.pos.z)*y):(u.pos.x=m.x,u.pos.y=m.y,u.pos.z=m.z,u.initialized=!0);const v=Ti[m.toolId],x=!!v?.isMachine||m.state==="piloting";if(u.model.group.position.set(u.pos.x,u.pos.y+(v?.isMachine?.65:0),u.pos.z),u.model.group.rotation.y=m.yaw,v?.isMachine){if(u.machineType!==m.toolId){u.machineVisual&&ni(u.machineVisual.group);const b=this._buildMachineMesh({type:m.toolId,x:0,y:0,z:0,sizeX:1,sizeZ:1,hopperCapacity:100}),M=new Yt;b.group.position.set(0,0,0),b.group.rotation.y=Math.PI,b.group.scale.setScalar(.75),M.add(b.group),this.root.add(M),u.machineVisual={group:M,inner:b},u.machineType=m.toolId,u.pos.y=m.y}if(u.model.group.visible=!0,u.machineVisual.group.visible=!0,u.machineVisual.group.position.set(u.pos.x,u.pos.y,u.pos.z),u.machineVisual.group.rotation.y=m.yaw,u.model.group.position.set(u.pos.x,u.pos.y+.65,u.pos.z),u.machineVisual.inner.drillBit){const b=m.state==="mining"?12:2.5;m.toolId==="drill_rig"?u.machineVisual.inner.drillBit.rotation.y+=t*b:u.machineVisual.inner.drillBit.rotation.z+=t*b}u.machineVisual.inner.boom&&(u.machineVisual.inner.boom.rotation.x=m.state==="mining"?Math.sin(m.animPhase*1.4)*.16:0)}else u.model.group.visible=!0,u.machineVisual&&(ni(u.machineVisual.group),u.machineVisual=null,u.machineType=null),v&&u.model.headTool.material.color.set(v.color);u.model.toolGroup.visible=!x;const E=n.getWorkerBagCapacity?n.getWorkerBagCapacity(m):h,w=se(m.backpack)/Math.max(1,E);u.model.bagFill&&(u.model.bagFill.visible=w>.01&&!x,u.model.bagFill.scale.y=Math.max(.15,w),u.model.bagFill.position.y=.78+w*.2);const R=m.state==="walking_mine"||m.state==="returning_sell"?Math.sin(m.animPhase)*.62:0;u.model.leftLeg.rotation.x=x?-1.1:R,u.model.rightLeg.rotation.x=x?-1.1:-R,u.model.leftArm.rotation.x=x?-.7:-R*.6,x?u.model.rightArm.rotation.x=-.7:m.state==="mining"?u.model.rightArm.rotation.x=-1.15+Math.sin(m.animPhase)*.92:u.model.rightArm.rotation.x=R*.6,u.badgeMat.color.set(m.state==="returning_sell"?"#ffe066":m.state==="piloting"?"#6be0ff":m.state==="done"?"#cccccc":"#58e06e")}for(const[m,u]of this.workerMeshes)c.has(m)||(ni(u.model.group),u.machineVisual&&ni(u.machineVisual.group),this.workerMeshes.delete(m));const d=new Set;for(const m of i.stations.values()){d.add(m.id);let u=this.stationMeshes.get(m.id);u&&u.station!==m&&(ni(u.group),this.stationMeshes.delete(m.id),u=null),u||(u=this._buildStationMesh(m),this.stationMeshes.set(m.id,u));const y=i.getStationCapacity(m),v=i.getStationUsed(m)/Math.max(1,y);u.fill.visible=v>.01,u.fill.scale.y=Math.max(.15,v*1.15),u.fill.position.y=.5+v*.35,m.full?u.beaconMat.color.set(Math.sin(l*8)>0?"#ff4040":"#8a1414"):m.connected?u.beaconMat.color.set("#58e06e"):u.beaconMat.color.set("#f5c042")}for(const[m,u]of this.stationMeshes)d.has(m)||(ni(u.group),this.stationMeshes.delete(m));this.railRenderer.sync(i);const f=new Set;for(const m of i.minecarts){f.add(m.id);const u=m.tier??0;let y=this.cartMeshes.get(m.id);y&&y.tier!==u&&(ni(y.group),this.cartMeshes.delete(m.id),y=null),y||(y=this._buildCartMesh(u),this.cartMeshes.set(m.id,y));const v=i.getCartVisualPos(m),x=v.x,E=v.y+.08,w=v.z,S=v.yaw,R=1-Math.exp(-18*t);y.initialized?(y.group.position.x+=(x-y.group.position.x)*R,y.group.position.y+=(E-y.group.position.y)*R,y.group.position.z+=(w-y.group.position.z)*R):(y.group.position.set(x,E,w),y.initialized=!0),y.group.rotation.y=S;const b=i.getCartCapacity(m),M=se(m.cargo)/Math.max(1,b);if(y.cargoMesh.visible=M>.01,y.cargoMesh.scale.y=Math.max(.2,M),M>.01){let k="#9ca39b";for(let P=ge.length-1;P>=0;P--){const I=ge[P];if((m.cargo[I.id]||0)>0){k=I.color;break}}y.cargoMesh.material.color.set(k)}y.haloPivot&&(y.haloPivot.rotation.y=l*2.8),y.alertDot.visible=m.status==="blocked"}for(const[m,u]of this.cartMeshes)f.has(m)||(ni(u.group),this.cartMeshes.delete(m));const p=new Set,g=1-Math.exp(-16*t);for(const m of n.machines){p.add(m.id);let u=this.machineMeshes.get(m.id);u&&u.type!==m.type&&(ni(u.group),this.machineMeshes.delete(m.id),u=null),u||(u=this._buildMachineMesh(m),this.machineMeshes.set(m.id,u));const y=m.x+m.sizeX/2,v=m.y,x=m.z+m.sizeZ/2;if(u.group.position.x+=(y-u.group.position.x)*g,u.group.position.y+=(v-u.group.position.y)*g,u.group.position.z+=(x-u.group.position.z)*g,u.group.rotation.y=Oc[m.dir]??0,u.armPivot&&(u.armPivot.rotation.x=m.status==="working"?Math.sin(m.armAngle)*.34:-.15),u.armPivot2&&(u.armPivot2.rotation.x=m.status==="working"?Math.sin(m.armAngle+Math.PI)*.34:-.15),u.drillBit&&(u.drillBit.rotation.y=m.spinAngle,u.drillBit.position.y=m.status==="working"?Math.sin(m.armAngle*1.5)*.25:.2),u.cutterWheels?.length)for(let E=0;E<u.cutterWheels.length;E++)u.cutterWheels[E].rotation.z=(E%2===0?1:-1)*m.spinAngle*.85;u.coreHalo&&(u.coreHalo.rotation.y=l*2.4,u.coreHalo.position.y=3.85+Math.sin(l*3)*.14),u.beaconMat.color.set(m.status==="working"||m.status==="returning_work"||m.status==="seeking_rock"?"#58e06e":m.status==="hauling_sell"?"#ffe066":m.status==="hopper_full"?Math.sin(l*8)>0?"#ff4040":"#8a1414":m.status==="no_driver"?"#6bc5f2":"#f5c042")}for(const[m,u]of this.machineMeshes)p.has(m)||(ni(u.group),this.machineMeshes.delete(m));const _=new Set;if(s)for(const m of s.drops){_.add(m.id);let u=this.dropMeshes.get(m.id);if(!u){const v=me[m.resourceId],x=new Jt({color:v?.color??"#999999"}),E=new Yt,w=new it(this.dropBoxGeo,x);E.add(w);const S=new it(this.dropBoxGeo,x);S.position.set(.14,.08,-.1),E.add(S),this.root.add(E),u={group:E,c2:S,mat:x},this.dropMeshes.set(m.id,u)}u.c2.visible=m.count>1;const y=m.grounded?Math.sin(m.age*3+m.phase)*.06:0;u.group.position.set(m.x,m.y+y,m.z),u.group.rotation.y=m.age*1.8+m.phase}for(const[m,u]of this.dropMeshes)_.has(m)||(this.root.remove(u.group),u.mat.dispose(),this.dropMeshes.delete(m));for(let m=this.floatingTexts.length-1;m>=0;m--){const u=this.floatingTexts[m];u.life-=t,u.life<=0?(this.root.remove(u.sprite),u.tex.dispose(),u.mat.dispose(),this.floatingTexts.splice(m,1)):(u.sprite.position.y+=t*1.4,u.mat.opacity=Math.min(1,u.life/u.maxLife*1.5))}}dispose(){this.dropBoxGeo&&(this.railRenderer.dispose(),ni(this.root,this.dropBoxGeo),this.root.clear(),this.dropBoxGeo.dispose(),this.dropBoxGeo=null,this.chiefNpc=null,this.zhisouNpc=null,this.wangwuGateGroup=null,this.workerMeshes.clear(),this.stationMeshes.clear(),this.cartMeshes.clear(),this.machineMeshes.clear(),this.dropMeshes.clear(),this.floatingTexts.length=0)}}const Fc=[{dx:0,dz:-1,yaw:0},{dx:1,dz:0,yaw:-Math.PI/2},{dx:0,dz:1,yaw:Math.PI},{dx:-1,dz:0,yaw:Math.PI/2}];class p_{constructor(t){this.scene=t,this.group=new Yt,this.group.visible=!1,t.add(this.group),this.validMat=new Me({color:"#5de874",transparent:!0,opacity:.42,depthWrite:!1}),this.invalidMat=new Me({color:"#eb5757",transparent:!0,opacity:.45,depthWrite:!1}),this.reclaimMat=new Me({color:"#f2b84b",transparent:!0,opacity:.48,depthWrite:!1}),this.boxMesh=new it(new st(1,1,1),this.validMat),this.group.add(this.boxMesh);const e=new il(.28,.6,4);e.rotateX(-Math.PI/2),this.arrowMesh=new it(e,new Me({color:"#fff3a1",transparent:!0,opacity:.88})),this.group.add(this.arrowMesh);const i=new Oh(new st(1,1,1));this.workZone=new Fa(i,new Ur({color:"#ffdf6b",transparent:!0,opacity:.85})),this.workZone.visible=!1,t.add(this.workZone)}update(t){if(!t.active||!t.cursor){this.group.visible=!1,this.workZone.visible=!1;return}const e=t.cursor,i=t.getSpec(),[n,s]=i?.size??[1,1],r=t.selectedId==="reclaim",a=r?1.1:1.9;this.group.visible=!0,this.boxMesh.material=r?this.reclaimMat:e.valid?this.validMat:this.invalidMat,this.boxMesh.scale.set(n*.98,a,s*.98),this.boxMesh.position.set(e.x+n/2,e.y+a/2,e.z+s/2);const l=!r&&t.selectedId!=="drill_rig";if(this.arrowMesh.visible=l,l){const h=Fc[t.rotation];this.arrowMesh.position.set(e.x+n/2+h.dx*.5,e.y+a+.35,e.z+s/2+h.dz*.5),this.arrowMesh.rotation.y=h.yaw}const c=!!(i?.workWidth&&i?.workDepth&&!r);if(this.workZone.visible=c,c)if(t.selectedId==="drill_rig")this.workZone.scale.set(i.workWidth,i.workHeight,i.workDepth),this.workZone.position.set(e.x+n/2,e.y+i.workHeight/2,e.z+s/2);else{const h=Fc[t.rotation],d=i.workWidth,f=i.workHeight,p=i.workDepth,g=h.dx!==0?p:d,_=h.dz!==0?p:d,m=e.x+Math.floor(n/2)+.5+h.dx*(p/2+.5),u=e.z+Math.floor(s/2)+.5+h.dz*(p/2+.5);this.workZone.scale.set(g,f,_),this.workZone.position.set(m,e.y+f/2,u)}}dispose(){this.scene.remove(this.group,this.workZone),this.boxMesh.geometry.dispose(),this.arrowMesh.geometry.dispose(),this.arrowMesh.material.dispose(),this.workZone.geometry.dispose(),this.workZone.material.dispose(),this.validMat.dispose(),this.invalidMat.dispose(),this.reclaimMat.dispose()}}const Oo=.26,Hc=.2,Fo=.64,Ho=.5,gr=new li(.06,1.48,.4,"YXZ"),m_=.86,g_={dirt:"#92724d",stone:"#888c86",rail:"#9ea7b0",powered_rail:"#e5b83b",temp_sell:"#a67b42",minecart:"#6b7682"};class __{constructor({fov:t=68,tools:e=[]}={}){this.scene=new Nh,this.camera=new qe(t,1,.01,6),this.scene.add(new Hh("#ffffff","#b5afa2",1.25));const i=new Ha("#fff9ed",.72);i.position.set(-1.1,1.2,.9),this.scene.add(i);const n=new Ha("#e3eeff",.32);n.position.set(1,.35,.6),this.scene.add(n),this.rig=new Yt,this.scene.add(this.rig),this.toolDefs=new Map(e.map(s=>[s.id,s])),this.toolMeshes=new Map,this.ownedTextures=[],this.itemPivot=new Yt,this.itemPivot.rotation.copy(gr),this.rig.add(this.itemPivot),this.toolMount=new Yt,this.itemPivot.add(this.toolMount),this._createArm(),this._createBlock(),this.visible=!1,this.elapsed=0,this.swingTime=0,this.equipTime=0,this.walkPhase=0,this.heldKey=null,this.heldKind="tool",this.heldId="hand",this.blockColor=null,this.setItem("tool","hand")}_createArm(){this.arm=new Yt;const{skin:t,sleeve:e}=Qg();this.ownedTextures.push(t,e);const i=new Jt({map:t}),n=new Jt({map:e}),s=new it(new st(.14,.34,.14),i);s.position.set(0,-.02,0);const r=new it(new st(.148,.24,.148),n);r.position.set(0,-.29,0),this.arm.add(s,r),this.arm.rotation.set(-.78,.38,.62),this.arm.position.set(.05,-.03,.04),this.rig.add(this.arm)}_createBlock(){this.blockMat=new Jt({color:"#ffffff"}),this.blockMesh=new it(new st(.21,.21,.21),this.blockMat),this.blockMesh.position.set(.04,.06,-.04),this.blockMesh.rotation.set(.18,-.72,.08),this.blockMesh.visible=!1,this.rig.add(this.blockMesh)}_getToolMesh(t){const e=this.toolMeshes.get(t);if(e)return e;const i=this.toolDefs.get(t)??{id:t,color:"#b5894f"},s=Jg(i,{width:Ho,depthScale:t==="industrial_drill"?1.5:1});return s.position.set(.33999999999999997*Ho,(m_-.5)*Ho,0),s.userData.texture&&this.ownedTextures.push(s.userData.texture),this.toolMeshes.set(t,s),s}setItem(t,e){const i=`${t}:${e}`;if(i!==this.heldKey)if(this.heldKey=i,this.heldKind=t,this.heldId=e,this.equipTime=Hc,t==="tool"){const n=!e||e==="hand";for(const s of this.toolMeshes.values())s.visible=!1;if(this.blockMesh.visible=!1,n)this.arm.visible=!0,this.toolMount.visible=!1,this.itemPivot.visible=!1;else{this.arm.visible=!1,this.toolMount.visible=!0,this.itemPivot.visible=!0;const s=this._getToolMesh(e);s.visible=!0,this.toolMount.children[0]!==s&&(this.toolMount.clear(),this.toolMount.add(s))}}else{this.arm.visible=!1,this.toolMount.visible=!1,this.itemPivot.visible=!1,this.blockMesh.visible=!0;const n=g_[e]??"#999999";if(this.blockColor!==n){this.blockColor=n;const s=t_(n);this.ownedTextures.push(s),this.blockMat.map?.dispose(),this.blockMat.map=s,this.blockMat.needsUpdate=!0}}}swing(){this.swingTime<=0&&(this.swingTime=Oo)}debugSwing(t){this.swingTime=Oo*(1-t)}update(t,{active:e=!1,walking:i=!1,mining:n=!1,walkingPhase:s=0,aspect:r=1.6}={}){if(this.visible=e,this.rig.visible=e,!e){this.swingTime=0;return}this.elapsed+=t,this.walkPhase=s,this.swingTime=Math.max(0,this.swingTime-t),this.equipTime=Math.max(0,this.equipTime-t),n&&this.swingTime<=0&&this.swing();const a=this.swingTime>0?1-this.swingTime/Oo:0,l=a>0?Math.sin(Math.sqrt(a)*Math.PI):0,c=a>0?Math.sin(a*a*Math.PI):0,h=a>0?Math.sin(a*Math.PI):0,d=Fo*Math.tan(this.camera.fov*Math.PI/360),f=d*r,p=Math.min(1,Math.max(.68,r/1.45));this.rig.scale.setScalar(p);const g=this.heldKind==="tool"&&(!this.heldId||this.heldId==="hand"),_=this.heldKind==="tool"&&this.heldId==="industrial_drill",m=f*(r<1.2?.52:.56),u=-d*(g?.72:r<1.2?.78:.82),y=i?Math.sin(this.walkPhase)*.022:Math.sin(this.elapsed*1.6)*.004,v=i?Math.cos(this.walkPhase*.5)*.014:Math.sin(this.elapsed*1)*.0025,x=this.equipTime/Hc,E=x*x*.38,w=_&&n?Math.sin(this.elapsed*72)*.004:0,S=_&&n?Math.cos(this.elapsed*85)*.004:0;g?(this.rig.position.set(m-l*.2+v*.4,u+y-E+h*.08,-Fo-l*.14),this.rig.rotation.set(l*.55,-c*.32,l*.28)):(this.rig.position.set(m-l*.2+v*.35+w,u+y-E+Math.sin(Math.sqrt(a)*Math.PI*2)*.045+l*.02+S,-Fo-h*.12),this.rig.rotation.set(-l*.58,l*.24-c*.12,c*.16)),this.itemPivot.rotation.set(gr.x-x*.45,gr.y+l*.26,gr.z-l*.34),this.itemPivot.position.set(0,0,0)}resize(t){this.camera.aspect=t,this.camera.updateProjectionMatrix()}dispose(){for(const t of this.ownedTextures)t.dispose();for(const t of this.toolMeshes.values())t.traverse(e=>{e.geometry?.dispose(),e.material?.dispose?.()});this.arm.traverse(t=>{t.geometry?.dispose(),t.material?.dispose?.()}),this.blockMesh.geometry?.dispose(),this.blockMat?.dispose(),this.ownedTextures.length=0,this.toolMeshes.clear()}}const Gc=220,Go=68,x_=58,v_=520,y_=920;function M_(o,t=1){const e=Math.max(1,Number(t)||1);return Math.min(e,o==="low"?1.25:2)}class b_{constructor({canvas:t,world:e,registry:i,coarse:n=!1}){this.world=e,this.registry=i,this.coarse=n,this.quality="high",this.scene=new Nh,this.skyColor=new Ut("#8bb9f1"),this.scene.background=this.skyColor.clone(),this.scene.fog=new tl(this.skyColor.clone(),145,370),this.camera=new qe(Go,1,.05,520),this.camera.rotation.order="YXZ",this.markerVector=new O,this.renderer=new Pg({canvas:t,antialias:!0,alpha:!1,powerPreference:"high-performance"}),this.renderer.outputColorSpace=be,this.renderer.info.autoReset=!1,this.renderer.setClearColor(this.skyColor),this.renderer.toneMapping=Ri,this.maxAnisotropy=Math.min(4,this.renderer.capabilities.getMaxAnisotropy?.()||1),this.atlas=l_(i,{anisotropy:this.maxAnisotropy}),this.opaqueMat=No(this.atlas.texture),this.waterMat=No(this.atlas.texture,{transparent:!0,opacity:.72,side:oi}),this.emissiveMat=No(this.atlas.texture,{emissive:!0}),this.hemiLight=new Hh("#ffffff","#797f66",1.12),this.sunLight=new Ha("#fff7e2",.8),this.sunLight.position.set(-90,160,80),this.scene.add(this.hemiLight,this.sunLight),this.chunkGroups=new Map,this.dirtyQueue=new Map,this.chunkFrustum=new Vr,this.chunkViewProjection=new re,this.chunkBounds=new Ji,this.lastMeshTimeMs=0,this._createSky();const s=new Oh(new st(1.012,1.012,1.012));this.targetBox=new Fa(s,new Ur({color:"#181b14",transparent:!0,opacity:.85})),this.targetBox.visible=!1,this.scene.add(this.targetBox),this.aoeBoxes=Array.from({length:8},()=>{const r=new Fa(s,new Ur({color:"#ffe066",transparent:!0,opacity:.78}));return r.visible=!1,this.scene.add(r),r}),this.crackTextures=a_(),this.breakOverlay=new it(new st(1.008,1.008,1.008),new Me({map:this.crackTextures[0],transparent:!0,alphaTest:.05,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2})),this.breakOverlay.visible=!1,this.scene.add(this.breakOverlay),this._initParticlePool(),this._createHand(),this.entities=new f_(this.scene,e),this.buildPreview=new p_(this.scene),this.elapsed=0,this.walkTime=0,this.setQuality(this.quality)}_createSky(){this.clouds=new Yt;const t=new st(1,1,1),e=new Jt({color:"#ffffff",transparent:!0,opacity:.88,fog:!1});let i=81311;const n=()=>(i=Math.imul(i^i>>>15,1|i),i^=i+Math.imul(i^i>>>7,61|i),((i^i>>>14)>>>0)/4294967296);for(let s=0;s<30;s++){const r=new Yt,a=12+n()*18;for(let l=0;l<3;l++){const c=new it(t,e);c.scale.set(a*(.5+n()*.4),1.8+n()*1.6,6+n()*7),c.position.set(l*a*.3,n()*.6,(n()-.5)*6),r.add(c)}r.position.set(n()*340-40,88+n()*12,n()*340-40),this.clouds.add(r)}this.scene.add(this.clouds),this.sun=new it(new Ls(22,22),new Me({color:"#fff5c4",fog:!1,side:oi})),this.sun.position.set(-40,158,-120),this.sun.lookAt(128,25,128),this.scene.add(this.sun)}_createHand(){this.hand=new __({fov:Go,tools:As}),this.handScene=this.hand.scene,this.handCamera=this.hand.camera}setHeldVisual(t,e){this.hand.setItem(t,e)}swingHand(){this.hand.swing()}_updateHand(t,e,i,n){this.hand.update(t,{active:e,walking:i,mining:n,walkingPhase:this.walkTime,aspect:this.camera.aspect})}_initParticlePool(){this.particlePool=[],this.particleCursor=0;const t=new st(1,1,1);for(let e=0;e<Gc;e++){const i=new Jt({color:"#8a8e88"}),n=new it(t,i);n.visible=!1,this.scene.add(n),this.particlePool.push({mesh:n,mat:i,vx:0,vy:0,vz:0,size:.14,life:0,active:!1})}}setQuality(t){this.quality=t==="low"?"low":"high";const e=this.quality==="low"?1:this.maxAnisotropy;this.atlas?.texture&&this.atlas.texture.anisotropy!==e&&(this.atlas.texture.anisotropy=e,this.atlas.texture.needsUpdate=!0),this._syncAtmosphere(this._lastOverviewActive),this.resize()}_syncAtmosphere(t=!1){this._lastOverviewActive=!!t,this.clouds.visible=this.quality!=="low"&&!this._lastOverviewActive,this._lastOverviewActive?(this.scene.fog.near=this.quality==="low"?300:380,this.scene.fog.far=this.quality==="low"?760:900):(this.scene.fog.near=this.quality==="low"?85:145,this.scene.fog.far=this.quality==="low"?210:370)}getBlockIcon(t){return this.atlas.icons.get(t)??""}burst(t,e,i,n,s=9){const r=this.registry.get(n),a=r?.topColor??r?.color??"#8b8f89",l=this.quality==="low"?Math.max(3,Math.floor(s/2)):s;for(let c=0;c<l;c++){const h=this.particlePool[this.particleCursor];this.particleCursor=(this.particleCursor+1)%Gc,h.active=!0,h.life=.42+Math.random()*.32,h.size=.08+Math.random()*.07,h.vx=(Math.random()-.5)*3.8,h.vy=1.6+Math.random()*3.2,h.vz=(Math.random()-.5)*3.8,h.mat.color.set(a),h.mesh.position.set(t+.2+Math.random()*.6,e+.2+Math.random()*.6,i+.2+Math.random()*.6),h.mesh.scale.setScalar(h.size),h.mesh.visible=!0}}rebuildDirtyChunks({maxChunks:t=8,budgetMs:e=6}={}){for(const p of this.world.consumeDirtyChunks())this.dirtyQueue.set(p.key,p);if(this.dirtyQueue.size===0)return this.lastMeshTimeMs=0,!0;const i=performance.now();this.camera.updateMatrixWorld(),this.chunkViewProjection.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse),this.chunkFrustum.setFromProjectionMatrix(this.chunkViewProjection);const{chunkSize:n,sizeX:s,sizeY:r,sizeZ:a}=this.world,{x:l,z:c}=this.camera.position;let h=0;const d=[];for(const p of this.dirtyQueue.values()){const g=p.cx*n,_=p.cz*n,m=Math.min(s,g+n),u=Math.min(a,_+n);this.chunkBounds.min.set(g,0,_),this.chunkBounds.max.set(m,r,u);const y=this.chunkFrustum.intersectsBox(this.chunkBounds);y&&h++;const v=((g+m)/2-l)**2+((_+u)/2-c)**2;d.push({item:p,visible:y,distance:v})}d.sort((p,g)=>g.visible-p.visible||p.distance-g.distance);let f=0;for(const{item:{cx:p,cz:g,key:_}}of d){if(f>=t||f>0&&performance.now()-i>=e)break;this.dirtyQueue.delete(_),this._buildChunk(p,g,_),f++}return this.lastMeshTimeMs=performance.now()-i,f>=h}_buildChunk(t,e,i){const n=this.chunkGroups.get(i);if(n){for(const l of n.children)l.geometry.dispose();this.scene.remove(n),this.chunkGroups.delete(i)}const s=Gg(this.world,t,e,this.atlas.lookup),r=new Yt;r.position.set(s.originX,0,s.originZ);const a=[this.opaqueMat,this.waterMat,this.emissiveMat];s.buckets.forEach((l,c)=>{if(l.positions.length===0)return;const h=new He;h.setAttribute("position",new ve(l.positions,3)),h.setAttribute("normal",new ve(l.normals,3)),h.setAttribute("color",new ve(l.colors,3)),h.setAttribute("uv",new ve(l.uvs,2)),h.setAttribute("aTileRect",new ve(l.tileRects,4)),h.setIndex(l.indices),h.computeBoundingSphere();const d=new it(h,a[c]);c===1&&(d.renderOrder=1),r.add(d)}),this.scene.add(r),this.chunkGroups.set(i,r)}setMiningHighlight(t,e=[],i=0){if(this.targetBox.visible=!!t,this.breakOverlay.visible=!!(t&&i>.01),t){this.targetBox.position.set(t.x+.5,t.y+.5,t.z+.5),this.breakOverlay.position.copy(this.targetBox.position);const n=Math.min(9,Math.max(0,Math.floor(i*10)));this.breakOverlay.material.map=this.crackTextures[n]}for(let n=0;n<this.aoeBoxes.length;n++){const s=e[n+1];this.aoeBoxes[n].visible=!!s,s&&this.aoeBoxes[n].position.set(s.x+.5,s.y+.5,s.z+.5)}}update(t,{mode:e="play",storyCamera:i,overviewCamera:n=null,storyBeat:s=null,player:r,economy:a,logistics:l,workerMachine:c,buildSystem:h,drops:d,mining:f=!1,activeSlot:p=null}){this.elapsed+=t;for(const x of this.clouds.children)x.position.x+=t*.55,x.position.x>300&&(x.position.x=-40);const g=e==="play"&&!!n;g!==!!this._lastOverviewActive&&this._syncAtmosphere(g),e==="play"&&!g&&r.walking?this.walkTime+=t*9.5:this.walkTime=0;const m=Math.min(42,Math.max(0,1-this.camera.aspect)*75),u=i?.wide??(g?n.wide??.78:0),y=(g?x_:Go)+m*u,v=g?y_:v_;if((this.camera.fov!==y||this.camera.far!==v)&&(this.camera.fov=y,this.camera.far=v,this.camera.updateProjectionMatrix()),e==="title"){const x=this.elapsed*.09,E=128,w=94;this.camera.position.set(E+Math.sin(x)*104,66+Math.sin(this.elapsed*.18)*4,w+Math.cos(x)*96+32),this.camera.lookAt(E,32,w-24),this._updateHand(t,!1,!1,!1)}else if(i)this.camera.position.set(...i.position),this.camera.lookAt(...i.lookAt),this._updateHand(t,!1,!1,!1);else if(g)this.camera.position.set(...n.position),this.camera.lookAt(...n.lookAt),this._updateHand(t,!1,!1,!1);else{const x=r.walking&&r.grounded?Math.sin(this.walkTime)*.036:0;this.camera.position.set(r.x,r.y+sh+x,r.z),this.camera.rotation.set(r.pitch,r.yaw,0,"YXZ"),p?.kind==="tool"?this.setHeldVisual("tool",a.toolId):p&&this.setHeldVisual(p.kind,p.resourceId??p.materialId),this._updateHand(t,!0,r.walking&&r.grounded,f)}this.entities.sync(t,{economy:a,logistics:l,workerMachine:c,drops:d,player:r,storyBeat:s}),this.buildPreview.update(h);for(const x of this.particlePool)if(x.active){if(x.life-=t,x.life<=0){x.active=!1,x.mesh.visible=!1;continue}x.vy-=13*t,x.mesh.position.x+=x.vx*t,x.mesh.position.y+=x.vy*t,x.mesh.position.z+=x.vz*t,x.mesh.rotation.x+=t*5,x.mesh.rotation.z+=t*4,x.mesh.scale.setScalar(x.size*Math.min(1,x.life*3.5))}this.waterMat.opacity=.7+Math.sin(this.elapsed*.9)*.03}getRenderStats(){return{drawCalls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles,dirtyQueue:this.dirtyQueue.size,lastMeshTimeMs:Number(this.lastMeshTimeMs.toFixed(2)),pixelRatio:Number(this.renderer.getPixelRatio().toFixed(2)),renderWidth:this.renderer.domElement.width,renderHeight:this.renderer.domElement.height}}projectMarker({x:t,y:e,z:i},{maxX:n=.82}={}){const s=this.markerVector.set(t,e,i).project(this.camera);return s.z<-1||s.z>1||Math.abs(s.x)>n||Math.abs(s.y)>.72?null:{x:(s.x+1)*50,y:(1-s.y)*50}}render(){this.renderer.info.reset(),this.renderer.render(this.scene,this.camera),this.hand.visible&&(this.renderer.autoClear=!1,this.renderer.clearDepth(),this.renderer.render(this.handScene,this.handCamera),this.renderer.autoClear=!0)}resize(){const t=this.renderer.domElement,e=t.clientWidth||window.innerWidth,i=t.clientHeight||window.innerHeight;this.renderer.setPixelRatio(M_(this.quality,window.devicePixelRatio||1)),this.renderer.setSize(e,i,!1),this.camera.aspect=e/Math.max(1,i),this.camera.updateProjectionMatrix(),this.hand.resize(this.camera.aspect)}setWorld(t){this._clearChunks(),this.world=t,this.entities.world=t}_clearChunks(){for(const t of this.chunkGroups.values()){for(const e of t.children)e.geometry.dispose();this.scene.remove(t)}this.chunkGroups.clear(),this.dirtyQueue.clear()}dispose(){this._clearChunks(),this.entities.dispose(),this.buildPreview.dispose(),this.atlas.texture.dispose(),this.hand.dispose(),this.opaqueMat.dispose(),this.waterMat.dispose(),this.emissiveMat.dispose();for(const t of this.crackTextures)t.dispose();this.renderer.dispose()}}const Vo=280,S_=220,w_=12;class T_{constructor({canvas:t,callbacks:e={}}){this.canvas=t,this.callbacks=e,this.active=!1,this.keys=new Set,this.moveX=0,this.moveZ=0,this.jump=!1,this.sprint=!1,this.mouseMine=!1,this.mouseHoldTimer=null,this.mouseTapPending=!1,this.look={x:0,y:0},this.touchMove={x:0,z:0},this.touchHeld={jump:new Set,mine:new Set},this.lookPointer=null,this.lookGesture=null,this.actionPresses=new Map,this.joystickPointer=null,this.lastLook={x:0,y:0},this.hadLock=!1,this.overviewPointer=null,this.overviewTouches=new Map,this.overviewPinchDist=0,this.overviewRotate=0,this.pointerQuery=window.matchMedia("(pointer:coarse)"),this.joystickEl=document.getElementById("joystick"),this.knobEl=document.getElementById("joystick-knob"),this.actionBtn=document.getElementById("touch-action"),this.listeners=[],this._bind()}get isCoarse(){return this.pointerQuery.matches}get isMiningHeld(){return this.mouseMine||this.touchHeld.mine.size>0||this.keys.has("KeyJ")}_on(t,e,i,n){t&&(t.addEventListener(e,i,n),this.listeners.push(()=>t.removeEventListener(e,i,n)))}_bind(){this._on(document,"keydown",r=>{if(!this.active||/^(INPUT|TEXTAREA|SELECT)$/.test(r.target?.tagName))return;["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","ShiftLeft","ShiftRight","KeyE","KeyB","KeyR","KeyQ","KeyU","KeyJ","KeyV","Equal","Minus","NumpadAdd","NumpadSubtract","Digit1","Digit2","Digit3","Digit4","Digit5","Escape"].includes(r.code)&&r.preventDefault(),this.keys.add(r.code),this.callbacks.onUserGesture?.();const l=!!this.callbacks.isOverviewMode?.();r.repeat||(r.code==="Escape"?this.callbacks.onEscape?.():r.code==="KeyV"?this.callbacks.onToggleOverview?.():l?r.code==="Equal"||r.code==="NumpadAdd"?this.callbacks.onOverviewZoom?.(-1):(r.code==="Minus"||r.code==="NumpadSubtract")&&this.callbacks.onOverviewZoom?.(1):r.code==="KeyE"?this.callbacks.onInteract?.():r.code==="KeyB"?this.callbacks.onToggleBuild?.():r.code==="KeyR"?this.callbacks.onRotateBuild?.():r.code==="KeyQ"?this.callbacks.onDropItem?.():r.code==="KeyU"?this.callbacks.onOpenHub?.():/^Digit[1-5]$/.test(r.code)&&this.callbacks.onSelectHotbar?.(Number(r.code.slice(-1))-1)),this._syncMovement()}),this._on(document,"keyup",r=>{this.keys.delete(r.code),this._syncMovement()}),this._on(window,"blur",()=>this.reset()),this._on(document,"visibilitychange",()=>{document.hidden&&this.active&&this.reset()}),this._on(document,"pointerlockchange",()=>{const r=document.pointerLockElement===this.canvas;if(r&&!this.active){this.exitPointerLock(),this.hadLock=!1;return}this.hadLock&&!r&&this.active&&(this.mouseMine=!1,this.mouseHoldTimer&&(clearTimeout(this.mouseHoldTimer),this.mouseHoldTimer=null),this.mouseTapPending=!1),this.hadLock=r,this.callbacks.onPointerLockChange?.(r)}),this._on(document,"mousemove",r=>{!this.active||document.pointerLockElement!==this.canvas||(this.look.x+=r.movementX*.0022,this.look.y+=r.movementY*.0022)}),this._on(this.canvas,"contextmenu",r=>r.preventDefault()),this._on(this.canvas,"wheel",r=>{!this.active||r.deltaY===0||(r.preventDefault(),this.callbacks.isOverviewMode?.()?this.callbacks.onOverviewZoom?.(r.deltaY>0?1:-1):this.callbacks.onCycleHotbar?.(r.deltaY>0?1:-1))},{passive:!1});const t=r=>{if(this.active){if(r.preventDefault(),this.callbacks.onUserGesture?.(),this.callbacks.isOverviewMode?.()){if(r.pointerType==="touch"){if(this.overviewTouches.set(r.pointerId,{x:r.clientX,y:r.clientY}),this.overviewTouches.size===2){const a=[...this.overviewTouches.values()];this.overviewPinchDist=Math.hypot(a[1].x-a[0].x,a[1].y-a[0].y)}}else this.overviewPointer={pointerId:r.pointerId,button:r.button,lastX:r.clientX,lastY:r.clientY};r.currentTarget.setPointerCapture?.(r.pointerId);return}if(r.pointerType==="touch"){if(this.lookPointer!==null)return;this.lookPointer=r.pointerId,this.lastLook={x:r.clientX,y:r.clientY},this.lookGesture?.timer&&clearTimeout(this.lookGesture.timer);const a={pointerId:r.pointerId,startX:r.clientX,startY:r.clientY,startTime:performance.now(),moved:!1,mining:!1,timer:null};a.timer=setTimeout(()=>{a.timer=null,!(!this.active||this.lookGesture!==a||a.moved||this.callbacks.isBuildMode?.())&&(a.mining=!0,this.touchHeld.mine.add(a.pointerId))},Vo),this.lookGesture=a,r.currentTarget.setPointerCapture?.(r.pointerId);return}r.button===0?this.callbacks.isBuildMode?.()?this.callbacks.onBuildConfirm?.():this.callbacks.canTouchTapAction?.()?(this.mouseHoldTimer&&clearTimeout(this.mouseHoldTimer),this.mouseTapPending=!0,this.mouseHoldTimer=setTimeout(()=>{this.mouseHoldTimer=null,this.mouseTapPending=!1,this.active&&!this.callbacks.isBuildMode?.()&&(this.mouseMine=!0)},Vo)):this.mouseMine=!0:r.button===2&&this.callbacks.isBuildMode?.()&&this.callbacks.onRotateBuild?.(),document.pointerLockElement!==this.canvas&&(this.lookPointer=r.pointerId,this.lastLook={x:r.clientX,y:r.clientY},r.currentTarget.setPointerCapture?.(r.pointerId),this.requestPointerLock())}};this._on(this.canvas,"pointerdown",t);const e=document.getElementById("touch-look");e&&this._on(e,"pointerdown",t);const i=r=>{this._endLookGesture(r.pointerId,!1),r.pointerId===this.lookPointer&&(this.lookPointer=null),this.overviewPointer?.pointerId===r.pointerId&&(this.overviewPointer=null),this.overviewTouches.delete(r.pointerId)&&(this.overviewPinchDist=0)};this._on(this.canvas,"lostpointercapture",i),e&&this._on(e,"lostpointercapture",i),this._on(window,"pointermove",r=>{if(!this.active)return;if(this.callbacks.isOverviewMode?.()){if(r.pointerType==="touch"&&this.overviewTouches.has(r.pointerId)){const c=this.overviewTouches.get(r.pointerId),h=r.clientX-c.x,d=r.clientY-c.y;if(this.overviewTouches.set(r.pointerId,{x:r.clientX,y:r.clientY}),this.overviewTouches.size===1)this.callbacks.onOverviewPan?.(h,d);else if(this.overviewTouches.size>=2){const f=[...this.overviewTouches.values()],p=Math.hypot(f[1].x-f[0].x,f[1].y-f[0].y);this.overviewPinchDist>8&&p>8&&this.callbacks.onOverviewPinch?.(this.overviewPinchDist/p),this.overviewPinchDist=p}return}if(this.overviewPointer&&r.pointerId===this.overviewPointer.pointerId){const c=r.clientX-this.overviewPointer.lastX,h=r.clientY-this.overviewPointer.lastY;this.overviewPointer.lastX=r.clientX,this.overviewPointer.lastY=r.clientY,this.overviewPointer.button===2||this.overviewPointer.button===1?this.callbacks.onOverviewOrbit?.(c,h):this.callbacks.onOverviewPan?.(c,h);return}return}if(r.pointerId===this.joystickPointer){this._moveJoystick(r);return}if(r.pointerId!==this.lookPointer||document.pointerLockElement===this.canvas)return;const a=this.lookGesture;a&&r.pointerId===a.pointerId&&!a.moved&&Math.hypot(r.clientX-a.startX,r.clientY-a.startY)>=w_&&(a.moved=!0,a.timer&&(clearTimeout(a.timer),a.timer=null));const l=r.pointerType==="touch"?.0044:.0026;this.look.x+=(r.clientX-this.lastLook.x)*l,this.look.y+=(r.clientY-this.lastLook.y)*l,this.lastLook={x:r.clientX,y:r.clientY}},{passive:!1});const n=r=>{this._endLookGesture(r.pointerId,r.type==="pointerup"),this._endActionPress(r.pointerId,!1),r.pointerId===this.lookPointer&&(this.lookPointer=null),this.overviewPointer?.pointerId===r.pointerId&&(this.overviewPointer=null),this.overviewTouches.delete(r.pointerId)&&(this.overviewPinchDist=0),r.pointerId===this.joystickPointer&&(this.joystickPointer=null,this.touchMove={x:0,z:0},this.knobEl&&(this.knobEl.style.transform="translate(0px, 0px)"));for(const a of Object.values(this.touchHeld))a.delete(r.pointerId);if(r.pointerType!=="touch"&&(r.button===0||r.type==="pointercancel")){this.mouseHoldTimer&&(clearTimeout(this.mouseHoldTimer),this.mouseHoldTimer=null);const a=this.mouseTapPending&&r.type==="pointerup"&&this.active;this.mouseTapPending=!1,this.mouseMine=!1,a&&this.callbacks.onTouchTapAction?.()}this._syncMovement()};if(this._on(window,"pointerup",n),this._on(window,"pointercancel",n),this.joystickEl&&(this._on(this.joystickEl,"pointerdown",r=>{!this.active||this.joystickPointer!==null||(r.preventDefault(),r.stopPropagation(),this.callbacks.onUserGesture?.(),this.joystickPointer=r.pointerId,this.joystickEl.setPointerCapture?.(r.pointerId),this._moveJoystick(r))}),this._on(this.joystickEl,"lostpointercapture",r=>{r.pointerId===this.joystickPointer&&(this.joystickPointer=null,this.touchMove={x:0,z:0},this.knobEl&&(this.knobEl.style.transform="translate(0px, 0px)"),this._syncMovement())})),this.actionBtn){this._on(this.actionBtn,"contextmenu",a=>a.preventDefault()),this._on(this.actionBtn,"pointerdown",a=>{if(!this.active)return;a.preventDefault(),a.stopPropagation(),this.callbacks.onUserGesture?.(),this._endActionPress(a.pointerId,!1);const l={timer:null,mining:!1};this.callbacks.isBuildMode?.()||(this.callbacks.canTouchTapAction?.()?l.timer=setTimeout(()=>{l.timer=null,!(!this.active||this.actionPresses.get(a.pointerId)!==l)&&(l.mining=!0,this.touchHeld.mine.add(a.pointerId))},S_):(l.mining=!0,this.touchHeld.mine.add(a.pointerId))),this.actionPresses.set(a.pointerId,l),this.actionBtn.setPointerCapture?.(a.pointerId),this.actionBtn.classList.add("pressed")});const r=a=>this._endActionPress(a.pointerId,a.type==="pointerup");this._on(this.actionBtn,"pointerup",r),this._on(this.actionBtn,"pointercancel",r),this._on(this.actionBtn,"lostpointercapture",r)}const s=document.getElementById("touch-jump");if(s){this._on(s,"contextmenu",a=>a.preventDefault()),this._on(s,"pointerdown",a=>{this.active&&(a.preventDefault(),a.stopPropagation(),this.callbacks.onUserGesture?.(),this.touchHeld.jump.add(a.pointerId),s.setPointerCapture?.(a.pointerId),s.classList.add("pressed"),this._syncMovement())});const r=a=>{this.touchHeld.jump.delete(a.pointerId),s.classList.toggle("pressed",this.touchHeld.jump.size>0),this._syncMovement()};this._on(s,"pointerup",r),this._on(s,"pointercancel",r),this._on(s,"lostpointercapture",r)}}_endLookGesture(t,e){const i=this.lookGesture;!i||i.pointerId!==t||(i.timer&&clearTimeout(i.timer),this.touchHeld.mine.delete(t),this.lookGesture=null,e&&this.active&&!i.moved&&!i.mining&&performance.now()-i.startTime<Vo&&this.callbacks.onTouchTapAction?.())}_endActionPress(t,e){const i=this.actionPresses.get(t);i&&(this.actionPresses.delete(t),i.timer&&clearTimeout(i.timer),this.touchHeld.mine.delete(t),this.actionBtn?.classList.toggle("pressed",this.actionPresses.size>0),e&&this.active&&!i.mining&&this.callbacks.onTouchTapAction?.())}_moveJoystick(t){const e=this.joystickEl.getBoundingClientRect(),i=Math.max(20,Math.min(e.width,e.height)*.34),n=t.clientX-(e.left+e.width/2),s=t.clientY-(e.top+e.height/2),r=Math.hypot(n,s),a=r>i?i/r:1;this.touchMove.x=n*a/i,this.touchMove.z=-s*a/i,r<i*.12&&(this.touchMove={x:0,z:0}),this.knobEl&&(this.knobEl.style.transform=`translate(${n*a}px, ${s*a}px)`),this._syncMovement()}_syncMovement(){const t=(...e)=>e.some(i=>this.keys.has(i));this.moveX=Math.max(-1,Math.min(1,(t("KeyD","ArrowRight")?1:0)-(t("KeyA","ArrowLeft")?1:0)+this.touchMove.x)),this.moveZ=Math.max(-1,Math.min(1,(t("KeyW","ArrowUp")?1:0)-(t("KeyS","ArrowDown")?1:0)+this.touchMove.z)),this.jump=t("Space")||this.touchHeld.jump.size>0,this.sprint=t("ShiftLeft","ShiftRight"),this.overviewRotate=(t("KeyE")?1:0)-(t("KeyQ")?1:0)}requestPointerLock(){if(!(!this.active||this.isCoarse||!this.canvas.requestPointerLock||document.pointerLockElement===this.canvas))try{this.canvas.requestPointerLock()?.catch(()=>{})}catch{}}exitPointerLock(){if(document.pointerLockElement)try{document.exitPointerLock?.()}catch{}}setActive(t,{lock:e=!1}={}){this.active=!!t,this.reset(),this.active&&e?this.requestPointerLock():this.active||this.exitPointerLock()}consumeLook(){const t={x:this.look.x,y:this.look.y};return this.look.x=0,this.look.y=0,t}reset(){if(this.lookPointer!==null)try{this.canvas.releasePointerCapture?.(this.lookPointer)}catch{}this.keys.clear(),this.moveX=this.moveZ=0,this.jump=!1,this.sprint=!1,this.mouseMine=!1,this.mouseHoldTimer=null,this.mouseTapPending=!1,this.look={x:0,y:0},this.touchMove={x:0,z:0},this.lookPointer=null,this.overviewPointer=null,this.overviewTouches.clear(),this.overviewPinchDist=0,this.overviewRotate=0,this.lookGesture?.timer&&clearTimeout(this.lookGesture.timer),this.lookGesture=null;for(const t of this.actionPresses.values())clearTimeout(t.timer);this.actionPresses.clear(),this.joystickPointer=null;for(const t of Object.values(this.touchHeld))t.clear();this.knobEl&&(this.knobEl.style.transform="translate(0px, 0px)");for(const t of["action","jump"])document.getElementById(`touch-${t}`)?.classList.remove("pressed")}dispose(){this.setActive(!1);for(const t of this.listeners)t();this.listeners.length=0}}const E_=90,wi=60/E_/4,Fr=16,A_=wi*Fr,R_=.25,C_=32,Vc=C_*Fr,Gn=o=>440*2**((o-69)/12),k_={C:{bass:48,fifth:55,pad:[48,55,64],arp:[60,64,67,72,67,64]},Am7:{bass:45,fifth:52,pad:[45,52,60],arp:[57,60,64,67,64,60]},Fmaj9:{bass:41,fifth:48,pad:[48,57,64],arp:[57,60,64,69,64,60]},G6:{bass:43,fifth:50,pad:[50,55,64],arp:[55,62,64,67,64,62]},Em7:{bass:40,fifth:47,pad:[52,55,62],arp:[55,62,64,67,64,62]},Dm7:{bass:50,fifth:57,pad:[50,57,60],arp:[57,60,62,69,62,60]}},Wc=["C","Am7","Fmaj9","G6","C","Em7","Dm7","G6","C","Am7","Fmaj9","G6","C","Em7","Dm7","C","Fmaj9","G6","Em7","Am7","Dm7","G6","C","G6","Am7","Em7","Fmaj9","C","Dm7","Em7","G6","C"],P_={0:[[0,76,4,.92],[4,79,2,.84],[6,81,2,.88],[8,79,4,.9],[12,76,4,.82]],1:[[0,74,4,.85],[4,72,4,.82],[8,74,6,.88,72],[14,76,2,.75]],2:[[0,79,4,.92],[4,81,2,.86],[6,84,2,.94],[8,81,4,.88],[12,79,4,.84]],3:[[0,76,2,.84],[2,74,2,.78],[4,76,4,.86],[8,74,8,.8]],4:[[0,76,4,.92],[4,79,2,.86],[6,81,2,.9],[8,84,4,.96,81],[12,81,4,.86]],5:[[0,79,4,.9],[4,76,4,.84],[8,74,4,.82],[12,76,4,.84]],6:[[0,72,2,.82],[2,74,2,.8],[4,76,4,.88],[8,79,4,.9],[12,76,2,.82],[14,74,2,.76]],7:[[0,74,8,.84],[10,79,3,.62],[13,81,3,.66]],8:[[0,76,3,.94],[3,79,1,.74],[4,79,2,.88],[6,81,2,.9],[8,79,4,.92],[12,76,2,.84],[14,79,2,.78]],9:[[0,74,4,.88],[4,72,2,.82],[6,69,2,.78],[8,72,6,.88,69],[14,74,2,.76]],10:[[0,79,4,.94],[4,81,2,.88],[6,84,2,.96],[8,86,4,.95,84],[12,84,2,.88],[14,81,2,.82]],11:[[0,79,4,.9],[4,76,4,.84],[8,74,8,.82]],12:[[0,76,4,.94],[4,79,2,.88],[6,81,2,.92],[8,84,4,.98,81],[12,81,2,.86],[14,79,2,.82]],13:[[0,79,4,.9],[4,76,2,.84],[6,74,2,.8],[8,76,4,.88],[12,79,4,.84]],14:[[0,72,2,.84],[2,74,2,.82],[4,76,4,.9],[8,74,4,.86],[12,72,4,.84]],15:[[0,72,10,.9],[12,76,2,.68],[14,79,2,.72]],16:[[0,69,4,.56],[8,72,4,.58]],17:[[0,67,4,.56],[8,74,4,.58]],18:[[0,67,4,.56],[8,76,4,.6]],19:[[0,69,4,.56],[10,72,3,.52],[13,76,3,.55]],20:[[0,69,4,.56],[8,74,4,.58]],21:[[0,67,4,.56],[8,79,4,.6]],22:[[0,72,4,.58],[8,76,4,.6]],23:[[0,74,6,.56],[10,79,3,.58],[13,76,3,.54]],24:[[0,76,4,.86],[4,79,4,.84],[8,81,6,.88,79]],25:[[8,79,4,.78],[12,76,4,.74]],26:[[0,74,4,.84],[4,76,2,.8],[6,79,2,.84],[8,81,6,.88]],27:[[8,79,4,.8],[12,76,4,.76]],28:[[0,74,4,.82],[4,72,4,.78],[8,74,4,.8],[12,76,4,.78]],29:[[0,79,6,.82],[6,76,2,.74],[8,74,6,.78]],30:[[0,74,4,.76],[4,76,4,.74],[8,79,4,.76],[12,74,4,.7]],31:[[0,72,12,.82],[12,79,4,.52]]},I_={11:[[8,79,4,.62],[12,81,4,.58]],15:[[6,79,4,.6],[10,84,6,.64]],16:[[0,81,6,.84],[6,84,2,.78],[8,86,4,.88],[12,84,4,.82]],17:[[0,81,4,.82],[4,79,4,.78],[8,76,8,.76]],18:[[0,79,6,.82],[6,81,2,.78],[8,84,4,.86],[12,81,4,.8]],19:[[0,79,4,.8],[4,76,4,.76],[8,74,7,.74]],20:[[0,72,4,.76],[4,74,4,.8],[8,76,4,.84],[12,79,4,.86]],21:[[0,81,6,.88],[6,79,2,.8],[8,76,4,.82],[12,74,4,.76]],22:[[0,76,6,.84],[6,79,2,.8],[8,81,4,.86],[12,79,4,.8]],23:[[0,76,4,.78],[4,74,10,.72]],25:[[0,84,4,.74],[4,81,4,.7]],27:[[0,84,4,.76],[4,86,4,.74]],30:[[4,81,4,.62],[8,79,6,.6]],31:[[0,84,10,.56]]},L_=[{pos:2,idx:1,vel:.48,pan:-.26},{pos:4,idx:2,vel:.56,pan:.22},{pos:6,idx:3,vel:.46,pan:-.18},{pos:10,idx:4,vel:.5,pan:.26},{pos:12,idx:2,vel:.54,pan:-.22},{pos:14,idx:5,vel:.44,pan:.18}];class D_{constructor(t,e){this.context=t,this.output=e,this.playing=!1,this.timer=null,this.voices=new Set,this.step=0,this.nextStepTime=0,this._noiseBuffer=null,this._setupBus()}_setupBus(){const t=this.context;if(this.musicBus=t.createGain(),this.musicBus.gain.value=1e-4,this.masterFilter=t.createBiquadFilter(),this.masterFilter.type="lowpass",this.masterFilter.frequency.value=3900,this.masterFilter.Q.value=.5,this.dryBus=t.createGain(),this.dryBus.gain.value=.92,this.dryBus.connect(this.masterFilter),typeof t.createDynamicsCompressor=="function"?(this.compressor=t.createDynamicsCompressor(),this.compressor.threshold.value=-16,this.compressor.knee.value=18,this.compressor.ratio.value=2.5,this.compressor.attack.value=.02,this.compressor.release.value=.22,this.masterFilter.connect(this.compressor),this.compressor.connect(this.musicBus)):this.masterFilter.connect(this.musicBus),this.musicBus.connect(this.output),this._noiseBuffer=this._createNoiseBuffer(1),this.reverbSend=t.createGain(),this.reverbSend.gain.value=.3,typeof t.createConvolver=="function"&&typeof t.createBuffer=="function"){const e=t.createConvolver();e.buffer=this._createReverbIR(2.1,2.8);const i=t.createBiquadFilter();i.type="highpass",i.frequency.value=190;const n=t.createBiquadFilter();if(n.type="lowpass",n.frequency.value=2300,typeof t.createDelay=="function"){const s=t.createDelay(.1);s.delayTime.value=.024,this.reverbSend.connect(s),s.connect(e)}else this.reverbSend.connect(e);e.connect(i),i.connect(n),n.connect(this.musicBus)}else this.reverbSend.connect(this.musicBus);if(this.delaySend=t.createGain(),this.delaySend.gain.value=.18,typeof t.createDelay=="function"){const e=t.createDelay(1);e.delayTime.value=wi*3;const i=t.createGain();i.gain.value=.24;const n=t.createBiquadFilter();n.type="lowpass",n.frequency.value=1750,this.delaySend.connect(e),e.connect(n),n.connect(i),i.connect(e),n.connect(this.musicBus)}}_createNoiseBuffer(t){if(typeof this.context.createBuffer!="function")return null;const e=this.context.sampleRate||44100,i=Math.max(1,Math.floor(e*t)),n=this.context.createBuffer(1,i,e),s=n.getChannelData(0);let r=5351363;for(let a=0;a<i;a++)r=r*1664525+1013904223>>>0,s[a]=r/4294967295*2-1;return n}_createReverbIR(t,e){const i=this.context.sampleRate||44100,n=Math.max(1,Math.floor(i*t)),s=this.context.createBuffer(2,n,i);let r=2654435769;for(let a=0;a<2;a++){const l=s.getChannelData(a);let c=0;for(let h=0;h<n;h++){r=r*1664525+1013904223>>>0;const d=r/4294967295*2-1,f=h/n,p=.28+.52*f;c=c*p+d*(1-p);const g=Math.min(1,h/(i*.018));l[h]=c*g*Math.pow(1-f,e)}}return s}start(){if(this.playing||this.context.state==="closed")return;this.playing=!0;const t=this.context.currentTime;this.musicBus.gain.cancelScheduledValues(t),this.musicBus.gain.setValueAtTime(Math.max(1e-4,this.musicBus.gain.value),t),this.musicBus.gain.linearRampToValueAtTime(.88,t+.25),this.nextStepTime=t+.06,this._schedule(),this.timer=setInterval(()=>this._schedule(),90)}stop(){this.playing=!1,this.timer!==null&&clearInterval(this.timer),this.timer=null;const t=this.context.currentTime;this.musicBus&&(this.context.state==="running"?(this.musicBus.gain.cancelScheduledValues(t),this.musicBus.gain.setValueAtTime(Math.max(1e-4,this.musicBus.gain.value),t),this.musicBus.gain.exponentialRampToValueAtTime(1e-4,t+.045)):this.musicBus.gain.value=1e-4);for(const e of this.voices)this._stopVoice(e,t);this.voices.clear()}_stopVoice(t,e){const{sources:i,nodes:n,envelope:s,startTime:r}=t;if(this.context.state==="running"&&r<=e&&s){s.gain.cancelScheduledValues(e),s.gain.setValueAtTime(Math.max(1e-4,s.gain.value),e),s.gain.exponentialRampToValueAtTime(1e-4,e+.035);for(const a of i)try{a.stop(e+.045)}catch{}}else{for(const a of i){a.onended=null;try{a.stop(e)}catch{}}for(const a of n)try{a.disconnect()}catch{}}}_registerVoice(t,e,i,n){const s={sources:t,nodes:e,envelope:i,startTime:n};this.voices.add(s);let r=t.length;const a=()=>{if(r-=1,!(r>0)){for(const l of e)try{l.disconnect()}catch{}this.voices.delete(s)}};for(const l of t)l.onended=a;return s}_createPanNode(t){if(typeof this.context.createStereoPanner=="function"){const e=this.context.createStereoPanner();return e.pan.value=Math.max(-1,Math.min(1,t)),e}return null}_schedule(){if(!this.playing||this.context.state!=="running")return;const t=this.context.currentTime;if(this.nextStepTime<t){const e=Math.ceil((t-this.nextStepTime)/wi);this.step=(this.step+e)%Vc,this.nextStepTime+=e*wi}for(;this.nextStepTime<t+R_;)this._playStep(this.step,this.nextStepTime),this.step=(this.step+1)%Vc,this.nextStepTime+=wi}_playStep(t,e){const i=Math.floor(t/Fr),n=t%Fr,s=Wc[i%Wc.length],r=k_[s],a=Math.floor(i/8),l=(t*17+i*31)%9*.001;if(n===0){const d=a===2?.032:a===1?.026:.021;r.pad.forEach((f,p)=>{this._playPad(f,e+p*.04,A_+.5,d,(p-1)*.25)})}if(n===0)this._playBass(r.bass,e,wi*7.5,.145);else if(n===8&&i!==31){const d=i%2===0?r.fifth:r.bass+12;this._playBass(d,e+l,wi*6.5,.105)}if(i!==31||n<=6){for(const d of L_)if(d.pos===n){const f=r.arp[d.idx%r.arp.length],p=a===2?.95:a===3&&i>=28?.72:.85;this._playArp(f,e+l,1.05,.078*d.vel*p,d.pan)}}const c=P_[i];if(c){for(const d of c)if(d[0]===n){const[,f,p,g,_]=d,m=Math.max(.7,p*wi+.75);this._playGuzheng(f,e+l*.6,m,.135*g,_??null,.14)}}const h=I_[i];if(h){for(const d of h)if(d[0]===n){const[,f,p,g]=d,_=Math.max(.45,p*wi+.16);this._playFlute(f,e,_,.098*g,-.18)}}if(a===1||a===2||a===3&&i<28){const d=a===3?.65:1;n===0?this._playSoftDrum(e,.068*d):n===10&&a!==3&&this._playSoftDrum(e+l,.042*d),n===4||n===12?this._playWoodblock(n===4?760:880,e+l,.032*d,n===4?-.3:.3):n===14&&a===1&&i%2===1&&this._playWoodblock(960,e+l,.022*d,.35)}}_playGuzheng(t,e,i,n,s=null,r=.12){const a=this.context,l=Gn(t),c=a.createOscillator(),h=a.createOscillator(),d=a.createGain(),f=a.createBiquadFilter(),p=a.createGain(),g=this._createPanNode(r);if(c.type="triangle",h.type="sine",d.gain.value=.24,s!==null){const x=Gn(s);c.frequency.setValueAtTime(x,e),c.frequency.exponentialRampToValueAtTime(l,e+.055),h.frequency.setValueAtTime(x*2.002,e),h.frequency.exponentialRampToValueAtTime(l*2.002,e+.055)}else c.frequency.setValueAtTime(l,e),h.frequency.setValueAtTime(l*2.002,e);f.type="lowpass",f.Q.value=1.1;const _=Math.min(4600,l*4.8),m=Math.max(420,l*1.45);f.frequency.setValueAtTime(_,e),f.frequency.exponentialRampToValueAtTime(m,e+.34),p.gain.setValueAtTime(1e-4,e),p.gain.linearRampToValueAtTime(n,e+.006),p.gain.exponentialRampToValueAtTime(Math.max(2e-4,n*.38),e+.24),p.gain.exponentialRampToValueAtTime(1e-4,e+i),c.connect(f),h.connect(d),d.connect(f),f.connect(p);const u=g||p;g&&p.connect(g),u.connect(this.dryBus),u.connect(this.reverbSend),u.connect(this.delaySend);const y=[c,h],v=[c,h,d,f,p];if(g&&v.push(g),this._noiseBuffer){const x=a.createBufferSource();x.buffer=this._noiseBuffer;const E=a.createBiquadFilter();E.type="bandpass",E.frequency.value=Math.min(3600,l*2.6),E.Q.value=2.4;const w=a.createGain();w.gain.setValueAtTime(1e-4,e),w.gain.linearRampToValueAtTime(n*.28,e+.002),w.gain.exponentialRampToValueAtTime(1e-4,e+.016),x.connect(E),E.connect(w),w.connect(u),x.start(e),x.stop(e+.02),y.push(x),v.push(x,E,w)}this._registerVoice(y,v,p,e),c.start(e),h.start(e),c.stop(e+i+.03),h.stop(e+i+.03)}_playFlute(t,e,i,n,s=-.18){const r=this.context,a=Gn(t),l=r.createOscillator(),c=r.createOscillator(),h=r.createGain(),d=r.createOscillator(),f=r.createGain(),p=r.createBiquadFilter(),g=r.createGain(),_=this._createPanNode(s);l.type="sine",c.type="triangle",h.gain.value=.16,l.frequency.setValueAtTime(a*.992,e),l.frequency.exponentialRampToValueAtTime(a,e+.065),c.frequency.setValueAtTime(a*.992,e),c.frequency.exponentialRampToValueAtTime(a,e+.065),d.type="sine",d.frequency.setValueAtTime(5.1,e);const m=a*.007;f.gain.setValueAtTime(1e-4,e),f.gain.linearRampToValueAtTime(1e-4,e+Math.min(.22,i*.4)),f.gain.linearRampToValueAtTime(m,e+Math.min(.52,i*.85)),d.connect(f),f.connect(l.frequency),f.connect(c.frequency),p.type="lowpass",p.frequency.setValueAtTime(Math.min(3400,a*2.5),e),p.Q.value=.7;const u=Math.min(.11,i*.32),y=Math.max(e+u+.04,e+i-.18);g.gain.setValueAtTime(1e-4,e),g.gain.linearRampToValueAtTime(n,e+u),g.gain.setValueAtTime(n*.92,y),g.gain.exponentialRampToValueAtTime(1e-4,e+i),l.connect(p),c.connect(h),h.connect(p),p.connect(g);const v=_||g;_&&g.connect(_),v.connect(this.dryBus),v.connect(this.reverbSend),v.connect(this.delaySend);const x=[l,c,d],E=[l,c,h,d,f,p,g];if(_&&E.push(_),this._noiseBuffer){const w=r.createBufferSource();w.buffer=this._noiseBuffer,w.loop=!0;const S=r.createBiquadFilter();S.type="bandpass",S.frequency.value=Math.min(3200,a*1.9),S.Q.value=3.2;const R=r.createGain();R.gain.setValueAtTime(1e-4,e),R.gain.linearRampToValueAtTime(n*.14,e+u),R.gain.exponentialRampToValueAtTime(1e-4,e+i),w.connect(S),S.connect(R),R.connect(v),w.start(e),w.stop(e+i+.03),x.push(w),E.push(w,S,R)}this._registerVoice(x,E,g,e),l.start(e),c.start(e),d.start(e),l.stop(e+i+.03),c.stop(e+i+.03),d.stop(e+i+.03)}_playArp(t,e,i,n,s=0){const r=this.context,a=Gn(t),l=r.createOscillator(),c=r.createBiquadFilter(),h=r.createGain(),d=this._createPanNode(s);l.type="triangle",l.frequency.setValueAtTime(a,e),c.type="lowpass",c.frequency.setValueAtTime(Math.min(2800,a*2.8),e),c.frequency.exponentialRampToValueAtTime(Math.max(360,a*1.15),e+.28),h.gain.setValueAtTime(1e-4,e),h.gain.linearRampToValueAtTime(n,e+.009),h.gain.exponentialRampToValueAtTime(1e-4,e+i),l.connect(c),c.connect(h);const f=d||h;d&&h.connect(d),f.connect(this.dryBus),f.connect(this.reverbSend);const p=[l,c,h];d&&p.push(d),this._registerVoice([l],p,h,e),l.start(e),l.stop(e+i+.02)}_playBass(t,e,i,n){const s=this.context,r=Gn(t),a=s.createOscillator(),l=s.createBiquadFilter(),c=s.createGain();a.type="triangle",a.frequency.setValueAtTime(r,e),l.type="lowpass",l.frequency.setValueAtTime(340,e),l.frequency.exponentialRampToValueAtTime(160,e+Math.min(.6,i)),c.gain.setValueAtTime(1e-4,e),c.gain.linearRampToValueAtTime(n,e+.02),c.gain.exponentialRampToValueAtTime(1e-4,e+i),a.connect(l),l.connect(c),c.connect(this.dryBus),this._registerVoice([a],[a,l,c],c,e),a.start(e),a.stop(e+i+.02)}_playPad(t,e,i,n,s=0){const r=this.context,a=Gn(t),l=r.createOscillator(),c=r.createOscillator(),h=r.createBiquadFilter(),d=r.createGain(),f=this._createPanNode(s);l.type="triangle",c.type="sine",l.frequency.setValueAtTime(a*.9985,e),c.frequency.setValueAtTime(a*1.0015,e),h.type="lowpass",h.frequency.setValueAtTime(640,e);const p=Math.min(.95,i*.35);d.gain.setValueAtTime(1e-4,e),d.gain.linearRampToValueAtTime(n,e+p),d.gain.exponentialRampToValueAtTime(1e-4,e+i),l.connect(h),c.connect(h),h.connect(d);const g=f||d;f&&d.connect(f),g.connect(this.dryBus),g.connect(this.reverbSend);const _=[l,c,h,d];f&&_.push(f),this._registerVoice([l,c],_,d,e),l.start(e),c.start(e),l.stop(e+i+.03),c.stop(e+i+.03)}_playWoodblock(t,e,i,n=0){const s=this.context,r=s.createOscillator(),a=s.createBiquadFilter(),l=s.createGain(),c=this._createPanNode(n);r.type="sine",r.frequency.setValueAtTime(t*1.15,e),r.frequency.exponentialRampToValueAtTime(t,e+.025),a.type="bandpass",a.frequency.value=t,a.Q.value=3,l.gain.setValueAtTime(1e-4,e),l.gain.linearRampToValueAtTime(i,e+.003),l.gain.exponentialRampToValueAtTime(1e-4,e+.075),r.connect(a),a.connect(l);const h=c||l;c&&l.connect(c),h.connect(this.dryBus),h.connect(this.reverbSend);const d=[r,a,l];c&&d.push(c),this._registerVoice([r],d,l,e),r.start(e),r.stop(e+.09)}_playSoftDrum(t,e){const i=this.context,n=i.createOscillator(),s=i.createBiquadFilter(),r=i.createGain();n.type="sine",n.frequency.setValueAtTime(118,t),n.frequency.exponentialRampToValueAtTime(62,t+.095),s.type="lowpass",s.frequency.value=240,r.gain.setValueAtTime(1e-4,t),r.gain.linearRampToValueAtTime(e,t+.008),r.gain.exponentialRampToValueAtTime(1e-4,t+.19),n.connect(s),s.connect(r),r.connect(this.dryBus),this._registerVoice([n],[n,s,r],r,t),n.start(t),n.stop(t+.21)}}const Xh={[z.GRASS]:"grass",[z.DIRT]:"dirt",[z.STONE]:"stone",[z.COAL_ORE]:"coal_ore",[z.IRON_ORE]:"iron_ore",[z.HARD_ROCK]:"hard_rock",[z.GOLD_ORE]:"gold_ore",[z.RARE_ORE]:"rare_ore",[z.SNOW_ROCK]:"snow_rock",[z.WOOD]:"wood",[z.LEAVES]:"leaves",[z.REDSTONE_ORE]:"redstone_ore"},z_=new Set(Object.values(Xh));function Xc(o){if(typeof o=="number")return Xh[o]??"stone";if(typeof o=="string"){if(z_.has(o))return o;if(o==="metal"||o==="rail"||o==="minecart")return"iron_ore";if(o==="temp_sell")return"wood"}return"stone"}class U_{constructor(){let t=null;try{t=document.cookie.match(/(?:^|;\s*)playloop_sound=([01])(?:;|$)/)?.[1]??null}catch{}let e=null;try{e=new URLSearchParams(location.search).get("playloopSound")}catch{}const i=e==="0"||e==="1"?e:t;this.enabled=i!=="0",this.context=null,this.master=null,this.music=null,this.musicActive=!1,this._noiseBuffer=null,this._mineStep=0,typeof document<"u"&&document.addEventListener("visibilitychange",()=>this._syncMusic()),typeof window<"u"&&(window.PlayloopAudio={getEnabled:()=>this.enabled,setEnabled:n=>this.setEnabled(n)})}setEnabled(t){this.enabled=!!t,this.master&&this.context&&this.master.gain.setValueAtTime(this.enabled?.24:0,this.context.currentTime),this._syncMusic();try{document.cookie=`playloop_sound=${this.enabled?"1":"0"}; Path=/; SameSite=Lax`}catch{}typeof document<"u"&&document.dispatchEvent(new CustomEvent("soundchange"))}setMusicActive(t){this.musicActive=!!t,this._syncMusic()}_syncMusic(){if(!(!this.music||!this.context))try{this.musicActive&&this.enabled&&!document.hidden&&this.context.state==="running"?this.music.start():this.music.stop()}catch{}}unlock(){if(!(!this.enabled||typeof window>"u"))try{if(!this.context){const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.context=new t,this.master=this.context.createGain(),this.master.gain.value=this.enabled?.24:0,this.master.connect(this.context.destination),this.music=new D_(this.context,this.master),this.context.addEventListener("statechange",()=>this._syncMusic())}(this.context.state==="suspended"||this.context.state==="interrupted")&&this.context.resume().then(()=>this._syncMusic()).catch(()=>{}),this._syncMusic()}catch{}}_getNoiseBuffer(){if(!this.context||typeof this.context.createBuffer!="function")return null;if(this._noiseBuffer&&this._noiseBuffer.sampleRate===(this.context.sampleRate||44100))return this._noiseBuffer;const t=this.context.sampleRate||44100,e=Math.max(1,Math.floor(t*.5)),i=this.context.createBuffer(1,e,t),n=i.getChannelData(0);let s=4139665;for(let r=0;r<e;r++)s=s*1664525+1013904223>>>0,n[r]=s/4294967295*2-1;return this._noiseBuffer=i,i}_tone({freq:t,endFreq:e=t,duration:i=.08,type:n="triangle",gain:s=.24,delay:r=0,attack:a=.004,filterType:l=null,filterFreq:c=1200,filterQ:h=1}){if(!this.enabled||!this.context||this.context.state!=="running")return;const d=this.context.currentTime+r,f=Math.max(.015,i),p=Math.min(f*.45,Math.max(.002,a)),g=this.context.createOscillator(),_=this.context.createGain();g.type=n,g.frequency.setValueAtTime(Math.max(30,t),d),g.frequency.exponentialRampToValueAtTime(Math.max(30,e),d+f),_.gain.setValueAtTime(1e-4,d),_.gain.linearRampToValueAtTime(Math.max(2e-4,s),d+p),_.gain.exponentialRampToValueAtTime(1e-4,d+f);let m=null;l&&typeof this.context.createBiquadFilter=="function"?(m=this.context.createBiquadFilter(),m.type=l,m.frequency.setValueAtTime(Math.max(60,c),d),m.Q.setValueAtTime(Math.max(.2,h),d),g.connect(m),m.connect(_)):g.connect(_),_.connect(this.master),g.start(d),g.stop(d+f+.015),g.onended=()=>{g.disconnect(),m&&m.disconnect(),_.disconnect()}}_noiseBurst({duration:t=.06,gain:e=.22,delay:i=0,attack:n=.003,filterType:s="bandpass",filterFreq:r=1200,filterEndFreq:a=r,filterQ:l=1.2}){if(!this.enabled||!this.context||this.context.state!=="running"||typeof this.context.createBufferSource!="function")return;const c=this._getNoiseBuffer();if(!c)return;const h=this.context.currentTime+i,d=Math.max(.015,t),f=Math.min(d*.45,Math.max(.002,n)),p=this.context.createBufferSource();p.buffer=c;const g=this.context.createGain();g.gain.setValueAtTime(1e-4,h),g.gain.linearRampToValueAtTime(Math.max(2e-4,e),h+f),g.gain.exponentialRampToValueAtTime(1e-4,h+d);let _=null;typeof this.context.createBiquadFilter=="function"?(_=this.context.createBiquadFilter(),_.type=s,_.frequency.setValueAtTime(Math.max(60,r),h),a!==r&&_.frequency.exponentialRampToValueAtTime(Math.max(60,a),h+d),_.Q.setValueAtTime(Math.max(.2,l),h),p.connect(_),_.connect(g)):p.connect(g),g.connect(this.master),p.start(h),p.stop(h+d+.015),p.onended=()=>{p.disconnect(),_&&_.disconnect(),g.disconnect()}}_blip(t,e,i,n="triangle",s=.26,r=0){this._tone({freq:t,endFreq:e,duration:i,type:n,gain:s,delay:r,attack:.008})}playMine(t=z.STONE,e=0){if(!this.enabled||!this.context||this.context.state!=="running")return;const i=Xc(t),n=Math.max(0,Math.min(1,Number(e)||0)),s=(this._mineStep++*29%13/13-.5)*.08,r=(1+n*.14)*(1+s);switch(i){case"dirt":this._tone({freq:118*r,endFreq:54,duration:.075,type:"sine",gain:.26}),this._noiseBurst({duration:.065,gain:.24,filterType:"lowpass",filterFreq:460*r,filterEndFreq:210,filterQ:.9});break;case"grass":this._tone({freq:128*r,endFreq:60,duration:.07,type:"sine",gain:.22}),this._noiseBurst({duration:.055,gain:.2,filterType:"lowpass",filterFreq:520*r,filterEndFreq:240,filterQ:.8}),this._noiseBurst({duration:.05,gain:.14,delay:.008,filterType:"bandpass",filterFreq:2100*r,filterQ:1.8});break;case"leaves":this._noiseBurst({duration:.07,gain:.22,filterType:"bandpass",filterFreq:2700*r,filterEndFreq:1800,filterQ:1.4}),this._tone({freq:520*r,endFreq:310,duration:.032,type:"triangle",gain:.09,delay:.01});break;case"wood":this._tone({freq:295*r,endFreq:195*r,duration:.075,type:"triangle",gain:.28,filterType:"bandpass",filterFreq:380*r,filterQ:2.2}),this._tone({freq:530*r,endFreq:420*r,duration:.045,type:"sine",gain:.16}),this._noiseBurst({duration:.025,gain:.15,filterType:"bandpass",filterFreq:950*r,filterQ:2});break;case"snow_rock":this._noiseBurst({duration:.06,gain:.24,filterType:"bandpass",filterFreq:3100*r,filterEndFreq:1900,filterQ:1.5}),this._tone({freq:320*r,endFreq:145,duration:.06,type:"triangle",gain:.22});break;case"hard_rock":this._tone({freq:148*r,endFreq:62,duration:.095,type:"triangle",gain:.32}),this._tone({freq:620*r,endFreq:450*r,duration:.055,type:"square",gain:.11,filterType:"bandpass",filterFreq:680*r,filterQ:3}),this._noiseBurst({duration:.045,gain:.24,filterType:"bandpass",filterFreq:1850*r,filterQ:2.2});break;case"coal_ore":this._tone({freq:340*r,endFreq:165,duration:.055,type:"triangle",gain:.22}),this._noiseBurst({duration:.042,gain:.28,filterType:"bandpass",filterFreq:2150*r,filterEndFreq:1350,filterQ:2.6}),this._noiseBurst({duration:.036,gain:.2,delay:.028,filterType:"bandpass",filterFreq:3350*r,filterEndFreq:2200,filterQ:3.2});break;case"iron_ore":this._tone({freq:860*r,endFreq:845*r,duration:.13,type:"triangle",gain:.24,attack:.002}),this._tone({freq:1385*r,endFreq:1360*r,duration:.11,type:"sine",gain:.2,attack:.002}),this._tone({freq:2140*r,endFreq:2080*r,duration:.075,type:"sine",gain:.12,attack:.002}),this._noiseBurst({duration:.035,gain:.2,filterType:"bandpass",filterFreq:1600*r,filterQ:2});break;case"redstone_ore":this._tone({freq:520*r,endFreq:690*r,duration:.11,type:"sawtooth",gain:.18,filterType:"bandpass",filterFreq:1350*r,filterQ:3.2}),this._tone({freq:1040*r,endFreq:1380*r,duration:.095,type:"sine",gain:.16,delay:.014}),this._noiseBurst({duration:.055,gain:.2,filterType:"highpass",filterFreq:3600,filterQ:1.5});break;case"gold_ore":this._tone({freq:1046.5*r,endFreq:1042*r,duration:.17,type:"sine",gain:.26,attack:.002}),this._tone({freq:1568*r,endFreq:1560*r,duration:.14,type:"sine",gain:.17,delay:.006,attack:.002}),this._tone({freq:2093*r,endFreq:2080*r,duration:.09,type:"triangle",gain:.09,delay:.012,attack:.002}),this._noiseBurst({duration:.028,gain:.14,filterType:"bandpass",filterFreq:1800*r,filterQ:1.8});break;case"rare_ore":this._tone({freq:1318.5*r,endFreq:1326*r,duration:.22,type:"sine",gain:.25,attack:.003}),this._tone({freq:1975.5*r,endFreq:1986*r,duration:.19,type:"sine",gain:.18,delay:.01,attack:.003}),this._tone({freq:2637*r,endFreq:2648*r,duration:.14,type:"sine",gain:.12,delay:.022,attack:.003}),this._noiseBurst({duration:.03,gain:.14,filterType:"highpass",filterFreq:4400,filterQ:1.4});break;case"stone":default:this._tone({freq:245*r,endFreq:108,duration:.068,type:"triangle",gain:.26}),this._tone({freq:880*r,endFreq:520,duration:.032,type:"sine",gain:.11}),this._noiseBurst({duration:.048,gain:.24,filterType:"bandpass",filterFreq:1450*r,filterEndFreq:820,filterQ:1.7});break}}playBreak(t=z.STONE){if(!this.enabled||!this.context||this.context.state!=="running")return;const e=Xc(t);switch(e){case"dirt":case"grass":this._tone({freq:132,endFreq:52,duration:.11,type:"sine",gain:.28}),this._noiseBurst({duration:.11,gain:.28,filterType:"lowpass",filterFreq:580,filterEndFreq:220,filterQ:.9}),e==="grass"&&this._noiseBurst({duration:.08,gain:.16,delay:.015,filterType:"bandpass",filterFreq:2200,filterQ:1.4});break;case"leaves":this._noiseBurst({duration:.1,gain:.26,filterType:"bandpass",filterFreq:2800,filterEndFreq:1500,filterQ:1.3}),this._noiseBurst({duration:.08,gain:.18,delay:.03,filterType:"bandpass",filterFreq:3400,filterEndFreq:2100,filterQ:1.5});break;case"wood":this._tone({freq:260,endFreq:145,duration:.11,type:"triangle",gain:.3,filterType:"bandpass",filterFreq:340,filterQ:2}),this._tone({freq:440,endFreq:280,duration:.08,type:"triangle",gain:.2,delay:.02}),this._noiseBurst({duration:.06,gain:.22,filterType:"bandpass",filterFreq:1100,filterQ:1.8});break;case"snow_rock":this._noiseBurst({duration:.11,gain:.3,filterType:"bandpass",filterFreq:3300,filterEndFreq:1600,filterQ:1.4}),this._tone({freq:290,endFreq:110,duration:.1,type:"triangle",gain:.24});break;case"hard_rock":this._tone({freq:120,endFreq:42,duration:.16,type:"triangle",gain:.34}),this._tone({freq:540,endFreq:240,duration:.09,type:"square",gain:.14,filterType:"bandpass",filterFreq:620,filterQ:2.4}),this._noiseBurst({duration:.12,gain:.3,filterType:"bandpass",filterFreq:1400,filterEndFreq:520,filterQ:1.6});break;case"coal_ore":this._tone({freq:280,endFreq:110,duration:.09,type:"triangle",gain:.24}),this._noiseBurst({duration:.085,gain:.3,filterType:"bandpass",filterFreq:2300,filterEndFreq:1100,filterQ:2.4}),this._noiseBurst({duration:.075,gain:.22,delay:.035,filterType:"bandpass",filterFreq:3400,filterEndFreq:1900,filterQ:2.8});break;case"iron_ore":this._tone({freq:760,endFreq:730,duration:.19,type:"triangle",gain:.26,attack:.002}),this._tone({freq:1230,endFreq:1190,duration:.16,type:"sine",gain:.22,delay:.015,attack:.002}),this._tone({freq:1920,endFreq:1860,duration:.12,type:"sine",gain:.15,delay:.03,attack:.002}),this._noiseBurst({duration:.08,gain:.24,filterType:"bandpass",filterFreq:1500,filterEndFreq:750,filterQ:1.8});break;case"redstone_ore":this._tone({freq:480,endFreq:780,duration:.15,type:"sawtooth",gain:.2,filterType:"bandpass",filterFreq:1400,filterQ:3}),this._tone({freq:960,endFreq:1560,duration:.14,type:"sine",gain:.18,delay:.03}),this._noiseBurst({duration:.1,gain:.24,filterType:"highpass",filterFreq:3200,filterQ:1.4});break;case"gold_ore":this._tone({freq:1046.5,endFreq:1046.5,duration:.2,type:"sine",gain:.26,attack:.003}),this._tone({freq:1318.5,endFreq:1318.5,duration:.22,type:"sine",gain:.22,delay:.035,attack:.003}),this._tone({freq:1568,endFreq:1568,duration:.24,type:"sine",gain:.2,delay:.07,attack:.003}),this._noiseBurst({duration:.06,gain:.16,filterType:"bandpass",filterFreq:1700,filterQ:1.6});break;case"rare_ore":[1174.66,1567.98,2093,2637.02].forEach((i,n)=>{this._tone({freq:i,endFreq:i*1.008,duration:.26,type:"sine",gain:.22-n*.025,delay:n*.032,attack:.003})}),this._noiseBurst({duration:.07,gain:.16,filterType:"highpass",filterFreq:4200,filterQ:1.4});break;case"stone":default:this._tone({freq:210,endFreq:72,duration:.11,type:"square",gain:.16,filterType:"lowpass",filterFreq:900,filterQ:1}),this._tone({freq:340,endFreq:135,duration:.085,type:"triangle",gain:.18,delay:.018}),this._noiseBurst({duration:.095,gain:.28,filterType:"bandpass",filterFreq:1250,filterEndFreq:620,filterQ:1.5});break}}play(t="click",e=null){if(!(!this.enabled||!this.context||this.context.state!=="running"))switch(t){case"mine":this.playMine(e??z.STONE,0);break;case"break":this.playBreak(e??z.STONE);break;case"coin":this._blip(784,1046,.11,"sine",.22),this._blip(1046,1318,.14,"sine",.18,.06);break;case"upgrade":this._blip(523,523,.09,"triangle",.2,0),this._blip(659,659,.09,"triangle",.2,.07),this._blip(784,1046,.22,"sine",.24,.14);break;case"era":[523,587,659,784,1046].forEach((i,n)=>{this._blip(i,i*1.01,.26,"sine",.22,n*.08)});break;case"build":this._blip(180,110,.09,"triangle",.25);break;case"reclaim":this._blip(420,260,.1,"sine",.18);break;case"tnt":this._blip(95,32,.42,"sawtooth",.34),this._blip(160,48,.28,"square",.16,.03);break;case"warning":this._blip(220,170,.14,"sawtooth",.12);break;default:this._blip(480,360,.055,"triangle",.14);break}}playVoice(t="老愚公",e="normal",i=0){if(!this.enabled||!this.context||this.context.state!=="running")return;const n=i*37%11/11-.5;if(t==="旁白"){if(i%3!==0)return;const l=[293.66,329.63,392,440,523.25],c=l[i%l.length];this._blip(c,c*.99,.11,"sine",.09);return}if(t==="智叟"){const c=(e==="shock"?490:e==="mock"?375:355)+n*55,h=e==="shock"?c*1.24:c*(i%2===0?1.09:.91);this._blip(c,h,.052,"triangle",.14),this._blip(c*1.5,h*1.45,.036,"sine",.06,.005);return}const r=(e==="laugh"||e==="rally"?205:e==="grumpy"?152:178)+n*34,a=e==="grumpy"?r*.86:r*(i%3===0?1.08:.95);this._blip(r,a,.065,"triangle",.17),this._blip(r*.5,a*.52,.055,"sine",.1,.004)}playStoryCue(t="notice"){if(!(!this.enabled||!this.context||this.context.state!=="running"))switch(t){case"scene":this._blip(293.66,293.66,.24,"sine",.14,0),this._blip(440,442,.3,"triangle",.13,.09);break;case"grumpy":this._blip(165,118,.16,"triangle",.18,0),this._blip(128,92,.18,"sine",.14,.12);break;case"mock":this._blip(440,495,.08,"triangle",.15,0),this._blip(392,330,.14,"triangle",.16,.09);break;case"rally":this._blip(261.63,261.63,.1,"triangle",.18,0),this._blip(329.63,329.63,.1,"triangle",.18,.08),this._blip(392,523.25,.22,"sine",.2,.16);break;case"shock":this._blip(260,680,.12,"sawtooth",.14,0),this._blip(660,520,.14,"triangle",.16,.11);break;case"laugh":[240,290,330,392].forEach((e,i)=>{this._blip(e,e*.9,.075,"triangle",.17,i*.075)});break;case"choice":this._blip(523.25,659.25,.09,"triangle",.18,0),this._blip(659.25,783.99,.14,"sine",.18,.07);break;case"step_done":this._blip(523.25,523.25,.08,"triangle",.17,0),this._blip(659.25,659.25,.08,"triangle",.17,.07),this._blip(783.99,1046.5,.2,"sine",.2,.14);break;case"notice":default:this._blip(392,523.25,.09,"triangle",.15,0),this._blip(523.25,587.33,.11,"sine",.12,.06);break}}}const N_="yugong-mountain-works-db",Vi="saves",Wo="primary",Xo="yugong_mountain_works_save_v3",qh=3;function qo(o){return!o||typeof o!="object"||Array.isArray(o)||o.version!==qh||!Number.isFinite(Number(o.seed))||!nh(o.world?.delta)||!o.economy||typeof o.economy!="object"||!o.logistics||typeof o.logistics!="object"||!o.workerMachine||typeof o.workerMachine!="object"||!o.player||!Number.isFinite(o.player.x)||!Number.isFinite(o.player.z)?null:o}class B_{constructor(){this.dbPromise=null}_openDb(){return typeof indexedDB>"u"?Promise.resolve(null):(this.dbPromise||(this.dbPromise=new Promise(t=>{try{const e=indexedDB.open(N_,1);e.onupgradeneeded=()=>{const i=e.result;i.objectStoreNames.contains(Vi)||i.createObjectStore(Vi)},e.onsuccess=()=>t(e.result),e.onerror=()=>t(null)}catch{t(null)}})),this.dbPromise)}async save(t){const e=qo(t);if(!e)return!1;const i=await this._openDb();if(i)try{return await new Promise((n,s)=>{const r=i.transaction(Vi,"readwrite");r.objectStore(Vi).put(e,Wo),r.oncomplete=()=>n(),r.onerror=()=>s(r.error)}),!0}catch{}try{const n=e.world,s=n.delta instanceof Uint32Array?{...e,world:{...n,delta:Array.from(n.delta)}}:e;return localStorage.setItem(Xo,JSON.stringify(s)),!0}catch{return!1}}async load(){const t=await this._openDb();if(t)try{const e=await new Promise((i,n)=>{const r=t.transaction(Vi,"readonly").objectStore(Vi).get(Wo);r.onsuccess=()=>i(r.result??null),r.onerror=()=>n(r.error)});if(e)return qo(e)}catch{}try{const e=localStorage.getItem(Xo);return e?qo(JSON.parse(e)):null}catch{return null}}async clear(){const t=await this._openDb();if(t)try{await new Promise((e,i)=>{const n=t.transaction(Vi,"readwrite");n.objectStore(Vi).delete(Wo),n.oncomplete=()=>e(),n.onerror=()=>i(n.error)})}catch{}try{localStorage.removeItem(Xo)}catch{}}}const qc={coin:{colors:{a:"#e8b931",b:"#a87616",c:"#fff099"},rows:["................",".....######.....","...##cccccc##...","..#ccaaaaaaab#..",".#caaacccaaaab#.",".#caacbaacaaab#.",".#caacbaacaaab#.",".#caacbaacaaab#.",".#caacbaacaaab#.",".#caacbaacaaab#.",".#caaacccaaaab#.","..#baaaaaaaab#..","...##bbbbbb##...",".....######.....","................","................"]},backpack:{colors:{a:"#9e7242",b:"#5e4123",c:"#c99c61",d:"#e3b842"},rows:["................",".....######.....","....#bbbbbb#....","...#b######b#...","..#cccccccccc#..",".#ccaaaaaaaaab#.",".#caaaaaaaaaab#.",".#caabbbbbbaab#.",".#caabddddbaab#.",".#caabbbbbbaab#.",".#caaaaaaaaaab#.",".#baaaaaaaaaab#.","..#bbbbbbbbbb#..","...##########...","................","................"]},mountain:{colors:{a:"#8c948e",b:"#565d58",c:"#eef5f7",d:"#7ba84c"},rows:["................",".......##.......","......#cc#......",".....#cccc#.....","....#ccaaab#....","....#aaaaab#....","...#aaabb#ab#...","..#aaab##ccab#..","..#aaab#aaabb#..",".#aaaab#aaaabb#.",".#ddaaabaaaddb#.","#ddddaaaaaddddb#","#dddddddddddddb#","################","................","................"]},cart:{colors:{a:"#88929b",b:"#495057",c:"#d8a638",d:"#282c30"},rows:["................","................","................","..############..",".#cccccccccccc#.",".#aaaaaaaaaaab#.",".#aaaaaaaaaaab#.",".#baaaaaaaaaab#.","..#bbbbbbbbbb#..","...#dd####dd#...","..#dddd##dddd#..","...#dd####dd#...","....##....##....","................","................","................"]},sound_on:{colors:{a:"#e6e8e2",b:"#949890",c:"#ffffa0"},rows:["................",".......##.......","......#aa#..#...",".....#aaa#.#c#..","..####aaa#..#c#.",".#aaaaaaa#.#.#c#",".#aaaaaaa#.#c#c#",".#aaaaaaa#.#c#c#",".#aaaaaaa#.#.#c#","..####bbb#..#c#.",".....#bbb#.#c#..","......#bb#..#...",".......##.......","................","................","................"]},sound_off:{colors:{a:"#b0b4ae",b:"#6b6f6a",c:"#e0584c"},rows:["................",".......##.......","......#aa#......",".....#aaa#.#..#.","..####aaa#.#c#c#",".#aaaaaaa#..#c#.",".#aaaaaaa#.#c#c#",".#aaaaaaa#.#..#.",".#aaaaaaa#......","..####bbb#......",".....#bbb#......","......#bb#......",".......##.......","................","................","................"]},pause:{colors:{a:"#f4f4ec",b:"#c2c4bc"},rows:["................","................","...####..####...","...#aa#..#aa#...","...#aa#..#aa#...","...#aa#..#aa#...","...#aa#..#aa#...","...#aa#..#aa#...","...#aa#..#aa#...","...#aa#..#aa#...","...#bb#..#bb#...","...#bb#..#bb#...","...####..####...","................","................","................"]},overview:{colors:{a:"#f5f7f0",b:"#52b8e8",c:"#ffe46b",d:"#233b4d"},rows:["................","................",".....######.....","...##aaaaaa##...","..#aa##bb##aa#..",".#aa#bbddbb#aa#.","#aa#bbdccdbb#aa#","#aa#bbddddbb#aa#","#aa#bbddddbb#aa#",".#aa#bbddbb#aa#.","..#aa##bb##aa#..","...##aaaaaa##...",".....######.....","................","................","................"]}},$o=new Map,O_=(o,t,e,i,n)=>`<rect x="${o}" y="${t}" width="${e}" height="${i}" fill="${n}"/>`;function Ms(o){if(!Object.hasOwn(qc,o))return"";if(!$o.has(o)){const t=qc[o],e=[];for(let i=0;i<t.rows.length;i++)for(let n=0;n<t.rows[i].length;n++){const s=t.rows[i][n];s!=="."&&e.push(O_(n,i,1,1,s==="#"?"#171515":t.colors[s]??t.colors.a))}$o.set(o,`<svg class="pixel-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true">${e.join("")}</svg>`)}return $o.get(o)}const F_={愚:["...##############...","...##############...","...##....##....##...","...##############...","...##....##....##...","...##############...",".........##.........",".##################.",".##################.",".##......##......##.",".##..##########..##.",".##.........##...##.",".##............####.","....................",".........##.........","..##.##..##.....##..",".##..##......##..##.",".##..##......##..##.",".....##########.....","......########......"],公:["......##....##......","......##....##......",".....###....###.....","....###......###....","...###........###...","..###..........###..",".###............###.","###.....###......###",".......###..........","......###...........",".....###............","....###......##.....","...###.......###....","..###.........###...",".###...........###..",".###............###.",".#################..",".##################.","................###.",".................##."],移:[".....###....##......","..######...########.",".####.....#########.","....##...##.....##..","....##...##..##.##..","########.....####...","########....####....","...###.....####.....","..######..###.......",".##.##.##....##.....","##..##......########","##..##.....#########","....##....##.....##.","....##...##..##..##.","....##.......##.###.","....##........####..","....##......#####...","....##.....#####....","....##...#####......","....##..####........"],山:[".........###.........",".........###.........",".........###.........",".........###.........",".........###.........",".###.....###.....###.",".###.....###.....###.",".###.....###.....###.",".###.....###.....###.",".###.....###.....###.",".###.....###.....###.",".###.....###.....###.",".###.....###.....###.",".###.....###.....###.",".###.....###.....###.",".###.....###.....###.",".###################.",".###################.",".................###.",".................###."]};let _r=null;function H_(){if(_r)return _r;const o="愚公移山",t=4,e=21,n=(e+3)*t,s=12,r=10,a=(o.length-1)*n+e*t,l=20*t,c=s+a/2,h=r+l/2,d=24*Math.PI/180,f=Math.cos(d),p=Math.sin(d),g=360,_=175,m=(L,G,F=0)=>{const Z=L-c,W=G-h,ct=W*f,rt=-W*p+F,xt=g/(g+rt);return[+(c+Z*xt).toFixed(1),+(h+(ct-_)*xt+_).toFixed(1)]},u=(L,G,F,Z,W=0)=>{const[ct,rt]=m(L,G,W),[xt,Pt]=m(L+F,G,W),[Dt,H]=m(L+F,G+Z,W),[Y,dt]=m(L,G+Z,W);return`M${ct} ${rt}L${xt} ${Pt}L${Dt} ${H}L${Y} ${dt}Z`},y=[],v=[],x=["#e7e4d8","#dad7c9","#ccc9ba","#bfbcb0","#b2afa2","#a4a296","#959488"];for(const[L,G]of[...o].entries()){const F=F_[G],Z=F.length,W=F[0].length,ct=s+L*n+(e-W)*t/2;for(let rt=0;rt<Z;rt++){const xt=x[Math.min(x.length-1,Math.floor(rt*x.length/Z))],Pt=r+rt*t;let Dt=0;for(;Dt<W;){if(F[rt][Dt]!=="#"){Dt++;continue}const H=Dt;for(;Dt<W&&F[rt][Dt]==="#";)Dt++;const Y=ct+H*t,dt=(Dt-H)*t;y.push({px:Y,py:Pt,w:dt,shade:xt});let K=H;for(;K<Dt;){if(rt>0&&F[rt-1][K]==="#"){K++;continue}const lt=K;for(;K<Dt&&(rt===0||F[rt-1][K]!=="#");)K++;v.push({px:ct+lt*t,py:Pt,w:(K-lt)*t})}}}}const E=L=>y.map(G=>u(G.px,G.py,G.w,t,L)).join(""),w=[`<path d="${E(52)}" transform="translate(0 4)" fill="#080a09" opacity=".46"/>`],S=12,R=42;for(let L=S;L>=0;L--){const G=L/S*R,F=L>8?"#2a2d28":L>4?"#43463f":"#65695f";w.push(`<path d="${E(G)}" fill="${F}" stroke="#161815" stroke-width="3.8" stroke-linejoin="miter"/>`)}const b=new Map;for(const L of y)b.has(L.shade)||b.set(L.shade,[]),b.get(L.shade).push(u(L.px,L.py,L.w,t,0));const M=[...b.entries()].map(([L,G])=>`<path d="${G.join("")}" fill="${L}"/>`),k=v.map(L=>u(L.px,L.py,L.w,1.15,0)).join(""),P=y.map(L=>u(L.px,L.py+1.15,1.05,t-1.15,0)).join(""),I=[`<path d="${k}" fill="#faf8ef"/>`,`<path d="${P}" fill="#e5e2d5"/>`];return _r=`<svg class="pixel-logo" xmlns="http://www.w3.org/2000/svg" viewBox="4 18 392 90" width="784" height="180" role="img" aria-label="愚公移山"><g data-perspective="mc-tilt">${w.join("")}${M.join("")}${I.join("")}</g></svg>`,_r}const ie=o=>document.getElementById(o),G_={h:"#d4a638",H:"#a67b24",s:"#e8bd91",S:"#d2a275",w:"#f2ead8",W:"#d6ccb6",k:"#261c18",m:"#7a2b22",r:"#9c4c34",R:"#783623",c:"#3a4b61",C:"#273445",b:"#4b647d",B:"#35495e",e:"#ffffff",p:"#d87a6e"},V_={老愚公:["....hhhhhhhh....","...hHHHHHHHHh...","..wwwwwwwwwwww..","..wssssssssssw..","..wsSssssssSsw..","..wskssssssksw..","..wssssssssssw..","..wwssmmmmssww..","...wwssssssww...","...wwwwwwwwww...","....wWWWWWWw....",".....wwwwww.....","..rrrrwwwwrrrr..",".rrrRRwwwwRRrrr.",".rrrrrrrrrrrrrr.",".rRRrrrrrrrrRRr."],智叟:[".....cccccc.....","....cCCCCCCc....","..cccccccccccc..","..wssssssssssw..","..wssssssssssw..","..wskssssssksw..","..wssssssssssw..","...wssmmmmssw...","...wwssssssww...","....wwwwwwww....",".....wWWWWw.....","......w..w......","..bbbbwwwwbbbb..",".bbbBBwwwwBBbbb.",".bbbbbbbbbbbbbb.",".bBBbbbbbbbbBBb."]};function kr(o,t,e="normal",i=!1){const n=V_[t];if(!o||!n)return;const s=n.map(a=>a.split(""));t==="老愚公"?(e==="grumpy"?(s[4][4]="k",s[4][5]="k",s[4][10]="k",s[4][11]="k",s[6][3]="p",s[6][12]="p"):e==="laugh"?(s[5][4]="k",s[5][5]="k",s[5][10]="k",s[5][11]="k",s[6][3]="p",s[6][12]="p"):e==="rally"&&(s[4][4]="w",s[4][11]="w"),i?(e==="laugh"||e==="rally")&&(s[7][6]="m",s[7][7]="m",s[7][8]="m",s[7][9]="m",s[8][7]="m",s[8][8]="m"):(s[7][6]="s",s[7][7]="w",s[7][8]="w",s[7][9]="s")):t==="智叟"&&(e==="mock"?(s[4][4]="k",s[4][5]="k",s[4][10]="s",s[4][11]="k",s[5][5]="k",s[5][10]="k"):e==="shock"&&(s[4][4]="e",s[4][5]="e",s[4][10]="e",s[4][11]="e",s[5][4]="e",s[5][5]="k",s[5][10]="k",s[5][11]="e",s[6][4]="e",s[6][5]="e",s[6][10]="e",s[6][11]="e"),i?e==="shock"&&(s[7][6]="m",s[7][7]="m",s[7][8]="m",s[7][9]="m",s[8][6]="m",s[8][7]="m",s[8][8]="m",s[8][9]="m"):(s[7][6]="s",s[7][7]="S",s[7][8]="S",s[7][9]="s"));const r=o.getContext("2d");r.clearRect(0,0,o.width,o.height),s.forEach((a,l)=>a.forEach((c,h)=>{c!=="."&&(r.fillStyle=G_[c]??"#ffffff",r.fillRect(h,l,1,1))}))}function W_(o,t="normal"){const e=document.createElement("canvas");return e.width=16,e.height=16,e.className="notice-portrait",kr(e,o,t,!1),e}function xr(o,t,e="normal",i=!1){const n=document.createElement("div");n.className="dialogue-row",i&&n.append(W_(o,e));const s=document.createElement("p"),r=document.createElement("strong");return r.textContent=o,s.append(r,document.createTextNode(` ${t}`)),n.append(s),n}const X_=new Set(["，","。","！","？","…","、","；"]);class q_{constructor({audio:t,callbacks:e}){this.audio=t,this.callbacks=e,this.intro=ie("intro-story"),this.cast=ie("story-cast"),this.actors={老愚公:{el:this.cast.querySelector('[data-actor="老愚公"]'),canvas:ie("story-portrait-yugong"),emote:ie("story-emote-yugong")},智叟:{el:this.cast.querySelector('[data-actor="智叟"]'),canvas:ie("story-portrait-zhisou"),emote:ie("story-emote-zhisou")}},this.guide=ie("tutorial-guide"),this.notice=ie("story-notice"),this.bearing=ie("tutorial-bearing"),this.markers=Array.from({length:2},()=>{const n=document.createElement("span");return n.className="tutorial-marker",n.hidden=!0,ie("tutorial-markers").append(n),n}),this.currentLine=null,this.currentSceneId=-1,this.currentNotice=null,this.lastGuideStep=-1,this.typedChars=0,this.typeTimer=0,this.voiceTick=0,this.mouthOpen=!1,this.mouthTimer=0,kr(this.actors.老愚公.canvas,"老愚公","normal",!1),kr(this.actors.智叟.canvas,"智叟","normal",!1);const i=n=>{t.unlock(),t.play("click"),n()};this.intro.addEventListener("click",n=>{if(n.target.closest("#story-skip")){i(e.skipStory);return}const s=n.target.closest("[data-story-choice]");if(s){t.unlock(),t.playStoryCue("choice"),e.chooseStoryReply?.(Number(s.dataset.storyChoice));return}t.unlock(),this.completeCurrentTypewriter()||(t.play("click"),e.advanceStory())}),document.addEventListener("keydown",n=>{this.intro.hidden||n.code!=="Space"||n.target===ie("story-skip")||n.target?.closest?.("[data-story-choice]")||(n.preventDefault(),!n.repeat&&(t.unlock(),this.completeCurrentTypewriter()||(t.play("click"),e.advanceStory())))}),ie("tutorial-skip").addEventListener("click",()=>i(e.skipTutorial))}get isTalking(){return!!this.currentLine&&this.typedChars<this.currentLine.text.length}completeCurrentTypewriter(){return!this.currentLine||this.typedChars>=this.currentLine.text.length?!1:(this.typedChars=this.currentLine.text.length,this.mouthOpen=!1,ie("story-text").textContent=this.currentLine.text,this._refreshSpeakerState(this.currentLine,!1),this._syncChoiceVisibility(this.currentLine),!0)}setMode(t){this.intro.hidden=t!=="story",t==="story"?ie("story-next").focus():(this.currentLine=null,this.currentSceneId=-1,this.typedChars=0)}renderIntro(t,{closing:e=!1,dt:i=0,progress:n=0}={}){if(this.intro.classList.toggle("story-closing",e),ie("story-progress-fill").style.width=`${Math.round(n*100)}%`,!t)return;if(t!==this.currentLine){const r=t.scene.id!==this.currentSceneId;this.currentLine=t,this.currentSceneId=t.scene.id,this.typedChars=0,this.typeTimer=0,this.voiceTick=0,this.mouthOpen=!1,this.mouthTimer=0,ie("story-scene").textContent=`第 ${t.scene.id+1} 幕 · ${t.scene.title}`,ie("story-speaker").textContent=t.speaker,ie("story-text").textContent="",this._renderChoices(t),this._refreshSpeakerState(t,!0),r&&t.cue!=="scene"&&this.audio.playStoryCue("scene"),t.cue&&this.audio.playStoryCue(t.cue)}const s=t.text;if(this.typedChars<s.length&&i>0){for(this.typeTimer-=i;this.typeTimer<=0&&this.typedChars<s.length;){const r=s[this.typedChars];this.typedChars++;const a=X_.has(r)||r===" ";this.typeTimer+=a?.11:.036,a?this.mouthOpen=!1:(this.audio.playVoice(t.speaker,t.mood,this.voiceTick++),this.mouthOpen=!this.mouthOpen,this.mouthTimer=.09)}ie("story-text").textContent=s.slice(0,this.typedChars),this._refreshSpeakerState(t,this.typedChars<s.length),this.typedChars>=s.length&&this._syncChoiceVisibility(t)}else this.mouthOpen&&i>0&&(this.mouthTimer-=i,this.mouthTimer<=0&&(this.mouthOpen=!1,this._refreshSpeakerState(t,!1)))}_renderChoices(t){const e=ie("story-choices");if(e.replaceChildren(),!t.choices?.length){e.hidden=!0;return}t.choices.forEach((i,n)=>{const s=document.createElement("button");s.type="button",s.className="story-choice-btn",s.dataset.storyChoice=String(n),s.textContent=`💬 ${i.label}`,e.append(s)}),e.hidden=!0}_syncChoiceVisibility(t){const e=ie("story-choices"),i=!!t.choices?.length;e.hidden=!i,ie("story-hint").textContent=i?"点选一句回应老愚公":"点击继续"}_refreshSpeakerState(t,e){const i=t.speaker==="旁白";this.intro.dataset.speaker=t.speaker,this.cast.classList.toggle("narrator-mode",i),ie("story-hint").textContent=e?"正在讲述…（点击跳过打字）":t.choices?.length?"点选一句回应老愚公":"点击继续";const n=t.speaker==="老愚公",s=t.speaker==="智叟",r=!!t.stage?.zhisou||s,a=n?t.mood:t.stage?.chief?.action==="laugh"?"laugh":"normal",l=s?t.mood:t.stage?.zhisou?.action==="shock"?"shock":"normal";this._updateActorCard(this.actors.老愚公,{speaker:"老愚公",visible:!i,active:n,talking:n&&e,mood:a,emote:n?t.emote:""}),this._updateActorCard(this.actors.智叟,{speaker:"智叟",visible:!i&&r,active:s,talking:s&&e,mood:l,emote:s?t.emote:""})}_updateActorCard(t,{speaker:e,visible:i,active:n,talking:s,mood:r,emote:a}){t.el.hidden=!i,t.el.classList.toggle("active",n),t.el.classList.toggle("talking",s),t.el.classList.toggle("shock",n&&r==="shock"),t.emote.hidden=!a,a&&(t.emote.textContent=a),kr(t.canvas,e,r,s&&this.mouthOpen)}renderGuide(t,e,i){this.lastGuideStep>=0&&e>this.lastGuideStep&&i&&this.audio.playStoryCue("step_done"),this.lastGuideStep=e,this.guide.hidden=!t||!i,document.body.classList.toggle("tutorial-visible",!this.guide.hidden),document.body.dataset.tutorialAction=t?.action??"",t&&(ie("tutorial-step").textContent=`${e+1}/${br}`,ie("tutorial-title").textContent=t.title,ie("tutorial-progress").textContent=t.progress??"",ie("tutorial-text").textContent=t.text)}renderNotice(t){if(this.currentNotice!==t&&(this.currentNotice=t,this.notice.hidden=!t,this.notice.replaceChildren(),!!t)){if(this.audio.playStoryCue(t.reply?"rally":"notice"),this.audio.playVoice("老愚公",t.title?"laugh":"normal",0),t.title){const e=document.createElement("strong");e.className="story-notice-title",e.textContent=t.title,this.notice.append(e)}this.notice.append(xr("老愚公",t.text,"laugh",!0)),t.reply&&this.notice.append(xr("智叟",t.reply,"shock",!0))}}renderTargets(t,e,i){const n=t.reduce((s,r)=>{const a=Math.hypot(r.x-i.x,r.z-i.z);return!s||a<s.distance?{target:r,distance:a}:s},null);if(this.bearing.hidden=!n,n){const{target:s,distance:r}=n,a=Math.atan2(s.x-i.x,i.z-s.z)+i.yaw;ie("tutorial-arrow").style.transform=`rotate(${a}rad)`;const l=`${s.label} · ${Math.ceil(r)} 米`,c=ie("tutorial-distance");c.textContent!==l&&(c.textContent=l)}this.markers.forEach((s,r)=>{const a=t[r],l=a&&e.projectMarker(a);s.hidden=!l,l&&(s.style.left=`${l.x}%`,s.style.top=`${l.y}%`,s.textContent!==a.label&&(s.textContent=a.label))})}renderVictory(t){ie("victory-dialogue").replaceChildren(xr("老愚公",t.text,"laugh",!0),xr("智叟",t.reply,"shock",!0))}}const j=o=>document.getElementById(o),$c=["子子孙孙无穷匮也！","先砍树、再烧铁、铺铁路！","矿车一响，黄金万两！","移平巍峨太行王屋！"],Yc={waiting_load:"待装货",loading:"装货中",outbound:"送货中",unloading:"卸货中",returning:"返程中",blocked:"线路受阻"};function Yo(o,t=null){return o?Object.entries(o).map(([e,i])=>{let n=`${i} ${e}`,s=1/0;return e==="goldCoins"?(n=`${i} 金`,t&&(s=t.gold)):me[e]?(n=`${i} ${me[e].name}`,t&&(s=t.getAvailableResource(e))):Xi[e]&&(n=`${i} ${Xi[e].name}`,t&&(s=t.materials[e]||0)),t&&s<i?`<span class="cost-missing">${n}</span>`:n}).join(" + "):"免费"}const Zc=o=>o>=1e3?`${Number((o/1e3).toFixed(1))}k`:String(o);function vr(o){try{const t=new URLSearchParams(o);if(!t.has("debug"))return null;const e=(t.get("debug")||"").trim().toLowerCase();return e!=="0"&&e!=="false"}catch{return null}}function Kc(o=null){if(o!==null)return vr(o)===!0;if(typeof window>"u")return!1;const t=vr(window.location?.search||"");if(t!==null)return t;for(const e of[window.parent,window.top])try{if(e&&e!==window){const i=vr(e.location?.search||"");if(i!==null)return i}}catch{}try{if(typeof document<"u"&&document.referrer){const e=new URL(document.referrer).search,i=vr(e);if(i!==null)return i}}catch{}return!1}class $_{constructor({audio:t,renderer:e,callbacks:i}){this.audio=t,this.renderer=e,this.callbacks=i,this.onboarding=new q_({audio:t,callbacks:i}),this.modal=null,this.hubTab="storage",this._pendingScrollSection=null,this.stationModalId=null,this._lastStationRenderKey="",this.toastTimer=null,this.perfOpen=!1,this.hireZone="taihang",this.overviewMarkers=j("overview-markers"),this.mountainMarkers=Array.from(this.overviewMarkers.children,n=>{const{label:s,targetX:r,targetZ:a}=Mr[n.dataset.mountain];return n.textContent=s,{element:n,x:r+.5,z:a+.5}}),this.toolIcons=Object.fromEntries(As.map(n=>[n.id,r_(n)])),this.matIcons=Object.fromEntries(["iron_ingot","gold_ingot","rail","powered_rail","minecart","minecart_lv2","minecart_lv3","minecart_lv4","minecart_lv5","minecart_lv6","minecart_lv7","minecart_lv8","temp_sell"].map(n=>[n,o_(n)])),j("title-logo").innerHTML=H_(),j("title-splash").textContent=$c[Math.floor(Math.random()*$c.length)],j("hud-coin-icon").innerHTML=Ms("coin"),j("hud-bag-icon").innerHTML=Ms("backpack"),j("hud-pause-btn").innerHTML=Ms("pause"),j("hud-overview-btn")&&(j("hud-overview-btn").innerHTML=Ms("overview")),this._initHotbarDOM(),this._bindEvents(),this.updateSoundIcons(),this.updateDeviceClasses(),window.matchMedia("(pointer:coarse)").addEventListener("change",()=>this.updateDeviceClasses()),window.addEventListener("resize",()=>this.updateDeviceClasses())}_initHotbarDOM(){const t=j("hotbar-slots");t.innerHTML="",je.forEach((e,i)=>{const n=document.createElement("button");n.className="hb-slot",n.dataset.slotIndex=String(i),n.title=e.label,n.innerHTML=`<img alt="${e.label}"><span class="hb-count"></span>`,n.addEventListener("click",()=>{this.audio.unlock(),this.audio.play("click"),this.callbacks.selectHotbar(i)}),t.appendChild(n)})}updateDeviceClasses(){const t=window.matchMedia("(pointer:coarse)").matches,e=window.innerWidth>=window.innerHeight;document.body.classList.toggle("coarse",t),document.body.classList.toggle("landscape",e),document.body.classList.toggle("dev-debug",Kc())}updateSoundIcons(){const t=Ms(this.audio.enabled?"sound_on":"sound_off");document.querySelectorAll(".sound-button").forEach(e=>{e.innerHTML=t,e.setAttribute("aria-pressed",String(this.audio.enabled))})}updateQualityButtons(t){const e=t==="low"?"低（省电流畅）":"高",i=j("quality-menu-btn");i&&(i.textContent=`画质：${t==="low"?"低":"高"}`);const n=j("pause-quality-btn");n&&(n.textContent=`切换画质（当前：${e}）`)}_bindEvents(){const t=(i,n)=>j(i)?.addEventListener("click",()=>{this.audio.unlock(),this.audio.play("click"),n()});t("start-button",()=>this.callbacks.startGame()),t("help-menu-btn",()=>this.openModal("help-modal")),t("hud-help-btn",()=>this.openModal("help-modal")),t("hud-pause-btn",()=>this.callbacks.pause()),t("resume-button",()=>this.callbacks.resume()),t("save-button",()=>this.callbacks.save(!0)),t("return-home-btn",()=>this.callbacks.returnHome()),t("victory-freebuild-btn",()=>this.closeModal()),t("victory-home-btn",()=>this.callbacks.returnHome()),t("quality-menu-btn",()=>this.callbacks.toggleQuality()),t("pause-quality-btn",()=>this.callbacks.toggleQuality()),t("pause-dev-btn",()=>this.toggleDevPanel()),document.querySelectorAll("[data-dev-gold]").forEach(i=>{i.addEventListener("click",()=>{this.audio.unlock(),this.audio.play("click");const n=Number(i.dataset.devGold);Number.isFinite(n)&&n>0&&this.callbacks.addDevGold?.(n)})}),t("perf-quality-toggle",()=>this.callbacks.toggleQuality()),t("hud-perf-btn",()=>this.togglePerfPanel()),t("perf-close",()=>this.togglePerfPanel(!1)),t("reset-save-btn",()=>{j("start-button").hidden=!0,j("cancel-reset-btn").hidden=!1,j("menu-settings").hidden=!0,j("help-menu-btn").hidden=!0,j("reset-save-btn").hidden=!0,j("confirm-reset-btn").hidden=!1}),t("cancel-reset-btn",()=>{j("start-button").hidden=!1,j("menu-settings").hidden=!1,j("help-menu-btn").hidden=!1,j("reset-save-btn").hidden=!1,j("cancel-reset-btn").hidden=!0,j("confirm-reset-btn").hidden=!0}),t("confirm-reset-btn",()=>{j("confirm-reset-btn").hidden=!0,this.callbacks.resetSave()}),t("dock-hub-btn",()=>this.callbacks.openHub()),t("hud-overview-btn",()=>this.callbacks.toggleOverview?.()),t("overview-exit-btn",()=>this.callbacks.exitOverview?.()),t("overview-zoom-in",()=>this.callbacks.zoomOverview?.(-1)),t("overview-zoom-out",()=>this.callbacks.zoomOverview?.(1)),document.querySelectorAll("[data-overview-preset]").forEach(i=>{i.addEventListener("click",()=>{this.audio.unlock(),this.audio.play("click"),this.callbacks.setOverviewPreset?.(i.dataset.overviewPreset)})}),t("build-confirm-btn",()=>this.callbacks.confirmBuild()),t("build-exit-btn",()=>this.callbacks.exitBuild()),t("context-prompt",()=>this.callbacks.interact());const e=j("hud-mountains");e&&e.addEventListener("click",()=>{if(!document.body.classList.contains("coarse"))return;this.audio.unlock(),this.audio.play("click");const i=e.classList.toggle("expanded");j("goal-toggle")?.setAttribute("aria-expanded",String(i)),j("goal-toggle")?.setAttribute("aria-label",i?"收起当前目标":"展开当前目标")}),document.querySelectorAll("[data-hub-tab]").forEach(i=>{i.addEventListener("click",()=>{this.audio.play("click"),this.hubTab=i.dataset.hubTab,this._syncHubTabs(),this.callbacks.refreshHub()})}),document.querySelectorAll("[data-close]").forEach(i=>{i.addEventListener("click",()=>{this.audio.play("click"),this.closeModal()})});for(const i of["hub-modal","station-modal","help-modal"])j(i)?.addEventListener("click",n=>{n.target===n.currentTarget&&(this.audio.play("click"),this.closeModal())});document.querySelectorAll(".sound-button").forEach(i=>{i.addEventListener("click",()=>{this.audio.setEnabled(!this.audio.enabled),this.audio.unlock()})}),document.addEventListener("soundchange",()=>this.updateSoundIcons()),document.addEventListener("keydown",i=>{if(i.code==="F3"){i.preventDefault(),i.repeat||this.togglePerfPanel();return}!this.modal||i.repeat||i.defaultPrevented||/^(INPUT|TEXTAREA|SELECT)$/.test(i.target?.tagName)||(i.code==="Escape"?(i.preventDefault(),this.modal==="pause-modal"?this.callbacks.resume():this.closeModal()):i.code==="KeyU"&&this.modal==="hub-modal"&&(i.preventDefault(),this.closeModal()))})}showFatal(t){j("loading").hidden=!0,j("fatal-message").textContent=t,j("fatal").hidden=!1}setMode(t,e=!1,i=""){const n=t==="title";j("home").hidden=!n,j("hud").hidden=t!=="play",j("loading").hidden=t!=="story-loading",(t==="story"||t==="story-loading")&&j("toast").classList.remove("visible"),j("scene-shade").classList.toggle("in-game",!n),this.onboarding.setMode(t),n&&(j("start-label").textContent=e?"继续移山工程":"开始移山",j("start-button").hidden=!1,j("cancel-reset-btn").hidden=!0,j("menu-settings").hidden=!1,j("help-menu-btn").hidden=!1,j("reset-save-btn").hidden=!e,j("confirm-reset-btn").hidden=!0,j("save-note").textContent=e?i:"256×256 巨型太行与王屋已就绪 · 自动保存进度")}toast(t,e=2800){const i=j("toast");i.textContent=t,i.classList.add("visible"),clearTimeout(this.toastTimer),this.toastTimer=setTimeout(()=>i.classList.remove("visible"),e)}togglePerfPanel(t=null){this.perfOpen=t===null?!this.perfOpen:!!t,j("perf-panel").hidden=!this.perfOpen}toggleDevPanel(t=null){const e=j("dev-options-panel"),i=j("pause-dev-btn");if(!e||!i)return;Kc()||(t=!1);const n=t===null?e.hidden:!!t;e.hidden=!n,i.setAttribute("aria-expanded",String(n))}setOverviewActive(t,e=null){const i=!!t;j("hud")?.classList.toggle("overview-active",i);const n=j("overview-bar");n&&(n.hidden=!i);const s=j("hud-overview-btn");s&&(s.classList.toggle("active",i),s.setAttribute("aria-pressed",String(i))),this.updateOverviewPreset(e)}updateOverviewPreset(t){document.querySelectorAll("[data-overview-preset]").forEach(e=>{const i=!!t&&e.dataset.overviewPreset===t;e.classList.toggle("active",i),e.setAttribute("aria-pressed",String(i))})}updateOverviewMarkers(t){const e=!t;if(this.overviewMarkers.hidden!==e&&(this.overviewMarkers.hidden=e),!e)for(const{element:i,x:n,z:s}of this.mountainMarkers){const r=t.getSurfaceY(n,s),a=this.renderer.projectMarker({x:n,y:r,z:s},{maxX:1});i.hidden=!a,a&&(i.style.left=`clamp(2.5rem, ${a.x}%, 100% - 2.5rem)`,i.style.top=`${a.y}%`)}}updatePerfPanel(t){this.perfOpen&&(j("perf-metrics").innerHTML=`
      <span>FPS: <b>${t.fps}</b></span>
      <span>均帧: <b>${t.avgMs} ms</b></span>
      <span>P95: <b>${t.p95Ms} ms</b></span>
      <span>P99: <b>${t.p99Ms} ms</b></span>
      <span>最长帧: <b>${t.maxMs} ms</b></span>
      ${t.renderWidth?`<span>分辨率: <b>${t.renderWidth}×${t.renderHeight} (${t.pixelRatio}x)</b></span>`:""}
      <span>DrawCall: <b>${t.drawCalls}</b></span>
      <span>三角面: <b>${Math.round(t.triangles/1e3)}k</b></span>
      <span>脏块队列: <b>${t.dirtyQueue}</b></span>
      <span>网格耗时: <b>${t.lastMeshTimeMs} ms</b></span>
      <span>工人/车/机: <b>${t.workers}/${t.carts}/${t.machines}</b></span>
      <span>掉落包: <b>${t.drops}</b></span>
    `)}openModal(t){this.closeModal(!1),this.modal=t,j(t).hidden=!1,this.callbacks.onModalChange?.(t)}closeModal(t=!0){if(this.modal){this.modal==="pause-modal"&&this.toggleDevPanel(!1),j(this.modal).hidden=!0,this.modal=null,this.stationModalId=null,this._lastStationRenderKey="";const e=j("station-body");e&&(e.dataset.stationId=""),t&&this.callbacks.onModalChange?.(null)}}openHub(t="storage",e=null){this.hubTab=t,this._pendingScrollSection=e,this._syncHubTabs(),this.openModal("hub-modal"),this.callbacks.refreshHub()}_syncHubTabs(){document.querySelectorAll("[data-hub-tab]").forEach(t=>{t.setAttribute("aria-selected",String(t.dataset.hubTab===this.hubTab))})}openStationModal(t){this.openModal("station-modal"),this.stationModalId=t,this.stationHelpOpen=!1,this._lastStationRenderKey="",this.callbacks.refreshStation(t)}_toggleStationHelp(t=null){const e=t===null?!this.stationHelpOpen:!!t;this.stationHelpOpen=e;const i=j("station-help-btn"),n=j("station-manage-panel"),s=j("station-help-panel");i&&(i.setAttribute("aria-expanded",String(e)),i.classList.toggle("is-active",e)),n&&(n.hidden=e),s&&(s.hidden=!e)}showVictory(t,e){const i=Math.floor((t.playTime||0)/60),n=Math.floor((t.playTime||0)%60);j("victory-stats").innerHTML=`
      <div class="victory-stat"><strong>${t.totalBlocksMined.toLocaleString()}</strong><small>累计移山方块</small></div>
      <div class="victory-stat"><strong>${t.totalGoldEarned.toLocaleString()}</strong><small>累计工程收益（金）</small></div>
      <div class="victory-stat"><strong>${i}分${n}秒</strong><small>工程总耗时</small></div>
      <div class="victory-stat"><strong>100%</strong><small>太行 + 王屋完工</small></div>
    `,this.onboarding.renderVictory(e),this.openModal("victory-modal")}updateHUD({world:t,economy:e,logistics:i,workerMachine:n,player:s,buildSystem:r,hotbarIndex:a=0,targetLabel:l=""}){j("hud-gold").textContent=e.gold.toLocaleString(),j("target-label").textContent=l;const c=e.getBackpackUsed(),h=e.getBackpackCapacity(),d=Math.min(100,c/Math.max(1,h)*100),f=j("hud-bag-fill");f.style.width=`${d}%`,f.classList.toggle("full",c>=h),j("hud-bag-text").textContent=`背包 ${c} / ${h}`;const p=[];for(const S of ge){const R=e.backpack[S.id]||0;if(R<=0&&!["wood","dirt","stone","coal"].includes(S.id))continue;const b=this.renderer.getBlockIcon(S.blockId);p.push(`<span class="res-chip"><img src="${b}" alt="${S.name}">${S.name} ${R}</span>`)}j("hud-resources").innerHTML=p.join("");const g=t.getMountainProgress("taihang"),_=t.getMountainProgress("wangwu");j("hud-taihang-pct").textContent=`${g.percent.toFixed(2)}%`,j("hud-taihang-fill").style.width=`${g.percent}%`,j("hud-wangwu-pct").textContent=e.wangwuUnlocked?`${_.percent.toFixed(2)}%`:"封锁中",j("hud-wangwu-fill").style.width=`${e.wangwuUnlocked?_.percent:0}%`,j("hud-goal-box").textContent=this._computeGoalText(t,e,i,n);const m=e.getTool(),u=m.power;j("hotbar-slots").querySelectorAll(".hb-slot").forEach((S,R)=>{const b=je[R];S.classList.toggle("selected",R===a);const M=S.querySelector("img"),k=S.querySelector(".hb-count");if(b.kind==="tool")M.src=this.toolIcons[m.id]||"",k.textContent=`Lv${u}`,S.classList.remove("empty");else if(b.kind==="resource"){const P=me[b.resourceId],I=e.backpack[b.resourceId]||0;M.src=this.renderer.getBlockIcon(P.blockId),k.textContent=I>0?String(I):"",S.classList.toggle("empty",I<=0)}else if(b.materialId==="minecart"){const P=e.getTotalMinecartMaterials(),I=e.getBestMinecartTierInInventory();M.src=this.matIcons[I?.materialId||"minecart"]||"",k.textContent=P>0?String(P):"",S.classList.toggle("empty",P<=0)}else{const P=e.materials[b.materialId]||0;M.src=this.matIcons[b.materialId]||"",k.textContent=P>0?String(P):"",S.classList.toggle("empty",P<=0)}});const v=je[a],x=j("hotbar-selected-name");if(v.kind==="tool")x.hidden=!0,x.textContent="";else if(v.materialId==="minecart"){const S=e.getBestMinecartTierInInventory();x.hidden=!1,x.textContent=S?`${S.spec.name}（${S.spec.capacity}格）· 瞄准铁轨放置`:"矿车（无存货 · 去工作台制作）"}else x.hidden=!1,x.textContent=`${v.label} · 瞄准位置放置`;const E=j("context-prompt");!r.active&&s.nearbyInteract?(E.hidden=!1,E.textContent=s.nearbyInteract.label):E.hidden=!0;const w=j("touch-action");if(w){const S=w.querySelector("span"),R=w.querySelector("small");let b="⛏",M="挖掘",k=!1,P=!1;r.active?(b=r.selectedId==="reclaim"?"♻":"✔",M=r.selectedId==="reclaim"?"回收":"放置",k=!0):v.kind!=="tool"?(b="▣",M=s.nearbyInteract?"交互/放置":"放置/挖",k=!0):s.nearbyInteract&&(b="▣",M="交互/挖",P=!0),S&&(S.textContent=b),R&&(R.textContent=M),w.classList.toggle("is-place",k),w.classList.toggle("is-interact",P)}if(j("bottom-dock").hidden=r.active,j("build-dock").hidden=!r.active,r.active){const S=r.cursor,R=r.getSpec();j("build-status-line").textContent=S?S.valid?`✔ 可放置 ${R?.name??""} (${S.x}, ${S.z})`:`✖ ${S.reason}`:"准星对准平整地面选择位置",j("build-confirm-btn").disabled=!S?.valid}}_computeGoalText(t,e,i,n){return e.unlockedTools.has("wood_pick")?e.unlockedTools.has("stone_pick")?e.totalGoldEarned===0?"背回村口「主售卖点（黄金收购台）」变现，赚取首批启动金币！":n.workers.length===0?"攒够 150 金召集第 1 位「愚公子孙」，子子孙孙无穷匮也！":e.unlockedTools.has("iron_pick")?i.stations.size===0||i.minecarts.length===0?"烧铁打造「中转站 + 铁轨 + 矿车」，铺通铁路连回村庄主售卖点！":n.workers.some(s=>Ti[s.toolId]?.isMachine)?e.wangwuUnlocked?e.victoryAchieved?"🎉 双山已夷平！自由建造模式已开启！":`终极目标：移平太行与王屋（总进度 ${t.getOverallProgress().percent.toFixed(2)}%）`:`推进太行山至 25% (${t.getMountainProgress("taihang").percent.toFixed(2)}%) 解锁王屋山金矿与玄玉！`:"在「子孙」页把子孙工具升级为「小型挖掘机」，开启重型机械推山！":"深入太行山挖煤炭与铁矿，在「村营熔炉」烧出 8 铁锭，工具台制作「铁镐」！":"前往太行山脚开采山石，凑齐 2 原木 + 6 山石在工具台制作「石镐」！":`开荒第一步：砍倒村旁树木收集 4 原木 (${e.backpack.wood}/4)，到村口「工具台」制作木镐！`}renderBuildPalette(t){const e=j("build-palette"),i=[...eh.map(n=>({id:n.id,name:n.name,sub:`${n.price}金`})),{id:"reclaim",name:"回收拆除",sub:"设施回收 / 机械返金"}];e.innerHTML="";for(const n of i){const s=document.createElement("button");s.className=`build-chip${t.selectedId===n.id?" selected":""}`,s.innerHTML=`<span>${n.name}</span><small>${n.sub}</small>`,s.addEventListener("click",()=>{this.audio.play("click"),t.select(n.id),this.renderBuildPalette(t)}),e.appendChild(s)}}renderHub({economy:t,logistics:e,workerMachine:i,player:n}){j("hub-gold-val").textContent=t.gold.toLocaleString(),j("hub-iron-val").textContent=t.materials.iron_ingot||0,j("hub-gold-ingot-val").textContent=t.materials.gold_ingot||0;const s=j("hub-body");if(s.innerHTML="",this.hubTab==="storage"||this.hubTab==="chief"?this._renderStorageTab(s,t,n):this.hubTab==="equip"?this._renderEquipTab(s,t):this.hubTab==="craft"?this._renderCraftTab(s,t):this._renderCrewTab(s,t,i),this._pendingScrollSection){const r=s.querySelector(`#${this._pendingScrollSection}`);this._pendingScrollSection=null,r&&r.scrollIntoView({behavior:"smooth",block:"start"})}}_renderStorageTab(t,e,i){const n=i.isNearMainSell();if(e.orders.length>0){const a=document.createElement("div");a.className="shop-section",a.innerHTML='<h3><span>村长高薪订单</span></h3><div id="orders-list"></div>';const l=a.querySelector("#orders-list");for(const c of e.orders){const h=me[c.resource],d=e.getAvailableResource(c.resource),f=n&&d>=c.amount,p=document.createElement("div");p.className="order-row",p.innerHTML=`
          <div><strong>${c.title}</strong> · 交付 ${c.amount} ${h.name}（${d}/${c.amount}）<br>
          <small>报酬：${c.reward} 金</small></div>
          <button class="${f?"primary":"secondary"}" ${f?"":"disabled"}>${n?"现场交付":"需在村长旁"}</button>
        `,p.querySelector("button").addEventListener("click",()=>this.callbacks.deliverOrder(c.uid)),l.appendChild(p)}t.appendChild(a)}const s=document.createElement("div");s.className="shop-section",s.innerHTML=`
      <h3><span>村营仓库（已存 ${e.getStorageUsed()} 块）</span></h3>
      <table class="warehouse-table">
        <thead>
          <tr>
            <th>资源</th>
            <th>单价</th>
            <th>背包</th>
            <th>仓库</th>
            <th>卸货去向</th>
            <th>出售</th>
          </tr>
        </thead>
        <tbody id="storage-list"></tbody>
      </table>
    `;const r=s.querySelector("#storage-list");for(const a of ge){const l=e.backpack[a.id]||0,c=e.storage[a.id]||0,h=e.isSellLocked(a.id),d=document.createElement("tr");d.innerHTML=`
        <td>
          <div class="wh-res-cell">
            <img src="${this.renderer.getBlockIcon(a.blockId)}" alt="${a.name}">
            <strong>${a.name}</strong>
          </div>
        </td>
        <td class="wh-num">${a.price} 金</td>
        <td class="wh-num">${l}</td>
        <td class="wh-num"><b>${c}</b></td>
        <td class="wh-toggle-col">
          <div class="seg-toggle" role="group" aria-label="${a.name}卸货去向">
            <button type="button" class="seg-btn keep${h?" active":""}">留存入库</button>
            <button type="button" class="seg-btn sell${h?"":" active"}">卖出</button>
          </div>
        </td>
        <td class="wh-sell-col">
          ${c>0?`<button class="tiny-button sell-box">出售 (${c*a.price}金)</button>`:""}
        </td>
      `,d.querySelector(".seg-btn.keep").addEventListener("click",()=>this.callbacks.setSellLock(a.id,!0)),d.querySelector(".seg-btn.sell").addEventListener("click",()=>this.callbacks.setSellLock(a.id,!1)),d.querySelector(".sell-box")?.addEventListener("click",()=>this.callbacks.sellStorageResource(a.id)),r.appendChild(d)}t.appendChild(s)}_renderEquipTab(t,e){const i=document.createElement("div");i.id="sec-tools",i.className="shop-section",i.innerHTML='<h3><span>工具</span></h3><div class="card-grid" id="wb-tools"></div>';const n=i.querySelector("#wb-tools");for(const h of As){if(!h.craft)continue;const d=e.unlockedTools.has(h.id),f=e.toolId===h.id,p=!d&&e.canAffordRecipe(h.craft),g=document.createElement("div");g.className=`item-card${d?" owned":""}`,g.innerHTML=`
        <div class="item-card-head">
          <img src="${this.toolIcons[h.id]}" alt="${h.name}">
          <div><strong>${h.name}</strong><div class="price-tag">${h.stoneTime}s/石 · 破岩 Lv.${h.power}</div></div>
        </div>
        <p>${d?h.desc:`配方：<b>${Yo(h.craft,e)}</b>`}</p>
        <div class="card-footer">
          ${d?`<button class="${f?"secondary":"primary"}" ${f?"disabled":""}>${f?"已装备":"装备"}</button>`:`<button class="primary craft-btn" ${p?"":"disabled"}>制作</button>`}
        </div>
      `,g.querySelector("button").addEventListener("click",()=>this.callbacks.craftTool(h.id)),n.appendChild(g)}t.appendChild(i);const s=document.createElement("div");s.id="sec-backpack",s.className="shop-section";const r=Vn[e.backpackTier],a=Vn[e.backpackTier+1];s.innerHTML=`
      <h3><span>个人背囊扩容</span></h3>
      <div class="list-row">
        <div>${a?`个人背囊扩容：${r.name} (${r.capacity}) → <strong>${a.name} (${a.capacity})</strong>`:`个人背囊已满级（${r.capacity} 格）`}</div>
        ${a?`<button id="upg-bag" class="primary" ${e.canAfford(a.price)?"":"disabled"}>扩容 (${a.price} 金)</button>`:""}
      </div>
    `,s.querySelector("#upg-bag")?.addEventListener("click",()=>this.callbacks.upgradeBackpack()),t.appendChild(s);const l=document.createElement("div");l.id="sec-enchant",l.className="shop-section",l.innerHTML=`
      <h3><span>附魔台</span></h3>
      <div class="card-grid" id="enc-grid"></div>
    `;const c=l.querySelector("#enc-grid");for(const h of Object.values(yr)){const d=e.enchants[h.id]||0,f=d>=h.maxLevel,p=f?0:h.prices[d],g=!f&&e.canAfford(p),_=document.createElement("div");_.className=`item-card${d>0?" owned":""}`,_.innerHTML=`
        <div class="item-card-head"><strong>${h.name} Lv.${d} / ${h.maxLevel}</strong></div>
        <p>${h.desc}</p>
        <div class="card-footer">
          <span class="price-tag">${f?"已满级":`${p} 金`}</span>
          <button class="primary" ${g?"":"disabled"}>${f?"满级":"确定附魔"}</button>
        </div>
      `,_.querySelector("button").addEventListener("click",()=>this.callbacks.buyEnchant(h.id)),c.appendChild(_)}t.appendChild(l)}_renderCraftTab(t,e){const i=e.getAvailableResource("coal"),n=e.getAvailableResource("iron"),s=e.getAvailableResource("gold"),r=e.getFurnaceTier(),a=bs[e.furnaceTier+1],l=e.smeltJobs.length>0,c=document.createElement("div");c.id="sec-furnace",c.className="shop-section",c.innerHTML=`
      <h3><span>村营熔炉（${r.speedMult} 锭/秒）</span></h3>
      ${l?'<div id="smelt-queue" style="margin-bottom:8px"></div>':""}
      <div class="list-row" style="margin-bottom:8px">
        <div>${a?`当前：<strong>${r.name}</strong> → <strong>${a.name}</strong>`:`🔥 已满级：<strong>${r.name}</strong>`}</div>
        ${a?`<button id="upg-furnace-btn" class="primary" ${e.canAfford(a.price)?"":"disabled"}>升级加速 (${a.price} 金)</button>`:""}
      </div>
      <p style="margin:0 0 8px;font-size:12px;color:#333">
        可用矿石：煤炭 <b>${i}</b> · 铁矿 <b>${n}</b> · 金矿 <b>${s}</b>
        ｜ 铁锭 <b>${e.materials.iron_ingot||0}</b> · 金锭 <b>${e.materials.gold_ingot||0}</b>
      </p>
      <div class="card-grid" id="smelt-grid"></div>
      ${l?"":'<div id="smelt-queue" style="margin-top:10px"></div>'}
    `,c.querySelector("#upg-furnace-btn")?.addEventListener("click",()=>this.callbacks.upgradeFurnaceSpeed());const h=c.querySelector("#smelt-grid");for(const g of Jc){const _=e.getAvailableResource(g.input),m=Math.min(_,i*g.maxPerCoal),u=m>0,y=document.createElement("div");y.className="item-card",y.innerHTML=`
        <div class="item-card-head">
          <img src="${this.matIcons[g.output]}" alt="${g.name}">
          <div><strong>${g.name}</strong><div class="price-tag">${me[g.input].name} ${_} 块</div></div>
        </div>
        <p>${g.desc}</p>
        <div class="card-footer">
          <button class="primary sm-all" ${u?"":"disabled"}>全部放入 (${m}块)</button>
          <button class="secondary sm-4" ${u?"":"disabled"}>烧 4 块</button>
        </div>
      `,y.querySelector(".sm-all").addEventListener("click",()=>this.callbacks.startSmelt(g.id,1/0)),y.querySelector(".sm-4").addEventListener("click",()=>this.callbacks.startSmelt(g.id,4)),h.appendChild(y)}const d=c.querySelector("#smelt-queue");if(!l)d.innerHTML='<div class="list-row"><span>熔炉空闲，放入矿石与煤炭即可后台自动烧炼。</span></div>';else for(const g of e.smeltJobs){const _=document.createElement("div");_.className="list-row",_.innerHTML=`<span>🔥 烧制 <strong>${Xi[g.output].name}</strong>：剩 ${g.remaining}/${g.total}（${Math.round(g.progress*100)}%）</span>`,d.appendChild(_)}t.appendChild(c);const f=document.createElement("div");f.id="sec-rail",f.className="shop-section",f.innerHTML='<h3><span>铁路与运输设施</span></h3><div class="card-grid" id="wb-rail"></div>';const p=f.querySelector("#wb-rail");for(const g of Qc){const _=e.canAffordRecipe(g.cost),m=document.createElement("div");m.className="item-card",m.innerHTML=`
        <div class="item-card-head">
          <img src="${this.matIcons[g.output]}" alt="${g.name}">
          <div><strong>${g.name}</strong><div class="price-tag">已有：${e.materials[g.output]||0}</div></div>
        </div>
        <p>${g.desc}<br>原料：<b>${Yo(g.cost,e)}</b></p>
        <div class="card-footer">
          <button class="primary" ${_?"":"disabled"}>一键合成</button>
        </div>
      `,m.querySelector("button").addEventListener("click",()=>this.callbacks.craftSupply(g.id)),p.appendChild(m)}t.appendChild(f)}updateFurnaceLive(t){if(this.modal!=="hub-modal"||this.hubTab!=="craft")return;j("hub-gold-val").textContent=t.gold.toLocaleString(),j("hub-iron-val").textContent=t.materials.iron_ingot||0,j("hub-gold-ingot-val").textContent=t.materials.gold_ingot||0;const e=j("smelt-queue");e&&(t.smeltJobs.length===0?e.innerHTML='<div class="list-row"><span>熔炉空闲，放入矿石与煤炭即可后台自动烧炼。</span></div>':e.innerHTML=t.smeltJobs.map(i=>`<div class="list-row"><span>🔥 烧制 <strong>${Xi[i.output].name}</strong>：剩 ${i.remaining}/${i.total}（${Math.round(i.progress*100)}%）</span></div>`).join(""))}_renderCrewTab(t,e,i){const n=i.getNextHirePrice(),s=document.createElement("div");s.className="shop-section";const r=e.wangwuUnlocked&&i.workers.length<qi;s.innerHTML=`
      <h3>
        <span>愚公子孙召集（${i.workers.length} / ${qi} 位）</span>
        ${r?`<span>
          <button id="hz-th" class="tiny-button ${this.hireZone==="taihang"?"primary":""}">新召集派往太行</button>
          <button id="hz-ww" class="tiny-button ${this.hireZone==="wangwu"?"primary":""}">新召集派往王屋</button>
        </span>`:""}
      </h3>
      <div class="list-row">
        <div><strong>召集愚公子孙</strong>（自带木镐 + 20 格背篓 · 子子孙孙无穷匮也）</div>
        <button id="hire-worker-btn" class="primary" ${i.workers.length<qi&&n!==null&&e.canAfford(n)?"":"disabled"}>
          ${i.workers.length>=qi?"已满 10 位":`召集 (${n} 金)`}
        </button>
      </div>
    `,s.querySelector("#hz-th")?.addEventListener("click",()=>{this.hireZone="taihang",this.callbacks.refreshHub()}),s.querySelector("#hz-ww")?.addEventListener("click",()=>{this.hireZone="wangwu",this.callbacks.refreshHub()}),s.querySelector("#hire-worker-btn").addEventListener("click",()=>this.callbacks.hireWorker(this.hireZone)),t.appendChild(s);const a=document.createElement("div");a.className="shop-section",a.innerHTML='<h3><span>移山子孙名单</span></h3><div id="w-list"></div>';const l=a.querySelector("#w-list");if(i.workers.length===0)l.innerHTML='<div class="list-row"><span>暂未召集子孙，召集后他们会自主爬山挖矿并送货，工具可一路升级为挖掘机和神机。</span></div>';else{const c={seeking_mine:"寻找矿面",walking_mine:"爬山赶路",mining:"挖掘中",returning_sell:"送货中",piloting:"驾驶中",done:"低处已空"},h=document.createElement("table");h.className="warehouse-table crew-table",h.innerHTML=`
        <thead>
          <tr>
            <th>子孙</th>
            <th>当前装备</th>
            <th>背篓</th>
            <th>已挖</th>
            <th>机械升级</th>
            <th>背篓升级</th>
          </tr>
        </thead>
        <tbody></tbody>
      `;const d=h.querySelector("tbody");for(const f of i.workers){const p=Ti[f.toolId],g=i.getWorkerNextTool(f),_=se(f.backpack),m=i.getWorkerBagCapacity(f),u=i.getWorkerNextBag(f),y=document.createElement("tr");y.innerHTML=`
          <td>
            <strong>#${f.name.replace("愚公子孙 #","")}</strong>
            <div class="crew-sub">${f.zone==="wangwu"?"王屋":"太行"} · ${c[f.state]||f.state}${e.wangwuUnlocked&&!f.assignedMachineId?' <button type="button" class="tiny-button swap-z">改派</button>':""}</div>
          </td>
          <td class="wh-num">${p.name}</td>
          <td class="wh-num">${_}/${m}</td>
          <td class="wh-num"><b>${f.totalMined||0}</b></td>
          <td class="wh-toggle-col">
            ${g?`<button class="tiny-button primary upg-t" title="升级为：${g.name}" ${e.canAfford(g.price)?"":"disabled"}>${Zc(g.price)}金</button>`:'<span class="price-tag">满级</span>'}
          </td>
          <td class="wh-sell-col">
            ${u?`<button class="tiny-button primary upg-b" title="扩容至：${u.capacity}格" ${e.canAfford(u.price)?"":"disabled"}>${Zc(u.price)}金</button>`:'<span class="price-tag">满级</span>'}
          </td>
        `,y.querySelector(".upg-t")?.addEventListener("click",()=>this.callbacks.upgradeWorkerTool(f.id)),y.querySelector(".upg-b")?.addEventListener("click",()=>this.callbacks.upgradeWorkerBag(f.id)),y.querySelector(".swap-z")?.addEventListener("click",()=>this.callbacks.reassignWorker(f.id,f.zone==="wangwu"?"taihang":"wangwu")),d.appendChild(y)}l.appendChild(h)}t.appendChild(a)}renderStationModal(t,e,i){const n=`
  <div class="station-guide-flow">
    <svg viewBox="0 0 560 132" class="station-guide-svg" aria-label="中转站分叉汇流与直连图解">
      <defs>
        <pattern id="rail-ties" width="12" height="10" patternUnits="userSpaceOnUse">
          <rect x="0" y="2" width="12" height="6" fill="none"/>
          <rect x="2" y="1" width="3" height="8" fill="#6f4c2e"/>
          <rect x="0" y="2" width="12" height="1.5" fill="#9da7b1"/>
          <rect x="0" y="6.5" width="12" height="1.5" fill="#9da7b1"/>
        </pattern>
      </defs>

      <!-- Branch 1: West branch -> curves into Top of Hub #1 -->
      <path d="M 94 34 L 291 34 L 291 46" fill="none" stroke="#8f673c" stroke-width="8"/>
      <path d="M 94 34 L 291 34 L 291 46" fill="none" stroke="#c3ccd4" stroke-width="3" stroke-dasharray="6 4"/>
      <!-- Branch 2: New mine branch -> directly into Left of Hub #1 -->
      <path d="M 94 74 L 268 74" fill="none" stroke="#8f673c" stroke-width="8" opacity="0.72"/>
      <path d="M 94 74 L 268 74" fill="none" stroke="#c3ccd4" stroke-width="3" stroke-dasharray="4 4"/>
      <!-- Trunk: Right of Hub #1 -> Main Sell Point -->
      <rect x="314" y="69" width="136" height="10" fill="url(#rail-ties)"/>

      <!-- Flow arrows -->
      <polygon points="240,22 230,17 230,27" fill="#f39c12"/>
      <line x1="126" y1="22" x2="231" y2="22" stroke="#f39c12" stroke-width="2"/>
      <polygon points="236,88 226,83 226,93" fill="#f39c12" opacity="0.85"/>
      <line x1="126" y1="88" x2="227" y2="88" stroke="#f39c12" stroke-width="2" stroke-dasharray="3 3" opacity="0.85"/>
      <polygon points="442,57 430,51 430,63" fill="#f39c12"/>
      <line x1="336" y1="57" x2="431" y2="57" stroke="#f39c12" stroke-width="2.5" stroke-dasharray="4 3"/>

      <!-- Branch Station #2 -->
      <rect x="48" y="14" width="44" height="40" rx="3" fill="#8f673c" stroke="#2f2010" stroke-width="2"/>
      <rect x="46" y="12" width="48" height="6" fill="#d4a638" stroke="#2f2010" stroke-width="1.5"/>
      <circle cx="84" cy="7" r="4" fill="#58e06e" stroke="#1d3b22" stroke-width="1.5"/>
      <text x="70" y="38" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff7d6">#2</text>
      <text x="70" y="63" text-anchor="middle" font-size="10" font-weight="bold" fill="#2c2419">西山支线</text>

      <!-- Branch Station #3 (New mine area) -->
      <rect x="48" y="68" width="44" height="40" rx="3" fill="#8f673c" stroke="#2f2010" stroke-width="2" opacity="0.82"/>
      <rect x="46" y="66" width="48" height="6" fill="#d4a638" stroke="#2f2010" stroke-width="1.5" opacity="0.82"/>
      <text x="70" y="92" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff7d6">#3</text>
      <text x="70" y="121" text-anchor="middle" font-size="10" font-weight="bold" fill="#5b4322">分叉新矿区</text>

      <!-- Minecart on branch 1 -->
      <rect x="166" y="25" width="24" height="14" rx="2" fill="#5c646d" stroke="#1f2326" stroke-width="2"/>
      <rect x="170" y="22" width="16" height="4" fill="#9ca39b"/>
      <text x="178" y="51" text-anchor="middle" font-size="9" fill="#5b4322">1站配1车</text>

      <!-- Hub Station #1 -->
      <rect x="268" y="48" width="46" height="44" rx="3" fill="#8f673c" stroke="#2f2010" stroke-width="2"/>
      <rect x="266" y="46" width="50" height="7" fill="#d4a638" stroke="#2f2010" stroke-width="1.5"/>
      <circle cx="306" cy="40" r="4" fill="#58e06e" stroke="#1d3b22" stroke-width="1.5"/>
      <text x="291" y="75" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff7d6">#1</text>
      <text x="291" y="108" text-anchor="middle" font-size="10" font-weight="bold" fill="#2c2419">枢纽中转站</text>
      <text x="291" y="121" text-anchor="middle" font-size="9" fill="#5b4322">（多轨在此汇聚）</text>

      <!-- Minecart on trunk -->
      <rect x="366" y="60" width="28" height="15" rx="2" fill="#5c646d" stroke="#1f2326" stroke-width="2"/>
      <rect x="370" y="56" width="20" height="5" fill="#e2b642"/>
      <circle cx="373" cy="76" r="3" fill="#222"/>
      <circle cx="387" cy="76" r="3" fill="#222"/>
      <text x="380" y="94" text-anchor="middle" font-size="10" fill="#5b4322">干线拉回</text>

      <!-- Main Sell Point -->
      <rect x="450" y="42" width="102" height="58" rx="4" fill="#d4a638" stroke="#473308" stroke-width="2"/>
      <rect x="458" y="50" width="86" height="42" fill="#8b6220"/>
      <circle cx="534" cy="56" r="10" fill="#ffe46b" stroke="#6c4b0c" stroke-width="2"/>
      <text x="534" y="60" text-anchor="middle" font-size="11" font-weight="bold" fill="#6c4b0c">金</text>
      <text x="501" y="75" text-anchor="middle" font-size="12" font-weight="bold" fill="#fff8d4">主售卖点</text>
      <text x="501" y="116" text-anchor="middle" font-size="10" font-weight="bold" fill="#2c2419">自动结算金币</text>
    </svg>
  </div>
  <div class="station-guide-cards">
    <div class="station-guide-card">
      <div class="station-guide-badge">1 · 直线只建1个站</div>
      <p>同一条直路<strong>不要</strong>连放多个中转站！最前线放 <strong>1 个</strong>，铁轨直接铺通连回主售卖点最省矿车。</p>
    </div>
    <div class="station-guide-card">
      <div class="station-guide-badge">2 · 分叉才需多中转站</div>
      <p>当<strong>不同方向开新矿区</strong>时，在支线建新中转站并入枢纽站（如 #2→#1），就能共用干线。</p>
    </div>
    <div class="station-guide-card">
      <div class="station-guide-badge">3 · 1站配1车+动力轨</div>
      <p>点开中转站即可派车、升级或收回本站矿车。路线较长时，每 10 格铺 1 根动力铁轨可加速。</p>
    </div>
  </div>
  <div class="bp-actions" style="margin-top:10px;justify-content:flex-end">
    <button id="st-guide-back" class="primary" type="button">返回管理</button>
  </div>
`;if(!t){this.closeModal();return}const s=e.getStationUsed(t),r=t.capTier??0,a=e.getStationCapacity(t),l=hn[r+1],c=!!(l&&i.canAfford(l.price)),h=ge.map(g=>t.inventory[g.id]||0).join(",");j("station-title").textContent=t.name;let d="未连通主售卖点";t.connected&&(t.nextHop?.kind==="main_sell"?d=`直达主售卖点 · ${t.distToMain} 格`:t.nextHop?.kind==="temp_sell"&&(d=`经${e.stations.get(t.nextHop.stationId)?.name||"下游中转站"}中转 · 全程 ${t.distToMain} 格`));const f=j("station-body");if(f.dataset.stationId!==t.id){f.dataset.stationId=t.id,this._lastStationRenderKey="",this.stationCartRows=new Map,this.selectedStationCartId=null,f.innerHTML=`
        <div id="station-manage-panel">
          <p id="st-conn-desc" class="station-route"></p>
          <div class="fleet-heading">
            <h3>本站矿车 <span id="st-cart-count"></span></h3>
            <span id="st-dispatch-note"></span>
            <button type="button" id="st-dispatch" class="primary" aria-describedby="st-dispatch-note">派出矿车</button>
          </div>
          <div class="station-fleet">
            <div id="st-cart-list" role="group" aria-label="本站矿车"></div>
            <section id="st-cart-detail" aria-labelledby="st-cart-name" hidden>
              <div class="cart-detail-heading"><img id="st-cart-icon" alt=""><strong id="st-cart-name"></strong></div>
              <p id="st-cart-route"></p>
              <p id="st-cart-cost"></p>
              <div class="cart-actions">
                <button type="button" id="st-cart-upgrade" class="primary"></button>
                <button type="button" id="st-cart-recall" class="secondary"></button>
              </div>
            </section>
          </div>
          <div class="station-stock">
            <div class="station-stock-heading">
              <button type="button" id="st-stock-toggle" aria-expanded="false" aria-controls="st-inv-strip">站内库存 <span id="st-stock-count"></span></button>
              <button type="button" id="st-upgrade-cap" class="primary"></button>
            </div>
            <div class="resource-strip" id="st-inv-strip" hidden></div>
          </div>
        </div>
        <div id="station-help-panel" class="shop-section station-help-panel" hidden>
          ${n}
        </div>
      `,j("st-upgrade-cap").addEventListener("click",()=>this.callbacks.upgradeStationCap(t.id)),j("st-stock-toggle").onclick=_=>{const m=j("st-inv-strip");m.hidden=!m.hidden,_.currentTarget.setAttribute("aria-expanded",String(!m.hidden))},j("st-dispatch").addEventListener("click",()=>this.callbacks.dispatchStationCart(t.id)),j("st-cart-upgrade").onclick=()=>this.callbacks.upgradeStationCart(t.id,this.selectedStationCartId),j("st-cart-recall").onclick=_=>this.callbacks.recallStationCart(t.id,this.selectedStationCartId,_.currentTarget.dataset.dropCargo==="true"),j("st-guide-back")?.addEventListener("click",()=>this._toggleStationHelp(!1));const g=j("station-help-btn");g&&!g.dataset.bound&&(g.dataset.bound="1",g.addEventListener("click",()=>this._toggleStationHelp()))}this._toggleStationHelp(this.stationHelpOpen),j("st-conn-desc").textContent=d,j("st-conn-desc").classList.toggle("disconnected",!t.connected),j("st-stock-count").textContent=`${s} / ${a}${t.full?" · 已满仓":""}`,this._renderStationFleet(t,e,i),this._lastStationRenderKey!==h&&(this._lastStationRenderKey=h,j("st-inv-strip").innerHTML=ge.map(g=>{const _=t.inventory[g.id]||0;return _>0?`<span class="res-chip"><img src="${this.renderer.getBlockIcon(g.blockId)}" alt="${g.name}">${g.name} × ${_}</span>`:""}).filter(Boolean).join("")||'<span style="font-size:12px;color:#555">当前空仓</span>');const p=j("st-upgrade-cap");l?(p.className="primary",p.disabled=!c,p.textContent=`扩建仓库 ${a}→${l.capacity} (${l.price}金)`):(p.className="secondary",p.disabled=!0,p.textContent=`容量已满级 (${a})`)}_renderStationFleet(t,e,i){const n=e.minecarts.filter(y=>y.stationId===t.id);j("st-cart-count").textContent=`${n.length} 辆`;const s=e.getDispatchIssue(t);j("st-dispatch").disabled=!!s;const r=i.getBestMinecartTierInInventory();j("st-dispatch-note").textContent=s||`待派：${r.spec.name}（${r.spec.capacity} 格）`;const a=n.find(y=>y.id===this.selectedStationCartId)??n[0];this.selectedStationCartId=a?.id??null;for(const[y,v]of this.stationCartRows)n.some(x=>x.id===y)||(v.remove(),this.stationCartRows.delete(y));for(const y of n){let v=this.stationCartRows.get(y.id);v||(v=document.createElement("button"),v.type="button",v.className="station-cart",v.setAttribute("aria-controls","st-cart-detail"),v.innerHTML=`<span class="cart-row-head"><img alt=""><strong></strong><span class="cart-state"></span></span>
          <span class="cart-load"><span class="cart-meter"><i></i></span><span class="cart-quantity"></span></span>`,v.querySelector("strong").textContent=`#${y.id.replace(/^cart_/,"")}`,v.onclick=()=>{this.selectedStationCartId=y.id,this._renderStationFleet(t,e,i)},this.stationCartRows.set(y.id,v),j("st-cart-list").appendChild(v));const x=i.getCartTierSpec(y.tier),E=se(y.cargo);v.setAttribute("aria-pressed",String(y===a));const w=y.status==="blocked"?"受阻":y.recallAfterDelivery?"待收回":Yc[y.status],S=[x.materialId,E,w].join("/");v.dataset.signature!==S&&(v.dataset.signature=S,v.dataset.status=y.status,v.querySelector("img").src=this.matIcons[x.materialId],v.querySelector(".cart-state").textContent=w,v.querySelector(".cart-quantity").textContent=`${E}/${x.capacity}`,v.querySelector(".cart-meter i").style.width=`${Math.min(100,E/x.capacity*100)}%`)}if(j("st-cart-detail").hidden=!a,!a)return;const l=i.getCartTierSpec(a.tier),c=e.getCartUpgrade(a),h=se(a.cargo),d=j("st-cart-icon");d.getAttribute("src")!==this.matIcons[l.materialId]&&(d.src=this.matIcons[l.materialId]),j("st-cart-name").textContent=`${l.name} #${a.id.replace(/^cart_/,"")}`;const f=e.stations.get(a.targetStationId)?.name||"主售卖点";j("st-cart-route").textContent=[a.reason||Yc[a.status],t.connected?`运往${f}`:""].filter(Boolean).join(" · ");const p=c?`升级材料　${Yo(c.cost,i)}`:"",g=j("st-cart-cost");g.innerHTML!==p&&(g.innerHTML=p),g.hidden=!c;const _=j("st-cart-upgrade");_.textContent=c?`升级 ${l.capacity} → ${c.tier.capacity} 格`:"矿车已满级",_.disabled=!c||!i.canAffordRecipe(c.cost);const m=j("st-cart-recall"),u=h>0&&a.status==="blocked";m.dataset.dropCargo=String(u),m.disabled=a.recallAfterDelivery&&!u,u?m.textContent="立即收回（货落在车旁）":a.recallAfterDelivery?m.textContent="已安排送达后收回":m.textContent=h>0?"送完这趟后收回":"收回空车"}}const Zo=1/20,jc={[z.RARE_ORE]:5,[z.GOLD_ORE]:4,[z.REDSTONE_ORE]:3,[z.IRON_ORE]:2,[z.COAL_ORE]:1};function Y_(o){if(!o||o.length===0)return z.STONE;let t=o[0].blockId,e=jc[t]||0;for(let i=1;i<o.length;i++){const n=o[i].blockId,s=jc[n]||0;s>e&&(e=s,t=n)}return t}class Z_{constructor(){this.bus=new Qh,this.registry=new Jh,this.audio=new U_,this.saveStore=new B_,this.mode="title",this.waitForTitleView=!0,this.waitForPlayerView=!1,this.savedData=null,this.storyTutorial=new Cd,this.world=new fl(this.registry,2026),gl(this.world),this.drops=new ad(this.world,this.bus),this.economy=new cd(this.bus),this.mining=new dd(this.world,this.economy,this.drops,this.bus),this.logistics=new fd(this.world,this.economy,this.bus),this.logistics.setupStarterDemoLine(),this.workerMachine=new xd(this.world,this.economy,this.logistics,this.drops,this.bus),this.build=new vd(this.world,this.economy,this.logistics,this.workerMachine,this.bus),this.player=new Sd(this.world,this.economy,this.logistics,this.workerMachine,this.bus),this.overview=new Td(this.world.sizeX,this.world.sizeZ),this.canvas=document.getElementById("world-canvas");const t=window.matchMedia("(pointer:coarse)").matches;this.renderer=new b_({canvas:this.canvas,world:this.world,registry:this.registry,coarse:t}),this.hotbarIndex=0,this.currentAimHit=null,this.currentTargetLabel="",this.isCurrentlyMining=!1,this.facilityBreakTarget=null,this.facilityBreakProgress=0,this.input=new T_({canvas:this.canvas,callbacks:{onUserGesture:()=>this.audio.unlock(),isBuildMode:()=>this.build.active,isOverviewMode:()=>this.overview.active,canTouchTapAction:()=>this._canTouchTapAction(),onTouchTapAction:()=>this._handleTouchTapAction(),onEscape:()=>this._handleEscape(),onToggleOverview:()=>this._toggleOverviewMode(),onOverviewPan:(e,i)=>{this.overview.panByPixels(e,i),this.ui.updateOverviewPreset(this.overview.presetId)},onOverviewOrbit:(e,i)=>{this.overview.orbit(-e*.006,i*.005),this.ui.updateOverviewPreset(this.overview.presetId)},onOverviewZoom:e=>{this.overview.zoom(e*24),this.ui.updateOverviewPreset(this.overview.presetId)},onOverviewPinch:e=>{this.overview.zoomByFactor(e),this.ui.updateOverviewPreset(this.overview.presetId)},onInteract:()=>this._handleInteract(),onUseOrPlace:()=>this._handleRightClickOrPlace(),onDropItem:()=>this._handleDropOne(),onToggleBuild:()=>{},onOpenHub:()=>this._openEngineeringHub("storage"),onRotateBuild:()=>{this.build.active&&(this.audio.play("click"),this.build.rotate())},onBuildConfirm:()=>this._confirmBuild(),onSelectHotbar:e=>this._selectHotbar(e),onCycleHotbar:e=>this._selectHotbar((this.hotbarIndex+e+je.length)%je.length)}}),this.ui=new $_({audio:this.audio,renderer:this.renderer,callbacks:{startGame:()=>this.startPlay(),advanceStory:()=>this._advanceStory(!0),chooseStoryReply:e=>this._chooseStoryReply(e),skipStory:()=>this._finishStory(!0),skipTutorial:()=>this._skipTutorial(),openHub:()=>this._openEngineeringHub("storage"),pause:()=>this.pauseGame(),resume:()=>this.resumeGame(),save:e=>this.saveGame(e),returnHome:()=>this.returnHome(),resetSave:()=>this.resetNewWorld(),toggleQuality:()=>this.toggleQuality(),addDevGold:e=>this._addDevGold(e),selectHotbar:e=>this._selectHotbar(e),toggleBuild:()=>this._toggleBuildMode(),toggleOverview:()=>this._toggleOverviewMode(),exitOverview:()=>this._setOverviewActive(!1,{lock:!1}),setOverviewPreset:e=>this._setOverviewPreset(e),zoomOverview:e=>{this.overview.zoom(e*28),this.ui.updateOverviewPreset(this.overview.presetId)},enterBuild:e=>this.build.enter(e),exitBuild:()=>this.build.exit(),rotateBuild:()=>this.build.rotate(),confirmBuild:()=>this._confirmBuild(),interact:()=>this._handleInteract(),onModalChange:e=>{const i=this.mode==="play"&&!e;this.input.setActive(i,{lock:i&&!this.overview.active})},refreshHub:()=>this._refreshHubIfOpen(),refreshStation:e=>this._refreshStationModal(e),sellAll:()=>{if(!this.player.isNearMainSell()){this.audio.play("warning"),this.ui.toast("必须回到愚公村主售卖点才能出售物资！");return}const e=this.economy.sellAllBackpack({x:this.player.x,y:this.player.y+1.8,z:this.player.z},{atMainSell:!0});e.totalGold>0&&this.ui.toast(`售出 ${e.totalSold} 块物资，获得 +${e.totalGold} 金！`),this._refreshHubIfOpen()},sellResource:e=>{if(!this.player.isNearMainSell())return;const i=this.economy.sellResource(e,null,{atMainSell:!0});i.gold>0&&(this.storyTutorial.recordSale(i.gold),this.audio.play("coin"),this.ui.toast(`出售获得 +${i.gold} 金！`)),this._refreshHubIfOpen()},deliverOrder:e=>{const i=this.economy.deliverOrder(e,{atMainSell:this.player.isNearMainSell()});i.ok?(this.audio.play("upgrade"),this.ui.toast(`订单「${i.order.title}」交付成功！+${i.order.reward} 金`),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(i.reason)),this._refreshHubIfOpen()},craftTool:e=>{const i=this.economy.craftTool(e);i.ok?(this.storyTutorial.tutorialActive&&(e==="wood_pick"||e==="stone_pick")&&(this.hotbarIndex=0),this.audio.play(i.equippedOnly?"click":"upgrade"),this.ui.toast(i.equippedOnly?`已装备 ${i.tool.name}`:`已制作「${i.tool.name}」并装备！`),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(i.reason)),this._refreshHubIfOpen()},craftSupply:e=>{const i=this.economy.craftSupply(e);i.ok?(this.audio.play("build"),this.ui.toast(`已制作 ${i.recipe.name}，可从底部随身栏选中使用。`),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(i.reason)),this._refreshHubIfOpen()},startSmelt:(e,i)=>{const n=this.economy.startSmelt(e,i);n.ok?(this.audio.play("build"),this.ui.toast(`已投入 ${n.count} 块矿石与 ${n.coalNeeded} 煤炭开炉烧炼！`)):(this.audio.play("warning"),this.ui.toast(n.reason)),this._refreshHubIfOpen()},upgradeFurnaceSpeed:()=>{const e=this.economy.upgradeFurnaceSpeed();e.ok?(this.audio.play("upgrade"),this.ui.toast(`🔥 熔炉已升级：${e.tier.name}！`),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(e.reason)),this._refreshHubIfOpen()},buyEnchant:e=>{const i=this.economy.buyEnchant(e);i.ok?(this.audio.play("era"),this.ui.toast(`附魔成功（Lv.${i.level}）！`),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(i.reason)),this._refreshHubIfOpen()},upgradeBackpack:()=>{const e=this.economy.upgradeBackpack();e.ok?(this.audio.play("upgrade"),this.ui.toast(`背囊扩容：${e.tier.name}（${e.tier.capacity} 格）！`),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(e.reason)),this._refreshHubIfOpen()},hireWorker:e=>{const i=this.workerMachine.hireWorker(e);i.ok?(this.audio.play("upgrade"),this.ui.toast(`已召集 ${i.worker.name} 加入移山工程！`),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(i.reason)),this._refreshHubIfOpen()},upgradeDormitory:()=>{const e=this.economy.upgradeDormitory();e.ok?(this.audio.play("upgrade"),this.ui.toast(`族居已扩建：${e.tier.name}！`),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(e.reason)),this._refreshHubIfOpen()},upgradeWorkerBag:e=>{const i=this.workerMachine.upgradeWorkerBag(e);i.ok?(this.audio.play("upgrade"),this.ui.toast(`${i.worker.name} 背篓已升级：${i.tier.name}！`),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(i.reason)),this._refreshHubIfOpen()},dispatchStationCart:e=>this._finishStationAction(e,this.logistics.dispatchStationCart(e),"build"),upgradeStationCart:(e,i)=>this._finishStationAction(e,this.logistics.upgradeStationCart(e,i),"upgrade"),recallStationCart:(e,i,n)=>this._finishStationAction(e,this.logistics.recallStationCart(e,i,n,this.drops),"build"),upgradeStationCap:e=>{const i=this.logistics.upgradeStationCapacity(e);i.ok?(this.audio.play("upgrade"),this.ui.toast(`「${i.station.name}」容量已升级：${i.tier.name}！`),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(i.reason)),this._refreshHubIfOpen(),this.ui.modal==="station-modal"&&this.ui.stationModalId&&this._refreshStationModal(this.ui.stationModalId)},upgradeWorkerTool:e=>{const i=this.workerMachine.upgradeWorkerTool(e);i.ok?(this.audio.play("upgrade"),this.ui.toast(`${i.worker.name}已换装「${i.tool.name}」！`),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(i.reason)),this._refreshHubIfOpen()},reassignWorker:(e,i)=>{this.workerMachine.reassignWorkerZone(e,i)&&(this.audio.play("click"),this.ui.toast(`已改派至${i==="wangwu"?"王屋山":"太行山"}`),this._refreshHubIfOpen())},assignDriver:e=>{const i=this.workerMachine.assignDriver(e);i.ok?(this.audio.play("upgrade"),this.ui.toast(`${i.worker.name}已进入「${i.machine.name}」驾驶室并启动作业！`),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(i.reason)),this._refreshHubIfOpen()},unassignDriver:e=>{this.workerMachine.unassignDriver(e)&&(this.audio.play("click"),this.ui.toast("司机已下机，恢复徒步采矿"),this.saveGame(!1)),this._refreshHubIfOpen()},reclaimMachine:e=>{const i=this.workerMachine.machines.find(s=>s.id===e);if(!i)return;const n=this.build._reclaimTarget({type:"machine",entity:i});n.ok&&(this.audio.play("reclaim"),this.ui.toast(`已回收 ${n.label}，返还 ${n.refund} 金`),this.saveGame(!1)),this._refreshHubIfOpen()},depositStorage:(e,i)=>{const n=this.economy.depositToStorage(e,i);n.moved>0?(this.audio.play("build"),this.ui.toast(`已将 ${n.moved} 块${me[e]?.name||""}存入村营储物箱`),this.saveGame(!1)):this.audio.play("warning"),this._refreshHubIfOpen()},sellStorageResource:e=>{const i=this.economy.sellStorageResource(e);i.sold>0?(this.audio.play("coin"),this.ui.toast(`已出售仓库中 ${i.sold} 块${me[e]?.name||""}，获得 +${i.gold} 金！`),this.saveGame(!1)):this.audio.play("warning"),this._refreshHubIfOpen()},setSellLock:(e,i)=>{this.economy.setSellLock(e,i),this.audio.play("click");const n=me[e]?.name||e;this.ui.toast(`${n} 设为：${i?"留存入库":"卖出"}`),this.saveGame(!1),this._refreshHubIfOpen()},setAllSellLocks:e=>{this.economy.setAllSellLocks(e),this.audio.play("click"),this.ui.toast(`全部资源已设为：${e?"留存入库":"卖出"}`),this.saveGame(!1),this._refreshHubIfOpen()},stationReclaim:e=>{const i=this.logistics.stations.get(e);if(!i)return;const n=this.build._reclaimTarget({type:"temp_sell",entity:i});n.ok&&(this.audio.play("reclaim"),this.ui.closeModal(),this.ui.toast(`已拆除回收 ${n.label}`),this.saveGame(!1))},stationSell:e=>{if(!this.logistics.stations.get(e))return;const n=this.logistics.removeTempSellPoint(e);if(!n)return;for(const[r,a]of Object.entries(n.inventory))a>0&&this.drops.spawn(r,a,n.x+.5,n.y+.5,n.z+.5);const s=260;this.economy.addGold(s,"sell_station",{x:n.x+.5,y:n.y+1.5,z:n.z+.5}),this.audio.play("coin"),this.ui.closeModal(),this.ui.toast(`已卖掉「${n.name}」，获得 +${s} 金！`),this.saveGame(!1)}}}),this.ui.updateQualityButtons(this.renderer.quality),this.frameTimes=[],this.perfClock=0,this.hudClock=0,this.autoSaveClock=0,this.mineSoundClock=0,this.logicAccum=0,this.guideTargets=[],this.lastFrameTime=performance.now(),this._wireBusEvents(),window.addEventListener("resize",()=>this.renderer.resize()),document.addEventListener("visibilitychange",()=>{document.hidden||(this.lastFrameTime=performance.now())}),window.addEventListener("beforeunload",()=>{(this.mode==="play"||this.mode==="pause")&&this.saveGame(!1)})}_wireBusEvents(){this.bus.on("blocksMined",({blocks:t,source:e})=>{e==="player"&&(this.audio.playBreak(Y_(t)),this.storyTutorial.recordMined(t));for(const i of t)this.renderer.burst(i.x,i.y,i.z,i.blockId,e==="player"?10:5)}),this.bus.on("dropPickedUp",()=>{this.audio.play("coin")}),this.bus.on("sold",({totalGold:t,totalStored:e,worldPos:i})=>{if(this.storyTutorial.recordSale(t),this.audio.play("coin"),i){const n=[];t>0&&n.push(`+${t} 金`),e>0&&n.push(`入库 ${e}`),n.length>0&&this.renderer.entities.spawnFloatingText(n.join(" · "),i.x,i.y,i.z,"#ffe464")}}),this.bus.on("cartRecalled",({label:t})=>{this.ui.toast(t),this.saveGame(!1)}),this.bus.on("stationDeposited",({station:t,moved:e,worldPos:i})=>{this.audio.play("coin"),i&&this.renderer.entities.spawnFloatingText(`自动卸货 ×${e}`,i.x,i.y,i.z,"#a8ff8c"),this.ui.toast(`已自动将 ${e} 块物资卸入「${t.name}」${t.connected?"（矿车将自动接力运回变现/入库）":"（连上铁轨即可自动运走）"}`,2200)}),this.bus.on("logisticsSold",({totalGold:t,totalStored:e,worldPos:i,source:n})=>{if(i){const s=n==="worker"?"子孙":n==="machine"?"机械":"矿车",r=[];t>0&&r.push(`+${t} 金`),e>0&&r.push(`入库 ${e}`),r.length>0&&this.renderer.entities.spawnFloatingText(`${s} ${r.join(" · ")}`,i.x,i.y,i.z,"#9cf5ff")}}),this.bus.on("smeltCompleted",({total:t})=>{this.audio.play("upgrade"),this.ui.toast(`🔥 村营熔炉烧炼完成（+${t} 锭）！`,2600),this._refreshHubIfOpen()}),this.bus.on("milestoneClaimed",t=>{this.audio.play("era");const e=t.zone==="wangwu"?"王屋山":"太行山";this.ui.toast(`🎉 ${e} ${t.label}！奖励 +${t.gold} 金！`,4200),this.saveGame(!1)}),this.bus.on("wangwuUnlocked",({byMilestone:t})=>{t&&this.ui.toast("⛰ 王屋山施工封锁已解除！可前往东北开采金矿与玄玉晶！",4200)}),this.bus.on("victory",t=>{this.audio.play("era"),this.ui.showVictory(t,Rd),this.saveGame(!1)}),this.bus.on("warning",({message:t})=>{this.audio.play("warning"),this.ui.toast(t,2800)}),this.bus.on("bottleneck",({message:t})=>{this.ui.toast(t,3200)}),this.bus.on("buildModeChanged",({active:t})=>{t&&this.ui.renderBuildPalette(this.build)})}async boot(){try{this.savedData=await this.saveStore.load();let t="";if(this.savedData){this._applySave(this.savedData);const e=this.world.getOverallProgress();t=`已检测到存档 · ${this.economy.gold} 金 · 总移山进度 ${e.percent.toFixed(2)}%`}this.ui.setMode("title",!!this.savedData,t),this.lastFrameTime=performance.now(),requestAnimationFrame(e=>this._loop(e))}catch(t){this.ui.showFatal(t?.message||"未知初始化错误")}}_applySave(t){this.world.importDelta(t.world),this.economy.deserialize(t.economy),this.logistics.deserialize(t.logistics),this.workerMachine.deserialize(t.workerMachine),this.player.deserialize(t.player),t.drops&&this.drops.deserialize(t.drops),this.storyTutorial.restore(t.onboarding,this._hudState())}startPlay(){this.mode==="title"&&(this.audio.unlock(),this.audio.setMusicActive(!0),this.storyTutorial.storySeen?this._enterPlay(!0):this.waitForTitleView||this.renderer.dirtyQueue.size>0?(this.mode="story-loading",this.ui.setMode(this.mode)):this._beginStory())}_beginStory(){this.mode="story",this.ui.setMode("story"),this.ui.onboarding.renderIntro(this.storyTutorial.introLine,{closing:!1,dt:0,progress:0})}_advanceStory(t){this.mode==="story"&&(this.storyTutorial.advanceIntro(),this.storyTutorial.introLine?this.ui.onboarding.renderIntro(this.storyTutorial.introLine,{closing:!1,dt:0,progress:0}):this._finishStory(t))}_chooseStoryReply(t){this.mode==="story"&&(this.storyTutorial.chooseIntroReply(t)&&this.storyTutorial.introLine?this.ui.onboarding.renderIntro(this.storyTutorial.introLine,{closing:!1,dt:0,progress:0}):this._advanceStory(!0))}_finishStory(t=!1){this.mode==="story"&&(this.storyTutorial.finishIntro(),this._enterPlay(t),this.saveGame(!1))}_enterPlay(t){this.mode="play",this.waitForPlayerView=!0,this.ui.setMode("play"),this.input.setActive(!0,{lock:t}),this.ui.updateHUD(this._hudState()),this._updateTutorial(0)}_skipTutorial(){this.storyTutorial.tutorialActive&&(this.storyTutorial.skipTutorial(),this._updateTutorial(0),this.saveGame(!1))}_updateTutorial(t){const e=this._hudState(),i=this.mode==="play"&&!this.ui.modal&&!this.overview.active;this.storyTutorial.sync(e);const n=this.storyTutorial.guide(e),s=this.storyTutorial.updateNotice(t,i);this.ui.onboarding.renderGuide(n,this.storyTutorial.tutorialStep,i),this.ui.onboarding.renderNotice(s),this.guideTargets=i?n?.targets??this.storyTutorial.noticeTargets(s,this.world):[]}_updatePauseSummary(){const t=this.world.getMountainProgress("taihang"),e=this.world.getMountainProgress("wangwu");document.getElementById("pause-summary").textContent=`金币 ${this.economy.gold.toLocaleString()} · 太行 ${t.percent.toFixed(2)}% · 王屋 ${e.percent.toFixed(2)}%`}_addDevGold(t){const e=this.economy.addGold(t,"dev");e<=0||(this._updatePauseSummary(),this.ui.updateHUD(this._hudState()),this.ui.toast(`开发者加币：+${e.toLocaleString()} 金（当前 ${this.economy.gold.toLocaleString()} 金）`))}pauseGame(){this.mode==="play"&&(this.mode="pause",this.input.setActive(!1),this._updatePauseSummary(),this.ui.openModal("pause-modal"),this._updateTutorial(0))}resumeGame(){this.ui.closeModal(!1),this.mode="play",this.input.setActive(!0,{lock:!this.overview.active}),this._updateTutorial(0)}async returnHome(){await this.saveGame(!1),this._setOverviewActive(!1),this.build.exit(),this.ui.closeModal(!1),this.mode="title",this.input.setActive(!1),this.audio.setMusicActive(!1);const t=this.world.getOverallProgress();this.ui.setMode("title",!0,`已保存进度 · ${this.economy.gold} 金 · 总移山进度 ${t.percent.toFixed(2)}%`)}async resetNewWorld(){await this.saveStore.clear(),this._setOverviewActive(!1),this.savedData=null,this.world=new fl(this.registry,2026),gl(this.world),this.drops.world=this.world,this.drops.reset(),this.economy.reset(),this.mining.world=this.world,this.logistics.world=this.world,this.logistics.reset(),this.logistics.setupStarterDemoLine(),this.workerMachine.world=this.world,this.workerMachine.reset(),this.build.world=this.world,this.build.exit(),this.player.world=this.world,this.player.reset(),this.storyTutorial.reset(),this.guideTargets=[],this.renderer.setWorld(this.world),this.waitForTitleView=!0,this.ui.setMode("title",!1),this.ui.toast("存档已清空，太行山与王屋山已重置！")}toggleQuality(){const t=this.renderer.quality==="high"?"low":"high";this.renderer.setQuality(t),this.ui.updateQualityButtons(t),this.ui.toast(`画质已切换为：${t==="low"?"低画质（流畅省电）":"高画质"}`)}async saveGame(t=!1){this.storyTutorial.sync(this._hudState());const e={version:qh,seed:this.world.seed,savedAt:Date.now(),world:this.world.exportDelta({binary:!0}),economy:this.economy.serialize(),logistics:this.logistics.serialize(),workerMachine:this.workerMachine.serialize(),player:this.player.serialize(),drops:this.drops.serialize(),onboarding:this.storyTutorial.serialize()};this.storyTutorial.dirty=!1;const i=await this.saveStore.save(e);return i&&(this.savedData=e),t&&this.ui.toast(i?"增量存档已保存至本机！":"保存失败：浏览器存储受限"),i}_selectHotbar(t){this.hotbarIndex=Math.max(0,Math.min(je.length-1,t)),this.audio.play("click")}_openEngineeringHub(t){this.ui.openHub(this.storyTutorial.hubTab(this.economy,t))}_toggleOverviewMode(){this.mode!=="play"||this.ui.modal||this._setOverviewActive(!this.overview.active,{lock:!1})}_setOverviewActive(t,{lock:e=!1}={}){const i=!!t;i!==this.overview.active&&(i?(this.build.active&&this.build.exit(),this.overview.enter("panorama",{snap:!0}),this.input.exitPointerLock(),this.input.reset(),this.isCurrentlyMining=!1,this.currentAimHit=null,this.currentTargetLabel="",this.renderer.setMiningHighlight(null,[],0),this.ui.setOverviewActive(!0,this.overview.presetId),this.audio.play("click"),this._updateTutorial(0)):(this.overview.exit(),this.input.reset(),this.ui.setOverviewActive(!1,null),e&&this.mode==="play"&&!this.ui.modal&&this.input.requestPointerLock(),this._updateTutorial(0)))}_setOverviewPreset(t){this.overview.active&&(this.overview.applyPreset(t,{snap:!1}),this.ui.updateOverviewPreset(this.overview.presetId))}_handleEscape(){if(this.ui.modal){this.ui.modal==="pause-modal"?this.resumeGame():this.ui.closeModal();return}if(this.overview.active){this._setOverviewActive(!1,{lock:!1}),this.audio.play("click");return}if(this.build.active){this.build.exit();return}this.pauseGame()}_raycastAABB(t,e,i,n,s,r,a,l,c){let h=0,d=c;const f=[[t.x,e.x,i,n],[t.y,e.y,s,r],[t.z,e.z,a,l]];for(const[p,g,_,m]of f)if(Math.abs(g)<1e-8){if(p<_||p>m)return null}else{let u=(_-p)/g,y=(m-p)/g;if(u>y&&([u,y]=[y,u]),h=Math.max(h,u),d=Math.min(d,y),h>d)return null}return h<c&&d>=0?h:null}_findInteractableAimed(){const t=this.player.getEyePosition(),e=this.player.getLookDirection(),i=this.world.raycast(t,e,si),n=this._findAimedFacility(i,t,e);if(n?.type==="temp_sell")return{kind:"station",id:n.entity.id};const s=i?Math.min(si,i.distance+.35):si;let r=null,a=s;const l=this.world.landmarks?.chiefPos;if(l){const c=this._raycastAABB(t,e,l.x-.5,l.x+.5,l.y,l.y+1.95,l.z-.5,l.z+.5,a);c!==null&&(a=c,r={kind:"chief",id:"chief"})}for(const c of this.workerMachine?.machines||[]){const h=this._raycastAABB(t,e,c.x,c.x+c.sizeX,c.y,c.y+2.2,c.z,c.z+c.sizeZ,a);h!==null&&(a=h,r={kind:"machine",id:c.id})}if(r)return r;if(i){const c=this.world.getBlock(i.x,i.y,i.z);if(c===z.WORKBENCH)return{kind:"workbench"};if(c===z.FURNACE)return{kind:"furnace"};if(c===z.STORAGE_CHEST)return{kind:"storage"};if(c===z.ENCHANT_TABLE)return{kind:"enchant"}}return null}_openInteractTarget(t){if(!t)return!1;if(t.kind==="chief"||t.kind==="storage")this.ui.openHub("storage");else if(t.kind==="workbench")this.ui.openHub("equip","sec-tools");else if(t.kind==="enchant")this.ui.openHub("equip","sec-enchant");else if(t.kind==="furnace")this.ui.openHub("craft","sec-furnace");else if(t.kind==="station")this.ui.openStationModal(t.id);else if(t.kind==="machine")this.ui.openHub("crew");else return!1;return!0}_handleInteract(){if(this.build.active){this._confirmBuild();return}const t=this._findInteractableAimed()??this.player.nearbyInteract;this._openInteractTarget(t)||this.ui.openHub("storage")}_canTouchTapAction(){return this.build.active||je[this.hotbarIndex].kind!=="tool"?!0:!!this._findInteractableAimed()}_handleTouchTapAction(){if(this.build.active){this._confirmBuild();return}const t=this._findInteractableAimed();this._openInteractTarget(t)||je[this.hotbarIndex].kind!=="tool"&&this._handleRightClickOrPlace()}_handleRightClickOrPlace(){const t=this._findInteractableAimed();if(this._openInteractTarget(t))return;const e=je[this.hotbarIndex];if(e.kind==="tool")return;const i=this.player.getEyePosition(),n=this.player.getLookDirection(),s=this.world.raycast(i,n,6.2),r=this.build.placeFromHotbar(e,s,this.player);r.ok?(this.audio.play("build"),this.renderer.swingHand(),(e.materialId==="temp_sell"||e.materialId==="minecart")&&this.ui.toast(`已放置：${r.placed}`,2600),this.saveGame(!1)):(this.audio.play("warning"),this.ui.toast(r.reason,2200))}_handleDropOne(){const t=je[this.hotbarIndex];let e=t.kind==="resource"?t.resourceId:null;if((!e||(this.economy.backpack[e]||0)<=0)&&(e=ge.find(i=>(this.economy.backpack[i.id]||0)>0)?.id??null),!!e&&this.economy.consumeResource(e,1)){const i=this.player.getLookDirection(),n=Math.hypot(i.x,i.z)||1,s=i.x/n,r=i.z/n;this.drops.spawn(e,1,this.player.x+s*1.4,this.player.y+1.25,this.player.z+r*1.4,{vx:s*5.4,vy:2.8,vz:r*5.4,pickupDelay:1.8}),this.audio.play("reclaim")}}_toggleBuildMode(){this.build.active?this.build.exit():this.build.enter()}_confirmBuild(){const t=this.build.confirm();if(t.ok){if(this.audio.play(this.build.selectedId==="reclaim"?"reclaim":"build"),this.renderer.swingHand(),t.label)this.ui.toast(t.refund?`已回收 ${t.label}（+${t.refund} 金）`:`已回收 ${t.label}`);else if(t.machine){const e=t.machine.driverId?`已架设「${t.spec.name}」并自动指派工人上车驾驶！`:`已架设「${t.spec.name}」，打开底部「工程」指派 1 名工人驾驶。`;this.ui.toast(e,3400)}this.saveGame(!1)}else this.audio.play("warning"),this.ui.toast(t.reason)}_refreshHubIfOpen(){this.ui.modal==="hub-modal"&&this.ui.renderHub(this._hudState())}_finishStationAction(t,e,i){this.audio.play(e.ok?i:"warning"),this.ui.toast(e.ok?e.label:e.reason),e.ok&&this.saveGame(!1),this._refreshStationModal(t)}_refreshStationModal(t){if(this.ui.modal==="station-modal"){const e=this.logistics.stations.get(t);this.ui.renderStationModal(e,this.logistics,this.economy)}}_hudState(){return{world:this.world,economy:this.economy,logistics:this.logistics,workerMachine:this.workerMachine,player:this.player,buildSystem:this.build,hotbarIndex:this.hotbarIndex,targetLabel:this.currentTargetLabel}}_findAimedFacility(t,e,i){const n=t?Math.min(si,t.distance+.6):si;let s=null,r=n;for(const l of this.logistics.minecarts){const c=this.logistics.getCartVisualPos(l),h=this._raycastAABB(e,i,c.x-.62,c.x+.62,c.y,c.y+1.05,c.z-.62,c.z+.62,r);h!==null&&(r=h,s=l)}if(s){const l=this.logistics.getCartVisualPos(s),c=this.economy.getCartTierSpec(s.tier??0),h=se(s.cargo);return{type:"minecart",id:s.id,x:Math.floor(l.x),y:Math.floor(l.y),z:Math.floor(l.z),entity:s,duration:.65,label:`${c.name} (${h}/${c.capacity}格) · 长按打落回收`}}if(!t)return null;const a=[{x:t.x,y:t.y+1,z:t.z},{x:t.x+t.normal.x,y:t.y+t.normal.y,z:t.z+t.normal.z}];for(const l of a){const c=this.logistics.rails.get(le(l.x,l.z));if(c&&c.y===l.y)return{type:"rail",x:c.x,y:c.y,z:c.z,powered:c.powered,duration:.22,label:c.powered?"动力铁轨（长按打落回收）":"普通铁轨（长按打落回收）"};const h=this.logistics.getStationAt(l.x,l.z);if(h&&h.y===l.y)return{type:"temp_sell",x:h.x,y:h.y,z:h.z,entity:h,duration:1.4,label:`${h.name}（点按管理 · 长按拆除）`}}return null}_updatePlayerFrame(t){if(this.mode!=="play"){this.isCurrentlyMining=!1,this.currentAimHit=null,this.currentTargetLabel="";return}const e=!this.ui.modal;if(this.overview.active){e&&(this.overview.update(t,{moveX:this.input.moveX,moveZ:this.input.moveZ,rotateYaw:this.input.overviewRotate,sprint:this.input.sprint}),this.ui.updateOverviewPreset(this.overview.presetId)),this.player.update(t,{moveX:0,moveZ:0,jump:!1,sprint:!1}),this.isCurrentlyMining=!1,this.currentAimHit=null,this.currentTargetLabel="",this.facilityBreakTarget=null,this.facilityBreakProgress=0,this.renderer.setMiningHighlight(null,[],0);return}if(e){const p=this.input.consumeLook();(p.x||p.y)&&this.player.applyLook(p.x,p.y)}this.player.update(t,{moveX:e?this.input.moveX:0,moveZ:e?this.input.moveZ:0,jump:e&&this.input.jump,sprint:e&&this.input.sprint});const i=this.player.getEyePosition(),n=this.player.getLookDirection();if(this.build.active&&e){const p=this.world.raycast(i,n,14);if(p){const g=this.build.selectedId==="reclaim",_=g?p.x:p.x+p.normal.x,m=g?Math.max(5,p.y):p.y+p.normal.y,u=g?p.z:p.z+p.normal.z;this.build.updateCursor(_,m,u)}else this.build.cursor=null;this.currentAimHit=null,this.currentTargetLabel="",this.isCurrentlyMining=!1,this.renderer.setMiningHighlight(null,[],0);return}const s=e?this.world.raycast(i,n,si):null,r=e?this._findAimedFacility(s,i,n):null,a=e&&this.input.isMiningHeld;if(r){if(this.currentAimHit=null,this.currentTargetLabel=r.label,this.mining.progress=0,this.mining.activeTarget=null,a)if(this.facilityBreakTarget&&this.facilityBreakTarget.type===r.type&&(r.id?this.facilityBreakTarget.id===r.id:this.facilityBreakTarget.x===r.x&&this.facilityBreakTarget.z===r.z)||(this.facilityBreakTarget=r,this.facilityBreakProgress=0),this.facilityBreakProgress+=t/r.duration,this.isCurrentlyMining=!0,this.mineSoundClock=Math.max(0,this.mineSoundClock-t),this.facilityBreakProgress>=1){const g=this.build._reclaimTarget(r);g.ok&&(this.audio.playBreak(r.type),this.renderer.burst(r.x,r.y,r.z,z.COBBLESTONE,8),this.ui.toast(`已打落回收：${g.label}`,1800),this.saveGame(!1)),this.facilityBreakTarget=null,this.facilityBreakProgress=0,this.mineSoundClock=.16}else this.mineSoundClock<=0&&(this.audio.playMine(r.type,this.facilityBreakProgress),this.mineSoundClock=.22);else{if(this.facilityBreakTarget?.type==="temp_sell"&&this.facilityBreakProgress>0&&this.facilityBreakProgress<.22&&!this.input.isCoarse){const p=this.facilityBreakTarget.entity?.id;this.facilityBreakTarget=null,this.facilityBreakProgress=0,this.isCurrentlyMining=!1,this.mineSoundClock=0,this.input.mouseMine=!1,p&&this.ui.openStationModal(p);return}this.facilityBreakTarget=null,this.facilityBreakProgress=0,this.isCurrentlyMining=!1,this.mineSoundClock=0}this.renderer.setMiningHighlight({x:r.x,y:r.y,z:r.z},[{x:r.x,y:r.y,z:r.z}],this.facilityBreakProgress);return}this.facilityBreakTarget=null,this.facilityBreakProgress=0;const l=je[this.hotbarIndex]?.kind==="tool";let c="",h=null;if(s){const p=this.registry.get(s.blockId),g=this.mining.validateTarget(s.x,s.y,s.z,this.player,si+.8,l);g.ok?(h=s,c=g.isPlayerBuild?`${p?.name||"方块"}（自建垫脚）`:p?.name||""):g.code==="too_hard"?(h=s,c=g.needToolSwitch?g.message:`${p?.name||"硬岩"}（需破岩 Lv.${p?.minPower}）`):g.code==="wangwu_locked"?(h=s,c="王屋山封锁区（太行25%或购许可解锁）"):p?.name&&(c=p.name)}this.currentAimHit=h,this.currentTargetLabel=c;const d=this.mining.update(t,{isMining:a,hit:h,playerPos:this.player,usingTool:l});this.isCurrentlyMining=!!d.mining,d.mining?(this.mineSoundClock=Math.max(0,this.mineSoundClock-t),d.broke?this.mineSoundClock=.16:this.mineSoundClock<=0&&(this.audio.playMine(d.blockId,d.progress),this.mineSoundClock=.24)):this.mineSoundClock=0;const f=h?this.mining.getRangeTargets(h,this.player,l):[];this.renderer.setMiningHighlight(h,f,d.progress)}_stepAutomation(t){this.mode==="play"&&(this.economy.playTime+=t,this.economy.updateSmelting(t),this.world.tickTreeRegrowth(t,this.player),this.drops.update(t,this.player,this.economy),this.workerMachine.update(t,!1),this.logistics.update(t),this.autoSaveClock+=t,this.autoSaveClock>=20&&(this.autoSaveClock=0,this.saveGame(!1)))}_recordFramePerf(t){if(this.frameTimes.push(t),this.frameTimes.length>120&&this.frameTimes.shift(),this.perfClock+=t*.001,this.perfClock>=.5&&this.ui.perfOpen){this.perfClock=0;const e=[...this.frameTimes].sort((a,l)=>a-l),i=e.reduce((a,l)=>a+l,0)/Math.max(1,e.length),n=e[Math.floor(e.length*.95)]??i,s=e[Math.floor(e.length*.99)]??i,r=this.renderer.getRenderStats();this.ui.updatePerfPanel({fps:Math.round(1e3/Math.max(1,i)),avgMs:i.toFixed(1),maxMs:e[e.length-1].toFixed(1),p95Ms:n.toFixed(1),p99Ms:s.toFixed(1),...r,workers:this.workerMachine.workers.length,carts:this.logistics.minecarts.length,machines:this.workerMachine.machines.length,drops:this.drops.drops.length})}}_loop(t){const e=Math.max(0,(t-this.lastFrameTime)*.001),i=Math.min(.08,Math.max(.001,e));for(this.lastFrameTime=t,e>0&&!document.hidden&&this._recordFramePerf(e*1e3),this.mode==="story"&&!this.storyTutorial.introLine&&this._finishStory(),this._updatePlayerFrame(i),this.logicAccum=Math.min(.2,this.logicAccum+i);this.logicAccum>=Zo;)this._stepAutomation(Zo),this.logicAccum-=Zo;this.mode==="play"&&!document.hidden&&this.workerMachine.advanceMachinePlans();const n=this.mode==="story-loading",s=this.mode==="story",r=this.mode==="play"&&this.overview.active?this.overview.getCameraPose():null;this.renderer.update(i,{mode:n?"story":this.mode==="pause"?"play":this.mode,storyCamera:s||n?this.storyTutorial.introCamera(this.player):null,overviewCamera:r,storyBeat:s||n?this.storyTutorial.introStageBeat(this.ui.onboarding.isTalking):null,player:this.player,economy:this.economy,logistics:this.logistics,workerMachine:this.workerMachine,buildSystem:this.build,drops:this.drops,mining:this.isCurrentlyMining,activeSlot:je[this.hotbarIndex]});const l=this.mode==="title"&&this.waitForTitleView||n||this.waitForPlayerView,c=this.renderer.rebuildDirtyChunks(l?{maxChunks:48,budgetMs:16}:void 0);if((l||s)&&!c){requestAnimationFrame(h=>this._loop(h));return}if(this.waitForTitleView=!1,this.waitForPlayerView=!1,this.renderer.render(),this.ui.updateOverviewMarkers(r?this.world:null),n)this._beginStory();else if(s){const h=Math.min(.1,e),d=this.storyTutorial.introLine,f=!!d?.choices?.length&&!this.ui.onboarding.isTalking;this.ui.onboarding.renderIntro(d,{closing:this.storyTutorial.introClosing,dt:h,progress:this.storyTutorial.introLineProgress}),this.storyTutorial.updateIntro(f?h*.35:Math.min(.25,e))}this.mode==="play"&&this.ui.onboarding.renderTargets(this.ui.modal||this.overview.active?[]:this.guideTargets,this.renderer,this.player),this.mode==="play"&&(this.hudClock+=i),this.mode==="play"&&this.hudClock>=.1&&(this._updateTutorial(this.hudClock),this.hudClock=0,this.ui.updateHUD(this._hudState()),this.ui.modal==="station-modal"&&this.ui.stationModalId?this._refreshStationModal(this.ui.stationModalId):this.ui.modal==="hub-modal"&&this.ui.hubTab==="furnace"&&this.economy.smeltJobs.length>0&&this.ui.updateFurnaceLive(this.economy),this.storyTutorial.dirty&&this.saveGame(!1)),requestAnimationFrame(h=>this._loop(h))}}const $h=new Z_;window.__yugong=$h;$h.boot();
