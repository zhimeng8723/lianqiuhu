"use strict";

const Campus = (() => {
  const { Mesh } = Lake3D;
  const { springMatte } = Mesh;
  const TAU = Math.PI * 2;
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const mix = (a, b, t) => a + (b - a) * t;

  const mapPoint = ([x,z]) => [(x-900)*.86,(z-580)*.86];
  const frontlineDepot=UrbanQuarter.frontlineDepot(mapPoint);
  const royaleArenaCenter = mapPoint([1391,774]);
  const courtPlan=[978,758];
  const minePlan = [303,781], minePosition = mapPoint(minePlan);
  const mineBlockSize=1.1;
  const minePeaks=[
    {center:mapPoint([296,772]),halfCols:3,halfRows:2,steps:6},
    {center:mapPoint([312,771]),halfCols:4,halfRows:3,steps:7},
  ];
  function pixelTownBlocks(x,z,margin=0) {
    return minePeaks.some(({center:[cx,cz],halfCols,halfRows})=>
      Math.abs(x-cx)<(halfCols+.5)*mineBlockSize+margin &&
      Math.abs(z-cz)<(halfRows+.5)*mineBlockSize+margin);
  }
  const {waterfrontWalkX: walkX, rainbowAxis,b3Station} = CampusPlan;
  const island = VipIsland.create(mapPoint);
  const campusOutline = [[95,286],[1323,286],[1786,738],[1786,868],[90,868]].map(mapPoint);
  const stops = [
    { id: "A", station: "孔桥站", name: "孔桥站 · 临湖站台", virtualName:"山丘手绘花园 · 孔桥站", virtualNote:"穿过临湖连拱上到屋顶花园，沿花圃回望暖砖主楼和白色钟塔。", rail: [1305,503], view: [1318,498.4], yaw: -1.72, note: "站台在屋顶花园临湖一侧的楼内。面朝车头，左手边的一排拱窗通向湖面，沿站台走到尽头可以出站。" },
    { id: "B", station: "水镇站", name: "水镇站 · B3 一楼拱廊", virtualName:"水墨小镇 · 水镇站", rail: b3Station.point(b3Station.stopT,0), view:b3Station.point(14,4.1), platformView:true, yaw:.68, note: "列车在 B3 的铜色拱顶楼翼下停靠。站台两端通向一楼的沿湖步道，透过石拱可以看见对岸 B15 的木屋。", virtualNote:"穿过站台的石拱，沿湖走到木桥。桥对岸是 B15 的白墙黛瓦，三段岛巷由窄桥相连。" },
    { id: "C", station: "中央站", name: "城市经典轴线", virtualName:"霓虹水岸 · 中央站", virtualNote:"从中央站上到喷泉广场，沿南侧道路前往南二门。点击门口的指示牌可前往太空电梯发射场。", rail: CampusPlan.c6Point(0,0), view: [993,763], yaw: -.54, pitch: .13, note: "喷泉西北侧，C6 朝广场的铜框门位于二楼。从这里下到楼内一层站台，列车沿临水一侧穿楼而过。" },
    { id: "D", station: "彩虹桥站", name: "城市大学院落", virtualName: "樱花小镇", rail: CampusPlan.rainbowBerth.point(0,0), view: [653,604], yaw: 2.00, note: "从湖边一楼看向彩虹桥，列车沿桥头下方驶进站廊。沿 D6 旁的石阶上楼可到二楼庭院，再从站顶走上桥面。", virtualNote: "从挂着宫灯的站廊出发，沿 D6 旁的石阶上楼。绕过红色方塔，描金牌楼就在南侧花街入口。" },
    { id: "E", station: "春笋站", name: "森林小镇", virtualName: "像素小镇", rail: [333,682], view: [346,701], yaw: 2.3,
      virtualArrival: {view:mapPoint(CampusPlan.eStair[1]),yaw:1.73,pitch:-.06},
      note: "下车后沿一楼站前步道走到 E1 的玻璃山墙。西侧石阶和东侧缓坡通往二楼，可继续去钟塔和溪谷花园。", virtualNote: "沿春笋站石阶顶端的方石路走进 E1 庭院。靠近头顶有气泡的村民，点按或按 E 交谈。溪谷花园和山顶工地也有村民出没。" },
    { id: "F", station: "广场站", name: "广场站 · 二层站台", virtualName:"发条世博会 · 广场站", virtualNote:"从东门穿过钟楼广场，到内湾乘明轮汽船。玻璃宫北边和西岸各有一处热气球起降点。", rail: [158,444], view: [167,457], yaw: -.68, pitch:.09, note: "从站台绕过楼梯口，穿过东门就是二楼的站前广场。要去西侧步桥，可沿彩色格顶下的楼梯下到一楼，再从轨道下方穿过。" },
    { id: "G", station: "红豆站", name: "城市街区", virtualName:"红豆前线 · 红豆站", rail: [764,445], view: [781,494], yaw: 2.28, note: "从二楼横街穿过 G1 和 G2 之间的楼梯，可以下到一楼湖岸步道。沿岸向西可从彩虹桥下穿过，向东可走到月亮桥旁。", virtualNote:"沿琥珀色路标走上二层横街，经过临湖的 B 字楼顶，向东就是挂着红旗的月亮桥桥头。" },
    { id: "H", station: "贝壳站", name: "H7 贝壳站", virtualName:"湖畔大奖赛 · 贝壳站", virtualNote:"出站上楼可以到卡丁车展台。沿滨水桥望向湖面，起跑直道、看台与游艇就在桥下。", rail: CampusPlan.h7Berth, view: [1104,544.5], platformView:true, yaw:-1.6, note: "小火车停在 H7 一层。上楼出东门就是 H 区屋顶广场，沿临湖弧边走到 H6，向内侧走可到 H4 和 H5 之间的滨水桥。" },
  ];
  for (const stop of stops) {
    stop.rail = mapPoint(stop.rail);
    stop.view = mapPoint(stop.view);
  }
  const viewpointSpecs = [
    {zone:"B", name:"航拍 00:16 · B2 桥头翼与 B3 水镇站", view:[1270,463], target:[1440,643], eyeAltitude:126, targetAltitude:4, zoom:1.75, minAspect:1.6, showTrain:true, note:"沿长池望向内街，桥头细长楼翼的临湖短边与浅色方楼前沿相齐。右侧的列车停在 B3 临湖拱廊内。"},
    {zone:"B", name:"B3 楼内 · 水镇站站台", platformView:true, view:b3Station.point(14,4.1), target:b3Station.point(-12,1.2), pitch:.015, note:"沿站台看向车尾，湖面在列车另一侧的石拱后面。向两端走可沿短坡出站。"},
    {zone:"A", name:"隔湖看孔桥站", view:[1240,699], target:[1279,503], eyeAltitude:11, targetAltitude:6.5, zoom:2.2, minAspect:1.55, note:"透过底层的浅色连拱可以看到轨道，列车沿着上层玻璃长廊的下方进出站。"},
    {zone:"A", name:"山顶聚落 · 屋顶花园", view:[1261,452], target:[1273,497], note:"沿小径绕过下沉庭院，就能走到临湖花园的白色台缘。回身可见两座低翼夹着金色屋顶的主楼。"},
    {zone:"A", virtualOnly:true, name:"屋顶花园 · 看夏云", view:[1261,495], target:[1280,415], pitch:.36, note:"从临湖露台向北看，主楼屋檐上方的积云正缓缓飘过。"},
    {zone:"A", name:"航拍 00:15 · 山顶聚落", view:[1240,699], target:[1263,418], eyeAltitude:137, targetAltitude:10, zoom:1.52, minAspect:1.65, note:"从花园一侧看向主楼，白色钟塔在左后方，蓝顶与红顶分列主楼背后。两条较低的楼翼伸向湖边。"},
    {zone:"A", activityId:"plant-vs-zoo", virtualOnly:true, name:"A6 林荫道 · 庭院对决", view:[1220,386], target:[1228,386], note:"戴镜来到 A6 南侧的林荫道。带领尸群沿街建墓、夺旗，突破 A4 西侧的核心防线。"},
    {zone:"A", name:"庭院西侧看钟塔", view:[1230,438], target:[1190,409], eyeAltitude:41, targetAltitude:29, zoom:1.12, minAspect:1.2, note:"钟塔从低楼屋顶升起，顶端的浅色钟面位于白色挑檐下方。"},
    {zone:"F", name:"VIP 岛 · 隔湖看星尖塔", view:[385,559], target:[433,601], pitch:.12, minAspect:.85, note:"从 F 区湖岸望过去，白色主厅两侧各有一排通透的拱廊，金色尖塔上是一颗五角星。"},
    {zone:"D", name:"VIP 岛 · 喷泉前看主入口", view:[493,661], target:[462,630], pitch:.095, zoom:1.10, minAspect:1.45, note:"沿灯柱之间的石径看过去，喷泉与红顶楼的拱门在同一条轴线上。星尖塔在更远的湖侧。"},
    {zone:"D", name:"VIP 岛 · 岛上庭院", view:[444,627], target:[434,602], pitch:.39, zoom:.76, minAspect:1.12, note:"从红顶楼侧面的步道绕进中央草坪，可以穿过星尖塔两翼的白色拱廊，走下临水草坡。"},
    {zone:"D", name:"VIP 岛 · 航拍 00:05", view:[443,439], target:[447,615], eyeAltitude:61, targetAltitude:7.6, zoom:2.12, minAspect:1.65, note:"从湖面斜看，最前方是一列低矮的石拱。其后依次是星尖塔和翼廊、中央草坪，以及红瓦长楼抬高的中央门厅。"},
    {zone:"B", name:"航拍 00:55 · B 区全景", view:[1240,504], target:[1433,679], eyeAltitude:148, targetAltitude:5, zoom:1.48, minAspect:1.65, note:"灰瓦木屋在近处，沿岸车线绕过水镇。越过临水的拱廊，可以看到后排的白框高楼、红楼和覆土草坡。"},
    {zone:"B", name:"水镇桥头 · 登二楼内街", view:[1425,614], target:[1452,614], pitch:.07, note:"背对通往 B15 的木桥，沿台阶上到二楼内街。临湖步道和拱廊两侧的池岸都在一楼。"},
    {zone:"B", name:"沿缓坡去内街广场", view:[1283,773], target:[1397,773], pitch:.04, note:"从河桥落脚处沿两排办公楼之间的路向前，缓坡一直通到有圆形绿地的广场。"},
    {zone:"B", name:"隔水看 B1 花瓣挑檐", view:[1375,520], target:[1453,571], eyeAltitude:12.8, targetAltitude:7.6, zoom:1.85, minAspect:1.55, note:"从对岸看向 B1 的转角，浅色细柱在玻璃窗前向上展开。顺着柱头看，一圈花瓣形挑檐绕过了三面立面。"},
    {zone:"B", name:"B15 临水木台", view:[1360.6,582.7], target:[1369,597], pitch:.10, zoom:.85, note:"从木阶回望，二层木栏和并排的玻璃山墙就在眼前。沿木台绕到屋侧，可以走回岛内的石巷。"},
    {zone:"B", name:"隔湖看水镇双山墙", view:[1318,503], target:[1369,597], eyeAltitude:18, targetAltitude:3.6, zoom:2.65, minAspect:1.55, note:"从对岸望向 B15，双山墙木楼前的宽木阶伸入湖面，白墙小屋沿后方石巷错落排列。"},
    {zone:"B", name:"航拍 01:22 · 弧角办公楼", view:[1517,678], target:[1557,631], eyeAltitude:42, targetAltitude:11, zoom:1.12, note:"两翼一高一低，白色楼板沿深色玻璃转过圆角。低翼露台和高翼屋顶的架空白框在这个角度都可见。"},
    {zone:"B", name:"水镇三段屋群", view:[1429,650], target:[1354,659], eyeAltitude:43, zoom:.95, note:"从铁路一侧越过支浜，可以看见三段木屋之间的窄桥。沿着铺石小巷，能一直走到临湖的木平台。"},
    {zone:"B", virtualOnly:true, name:"水镇墨韵 · 三岛全景", view:[1250,768], target:[1400,644], eyeAltitude:67, targetAltitude:8, zoom:1, note:"从南岸望过三座小岛，近处是青瓦、木台与小舟，远处的赭红楼翼接入山岚。"},
    {zone:"B", virtualOnly:true, name:"水镇墨韵 · 临湖望三岛", view:[1250,708], target:[1365,639], pitch:.035, zoom:.94, note:"沿湖岸看赭色木桥串起三座小岛。"},
    {zone:"D", name:"彩虹桥站 · 站牌下候车", showTrain:true, view:CampusPlan.rainbowBerth.point(-2,5.2), target:CampusPlan.rainbowBerth.point(-19,5.5), pitch:.065, note:"在一楼站廊沿轨道望去，曲面柱托撑起头顶的庭院，前方黑底站牌上挂着列车图标。"},
    {zone:"D", name:"湖面看 D 区 · 彩虹桥站与三处楼梯", view:[741,480], target:[728,663], eyeAltitude:102, targetAltitude:7, zoom:.88, minAspect:1.6, note:"北面的玻璃门开向湖边的一楼步道，南面的门开向二楼庭院。彩虹桥在二楼接到站廊屋顶。"},
    {zone:"D", name:"D6 与 D7 之间的坡道", view:[493,628], target:[573,672], eyeAltitude:32, targetAltitude:5, zoom:1.35, note:"D6 楼旁的小路从岸边升到南侧庭院。D7 的拱形玻璃门落在一楼，展厅后部与坡顶齐平。"},
    {zone:"E", name:"春笋站 · 波形木顶", virtualName:"春笋站 · 方块木顶", showTrain:true, view:[325,679.5], target:[326,694], pitch:.12, note:"从湖边隔着轨道看，波形木顶盖住一楼站台。站台后方的浅色步道通向 E1。", virtualNote:"层层叠起的方块木顶盖住站台。沿站台后方的方石路可以走到 E1。"},
    {zone:"D", name:"院落中的红色方塔", view:[690,760], target:[641,732], eyeAltitude:47, targetAltitude:17, zoom:.88, note:"环形步道围住方塔。四组红色竖肋由白色挑檐分隔，顶层玻璃上方可以看到方形屋面内凹。"},
    {zone:"D", name:"航拍 00:52 · D 区全景", view:[705,863], target:[701,721], eyeAltitude:93, targetAltitude:8, zoom:.59, minAspect:1.65, note:"从外侧道路回望湖岸，方塔在左，四叶草咖啡厅在右。两者之间是筒形屋顶的红楼，再往后可以看到彩虹桥。"},
    {zone:"D", name:"四叶草咖啡厅与大学院落", view:[841,765], target:[779,727], eyeAltitude:58, targetAltitude:7, zoom:1.02, minAspect:.85, note:"四片椭圆楼翼围在一起，弧窗沿红色外墙交错排列。向院落深处望去，可以看到方塔和临湖的 D6。"},
    {zone:"D", virtualOnly:true, name:"樱花小镇 · 春日花径", view:[651,759], target:[793,757], pitch:.095, note:"穿过描金牌楼，沿石板路逛花街。黛瓦下的点心摊摆着三色米团，茶摊旁挂着花纹锦幡。"},
    {zone:"D", virtualOnly:true, name:"樱花小镇 · 花下望塔", view:[686,776], target:[641,732], pitch:.27, note:"从花街旁回望，红色方塔的挑檐从樱枝后面逐层露出来。"},
    {zone:"D", virtualOnly:true, activityId:"sakura-town", name:"樱花小镇 · 樱花灯会", view:[644,758], target:CampusPlan.sakuraGate, pitch:.15,
      note:"选择一位旅人，在 D 区寻找春烛、解开机关并点亮八盏灯。"},
    {zone:"F", virtualOnly:true, name:"发条世博会 · 内湾全景", view:[482,615], target:[295,450], eyeAltitude:138, targetAltitude:9, zoom:1.18, minAspect:1.5, note:"从两艘明轮汽船上方望向钟楼，铜肋玻璃宫沿右岸展开。两艘飞艇分别绕着发条馆和天球仪展台缓缓巡航。"},
    {zone:"F", virtualOnly:true, name:"发条世博会 · 玻璃宫热气球", guideTarget:"expo-balloon-east", expoRide:{kind:"balloon",size:1.08},
      view:[458,364], target:[470,358], pitch:.61, zoom:.55, note:"在玻璃宫北面的金色光圈乘红色热气球，升到铜穹顶上方俯瞰内湾。"},
    {zone:"F", virtualOnly:true, name:"发条世博会 · 西岸热气球", guideTarget:"expo-balloon-west", expoRide:{kind:"balloon",size:.88},
      view:[159,536], target:[170,543], pitch:.57, zoom:.62, note:"在铁路西侧的金色光圈乘青色热气球，从空中看小火车穿过广场站。"},
    {zone:"F", virtualOnly:true, name:"发条世博会 · 玻璃宫汽船码头", guideTarget:"expo-boat-north", expoRide:{kind:"boat",along:32,across:29,skew:26},
      view:[385,453], target:[385,463], pitch:-.04, zoom:.75, note:"从玻璃宫前的木码头登上明轮汽船，沿着内湾绕行一圈，回望钟楼广场。"},
    {zone:"F", virtualOnly:true, name:"发条世博会 · 南岸汽船码头", guideTarget:"expo-boat-south", expoRide:{kind:"boat",along:24,across:37,skew:28},
      view:[386,551], target:[398.5,551], pitch:-.04, zoom:.76, note:"从 VIP 岛对岸登上明轮汽船，绕过半岛，沿玻璃宫一侧驶回原码头。"},
    {zone:"F", name:"航拍 00:33 · 广场小镇", view:[40,447], target:[274,445], eyeAltitude:139, targetAltitude:6, zoom:1.06, minAspect:1.5, note:"从广场站上方朝内湾看，近处是绿顶红砖站房和树池。高塔之后，白色折面厅与红砖楼群分列两岸。"},
    {zone:"F", name:"临水折面屋顶", view:[466,411], target:[408,425], eyeAltitude:40, zoom:.86, note:"沿 F8 屋脊能看到两处三角形采光窗。银白屋面向两侧折落，下方的细柱沿湖岸转折。"},
    {zone:"F", name:"滨水广场 · 六跨拱窗", virtualName:"发条世博会 · 钟楼广场", virtualNote:"站在滨水石阶前仰望钟楼，可以看清齿轮的轮辐、象牙色表盘和铜穹顶。", view:[313,455], target:[284,433.7], pitch:.43, zoom:.78, note:"站在草坪一侧回看高塔，两列石阶沿中央绿篱上升。六道石拱贯通整排长窗，屋顶的小拱廊向内退了一层。"},
    {zone:"F", name:"F8 草岸 · 银色雕塑", virtualName:"发条世博会 · 滨水玻璃宫", virtualNote:"沿银色雕塑旁的草岸回望，扇形山墙和一排黄铜拱肋勾出玻璃宫的轮廓。", view:[470,420], target:[449,414], pitch:.12, zoom:.89, note:"银色雕塑立在黑色底座上。背后的白色竖肋在玻璃外侧展开，与折面屋檐相接。"},
    {zone:"F", name:"航拍 00:53 · F8 与内湾", view:[466,411], target:[389,422], eyeAltitude:87, targetAltitude:3, zoom:.82, note:"沿 F8 长轴望向街区。两处采光窗落在屋脊上，左侧湖湾对岸的草坡和弯曲步道绕向半岛。"},
    {zone:"F", name:"西岸斜桥 · 土坡隧道", view:[225,582], target:[190,555], eyeAltitude:34, targetAltitude:5, zoom:1.05, note:"通往西岸斜桥的小路从坡顶经过。列车从水上的铁路桥驶入洞口，穿过整座土坡。"},
    {zone:"F", name:"航拍 · 北侧铁路与步道", view:[315,221], target:[315,349], eyeAltitude:110, targetAltitude:5, zoom:.86, note:"窄步道贴着楼前草坡弯行，铁路在步道外侧。两端可通往广场站一侧和 F–G 湖湾步桥。"},
    {zone:"F", name:"广场站 · 红砖拱门", view:[122,447], target:[146,447], pitch:.23, note:"从入口步桥望向站房，二层列车从中央大拱内横过。沿石铺路直走，穿过桥下门厅可以上站台。"},
    {zone:"F", name:"广场站 · 彩色格顶楼梯厅", view:[164.2,447], target:[177,447], pitch:.43, note:"浅色主楼梯和右侧扶梯并排通往二层。抬头可见琥珀色与青绿色的格顶，登顶后向左绕回候车区。"},
    {zone:"F", name:"广场站 · 二楼东门", view:[196,447], target:[178,447], pitch:.08, note:"从树池之间向西走，穿过中央拱门即可平层进入站厅。继续向前，楼梯通往西侧的一楼门厅。"},
    {zone:"G", name:"航拍 00:47 · G 区全景", view:[813,192], target:[781,457], eyeAltitude:137, targetAltitude:7, zoom:.89, minAspect:1.65, note:"从外侧道路朝湖看，近处是白色六角厅，左边是桥头的白色竖肋高楼，右边是金色退台塔和贴水的豆形白壳。"},
    {zone:"G", name:"G24 临水白壳", view:[649,514], target:[594,489], eyeAltitude:28, targetAltitude:3, zoom:1.12, note:"从岸上看向水边，白壳两头朝步道收拢，屋脊上有一道弯曲的深色天窗。顺着岸线可望见两片浅金色弧顶。"},
    {zone:"G", name:"湖岸一楼 · G1 与 G2 之间的楼梯", view:[778,548], target:[779,519], pitch:.19, note:"沿正前方石阶上楼是红豆站一侧的横街。在一楼向右沿湖走，下一处楼梯在红色穹顶楼旁，第三处在月亮桥旁的转角。"},
    {zone:"G", name:"从湖面看 G 区二层街区", view:[821,730], target:[792,464], eyeAltitude:137, targetAltitude:8, zoom:.94, note:"从左至右，彩虹桥接入二层，湖岸步道从桥下穿过。三处石阶分别在 G1 与 G2 之间、红色穹顶楼旁和月亮桥桥头。"},
    {zone:"G", name:"中央大道 · 向北门下坡", view:[987,529], target:[1021,485], pitch:-.04, note:"月亮桥在身后。沿大道向北，路面一直缓降到北门。在这个路口横过大道可以从 G 区走到 H 区。"},
    {zone:"G", name:"隔水看胶囊厅", view:[462,568], target:[594,489], eyeAltitude:6.4, targetAltitude:8.2, zoom:3.2, minAspect:1.55, note:"从对岸看，长窗沿白壳弯过转角。腰间一道横框分开上下两排玻璃，亮色窗缘在两端收圆。"},
    {zone:"G", virtualOnly:true, name:"红豆前线 · 桥头鸟瞰", view:[1037,568], target:[827,457], eyeAltitude:145, targetAltitude:10, zoom:1.34, note:"从月亮桥上空俯看街区。桥头是 G 字屋顶，临湖的 B 与临轨的 A 分列两侧。拖动环视，或选择「回到地面」。"},
    {zone:"G", virtualOnly:true, name:"红豆前线 · 临轨补给点", view:[845,425], target:[855,418], pitch:.055, note:"沿 G11 西侧经过信号灯和军绿补给箱，向南走到双旗集合点。"},
    {zone:"G", activityId:"rain-blackout", virtualOnly:true, name:"G2 二层横街 · 雨幕断电", view:[811,496], target:[815,496], pitch:0, note:"从红豆站往东走到二层横街，进入雨夜中的练秋湖。单人第一人称战役，可随时暂停。"},
    {zone:"G", activityId:"cf-trial", virtualOnly:true, name:"六角厅广场 · CF 试炼", view:[781,431], target:[781,418], pitch:0, note:"沿广场步道走到橙黑配色的步枪展台，进入 CF 试炼。"},
    {zone:"G", name:"六边形大厅", view:[783,435], target:[760,381], eyeAltitude:36, targetAltitude:7, zoom:1.08, note:"六面白墙上排着高窄窗。屋面从外檐逐级收向中央的六角玻璃采光顶。"},
    {zone:"G", name:"G11 临轨入口", view:[849,410], target:[856,424], pitch:.09, note:"入口在几级石阶上方，从门前可以看到旁边的小火车。"},
    {zone:"G", activityId:"lake-royale", virtualOnly:true, name:"G11 临轨广场 · 联机吃鸡试炼", view:[850,435], target:[854,435.5], pitch:.04, note:"沿 G11 西侧步道走到临轨广场，在双旗集合点加入吃鸡试炼。"},
    {zone:"H", name:"航拍 00:13 · H 区全景", view:[1178,754], target:[1074,581], eyeAltitude:102, targetAltitude:7, zoom:1.23, minAspect:1.65, note:"沿步桥看向半岛，贝壳厅在右，光伏屋顶分列桥头两侧。后排折形高楼旁是带青色玻璃穹顶的低厅，左侧月亮桥旁可见水上花园。"},
    {zone:"H", name:"滨湖步道 · 楼间双梯", view:[1039,626], target:[1057,605], pitch:.18, note:"从湖边的一楼步道拾级而上，两列石阶通向 H2 与 H4 之间的二楼庭院。登顶右转可走上滨水桥，沿一楼向右则可从桥下走到贝壳厅。"},
    {zone:"H", name:"H7 站内 · 贝壳站站台", platformView:true, view:[1104,544.5], target:[1084,541.5], note:"沿站台走向车尾，左手边是站内楼梯。上楼穿过东门就是屋顶广场，可以沿花园走到 H6。"},
    {zone:"H", name:"俯看 H 区二层屋顶广场", view:[1210,499], target:[1134,565], eyeAltitude:72, targetAltitude:7.57, zoom:1.38, minAspect:1.45, showTrain:true, note:"H7 穹顶站房和 H6 贝壳厅之间是一片开敞的屋顶广场。临湖的弧形玻璃立面位于铺地下面，内侧的花池与办公楼前庭同层。"},
    {zone:"H", name:"H6 与 H7 之间的屋顶花园", view:[1119,568], target:[1154,575], note:"从站前花园横穿铺石广场可以走到贝壳厅。转向 H4、H5 之间，就能走上通往 C 区的滨水桥。"},
    {zone:"H", virtualOnly:true, name:"湖畔大奖赛 · 半岛鸟瞰", view:[1118,736], target:[1085,589], eyeAltitude:103, targetAltitude:5, zoom:1.12, minAspect:1.68, note:"从滨水桥上空俯看起跑格，沿红白路肩绕过贝壳厅，远处的摩天轮和帐篷在湖上码头。"},
    {zone:"H", virtualOnly:true, name:"湖畔大奖赛 · 贝壳弯", view:[1201,691], target:[1146,593], eyeAltitude:24, targetAltitude:7.3, zoom:1.17, minAspect:1.65, note:"从南岸上空看向贝壳厅。滨水看台沿弯道排开，桥头两座楼的方格旗标出了起跑直道。"},
    {zone:"H", activityId:"kart-race", virtualOnly:true, name:"H 区 · 跑跑卡丁车试炼", view:[1124,574], target:[1152,583], pitch:.02, note:"沿 H 区屋顶广场走到红白赛车展台与起跑龙门前，进入跑跑卡丁车试炼。支持单人竞速或最多 5 人同房双频联机，驾驶美团电瓶车、红色接驳车或迈巴赫驰骋练秋湖外环与内环赛道。"},
    {zone:"H", name:"贝壳厅与滨水桥", view:[1280,692], target:[1165,591], eyeAltitude:38, targetAltitude:6, zoom:2.35, minAspect:1.4, note:"从湖湾朝桥头看，贝壳厅的白色挑檐盖过一圈蓝绿玻璃，顶上排着细长的天窗。背岸的二层屋顶广场一直延伸到穹顶站房。"},
    {zone:"H", name:"贝壳厅 · 水面看挑檐", view:[1221,687], target:[1173,590], eyeAltitude:6.8, targetAltitude:6.2, zoom:2.7, minAspect:1.55, note:"从对岸望过去，白色肋柱从玻璃前向上倾斜。柱头接到挑檐下方，柱脚沿平台向水面展开。"},
    {zone:"H", name:"月亮桥旁的水上花园", view:CampusPlan.c6Point(9,-10), target:[978,622], eyeAltitude:15, targetAltitude:3.6, zoom:1.26, note:"白色圆角边檐沿木色露台逐层收进。最上层种着草木，一条短桥从靠岸的一侧接回步道。"},
    {zone:"C", virtualOnly:true, name:"霓虹水岸 · 临湖鸟瞰", view:[1115.5,673], target:[1048,762], eyeAltitude:52, targetAltitude:15, zoom:.76, note:"从滨水桥上空俯看科技园区。青色楼牌下是中央横街，右侧是 C1 喷泉广场。"},
    {zone:"C", virtualOnly:true, name:"霓虹水岸 · 雨夜横街", view:[1055,762], target:[1095,759], pitch:.25, zoom:.85, note:"抬头看飞车掠过楼顶。沿横街向西走，穿过玻璃连廊下方，就能到达 C1 喷泉广场。"},
    {zone:"C", virtualOnly:true, name:"霓虹水岸 · 空中车流", view:[1120,753], target:[1060,766], eyeAltitude:24, targetAltitude:19, zoom:.86, note:"从横街上空望向中央站。两层飞车沿街道相向而行，在喷泉上方转向湖岸。"},
    {zone:"C", name:"中央站站厅", platformView:true, berth:true, view:[-24.5,4.9], target:[-39,4.2], pitch:.072, note:"沿排队带看向车尾，红色列车停在左手边。转身回到楼梯厅，可以从站台上到 C6 朝广场的二楼入口。"},
    {zone:"C", name:"C1 · 游戏生态开发部", view:[958.8,741], target:[953.5,760], pitch:.292, zoom:.93, note:"望向喷泉旁的 C1 低楼。游戏生态开发部与开发者一起，让玩家更容易发现好游戏，玩起来更流畅。"},
    {zone:"C", name:"C1 喷泉 · 从轨道口上石阶", view:[994.8,699], target:[977,733], pitch:.085, note:"从北侧轨道口上中央宽阶，在壁龛前分走两侧，上到圆形广场。登顶后向西北侧的长楼走可进中央站，向南是 C1。"},
    {zone:"C", name:"C1 喷泉 · 雕塑与车站入口", view:[989.5,763.6], target:[965,747], pitch:.07, note:"低绿篱里面是圆形水池与银色雕塑。沿广场西北侧的斜街走，在长楼朝广场的一面可以看到中央站的铜框玻璃门。"},
    {zone:"C", spawn:true, name:"中央站 · C6 北门", view:CampusPlan.c6Point(19.45,44.3), target:CampusPlan.centralEntrance.guide, pitch:.07, note:"穿过铜框玻璃门，沿拼花石地面走到双语吊牌下。中央石梯和两侧扶梯通往下层站台。"},
    {zone:"C", name:"中央站 · 下层临窗厅", berth:true, view:[-15.5,10.15], target:[-17.2,-5], pitch:-.10, note:"扶梯下方的高窗朝向湖岸，窗间可见修剪成层的树冠。沿站台转向两侧，就能走到候车区。"},
    {zone:"C", name:"中央站 · 楼梯上看列车", showTrain:true, berth:true, view:[-16.72,17.55], target:[-16.72,.8], pitch:-.28, note:"从栏板之间沿中央楼梯下行，经过拼花石地面即可到达站台。列车在前方横向进站。"},
    {zone:"C", name:"中央站 · 石阶下望向站台", view:CampusPlan.c6Point(75,-1), target:CampusPlan.c6Point(47.8,7), pitch:.27, note:"左边是落地的红色 1 号楼。右边白框的 2 号楼稍向后退，列车从一楼的洞口穿过。"},
    {zone:"C",activityId:"orbital-lift",virtualOnly:true,name:"南二门 · 太空电梯发射场",view:[887,854],target:[887,862],pitch:.025,
      note:"点击路旁的「前往太空电梯发射场」指示牌，到达 S1 登乘口。"},
    {zone:"C", name:"南二门 · 进园路口", view:[900.8,866], target:[899,797], pitch:.035, note:"沿车道向前，在斑马线右转就到 C 区南排楼前。路缘旁是低绿篱和缓草坡，向左可望见楼群的首层。"},
    {zone:"C", name:"进门右转 · 南排楼前", view:[915,822], target:[970,809], pitch:.065, note:"右转后，左手边先经过 C1 的红褐色楼翼，再到 C2、C3。人行道从低篱之间接向楼门口。"},
    {zone:"C", name:"湖边轨道与桥下通道", view:[1140,691], target:[1103,701], pitch:.10, note:"小火车沿湖从滨水桥下通过。桥头背后的缓坡接到楼前街道，C5 东侧另有坡道上桥。"},
    {zone:"C", name:"滨水桥上的两岸", view:[walkX-1.9,670], target:[932,598], pitch:.025, note:"脚下的桥连接两岸上层步道。向中央大道方向望，月亮桥的白色拱顶横跨水面。"},
    {zone:"C", name:"月亮桥 · 桥面视角", guideTarget:"monster-rise", view:[961,544], target:[908,646], pitch:.12, note:"沿中央大道向 C 区上桥，白色拱肋之间的交叉撑在头顶围出连续的透空。"},
    {zone:"C", name:"中央大道 · 从 C 岸看月亮桥", view:[978,695], target:[933,598], eyeAltitude:12, targetAltitude:8.8, zoom:1.63, minAspect:1.45, note:"从中央站一侧看，桥面穿过白色双拱。两侧拱脚向水面展开，细吊索集中在跨中。"},
    {zone:"D", name:"彩虹桥 · 面向 G 区", view:rainbowAxis(631), target:rainbowAxis(535), pitch:.09, note:"沿桥面望向 G 区，紫灰色单拱从近处右侧跨到远处左侧，吊索分列在步道两旁。"},
    {zone:"C", name:"航拍 00:39 · 三座跨湖桥", view:[1165,900], target:[1023,648], eyeAltitude:173, targetAltitude:5, zoom:1.05, minAspect:1.65, note:"从 C 区楼群上方望向贝壳厅，右侧是直通楼间的滨水桥，左侧依次是月亮桥和彩虹桥。"},
    {zone:"C", name:"航拍 00:11 · C–H 两岸", view:[1224,780], target:[933,600], eyeAltitude:55, zoom:1.55, note:"按航拍中的桥序对照：近处右侧是连接 C、H 的多拱桥，向远处依次为中央大道白拱桥和彩虹桥。可拖动环看两岸。"},
    {zone:"C", name:"航拍 00:45 · C 区全景", view:[1056,915], target:[1056,747], eyeAltitude:108, targetAltitude:8, zoom:.91, minAspect:1.7, note:"近处是 C2 和 C3 的两座浅色高楼。横街从这排高楼与临湖楼群之间穿过。越过屋顶，可以看见临湖的低楼、步桥和对岸的贝壳厅。"},
    {zone:"C", name:"C2 与街坊横街", view:[1016,752], target:[1046,783], pitch:.41, note:"C2 中翼的白色竖框一直延伸到屋顶，两侧楼翼逐级降低。街对面是 C5 的红色端楼和带光伏板的屋面。"},
    {zone:"C", name:"俯看圆形广场", view:[925,734], target:[978,758], eyeAltitude:38, targetAltitude:2.5, zoom:1.13, minAspect:1.25, note:"对照片中 01:28，铜红色圆廊在朝湖的一侧断开。浅色拱柱围住喷泉花池，轨道口的室外石阶从楼间登上平台。"},
    {zone:"C", name:"湖面看 C 区楼梯", view:[1032,614], target:[1044,749], eyeAltitude:81, targetAltitude:5, zoom:.77, note:"从湖面看，C4、C5 和 C6 的北侧直接临一层步道。步桥两侧和圆形广场前的石阶通往南侧二层街面，中央站在 C6 楼内。"},
    {zone:"C", name:"从 C1 看 C6 楼角", view:[948,850], target:[971,737], eyeAltitude:93, targetAltitude:7, zoom:1.12, note:"顺着 C1 低翼靠喷泉的屋角看向湖边，前方是 C6 靠广场的楼角。向右看，同一排上是 C5 红色光伏翼的短边。"},
    {zone:"C", name:"从 C5 看 C6 与月亮桥", view:[1123,776], target:[974,729], eyeAltitude:98, targetAltitude:7, zoom:1.33, note:"近处是 C5 的光伏屋顶。越过楼间的石阶可以看到 C6 的红色端墙，较高的长翼向月亮桥延伸，白色低翼朝湖。"},
    {zone:"C", name:"湖面看 C5、C6 与中央站", view:[985,604], target:[977,740], eyeAltitude:66, targetAltitude:6, zoom:1.12, showTrain:true, note:"沿 C5 红楼和 C6 广场侧端墙望去，可以对上后排的 C1。小火车从滨水草带经过梯口，沿白色挑檐下方进站，出站后从月亮桥下通过。"},
    {zone:"C", name:"隔湖看 H6", view:[1189,694], target:[1173,590], pitch:.038, zoom:1.85, note:"从 C 区临水一侧看 H6，可以同时辨认白色外壳、圆角窗带和它们在湖中的倒影。"},
    {zone:"D", name:"D7 终端展厅", view:[518,679], target:[553,690], pitch:.12, note:"展厅朝岛的一楼玻璃门与前庭齐平，草坡沿白色壳顶两侧抬高。顺着展厅与 D6 之间的小路上坡，就到了二楼庭院。"},
    {zone:"E", name:"春笋站 · 登二楼庭院", view:CampusPlan.eStair[0], target:CampusPlan.eStair[1], pitch:.08, note:"从一楼站前步道沿石阶上行，绕到 E1 背后就是二楼园路。沿园路可以走到钟塔前。"},
    {zone:"E", name:"E1 · 二楼庭院", view:[356,729], target:[380,732], pitch:.04, note:"E1 背后的园路与周边楼群同在二楼。沿坡道下行可以绕回春笋站。"},
    {zone:"E", virtualOnly:true, name:"像素小镇 · 方块山与钟塔", view:[272,783], target:[319,780], eyeAltitude:23, targetAltitude:11, zoom:.89, minAspect:1.45, note:"从山顶工地西侧看向小镇，矿车和金矿石在脚下，越过方块山是红砖钟塔和层叠的屋顶。"},
    {zone:"E", name:"湖面看 E 区 · 春笋站与二楼庭院", showTrain:true, view:[311,609], target:[283,747], eyeAltitude:83, targetAltitude:9, zoom:.83, minAspect:1.5, note:"E1 的玻璃山墙下是一楼步道和春笋站。从两侧向内走，步道抬高到钟塔和林间庭院所在的二楼。"},
    {zone:"E", name:"E6 叠水庭园", view:[200,649], target:[211,682], pitch:.14, note:"站在水池下游抬头看，砖墙、深红色雨篷和顶层连续窗带一起围住层层落下的水。"},
    {zone:"E", activityId:"minecraft", virtualOnly:true, name:"E1 二楼庭院 · 方境", view:[343,725], target:[347,726], note:"从春笋站登上西侧石阶，沿庭院方石路走到金色光环，进入方块世界采集、制作和建造。"},
    {zone:"E", activityId:"minecraft-moba", virtualOnly:true, name:"溪谷花园 · 方块峡谷", view:[188,750], target:[189.3,753.2], note:"沿溪谷花园步道走到金色光环，选择英雄，与队友沿三路推进，攻破对方核心。"},
    {zone:"E", activityId:"yugong", virtualOnly:true, name:"山顶工地 · 愚公移山", view:[302,786], target:minePlan, pitch:-.03, note:"沿像素小镇的方石路登上山顶，金矿石后方是两座方块山和一辆矿车。从这里加入愚公的工程队，开采方块、铺设铁路，移走太行和王屋两座大山。"},
    {zone:"E", name:"航拍 01:03 · E 区全景", view:[243,899], target:[272,747], eyeAltitude:93, targetAltitude:9, zoom:.72, minAspect:1.65, note:"从外侧道路回望湖岸，左侧是五瓣小楼和 E6 的灰绿三翼，右侧红色围院旁耸立钟塔。连续山墙的餐厅在钟塔和湖岸之间。"},
    {zone:"E", name:"春笋站 · 临轨餐厅", view:[327,680], target:[364,719], eyeAltitude:25, targetAltitude:11, zoom:.82, minAspect:1.35, note:"沿弯曲的轨道望去，餐厅的一排玻璃山墙面向站台，红色钟塔从屋脊后方露出。"},
    {zone:"E", name:"林间溪谷", view:[155,782], target:[204,738], eyeAltitude:32, targetAltitude:5, zoom:1.04, note:"沿溪向上看，浅色园路从石岸两旁绕过草坪，穿过 E7 和 E6 之间的庭园。"},
    {zone:"E", name:"航拍 02:35 · 溪谷花园", view:[183,780], target:[194,739], eyeAltitude:40, targetAltitude:4, zoom:1.35, note:"从园路上方俯看，浅色小径绕过草坪，溪流经过深浅相间的灌丛和石滩，在两翼楼之间转向。"},
    {zone:"E", name:"西南隧道 · 西口", view:[121,829], target:[132,839], note:"车道在一楼穿过二楼水景台地，出洞后接到 E 区南侧车道。"},
    {zone:"E", name:"西南隧道 · 南口", view:[190,857.5], target:[170,855], note:"从池塘台地下方穿过一楼通道，出洞后沿渠向北可到西侧步行桥。"},
    {zone:"E", name:"西南隧道 · 二楼池塘", view:[167,852], target:[153,834], pitch:-.13, note:"沿浅黄色步道绕池，走过出水口的小桥。北侧石阶接回 E 区溪谷园路。"},
    {zone:"E", name:"航拍 · 西南隧道与水景台地", view:[93,889], target:[153,841], eyeAltitude:36, targetAltitude:6, zoom:.95, note:"一楼车道穿过台地下方。二楼草坡环绕池塘，浅黄色步道在出水口跨过一座小桥。"},
    {zone:"F", name:"F–E 西侧步行道", view:[164,573], target:[141,606], note:"车道在斜桥前收窄为步行道，过桥后接 E 区西侧车道。"},
    {zone:"A", name:"A–B 东侧步行道", view:[1448,418], target:[1475,449], note:"从北侧车道走上石铺步行道，跨过支渠可到 B 区东缘。"},
    {zone:"G", name:"北门 · 园区环路", view:[1046,309], target:[989,308], note:"园区环路在这里与中央大道相交，向西经 G 区跨渠进入 F 区。"},
  ];

  const townPlatforms = [];
  const gLawnEdges = new Set(CampusPlan.gLawnBank.slice(0,-1));
  const shorelines = CampusPlan.shorelines.map(outline => {
    const points=outline.map(mapPoint);
    if (CampusPlan.waterTownIslets.includes(outline)) townPlatforms.push(points);
    return points;
  });
  // Round only the garden paths; endpoints anchor their junctions and bridges.
  function gardenCurve(line) {
    let points=line;
    for(let pass=0;pass<2;pass++){
      const next=[points[0]];
      for(let i=1;i<points.length;i++){
        const a=points[i-1], b=points[i];
        for(const t of [.25,.75]) next.push(a.map((v,k)=>mix(v,b[k],t)));
      }
      points=[...next,points[points.length-1]];
    }
    return points;
  }
  const streetStyles = {
    main:   {width:5.4, color:0xb7b3a8, material:6, lift:.24, mapColor:"#ac9f89"},
    lane:   {width:3.35,color:0xc8beaf, material:6, lift:.21, mapColor:"#d3c5ad"},
    walk:   {width:2.25,color:0xd0c7b6, material:6, lift:.18, mapColor:"#fff3d9"},
    garden: {width:2.25,color:0xcbc5b6, material:20,lift:.18, mapColor:"#fff3d9"},
  };
  const streetRoutes=[];
  for (const [zone,groups] of Object.entries(CampusPlan.districtStreets)) {
    for (const [kind,lines] of Object.entries(groups)) {
      for (const line of lines) {
        const points=(kind==="garden" ? gardenCurve(line) : line).map(mapPoint);
        streetRoutes.push({zone,kind,points,...streetStyles[kind]});
      }
    }
  }
  // The brook bends between E6 and E7 before opening into the lower garden pond (02:31–02:45).
  const brookBends=[
    [237,699,1],[235,707,1.6],[230,715,1.3],[228,723,1.9],[222,729,1.7],[215,730,1.2],
    [208,734,2.4],[199,734,2.0],[195,739,1.3],[197,745,1.7],[193,751,2.3],[185,754,1.5],
    [180,761,1.9],[172,764,1.2],[168,771,2.0],[162,775,1.5],[155,775,1.7],[149,779,1.2],
    [144,783,1.6],[139,784,2.3],[134,789,2.0],[135,796,1.4],[132,802,2.1],
    [126,807,3.8],[125,813,5.5],[128,818,4.3],[131,821,.4],
  ].map(([x,z,r])=>({p:mapPoint([x,z]),r}));
  const brookCourse=brookBends.flatMap((bend,i)=>{
    if (!i) return [bend];
    const prev=brookBends[i-1];
    const between=t=>({p:prev.p.map((v,k)=>mix(v,bend.p[k],t)),r:mix(prev.r,bend.r,t)});
    return i===brookBends.length-1 ? [between(.25),bend] : [between(.25),between(.75)];
  });
  const brookBanks=brookCourse.map(({p,r},i)=>{
    const a=brookCourse[Math.max(0,i-1)].p,b=brookCourse[Math.min(i+1,brookCourse.length-1)].p;
    const width=r/distance(a,b);
    return [-1,1].map(s=>[p[0]+s*(a[1]-b[1])*width,p[1]+s*(b[0]-a[0])*width]);
  });
  const brookOutline=brookBanks.map(pair=>pair[0]).concat(brookBanks.map(pair=>pair[1]).reverse());
  const [brookMinX,brookMinZ]=mapPoint([114,696]), [brookMaxX,brookMaxZ]=mapPoint([243,824]);
  const byBrook=(x,z)=>x>brookMinX && x<brookMaxX && z>brookMinZ && z<brookMaxZ;
  const brookPaths=streetRoutes.filter(route=>route.zone==="E" && route.points.some(p=>byBrook(...p)));
  const crossingBrook=(x,z)=>brookPaths.some(({points,width})=>points.some((b,i)=>i && edgeDistance(x,z,points[i-1],b)<width/2));
  const southGateStreet=[[898,821],[976,821],[985,823],[995,830],[1002,834],
    [1012,838],[1025,838],[1166,838],[1182,836],[1194,831],[1208,819],[1219,813],[1230,811]].map(mapPoint);
  const avenues = [
    [[84,274],[1332,274],[1799,740],[1799,879],[83,879],[84,274]],
    [[1035,278],[1035,400],[1032,434],[1024,470],[1011,501],[997,523]],
  ].map(line => line.map(mapPoint));
  const northAvenue=avenues[1], northGate=northAvenue[0];
  const terrainLabels = [
    {zone:"C",code:"C6 北门 · 中央站入口",center:mapPoint(CampusPlan.centralEntrance.guide)},
    {zone:"D",code:"VIP 岛",center:island.point(0,0),overview:true},
    {zone:"C",code:"南二门",center:mapPoint([898,855])},
    {zone:"G",code:"北门",center:northGate},
    {zone:"E",code:"西南隧道",center:mapPoint([151,850]),overview:true},
    {zone:"B",code:"B13",center:mapPoint([1633,744])},
    {zone:"B",code:"B14",center:mapPoint([1755,803])},
  ];
  const rail = CampusPlan.rail.flatMap((p,i,points) => {
    const q = points[(i+1)%points.length], count = Math.ceil(distance(p,q)/7);
    return Array.from({length:count},(_,j) => mapPoint(p.map((v,k) => mix(v,q[k],j/count))));
  });
  const moonSouth=[908,646], moonNorth=[957,552];
  const moonDx=moonNorth[0]-moonSouth[0], moonDz=moonNorth[1]-moonSouth[1];
  const moonSpan=Math.hypot(moonDx,moonDz);
  const bridges = [
    { name: "彩虹桥", start: rainbowAxis(622), end: rainbowAxis(540), width: 6.2, rise: .16, kind: "rainbow", skyZones:"DG" },
    { name: "彩虹桥 D 区引坡", start: rainbowAxis(675), end: rainbowAxis(622), width: 6.2, kind: "rainbowRamp" },
    { name: "彩虹桥 G 区引坡", start: rainbowAxis(513), end: rainbowAxis(540), width: 6.2, kind: "rainbowRamp" },
    { name: "C–H 滨水桥", start: [walkX,706], end: [walkX,627], width: 6.3, rise: .12, kind: "stone" },
    { name: "月亮桥（中央大道一号桥）", start: moonSouth, end: moonNorth, width: 15, kind: "avenue", skyZones:"CG" },
    { name: "月亮桥南引桥", start: [898,720], end: moonSouth, width: 15, kind: "approach", from: [898,875] },
    { name: "中央大道南段", start: [898,875], end: [898,720], width: 15, kind: "southStreet" },
    { name: "月亮桥北引桥", start: [997,523], end: moonNorth, width: 15, kind: "approach", from: [1011,501] },
    { name: "森林小镇步桥", start: [316,676], end: [316,625], width: 4.1, rise: 1.4, kind: "flat", skyZones:"EF" },
    { name: "溪谷园桥", start: [124,800], end: [137,808], width: 2.3, rise: .62, kind: "timber" },
    { name: "水镇步桥", start: [1419,614], end: [1392,614], width: 3.2, rise: .55, kind: "timber" },
    { name: "水镇北巷桥", start: [1374,628], end: [1368,647], width: 2.7, rise: .40, kind: "timber" },
    { name: "水镇南巷桥", start: [1346,681], end: [1335,694], width: 2.6, rise: .40, kind: "timber" },
    { name: "水镇南岸步桥", start: [1309,745], end: [1307,721], width: 3, rise: .58, kind: "timber" },
    { name: "拱廊北池小桥", start: [1455,699], end: [1463,691], width: 2, rise: .45, kind: "flat" },
    { name: "拱廊南池小桥", start: [1425,728], end: [1433,720], width: 2, rise: .45, kind: "flat" },
    { name: "东侧河桥", start: [1257,773], end: [1281,773], width: 4.4, rise: 1.1, kind: "flat" },
    { name: "西侧步桥", start: [87,624], end: [123,624], width: 5.4, rise: 1, kind: "flat" },
    { name: "广场站入口步桥", start: [86,447], end: [116,447], width: 5.2, rise: .70, kind: "flat" },
    { name: "F–G 湖湾步桥", start: [509,374], end: [539,395], width: 3.7, rise: .35, kind: "flat" },
    { name: "H–A 连桥", start: [1099,517], end: [1099,471], width: 4, rise: 2.1, kind: "flat", skyZones:"HA" },
    { name: "西岸斜桥", start: [168,579], end: [141,606], width: 4.3, rise: 1.2, kind: "flat" },
    { name: "南侧河桥", start: [472,766], end: [447,792], width: 4.3, rise: 1.4, kind: "flat" },
    { name: "北岸小桥", start: [1005,353], end: [1025,351], width: 4, rise: .8, kind: "flat" },
  ].map((b) => {
    const start = mapPoint(b.start), end = mapPoint(b.end), length = distance(start,end);
    const dx=end[0]-start[0], dz=end[1]-start[1];
    let axis=[dx/length,dz/length], run=length, offset=null, path=[start,end];
    if (b.kind==="approach" || b.kind==="southStreet") {
      // Cross-sections remain parallel to the main span at the joint. In this basis
      // a cubic offset can meet both the street tangent and the straight bridge.
      const sign=b.end===moonNorth ? -1 : 1;
      axis=[sign*moonDx/moonSpan,sign*moonDz/moonSpan];
      const [u,v]=axis, side=-dx*v+dz*u;
      run=dx*u+dz*v;
      if (b.kind==="southStreet") offset=t=>side*t;
      else {
        const from=mapPoint(b.from), tx=start[0]-from[0], tz=start[1]-from[1];
        const slope=(-tx*v+tz*u)/(tx*u+tz*v);
        offset=t=>side*t*t*(3-2*t)+run*slope*t*(1-t)**2;
      }
      path=Array.from({length:17},(_,i)=>{
        const t=i/16, s=offset(t);
        return [start[0]+u*run*t-v*s,start[1]+v*run*t+u*s];
      });
    }
    return { ...b, start, end, length, axis, run, offset, path };
  });

  const [quayWest,quayZ]=mapPoint([1012,687]), [quayEast,railZ]=mapPoint([1222,696]);
  const originalGround = (x, z) => {
    const hill = (cx, cz, sx, sz, h) => h * Math.exp(-(((x - cx) / sx) ** 2 + ((z - cz) / sz) ** 2));
    const [ax,az] = mapPoint([1238,402]);
    const [bx,bz] = mapPoint([1633,744]);
    const base=1.32 + hill(ax,az,80,48,10) + hill(bx,bz,80,43,11);
    if (x>quayWest && x<quayEast && z>=quayZ && z<railZ) {
      const edge=Math.min(1,(x-quayWest)/8,(quayEast-x)/8);
      const t=Math.max(0,(z-quayZ-2.7)/(railZ-quayZ-2.7));
      return base-.42*edge*(1-t*t*(3-2*t));
    }
    return island.elevation(x,z,base);
  };
  // The north-side footbridge clears the low track on its way to the upper street.
  const bridgeLanding = 7.57;
  // Keep the guide's bridge width and use the published cross-section as a local scale.
  const moonBridge=bridges.find(b=>b.kind==="avenue"), moonScale=moonBridge.width/20.015;
  const moonCrownDeck=(12.222-3.30)*moonScale;
  const moonEndDeck=moonCrownDeck-.003*moonBridge.length/2;
  const moonApproach=bridges.find(b=>b.kind==="approach" && b.end[0]===moonBridge.start[0]);
  const gApproach=bridges.find(b=>b.kind==="approach" && b!==moonApproach);
  const southStreet=bridges.find(b=>b.kind==="southStreet");
  const southAvenue=[southStreet.end,southStreet.start];
  avenues.push(southAvenue,southGateStreet);
  const [streetX,gateZ]=mapPoint([898,855]), shoreZ=mapPoint([898,658])[1];
  const gateApproachZ=mapPoint([898,802])[1];
  const gateDeck=originalGround(streetX,gateZ)+.24;
  const unit=v=>Math.max(0,Math.min(1,v));
  function smoothGrade(t) {
    t=unit(t);
    return t*t*(3-2*t);
  }
  const southDeck=z=>mix(moonEndDeck,gateDeck,smoothGrade((z-shoreZ)/(gateZ-shoreZ)));
  // Carry the approach elevation through the G–H crossing and lose it gradually
  // all the way to the perimeter road. Both sidewalks use the same section.
  const northGateY=originalGround(...northGate);
  const northDeck=z=>mix(northGateY,moonEndDeck,smoothGrade((z-northGate[1])/(moonBridge.end[1]-northGate[1])));
  const northRoad=[...northAvenue,...gApproach.path.slice(1)];
  const northMin=mapPoint([890,278]), northMax=mapPoint([1100,585]);
  function nearNorthRoad(x,z) {
    return x>=northMin[0] && x<=northMax[0] && z>=northMin[1] && z<=northMax[1];
  }
  function northRoadDistance(x,z) {
    let gap=Infinity;
    for(let i=1;i<northRoad.length;i++) gap=Math.min(gap,edgeDistance(x,z,northRoad[i-1],northRoad[i]));
    return gap;
  }
  function northGround(x,z,base) {
    const inland=(x-moonBridge.end[0])*moonBridge.axis[0]+(z-moonBridge.end[1])*moonBridge.axis[1];
    if(inland<=-16) return base; // Keep the low quay and the feet of its stairs at lake level.
    const gap=northRoadDistance(x,z);
    // The banks narrow next to the inner pond, then open into the shared forecourt.
    const forecourt=smoothGrade((z-gApproach.start[1]+42)/42);
    const verge=1-smoothGrade((gap-9-15*forecourt)/(8+22*forecourt));
    return mix(base,northDeck(z),verge*smoothGrade((inland+16)/14));
  }
  // The lower apron follows the marked frontage and turns back beside E1.
  // Through the building, the break in grade lies between the two facades.
  // Each section gives the toe on the guide map and the slope run in scene units.
  const eNorth=[
    [126,648,13],[143,648,13],[168,656,13],[190,652,13],[215,651,13],[234,649,13],
    [251,651,13],[262,652,3.4],[276,658,3.4],[290,669,3.4],[306,683,3.4],[310,691,4.7],
    [314,697,8],[319,701,8],[324,704,8],[329,714,8],[334,711,5.4],
    [344,709,5.4],[366,713,5.4],[390,717.5,5.4],
    [397,720,8],[401,715,16.7],[406,711.5,17.8],[411,710.8,17],[422,714,11],[438,715,11],[450,721,11],
  ].map(([x,z,run])=>[...mapPoint([x,z]),run]);
  const eSouth=[
    [126,818],[151,822],[173,825],[192,845],[215,855],[250,855.5],[284,850],
    [325,847],[359,843],[389,835],[417,831],[450,831],
  ].map(mapPoint);
  const [eWest,eMinZ]=mapPoint([126,648]), [eEast,eMaxZ]=mapPoint([450,856]);
  const [eWallWest,eWallEast,eSouthBend]=[260,307,192].map(x=>mapPoint([x,0])[0]);
  const eCourtLevel=6.83;
  const eStair=courtStair(CampusPlan.eStair,()=>eCourtLevel,originalGround);
  function nearECourt(x,z,margin=0) {
    return x>=eWest-margin && x<=eEast+margin && z>=eMinZ-margin && z<=eMaxZ+margin;
  }
  function inPixelTown(x,z) {
    return nearECourt(x,z) && z>=lineZ(eNorth,x)-4 && z<=lineZ(eSouth,x)+2;
  }
  function pixelTownAtmosphere(x,z) {
    // Include the lower apron and station north of the raised E court.
    const northApron=28, fade=18;
    if(!nearECourt(x,z,northApron+fade))return 0;
    const inset=Math.min(x-eWest,eEast-x,z-lineZ(eNorth,x)+northApron,lineZ(eSouth,x)+2-z);
    return smoothGrade(1+inset/fade);
  }
  function eRetainingWallAt(x,z) {
    if (x<eWallWest || x>eWallEast) return false;
    const inset=z-lineZ(eNorth,x);
    return inset>.18 && inset<lineZ(eNorth,x,2)*.82;
  }
  function eCourtHeight(x,z,base) {
    const southRun=mix(10,3.8,smoothGrade((x-eSouthBend)/12));
    const fill=Math.min((x-eWest)/6.5,(eEast-x)/7,
      (z-lineZ(eNorth,x))/lineZ(eNorth,x,2),(lineZ(eSouth,x)-z)/southRun);
    if (fill<=0) return base;
    const crown=.8*Math.exp(-(((x-minePosition[0])/33)**2+((z-minePosition[1])/27)**2));
    const height=mix(base,eCourtLevel+crown,smoothGrade(fill));
    const {a,ux,uz,length,width}=eStair, dx=x-a[0], dz=z-a[1];
    const run=dx*ux+dz*uz, side=Math.abs(dz*ux-dx*uz);
    const sideBlend=1-smoothGrade((side-width/2-1.15)/2);
    const endBlend=1-smoothGrade((Math.max(-run,run-length)-.25)/1.25);
    const grade=mix(eStair.height(0),eCourtLevel,unit(run/length));
    const recess=mix(.52,.16,smoothGrade((run-length+3)/3));
    return mix(height,Math.min(height,grade-recess),sideBlend*endBlend);
  }
  // The slanted edge of the fill follows the low lakeside tramway. Inland,
  // the lawns carry the same longitudinal grade as the avenue and its walks.
  const railBankZ=mapPoint([898,668])[1];
  const westCourtZ=mapPoint([898,700])[1];
  let waterfrontFlights=[];
  function naturalGround(x,z) {
    const base=originalGround(x,z), across=x-streetX;
    if (nearECourt(x,z)) return eCourtHeight(x,z,base);
    if(nearNorthRoad(x,z)) return northGround(x,z,base);
    if (Math.abs(across)>=30 || z<shoreZ || z>=gateZ) return base;
    const westApron=smoothGrade((-across-8.5)/4)*(1-smoothGrade((z-westCourtZ)/10));
    const fill=smoothGrade((z-railBankZ-.48*across+6*westApron)/9);
    const verge=1-smoothGrade((Math.abs(across)-16)/14);
    const bedding=mix(.045,.24,smoothGrade((z-gateApproachZ)/15));
    const level=mix(southDeck(z)-bedding,bridgeLanding-.04,westApron);
    let y=mix(base,Math.max(base,level),fill*verge);
    for(const flight of waterfrontFlights) y=flight.bank(x,z,y);
    return Math.max(base,y);
  }
  const cLawn = [[910,659],[932,680],[953,692],[975,700],[1000,704],[1204,704],
    [1220,716],[1220,804],[1203,813],[1191,824],[1180,829],[1166,832],[1014,832],
    [1001,828],[989,820],[977,815],[921,815],[909,809],[909,717]].map(mapPoint);
  const squareCenter=mapPoint(courtPlan);
  const fountainLevel=naturalGround(...stops.find(s=>s.id==="C").rail)+4.91;
  // The low promenade follows each north facade. The upper street runs behind the wings.
  const northFront=[[909,668],[918,677],CampusPlan.c6Point(-6,11),CampusPlan.c6Point(50,11),
    [987,715],[992,725],[996,725],[1003,703],[1020.3,708],[1023,722],[1085,722],[1086,709],[1103,709],[1115,706],
    [1128,705],[1150,705],[1151,717],[1192,717],[1220,721]].map(mapPoint);
  const southCrest=[[909,792],[947,798],[967,809],[987,814.5],[1013,810],[1035,818],
    [1056,818],[1086,808],[1118,811],[1141,818],[1162,811],[1192,809],[1220,793]].map(mapPoint);
  const southToe=cLawn.slice(7,18).reverse();
  function lineZ(points,x,column=1) {
    const i=points.findIndex(p=>p[0]>=x);
    if(i<0) return points[points.length-1][column];
    if(i===0) return points[0][column];
    const [a,b]=[points[i-1],points[i]];
    return mix(a[column],b[column],(x-a[0])/(b[0]-a[0]));
  }
  function cLawnGrade(x,z) {
    const toe=lineZ(southToe,x), crest=lineZ(southCrest,x);
    const north=unit((z-lineZ(northFront,x))/7.2);
    const south=unit((toe-z)/Math.max(1,toe-crest));
    const inset=Math.min(...cLawn.map((p,i)=>edgeDistance(x,z,p,cLawn[(i+1)%cLawn.length])));
    const roadside=smoothGrade((x-streetX-7)/17);
    const grade=Math.min(north,south*south*(3-2*south),unit(inset/5),roadside);
    let y=mix(naturalGround(x,z),fountainLevel,grade);
    for(const flight of waterfrontFlights) y=flight.bank(x,z,y);
    return y;
  }
  const fountainCourt=FountainCourt.create(squareCenter,fountainLevel,
    (x,z)=>inside([x,z],cLawn) ? cLawnGrade(x,z) : naturalGround(x,z));
  function cLawnHeight(x,z) {
    return fountainCourt.cutBank(x,z,cLawnGrade(x,z));
  }
  // The bridge enters between H4 and H5 above the public quay (01:02, 01:27).
  const hTerrace=[[walkX-3.66,596.95],[walkX+3.66,596.95],[walkX+3.66,627],[walkX-3.66,627]].map(mapPoint);
  // C-bank view, 00:54 and 01:16. Follow the recess in H2 and turn inland
  // between H4 and H5, leaving room for the public quay under the bridge.
  const hQuayFront=[[978,567],[984,573],[977,581],[993,597],[1002,588],[1027,614],
    [1039,602],[1051,599],[1065,613],[1078,623],[1106,623],[1106,597],
    [1125,597],[1125,602],[1131,602],[1131,614],[1144,614]].map(mapPoint);
  const hWestBank=[[1068,543],[1041,536],[1013,522],[991,547],[984.5,557]].map(mapPoint);
  const hBack=[...[[1148,579.2],[1144,576],[1138,569.5],[1134,563],[1123,556],[1110,554],
    [1105,556.5],[1080,556.5]].map(mapPoint),...hWestBank];
  const hCourt=[...hQuayFront,...[[1144,580],[1148,580],[1152,583.5]].map(mapPoint),...hBack];
  const hMin=mapPoint([963,520]), hMax=mapPoint([1160,626]);
  const nearHCourt=(x,z)=>x>=hMin[0] && x<=hMax[0] && z>=hMin[1] && z<=hMax[1];
  function hCourtHeight(x,z) {
    let inset=10;
    for(let i=1;i<hBack.length;i++) inset=Math.min(inset,edgeDistance(x,z,hBack[i-1],hBack[i]));
    return mix(naturalGround(x,z),bridgeLanding,inset/10);
  }
  function courtStair([foot,head,width],upperHeight,lowerHeight=naturalGround) {
    const a=mapPoint(foot), b=mapPoint(head), length=distance(a,b);
    const ux=(b[0]-a[0])/length, uz=(b[1]-a[1])/length;
    const low=lowerHeight(...a), high=upperHeight(...b);
    const steps=2*Math.ceil((high-low)/.36);
    const height=t=>{
      const run=t<.46 ? t/.92 : t>.54 ? .5+(t-.54)/.92 : .5;
      return mix(low,high,Math.floor(run*steps+1e-7)/steps);
    };
    function floor(x,z) {
      const dx=x-a[0], dz=z-a[1], run=dx*ux+dz*uz;
      if (run>=0 && run<=length && Math.abs(dz*ux-dx*uz)<=width/2) return height(run/length);
    }
    return {a,b,width,length,ux,uz,steps,height,floor};
  }
  const hStairs=[
    [[967,584],[981,570],3.2],
    [[1040,616],[1054,602],3.45],
    [[1046,622],[1060,608],3.45],
    [[1121.6,617],[1121.6,597],2.85],
  ].map(spec=>courtStair(spec,hCourtHeight));
  const [leftFlight,rightFlight]=hStairs.slice(1,3);
  const dividerWidth=distance(leftFlight.a,rightFlight.a)-leftFlight.width-.45;
  const dividerStart=leftFlight.a.map((v,i)=>(v+rightFlight.a[i])/2);

  const berth=CampusPlan.rainbowBerth;
  const berthEdge=(t,s)=>mapPoint(berth.point(t,s));
  const stationDeck=[berthEdge(berth.end,berth.back),berthEdge(berth.start,berth.back),
    berthEdge(berth.start,berth.front),berthEdge(berth.end,berth.front)];
  const dStairs=[
    [[650,606],[650,626],3.7],
    [[809,619],[809,638],4.0],
    [[879,630],[891,649],3.3],
  ].map(spec=>courtStair(spec,()=>bridgeLanding));
  // Trace the red line from D6 around the bridge wings to the eastern bend.
  // Each indentation follows the two cheeks and the top landing of a stair.
  function stairNotch({a,b,ux,uz,width}) {
    return [[a,-1],[b,-1],[b,1],[a,1]].map(([p,side])=>
      [p[0]+side*uz*width/2,p[1]-side*ux*width/2]);
  }
  // The B15 bridge and the outer tramway meet the lower promenade.
  // The podium edge doubles back along both sides of the arcade (00:18, 00:38).
  const bLevel=naturalGround(...mapPoint([1428,614]))+3.85;
  const bStair=courtStair([[1428,614],[1446,614],4.8],()=>bLevel);
  const bStairs=[bStair];
  const bFront=[
    ...[[1460,531],[1461,548],[1442,565],[1442,599],[1435,604],[1428,609]].map(mapPoint),
    ...stairNotch(bStair).reverse(),
    ...[[1445,620],[1465,633],[1458,641],[1452,646],[1438,660],[1453,675],
      [1478,700],[1464,714],[1430,680],[1414,696],[1451,733],[1438,746],
      [1409,717],[1398,731],[1403,738],[1396,745],[1387,741],[1374,741],
      [1373,752],[1360,752],[1357,754],[1292,754],[1281,759]].map(mapPoint),
  ];
  const bBack=[[1281,825],[1291,850],[1765,850],[1783,831],[1783,749],
    [1545,516],[1513,490],[1492,522],[1460,531]].map(mapPoint);
  const bCourt=[...bFront,...bBack.slice(0,-1)];
  const bMin=mapPoint([1280,489]), bMax=mapPoint([1784,851]);
  const nearBCourt=(x,z)=>x>=bMin[0] && x<=bMax[0] && z>=bMin[1] && z<=bMax[1];
  const [bRampFoot,bRampZ]=mapPoint([1281,773]), bRampHead=mapPoint([1395,773])[0];
  function bCourtHeight(x,z) {
    const base=naturalGround(x,z);
    let inset=8;
    for(let i=0;i<bBack.length;i++) inset=Math.min(inset,edgeDistance(x,z,bBack[i-1] ?? bFront.at(-1),bBack[i]));
    // The long street rises from the river bridge. Its planted verges join
    // the level office entrances on either side; the grass roof rises behind.
    const along=unit((x-bRampFoot)/(bRampHead-bRampFoot));
    const verge=smoothGrade((Math.abs(z-bRampZ)-3.3)/6);
    return mix(base,Math.max(base,bLevel),Math.min(smoothGrade(inset/8),mix(along,1,verge)));
  }
  const bPools=[
    [[1439,680],[1444,675],[1470,701],[1465,706]],
    [[1406,705],[1411,700],[1443,732],[1438,737]],
  ].map(loop=>loop.map(mapPoint));
  // Lake-facing podium edge, from the white pavilion end toward Moon Bridge.
  // The three recesses open onto the low quay and climb toward the streets.
  const [gu,gv]=gApproach.axis;
  const gCurb=gApproach.path.map(([x,z])=>[x-gv*(gApproach.width/2-.35),z+gu*(gApproach.width/2-.35)]).reverse();
  const gCorner=[gCurb[0][0]+gu*16,gCurb[0][1]+gv*16];
  const gBack=[[1016,482],[1033,433],[1034,300],
    [543,300],[539,392],[551,409],[574,434],[599,455],[620,478],[647,480]].map(mapPoint);
  gBack.unshift(gCurb.at(-1));
  const gPond=shorelines[1];
  const gMin=mapPoint([532,298]), gMax=mapPoint([1035,568]);
  const nearGCourt=(x,z)=>x>=gMin[0] && x<=gMax[0] && z>=gMin[1] && z<=gMax[1];
  const gPondMin=mapPoint([936,327]), gPondMax=mapPoint([1034,471]);
  function gCourtHeight(x,z) {
    let inset=16;
    // Feather into the perimeter road and the G24 lawn. Keep the quay face vertical.
    for(let i=1;i<gBack.length;i++) inset=Math.min(inset,edgeDistance(x,z,gBack[i-1],gBack[i]));
    if(x>gPondMin[0] && x<gPondMax[0] && z>gPondMin[1] && z<gPondMax[1]) {
      for(const [i,p] of gPond.entries()) inset=Math.min(inset,edgeDistance(x,z,p,gPond[(i+1)%gPond.length])*1.6);
    }
    const upper=mix(naturalGround(x,z),bridgeLanding,smoothGrade(inset/16));
    const dx=x-gApproach.start[0], dz=z-gApproach.start[1], run=(dx*gu+dz*gv)/gApproach.run;
    if(run<0 && nearNorthRoad(x,z)) {
      return mix(naturalGround(x,z),upper,smoothGrade((northRoadDistance(x,z)-9)/14));
    }
    if(run<0 || run>1+18/gApproach.run) return upper;
    const t=Math.min(1,run), gap=-dx*gv+dz*gu-gApproach.offset(t)-gApproach.width/2;
    const sidewalk=northDeck(z)+.08;
    return mix(sidewalk,upper,smoothGrade(gap/16));
  }
  const gStairs=[
    [[779,539],[779,517],4.5],
    [[895,542],[895,520],3.6],
    [[932.5,563],[947.5,548],2.75],
  ].map(spec=>courtStair(spec,gCourtHeight));
  const gWestFront=[[647,480],[656,500],[678,525],[694,539],[709,537],[723,537],[733,539]].map(mapPoint);
  const gCentreFront=[[786,539],[856,539],[879,540]].map(mapPoint);
  const gEastFront=[[901,544],[913,554],[924,562],[929,564]].map(mapPoint);
  const gFront=[...gWestFront,...stairNotch(gStairs[0]).reverse(),...gCentreFront,
    ...stairNotch(gStairs[1]).reverse(),...gEastFront,...stairNotch(gStairs[2]).reverse(),gCorner];
  const gCourt=[...gFront,...gCurb,...gBack.slice(1,-1)];
  const d6Corner=mapPoint([554,635]), d6Landing=mapPoint([596,677]);
  const dFront=[
    d6Landing,d6Corner,...[[577,610],[590,601],[601,598],[611,598],[623,601],[636,608],[644,611]].map(mapPoint),
    ...stairNotch(dStairs[0]),mapPoint([661,611]),...stationDeck.slice(0,2),
    ...[[745,634],[751,633],[761,629],[768,627],[801,627]].map(mapPoint),
    ...stairNotch(dStairs[1]),...[[818,626],[839,628],[853,630],[865,634],[874,638]].map(mapPoint),
    ...stairNotch(dStairs[2]),mapPoint([896,647]),
  ];
  const dBack=[[895,657],[887,664],[882,679],[888,700],[888,814],[879,836],[842,844],[511,844],[480,820],[480,737],[488,703]].map(mapPoint);
  const hallGardenEnd=mapPoint([590,728]);
  const dCourt=[...dFront,...dBack.slice(0,-1),hallGardenEnd];
  const hallGarden=[d6Corner,d6Landing,hallGardenEnd,...dBack.slice(-2),...[[506,681],[531,656]].map(mapPoint)];
  const d6Path=gardenCurve([[539,629],[540,641],[550,644],[568,660],[583,675],[594,682],[605,693],[616,715]]).map(mapPoint);
  const d6Run=distance(d6Corner,d6Landing);
  const [hallLeft,hallRight]=CampusPlan.hallFront.map(mapPoint);
  const hallWidth=distance(hallLeft,hallRight);
  const hallInland=[(hallLeft[1]-hallRight[1])/hallWidth,(hallRight[0]-hallLeft[0])/hallWidth];
  const hallMid=hallLeft.map((value,i)=>(value+hallRight[i])/2);
  const hallAcross=[hallInland[1],-hallInland[0]];
  function hallPoint(across,depth) {
    return hallMid.map((value,i)=>value+across*hallAcross[i]+depth*hallInland[i]);
  }
  function hallLocal(x,z) {
    const dx=x-hallMid[0], dz=z-hallMid[1];
    return [dx*hallAcross[0]+dz*hallAcross[1],dx*hallInland[0]+dz*hallInland[1]];
  }
  const floorBattleLobby={
    point:hallPoint, halfWidth:3, length:5, doorHalf:1.65,
    floor:naturalGround(...hallMid)+.14,
    position:hallPoint(0,3.5),
    contains(x,z,margin=0) {
      if (Math.abs(x-hallMid[0])>7 || Math.abs(z-hallMid[1])>7) return false;
      const [across,depth]=hallLocal(x,z);
      return Math.abs(across)<=this.halfWidth-margin && depth>=0 && depth<=this.length-margin &&
        (depth>=.22+margin || Math.abs(across)<=this.doorHalf-margin);
    },
  };
  const dMin=mapPoint([479,593]), dMax=mapPoint([898,845]);
  const nearDCourt=(x,z)=>x>=dMin[0] && x<=dMax[0] && z>=dMin[1] && z<=dMax[1];
  // Include the lower station and its lakeside approach, but not the sky's
  // transition band over the neighbouring roads and bridges.
  function inSakuraDistrict(x,z){
    return nearDCourt(x,z) && (inside([x,z],stationDeck) || sakuraAtmosphere(x,z)===1);
  }
  // Feather the painted spring sky across the quay and the roads leading out of D.
  function sakuraAtmosphere(x,z) {
    const reach=32;
    if(x<dMin[0]-reach || x>dMax[0]+reach || z<dMin[1]-reach || z>dMax[1]+reach)return 0;
    const p=[x,z];
    if(inside(p,dCourt) || inside(p,hallGarden))return 1;
    let gap=reach;
    for(const outline of [dCourt,hallGarden])for(let i=0;i<outline.length;i++){
      gap=Math.min(gap,edgeDistance(x,z,outline[i],outline[(i+1)%outline.length]));
    }
    return 1-smoothGrade((gap-9)/(reach-9));
  }
  function dCourtHeight(x,z) {
    // Out by the perimeter road and the island approach, grade back to ground.
    let inset=14;
    for(let i=4;i<dBack.length;i++) inset=Math.min(inset,edgeDistance(x,z,dBack[i-1],dBack[i]));
    return mix(naturalGround(x,z),bridgeLanding,inset/14);
  }
  function hallGardenHeight(x,z) {
    // The island-facing doors are level. Across the shell depth the grass
    // rises a storey to the university court and wraps back around its south tip.
    const depth=(x-hallLeft[0])*hallInland[0]+(z-hallLeft[1])*hallInland[1];
    const inland=smoothGrade((depth-1.5)/(hallWidth*CampusPlan.hallDepth-2));
    const south=1-smoothGrade(edgeDistance(x,z,hallGardenEnd,dBack.at(-2))/13);
    const dx=x-d6Corner[0], dz=z-d6Corner[1];
    const along=(dx+dz)*Math.SQRT1_2, across=(dz-dx)*Math.SQRT1_2;
    const pathGrade=smoothGrade(along/d6Run);
    const grade=mix(pathGrade,inland,smoothGrade((across-9)/5));
    const slope=mix(naturalGround(x,z),dCourtHeight(x,z),Math.max(grade,south));
    const [side,run]=hallLocal(x,z);
    const rim=Math.max(Math.abs(side)-floorBattleLobby.halfWidth-.55,run-floorBattleLobby.length-.55,-run);
    if (rim>=1.1) return slope;
    return mix(floorBattleLobby.floor-.18,slope,smoothGrade(rim/1.1));
  }

  const waterfrontBridge=bridges.find(b=>b.kind==="stone");
  const bedCenters=Array.from({length:7},(_,i)=>(i+.5)/7);
  const bedLength=waterfrontBridge.length*.089, bedWidth=1.25;
  const [rampX,headZ]=waterfrontBridge.start;
  // The footbridge opens onto a paved landing before descending between the wings.
  const rampSections=[[706,waterfrontBridge.width/2,bridgeLanding],[714,6.1,bridgeLanding],
    [723,6.1,bridgeLanding-.12],[741,4.25,fountainLevel+.15],[752,3.15,null]].map(([pz,half,h])=>{
      const z=mapPoint([walkX,pz])[1];
      return {z,left:rampX-half,right:rampX+half,y:h ?? cLawnHeight(rampX,z)};
    });
  const rampHead=rampSections[0], rampFoot=rampSections[rampSections.length-1];
  function rampValue(z,key) {
    const i=rampSections.findIndex(row=>row.z>=z);
    if (i<0) return rampFoot[key];
    if (!i) return rampHead[key];
    const a=rampSections[i-1], b=rampSections[i];
    return mix(a[key],b[key],(z-a.z)/(b.z-a.z));
  }
  const rampY=z=>rampValue(z,"y");
  function onBridgeRamp(x,z) {
    return z>=headZ && z<=rampFoot.z && Math.abs(x-rampX)<=rampValue(z,"right")-rampX;
  }
  const districtBuildings=Object.entries(CampusPlan.buildings).flatMap(([zone,entries])=>
    entries.map(entry=>makeLot(zone,...entry)));
  const squareStation=districtBuildings.find(lot=>lot.style==="square-station");
  const plazaHall=PlazaStation.create(squareStation,mapPoint,naturalGround);
  squareStation.blocks=plazaHall.blocks;

  // Toe of the raised town. The rail skirts the outside on the west and north.
  // Across the inlet the grass falls through the depth of the waterfront wings.
  const fRailEdge=[[175,467],[175,427],[169,407],[172,393],[179,375],[190,364],[216,360],
    [227,348],[233,337],[247,328],[268,325],[284,324],[389,324],[412,326],
    [434,331],[449,336],[465,345],[487,357],[506,369]];
  const fLakeEdge=[[488,391],[461,411],[448,423],[432,437],[369,441],[345,455],
    [327,470],[324,490],[352,521],[382,551],[363,570],[334,598],[318,612]];
  const fCourt=[...fRailEdge,...fLakeEdge,[288,584],[254,577],[201,566],[184,542],[171,511],[163,479]].map(mapPoint);
  const fMin=mapPoint([162,324]), fMax=mapPoint([507,613]);
  const nearFCourt=(x,z)=>x>=fMin[0] && x<=fMax[0] && z>=fMin[1] && z<=fMax[1];
  const onFCourt=(x,z)=>nearFCourt(x,z) && inside([x,z],fCourt);
  function fCourtHeight(x,z) {
    let fill=1;
    for (let i=0;i<fCourt.length;i++) {
      const shore=i>=fRailEdge.length-1 && i<fRailEdge.length+fLakeEdge.length;
      const run=shore ? 11 : 3.4;
      fill=Math.min(fill,edgeDistance(x,z,fCourt[i],fCourt[(i+1)%fCourt.length])/run);
    }
    return mix(naturalGround(x,z),plazaHall.deck,smoothGrade(fill));
  }
  function fTownGround(x,z) {
    return onFCourt(x,z) ? fCourtHeight(x,z) : naturalGround(x,z);
  }
  const fRailTunnel=(()=>{
    const {track,walk}=CampusPlan.fRailTunnel;
    const [a,b]=track.map(mapPoint), [inner,outer]=walk.map(mapPoint);
    const length=distance(a,b), ux=(b[0]-a[0])/length, uz=(b[1]-a[1])/length;
    const nx=-uz, nz=ux;
    const offset=p=>(p[0]-a[0])*nx+(p[1]-a[1])*nz;
    const innerSide=offset(inner), sideSpan=innerSide-offset(outer);
    const center=inner.map((v,i)=>mix(v,outer[i],innerSide/sideSpan));
    const walkSlope=((inner[0]-outer[0])*ux+(inner[1]-outer[1])*uz)/sideSpan;
    const halfRun=8.2, opening=2.45, wall=2.9, outerEdge=-23, innerEdge=20;
    const floor=naturalGround(...center), ceiling=floor+4.25, crest=ceiling+1.06;
    const point=(run,side,y)=>[center[0]+ux*run+nx*side,y,center[1]+uz*run+nz*side];
    const near=(x,z)=>Math.abs(x-center[0])<35 && Math.abs(z-center[1])<35;
    // Ease the berm into the west and south banks before the shoreline paving.
    const shore=CampusPlan.fPeninsula.slice(2,6).map(mapPoint);
    const banks=shore.slice(1).map((b,i)=>{
      const a=shore[i], length=distance(a,b);
      return {a,nx:(b[1]-a[1])/length,nz:(a[0]-b[0])/length};
    });
    function shoulder(side) {
      const beyond=Math.max(0,Math.abs(side)-wall);
      return {shift:Math.sign(side)*beyond*walkSlope, spread:Math.min(side<0 ? 5 : 7,.85*beyond)};
    }
    function bankY(run,side,x,z) {
      const base=fTownGround(x,z), {shift,spread}=shoulder(side);
      const beyond=Math.abs(run-shift)-halfRun;
      const end=beyond<=1e-8 ? 1 : spread ? 1-smoothGrade(beyond/spread) : 0;
      const cross=side<0 ? smoothGrade((side-outerEdge)/(-4.5-outerEdge)) : 1-smoothGrade((side-7)/(innerEdge-7));
      const coast=banks.reduce((gap,{a,nx,nz})=>Math.min(gap,(x-a[0])*nx+(z-a[1])*nz),Infinity);
      return mix(base,Math.max(base,crest),cross*end*smoothGrade((coast-.4)/3.6));
    }
    function heightAt(x,z) {
      const dx=x-center[0], dz=z-center[1];
      return bankY(dx*ux+dz*uz,dx*nx+dz*nz,x,z);
    }
    function boreSide(x,z) {
      if (!near(x,z)) return undefined;
      const dx=x-center[0], dz=z-center[1], side=dx*nx+dz*nz;
      if (Math.abs(dx*ux+dz*uz)<=halfRun && Math.abs(side)<=wall) return side;
    }
    return {point,near,shoulder,bankY,heightAt,boreSide,ux,uz,nx,nz,halfRun,opening,wall,outerEdge,innerEdge,floor,ceiling,crest};
  })();
  const [minX,minZ]=mapPoint([875,573]), [maxX,maxZ]=mapPoint([1221,837]);
  const nearTerraces=(x,z)=>x>=minX && x<=maxX && z>=minZ && z<=maxZ;
  function ground(x,z) {
    if (nearECourt(x,z)) return eStair.floor(x,z) ?? naturalGround(x,z);
    if (fRailTunnel.near(x,z)) return fRailTunnel.heightAt(x,z);
    if (onFCourt(x,z)) return fCourtHeight(x,z);
    const onB=nearBCourt(x,z);
    const onD=nearDCourt(x,z);
    const onG=nearGCourt(x,z);
    if (onB || onG || onD || nearHCourt(x,z)) {
      for (const stair of onB ? bStairs : onG ? gStairs : onD ? dStairs : hStairs) {
        const floor=stair.floor(x,z);
        if (floor!==undefined) return floor;
      }
      if (onB && inside([x,z],bCourt)) return bCourtHeight(x,z);
      if (onG && inside([x,z],gCourt) && !inside([x,z],gPond)) return gCourtHeight(x,z);
      if (onD && inside([x,z],dCourt)) return dCourtHeight(x,z);
      if (onD && inside([x,z],hallGarden)) return hallGardenHeight(x,z);
      if (!onB && !onD && inside([x,z],hCourt)) return hCourtHeight(x,z);
    }
    if (nearTerraces(x,z)) {
      const courtyard=fountainCourt.terrain(x,z);
      if(courtyard!==undefined) return courtyard;
      if (onBridgeRamp(x,z)) return rampY(z);
      if (inside([x,z],cLawn)) return cLawnHeight(x,z);
    }
    return naturalGround(x,z);
  }
  // Three flights descend from straight, lake-facing edges of the B15 aprons.
  // The same tread extents drive the timber geometry and the walkable surface.
  const townSteps=[
    [[1356,592],[1372,577],5.2],
    [[1329,667],[1342,661],4.4],
    [[1279,692],[1303,688],5.8],
  ].map(([start,end,width])=>{
    const a=mapPoint(start), b=mapPoint(end), run=distance(a,b);
    const dx=(b[0]-a[0])/run, dz=(b[1]-a[1])/run;
    const x=(a[0]+b[0])/2, z=(a[1]+b[1])/2, y=ground(x,z)+.16;
    const treads=[];
    for (let i=0;i<=5;i++) {
      const near=i===0 ? -.14 : 1.15+(i-1)*.42;
      const far=i===0 ? 1.15 : i===5 ? near+1.02 : near+.42;
      const mid=(near+far)/2;
      treads.push({near,far,width:width-i*.12,y:y-i*.16,x:x+dz*mid,z:z-dx*mid});
    }
    return {x,z,dx,dz,yaw:Math.atan2(dz,dx),treads};
  });
  const bridgeHeight = (b, t, z) => {
    if (b===waterfrontBridge) return bridgeLanding+b.rise*Math.sin(Math.PI*t)**1.16;
    if (b.kind==="rainbow") return bridgeLanding+b.rise*Math.sin(Math.PI*t);
    if (b.kind==="rainbowRamp") return mix(ground(...b.start),bridgeLanding,t);
    if (b===moonApproach || b===southStreet) return southDeck(z);
    if (b===gApproach) return northDeck(z);
    if (b.kind==="avenue") return moonCrownDeck-.003*b.length*Math.abs(t-.5);
    return mix(ground(...b.start),ground(...b.end),t) + b.rise * Math.sin(Math.PI*t) ** 1.16;
  };

  function inside(point, polygon) {
    const [x,z] = point;
    let result = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const a = polygon[i], b = polygon[j];
      if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) result = !result;
    }
    return result;
  }

  function edgeDistance(x,z,a,b) {
    const dx = b[0]-a[0], dz = b[1]-a[1];
    const t = Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
  }

  function makeLot(zone,code,points,style,shape) {
    const outline = points.map(mapPoint);
    const xs = outline.map(p => p[0]), zs = outline.map(p => p[1]);
    const bounds = [Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
    const center = [(bounds[0]+bounds[2])/2,(bounds[1]+bounds[3])/2];
    return { zone,code,outline,bounds,center,style,shape };
  }
  const stationLot=districtBuildings.find(lot=>lot.style==="station-hall");
  const exhibitionLot=districtBuildings.find(lot=>lot.code==="D7");
  exhibitionLot.blocks=(x,z,margin,height)=>{
    if (height===undefined || Math.abs(height-floorBattleLobby.floor)>.62) return true;
    const [side,depth]=hallLocal(x,z);
    return !(floorBattleLobby.contains(x,z,margin) ||
      depth>=-margin && depth<=.22+margin && Math.abs(side)<=floorBattleLobby.doorHalf-margin);
  };
  const {guide,edge:entranceEdge}=CampusPlan.centralEntrance;
  const stationEntrance=StationHalls.streetEntrance(mapPoint(guide),stationLot.outline[entranceEdge],
    stationLot.outline[entranceEdge+1],fountainLevel,ground);
  for(const lot of districtBuildings.filter(lot=>lot.zone==="C")) lot.entryY=fountainLevel;
  for(const lot of districtBuildings.filter(lot=>["B1","B2","B4","B5"].includes(lot.code) || lot.style==="canal-arcade")) {
    lot.quayY=naturalGround(...lot.center);
    lot.courtY=bLevel;
  }
  const waterTownHall=StationHalls.waterTown(b3Station,mapPoint,naturalGround);
  const b3=districtBuildings.find(lot=>lot.code==="B3");
  b3.quayY=waterTownHall.base;
  b3.courtY=waterTownHall.ceiling;
  b3.blocks=waterTownHall.blocks;
  const kongqiao=districtBuildings.find(lot=>lot.style==="kongqiao-station");
  const [stationLeft,stationBack,stationRight,stationFront]=kongqiao.bounds;
  const platformEdge=mapPoint([0,503])[1]-1.85, platformY=2.03;
  // The rear wall adjoins the garden podium. Both short ends open at platform level.
  kongqiao.blocks=(x,z,margin)=>z<=stationBack+.18+margin || z>=stationFront-.60-margin;
  for (const lot of districtBuildings.filter(lot=>["F4","F6","F7","F8","F11"].includes(lot.code))) {
    lot.quayY=naturalGround(...lot.center);
    lot.courtY=plazaHall.deck;
  }
  const [towerA,towerB]=CampusPlan.harborTower.slice(1,3).map(mapPoint);
  const towerWidth=distance(towerA,towerB);
  const stairSide=towerA.map((v,k)=>(towerB[k]-v)/towerWidth);
  const stairAxis=[stairSide[1],-stairSide[0]];
  const stairOrigin=towerA.map((v,k)=>(v+towerB[k])/2);
  const stairBase=ground(...stairOrigin)+.24, stairRun=12.6, stairCount=15;
  const stairPoint=(run,side)=>stairOrigin.map((v,k)=>v+stairAxis[k]*run+stairSide[k]*side);
  const landing=CampusPlan.harborLandingRise+ground(...stairOrigin);
  const harborTread=i=>mix(landing,stairBase,i/stairCount);
  const [,hallNorth,,hallSouth]=squareStation.bounds;
  const approachLimitX=mapPoint([245,447])[0];
  function railGround(x,z) {
    if (nearGCourt(x,z)) return ground(x,z);
    const groundY=naturalGround(x,z);
    const runout=Math.max(hallNorth-z,z-hallSouth,0);
    if (x>approachLimitX || runout>=60) return groundY;
    const t=1-runout/60;
    return mix(groundY,plazaHall.trackY,t*t*(3-2*t));
  }
  for (const {outline,...wing} of CampusPlan.cloverWings) {
    districtBuildings.push({...makeLot("D","",outline,"clover"),...wing});
  }

  for (const points of CampusPlan.waterTownAnnexes) districtBuildings.push(makeLot("B","",points,"timber","white"));
  const buildings=districtBuildings.concat(island.lots);
  for(const lot of buildings.filter(lot=>["H2","H4","H5"].includes(lot.code))) {
    lot.quayY=naturalGround(...lot.center);
    lot.courtY=bridgeLanding;
  }
  const shellLot=buildings.find(lot=>lot.code==="H6");
  const shellPlan=CampusArchitecture.shellLayout(shellLot,naturalGround(...shellLot.center)+.20,bridgeLanding);
  const shellForecourt=oval(1152.8,574.5,8.6,6.3,.55);
  shellLot.shellPlan=shellPlan;
  shellLot.blocks=(x,z,margin,height)=>!(height>=bridgeLanding-.62 && shellPlan.inEntry(x,z,margin)) && (inside([x,z],shellPlan.facade) || shellPlan.facade.some((a,i)=>
    edgeDistance(x,z,a,shellPlan.facade[(i+1)%shellPlan.facade.length])<=margin));
  const h7Lot=buildings.find(lot=>lot.code==="H7");
  const h7Hall=CampusArchitecture.shellStation(h7Lot,mapPoint,ground,naturalGround(...mapPoint(CampusPlan.h7Berth))+1.04,bridgeLanding);
  h7Lot.blocks=h7Hall.blocks;
  // One roof runs from the waterfront stairs and H5 all the way to the station.
  // Its outer edge meets H6 along the arc of the upper glazing.
  const shellContact=Array.from({length:17},(_,i)=>{
    const [x,,z]=shellPlan.ring((21+i/4)*Math.PI/16,shellPlan.doorScale-.006,shellPlan.doorSill);
    return [x,z];
  });
  const roofShoulder=[[1144.8,604],[1147,599.5],[1151,596.5]].map(mapPoint);
  const stationCorner=[h7Hall.east,h7Hall.exit[1]-2.1], bend=mapPoint([1136,553.5]);
  const rimCurves=[
    [stationCorner,mapPoint([1123,547]),mapPoint([1132,544.5]),bend],
    [bend,mapPoint([1140,566.5]),mapPoint([1148,575]),shellContact.at(-1)],
  ];
  const wetlandRim=[stationCorner];
  for(const [a,b,c,d] of rimCurves) for(let i=1;i<=18;i++) {
    const t=i/18,u=1-t;
    wetlandRim.push(a.map((v,k)=>u*u*u*v+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]));
  }
  const stationSeam=[[h7Hall.east,h7Hall.south],[h7Hall.west,h7Hall.south],[h7Hall.west,mapPoint([1077,554])[1]]];
  const hRoofOutline=[...hQuayFront,...roofShoulder,...shellContact,...wetlandRim.slice(0,-1).reverse(),...stationSeam,...hWestBank];
  function roofGrade(x,z) {
    const across=smoothGrade((x-hWestBank[0][0])/(h7Hall.west-hWestBank[0][0]));
    return across===1 ? bridgeLanding : mix(hCourtHeight(x,z),bridgeLanding,across);
  }
  const atRoof=(x,z)=>x>=hWestBank[0][0] && x<=shellContact.at(-1)[0]+.1 &&
    z>=stationCorner[1]-5 && z<=hQuayFront.at(-1)[1] && inside([x,z],hRoofOutline);
  // Doors at either building and lower-level access across the H6 apron stay clear.
  const facadeBays=wetlandRim.slice(1).map((b,i)=>{
    const a=wetlandRim[i], p=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    return {a,b,glass:i>=18,open:inside(p,shellPlan.apron) || i<2};
  });
  function nearRoofFace(x,z,margin,includeDoors) {
    if(x<stationCorner[0]-margin || x>shellContact.at(-1)[0]+margin ||
        z<stationCorner[1]-5-margin || z>shellContact.at(-1)[1]+margin) return false;
    return facadeBays.some(({a,b,open})=>(includeDoors || !open) && edgeDistance(x,z,a,b)<margin);
  }

  // H3 sits parallel to the diagonal quay. Share the deck coordinates with walking and collision.
  const watersideLot=buildings.find(lot=>lot.code==="H3");
  const watersideDeck=(()=>{
    const {center:[cx,cz],outline:[a,b,c]}=watersideLot;
    const len=distance(b,c), halfLength=len/2, halfWidth=distance(a,b)/2;
    const dx=(c[0]-b[0])/len, dz=(c[1]-b[1])/len, shore=halfWidth+7;
    const point=(u,v,h)=>[cx+u*dx-v*dz,h,cz+u*dz+v*dx];
    const local=(x,z)=>[(x-cx)*dx+(z-cz)*dz,(z-cz)*dx-(x-cx)*dz];
    const y=ground(cx+shore*dz,cz-shore*dx);
    watersideLot.blocks=(x,z,margin)=>{
      const [u,v]=local(x,z);
      return Math.abs(u+halfLength*.09)<=halfLength*.71+margin && Math.abs(v)<=halfWidth*.61+margin;
    };
    return {halfLength,halfWidth,shore,point,y,surface(x,z){
      if (Math.abs(x-cx)>len || Math.abs(z-cz)>len) return null;
      const [u,v]=local(x,z);
      if (Math.abs(u)<=1.32 && v>=-shore && v<=-halfWidth) return y+.08;
      const corner=Math.hypot(Math.max(0,Math.abs(u)-halfLength+.9),Math.max(0,Math.abs(v)-halfWidth+.9));
      return corner<=.9 ? y+.08 : null;
    }};
  })();

  const gameTables=[
    {id:"spider-table",zone:"A",plan:[1264,463]},
  ];
  const tableFootprints=gameTables.flatMap(({zone,plan:[px,pz]})=>{
    const rectangle=(x,halfWidth,halfDepth)=>makeLot(zone,"",[
      [x-halfWidth,pz-halfDepth],[x+halfWidth,pz-halfDepth],
      [x+halfWidth,pz+halfDepth],[x-halfWidth,pz+halfDepth]],"game-table");
    return [rectangle(px,1.25,1),rectangle(px-1.85,.31,.67),rectangle(px+1.85,.31,.67)];
  });
  const tablePositions=Object.fromEntries(gameTables.map(table=>[table.id,mapPoint(table.plan)]));
  const collisionLots=tableFootprints.concat(buildings,island.tableFootprints);
  function buildingAt(x,z,margin = 0,height) {
    return collisionLots.find(({outline,bounds:[left,near,right,far],blocks}) =>
      x >= left-margin && x <= right+margin && z >= near-margin && z <= far+margin
      && (!blocks || blocks(x,z,margin,height))
      && (inside([x,z],outline) || outline.some((p,i) =>
        edgeDistance(x,z,p,outline[(i+1)%outline.length]) <= margin)));
  }

  const isWater = (p) => shorelines.reduce((water,outline) => inside(p,outline) !== water,false);
  const garden = buildings.find(lot=>lot.style==="roof-garden");
  const [gardenLeft,gardenBack,gardenRight,gardenFront] = garden.bounds;
  const gardenY = 7.57;
  const [courtLeft,courtBack]=mapPoint([1252,424]), [courtRight]=mapPoint([1307,424]);
  const well=[[1267,468],[1292,468],[1292,480],[1267,480]].map(mapPoint);
  const courtPool=[[1278,428],[1282,428],[1290,440],[1269,440]].map(mapPoint);
  function courtHeight(x,z) {
    return Math.max(naturalGround(x,z),mix(naturalGround(x,courtBack),gardenY,(z-courtBack)/(gardenBack-courtBack)));
  }
  function gardenSurface(x,z) {
    if (x>=gardenLeft && x<=gardenRight && z>=gardenBack && z<=gardenFront) return gardenY;
    if (x>=courtLeft && x<=courtRight && z>=courtBack && z<gardenBack) return courtHeight(x,z);
    return null;
  }
  function bridgeAt(x,z,extra = 0) {
    for (const b of bridges) {
      const dx = x-b.start[0], dz = z-b.start[1], [u,v] = b.axis;
      const t = (dx*u+dz*v)/b.run;
      if (t>=-1e-8 && t<=1+1e-8 && Math.abs(-dx*v+dz*u-(b.offset ? b.offset(t) : 0))<b.width/2+extra)
        return {b,t:Math.max(0,Math.min(1,t))};
    }
    return null;
  }
  function bridgeDeckAt(x,z) {
    const hit=bridgeAt(x,z);
    if (hit) return bridgeHeight(hit.b,hit.t,z);
    if (nearTerraces(x,z) && inside([x,z],hTerrace)) return bridgeLanding;
    return null;
  }

  // The quay rises on both sides of the footbridge. By Moon Bridge one flight
  // reaches the C6 forecourt and the other joins the approach sidewalk.
  const moonSidewalk=moonApproach.path[9].map((v,i)=>
    v+(i===0 ? moonApproach.axis[1] : -moonApproach.axis[0])*(moonApproach.width/2+1));
  waterfrontFlights=[
    ...[1106,1125].map(x=>({a:mapPoint([x,704]),b:mapPoint([x,731]),high:fountainLevel,width:3.15})),
    {a:mapPoint([919,671]),b:mapPoint([914,701]),high:fountainLevel,width:3.6},
    {a:mapPoint([890.8,664.8]),b:moonSidewalk,high:southDeck(moonSidewalk[1])+.08,width:3.2},
  ].map(({a,b,high,width})=>{
    const length=distance(a,b),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
    const low=ground(...a)+.07, count=Math.ceil((high-low)/.17);
    const height=i=>mix(low,high,i/count);
    const point=(t,s,y)=>[a[0]+dx*t-dz*s,y,a[1]+dz*t+dx*s];
    function floor(x,z,margin=0) {
      const u=x-a[0],v=z-a[1],t=u*dx+v*dz;
      if(t<-.45-margin || t>length+1.15+margin || Math.abs(v*dx-u*dz)>width/2+margin) return undefined;
      return height(Math.min(count,Math.max(0,Math.floor(t*count/length+1e-7))));
    }
    function bank(x,z,y) {
      const tread=floor(x,z,3);
      if(tread===undefined) return y;
      const u=x-a[0],v=z-a[1],t=u*dx+v*dz;
      const outside=Math.max(-.45-t,t-length-1.15,Math.abs(v*dx-u*dz)-width/2,0);
      return mix(Math.min(y,tread-.25),y,unit((outside-1)/2));
    }
    return {a,b,floor,bank,height,point,length,width,count};
  });

  function stationFloor(x,z) {
    const platform=centralPlatform.floor(x,z);
    if(platform!==undefined) return platform;
    const entrance=stationEntrance.floor(x,z);
    return entrance===undefined ? fountainCourt.surface(x,z) : entrance;
  }

  const ringRoadWidth=7.2, ringShoulder=.55, tunnelClearance=4.35;

  function ringCenters(points) {
    // Round the traced bends within four metres of each vertex and keep the junctions fixed.
    const rounded=points.flatMap((p,i)=>{
      const a=points[i-1], b=points[i+1];
      if (!a || !b) return [p];
      const before=distance(a,p), after=distance(p,b);
      const inset=Math.min(4,before*.3,after*.3);
      const near=p.map((v,k)=>mix(v,a[k],inset/before));
      const far=p.map((v,k)=>mix(v,b[k],inset/after));
      return [near,near.map((v,k)=>(v+2*p[k]+far[k])*.25),far];
    });
    return rounded.flatMap((p,i)=>{
      const q=rounded[i+1];
      if (!q) return [p];
      const count=Math.ceil(distance(p,q)/2.6);
      return Array.from({length:count},(_,j)=>p.map((v,k)=>mix(v,q[k],j/count)));
    });
  }

  const ringRoads=CampusPlan.ringRoads.map(({id,kind,points,existing,bridge})=>{
    const shared=bridge && bridges.find(b=>b.name===bridge);
    const width=shared?.width ?? (kind==="walk" ? 4.1 : ringRoadWidth);
    if (existing || shared) return {id,kind,width,points:existing ? southGateStreet : shared.path};
    const centers=ringCenters(points.map(mapPoint));
    const outer=width/2+(kind==="walk" ? .22 : ringShoulder);
    let run=0;
    const frames=centers.map(([x,z],i)=>{
      const a=centers[i-1] ?? centers[i], b=centers[i+1] ?? centers[i];
      run+=distance(a,centers[i]);
      const length=distance(a,b), nx=(a[1]-b[1])/length, nz=(b[0]-a[0])/length;
      const verge=Math.max(ground(x,z)+.24,...[-1,1].map(side=>ground(x+side*nx*outer,z+side*nz*outer)+.13));
      const acrossNorth=nearNorthRoad(x,z) ? 1-smoothGrade((northRoadDistance(x,z)-7.5)/5.5) : 0;
      const level=mix(verge,northDeck(z)+.075,acrossNorth);
      return {x,z,nx,nz,run,y:level,water:isWater([x,z])};
    });
    const road={id,kind,width,outer,points:centers,frames};
    if (kind==="tunnel") {
      const first=frames.findIndex(frame=>frame.run>=8), last=frames.findIndex(frame=>frame.run>=run-8);
      const roofY=Math.max(...frames.slice(first,last+1).map(frame=>frame.y))+tunnelClearance+.65;
      road.tunnel={first,last,clearance:tunnelClearance,roofY};
    } else {
      // Lift the decks through the short canal crossings and ease the change into each bank.
      const wetRuns=frames.filter(frame=>frame.water).map(frame=>frame.run);
      for (const frame of frames) {
        const bank=wetRuns.reduce((d,s)=>Math.min(d,Math.abs(frame.run-s)),14);
        frame.y=mix(frame.y,Math.max(frame.y,2.25),1-smoothGrade(bank/14));
      }
    }
    return road;
  });

  const tunnelGarden=(()=>{
    const road=ringRoads.find(section=>section.tunnel);
    const {first,last,roofY}=road.tunnel, frames=road.frames.slice(first,last+1);
    const start=frames[0].run, length=frames.at(-1).run-start;
    function point(t,offset) {
      const along=start+t*length;
      const i=Math.max(1,frames.findIndex(f=>f.run>=along-1e-8));
      const a=frames[i-1], b=frames[i], s=unit((along-a.run)/(b.run-a.run));
      return [mix(a.x+a.nx*offset,b.x+b.nx*offset,s),mix(a.z+a.nz*offset,b.z+b.nz*offset,s)];
    }
    const north=t=>6+22*Math.sin(Math.PI*t)**.60, south=t=>6+3.4*Math.sin(Math.PI*t);
    const fractions=frames.map(f=>(f.run-start)/length);
    const outline=[...fractions.map(t=>point(t,-north(t))),...fractions.slice().reverse().map(t=>point(t,south(t)))];
    const plan=CampusPlan.tunnelGarden;
    const pond=plan.pond.map(([t,s])=>point(t,s));
    const bridge=plan.bridge.map(([t,s])=>point(t,s));
    const head=point(.43,-north(.43)+.65);
    const access=courtStair([plan.accessFrom,[head[0]/.86+900,head[1]/.86+580],2.35],()=>roofY);
    const walks=[...plan.walks.map(path=>gardenCurve(path.map(([t,s])=>point(t,s)))),[head,point(.45,-23)]];
    const xs=outline.map(p=>p[0]).concat(access.a[0]), zs=outline.map(p=>p[1]).concat(access.a[1]);
    const bounds=[Math.min(...xs)-2,Math.min(...zs)-2,Math.max(...xs)+2,Math.max(...zs)+2];
    return {height:roofY,outline,pond,bridge,access,walks,point,bounds};
  })();

  const ringGridSize=32, ringGrid=new Map();
  const ringCell=(x,z)=>Math.floor(x/ringGridSize)+","+Math.floor(z/ringGridSize);
  for (const road of ringRoads) {
    if (!road.frames) continue;
    for (let i=1;i<road.frames.length;i++) {
      const a=road.frames[i-1], b=road.frames[i], dx=b.x-a.x, dz=b.z-a.z;
      const span={road,a,b,dx,dz,lengthSquared:dx*dx+dz*dz,covered:road.tunnel && i>road.tunnel.first && i<=road.tunnel.last};
      const pad=road.outer+6;
      for(let x=Math.floor((Math.min(a.x,b.x)-pad)/ringGridSize);x<=Math.floor((Math.max(a.x,b.x)+pad)/ringGridSize);x++) {
        for(let z=Math.floor((Math.min(a.z,b.z)-pad)/ringGridSize);z<=Math.floor((Math.max(a.z,b.z)+pad)/ringGridSize);z++) {
          const key=x+","+z;
          if (!ringGrid.has(key)) ringGrid.set(key,[]);
          ringGrid.get(key).push(span);
        }
      }
    }
  }

  function ringAt(x,z,margin=0) {
    const spans=ringGrid.get(ringCell(x,z));
    if (!spans) return undefined;
    let nearest, gap=Infinity;
    for (const span of spans) {
      const {a,b,dx,dz,lengthSquared,road}=span;
      const t=unit(((x-a.x)*dx+(z-a.z)*dz)/lengthSquared);
      const d=Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
      if (d>=gap || d>road.outer+margin) continue;
      gap=d;
      nearest={road,covered:span.covered,y:mix(a.y,b.y,t)};
    }
    return nearest;
  }

  const tunnelBanks=(()=>{
    const {outline,access,height}=tunnelGarden;
    const toes=outline.map((p,i)=>{
      const a=outline[(i+outline.length-1)%outline.length], b=outline[(i+1)%outline.length];
      const length=distance(a,b);
      const nx=(b[1]-a[1])/length, nz=(a[0]-b[0])/length;
      let toe=p;
      for (let width=2.4;width<=13;width+=2.4) {
        const x=p[0]+nx*width, z=p[1]+nz*width;
        if (ringAt(x,z,.55) || buildingAt(x,z,1) || isWater([x,z]) || nearStreet(x,z,.5) ||
            avenues[0].some((q,j)=>j && edgeDistance(x,z,avenues[0][j-1],q)<7.2)) break;
        toe=[x,z];
      }
      return toe;
    });
    const slope=(p,toe,t)=>[mix(p[0],toe[0],t),mix(height,ground(...toe),smoothGrade(t)),mix(p[1],toe[1],t)];
    const slopeFace=(a,b,c)=>(b[2]-a[2])*(c[0]-a[0])<(b[0]-a[0])*(c[2]-a[2]) ? [a,c,b] : [a,b,c];
    return outline.flatMap((a,i)=>{
      const j=(i+1)%outline.length, b=outline[j], mid=a.map((v,k)=>mix(v,b[k],.5));
      if (ringAt(...mid) || edgeDistance(...mid,access.a,access.b)<access.width/2+1.2) return [];
      return [[0,.40],[.40,.75],[.75,1]].flatMap(([lo,hi])=>{
        const p=slope(a,toes[i],lo), q=slope(a,toes[i],hi), r=slope(b,toes[j],hi), s=slope(b,toes[j],lo);
        return [slopeFace(p,q,r),slopeFace(p,r,s)];
      });
    });
  })();

  function tunnelBankHeight(x,z) {
    const [west,north,east,south]=tunnelGarden.bounds;
    if (x<west-13 || x>east+13 || z<north-13 || z>south+13) return undefined;
    for (const [a,b,c] of tunnelBanks) {
      const u=b[0]-a[0], v=b[2]-a[2], w=c[0]-a[0], h=c[2]-a[2], area=u*h-v*w;
      if (Math.abs(area)<.0001) continue;
      const bx=((x-a[0])*h-(z-a[2])*w)/area, cx=(u*(z-a[2])-v*(x-a[0]))/area;
      if (bx>=0 && cx>=0 && bx+cx<=1) return a[1]+bx*(b[1]-a[1])+cx*(c[1]-a[1]);
    }
    return undefined;
  }

  function ringPlantingClear(x,z,y,margin) {
    const road=ringAt(x,z,margin);
    if (road) return road.covered && y>=tunnelGarden.height-.1;
    if (y>=tunnelGarden.height-.1) return true;
    const [west,north,east,south]=tunnelGarden.bounds;
    if (x>=west && x<=east && z>=north && z<=south && inside([x,z],tunnelGarden.outline)) return false;
    const bank=tunnelBankHeight(x,z);
    return bank===undefined || y>=bank-.18;
  }

  function surface(x, z, fromHeight, clearanceMeters = .62) {
    if (floorBattleLobby.contains(x,z) && (fromHeight===undefined || Math.abs(fromHeight-floorBattleLobby.floor)<=.62))
      return floorBattleLobby.floor;
    const h7Floor=h7Hall.floor(x,z,fromHeight);
    if(h7Floor!==undefined) return h7Floor;
    if(fromHeight>=bridgeLanding-.62 && distance([x,z],shellLot.center)<21 &&
        shellPlan.inEntry(x,z,0) && inside([x,z],shellPlan.facade)) return bridgeLanding;
    if(nearRoofFace(x,z,.20,fromHeight===undefined || fromHeight>=bridgeLanding-.62)) return null;
    if(fromHeight>=bridgeLanding-1 && nearDCourt(x,z) && inside([x,z],stationDeck)) {
      const bridge=bridgeDeckAt(x,z);
      return bridge===null ? bridgeLanding : bridge+.08;
    }
    if(nearHCourt(x,z)) {
      const dx=x-dividerStart[0], dz=z-dividerStart[1], t=dx*leftFlight.ux+dz*leftFlight.uz;
      if(t>=0 && t<=leftFlight.length && Math.abs(dz*leftFlight.ux-dx*leftFlight.uz)<=dividerWidth/2) return null;
    }
    for(const flight of waterfrontFlights) {
      const stair=flight.floor(x,z);
      if(stair!==undefined) return stair;
    }
    for(const platform of shelteredStops) {
      if(platform.nearby(x,z)) return platform.y;
    }
    const b3Floor=waterTownHall.floor(x,z);
    if (b3Floor!==undefined) return b3Floor;
    const centralFloor=stationFloor(x,z);
    if (centralFloor!==undefined) return centralFloor;
    if (Math.abs(x-stairOrigin[0])<22 && Math.abs(z-stairOrigin[1])<22) {
      const dx=x-stairOrigin[0], dz=z-stairOrigin[1];
      const run=dx*stairAxis[0]+dz*stairAxis[1], side=dx*stairSide[0]+dz*stairSide[1];
      if (run>=0 && Math.abs(side)<towerWidth*.48) {
        if (run<stairRun) return harborTread(Math.floor(run*stairCount/stairRun));
        if (run<=stairRun+1.6) return stairBase;
      }
    }
    const hallFloor=plazaHall.surface(x,z,fromHeight);
    if (hallFloor!==undefined) return hallFloor;
    if (fromHeight<fRailTunnel.ceiling-.2) {
      const side=fRailTunnel.boreSide(x,z);
      if (side!==undefined) return Math.abs(side)<fRailTunnel.opening-.16 ? railGround(x,z)+.11 : null;
    }
    if (x>=stationLeft && x<=stationRight && z>=stationBack && z<=platformEdge) return platformY;
    const bridge = bridgeAt(x,z,-.24);
    if (bridge) {
      if(bridge.b===gApproach) return northDeck(z)+.08*smoothGrade(bridge.t);
      const deck=bridgeHeight(bridge.b,bridge.t,z)+(bridge.b===southStreet ? 0 : .08);
      if (fromHeight===undefined || fromHeight>=deck-Math.max(1,clearanceMeters)) {
        if (bridge.b===waterfrontBridge && Math.abs(x-rampX)<bedWidth/2+.2 &&
            bedCenters.some(t=>Math.abs(t-bridge.t)*waterfrontBridge.length<bedLength/2+.2)) return null;
        return deck;
      }
      if (deck-ground(x,z)<2.65) return null;
    }
    if ((fromHeight===undefined || fromHeight>=bridgeLanding-1) && nearTerraces(x,z) && inside([x,z],hTerrace)) return bridgeLanding;
    if((fromHeight===undefined || fromHeight>=bridgeLanding-.62) && atRoof(x,z)) return roofGrade(x,z);
    if(distance([x,z],shellLot.center)<25 && inside([x,z],shellPlan.apron)) return shellPlan.apronY;
    if(nearHCourt(x,z) && inside([x,z],shellForecourt)) return Math.max(ground(x,z),shellPlan.apronY-.024);
    const deck=watersideDeck.surface(x,z);
    if (deck!==null) return deck;
    for (const stair of townSteps) {
      const xOffset=x-stair.x, zOffset=z-stair.z;
      if (Math.abs(xOffset)>6 || Math.abs(zOffset)>6) continue;
      const depth=xOffset*stair.dz-zOffset*stair.dx;
      const along=Math.abs(xOffset*stair.dx+zOffset*stair.dz);
      const tread=stair.treads.find(t=>depth>=t.near && depth<=t.far && along<=t.width/2);
      if (tread) return tread.y;
    }
    const ring=nearNorthRoad(x,z) && northRoadDistance(x,z)<7.5 ? undefined : ringAt(x,z);
    if (ring?.road.tunnel && fromHeight<=ring.y+1) return ring.y;
    const [west,north,east,south]=tunnelGarden.bounds;
    if (x>=west && x<=east && z>=north && z<=south) {
      const {outline,pond,bridge,access,height}=tunnelGarden;
      const dx=x-access.a[0], dz=z-access.a[1], run=dx*access.ux+dz*access.uz;
      if (run>=0 && run<=access.length && Math.abs(dz*access.ux-dx*access.uz)<=access.width/2)
        return access.height(run/access.length);
      if (inside([x,z],outline)) {
        if (fromHeight!==undefined && fromHeight<height-.8) return null;
        if (edgeDistance(x,z,...bridge)<=1.03) return height+.09;
        return inside([x,z],pond) ? null : height;
      }
    }
    // A deck too low to walk under is an obstacle even before the feet clear it.
    if (ring && (fromHeight===undefined || fromHeight>=ring.y-clearanceMeters)) return ring.y;
    if (isWater([x,z])) return null;
    if (nearECourt(x,z) && eRetainingWallAt(x,z)) return null;
    if (nearBCourt(x,z) && bPools.some(pool=>inside([x,z],pool))) return null;
    if (byBrook(x,z) && inside([x,z],brookOutline) && !crossingBrook(x,z)) return null;
    if (x>=courtLeft && x<=courtRight && z>=courtBack && z<=gardenFront &&
        (inside([x,z],well) || inside([x,z],courtPool))) return null;
    return gardenSurface(x,z) ?? tunnelBankHeight(x,z) ?? ground(x,z);
  }

  let railLength = 0;
  const sections = rail.map((p, i) => {
    const q = rail[(i + 1) % rail.length], length = distance(p, q);
    const section = { p, q, length, start: railLength };
    railLength += length;
    return section;
  });

  for (const stop of stops) {
    const closest = sections.reduce((best, part) => distance(stop.rail, part.p) < distance(stop.rail, best.p) ? part : best);
    stop.rail = closest.p;
    stop.offset = closest.start;
    const {yaw} = trainPoint(stop.offset);
    const [x,z] = stop.rail;
    const beside = offset => [x+Math.cos(yaw)*offset,z+Math.sin(yaw)*offset];
    const right = beside(6);
    const useLeft=stop.id==="E" || stop.id!=="D" && (stop.id==="B" || stop.id==="C" || isWater(right) || buildingAt(...right,.6));
    stop.platformSide = useLeft ? -1 : 1;
    const platformOffset = stop.id === "C" || stop.id === "B" ? 3.5 : 5.4;
    stop.platform = stop.id === "A" || stop.id === "F" || stop.id === "H" ? stop.view : beside(platformOffset*stop.platformSide);
  }

  function trainPoint(offset) {
    const d = ((offset % railLength) + railLength) % railLength;
    const { p, q, start, length } = sections.find((part) => d < part.start + part.length);
    const x = mix(p[0], q[0], (d - start) / length), z = mix(p[1], q[1], (d - start) / length);
    return { position: [x, railGround(x, z) + .22, z], yaw: Math.atan2(q[0] - p[0], p[1] - q[1]) };
  }

  // The straight track runs through C6. Its upper landing meets the street door in world space.
  const centralPlatform=(()=>{
    const stop=stops.find(s=>s.id==="C");
    const {position:[stopX,railY,stopZ],yaw}=trainPoint(stop.offset);
    const cx=stopX, cz=stopZ;
    const dx=Math.sin(yaw), dz=-Math.cos(yaw), datum=railY-.22;
    const start=-42,end=6.1,edge=1.67,level=1.01;
    const ticketPress={t:-28.4,s:6.25};
    const point=(t,s,h)=>[cx+dx*t+dz*s,datum+h,cz+dz*t-dx*s];
    const local=(x,z)=>[(x-cx)*dx+(z-cz)*dz,(x-cx)*dz-(z-cz)*dx];
    const [mid,door]=local(...stationEntrance.origin);
    const hallLeft=mid-5.2,hallRight=mid+5.2,back=7.6;
    const hall=StationHalls.central(hallLeft,hallRight,level,point,door,back);
    const bays=[start,...Array.from({length:5},(_,i)=>mix(start,hallLeft,(i+1)/5)),
      mid,hallRight,...Array.from({length:4},(_,i)=>mix(hallRight,end,(i+1)/4))];
    const flat=(t,s)=>{const [x,,z]=point(t,s,0);return [x,z];};
    const approach=[mapPoint([994.8,699]),flat(start-5,5),flat(start,5)];
    function approachFloor(x,z,margin=0) {
      let nearest=Infinity,y;
      for(let i=1;i<approach.length;i++) {
        const a=approach[i-1],b=approach[i];
        const d=edgeDistance(x,z,a,b);
        if(d>1.95+margin || d>=nearest) continue;
        nearest=d;
        const k=unit(((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/distance(a,b)**2);
        y=i===1 ? datum+.22 : datum+mix(.22,level,k);
      }
      return y;
    }
    function nearHall(x,z,margin) {
      const [t,s]=local(x,z);
      return hall.contains(t,s,margin) ||
        (t>=start-margin && t<=end+margin && s>=-3.15-margin && s<=back+margin) ||
        approachFloor(x,z,margin)!==undefined;
    }
    function floor(x,z) {
      if(Math.abs(x-cx)>70 || Math.abs(z-cz)>55) return undefined;
      const [t,s]=local(x,z);
      if(Math.abs(t-ticketPress.t)<.36 && Math.abs(s-ticketPress.s)<.39) return null;
      const insideHall=hall.floor(t,s);
      if(insideHall!==undefined) return insideHall;
      if(t>=start && t<=end && s>=edge && s<=back) return datum+level;
      if(t>=start && t<=end && s>=-3.15 && s<edge) return datum+.211;
      return approachFloor(x,z);
    }

    function convey(x,z) {
      const u=x-cx,v=z-cz,t=u*dx+v*dz,s=u*dz-v*dx;
      const speed=hall.belt(t,s);
      return speed ? [dz*speed,-dx*speed] : null;
    }
    // Leave a void in the landscaped bank beneath the stairwell and both landings.
    function lawnHeight(x,z) {
      const [t,s]=local(x,z);
      const grade=cLawnHeight(x,z);
      if(!hall.contains(t,s,1.4)) return grade;
      const landing=unit((s-door+3)/3);
      return Math.min(grade,mix(datum-.12,fountainLevel-.08,landing));
    }
    const floorProbe={
      origin:point(mid,6.2,level+.25),
      contains([x,y,z]) { return y<datum+8.5 && hall.contains(...local(x,z),.5); }
    };
    return {start,end,edge,level,back,bays,hall,hallLeft,hallRight,point,yaw,floor,nearHall,convey,approach,approachFloor,lawnHeight,floorProbe,ticketPress};
  })();

  // C6 has a continuous public concourse through its footprint at quay level.
  const c6Rail=sections.filter(({p,q})=>edgeDistance(...stationLot.center,p,q)<48);
  stationLot.blocks=(x,z,margin)=>{
    const [t,s]=stationEntrance.local(x,z);
    if(s>=-.15 && Math.abs(t)<stationEntrance.half+.1) return stationEntrance.blocks(x,z,margin);
    const floor=centralPlatform.floor(x,z);
    if(floor!==undefined) return floor===null;
    return !c6Rail.some(({p,q})=>edgeDistance(x,z,p,q)<2.4);
  };

  const viewpoints=viewpointSpecs.map(({view,target,berth,...info})=>{
    const locate=coords=>{
      if(!berth) return mapPoint(coords);
      const [x,,z]=centralPlatform.point(...coords,0);
      return [x,z];
    };
    const eye=locate(view),aim=locate(target);
    return {...info,view:eye,target:aim,yaw:Math.atan2(aim[0]-eye[0],eye[1]-aim[1])};
  });

  const welcomeRoute=(()=>{
    const entry=viewpoints.find(spot=>spot.spawn).view;
    const platform=viewpoints.find(spot=>spot.zone==="C" && spot.platformView).view;
    const [stairsX,,stairsZ]=centralPlatform.floorProbe.origin;
    const stairs=[stairsX,stairsZ], door=stationEntrance.origin;
    const toPlatform=[entry,door,stairs,platform];
    const length=distance(door,stairs), dx=(stairs[0]-door[0])/length, dz=(stairs[1]-door[1])/length;
    const at=(along,side,height)=>{
      const x=door[0]+dx*along-dz*side,z=door[1]+dz*along+dx*side;
      return [x,stationFloor(x,z)+height,z];
    };
    return {toPlatform,
      sign:at(-1.65,0,3.03), ticket:at(9.2,.78,1.38), yaw:Math.atan2(dx,-dz)};
  })();

  const moonCenter=moonBridge.start.map((n,i)=>(n+moonBridge.end[i])/2);
  viewpoints.push({zone:"C",activityId:"monster-rise",virtualOnly:true,name:"月亮桥桥心 · 怪兽试炼",view:moonCenter,target:moonBridge.start,
    yaw:Math.atan2(-moonBridge.axis[0],moonBridge.axis[1]),pitch:.06,
    note:"走到中央大桥白色双拱下的金色怪兽脚印，即可进入试炼。沿桥寻找补给，吸收能量，进化成巨兽。"});

  const bridgeSouthHead=moonApproach.path[14];
  // Both offsets are on the G-side verge beyond the 7.5 m half-width of the approach.
  const [entryX,entryZ]=gApproach.path[8], [markerX,markerZ]=gApproach.path[9];
  const bridgeLobby=[entryX-gv*8.5,entryZ+gu*8.5], bridgeMarker=[markerX-gv*11,markerZ+gu*11];
  viewpoints.push({zone:"G",activityId:"bridge-siege",virtualOnly:true,name:"中央大桥北桥头 · 攻守桥试炼",view:bridgeLobby,target:bridgeMarker,
    yaw:Math.atan2(bridgeMarker[0]-bridgeLobby[0],bridgeLobby[1]-bridgeMarker[1]),pitch:.02,
    note:"沿中央大道走到月亮桥北桥头，在 G 区一侧的步道旁进入攻守桥试炼。支持单人或联机 5 攻 5 守，进攻方配二级防弹衣（40% 减伤），防守方配一级防弹衣（20% 减伤），可启用 AI 补位。"});

  // Miter the shelter cross-sections around the actual rail bends. Walking and
  // scenery placement use the same platform edges as the rendered stonework.
  const shelteredStops=stops.filter(stop=>stop.id==="D" || stop.id==="E").map(stop=>{
    const y=ground(...stop.rail), frames=[];
    const start=stop.id==="D" ? berth.start : -12, end=stop.id==="D" ? berth.end : 12;
    for(let i=0;i<=Math.round((end-start)/2.4);i++) {
      const t=start+i*2.4;
      const at=dt=>trainPoint(stop.offset+t+dt).position;
      const [x,,z]=at(0),a=at(-1.2),b=at(1.2);
      const length=Math.hypot(b[0]-a[0],b[2]-a[2]);
      frames.push({x,z,nx:(a[2]-b[2])/length*stop.platformSide,nz:(b[0]-a[0])/length*stop.platformSide});
    }
    function point(t,s,h) {
      const f=Math.max(0,Math.min(frames.length-1,(t-start)/2.4)),i=Math.min(frames.length-2,Math.floor(f));
      const a=frames[i],b=frames[i+1],k=f-i;
      return [mix(a.x+a.nx*s,b.x+b.nx*s,k),y+h,mix(a.z+a.nz*s,b.z+b.nz*s,k)];
    }
    const outline=[];
    for(const [s,list] of [[2.2,frames],[8.6,frames.slice().reverse()]]) {
      for(const f of list) outline.push([f.x+f.nx*s,f.z+f.nz*s]);
    }
    function nearby(x,z,m=0) {
      if(Math.abs(x-stop.rail[0])>10-start+m || Math.abs(z-stop.rail[1])>10-start+m) return false;
      return inside([x,z],outline) || (m>0 && outline.some((p,i)=>edgeDistance(x,z,p,outline[(i+1)%outline.length])<m));
    }
    const curb=stop.id==="D" ? .28 : .32;
    return {stop,point,nearby,start,end,curb,y:y+curb};
  });

  function oval(x,z,rx,rz,angle) {
    return Array.from({length:48},(_,i)=>{
      const u=rx*Math.cos(TAU*i/48), v=rz*Math.sin(TAU*i/48);
      return mapPoint([x+u*Math.cos(angle)-v*Math.sin(angle),z+u*Math.sin(angle)+v*Math.cos(angle)]);
    });
  }
  // The side streets meet one ring around each of the two D court lawns.
  for (const shape of [[641,732,23.7,23.7,0],[784,728,30,23.5,-.11]]) {
    const ring=oval(...shape);
    streetRoutes.push({zone:"D",kind:"lane",points:[...ring,ring[0]],...streetStyles.lane});
  }

  // Show the same landings on the map as in the dedicated stair and ramp meshes.
  const builtWalks=[d6Path,...fountainCourt.guideWalks,
    ...[bStair,...dStairs,eStair,...gStairs,...hStairs,...waterfrontFlights].map(({a,b})=>[a,b])];
  const guideRoutes=[
    ...streetRoutes,
    ...builtWalks.map(points=>({points,kind:"walk",...streetStyles.walk})),
    {points:rampSections.map(s=>[rampX,s.z]),kind:"main",...streetStyles.main},
    ...ringRoads.map(({kind,points,width})=>({points,width,
      kind:kind==="road" ? "main" : kind, overview:true, dashed:kind==="tunnel",
      mapColor:kind==="walk" ? "#6494ba" : kind==="tunnel" ? "#9975a6" : "#777579"})),
    ...tunnelGarden.walks.map(points=>({points,kind:"walk",...streetStyles.walk})),
  ];
  function nearStreet(x,z,margin) {
    return streetRoutes.some(({points,width})=>points.some((p,i)=>
      i && edgeDistance(x,z,points[i-1],p)<margin+width/2));
  }

  function buildBridgeSiegeMarker(mesh,spot) {
    const [x,z]=spot.target, y=surface(x,z);
    if(y===null) return;
    const yaw=spot.yaw, cos=Math.cos(yaw), sin=Math.sin(yaw);
    const slate=0x26313a, steel=0x4a5966, sand=0xb99d73, olive=0x495b42, orange=0xf38a42, glow=0xffc864;
    const at=(u,h,d)=>[x+cos*u-sin*d,y+h,z+sin*u+cos*d];
    const box=(u,h,d,w,height,depth,color,material=0)=>mesh.box(...at(u,h,d),w,height,depth,color,material,yaw);
    // Low tactical barricade & sandbag cluster on the bridgehead sidewalk.
    box(0,-.04,0,2.5,.14,1.35,slate);
    box(0,.10,-.18,2.2,.62,.42,steel);
    box(0,.72,-.18,2.28,.12,.48,orange,7);
    for(const [u,h,d] of [[-.68,.10,.30],[0,.10,.32],[.68,.10,.30],[-.36,.36,.28],[.36,.36,.28]])
      box(u,h,d,.62,.24,.34,sand);
    // Olive military ammo crate and glowing tactical beacon mast.
    box(-.58,.10,-.66,.78,.46,.48,olive);
    box(-.58,.56,-.66,.82,.06,.52,slate);
    box(.82,.10,-.58,.14,2.55,.14,slate);
    box(.82,2.25,-.58,1.15,.56,.08,orange,7);
    box(.82,2.25,-.58,.86,.12,.11,glow,7);
  }

  function buildCfTrialMarker(mesh,[viewX,viewZ]) {
    const x=viewX, z=viewZ-3.7, y=surface(x,z);
    const yaw=-.21, cos=Math.cos(yaw), sin=Math.sin(yaw);
    const slate=0x283842, steel=0x586673, alloy=0x929fa6, orange=0xf38a42, light=0xffb95c;
    const at=(u,h,d)=>[x+cos*u-sin*d,y+h,z+sin*u+cos*d];
    const box=(u,h,d,w,height,depth,color,material=0)=>mesh.box(...at(u,h,d),w,height,depth,color,material,yaw);

    // Extrude each convex side profile so the display reads from both sides of the plaza.
    function profile(outline,depth,color,edge=color) {
      const front=outline.map(([u,h])=>at(u,h,depth/2));
      const back=outline.map(([u,h])=>at(u,h,-depth/2));
      for(let i=1;i<outline.length-1;i++) {
        mesh.tri(front[0],front[i],front[i+1],color);
        mesh.tri(back[0],back[i+1],back[i],color);
      }
      for(let i=0;i<outline.length;i++) {
        const j=(i+1)%outline.length;
        mesh.quad(back[i],back[j],front[j],front[i],edge);
      }
    }

    // Low plinth with inset amber strips and a two-sided CF plaque at eye level.
    box(0,-.04,0,3.46,.16,1.15,slate);
    box(0,.12,0,3.24,.42,.95,steel);
    box(0,.54,0,3.42,.10,1.07,slate);
    profile([[-.99,.85],[.70,.85],[.84,.97],[.84,1.14],[.74,1.23],[-.98,1.23],[-1.12,1.09],[-1.12,.98]],.49,slate,steel);
    for(const side of [-1,1]) {
      const face=(u,h,d,w,height,depth,color,material)=>box(side*u,h,side*d,w,height,depth,color,material);
      for(const [u,h,w,height] of [[-.23,.91,.047,.26],[-.14,.91,.23,.047],[-.14,1.123,.23,.047],
        [.08,.91,.047,.26],[.17,1.014,.23,.047],[.18,1.123,.25,.047]])
        face(u,h,.25,w,height,.018,0xffe7bd,7);
      for(const u of [-1,1]) {
        face(u*.55,.99,.25,.21,.047,.018,light,7);
        face(u,.30,.488,.91,.045,.025,light,7);
        face(u*1.44,.17,.49,.11,.30,.034,orange);
      }
    }

    // The rear supports leave the grip and curved magazine clear in silhouette.
    for(const [u,height] of [[-1.04,1.76],[.74,1.81]]) {
      box(u,.64,-.19,.16,height-.64,.16,slate);
      box(u,height-.14,-.07,.24,.19,.34,steel);
    }
    profile([[-1.55,1.64],[-1.44,1.59],[-.80,1.72],[-.49,1.84],[-.56,1.99],[-1.55,1.99]],.29,orange,steel);
    box(-1.56,1.60,0,.11,.41,.33,slate);
    profile([[-.64,1.72],[.34,1.72],[.46,1.83],[.43,2.02],[-.49,2.06],[-.64,1.98]],.36,steel,slate);
    profile([[-.65,1.33],[-.42,1.32],[-.23,1.77],[-.52,1.77]],.22,slate,steel);
    profile([[.04,1.51],[.29,1.49],[.31,1.78],[-.02,1.78]],.24,steel,slate);
    profile([[.13,1.28],[.43,1.29],[.29,1.53],[.03,1.56]],.23,steel,slate);
    box(0,2.02,0,.79,.06,.27,alloy);
    box(-.28,2.08,0,.16,.09,.14,slate);

    profile([[.38,1.77],[.96,1.77],[1.08,1.86],[1.08,2.01],[.38,2.01]],.31,orange,steel);
    for(const side of [-1,1]) {
      box(-.07,1.88,side*.185,.43,.065,.024,alloy);
      for(const u of [.53,.69,.85]) box(u,1.84,side*.158,.09,.09,.023,slate);
    }
    mesh.beam(at(1.02,1.91,0),at(1.52,1.91,0),.064,steel,10,1,16);
    mesh.beam(at(1.43,1.91,0),at(1.66,1.91,0),.088,orange,10);
    profile([[1.09,1.95],[1.27,1.95],[1.22,2.10],[1.16,2.10]],.12,slate,steel);
  }

  function buildKartTrialMarker(mesh,spot) {
    if(!spot) return;
    const [viewX,viewZ]=spot.view, [targetX,targetZ]=spot.target;
    const dist=Math.hypot(targetX-viewX,targetZ-viewZ) || 1;
    const ux=(targetX-viewX)/dist, uz=(targetZ-viewZ)/dist;
    const x=viewX+ux*5.2, z=viewZ+uz*5.2, y=surface(x,z);
    if(y===null) return;
    // Slight 3/4 angle so the kart nose, sidepods, wheels and rear wing all read clearly from the viewpoint.
    const yaw=Math.atan2(ux,-uz)+.30, cos=Math.cos(yaw), sin=Math.sin(yaw);
    const asphalt=0x242c34, steel=0x4b5864, alloy=0xd6dee6, tire=0x181c22;
    const red=0xdf312a, deepRed=0xa81f1b, white=0xf3f5f7, yellow=0xffca24;
    const cyan=0x3ce4ff, headlight=0xfff8d8, glass=0x16242d;
    const at=(u,h,d)=>[x+cos*u-sin*d,y+h,z+sin*u+cos*d];
    const box=(u,h,d,w,height,depth,color,material=0)=>mesh.box(...at(u,h,d),w,height,depth,color,material,yaw);

    function profile(outline,depth,color,edge=color,material=0) {
      const front=outline.map(([u,h])=>at(u,h,depth/2));
      const back=outline.map(([u,h])=>at(u,h,-depth/2));
      for(let i=1;i<outline.length-1;i++) {
        mesh.tri(front[0],front[i],front[i+1],color,material);
        mesh.tri(back[0],back[i+1],back[i],color,material);
      }
      for(let i=0;i<outline.length;i++) {
        const j=(i+1)%outline.length;
        mesh.quad(back[i],back[j],front[j],front[i],edge,material);
      }
    }

    // Checkered starting-grid strip on the plaza floor and low racing podium with red-white curbs.
    for(let i=0;i<10;i++) {
      box(-1.62+i*.36,.015,1.28,.35,.022,.34,i%2===0 ? white : asphalt);
    }
    box(0,-.02,0,4.10,.14,2.24,asphalt);
    box(0,.12,0,3.86,.16,2.02,steel);
    box(0,.28,0,3.96,.08,2.10,asphalt);
    for(const side of [-1,1]) {
      box(0,.18,side*1.02,3.40,.045,.025,cyan,7);
      for(let i=0;i<8;i++) {
        box(-1.54+i*.44,.30,side*1.05,.43,.065,.07,i%2===0 ? red : white,16);
      }
    }

    // Hero racing kart on the podium (nose along +u, rear wing along -u).
    const deck=.36;
    for(const side of [-1,1]) {
      // Front slicks + alloy rims
      mesh.beam(at(.76,deck+.23,side*.51),at(.76,deck+.23,side*.77),.23,tire,10,1,0);
      mesh.beam(at(.76,deck+.23,side*.74),at(.76,deck+.23,side*.785),.135,alloy,8,1,14);
      // Wider rear drive slicks + gold rims
      mesh.beam(at(-.78,deck+.27,side*.51),at(-.78,deck+.27,side*.85),.27,tire,10,1,0);
      mesh.beam(at(-.78,deck+.27,side*.82),at(-.78,deck+.27,side*.865),.155,yellow,8,1,14);
    }
    mesh.beam(at(.76,deck+.23,-.54),at(.76,deck+.23,.54),.045,steel,6,1,14);
    mesh.beam(at(-.78,deck+.27,-.54),at(-.78,deck+.27,.54),.055,steel,6,1,14);

    // Floorpan, front bumper wing and sculpted aerodynamic nose cone.
    box(.02,deck+.14,0,2.08,.10,.86,asphalt);
    box(1.18,deck+.16,0,.34,.16,1.32,red,16);
    box(1.33,deck+.19,0,.08,.09,1.24,white,16);
    profile([[.18,deck+.24],[1.22,deck+.24],[1.22,deck+.34],[.74,deck+.54],[.34,deck+.72],[.18,deck+.68]],.64,red,deepRed,16);
    profile([[.32,deck+.71],[.74,deck+.55],[1.18,deck+.35],[1.18,deck+.38],[.74,deck+.58],[.34,deck+.74]],.22,white,white,16);
    for(const side of [-1,1]) {
      box(1.18,deck+.15,side*.67,.38,.24,.05,deepRed,16);
      box(1.06,deck+.35,side*.24,.14,.08,.14,headlight,7);
      // Sidepods with racing stripes and forward air intakes
      box(.02,deck+.19,side*.58,.78,.26,.34,red,16);
      box(.04,deck+.28,side*.755,.68,.07,.03,yellow,16);
      box(.41,deck+.22,side*.58,.04,.18,.24,tire);
    }

    // Open cockpit: steering column, digital wheel, bucket seat and yellow racing helmet.
    mesh.beam(at(.56,deck+.44,0),at(.24,deck+.74,0),.032,alloy,6,1,14);
    box(.22,deck+.71,0,.05,.08,.32,tire);
    box(.22,deck+.67,0,.045,.18,.28,steel);
    box(.20,deck+.72,0,.04,.06,.12,cyan,7);
    box(-.18,deck+.23,0,.50,.10,.46,tire);
    profile([[-.52,deck+.24],[-.36,deck+.24],[-.22,deck+.88],[-.36,deck+.90]],.48,tire,steel);
    for(const side of [-1,1]) box(-.34,deck+.56,side*.24,.18,.30,.07,red,16);
    mesh.ellipsoid(...at(-.20,deck+.98,0),.20,.19,.20,yellow,16,10,6);
    box(-.20,deck+.85,0,.41,.33,.08,tire);
    box(-.04,deck+.91,0,.10,.12,.26,glass,4);

    // Rear engine block, twin chrome exhausts with cyan nitro tips and high rear spoiler.
    box(-.78,deck+.24,0,.56,.34,.66,steel,14);
    box(-.78,deck+.56,0,.40,.10,.46,alloy,14);
    for(const side of [-1,1]) {
      mesh.beam(at(-.98,deck+.44,side*.22),at(-1.30,deck+.58,side*.24),.068,alloy,8,1.15,14);
      mesh.beam(at(-1.26,deck+.56,side*.24),at(-1.38,deck+.62,side*.24),.058,cyan,8,.85,7);
      box(-.96,deck+.56,side*.24,.14,.44,.05,asphalt);
      box(-1.08,deck+.88,side*.70,.44,.32,.05,asphalt);
    }
    box(-1.06,deck+.98,0,.34,.07,1.38,red,16);
    box(-1.14,deck+1.07,0,.16,.06,1.34,white,16);

    // Start-gate gantry behind the podium with checkered banner and 3 starting-grid signal lights.
    for(const side of [-1,1]) {
      box(side*1.84,.28,-.96,.24,2.76,.24,asphalt);
      box(side*1.71,.42,-.96,.05,2.48,.18,red,16);
      box(side*1.84,.52,-.83,.07,2.26,.03,cyan,7);
    }
    box(0,2.94,-.96,4.08,.44,.30,asphalt);
    for(const face of [-1,1]) {
      for(let row=0;row<2;row++) {
        for(let col=0;col<12;col++) {
          box(-1.65+col*.30,2.99+row*.18,-.96+face*.16,.29,.17,.025,(row+col)%2===0 ? white : asphalt);
        }
      }
    }
    box(0,2.64,-.94,1.18,.28,.22,asphalt);
    for(const face of [-1,1]) {
      for(const [lu,col] of [[-.34,0xff3b30],[0,0xffbe3b],[.34,0x3ef08a]]) {
        box(lu,2.71,-.94+face*.115,.18,.14,.03,col,7);
      }
    }
  }

  let springLayout;
  const sakuraLayout=()=>springLayout??=SakuraDistrict.layout(mapPoint,ground,buildingAt,isWater);
  function sakuraTownBlocks(x,z,margin) {return sakuraLayout().blocks(x,z,margin);}

  let harborCircuit;
  function harborFloor(x,z,fromHeight,clearanceMeters){return harborCircuit?.floor(x,z,fromHeight,clearanceMeters);}

  function build({detailCrown, onBuilding, onTree, onDistrictRoof, alternateTown=false, partition=false} = {}) {
    const solid = new Mesh(48,true), water = new Mesh(), train = new Mesh(), virtualMarks = new Mesh(48);
    const town = alternateTown ? {real:new Mesh(48),pixel:new Mesh(24,true),spring:new Mesh(24,true),sakuraBuildings:new Mesh(48,true),frontline:new Mesh(48)} : null;
    if(town){
      town.spring.instances=[];
      town.cyber=new Mesh(24); // Neon lettering must survive the ornamental detail cutoff.
      town.harbor=new Mesh(48,true);
      harborCircuit??=HarborCircuit.create(mapPoint,ground);
      harborCircuit.draw(town.harbor,watersideDeck);
    }
    if(town){
      town.expo=new Mesh(24,true);
      ClockworkExpo.waterfront(town.expo,mapPoint,expoRides);
    }
    solid.onTree=onTree;
    if(town){
      town.hillGarden=new Mesh(64,true);
      town.hillGarden.instances=[];
    }
    if(town){
      town.ink=new Mesh(48,true);
      town.ink.instances=[];
      town.pixel.instances=[];
    }
    const canopy = new Mesh(64), distantCanopy = new Mesh(64);
    // Keep each facade and its alternate skin individually removable. The
    // renderer still packs adjacent owners into the same regional GPU buffer.
    const layers=partition ? [solid,...Object.values(town??{})] : [];
    if(partition)for(const layer of [...layers,canopy,distantCanopy])layer.partition=true;
    function buildingPart(lot){
      if(!partition)return;
      const part=lot && Mesh.partKey("b",...lot.center);
      for(const layer of layers)layer.setPart(part);
    }
    const plants = solid.plants = [];
    const up = [0,1,0];
    let seed = 73541;
    const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const select = (items) => items[Math.floor(rand() * items.length)];
    const top = (point, y = ground(...point)) => [point[0],y,point[1]];
    const land=(x,z)=>[x,naturalGround(x,z),z];
    const treeColors = [0x5f9a3e,0x6eaa45,0x4f8c3c,0x8db64c,0x5a9548,0x41803e,0x7aae46,0x9fbe55];

    function groundRibbon(points, width, color, material = 6, closed = false, lift = .09, elevation = ground, offset = 0, maxSpacing = Infinity, target=solid) {
      const path = points.flatMap((p,i) => {
        if (!closed && i===points.length-1) return [p];
        const q=points[(i+1)%points.length];
        const spacing=elevation===ground && (nearTerraces(...p) || nearTerraces(...q) || nearGCourt(...p) || nearGCourt(...q) || nearFCourt(...p) || nearFCourt(...q) ||
          inside(p,hallGarden) || inside(q,hallGarden)) ? 1.2 : 9;
        const count=Math.ceil(distance(p,q)/Math.min(spacing,maxSpacing));
        return Array.from({length:count},(_,j) => p.map((v,k) => mix(v,q[k],j/count)));
      });
      const terrainStrips=elevation===ground && points.some(p=>nearTerraces(...p) || nearFCourt(...p) || inside(p,hallGarden)) ? Math.ceil(width/1.15) : 1;
      const stripCount=Math.max(terrainStrips,Math.ceil(width/maxSpacing));
      const pairs = path.map((p,i) => {
        const a=path[i-1] || (closed ? path[path.length-1] : p);
        const b=path[i+1] || (closed ? path[0] : p);
        const length=distance(a,b) || 1, nx=(a[1]-b[1])/length, nz=(b[0]-a[0])/length;
        return Array.from({length:stripCount+1},(_,j)=>{
          const s=2*j/stripCount-1;
          const x=p[0]+nx*(offset+s*width/2), z=p[1]+nz*(offset+s*width/2);
          return [x,elevation(x,z)+lift,z];
        });
      });
      for (let i=0;i<pairs.length-(closed ? 0 : 1);i++) {
        const row=pairs[i],next=pairs[(i+1)%pairs.length];
        for(let j=1;j<row.length;j++) {
          const a=row[j-1],b=row[j],c=next[j-1],d=next[j];
          const ys=[a[1],b[1],c[1],d[1]];
          if(elevation===ground && Math.max(...ys)-Math.min(...ys)>2) continue;
          const tint=Array.isArray(color) ? color[(i*5+j*7+(i>>2))%color.length] : color;
          target.quad(a,b,d,c,tint,material,up);
        }
      }
    }

    function buildRingRoad(road) {
      const {frames,width,outer,tunnel,kind}=road;
      const half=width/2, walk=kind==="walk", finish=walk ? 0xd4c6b0 : 0x646b70;
      const at=(f,side,lift=0)=>[f.x+f.nx*side,f.y+lift,f.z+f.nz*side];
      const rim=(f,side)=>{
        const [x,,z]=at(f,side);
        return Math.max(f.y+.08,naturalGround(x,z)+.045);
      };
      for (let i=1;i<frames.length;i++) {
        const a=frames[i-1], b=frames[i], mid=(a.run+b.run)/2, wet=a.water || b.water;
        const covered=tunnel && i>tunnel.first && i<=tunnel.last;
        const strip=(lo,hi,lift,color,material=3,n=up)=>
          solid.quad(at(a,lo,lift),at(b,lo,lift),at(b,hi,lift),at(a,hi,lift),color,material,n);
        strip(-half,half,0,finish,walk ? 6 : 0);
        if (!walk) {
          const northJunction=Math.abs(a.x-northGate[0])<9 && a.z<northGate[1]+42;
          if (!northJunction && Math.floor(mid/4.5)%2===1) strip(-.062,.062,.021,0xe4dfd1);
          for(const side of [-1,1]) strip(side*(half-.24)-.038,side*(half-.24)+.038,.016,0xd4d0c2);
        }
        for(const side of [-1,1]) {
          const edge=side*outer, inward=side*half;
          strip(Math.min(edge,inward),Math.max(edge,inward),.055,walk ? 0xb6aa96 : 0xa8a7a1);
          solid.quad(at(a,inward),at(b,inward),at(b,inward,.055),at(a,inward,.055),0xa8a7a1,3,[-a.nx*side,0,-a.nz*side]);
          if (tunnel) {
            const wallTop=f=>covered ? f.y+tunnel.clearance : rim(f,edge);
            const normal=[-a.nx*side,0,-a.nz*side];
            solid.quad(at(a,edge),at(b,edge),at(b,edge,wallTop(b)-b.y),at(a,edge,wallTop(a)-a.y),
              covered ? 0x7b776c : 0xa29d8f,3,normal);
            if(!covered) solid.quad(at(a,edge,rim(a,edge)-a.y),at(b,edge,rim(b,edge)-b.y),
              at(b,side*(outer-.16),rim(b,edge)-b.y),at(a,side*(outer-.16),rim(a,edge)-a.y),0xd0c3ab,3,up);
          } else {
            const foot=f=>wet ? -.43 : Math.min(-.13,rim(f,edge)-f.y-.13);
            solid.quad(at(a,edge,.055),at(b,edge,.055),at(b,edge,foot(b)),at(a,edge,foot(a)),0x9c998e,3,[a.nx*side,0,a.nz*side]);
            if (wet) {
              solid.beam(at(a,edge,.96),at(b,edge,.96),.053,0x56605f,4);
              solid.beam(at(a,edge,.48),at(b,edge,.48),.034,0x717875,4);
              solid.beam(at(a,edge),at(a,edge,1.03),.053,0x626b65,4);
            }
          }
        }
        if (covered) {
          strip(-outer,outer,tunnel.clearance,0x726e62,3,[0,-1,0]);
          if (Math.floor(a.run/7)!==Math.floor(b.run/7)) for (const side of [-1,1]) {
            const [x,y,z]=at(b,side*(half-.48),tunnel.clearance-.20);
            solid.box(x,y,z,.38,.105,.66,0xffe2ab,7,Math.atan2(b.nz,b.nx));
          }
        } else if (wet && !tunnel) {
          strip(-outer,outer,-.43,0xaaa79b,3,[0,-1,0]);
          if(i%5===0 && a.water) solid.box(a.x,-.12,a.z,1.2,a.y-.31,1.40,0x929185,3);
        }
      }
      if (tunnel) {
        for(const end of [tunnel.first,tunnel.last]) {
          const f=frames[end], face=end===tunnel.first ? -1 : 1;
          const normal=[f.nz*face,0,-f.nx*face];
          const roof=tunnel.roofY-f.y;
          solid.quad(at(f,-outer,tunnel.clearance),at(f,outer,tunnel.clearance),at(f,outer,roof),at(f,-outer,roof),0xcec5b5,3,normal);
          for(const side of [-1,1]) {
            const foot=at(f,side*6), base=naturalGround(foot[0],foot[2])-f.y;
            solid.quad(at(f,side*outer),at(f,side*6,base),at(f,side*6,roof),at(f,side*outer,roof),0xcec5b5,3,normal);
            const [x,y,z]=at(f,side*(outer-.07));
            solid.box(x,y,z,.22,tunnel.clearance+.28,.23,0xb9b1a1,3);
          }
        }
      }
    }

    const shoreEdges = shorelines.flatMap((outline) => outline.map((a,i) => [a,outline[(i+1)%outline.length]]));
    const endOfScene = 2100;
    const border = (x) => [[x,-endOfScene],[x,endOfScene]];
    const depthAt = ([a,b],z) => mix(a[0],b[0],(z-a[1])/(b[1]-a[1]));
    const [islandX,islandZ]=island.point(0,0);
    const heights = [...new Set([
      ...shorelines.flatMap((outline) => outline.map(([,z]) => z)),
      quayZ+2.7,(quayZ+2.7+railZ)/2,railZ,
      ...Array.from({length: 141},(_,i) => -endOfScene+i*30),
      ...Array.from({length:21},(_,i)=>islandZ-40+i*4),
    ])].sort((a,b) => a-b);
    for (let i=0;i<heights.length-1;i++) {
      const z0 = heights[i], z1 = heights[i+1], zMid = (z0+z1)/2;
      const crossings = shoreEdges.filter(([a,b]) => (a[1]>zMid) !== (b[1]>zMid));
      crossings.sort((a,b) => depthAt(a,zMid)-depthAt(b,zMid));
      const edges = [border(-endOfScene),...crossings,border(endOfScene)];
      for (let j=0;j<edges.length-1;j++) {
        const left = edges[j], right = edges[j+1];
        const a = depthAt(left,z0), b = depthAt(right,z0), c = depthAt(right,z1), d = depthAt(left,z1);
        if (j%2) {
          // The water vertex's material channel carries approximate shore distance.
          // Emit two inset strips so wide channels retain a deep centre.
          const slopeScale=edge=>Math.abs(edge[1][1]-edge[0][1])/Math.max(.001,distance(...edge));
          const shoreRow=(lo,hi,z)=>{
            const inset=Math.min((hi-lo)*.5,14/Math.max(.05,slopeScale(left)));
            const end=Math.max(lo+inset,hi-Math.min((hi-lo)*.5,14/Math.max(.05,slopeScale(right))));
            return [lo,lo+inset,end,hi].map(x=>({p:[x,0,z],depth:Math.min(14,(x-lo)*slopeScale(left),(hi-x)*slopeScale(right))}));
          };
          const near=shoreRow(a,b,z0), far=shoreRow(d,c,z1);
          for (let k=0;k<3;k++) for (const v of [near[k],far[k],far[k+1],near[k],far[k+1],near[k+1]]) {
            water.data.push(...v.p,...up,0,0,0,v.depth);
          }
          continue;
        }
        const span = Math.max(b-a,c-d);
        const stripWidth = Math.abs(zMid)>300 || Math.min(a,d)>830 || Math.max(b,c)<-820 ? 95 : 24;
        const strips = Math.max(1,Math.ceil(span/stripWidth));
        for (let k=0;k<strips;k++) {
          const middleX=mix((a+d)/2,(b+c)/2,(k+.5)/strips);
          const creekTerrain=byBrook(middleX,zMid);
          const fineGround=creekTerrain || Math.abs(middleX-islandX)<53 && Math.abs(zMid-islandZ)<48;
          const roadside=nearNorthRoad(middleX,zMid) || Math.abs(middleX-streetX)<48 && z1>=shoreZ && z0<=gateZ;
          const eTerrain=nearECourt(middleX,zMid,Math.max(span/strips,z1-z0)/2);
          const eBank=eTerrain && middleX>=eWallWest-stripWidth/2 && middleX<=eWallEast+stripWidth/2 &&
            Math.abs(zMid-lineZ(eNorth,middleX))<(z1-z0)/2+12;
          const eStairTile=eTerrain && middleX>=eStair.a[0]-stripWidth/2-6 && middleX<=eStair.b[0]+stripWidth/2+6 &&
            z1>=eStair.a[1]-5 && z0<=eStair.b[1]+5;
          const eSpacing=eBank || eStairTile ? .9 : eTerrain ? 2.35 : 0;
          const divisions=eSpacing ? Math.ceil(span/strips/eSpacing) : roadside ? Math.ceil(stripWidth/1.5) : fineGround ? 6 : 1;
          // At a shoreline bend, a shallow row can cross the platform diagonally.
          const drift=eSpacing ? Math.max(Math.abs(mix(d-a,c-b,k/strips)),Math.abs(mix(d-a,c-b,(k+1)/strips))) : 0;
          const rows=eSpacing ? Math.ceil(Math.hypot(z1-z0,drift)/eSpacing) : roadside ? Math.ceil((z1-z0)/1.5) : creekTerrain ? Math.ceil((z1-z0)/3) : 1;
          for (let n=0;n<divisions;n++) {
            const start=(k+n/divisions)/strips, end=(k+(n+1)/divisions)/strips;
            const vertex=(u,t)=>land(mix(mix(a,b,u),mix(d,c,u),t),mix(z0,z1,t));
            for(let row=0;row<rows;row++) {
              const t=row/rows, next=(row+1)/rows;
              const tile=[vertex(start,t),vertex(start,next),vertex(end,next),vertex(end,t)];
              solid.quad(...tile,0x6a9e50,1,up);
              if(town && eTerrain && tile.every(([x,,z])=>inPixelTown(x,z))){
                const x=Math.floor((tile[0][0]+tile[2][0])/5.8),z=Math.floor((tile[0][2]+tile[2][2])/5.8);
                const tint=[0x6f9b49,0x779d4c,0x72974a,0x83a953,0x6c9948][Math.abs((Math.imul(x,73)^Math.imul(z,37))%5)];
                town.pixel.quad(...tile.map(([x,y,z])=>[x,y+.015,z]),tint,1,up);
              }
            }
          }
        }
      }
    }

    const shorePlaces = [];
    const capsule=buildings.find(lot=>lot.code==="H6");
    const beanPavilion=buildings.find(lot=>lot.code==="G24");
    for (const [outlineIndex,outline] of shorelines.entries()) {
      const edges = outline.map((a,i) => {
        const b = outline[(i+1)%outline.length], length = distance(a,b);
        return { a,b,length, normal: [(b[1]-a[1])/length,(a[0]-b[0])/length] };
      });
      const platform=townPlatforms.includes(outline);
      const longest = edges.reduce((best,edge) => edge.length > best.length ? edge : best);
      const landSide = isWater(longest.a.map((v,i) => (v+longest.b[i])*.5+longest.normal[i]*.35)) ? -1 : 1;
      // Broad timber terraces face the open lake. The canal side retains a narrow towpath.
      const apronWidths=platform ? edges.map(({normal})=>1.25+3.65*Math.max(0,landSide*(normal[0]*.87+normal[1]*.49))) : [];
      if (platform) edges.forEach(({a,b},i)=>{
        const hasSteps=townSteps.some(s=>Math.hypot((a[0]+b[0])/2-s.x,(a[1]+b[1])/2-s.z)<.01);
        if (hasSteps) apronWidths[i]=apronWidths[(i+1)%edges.length]=3.75;
      });
      if (platform) buildRoof(outline,.12,0x9c9b99,ground,6);
      const corners = edges.map(({ a,normal },i) => {
        const previous = edges[(i+edges.length-1)%edges.length].normal;
        const miter = normal.map((v,k) => v+previous[k]);
        const scale = landSide/Math.max(.60,miter[0]*normal[0]+miter[1]*normal[1]);
        return (width) => a.map((v,k) => v+miter[k]*scale*width);
      });
      for (const [i,{ a,b,length,normal }] of edges.entries()) {
        const next = (i+1)%edges.length, facingWater = [-normal[0]*landSide,0,-normal[1]*landSide];
        const middle = a.map((v,k) => (v+b[k])*.5);
        if (platform) {
          // A timber fascia and a plank apron meet the water directly.
          const inner=corners[i](apronWidths[i]), end=corners[next](apronWidths[next]);
          const deck=(p,lift=0)=>top(p,ground(...p)+.16+lift);
          const outerA=deck(a), outerB=deck(b), innerA=deck(inner), innerB=deck(end);
          const drop=(p,h)=>[p[0],p[1]-h,p[2]];
          // In the 01:52 orbit, an amber fascia and a darker wet band outline each landing.
          solid.quad(top(a,.015),top(b,.015),top(b,.27),top(a,.27),0x574a3d,13,facingWater);
          solid.quad(top(a,.27),top(b,.27),drop(outerB,.19),drop(outerA,.19),0x976341,13,facingWater);
          solid.quad(drop(outerA,.19),drop(outerB,.19),outerB,outerA,0xc38057,13,facingWater);
          const boards=Math.max(1,Math.round(length/.32));
          const palette=[0xb17c68,0xad7662,0xb17b66,0xa87360,0xb5806b];
          const onEdge=(p,q,t)=>p.map((v,k)=>mix(v,q[k],t));
          for (let j=0;j<boards;j++) {
            const t=j/boards, to=(j+1)/boards;
            solid.quad(onEdge(outerA,outerB,t),onEdge(outerA,outerB,to),onEdge(innerA,innerB,to),
              onEdge(innerA,innerB,t),palette[(i+3*j)%palette.length],13,up);
          }
          continue;
        }
        const guidePoint=CampusPlan.shorelines[outlineIndex][i];
        const fMeadow=guidePoint[0]>=330 && guidePoint[0]<=392 && guidePoint[1]>=470 && guidePoint[1]<=566;
        const hMeadow=guidePoint[0]>=1123 && guidePoint[0]<=1163 && guidePoint[1]>=527 && guidePoint[1]<=576;
        if (gLawnEdges.has(guidePoint) || island.onSite(...middle) || fMeadow || hMeadow) {
          // The F peninsula, G24 lawn and VIP island meet the lake with a low grass slope.
          solid.quad(top(corners[i](-1.15),.02),top(corners[next](-1.15),.02),top(b),top(a),0x86a258,1,up);
          continue;
        }
        if (distance(middle,capsule.center)<21.5 || distance(middle,beanPavilion.center)<29) {
          const slope=corners[i](2.2), endSlope=corners[next](2.2);
          solid.quad(top(a,.04),top(b,.04),top(endSlope,naturalGround(...b)+.04),top(slope,naturalGround(...a)+.04),0x839769,1,up);
          continue;
        }
        const p = corners[i](.56), q = corners[next](.56);
        solid.quad(top(a,.02),top(b,.02),top(b),top(a),0xa79c87,3,facingWater);
        const bevelA=corners[i](.065), bevelB=corners[next](.065);
        solid.quad(top(a),top(b),top(b,ground(...b)+.15),top(a,ground(...a)+.15),0xd4c7ac,3,facingWater);
        solid.quad(top(a,ground(...a)+.15),top(b,ground(...b)+.15),top(bevelB,ground(...b)+.21),top(bevelA,ground(...a)+.21),0xd4c7ac,3,[facingWater[0]*.7,.71,facingWater[2]*.7]);
        solid.quad(top(bevelA,ground(...a)+.21),top(bevelB,ground(...b)+.21),top(q,ground(...q)+.21),top(p,ground(...p)+.21),0xe0d0b5,3,up);
        const land = normal.map(v => v*landSide);
        if (isWater(middle.map((v,k) => v+land[k]*2.3))) continue;
        const r = corners[next](3.55), s = corners[i](3.55);
        const paved = (point) => top(point,ground(...point)+.13);
        solid.quad(paved(p),paved(q),paved(r),paved(s),0xc5b99f,6,up);
        for (let at=4;at<length-3;at+=12) {
          shorePlaces.push({ point: a.map((v,k) => mix(v,b[k],at/length)), normal: land });
        }
      }
    }

    for (const {yaw,dx,dz,treads} of townSteps) {
      for (const tread of treads) {
        const {x,z,y,width,near,far}=tread, depth=far-near;
        solid.box(x,y-.30,z,width,.30,depth,0x8f5036,13,yaw);
        const boards=Math.ceil(depth/.24), pitch=depth/boards;
        for (let j=0;j<boards;j++) {
          const v=(j+.5)*pitch-depth/2;
          solid.box(x+dz*v,y-.025,z-dx*v,width+.035,.045,pitch-.014,j%2 ? 0xae684d : 0xb97754,13,yaw);
        }
      }
    }

    const cityPlanting=[[906,648],[1000,680],[1220,685],[1220,837],[905,837]].map(mapPoint);
    function cityTree(x,z,h,base,realOnly=false) {
      if(onTree) { onTree(x,base,z,h); return; }
      const seed=(Math.round(x*73)*73856093 ^ Math.round(z*61)*19349663)>>>0;
      const yaw=((Math.imul(seed,1664525)+1013904223)>>>0)/4294967296*TAU;
      plants.push({kind:"city",pose:[x,base,z,yaw,h,h,h,0],realOnly});
    }

    function pixelTree(x,z,h,base,narrow=false) {
      if(distance([x,z],minePosition)<9) return;
      const kind=Math.floor(x*10+z*13)%3===0 ? "pixelLight" : "pixel";
      const width=narrow ? h*.43/.67 : h;
      town.pixel.instances.push({kind,pose:[x,base,z,0,width,h,width,0]});
    }

    // Include the northern roadside and both approaches inside A's painted
    // boundary. Keep the diagonal cut along H and stop at the waterline.
    const gardenNW=mapPoint([1080,280]),gardenSE=mapPoint([1470,516]);
    const inGarden=(x,z)=>town && x>gardenNW[0] && x<gardenSE[0] && z>gardenNW[1] && z<gardenSE[1]
      && x>gardenNW[0]+1.42*Math.max(0,z-gardenSE[1]+57);
    function plantGarden(kind,x,y,z,width,height,depth,yaw){
      town.hillGarden.instances.push({kind,pose:[x,y,z,yaw,width,height,depth,0]});
    }
    function paintedTree(x,y,z,h,width=h){
      const yaw=x*.73+z*.41;
      plantGarden("tree",x,y,z,width*(1+.15*Math.sin(yaw)),h,width*(.96+.12*Math.cos(z)),yaw);
    }
    function tree(x,z,h,kind = "broad", base = ground(x,z), colors=treeColors) {
      if(shelteredStops.some(p=>p.nearby(x,z,h*.38))) return;
      const color = select(colors);
      const narrow=kind==="cypress";
      if (!ringPlantingClear(x,z,base,h*.17)) {
        if (!narrow) select(colors);
        return;
      }
      if (!narrow && inside([x,z],cityPlanting)) {
        select(colors); // Match the second foliage draw used by the other broadleaf trees.
        cityTree(x,z,h,base);
        return;
      }
      if(!narrow)select(colors); // Preserve the seeded placement of subsequent trees.
      const pixel=!!town && inPixelTown(x,z);
      const painted=!!inGarden(x,z);
      if(pixel)pixelTree(x,z,h,base,narrow);
      if(painted)paintedTree(x,base,z,h*1.18,narrow?h*.58:h*1.18);
      plants.push({kind:narrow?"cypress":"broad",pose:[x,base,z,x*.73+z*.41,h,h,h,color],realOnly:pixel || painted});
      // The daylight capture tool adds extra sprays over the regular tree.
      if(detailCrown && !narrow){
        const endCrown=canopy.beginTree(x,z,true);
        detailCrown(canopy,x,base,z,h,kind,color);
        endCrown();
      }
    }

    function sapling(px,pz,y,h,tint,realOnly=false) {
      const [x,z]=mapPoint([px,pz]);
      if(onTree) { onTree(x,y,z,h); return; }
      plants.push({kind:"sapling",pose:[x,y,z,x*.73+z*.41,h,h,h,tint],realOnly});
    }

    function lamp(x,z) {
      const y = ground(x,z);
      solid.box(x,y,z,.42,.27,.42,0x8f8c79,3);
      solid.beam([x,y,z],[x,y+3.35,z],.076,0x43504a,5,.75,14);
      solid.box(x,y+3.20,z,.32,.22,.32,0xf4dbab);
      solid.box(x,y+3.42,z,.44,.10,.44,0x485651);
    }

    function bench(x,z,yaw,y=ground(x,z)) {
      const wood = 0xa2734f, metal = 0x575e53;
      for (const u of [-.77,.77]) {
        solid.box(x+Math.cos(yaw)*u,y,z+Math.sin(yaw)*u,.14,.49,.55,metal,14,yaw);
      }
      solid.box(x,y+.47,z,2.15,.12,.62,wood,13,yaw);
      solid.box(x-Math.sin(yaw)*.25,y+.70,z+Math.cos(yaw)*.25,2.15,.27,.11,wood,13,yaw);
    }

    const palettes = {
      A: [0xddc7a3,0xf2e4c6,0x797770], B: [0xdacabb,0xf1e1c9,0x637079],
      C: [0xdac19b,0xf0e2c8,0x646e73], D: [0xb27458,0xe7d5b2,0x52636c],
      E: [0xcfad90,0xf0e5ce,0x53636a], F: [0xcb9675,0xecd7b7,0x966951],
      G: [0xad7056,0xe1cfb4,0x656d71], H: [0xd6c3a8,0xf1e4cd,0x737e81],
    };

    // Intersect horizontal slices with the outline in pairs. This also covers the
    // inside corners of U-shaped wings without roofing over their courtyards.
    function buildRoof(outline,y,color,profile,material=3,hole=[],spacing=3,target=solid) {
      const loops=[outline,hole];
      const cuts = [...new Set(loops.flatMap(loop=>loop.map(p => p[1])))].sort((a,b) => a-b);
      const edges = loops.flatMap(loop=>loop.map((p,i) => [p,loop[(i+1)%loop.length]]));
      const at = ([a,b],z) => mix(a[0],b[0],(z-a[1])/(b[1]-a[1]));
      const vertex = (x,z) => [x,y+(profile ? profile(x,z) : 0),z];
      for (let j=1;j<cuts.length;j++) {
        const low = cuts[j-1], high = cuts[j], mid = (low+high)/2;
        const hits = edges.filter(([a,b]) => (a[1]>mid) !== (b[1]>mid)).sort((a,b) => at(a,mid)-at(b,mid));
        const rows = profile ? Math.ceil((high-low)/spacing) : 1;
        for (let i=0;i<hits.length;i+=2) {
          const left = hits[i], right = hits[i+1];
          const columns = profile ? Math.max(1,Math.ceil(Math.max(at(right,low)-at(left,low),at(right,high)-at(left,high))/spacing)) : 1;
          for (let row=0;row<rows;row++) {
            const a = mix(low,high,row/rows), b = mix(low,high,(row+1)/rows);
            for (let col=0;col<columns;col++) {
              const point = (z,k) => vertex(mix(at(left,z),at(right,z),k/columns),z);
              const p = point(a,col), q = point(b,col), r = point(b,col+1), s = point(a,col+1);
              target.tri(p,q,r,color,material);
              target.tri(p,r,s,color,material);
            }
          }
        }
      }
    }

    buildRoof(cLawn,.018,0x839e66,centralPlatform.lawnHeight,1,fountainCourt.opening,1.25);
    // Follow the curved railway-side bank in low courses with a continuous coping.
    const eWallSections=[eWallWest,...eNorth.map(([x])=>x).filter(x=>x>eWallWest && x<eWallEast),eWallEast];
    const eWallPoint=(x,inset,lift)=>{
      const z=lineZ(eNorth,x)+lineZ(eNorth,x,2)*inset;
      return [x,naturalGround(x,z)+lift,z];
    };
    for (const [i,end] of eWallSections.slice(1).entries()) {
      const start=eWallSections[i], bays=Math.ceil((end-start)/1.3);
      for (let j=0;j<bays;j++) {
        const a=mix(start,end,j/bays), b=mix(start,end,(j+1)/bays);
        for (const [low,high,color] of [[0,.28,0xa8997f],[.28,.48,0xb3a28a],[.48,.68,0xb9a991],[.68,.82,0xc9bba1]]) {
          solid.quad(eWallPoint(a,low,.17),eWallPoint(a,high,.17),eWallPoint(b,high,.17),eWallPoint(b,low,.17),color,3);
        }
      }
    }
    buildRoof(bCourt,.02,0x859666,bCourtHeight,1);
    const bUpperWalk=[...bFront,...[[1281,766],[1363,766],[1393,757],[1440,761],
      [1481,723],[1519,680],[1527,659],[1504,630],[1481,612],[1479,541]].map(mapPoint)];
    buildRoof(bUpperWalk,.05,0xcac3b7,bCourtHeight,6);
    // The stone walk follows the tram-side edge and continues around both pools.
    const bPromenade=[...bFront,...[[1281,754],[1294,750],[1321,749],[1340,745],
      [1356,739],[1378,721],[1396,702],[1414,669],[1423,641],[1426,615],
      [1424,598],[1417,578],[1411,563],[1418,552],[1448,533]].map(mapPoint)];
    buildRoof(bPromenade,.085,0xcabfae,naturalGround,6);
    for(let i=1;i<bFront.length;i++) {
      const a=bFront[i-1], b=bFront[i];
      // The head landing is open across the full width of the flight.
      if(edgeDistance(...bStair.b,a,b)<.01) continue;
      solid.quad(top(a,naturalGround(...a)-.12),top(b,naturalGround(...b)-.12),
        top(b,bCourtHeight(...b)),top(a,bCourtHeight(...a)),0xc2b6a2,3);
    }
    for(const pool of bPools) {
      buildRoof(pool,.16,0x4d7168,naturalGround,19);
      groundRibbon(pool,.26,0xc9c1aa,3,true,.20,naturalGround);
    }
    buildRoof(gCourt,.02,0x859666,gCourtHeight,1,gPond);
    const gPaving=[...gFront,...gCurb,...[[982,510],[964,518],[944,520],[935,509],
      [916,497],[903,495],[730,495],[708,503],[678,477],[658,470]].map(mapPoint)];
    buildRoof(gPaving,.045,0xc8c1b4,gCourtHeight,6);
    // Follow the lake edge back from Moon Bridge, below the office fronts.
    const gShore=CampusPlan.shorelines[0];
    const quayStart=gShore.findIndex(([x,z])=>x===645 && z===518);
    const quayEnd=gShore.findIndex(([x,z])=>x===931 && z===582);
    const gQuay=[...gWestFront,gStairs[0].a,...gCentreFront,gStairs[1].a,...gEastFront,
      gStairs[2].a,gCorner,...gShore.slice(quayStart,quayEnd+1).reverse().map(mapPoint)];
    buildRoof(gQuay,.055,0xcabda9,naturalGround,6);
    for (let i=1;i<gFront.length;i++) {
      const a=gFront[i-1], b=gFront[i];
      const length=distance(a,b), bays=Math.ceil(length/3.6);
      const inStair=gStairs.some(s=>edgeDistance((a[0]+b[0])/2,(a[1]+b[1])/2,s.a,s.b)<=s.width/2+.02);
      // Pale piers and glazing face the promenade. The stair wells use plain
      // cheek walls, with their handrails following the treads.
      const face=(t,y,depth=0)=>[mix(a[0],b[0],t)-(b[1]-a[1])*depth/length,
        y,mix(a[1],b[1],t)+(b[0]-a[0])*depth/length];
      for(let j=0;j<bays;j++) {
        const t=j/bays, end=(j+1)/bays;
        const p=a.map((v,k)=>mix(v,b[k],t)), q=a.map((v,k)=>mix(v,b[k],end));
        const low=naturalGround(...p), lowEnd=naturalGround(...q), high=gCourtHeight(...p), highEnd=gCourtHeight(...q);
        solid.quad(face(t,low-.1),face(end,lowEnd-.1),face(end,highEnd),face(t,high),0xc4b9a5,3);
        if(inStair || Math.min(high-low,highEnd-lowEnd)<1.6) continue;
        solid.quad(face(t+.06/bays,low+.32,.04),face(end-.06/bays,lowEnd+.32,.04),
          face(end-.06/bays,highEnd-.69,.04),face(t+.06/bays,high-.69,.04),0x536265,8);
        if(!bridgeAt(...p,.25) && !bridgeAt(...q,.25)) {
          solid.beam(face(t,high),face(t,high+.88),.05,0x686e69,5);
          solid.beam(face(t,high+.88),face(end,highEnd+.88),.06,0x686e69,5);
        }
      }
    }
    buildRoof(dCourt,0,0x859666,dCourtHeight,1);
    buildRoof(hallGarden,.018,0x83965d,hallGardenHeight,1,[],.85);
    groundRibbon(d6Path,2.55,0xd3c7b6,6,false,.12);
    const dPaving=[...dFront,...[[891,677],[867,681],[841,647],[821,650],[809,654],[794,644],
      [765,643],[744,650],[686,634],[666,627],[652,637],[638,631],[615,612],[592,612],
      [576,624],[562,637],[599,673]].map(mapPoint)];
    buildRoof(dPaving,.035,0xcac4b6,dCourtHeight,6);
    // The upper plaza continues over the train. The lake-facing bays stay open.
    buildRoof(stationDeck,bridgeLanding,0xcac4b6,null,6);
    const soffit=bridgeLanding-.48;
    for(const [i,a] of stationDeck.entries()) {
      const b=stationDeck[(i+1)%stationDeck.length];
      solid.quad(top(a,soffit),top(b,soffit),top(b,bridgeLanding),top(a,bridgeLanding),0xe2ded3,3);
    }
    solid.quad(...stationDeck.map(p=>top(p,soffit)),0xd7cfc0,3,[0,-1,0]);
    function deckRail(a,b) {
      const deck=bridgeLanding, metal=0x696e69;
      solid.beam(top(a,deck),top(a,deck+.92),.045,metal,5);
      solid.beam(top(b,deck),top(b,deck+.92),.045,metal,5);
      for(const h of [.46,.92]) solid.beam(top(a,deck+h),top(b,deck+h),.048,metal,5);
    }
    for(let t=berth.start;t<berth.end-.01;t+=2.4) {
      const a=berthEdge(t,berth.front), b=berthEdge(t+2.4,berth.front);
      if(!bridgeAt(...a,1) && !bridgeAt(...b,1)) deckRail(a,b);
    }
    const architecture = CampusArchitecture.create(solid,ground,buildRoof,edgeDistance,mapPoint);
    const townArchitecture=mesh=>CampusArchitecture.create(mesh,ground,
      (outline,y,color,profile,material,hole,spacing)=>buildRoof(outline,y,color,profile,material,hole,spacing,mesh),edgeDistance,mapPoint);
    const realTownArchitecture=town ? townArchitecture(town.real) : architecture;
    const pixelTownArchitecture=town && townArchitecture(town.pixel);
    const sakuraArchitecture=town ? townArchitecture(town.sakuraBuildings) : architecture;
    const harborArchitecture=town && townArchitecture(town.harbor);
    // Entrance bays on the convex D6 wing, D4 and the east bend.
    const shoreDoors=[[605,598],[783,627],[830,627]].map(mapPoint);
    for(let i=0;i<dCourt.length-2;i++) {
      const a=dCourt[i], b=dCourt[(i+1)%dCourt.length];
      const exposed=i<dFront.length-1 && a!==stationDeck[0] && !dStairs.some(stair=>
        edgeDistance((a[0]+b[0])/2,(a[1]+b[1])/2,stair.a,stair.b)<=stair.width/2+.1);
      if(exposed) {
        const d6=a[0]<dStairs[0].a[0];
        const finish=d6 ? "rose" : a[0]>dStairs[1].a[0] ? "ochre" : "ivory";
        architecture.shoreLobby(a,b,naturalGround,bridgeLanding,finish,shoreDoors.some(p=>edgeDistance(...p,a,b)<.8));
      }
      const bays=Math.max(1,Math.ceil(distance(a,b)/3.2));
      for(let j=0;j<bays;j++) {
        const p=a.map((v,k)=>mix(v,b[k],j/bays)), q=a.map((v,k)=>mix(v,b[k],(j+1)/bays));
        const py=dCourtHeight(...p), qy=dCourtHeight(...q);
        if(exposed) {
          if(a!==d6Landing || hallGardenHeight(...p)<py-.75) deckRail(p,q);
        } else {
          solid.quad(top(p,naturalGround(...p)-.10),top(q,naturalGround(...q)-.10),
            top(q,qy),top(p,py),0xb9ac99,3);
          solid.quad(top(p,py-.22),top(q,qy-.22),top(q,qy),top(p,py),0xe0d8c9,3);
        }
      }
    }
    {
      buildRoof(hRoofOutline,0,0xd1c8b9,roofGrade,6);
      const underside=[hQuayFront.at(-1),...roofShoulder,...shellContact,...wetlandRim.slice(0,-1).reverse(),
        stationSeam[0],...[[1112,570],[1144,580]].map(mapPoint)];
      buildRoof(underside,bridgeLanding-.38,0xb4b3aa,null,3);
      for (const [i,p] of hRoofOutline.entries()) {
        const q=hRoofOutline[(i+1)%hRoofOutline.length], bays=Math.ceil(distance(p,q)/1.5);
        if(shellContact.includes(p) || wetlandRim.includes(p) || stationSeam.slice(0,2).includes(p)) continue;
        for(let j=0;j<bays;j++) {
          const a=p.map((v,k)=>mix(v,q[k],j/bays)), b=p.map((v,k)=>mix(v,q[k],(j+1)/bays));
          const ay=roofGrade(...a),by=roofGrade(...b);
          const arcade=p===hQuayFront.at(-1) || roofShoulder.includes(p);
          solid.quad(top(a,arcade ? ay-.38 : naturalGround(...a)-.1),top(b,arcade ? by-.38 : naturalGround(...b)-.1),
            top(b,by),top(a,ay),0xb9afa0,3);
        }
      }
      // The curved glazing is a storey below the open roof garden.
      for(const {a,b,glass,open} of facadeBays) {
        const foot=p=>naturalGround(...p)+(open ? 2.50 : -.04);
        const band=(lo,hi,color,mat)=>solid.quad(top(a,lo),top(a,hi),top(b,hi),top(b,lo),color,mat);
        solid.quad(top(a,foot(a)),top(a,bridgeLanding-.36),top(b,bridgeLanding-.36),top(b,foot(b)),
          glass ? 0x365669 : 0xc1bdb1,glass ? 24 : 3);
        if(glass) {
          solid.beam(top(b,foot(b)),top(b,bridgeLanding-.34),.065,0xa3b6b9,5);
          band(bridgeLanding-1.05,bridgeLanding-.99,0x839a9d,3);
        }
        band(bridgeLanding-.38,bridgeLanding+.18,0xe2e0d5,3);
        solid.beam(top(a,bridgeLanding+.18),top(b,bridgeLanding+.18),.09,0xece7dc,6);
        solid.beam(top(b,bridgeLanding+.18),top(b,bridgeLanding+.94),.042,0x778789,5);
        solid.beam(top(a,bridgeLanding+.94),top(b,bridgeLanding+.94),.047,0x879394,5);
      }
      buildRoof(hTerrace,bridgeLanding,0xd2cabc,null,6);
      buildRoof(hTerrace,bridgeLanding-.44,0xb9b3a7);
      for (const [i,p] of hTerrace.entries()) {
        const q=hTerrace[(i+1)%hTerrace.length];
        solid.quad(top(p,bridgeLanding-.44),top(q,bridgeLanding-.44),top(q,bridgeLanding),top(p,bridgeLanding),0xe4ded2,3);
        // Leave the stair, building entrances and bridge joint open.
        if (i===0 || i===2) continue;
        const bays=Math.ceil(distance(p,q)/2.8);
        for (let j=0;j<=bays;j++) {
          const post=p.map((v,k)=>mix(v,q[k],j/bays));
          solid.beam(top(post,bridgeLanding),top(post,bridgeLanding+.96),.048,0x6b716c,5);
        }
        for (const h of [.5,.96]) solid.beam(top(p,bridgeLanding+h),top(q,bridgeLanding+h),.052,0x6b716c,5);
      }
      for (const z of [601,613,625]) {
        const [x,pz]=mapPoint([walkX,z]), y=naturalGround(x,pz);
        solid.box(x,y,pz,1.15,bridgeLanding-.44-y,1.15,0xc6bdaf,3);
      }
    }
    for (const a of [...hStairs,...dStairs,...gStairs,bStair,eStair,tunnelGarden.access]) {
      const point=(t,s,y)=>[mix(a.a[0],a.b[0],t)-a.uz*s,y,mix(a.a[1],a.b[1],t)+a.ux*s];
      const y0=naturalGround(...a.a), half=a.width/2;
      const halfFlight=a.steps/2;
      const cuts=[...Array.from({length:halfFlight+1},(_,i)=>.46*i/halfFlight),...Array.from({length:halfFlight+1},(_,i)=>.54+.46*i/halfFlight)];
      for (let i=1;i<cuts.length;i++) {
        const t=cuts[i-1], end=cuts[i], low=a.height(t)+.035, high=a.height(end)+.035;
        const tread=low;
        solid.quad(point(t,-half,low),point(t,half,low),point(end,half,tread),point(end,-half,tread),0xd1c6b2,6,up);
        if (high>tread+.01) solid.quad(point(end,-half,tread),point(end,half,tread),point(end,half,high),point(end,-half,high),0xac9f89,3);
        for (const s of [-half,half]) {
          solid.quad(point(t,s,y0-.15),point(t,s,low),point(end,s,tread),point(end,s,y0-.15),0xb6ab98,3);
        }
      }
      for (const s of [-half+.22,half-.22]) {
        const bays=Math.ceil(a.length/2);
        for (let j=0;j<bays;j++) {
          const t=j/bays, end=(j+1)/bays, y=a.height(t);
          solid.beam(point(t,s,y),point(t,s,y+.93),.048,0x666c61,5);
          solid.beam(point(t,s,y+.93),point(end,s,a.height(end)+.93),.054,0x666c61,5);
        }
      }
    }
    // The paired stairs have a planted divider that rises in short terraces.
    for(let i=0;i<5;i++) {
      const t=(i+.5)/5, {ux,uz,length,height}=leftFlight;
      const x=dividerStart[0]+ux*length*t, z=dividerStart[1]+uz*length*t;
      const y=naturalGround(x,z), cap=height((i+1)/5)+.23, yaw=Math.atan2(-ux,uz);
      solid.box(x,y,z,dividerWidth,cap-y,length/5,0xb8aa96,3,yaw);
      solid.box(x,cap,z,dividerWidth-.28,.13,length/5-.28,0x748257,1,yaw);
    }
    for (let i=1;i<rampSections.length;i++) {
      const a=rampSections[i-1], b=rampSections[i];
      const point=(row,side,h=0)=>[row[side],row.y+.035+h,row.z];
      solid.quad(point(a,"left"),point(b,"left"),point(b,"right"),point(a,"right"),0xcfc4ad,6,up);
      if (i===1) solid.quad(point(a,"left"),point(a,"right"),[a.right,cLawnHeight(a.right,a.z),a.z],
        [a.left,cLawnHeight(a.left,a.z),a.z],0xb6ab98,3);
      for (const side of ["left","right"]) {
        const p=point(a,side), q=point(b,side);
        solid.quad(p,q,[q[0],cLawnHeight(q[0],q[2])-.08,q[2]],[p[0],cLawnHeight(p[0],p[2])-.08,p[2]],0xb6ab98,3);
        solid.beam(point(a,side,.92),point(b,side,.92),.055,0x626d68,5);
        const bays=Math.ceil(Math.hypot(q[0]-p[0],q[2]-p[2])/2.8);
        for (let j=0;j<bays;j++) {
          const [x,y,z]=p.map((v,k)=>mix(v,q[k],j/bays));
          solid.beam([x,y,z],[x,y+.92,z],.05,0x646d67,5);
        }
      }
    }
    // The aerial at 01:39 shows a lawn inset beside the pale bridgehead paving.
    const arrivalLawn=[[walkX+1,714.8],[walkX+5.7,714.8],[walkX+5.7,722],[walkX+1,722]].map(mapPoint);
    buildRoof(arrivalLawn,.06,0x638252,(x,z)=>rampY(z),1);
    // The lakeside path stays below the bridge. Its stair landings meet the cross street.
    groundRibbon([[994.8,699],[1007,701],[1024,702],[1050,701],[1204,701]].map(mapPoint),2.65,0xccbfa5,6,false,.16,naturalGround);
    for(const x of [1106,1125]) groundRibbon([[x,732],[x,747],[1117,758]].map(mapPoint),2.6,0xcac2ad,6,false,.12);

    function buildBlock(lot,index) {
      const {outline,zone,code,bounds} = lot;
      const [baseWall,trim,cap] = palettes[zone];
      const pavilion = code === "G24";
      const wall = index%3 === 1 ? trim : baseWall;
      const floors = code === "G11" ? 3 : pavilion ? 1 : 3+index%3;
      const floorH = pavilion ? 3.0 : 3.55;
      const base = Math.max(...outline.map(p => ground(...p)));
      const bottom = Math.min(...outline.map(p => ground(...p)),1)-.6;
      const roofY = base+.6+floors*floorH;
      const pitched = pavilion || zone === "E" || (zone === "F" || zone === "A") && index%2 === 0;
      const eaves = pavilion ? 0x48575c : cap;
      for (let i=0;i<outline.length;i++) {
        const a = outline[i], b = outline[(i+1)%outline.length], length = distance(a,b);
        const dx = (b[0]-a[0])/length, dz = (b[1]-a[1])/length;
        const normal = [dz,0,-dx];
        const point = (u,y,offset) => [a[0]+dx*u+dz*offset,y,a[1]+dz*u-dx*offset];
        const panel = (u,v,y,h,offset,color,material) => solid.quad(
          point(u,y,offset),point(u,y+h,offset),point(v,y+h,offset),point(v,y,offset),color,material,normal);
        panel(0,length,bottom,base+.55-bottom,0,0xa59c88,3);
        panel(0,length,base+.54,roofY-base-.54,0,wall,wall===baseWall && zone==="G" ? 2 : 3);
        panel(0,length,roofY-.36,.43,.12,trim,3);
        const bays = Math.floor(length/(pavilion ? 3.2 : 4.2));
        for (let k=0;k<bays;k++) {
          const span = length/bays, u = k*span+span*.15, v = (k+1)*span-span*.15;
          const arcade = zone === "F" && length>15;
          for (let f=0;f<floors;f++) {
            const sill = base+f*floorH+.95;
            const glass = pavilion ? 0x454b45 : (f+k)%4 ? 0x52707b : 0x607d86;
            if (arcade && f === 0) {
              const middle = (u+v)/2, spring = base+2.45;
              panel(u,v,base+.49,spring-base-.49,.11,0x525d59,3);
              const arch = (angle,extra) => point(middle+((v-u)/2+extra)*Math.cos(angle),
                spring+(1.08+extra)*Math.sin(angle),.16);
              for (let j=0;j<8;j++) {
                const a = Math.PI*j/8, b = Math.PI*(j+1)/8;
                solid.tri(point(middle,spring,.16),arch(a,0),arch(b,0),0x525d59,3,normal);
                solid.quad(arch(a,0),arch(b,0),arch(b,.20),arch(a,.20),trim,3,normal);
              }
              continue;
            }
            panel(u-.12,v+.12,sill-.13,floorH*.72+.25,.06,pavilion ? 0x745742 : trim,3);
            panel(u,v,sill,floorH*.72,.12,glass,4);
            if (v-u>2.8) panel((u+v)/2-.055,(u+v)/2+.055,sill,floorH*.72,.15,trim,3);
          }
          if (zone==="G") panel(k*span+.12,k*span+.41,base+.6,roofY-base-.9,.15,trim,3);
        }
        for (let f=1;f<floors;f++) {
          panel(0,length,base+f*floorH+.38,.17,.15,trim,3);
        }
        if (code==="G11" && i===2) {
          const mid=length*.26, copper=0x8e543a;
          panel(mid-4,mid+4,base+.1,4.5,.25,0x375462,8);
          for (const u of [-4,-2,0,2,4]) panel(mid+u-.07,mid+u+.07,base+.1,4.5,.29,copper,3);
          panel(mid-4,mid+4,base+3.2,.16,.30,copper,3);
          panel(mid-1.33,mid+1.33,base+3.42,.98,.32,0xe9e4d6,3);
          const letters=[
            [[-.35,.78],[-.73,.78],[-.87,.62],[-.87,.28],[-.73,.13],[-.35,.13],[-.35,.44],[-.58,.44]],
            [[-.11,.64],[.05,.78],[.05,.13]],[[.38,.64],[.54,.78],[.54,.13]],
          ];
          for (const line of letters) for (let j=1;j<line.length;j++) {
            const glyph=([s,h])=>point(mid-s,base+3.46+h,.35);
            solid.beam(glyph(line[j-1]),glyph(line[j]),.042,0x49483f,4);
          }
          for (let k=0;k<3;k++) solid.box(a[0]-(1.05-.30*k),base+.14*k,a[1]+dz*mid,2.1-.60*k,.14,8.5,0xbebdb3,3);
          solid.box(a[0]-.87,base+4.6,a[1]+dz*mid,2.1,.32,10.6,copper,3);
        }
        if (!pitched) panel(0,length,roofY+.05,.45,.02,trim,3);
      }
      let profile;
      if (pitched) {
        profile = (x,z) => Math.min(4.2,...outline.map((a,i) =>
          edgeDistance(x,z,a,outline[(i+1)%outline.length])*(pavilion ? .50 : .31)));
      }
      buildRoof(outline,roofY+.07,eaves,profile);
      if(town && code==="G11"){
        const [x,z]=mapPoint([866.5,425]);
        UrbanQuarter.roofMark(town.frontline,"A",x,roofY+.07,z,9.2,11.3,-Math.PI/2);
      }
      if (!pitched) {
        // Set the roof lantern into a broad wing, including on concave footprints.
        let best, clearance=0;
        for (let x=bounds[0]+4;x<bounds[2];x+=5) for (let z=bounds[1]+4;z<bounds[3];z+=5) {
          if (!inside([x,z],outline)) continue;
          const d=Math.min(...outline.map((p,i)=>edgeDistance(x,z,p,outline[(i+1)%outline.length])));
          if (d>clearance) { clearance=d; best=[x,z]; }
        }
        if (clearance>4) {
          const [x,z]=best, w=Math.min(clearance*1.3,15);
          solid.box(x,roofY+.1,z,w,1.15,w*.65,trim,3);
          solid.box(x,roofY+1.25,z,w+.35,.18,w*.65+.35,0x6b8082,4);
        }
      }
    }

    function roofGarden() {
      const pave=0xd8d4c6, coping=0xf2eee1;
      const plot=(points,y,color,profile,material=1)=>buildRoof(points.map(mapPoint),y,color,profile,material);
      const oval=(px,pz,rx,rz)=>Array.from({length:32},(_,i)=>
        [px+rx*Math.cos(TAU*i/32),pz+rz*Math.sin(TAU*i/32)]);
      // Broad paved approach between the two low office wings.
      const court=[[courtLeft,courtBack],[courtRight,courtBack],[courtRight,gardenBack],[courtLeft,gardenBack]];
      buildRoof(court,.09,pave,courtHeight,6);
      for (const x of [courtLeft,courtRight]) {
        solid.quad([x,naturalGround(x,courtBack)-.3,courtBack],[x,courtHeight(x,courtBack)+.09,courtBack],
          [x,gardenY+.09,gardenBack],[x,naturalGround(x,gardenBack)-.3,gardenBack],0xc8c3b2,3);
      }
      const poolY=Math.max(...courtPool.map(p=>courtHeight(...p)))+.17;
      for (const [i,a] of courtPool.entries()) {
        const b=courtPool[(i+1)%courtPool.length];
        solid.quad(top(a,courtHeight(...a)),top(b,courtHeight(...b)),top(b,poolY),top(a,poolY),0xc2b49d,3);
        solid.beam(top(a,poolY+.06),top(b,poolY+.06),.11,coping,4);
      }
      buildRoof(courtPool,poolY,0x365956,undefined,4);
      plot([[1268,442],[1291,442],[1297,457],[1262,457]],.18,0x96964d,courtHeight);

      // The white fascia wraps a recessed glazed storey. The rectangular lightwell
      // is open through the deck so its walls and planting are visible from above.
      buildRoof(garden.outline,gardenY,pave,undefined,6,well);
      for (const [i,a] of garden.outline.entries()) {
        const b=garden.outline[(i+1)%garden.outline.length], width=distance(a,b);
        solid.quad(top(a,gardenY),top(b,gardenY),top(b,gardenY-.72),top(a,gardenY-.72),coping,3);
        const dx=(b[0]-a[0])/width, dz=(b[1]-a[1])/width;
        const edge=s=>[a[0]+dx*s-dz*.68,a[1]+dz*s+dx*.68];
        const count=Math.ceil(width/3.7);
        for (let j=0;j<count;j++) {
          const left=edge(width*j/count), right=edge(width*(j+1)/count);
          solid.quad(top(left,naturalGround(...left)-.4),top(right,naturalGround(...right)-.4),
            top(right,gardenY-.70),top(left,gardenY-.70),[0x758c70,0x9eab7a,0xb8b681,0x899872][j%4],8);
          solid.beam(top(left,naturalGround(...left)),top(left,gardenY-.69),.075,0x636e60,4);
        }
      }
      const floor=gardenY-2.65;
      buildRoof(well,floor,0x68756e);
      for (const [i,a] of well.entries()) {
        const b=well[(i+1)%4];
        solid.quad(top(a,floor),top(b,floor),top(b,gardenY),top(a,gardenY),0x596e66,3);
        solid.beam(top(a,gardenY+.15),top(b,gardenY+.15),.24,coping,4);
      }
      function gardenSapling(px,pz,y,h,tint){
        sapling(px,pz,y,h,tint,!!town);
        if(!town)return;
        const [x,z]=mapPoint([px,pz]);
        paintedTree(x,y,z,h*1.35);
        for(let k=0;k<4;k++){
          const a=k*2.4+px;
          plantGarden("meadow",x+.62*Math.cos(a),y,z+.62*Math.sin(a),.94,.86,.88,a);
        }
      }
      gardenSapling(1274,474,floor,2.6,0x729661);
      gardenSapling(1286,476,floor,2.2,0x8c9b5d);
      plot([[1268.2,469.2],[1290.8,469.2],[1290.8,478.8],[1268.2,478.8]],floor+.06,0x335152,null,19);

      const beds=[
        [[1230,469],[1244,469],[1239,478],[1230,480]],
        [[1248,469],[1264,469],[1263,478],[1256,482],[1242,480]],
        [[1230,483],[1243,481],[1253,485],[1246,492],[1230,492]],
        [[1256,485],[1264,482],[1274,483],[1273,492],[1251,492]],
        [[1285,483],[1299,481],[1306,488],[1304,492],[1285,492]],
        [[1296,469],[1308,469],[1314,477],[1305,481],[1296,477]],
        [[1312,469],[1329,469],[1329,482],[1318,478]],
        [[1310,484],[1317,481],[1329,485],[1329,492],[1311,492]],
      ];
      // In the 00:15 aerial the triangular beds read as masses of planting,
      // separated by pale diagonal walks. Keep the walks and the lightwell open.
      beds.forEach((points,i)=>{
        plot(points,gardenY+.10,[0x766245,0x7a8246,0x8d754e][i%3]);
        const center=points.reduce((v,p)=>[v[0]+p[0]/points.length,v[1]+p[1]/points.length],[0,0]);
        if(town){
          const [x,z]=mapPoint(center);
          plantGarden(i%3?"daisy":"poppy",x,gardenY+.10,z,1.72,1.5,1.5,i);
          for(let j=0;j<points.length;j++){
            const [px,pz]=mapPoint(points[j].map((v,k)=>mix(center[k],v,.41)));
            plantGarden("meadow",px,gardenY+.10,pz,1.6,1.08,1.54,i+j);
          }
        }
        for(let j=0;j<points.length;j++){
          const a=points[j],b=points[(j+1)%points.length];
          for(let k=0;k<3;k++){
            const t=(k+.5)/3;
            const [x,z]=mapPoint(a.map((n,axis)=>mix(mix(n,b[axis],t),center[axis],.21)));
            if(town){
              const yaw=Math.atan2(b[1]-a[1],b[0]-a[0]);
              const size=1.32+.26*Math.sin(x+z);
              plantGarden((i+j)%3?"daisy":"poppy",x,gardenY+.10,z,size,1.08+.26*Math.cos(z),size*.76,yaw+k*.23);
            }
            plants.push({kind:"shrub",pose:[x,gardenY+.44,z,0,1.05+.22*k,.48+.10*(j%2),.83,
              [0x6a7242,0x966649,0x849159,0xa67d4f][(i+j+k)%4]],realOnly:!!town});
          }
        }
      });
      plot(oval(1249,475,5.8,5),gardenY+.075,pave,undefined,6);
      plot(oval(1249,475,3.65,3.2),gardenY+.095,0x9e9d58);
      for (const [px,pz,h,tint] of [[1249,475,3.6,0x91a867],[1236,487,2.8,0xb48a60],[1259,488,2.4,0x81975e],
        [1301,474,3.3,0xc19257],[1323,475,2.7,0x8b9c59],[1322,489,3.2,0x9c7653]]){
        gardenSapling(px,pz,gardenY+.09,h,tint);
      }
      // Oval arrival court beside the west end of the garden.
      plot(oval(1198,482,28,14.2),.21,0xdac8b4,naturalGround,6);
      for(const [px,pz,rx,rz] of [[1186,482,6.4,4.2],[1207,481,8.9,5.7]]){
        plot(oval(px,pz,rx,rz),.30,0x897451,naturalGround);
        for(const [u,v,h] of [[-.38,.1,3.4],[.27,-.25,2.3],[.44,.33,1.6]]){
          const x=px+u*rx,z=pz+v*rz;
          gardenSapling(x,z,naturalGround(...mapPoint([x,z]))+.30,h,0x817349);
        }
        if(town)for(let k=0;k<24;k++){
          const angle=k*2.4,r=.72*Math.sqrt((k+.5)/24);
          const [x,z]=mapPoint([px+rx*r*Math.cos(angle),pz+rz*r*Math.sin(angle)]);
          plantGarden(k%4?"meadow":"daisy",x,naturalGround(x,z)+.30,z,1.14,.92,1,angle);
        }
      }

      // A narrow reed bed follows the bank beyond the east portal.
      const reedBed=[[1337,508],[1344,503],[1358,505],[1373,512],[1381,525],[1376,536],
        [1364,539],[1353,528],[1346,518]];
      plot(reedBed,.14,0x8a664c,naturalGround);
      if(town){
        // Small groups of broadleaf trees frame the western lawn and the back of the clock tower.
        for(const [px,pz,h] of [[1109,430,7],[1116,451,8],[1130,466,7],[1140,477,6],
          [1154,486,7],[1163,470,8],[1176,498,6],[1185,504,8],[1203,499,6],
          [1162,386,7],[1183,386,8],[1197,383,6],[1257,383,7],[1293,389,8],
          [1368,430,7],[1398,436,8],[1402,458,6],[1407,480,7]]){
          const [x,z]=mapPoint([px,pz]),y=naturalGround(x,z);
          if(isWater([x,z]) || buildingAt(x,z,1) || nearStreet(x,z,.6))continue;
          paintedTree(x,y,z,h*1.13);
        }
      }
      const scatter=n=>{const v=Math.sin(n*.8123)*43758.5453;return v-Math.floor(v);};
      for (let i=1;i<=1900;i++) {
        const px=1337+44*scatter(i), pz=503+36*scatter(i+712);
        if (!inside([px,pz],reedBed)) continue;
        const [x,z]=mapPoint([px,pz]), y=naturalGround(x,z);
        const h=.85+1.10*scatter(i+17), color=[0x8e654c,0xb19467,0x9b7755][i%3];
        plants.push({kind:"reed",pose:[x,y+.12,z,0,1,h-.12,1,color]});
      }
    }
    // In the reverse angle the offices sit between the lake and a raised viaduct.
    function hillViaduct() {
      const a=mapPoint([857,269]), b=mapPoint([1685,202]), length=distance(a,b);
      const dx=(b[0]-a[0])/length, dz=(b[1]-a[1])/length, yaw=Math.atan2(dz,dx);
      const point=(along,across)=>[a[0]+along*dx-across*dz,a[1]+along*dz+across*dx];
      const slab=(along,across,y,w,h,d,color)=>{
        const [x,z]=point(along,across);
        solid.box(x,y,z,w,h,d,color,3,yaw);
      };
      for (const side of [-1,1]) {
        slab(length/2,side*2.48,11.9,length,1.05,4.78,0xc9c9c0);
        slab(length/2,side*2.48,12.95,length,.14,4.56,0x878d89);
        slab(length/2,side*4.77,13.09,length,.60,.22,0xdedfd4);
      }
      const bays=32;
      for (let i=0;i<=bays;i++) {
        const along=length*i/bays;
        slab(along,0,1.0,1.35,10,2.10,0xc8c8ba);
        slab(along,0,11,1.78,.93,8.82,0xd2d2c7);
      }
      for (const end of [0,length]) {
        const foot=end+(end===0 ? -1 : 1)*120;
        const edge=(s,d,y)=>top(point(s,d),y);
        solid.quad(edge(end,-4.9,13.08),edge(end,4.9,13.08),edge(foot,4.9,1.4),edge(foot,-4.9,1.4),0x878d89,3,up);
        for (const d of [-4.9,4.9]) solid.tri(edge(end,d,13.08),edge(end,d,1.32),edge(foot,d,1.4),0xb0b3a7,3);
      }
    }
    hillViaduct();
    districtBuildings.forEach((lot,i) => {
      buildingPart(lot);
      onBuilding?.(lot,solid);
      if (lot===garden) roofGarden();
      else if (lot===kongqiao) architecture.kongqiaoStation(lot,platformEdge,platformY,gardenY);
      else if (lot.zone === "A") architecture.hillBlock(lot,town);
      else if (lot.style === "timber") architecture.waterHouse(lot,lot.shape);
      else if (lot.code === "B11") architecture.ribbonOffice(lot);
      else if (lot===b3) {
        architecture.cityBlock({...b3,outline:CampusPlan.b3Body.map(mapPoint)});
        waterTownHall.build(solid);
      }
      else if (lot.zone === "C" || lot.zone === "B") {
        const inkRoof=town && ["B4","B5","B7","B12"].includes(lot.code)
          ? (outline,eave,treatment)=>InkTown.roof(town.ink,outline,eave,lot.code==="B4" && treatment==="plant") : undefined;
        architecture.cityBlock(lot,lot===stationLot ? stationEntrance : undefined,inkRoof);
      }
      else if (lot.code === "H6") {
        architecture.shell(lot);
        if(town)HarborCircuit.shellTrim(town.harbor,shellPlan);
      }
      else if (lot===h7Lot) {
        architecture.domeHall(h7Hall,town?.real);
        if(town)HarborCircuit.station(town.harbor,h7Hall);
      }
      else if (lot.code === "H3") architecture.watersideHall(watersideDeck);
      else if (lot.zone === "H") {
        const finish=town && ((wing,top,treatment,lobby)=>
          HarborCircuit.paddock(town.harbor,harborArchitecture.face,lot.code,wing,top,treatment,lobby));
        architecture.cityBlock(lot,undefined,finish);
      }
      else if (lot.zone === "E") {
        realTownArchitecture.forestHouse(lot);
        pixelTownArchitecture?.pixelHouse(lot,inside);
      }
      else if (lot.zone === "D") {
        const designRoof=(town || onDistrictRoof) && ((outline,eave,treatment)=>{
          const site={code:lot.code || lot.style,outline,eave,treatment};
          if(town)SakuraDistrict.roof(town.spring,site);
          onDistrictRoof?.(site);
        });
        if (lot.code === "D7") sakuraArchitecture.exhibition(lot,floorBattleLobby);
        else if (lot.code === "D8") sakuraArchitecture.courtyardTower(lot,designRoof);
        else if (lot.style === "clover") sakuraArchitecture.cloverWing(lot,designRoof);
        else sakuraArchitecture.cityBlock(lot,undefined,designRoof);
        if(town)SakuraDistrict.hangTextiles(town.spring,lot,ground);
      }
      else if (lot.code === "F8") {
        realTownArchitecture.foldedHall(lot);
        if(town)ClockworkExpo.conservatory(town.expo,mapPoint,lot.quayY);
      }
      else if (lot===squareStation) plazaHall.build(solid);
      else if (lot.zone === "F") {
        realTownArchitecture.cityBlock(lot);
        if(town)ClockworkExpo.pavilion(town.expo,lot,mapPoint,ground,
          (outline,y,color)=>buildRoof(outline,y,color,null,15,[],3,town.expo));
      }
      else if (lot.code === "G15") architecture.hexagonalHall(lot);
      else if (lot.zone === "G" && lot.code !== "G11") UrbanQuarter.build(lot,solid,ground,buildRoof,mapPoint,town?.frontline);
      else buildBlock(lot,i);
      onBuilding?.(null,solid);
      buildingPart(null);
    });
    if(town)frontlineDepot.dress(town.frontline,surface);
    island.build(solid,ground);

    const shellPlaza=[[958,586],[982,563],[1017,588],[1053,574],[1111,566],[1143,574],[1163,584],
      [1165,593],[1160,606],[1157,614],[1150,625],[1121,636],[1014,636],[1007,633],[963,589]].map(mapPoint);
    buildRoof(shellPlaza,.105,0xd7cfc1,naturalGround,6);
    // The lower paved forecourt projects beyond the glass onto the wetland lawn.
    buildRoof(shellForecourt,shellPlan.apronY-.024,0xb8bebc,null,6);
    for(const [px,pz] of [[983,599],[995,611],[1007,623],[1023,630],[1059,630],[1075,631],
      [1091,631],[1104,631],[1131,626],[1144,621]]) {
      const [x,z]=mapPoint([px,pz]), y=naturalGround(x,z)+.14;
      solid.box(x,y,z,1.35,.10,1.35,0x8d846e,6);
      sapling(px,pz,y+.1,3.5,0x84925f);
    }
    for (const lawn of [
      [[1043,597],[1056,584],[1059,586],[1046,597]],
      [[1065,576],[1083,572],[1093,572],[1093,575],[1070,580]],
      [[1098,571],[1107,570],[1107,573],[1098,574]],
      [[1124,572],[1138,575],[1138,578],[1124,576]],
      [[1081,627],[1105,627],[1105,630],[1081,630]],
    ]) buildRoof(lawn.map(mapPoint),.14,0x829259,ground,1);
    // Planting sits on the roof, with open paving between the beds and the offices.
    const shellBeds=[
      [[1125,566],[1134,568],[1143,571],[1146,574],[1144,577],[1135,574],[1128,573]],
      [[1146,582],[1151,584],[1153,586],[1152,592],[1149,593],[1146,591]],
      [[1148,608],[1151,606],[1152,608],[1149,617],[1145,622],[1135,624],[1131,622],[1141,617]],
      [[1112.7,547.5],[1119,546.8],[1125,546.1],[1130.3,547.4],[1133.1,550.3],
        [1134.8,554.1],[1133.2,557.2],[1128.5,559.2],[1119,558.6],[1113,556.3]],
    ];
    const plantingLevel=(x,z)=>atRoof(x,z) ? bridgeLanding : ground(x,z);
    for(const bed of shellBeds) {
      const outline=bed.map(mapPoint);
      buildRoof(outline,.085,0x708358,plantingLevel,1);
      for(const [i,a] of outline.entries()) {
        const b=outline[(i+1)%outline.length];
        solid.beam(top(a,plantingLevel(...a)+.095),top(b,plantingLevel(...b)+.095),.075,0xb6b4a9,5);
      }
    }
    for(const [px,pz,yaw] of [[1121,560,-.03],[1125,560.4,-.03],[1140,577,.31]]) {
      const [x,z]=mapPoint([px,pz]);
      bench(x,z,yaw,bridgeLanding);
    }
    for(const [px,pz,h] of [[1134,571,3.9],[1140,574,3.7],[1150,588,4.1],[1149,595,3.2],[1147,617,4.2],[1139,621,3.3],[1128,553,2.1]]){
      const [x,z]=mapPoint([px,pz]);
      sapling(px,pz,plantingLevel(x,z)+.085,h,0x829357);
    }

    // Long inset lights break the grass roof behind the offices in the 00:29 orbit.
    for (const [x,z,length] of [[1607,706,12],[1631,715,17],[1655,733,19],[1622,748,15],[1650,763,12]]) {
      const point=(u,v)=>mapPoint([x+u*.71-v*.71,z+u*.71+v*.71]);
      const quartz=(u,v,h)=>{const p=point(u,v); return top(p,ground(...p)+h);};
      for (let start=-length/2;start<length/2;start+=2) {
        const end=Math.min(start+2,length/2);
        solid.quad(quartz(start,-2,.32),quartz(start,2,.32),quartz(end,2,.32),quartz(end,-2,.32),0xc7beb0,3,up);
        solid.quad(quartz(start+.08,-1.65,.36),quartz(start+.08,1.65,.36),quartz(end,1.65,.36),quartz(end,-1.65,.36),0x4c5e6c,8,up);
      }
    }
    buildCfTrialMarker(virtualMarks,viewpoints.find(spot=>spot.activityId==="cf-trial").view);
    buildKartTrialMarker(virtualMarks,viewpoints.find(spot=>spot.activityId==="kart-race"));
    buildBridgeSiegeMarker(virtualMarks,viewpoints.find(spot=>spot.activityId==="bridge-siege"));
    const rally=viewpoints.find(spot=>spot.activityId==="lake-royale").target;
    for (const offset of [-2.25,2.25]) {
      const x=rally[0],z=rally[1]+offset,y=surface(x,z)+.15;
      const flagZ=z-Math.sign(offset)*.5;
      virtualMarks.box(x,y,z,.64,.18,.64,0x375949,3);
      virtualMarks.box(x,y+.18,z,.12,3.1,.12,0xbba46e,3);
      virtualMarks.box(x,y+2.25,flagZ,1,.95,.08,0x157968,3,Math.PI/2);
      virtualMarks.box(x-.05,y+2.68,flagZ,.63,.14,.03,0xf8da87,3,Math.PI/2);
    }
    const townSquare=[[1334,770],[1395,770],[1412,751],[1437,751],[1462,727],[1485,705],[1507,683],[1513,684],[1474,735],[1445,772],[1436,785],[1397,788],[1380,779],[1334,779]].map(mapPoint);
    buildRoof(townSquare,.15,0xcfc4b7,bCourtHeight,6);
    for (const [px,pz,h,tint] of [[1372,608,3.6,0x829765],[1375,613,2.7,0x8b9054],
      [1373,660,3.2,0x9a8565],[1346,678,4.1,0x75885e],[1308,703,3.6,0x8e975e]]) {
      const [x,z]=mapPoint([px,pz]), y=ground(x,z)+.13;
      solid.ellipsoid(x,y,z,1.22,.19,.85,0x797863,1,9,3);
      solid.ellipsoid(x-.65,y+.18,z+.32,.47,.42,.35,0xaaa498,3,6,4);
      sapling(px,pz,y+.12,h,tint);
    }
    // B11 entrance paving divides around two planted islands on the way to
    // the diagonal street. The short side branch rejoins the eastern footway.
    const officeCourt=[[1541,641],[1550,635],[1572,654],[1588,639],[1596,649],[1574,671],
      [1555,678],[1530,653],[1522,644],[1526,636],[1530,635]].map(mapPoint);
    buildRoof(officeCourt,.14,0xc5c3b9,ground,6);
    for (const bed of [
      [[1549,642],[1555,646],[1554,649],[1548,654],[1545,654],[1540,649],[1541,646]],
      [[1566,654],[1570,657],[1570,660],[1563,668],[1559,669],[1554,665],[1554,662],[1561,655]],
    ]) {
      const lawn=bed.map(mapPoint);
      buildRoof(lawn,.20,0x77905c,ground,1);
      groundRibbon(lawn,.18,0xb4b3a4,3,true,.22);
    }
    for (const apron of [
      [[1419,577],[1437,557],[1478,543],[1479,605],[1435,605],[1427,617],[1425,601]],
      [[1404,687],[1426,666],[1456,703],[1435,730],[1392,738],[1391,731],[1411,707]],
    ]) buildRoof(apron.map(mapPoint),.14,0xd2c7b7,naturalGround,6);
    for (const [x,z,r] of [[1397,772,3.5],[1457,748,2.4],[1474,718,2.1]]) {
      const p=mapPoint([x,z]), y=ground(...p);
      solid.ellipsoid(p[0],y+.19,p[1],r,.21,r*.87,0x7c9163,1,16,4);
      tree(...p,3.4,"broad",y+.23);
    }
    const rockCourt=[[1502,726],[1512,716],[1534,694],[1540,700],[1508,732]].map(mapPoint);
    buildRoof(rockCourt,.19,0x817765,ground,6);
    for (let i=0;i<13;i++) {
      const u=i/12, v=Math.sin(i*2.7)*1.7;
      const [x,z]=mapPoint([1506+30*u+v,726-30*u+v]), y=ground(x,z);
      solid.ellipsoid(x,y+.42,z,.66+.35*(i%3),.63,.9,0xb5ab9a,3,6,4);
      if (i%3===0) solid.ellipsoid(x+1.1,y+.59,z,.98,.78,1.10,0x728358,5,7,4);
    }

    for (const b of bridges) {
      const rainbow = b.kind === "rainbow" || b.kind === "rainbowRamp";
      if (b===gApproach) continue; // Paved in one strip with the at-grade avenue to the gate.
      const road = b.kind === "avenue" || b.kind === "approach" || b===southStreet;
      const white = rainbow || road ? 0xf2f0e9 : b.kind === "timber" ? 0x915640 : 0xd6cbb4;
      const half = b.width/2, [u,v] = b.axis;
      const point = (t,s,y) => {
        const across=s+(b.offset ? b.offset(t) : 0);
        return [b.start[0]+u*t*b.run-v*across,y,b.start[1]+v*t*b.run+u*across];
      };
      const deck = (t,s,y = 0) => {
        const p=point(t,s,y);
        p[1]+=bridgeHeight(b,t,p[2]);
        return p;
      };
      const segments = Math.max(18,Math.ceil(b.length/2.5));
      for (const t of [0,1]) {
        const [x,y,z] = deck(t,0,-.42);
        solid.box(x,y,z,b.width+.54,.32,.94,white,3,Math.atan2(u,-v));
      }
      for (let i = 0; i < segments; i++) {
        const t = i/segments, next = (i+1)/segments;
        const strip=(left,right,h,color,material)=>solid.quad(deck(t,left,h),deck(next,left,h),deck(next,right,h),deck(t,right,h),color,material,up);
        if (road) {
          strip(-half,half,0,0x525358,0);
          for (const side of [-1,1]) {
            const curb=side*7*moonScale;
            strip(Math.min(curb,side*half),Math.max(curb,side*half),.12,0xd5d3c9,6);
            solid.quad(deck(t,curb),deck(next,curb),deck(next,curb,.12),deck(t,curb,.12),white,3);
            strip(side*.12-.043,side*.12+.043,.026,0xd4b06b,3);
            if (i%3===1) strip(curb*.5-.055,curb*.5+.055,.027,0xe7e3d8,3);
          }
        } else if (rainbow) {
          strip(-half,-half*.54,0,0xb7d4d6,4);
          strip(-half*.54,half*.54,0,0xc7b29f,6);
          strip(half*.54,half,0,0xb7d4d6,4);
        } else {
          strip(-half,half,0,b.kind==="timber" ? 0xab7153 : b.kind==="stone" ? 0xe0d5c5 : 0xa9a899,6);
        }
        if (b.kind==="stone" || road || rainbow)
          solid.quad(deck(t,half,-.72),deck(next,half,-.72),deck(next,-half,-.72),deck(t,-half,-.72),white,3,[0,-1,0]);
        for (const sign of [-1,1]) {
          const z = sign*half;
          if(b===moonBridge){
            const s=sign*(half-.20);
            virtualMarks.quad(deck(t,s-.15,.17),deck(next,s-.15,.17),deck(next,s+.15,.17),deck(t,s+.15,.17),0x0179bd,7,up);
            virtualMarks.beam(deck(t,z,1.055),deck(next,z,1.055),.075,0x0387c9,5,1,7);
            if(i%3!==2)virtualMarks.beam(deck(t,z,-.31),deck(next,z,-.31),.11,0x0287bb,4,1,7);
          }
          solid.quad(deck(t,z),deck(t,z,-.73),deck(next,z,-.73),deck(next,z),white,3);
          if(b===southStreet) continue;
          if(b===moonBridge && sign<0) {
            const [x,,depth]=deck((t+next)/2,z);
            if(distance([x,depth],gStairs[2].b)<4) continue;
          }
          if(b===moonApproach) {
            const [x,,depth]=deck(t,z);
            if(depth>railBankZ+.48*(x-streetX)+6 || sign<0 && next>.535 && t<.58) continue;
          }
          solid.beam(deck(t,z,.96),deck(next,z,.96),.08,white,4);
          solid.beam(deck(t,z,.43),deck(next,z,.43),.04,white,4);
          solid.beam(deck(t,z),deck(t,z,1),.059,white,4);
        }
      }

      // Sweep a rectangular steel plate along the local span. Broad faces stay legible from the deck.
      function boxRib(section,count,topColor,sideColor,bottomColor) {
        for (let i=0;i<count;i++) {
          const [a,b,c,d]=section(i/count), [e,f,g,h]=section((i+1)/count);
          solid.quad(a,b,f,e,topColor);
          solid.quad(b,c,g,f,sideColor);
          solid.quad(c,d,h,g,bottomColor);
          solid.quad(d,a,e,h,sideColor);
          if (!i) solid.quad(a,d,c,b,sideColor);
          if (i===count-1) solid.quad(e,f,g,h,sideColor);
        }
      }
      if (b.kind==="rainbow") {
        // Looking from D to G, one arch springs on the right and lands on the left.
        const rib=(t,s,h)=>deck(mix(.10,.94,t),mix(half+.65,-half-.65,t)+s,12.8*4*t*(1-t)+h);
        boxRib(t=>[rib(t,-.58,.82),rib(t,.58,.82),rib(t,.58,-.82),rib(t,-.58,-.82)],44,0xc6b9c7,0xa68ca3,0x786f80);
        for (let j=1;j<=12;j++) {
          const t=j/13, side=t<.5 ? half : -half;
          solid.beam(rib(t,0,-.82),deck(mix(.10,.94,t),side,.12),.047,0x727780,5);
        }
      }
      if (b.kind==="avenue") {
        // Paint one three-toed track on the crown, above the lane markings.
        const printPoint=([across,along])=>deck(.5+along/b.run,across,.12);
        const paintPad=(middle,outline)=>{
          const center=printPoint(middle),rim=outline.map(printPoint);
          for(let i=0;i<rim.length;i++) virtualMarks.tri(center,rim[i],rim[(i+1)%rim.length],0xffb548,0,up);
        };
        paintPad([0,-1.43],[[0,-2.9],[1.2,-2.55],[1.8,-1.55],[1.65,-.83],
          [.9,-.30],[0,-.53],[-.9,-.30],[-1.65,-.83],[-1.8,-1.55],[-1.2,-2.55]]);
        for(const toe of [-1,0,1]){
          const angle=toe*.71,cos=Math.cos(angle),sin=Math.sin(angle);
          const toePoint=([side,forward])=>[toe*1.55+side*cos+forward*sin,
            (toe===0?.52:-.12)-side*sin+forward*cos];
          paintPad(toePoint([0,1]),[[0,-.15],[.53,.13],[.68,.95],[.48,1.78],
            [0,2.3],[-.48,1.78],[-.68,.95],[-.53,.13]].map(toePoint));
          const claw=[[-.32,2.44],[.32,2.44],[toe*.19,3.42]].map(toePoint).map(printPoint);
          virtualMarks.tri(...claw,0xffe4aa,0,up);
        }

        // Article fig. 1: the 90 m arch passes through the deck. Its 24.9 m rise
        // starts at the springing, with about 13 m of the profile above the roadway.
        const span=t=>.5+(t-.5)*90*moonScale/b.length;
        const archHeight=t=>(13-24.9*(2*t-1)**2)*moonScale;
        const archSide=t=>half-.55-archHeight(t)/Math.tan(74*Math.PI/180);
        const rib=(t,s,h)=>point(span(t),s,moonCrownDeck+archHeight(t)+h);
        for (const sign of [-1,1]) {
          const side=t=>sign*archSide(t);
          boxRib(t=>{
            const w=.90*moonScale, h=(.76+.64*(2*t-1)**2)*moonScale;
            return [rib(t,side(t)-w,h),rib(t,side(t)+w,h),rib(t,side(t)+w,-h),rib(t,side(t)-w,-h)];
          },56,white,0xe2e3df,0xc9cdcc);
          // Trace the actual steel section, including the underside seen from the roadway.
          const archEdge=(t,edge,face)=>{
            const h=(.76+.64*(2*t-1)**2)*moonScale;
            return rib(t,side(t)+face*sign*.93*moonScale,edge*h);
          };
          for(let i=0;i<56;i++){
            for(const face of [-1,1])virtualMarks.quad(archEdge(i/56,.28,face),archEdge((i+1)/56,.28,face),
              archEdge((i+1)/56,.72,face),archEdge(i/56,.72,face),0x0174c7,7);
            virtualMarks.beam(archEdge(i/56,-1,-1),archEdge((i+1)/56,-1,-1),.12,0x059ccc,4,1,7);
          }
          for (let j=-4;j<=4;j++) {
            const t=.5+j*6/90;
            solid.beam(rib(t,side(t),-.52),deck(span(t),sign*(half-.55),.16),.052,0x7d8789,6);
          }
          // Tapered flanks continue the rib towards the edge girder at each bank.
          for (const end of [-1,1]) {
            const flank=(f,s,h)=>{
              const t=.5+end*mix(.23,.62,f);
              return deck(span(t),sign*mix(archSide(.73),half-.5,f)+s,
                archHeight(.73)*(1-f)**2+h);
            };
            boxRib(f=>[flank(f,-.44,.38),flank(f,.44,.38),flank(f,.44,-.38),flank(f,-.44,-.38)],18,white,0xdde0dc,0xc6cac8);
            // The waterline photo shows a curved haunch opening under each end of the girder.
            const knee=(f,s,h)=>{
              const along=.465-.16*f*(1-f)+.16*f*f;
              const y=mix(archHeight(.035),-.54,1-(1-f)**2);
              return deck(span(.5+end*along),sign*(half-.55-y/Math.tan(74*Math.PI/180))+s,y+h);
            };
            boxRib(f=>[knee(f,-.61,.43),knee(f,.61,.43),knee(f,.61,-.43),knee(f,-.61,-.43)],18,white,0xe0e1dc,0xc9ccc8);
          }
          // Paired serpentine plates meet the side arches and cross over the roadway.
          const brace=(f,s,h)=>{
            const t=mix(.27,.73,f);
            return rib(t,side(t)*Math.cos(3*Math.PI*f)+s,h);
          };
          boxRib(f=>[brace(f,-.50,.26),brace(f,.50,.26),brace(f,.50,-.26),brace(f,-.50,-.26)],54,white,0xd6dbd9,0xc6cbc9);
        }
      }
      if (b.kind==="stone") {
        // Long recessed planting beds divide the two straight footways in the aerial footage.
        for (const t of bedCenters) {
          const [x,y,z]=deck(t,0), yaw=Math.atan2(u,-v);
          solid.box(x,y+.04,z,bedWidth,.24,bedLength,0xc0b5a7,3,yaw);
          solid.box(x,y+.28,z,bedWidth-.26,.05,bedLength-.28,0x695f50,0,yaw);
          for (const offset of [-.26,0,.26]) {
            const [px,py,pz]=deck(t+offset*bedLength/b.length,0,.40);
            solid.ellipsoid(px,py,pz,.43,.28,.48,0x758255,5,7,4);
          }
        }
      }
      for (const sign of [-1,1]) {
        const z = sign*(half+.1);
        if (b.kind === "stone") {
          // Three branching arches over the water. The shore span is a clear soffit over the train.
          const first=.247, last=.871;
          for (let j=0;j<3;j++) {
            const rib=(f,h)=>{const t=mix(first,last,(j+f)/3);
              return point(t,z,.18+(bridgeHeight(b,t)-1.15)*Math.sin(Math.PI*f)**.68+h);};
            for (let i=0;i<16;i++) {
              const a=i/16,c=(i+1)/16;
              solid.beam(rib(a,0),rib(c,0),.35,white,6);
              solid.quad(rib(a,0),rib(c,0),rib(c,.56),rib(a,.56),0xc9baa1,3,[-v*sign,0,u*sign]);
            }
            for (const toward of [0,1]) {
              const from=toward===0 ? .15 : .85;
              const root=rib(from,.24), t=mix(first,last,(j+toward)/3), tip=deck(t,z,-.71);
              const at=(f)=>[mix(root[0],tip[0],f),mix(root[1],tip[1],Math.sin(f*Math.PI/2)),mix(root[2],tip[2],f)];
              for (let k=0;k<6;k++) solid.beam(at(k/6),at((k+1)/6),.32,white,6);
            }
          }
        } else if (b===moonApproach || b.kind==="rainbowRamp") {
          for (const t of [.45,.7]) solid.beam(point(t,z,1.2),deck(t,z,-.72),.46,white,6);
        } else if (!rainbow && !road) {
          for (const t of [.24,.76]) solid.beam(point(t,z,.08),deck(t,z,-.6),.34,white,5);
        }
      }
    }

    function pond(x,y,z,w,d) {
      solid.box(x,y-.18,z,w+.72,.19,d+.72,0x999784,3);
      solid.quad([x-w/2,y+.03,z-d/2],[x-w/2,y+.03,z+d/2],[x+w/2,y+.03,z+d/2],[x+w/2,y+.03,z-d/2],0x597168,19,up);
    }
    // The opening in the lawn lies between the gold and brick towers (01:39).
    // In the 01:32–01:39 pass the white hexagon sits on a continuous stone
    // apron. Tree islands separate the two approaches from the office fronts.
    const hexApron=[[728,354],[744,348],[773,349],[786,359],[794,378],[798,394],
      [793,406],[782,413],[762,415],[739,412],[727,404],[718,389],[717,373]].map(mapPoint);
    buildRoof(hexApron,.20,0xbcb7ad,ground,6);
    for(const [px,pz,rx,rz,angle] of [[724,378,3,7,-.25],[738,405,7,2.3,.38],
      [780,409,7,2.4,-.3],[792,383,2.9,8,.18],[758,351,9,2.5,-.08]]){
      const islandLoop=oval(px,pz,rx,rz,angle);
      buildRoof(islandLoop,.26,0x687044,ground,1);
      groundRibbon(islandLoop,.20,0x9a9b86,3,true,.30);
      for(const s of [-.45,.45]){
        const u=rx>rz?s*rx:0,v=rx>rz?0:s*rz;
        const x=px+u*Math.cos(angle)-v*Math.sin(angle),z=pz+u*Math.sin(angle)+v*Math.cos(angle);
        sapling(x,z,ground(...mapPoint([x,z]))+.28,4.4+.6*s,0x86804b);
      }
    }
    const urbanCourt=mapPoint([763,463]), courtBase=ground(...urbanCourt);
    const courtPoint=(t,r,h)=>[urbanCourt[0]+Math.cos(t)*r,courtBase+h,urbanCourt[1]+Math.sin(t)*r*.83];
    for (let i=0;i<48;i++) {
      const a=TAU*i/48, b=TAU*(i+1)/48;
      solid.tri([urbanCourt[0],courtBase+.07,urbanCourt[1]],courtPoint(a,5.8,.07),courtPoint(b,5.8,.07),0x817c73,6,up);
      solid.quad(courtPoint(a,8.8,.09),courtPoint(b,8.8,.09),courtPoint(b,11,.09),courtPoint(a,11,.09),0xc2bcae,6,up);
      if (i>=9 && i<16) continue;
      const h=.45+.62*Math.sin((i+8)*Math.PI/48)**2;
      solid.quad(courtPoint(a,5.6,.05),courtPoint(a,5.6,h),courtPoint(b,5.6,h),courtPoint(b,5.6,.05),0xcac7bb,3);
      solid.quad(courtPoint(a,5.6,h),courtPoint(a,6.6,h),courtPoint(b,6.6,h),courtPoint(b,5.6,h),0xe5dfd1,3,up);
      solid.quad(courtPoint(a,6.6,h),courtPoint(a,6.6,.05),courtPoint(b,6.6,.05),courtPoint(b,6.6,h),0xd9d4c8,3);
    }
    const cascade = [[209,676,8,1.75],[209,670,8.7,1.04],[209,664,10,.46],[209,658,12,.13]];
    function gardenTree(x,z,height,base=ground(x,z)) {
      if (!ringPlantingClear(x,z,base,height*.17)) return;
      if(town && inPixelTown(x,z)){
        cityTree(x,z,height,base,true);
        pixelTree(x,z,height,base);
        return;
      }
      cityTree(x,z,height,base);
    }
    // The creek close-up at 02:35 shows pale, angular boulders in clusters
    // between dark water and islands of clipped green and russet shrubs.
    function brookRock(x,y,z,r,phase) {
      const stone=[0xc2b9a7,0xae9787,0xb8ab97,0x998f82][phase%4];
      const point=(j,cap)=>{
        const angle=TAU*j/7+phase*.82;
        const spread=r*(1+.17*Math.sin(3*angle+phase))*(cap ? .67 : 1);
        return [x+1.23*spread*Math.cos(angle),y+r*(cap ? .61+.15*Math.cos(angle+.6) : -.22),
          z+spread*Math.sin(angle)+(cap ? r*.12 : 0)];
      };
      const peak=[x-r*.13,y+r*.86,z+r*.18];
      for(let j=0;j<7;j++){
        const next=(j+1)%7;
        solid.quad(point(j,false),point(j,true),point(next,true),point(next,false),stone,20);
        solid.tri(point(j,true),peak,point(next,true),stone,20);
      }
    }
    {
      const {height,outline,pond,bridge,walks,point}=tunnelGarden;
      buildRoof(outline,height,0x87955d,null,1,pond);
      buildRoof(pond,height-.24,0x53717d,null,19);
      for (const [i,a] of pond.entries()) {
        const b=pond[(i+1)%pond.length];
        solid.quad(top(a,height),top(b,height),top(b,height-.26),top(a,height-.26),0x756f59,3);
        if (edgeDistance(...a,...bridge)>1.8 && i%3!==1) {
          brookRock(...top(a,height-.14),.53+.12*(i%4),i);
        }
      }
      for(const [a,b,c] of tunnelBanks) solid.tri(a,b,c,0x83945f,1);
      for(const line of walks) groundRibbon(line,2.15,0xd5b273,20,false,.035,()=>height);
      // The narrow red crossing spans the rock-lined outlet between the two paths.
      const span=distance(...bridge), [a,b]=bridge;
      const nx=(a[1]-b[1])/span, nz=(b[0]-a[0])/span;
      groundRibbon(bridge,1.98,0xb78565,6,false,.12,()=>height);
      for (const side of [-1,1]) {
        const post=(p,h)=>[p[0]+nx*side*.97,height+h,p[1]+nz*side*.97];
        solid.beam(post(a,.78),post(b,.78),.075,0x9f5241,4);
        for (const t of [0,.33,.67,1]) {
          const p=a.map((v,k)=>mix(v,b[k],t));
          solid.beam(post(p,.07),post(p,.80),.062,0xac634c,4);
        }
      }
      for (const [t,s,h] of [[.24,-2.9,3.2],[.34,-25.6,3.8],[.62,3,4.1],[.73,1.8,3.3],[.79,-19.2,2.9]]) {
        const [x,z]=point(t,s);
        tree(x,z,h,"broad",height);
      }
    }
    for (let i=1;i<brookBanks.length;i++) {
      const [a,b]=brookBanks[i-1], [c,d]=brookBanks[i];
      const wet=p=>top(p,ground(...p)+.12);
      solid.quad(wet(a),wet(b),wet(d),wet(c),0x586b60,19,up);
      for (const [side,bank] of brookBanks[i].entries()) {
        const [cx,cz]=brookCourse[i].p, [x,z]=bank;
        // Irregular continuous beds flank the stream. Path slabs and crossing
        // decks sit above this low ground cover and stay clear for walkers.
        const outer=(row)=>{
          const s=brookBanks[row][side], p=brookCourse[row].p;
          const extent=1.1+2.6*(.5+.5*Math.sin(row*.48+side*2.4))**2;
          const scale=extent/(distance(s,p)||1);
          return [s[0]+(s[0]-p[0])*scale,s[1]+(s[1]-p[1])*scale];
        };
        const turf=p=>top(p,ground(...p)+.07);
        solid.quad(turf(brookBanks[i-1][side]),turf(outer(i-1)),turf(outer(i)),turf(bank),0x78684e,1,up);
        if (crossingBrook(x,z) || bridgeAt(x,z,.5) || ringAt(x,z,.65)) continue;
        const radius=.66+.39*Math.sin(i*1.8+side), y=ground(x,z);
        const phase=i*3+side;
        if (phase%7<5) {
          brookRock(x,y+.06,z,radius,phase);
          if(phase%3===0) brookRock(mix(x,cx,.17),y+.07,mix(z,cz,.17),radius*.54,phase+1);
        }
        const bx=x+(x-cx)*.44, bz=z+(z-cz)*.44;
        if (!crossingBrook(bx,bz) && !ringAt(bx,bz,.85) && Math.sin(i*.85+side*4)>-.52) {
          const spread=.65+.65*(.5+.5*Math.cos(i*1.23+side*2));
          solid.ellipsoid(bx,ground(bx,bz)+.28,bz,spread*1.45,spread*.68,spread*1.28,i%2 ? 0x688357 : 0x476746,5,7,4);
          const prev=brookBanks[i-1][side], mx=(prev[0]+bx)/2, mz=(prev[1]+bz)/2;
          if (!crossingBrook(mx,mz) && !ringAt(mx,mz,.84)) solid.ellipsoid(mx,ground(mx,mz)+.23,mz,.84,.48,1.18,
            phase%8<3 ? 0x764b43 : phase%3 ? 0x83935e : 0xa4826e,5,7,4);
        }
      }
    }
    for (const [px,pz,h] of [[229,701,4.3],[214,735,4.8],[203,728,4],[199,740,3.9],[180,752,4.6],
      [177,768,4.2],[161,767,5],[145,773,3.7],[125,786,4.9],[139,812,4.1],[117,817,4.5]]) {
      const [x,z]=mapPoint([px,pz]);
      if (!crossingBrook(x,z) && !buildingAt(x,z,1.5) && !inside([x,z],brookOutline)) tree(x,z,h);
    }
    for(const [px,pz,h] of [[171,752,6.1],[189,734,6.7],[204,747,7.2],[176,773,6.5],[149,792,6.3]]){
      const [x,z]=mapPoint([px,pz]);
      if(!buildingAt(x,z,1.6) && !crossingBrook(x,z) && !inside([x,z],brookOutline)) gardenTree(x,z,h);
    }
    for (const [k,[px,pz,width,rise]] of cascade.entries()) {
      const [x,z] = mapPoint([px,pz]), y=ground(x,z)+rise, depth=5.16;
      solid.box(x,ground(x,z)-.5,z,width+.8,rise+.5,depth,0x928776,3);
      pond(x,y,z,width,depth);
      for (const side of [-1,1]) {
        const bank=x+side*(width/2+.45);
        solid.box(bank,y-.12,z,.64,.39,depth+.4,0xb4a993,3);
        solid.ellipsoid(bank+side*.8,y-.18,z+.7,1.15,.68,1.28,0x7c8767,3,7,4);
        for (let j=0;j<4;j++) {
          const bx=bank+side*(.46+(j%2)*.58), bz=z-1.95+j*1.18;
          solid.ellipsoid(bx,y+.02,bz,.78,.50+.16*(j%2),.93,0x587459,5,8,4);
          solid.ellipsoid(bx+side*.58,y+.18,bz+.28,.61,.46,.69,0x74915d,5,7,4);
        }
      }
      const lip=z-depth/2;
      if (k+1<cascade.length) {
        const next=cascade[k+1], lower=ground(...mapPoint(next)) + next[3]+.06;
        for (let i=0;i<18;i++) {
          const a=x+width*(i/18-.49), b=a+width*.98/18;
          const crest=u=>[u,y+.038,lip+.02], toe=u=>[u,lower,lip-.27-.06*Math.cos(u*2.3)];
          const knee=u=>[u,y-(y-lower)*.19,lip-.16];
          solid.quad(crest(a),crest(b),knee(b),knee(a),0x91aaa1,0);
          solid.quad(knee(a),knee(b),toe(b),toe(a),i%4 ? 0x97b2aa : 0xb3c6bd,0,[0,0,-1]);
          if (i%3===0) solid.ellipsoid(a,lower+.012,lip-.39,.42,.05,.23,0xc7d3c8,0,7,3);
        }
      }
    }
    for (const [x,z,h] of [[191,656,6],[200,648,5.5],[225,665,5],[230,658,4.5],[218,651,4.6]]) {
      tree(...mapPoint([x,z]),h);
    }
    // Planted tongues run down either side of the stepped water court. Their
    // wider lower ends frame the pool and leave the central approach open.
    for(const [side,loop] of [[-1,[[202,677],[201,675],[201,670],[199,667],[195,664],[193,660],[194,655],[198,652],
      [201,653],[202,658],[203,663],[204,672]]],[1,[[216,678],[219,674],[224,671],[228,667],[229,661],[226,656],
      [221,653],[216,654],[216,657],[218,661],[218,668],[215,674]]]]){
      const boundary=gardenCurve([...loop,loop[0]]).slice(0,-1).map(mapPoint);
      buildRoof(boundary,.15,0x756c49,ground,1);
      for(let i=0;i<6;i++){
        const [x,z]=mapPoint([209+side*(8.8+1.9*Math.cos(i*.9)),656+i*2.9]);
        solid.ellipsoid(x,ground(x,z)+.24,z,.78+i%3*.23,.48,1.13,i%3 ? 0x596c43 : 0x854b46,5,9,5);
      }
    }
    buildRoof(fCourt,.008,0x829560,ground,1,[],2);
    {
      const {point,shoulder,bankY,ux,uz,nx,nz,halfRun,wall,opening,outerEdge,innerEdge,floor,ceiling,crest}=fRailTunnel;
      // The strips meet the two portal faces, leaving the original rail bed open below.
      const bands=[outerEdge,-wall,wall,innerEdge];
      const roofStops=Array.from({length:17},(_,i)=>i/8-1);
      const bankStops=[-2,-1.8,-1.6,-1.4,-1.2,...roofStops,1.2,1.4,1.6,1.8,2];
      for (let i=1;i<bands.length;i++) {
        const a=bands[i-1], b=bands[i], rows=Math.ceil((b-a)/1.2), stops=i===2 ? roofStops : bankStops;
        function bank(side,t) {
          const {shift,spread}=shoulder(side);
          const run=shift+Math.sign(t)*(halfRun*Math.min(1,Math.abs(t))+spread*Math.max(0,Math.abs(t)-1));
          const p=point(run,side,0);
          p[1]=bankY(run,side,p[0],p[2])+.025;
          return p;
        }
        for (let row=0;row<rows;row++) {
          const s0=mix(a,b,row/rows), s1=mix(a,b,(row+1)/rows);
          for (let col=1;col<stops.length;col++) {
            const t0=stops[col-1], t1=stops[col];
            const corners=[bank(s0,t0),bank(s1,t0),bank(s1,t1),bank(s0,t1)];
            if (corners.some(([x,y,z])=>y>fTownGround(x,z)+.035))
              solid.quad(...corners,0x829560,1,up);
          }
        }
      }
      solid.quad(point(-halfRun,-opening,ceiling),point(-halfRun,opening,ceiling),
        point(halfRun,opening,ceiling),point(halfRun,-opening,ceiling),0x69685e,3,[0,-1,0]);
      for (const sign of [-1,1]) {
        const edge=sign*opening, rim=sign*wall;
        solid.quad(point(-halfRun,edge,floor),point(halfRun,edge,floor),
          point(halfRun,edge,ceiling),point(-halfRun,edge,ceiling),0x807d71,3,[-sign*nx,0,-sign*nz]);
        for (const end of [-halfRun,halfRun]) {
          const face=Math.sign(end), normal=[ux*face,0,uz*face];
          solid.quad(point(end,edge,floor-.08),point(end,rim,floor-.08),
            point(end,rim,ceiling),point(end,edge,ceiling),0xc7bdab,3,normal);
        }
        const end=sign*halfRun;
        solid.quad(point(end,-wall,ceiling),point(end,wall,ceiling),
          point(end,wall,crest+.025),point(end,-wall,crest+.025),0xd4cab9,3,[ux*sign,0,uz*sign]);
      }
    }
    const stationSquare=[[179,428],[189,420],[237,420],[239,441],[267,442],[254,456],
      [205,458],[196,480],[179,478]].map(mapPoint);
    const lakeSquare=[[288,442],[370,442],[370,457],[347,457],[334,468],[332,482],
      [321,487],[299,465],[274,488],[261,478]].map(mapPoint);
    const townPaving=[[181,428],[188,383],[244,339],[290,333],[366,333],[445,341],
      [447,379],[440,394],[378,401],[369,408],[369,441],[344,455],[328,469],
      [309,487],[290,500],[232,500],[197,488],[179,478],[179,428]].map(mapPoint);
    buildRoof(townPaving,.045,0xc8beae,ground,6);
    groundRibbon([[116,447],[146,447]].map(mapPoint),5.2,0xd4c9bb,6,false,.14);
    for (const plaza of [stationSquare,lakeSquare]) buildRoof(plaza,.075,0xd4c9bb,ground,6);
    // Two flights, a clipped median and stepped planting beds in Arcplus photos 20–21.
    const halfStair=towerWidth*.48;
    const treadPoint=(run,side,y)=>top(stairPoint(run,side),y);
    solid.quad(treadPoint(stairRun,-halfStair,stairBase),treadPoint(stairRun,halfStair,stairBase),
      treadPoint(stairRun+1.6,halfStair,stairBase),treadPoint(stairRun+1.6,-halfStair,stairBase),0xd6ccbb,3,up);
    for (let i=0;i<stairCount;i++) {
      const a=i*stairRun/stairCount,b=(i+1)*stairRun/stairCount, y=harborTread(i), low=harborTread(i+1);
      solid.quad(treadPoint(a,-halfStair,y),treadPoint(a,halfStair,y),treadPoint(b,halfStair,y),treadPoint(b,-halfStair,y),0xe3d9c8,3,up);
      solid.quad(treadPoint(b,-halfStair,y),treadPoint(b,halfStair,y),treadPoint(b,halfStair,low),treadPoint(b,-halfStair,low),0xbfb6a6,3);
      for (const s of [-halfStair,halfStair]) {
        solid.quad(treadPoint(a,s,stairBase-.2),treadPoint(a,s,y),treadPoint(b,s,y),treadPoint(b,s,stairBase-.2),0xc8bead,3);
      }
      const [mx,mz]=stairPoint((a+b)/2,0);
      solid.ellipsoid(mx,y+.20,mz,.60,.43,.64,0x758445,5,9,5);
      if (i%3===0) for (const sign of [-1,1]) {
        const [px,pz]=stairPoint(a+1,sign*(halfStair-1.7)), yaw=Math.atan2(stairAxis[1],stairAxis[0]);
        solid.box(px,y-.49,pz,2.45,.68,2.85,0xd4ccbc,3,yaw);
        solid.box(px,y+.19,pz,2.17,.09,2.56,0x78815b,1,yaw);
        solid.ellipsoid(px,y+.48,pz,.89,.42,.80,0x627344,5,10,5);
        if (i===3 || i===9) {
          if(onTree) { onTree(px,y+.3,pz,1.76); continue; }
          const endTree=solid.beginTree(px,pz);
          solid.beam([px,y+.3,pz],[px+.12,y+1.82,pz],.065,0x786955,6,.66);
          solid.ellipsoid(px+.12,y+1.73,pz,.72,.33,.72,0x567145,5,11,5);
          endTree?.();
        }
      }
    }
    // At 00:53 the white folded roof stands inside a landscaped point. A
    // narrower loop follows the grass shore past F4 and F7 across the inlet.
    const fLawn=(loop,tint)=>buildRoof(loop.map(mapPoint),.25,tint,ground,1);
    fLawn([[377,442],[391,443],[401,441],[412,442],[421,445],[429,442],
      [440,435],[450,426],[456,422],[458,425],[448,435],[434,445],[426,448],[379,448]],0x85945d);
    fLawn([[371,400],[391,396],[414,396],[431,393],[444,389],[454,393],
      [452,399],[443,402],[428,403],[411,400],[395,403],[374,405]],0x82915a);
    fLawn([[449,407],[458,403],[463,403],[467,406],[463,415],[459,420],[454,420],[456,415]],0x869460);
    // Opposite views of the same polished, open metal sculpture (photos 22–23).
    const [artX,artZ]=mapPoint([458,413]), artY=ground(artX,artZ)+.26;
    solid.ellipsoid(artX,artY+.10,artZ,.65,.27,.52,0x393d3e,16,16,6);
    for (let band=0;band<6;band++) {
      const radius=.59+.10*band, yaw=band*.36;
      const metal=(t,inner)=>{
        const u=radius*Math.cos(t)*(inner ? .79 : 1), v=.52*Math.sin(t)*(inner ? .73 : 1);
        return [artX+Math.cos(yaw)*u-Math.sin(yaw)*v+.07*band,
          artY+.47+.24*band+.49*u+.21*v+(inner ? .13 : 0),artZ+Math.sin(yaw)*u+Math.cos(yaw)*v];
      };
      for (let j=0;j<24;j++) {
        const a=j*TAU/24,b=(j+1)*TAU/24;
        solid.quad(metal(a,false),metal(a,true),metal(b,true),metal(b,false),0xd7dddf,16);
      }
    }
    for(const [px,pz,h] of [[379,445,3.8],[406,443,3.1],[435,442,4.2],[448,432,4.8],
      [458,410,4.2],[444,397,4.8],[416,399,3.8],[381,402,3.9],[332,484,4.8],
      [337,497,5.2],[352,514,4.8],[367,531,5.5],[383,546,4.7],[384,557,5.1],[368,568,4.6],
      [307,512,4.7],[286,517,5.3],[308,537,5.6],[323,549,4.5],[345,577,4.8]]){
      const [x,z]=mapPoint([px,pz]);
      if (!buildingAt(x,z,1.15) && !isWater([x,z])) gardenTree(x,z,h);
    }
    for (const [px,pz,rx,rz] of [[188,436,2.6,2],[196,451,3,2.2],[210,431,2.8,2.1],[219,448,3.2,2.2],[231,437,2.6,2]]) {
      const [x,z]=mapPoint([px,pz]), y=ground(x,z)+.26;
      solid.ellipsoid(x,y,z,rx,.11,rz,0x708349,1,14,4);
      tree(x,z,4.4,"broad",y);
    }
    // The paths divide the lakeside lawn into six beds, following the oblique street.
    for (let row=0;row<2;row++) for (let col=0;col<3;col++) {
      const lawn=[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>{
        const t=row+v*.89, s=col+u*.89;
        return mapPoint([297+s*8.1+t*4.4,449+t*7.1+s*.25]);
      });
      buildRoof(lawn,.20,0x72834e,ground,1);
    }
    const towerCenter=mapPoint([641,732]);
    const universityCourt=[[608,711],[630,697],[665,702],[700,710],[735,704],[788,704],[815,715],
      [818,744],[800,757],[763,767],[719,773],[671,771],[637,763],[616,751],[605,733]].map(mapPoint);
    const courtY=ground(...towerCenter);
    const realCourt=town?.real || solid;
    buildRoof(universityCourt,courtY+.09,0x788054,null,1,[],3,realCourt);
    if(town) buildRoof(universityCourt,courtY+.09,SakuraTownArt.colors.grass,null,springMatte,[],3,town.spring);
    for (const [x,z,rx,rz,angle] of [
      [641,732,18.7,18.7,0],[672,703,15,6,-.2],[666,747,8,5,.45],
      [701,765,19,6,.04],[731,752,12,4,-.12],[751,716,8,5,.75],[784,729,25,17,-.11],
    ]) {
      const bed=oval(x,z,rx,rz,angle);
      buildRoof(bed,courtY+.12,0x799358,null,1,[],3,realCourt);
      if(town) buildRoof(bed,courtY+.12,SakuraTownArt.colors.moss,null,springMatte,[],3,town.spring);
    }
    const courtTrees=[[621,731,4],[625,741,3.5],[663,732,4.1],[672,750,3.9],[691,749,4.8],
      [720,747,5],[742,719,4.2],[757,737,4.8],[761,716,3.8],[801,739,5],[805,726,4.9]];
    for(const [px,pz,h] of courtTrees) {
      const [x,z]=mapPoint([px,pz]);
      if(!buildingAt(x,z,1.2)) sapling(px,pz,courtY+.14,h,0x828349,!!town);
    }
    if(town) sakuraLayout().dress(town.spring);
    if(town){
      InkTown.willows(town.ink,mapPoint,ground);
      InkTown.pines(town.ink,mapPoint,ground);
      InkTown.skiff(town.ink,mapPoint);
    }
    // The small round feature between the tower and the red hall has a pale rim.
    for (const [r,h,color] of [[4.7,.13,0xb5b3ac],[4.15,.19,0xede8db],[3.53,.20,0x576771]]) {
      buildRoof(oval(688,753,r,r,0),courtY+h,color);
    }
    const hallApron=oval(545,686,26,12,-1.10);
    buildRoof(hallApron,.12,0xc6c3bb,hallGardenHeight,6);
    buildRoof(oval(538,682,14.5,3.8,-1.10),.18,0x839858,hallGardenHeight,1);
    fountainCourt.build(solid,solid,town?.cyber);
    if(town){
      for(const lot of districtBuildings)if(lot.zone==="C"){
        buildingPart(lot);
        CyberDistrict.skyline(town.cyber,lot,mapPoint,town.real);
      }
      buildingPart(null);
      CyberDistrict.waterfront(town.cyber,mapPoint,ground);
      CyberDistrict.projector(town.cyber,squareCenter,fountainLevel);
      CyberDistrict.skywalk(town.cyber,mapPoint([1049,742.6]),mapPoint([1049,769.4]),fountainLevel+8.4,0x25d6e2);
    }
    stationEntrance.build(solid);
    // Stone forecourt at the stair foot, across the track to the projecting quay.
    const quayCourt=[[982,698],[988,686],[992,684],[1006,685],[1008,700],[1002,703],[994,705]].map(mapPoint);
    buildRoof(quayCourt,.12,0xc9bfb3,naturalGround,6);
    buildRoof([[-7.5,-7.9],[51.5,-7.9],[51.5,1.65],[-7.5,1.65]]
      .map(([t,s])=>mapPoint(CampusPlan.c6Point(t,s))),.15,0xbdb7aa,naturalGround,6);
    // The aerial shows a paved upper forecourt with planted islands behind C6.
    const upperCourt=[[905.5,706],[928,712],[945,719],[958,727],[967,737],[959,746],
      [946,748],[923,743],[905.5,732]].map(mapPoint);
    buildRoof(upperCourt,.10,0xcfc5b8,ground,6,[],1);
    for(const [px,pz,rx,rz] of [[922,717,4.5,2.1],[929,732,8,3],[946,738,4.5,2.2]]) {
      const bed=Array.from({length:28},(_,i)=>{
        const a=i*TAU/28;
        return mapPoint([px+rx*Math.cos(a),pz+rz*Math.sin(a)]);
      });
      buildRoof(bed,.13,0x7f905e,ground,1);
      const [x,z]=mapPoint([px,pz]);
      gardenTree(x,z,3.1,ground(x,z)+.12);
    }
    for(const {point,height,length,width,count} of waterfrontFlights) {
      const half=width/2;
      for(let i=0;i<=count;i++) {
        const a=i ? length*i/count : -.45,b=i===count ? length+1.15 : length*(i+1)/count;
        const y=height(i);
        solid.quad(point(a,-half,y),point(b,-half,y),point(b,half,y),point(a,half,y),0xd6cabe,6,up);
        if(i) solid.quad(point(a,-half,height(i-1)),point(a,half,height(i-1)),point(a,half,y),point(a,-half,y),0xb4a79c,3);
        for(const side of [-half,half]) {
          const p=point(a,side,y),q=point(b,side,y);
          solid.quad(p,q,[q[0],naturalGround(q[0],q[2])-.05,q[2]],[p[0],naturalGround(p[0],p[2])-.05,p[2]],0xbaafa2,3);
        }
      }
      for(const side of [-half+.12,half-.12]) {
        const n=Math.ceil(length/2.4);
        for(let i=0;i<=n;i++){
          const t=length*i/n,y=height(count*i/n);
          solid.beam(point(t,side,y-.16),point(t,side,y+.87),.045,0x978c7b,6);
        }
        solid.beam(point(0,side,height(0)+.87),point(length,side,height(count)+.87),.065,0x978c7b,8);
      }
    }
    for(const line of [
      [[1196,715],[1151,714],[1151,702],[1127,702],[1124,704],[1106,704],[1103,706],[1084,706],[1084,719],[1023,719],[1023,706],[1002,700],[994.8,699]],
    ]) groundRibbon(line.map(mapPoint),2.7,0xcbbfaf,6,false,.085);

    for (const [px,pz] of [[952,743],[958,736],[984,775],[991,769]]) {
      const [x,z]=mapPoint([px,pz]);
      if (!buildingAt(x,z,1.2)) tree(x,z,3.8,"broad");
    }
    for (const [px,pz] of [[1044,754],[1067,766],[1089,754],[1130,754],[1154,766],[1181,754]]) {
      const [x,z]=mapPoint([px,pz]),y=ground(x,z);
      solid.box(x,y,z,4.15,.27,1.86,0xbeb39e,3);
      solid.box(x,y+.27,z,3.84,.08,1.56,0x716954,3);
      tree(x+.65,z,4.4,"broad",y+.32);
      solid.ellipsoid(x-.94,y+.48,z,.70,.38,.64,0x718261,5,8,4);
      bench(x-3.25,z,pz<760 ? 0 : Math.PI);
    }

    if(town){
      const {pixel}=town, stone=[0x747773,0x858783,0x96988f,0x797e79,0xadb0a6];
      for(const [index,{center:[cx,cz],halfCols,halfRows,steps}] of minePeaks.entries()){
        const base=ground(cx,cz)-.46, size=mineBlockSize;
        for(let row=-halfRows;row<=halfRows;row++){
          for(let col=-halfCols;col<=halfCols;col++){
            const x=cx+col*size,z=cz+row*size;
            const rise=Math.max(1,steps-Math.floor(Math.max(Math.abs(col)*1.32,Math.abs(row)*1.68)
              + Math.abs(col+row)*.41)-Math.abs((col*5+row*3+index)%2));
            const tone=stone[Math.abs((col*17+row*33)%stone.length)];
            pixel.box(x,base,z,size,rise*.73,size,tone,3);
            const cap=rise>steps-2 ? 0xd5d6ca : rise<steps-3 ? 0x729745 : tone;
            pixel.box(x,base+rise*.73,z,size,.20,size,cap,3);
            if((col+row*2)%5===0 && rise>1)
              pixel.box(x-.18,base+rise*.38,z+size/2+.015,.25,.25,.045,0x564f46,3);
          }
        }
      }
      // A short siding and minecart sit on the far side of the ore sample.
      const [x,z]=mapPoint([305,775]), y=ground(x,z);
      for(let i=-5;i<=5;i++)pixel.box(x,y+.02,z+i*.60,1.31,.12,.28,0x775236,3);
      for(const side of [-1,1])pixel.box(x+side*.45,y+.14,z,.12,.09,6.6,0xa7ada6,3);
      pixel.box(x,y+.22,z-1,1.12,.23,1.46,0x535952,3);
      for(const side of [-1,1]){
        pixel.box(x+side*.56,y+.45,z-1,.18,.64,1.46,0x817e73,3);
        pixel.box(x,y+.45,z-1+side*.66,.94,.64,.17,0x949085,3);
      }
    }

    // A voxel ore outcrop and a planted pick mark the trail at the E summit.
    {
      const [x,z]=minePosition, y=ground(x,z);
      virtualMarks.box(x,y-.15,z,1.35,1.33,1.23,0x646971,20);
      virtualMarks.box(x-.91,y-.13,z+.18,.62,.76,.78,0x838788,20);
      for(const [u,h] of [[-.38,.29],[-.14,.49],[.25,.76],[.39,.54]])
        virtualMarks.box(x+u,y+h,z+.62,.21,.18,.036,0xefbc48,3);
      virtualMarks.beam([x-.27,y+1.06,z],[x+.48,y+2.18,z],.083,0x946538,3);
      virtualMarks.beam([x-.02,y+2.34,z],[x+.49,y+2.16,z],.12,0xa8bdba,6);
      virtualMarks.beam([x+.49,y+2.16,z],[x+.82,y+1.79,z],.095,0x829697,6);
    }

    for(const {id} of gameTables) {
      const [x,z]=tablePositions[id], floor=surface(x,z);
      const box=(u,h,v,w,height,d,color,yaw=0)=>solid.box(x+u,floor+h,z+v,w,height,d,color,3,yaw);
      const wood=0x7c5038, stone=0xc9bda4;
      box(0,-.18,0,.82,.98,.62,stone);
      box(0,.80,0,2.15,.15,1.72,wood);
      for(const side of [-1,1]) {
        box(side*1.59,-.18,0,.35,.61,.75,stone);
        box(side*1.59,.43,0,.54,.12,1.15,wood);
      }
      box(0,.95,0,2.02,.035,1.59,0x225e51);
      for(let col=0;col<10;col++) {
        const u=(col-4.5)*.182;
        for(let row=0;row<3;row++)
          box(u,.986+row*.009,-.22+row*.085,.158,.008,.25,row===2?0xf9eed8:0x39466d);
        box(u,1.012,-.05,.040,.005,.040,0x383937,Math.PI/4);
      }
      box(-.72,.986,.47,.27,.045,.36,0xe9d5b4);
      box(-.72,1.031,.47,.245,.005,.335,0x505986);
    }

    const stationLetters = {
      A: [[[0,0],[.5,1],[1,0]],[[.2,.40],[.8,.40]]],
      B: [[[0,0],[0,1],[.74,1],[1,.76],[.74,.52],[0,.52]],[[.74,.52],[1,.26],[.74,0],[0,0]]],
      C: [[[1,.92],[.73,1],[.23,1],[0,.8],[0,.2],[.23,0],[.73,0],[1,.08]]],
      D: [[[0,0],[0,1],[.68,1],[1,.77],[1,.23],[.68,0],[0,0]]],
      E: [[[1,1],[0,1],[0,0],[1,0]],[[0,.52],[.78,.52]]],
      F: [[[1,1],[0,1],[0,0]],[[0,.52],[.78,.52]]],
      G: [[[1,.92],[.73,1],[.23,1],[0,.8],[0,.2],[.23,0],[.73,0],[1,.2],[1,.49],[.58,.49]]],
      H: [[[0,0],[0,1]],[[1,0],[1,1]],[[0,.5],[1,.5]]],
    };
    function districtSign(px,pz,yaw,mesh=solid) {
      const [x,z]=mapPoint([px,pz]), y=ground(x,z);
      mesh.box(x,y,z,1.13,2.35,.23,0x365556,3,yaw);
      const pt=(u,h,d)=>[x+Math.cos(yaw)*u-Math.sin(yaw)*d,y+h,z+Math.sin(yaw)*u+Math.cos(yaw)*d];
      for (const sign of [-1,1]) {
        const glyph=([u,v])=>pt(sign*(u-.5)*.45,1.57+v*.46,sign*.14);
        for (const stroke of stationLetters.C) {
          for (let i=1;i<stroke.length;i++) mesh.beam(glyph(stroke[i-1]),glyph(stroke[i]),.035,0xf2e3c4,5);
        }
        mesh.quad(pt(-.38,1.36,.14*sign),pt(.38,1.36,.14*sign),pt(.38,1.39,.14*sign),pt(-.38,1.39,.14*sign),0xdcbb7d,3);
      }
    }
    districtSign(984,750,-.65,town?.real);
    districtSign(959,685,.61);

    function centralStation() {
      const {start,end,edge,level,back,bays,hall,hallLeft,hallRight,point,yaw}=centralPlatform;
      const cream=0xeee7da, bronze=0x997258, charcoal=0x242c30, ceiling=4.85, lakeSide=-2.45;
      const box=(t,s,h,w,height,length,color,mat=16)=>{
        const [x,y,z]=point(t,s,h);
        solid.box(x,y,z,w,height,length,color,mat,yaw);
      };
      const rail=(a,b,r,color,material=16)=>solid.beam(point(...a),point(...b),r,color,8,1,material);
      const skin=(a,b,c,d,color,mat=16,n)=>solid.quad(point(...a),point(...b),point(...c),point(...d),color,mat,n);
      // Carry the white wing down to the quay on columns outside the train
      // envelope. Frame both mouths while leaving the view along the rails open.
      const railWing=CampusPlan.cityWings.C6[1][3].map(mapPoint);
      for(const [a,b,bays] of [[railWing[0],railWing[1],6],[railWing[3],railWing[2],1]]) {
        for(let i=0;i<=bays;i++) {
          const x=mix(a[0],b[0],i/bays),z=mix(a[1],b[1],i/bays);
          const foot=naturalGround(x,z);
          solid.box(x,foot,z,.76,fountainLevel-foot+.08,.76,0xe6dfd1,3,CampusPlan.c1Bearing);
        }
      }
      const {approach,approachFloor}=centralPlatform;
      groundRibbon(approach,3.7,0xc7bcaa,6,false,.012,(x,z)=>approachFloor(x,z,.4) ?? ground(x,z));
      // Keep the sculpture at the outdoor stair foot as the tracks turn into C6.
      const [statueX,statueZ]=mapPoint([990.8,700.8]);
      const pedestal=ground(statueX,statueZ);
      const figure=(u,v,h)=>[statueX-u, pedestal+h, statueZ+v];
      const metal=0xa9a598;
      const limb=(joints,radii)=>joints.slice(1).forEach((b,i)=>
        solid.beam(figure(...joints[i]),figure(...b),radii[i],metal,8));
      solid.beam(figure(0,0,0),figure(0,0,.42),.34,0x4d4d49,12);
      limb([[0,0,.44],[.04,0,.90],[-.06,.04,1.31]],[.08,.11]);
      limb([[-.06,.12,1.31],[-.28,.23,1.02],[-.37,.21,.76]],[.11,.075]);
      solid.ellipsoid(...figure(-.01,.04,1.54),.17,.32,.21,metal,14,10,7);
      solid.ellipsoid(...figure(.04,.03,1.98),.13,.17,.13,metal,14,10,7);
      limb([[.01,.20,1.74],[.09,.27,2.03],[.14,.32,2.29]],[.07,.055]);
      limb([[0,-.13,1.76],[.13,-.20,1.70],[.20,.02,1.93]],[.075,.055]);
      solid.ellipsoid(...figure(.14,.32,2.43),.145,.145,.145,0x8bd957,0,14,9);
      for(const [px,pz,h] of [[989,705,4.4],[985.5,710.5,5.3]]) {
        const [x,z]=mapPoint([px,pz]);
        cityTree(x,z,h,ground(x,z));
      }
      // The station-end photo shows flush concrete between the two running grooves.
      skin([start,lakeSide,.211],[end,lakeSide,.211],[end,edge,.211],[start,edge,.211],0xbdb9af,0,up);
      for(const s of [-.97,.97]) box((start+end)/2,s,.214,.22,.009,end-start,0x514e49,14);
      for (let bay=0;bay<bays.length-1;bay++) {
        const a=bays[bay],b=bays[bay+1],pitch=b-a,m=(a+b)/2;
        const rearA=back, rearB=back;
        // Brown platform nosing, black/yellow warnings and large honed stone slabs.
        skin([a,edge,.04],[b,edge,.04],[b,edge,level],[a,edge,level],0x836f63);
        skin([a,edge,level],[b,edge,level],[b,edge+.57,level],[a,edge+.57,level],0xa2887a,16,up);
        skin([a,edge+.57,level],[b,edge+.57,level],[b,rearB,level],[a,rearA,level],0x998c7d,16,up);
        for (const t of [a,m]) {
          const lo=t+.012,hi=t+pitch/2-.012;
          for(let s=edge+.58;s<back;s+=1.65) {
            skin([lo,s,level+.008],[hi,s,level+.008],
              [hi,Math.min(s+1.63,back),level+.008],[lo,Math.min(s+1.63,back),level+.008],0xc6b6a5,16,up);
          }
        }
        if (m<hallLeft || m>hallRight)
          skin([a,rearA,0],[b,rearB,0],[b,rearB,level],[a,rearA,level],0xb1a08c);
        box(m,edge+.105,level+.002,.13,.012,pitch,0x292a26);
        for (let j=0;j<14;j++) box(a+(j+.25)*pitch/14,edge+.105,level+.017,.13,.008,pitch/28,0xe3b14c);
        if (m>hallLeft && m<hallRight) continue; // The two-storey entrance spans these platform bays.
        // The rear of the waiting room retains the earth below the upper street.
        skin([a,back,level],[b,back,level],[b,back,ceiling],[a,back,ceiling],0xd8cbb9,16);
        skin([a,lakeSide,ceiling+.32],[b,lakeSide,ceiling+.32],[b,rearB,ceiling+.32],[a,rearA,ceiling+.32],0xa6a6a0,16,up);
        skin([a,rearA,ceiling],[b,rearB,ceiling],[b,lakeSide,ceiling],[a,lakeSide,ceiling],cream,16,[0,-1,0]);
        // Keep daylight visible in the openings above the deep stone spandrel.
        for (const [sa,sb] of [[lakeSide,lakeSide],[rearA,rearB]]) {
          skin([a,sa,ceiling],[b,sb,ceiling],[b,sb,ceiling+.32],[a,sa,ceiling+.32],cream);
          skin([a,sa,3.06],[b,sb,3.06],[b,sb,3.89],[a,sa,3.89],0xcdbfae);
          rail([m,(sa+sb)/2,3.89],[m,(sa+sb)/2,ceiling],.043,0x91867a);
        }
        // Recessed oval trim and a shallow, brass-rimmed dome over each waiting bay.
        const lampS=(edge+back)/2;
        const trim=(i,r)=>[m+(1.92+r)*Math.cos(i*Math.PI/16),lampS+(.89+r)*Math.sin(i*Math.PI/16),ceiling-.012];
        for(let j=0;j<32;j++) skin(trim(j,0),trim(j+1,0),trim(j+1,.035),trim(j,.035),0xcabfb0,0,[0,-1,0]);
        const [lx,ly,lz]=point(m,lampS,ceiling-.065);
        solid.ellipsoid(lx,ly,lz,.37,.068,.37,bronze,14,16,5);
        solid.ellipsoid(lx,ly-.036,lz,.32,.115,.32,0xffe8b8,7,16,5);
      }
      for (const t of bays) {
        if(t>hallLeft && t<hallRight) continue;
        const rear=back;
        for(const [s,sign] of [[lakeSide,1],[rear,-1]]) {
          box(t,s,0,.30,ceiling,.41,0xd5c6b4);
          // The warm transverse ribs flare out of the pier into the flat soffit.
          const curve=k=>[s+sign*(.14+1.22*(1-Math.cos(k*Math.PI/2))),ceiling-1.14+1.04*Math.sin(k*Math.PI/2)];
          for (let k=0;k<8;k++) {
            const [p,h]=curve(k/8),[q,j]=curve((k+1)/8);
            for (const u of [t-.13,t+.13]) skin([u,p,h],[u,q,j],[u,q,ceiling],[u,p,ceiling],bronze);
            skin([t-.13,p,h],[t+.13,p,h],[t+.13,q,j],[t-.13,q,j],0xac8267);
          }
        }
        box(t,(lakeSide+rear)/2,ceiling-.10,rear-lakeSide-2.7,.10,.26,bronze);
        if (t===start || t===end) {
          skin([t,edge,0],[t,rear,0],[t,rear,level],[t,edge,level],0xb1a08c);
          skin([t,lakeSide,ceiling],[t,rear,ceiling],[t,rear,ceiling+.32],[t,lakeSide,ceiling+.32],cream);
        }
      }

      hall.build(solid,{box,skin,rail});
      const {t,s}=centralPlatform.ticketPress;
      // An enamel ticket press and a half-issued paper ticket face the hall.
      box(t,s,level,.57,.12,.52,0x514a41);
      box(t,s,level+.12,.36,.77,.31,0x426261,0);
      box(t,s,level+.89,.60,.38,.50,0x35696b,0);
      box(t,s,level+1.27,.62,.055,.52,bronze);
      box(t+.255,s,level+1.10,.31,.055,.016,charcoal,0);
      const ticket=(u,v,ink=0)=>[t+.264+.105*v,s+u,level+1.13-.075*v+ink];
      skin(ticket(-.115,0),ticket(.115,0),ticket(.115,1),ticket(-.115,1),0xf3d59a,0);
      for(const u of [-.085,-.031,.023]){
        skin(ticket(u,.32,.002),ticket(u+.046,.32,.002),ticket(u+.046,.71,.002),ticket(u,.71,.002),0x32646a,0);
      }
      virtualMarks.beam(point(t,s-.23,level+1.31),point(t,s-.23,level+2.08),.022,bronze,8,1,16);
      // Material 30 uses the tint's red/green channels as cloth coordinates.
      const flagPoint=([u,v])=>point(t,s-.23-.94*u,level+1.48+.55*v-.035*u);
      const normal=[Math.sin(yaw),0,-Math.cos(yaw)];
      function flagTriangle(a,b,c) {
        virtualMarks.tri(flagPoint(a),flagPoint(b),flagPoint(c),0,30,normal,[a,b,c]);
      }
      const uv=(u,v)=>[u,v,0];
      const notch=.66;
      for(let i=0;i<6;i++){
        const u=notch*i/6,next=notch*(i+1)/6;
        flagTriangle(uv(u,0),uv(next,0),uv(next,1));
        flagTriangle(uv(u,0),uv(next,1),uv(u,1));
      }
      flagTriangle(uv(notch,0),uv(1,0),uv(notch,.5));
      flagTriangle(uv(notch,.5),uv(1,1),uv(notch,1));
      // Separate queue belts leave a boarding gap at each pair of doors.
      for(let car=0;car<4;car++) {
        const mid=-11.65*car, s=edge+1.15;
        for(const t of [mid-1.09,mid+1.09]) {
          rail([t,s,level],[t,s,level+.06],.21,charcoal);
          rail([t,s,level],[t,s,level+.99],.048,charcoal);
        }
        skin([mid-1.09,s,level+.86],[mid+1.09,s,level+.86],[mid+1.09,s,level+.94],[mid-1.09,s,level+.94],charcoal);
      }

      // Station lettering is drawn on the mesh so it is visible from the train as well.
      const glyphs=[
        [[[.12,.26],[.86,.26],[.86,.67],[.12,.67],[.12,.26]],[[.49,.04],[.49,.97]]],
        [[[.20,.63],[.20,.29],[.76,.29],[.76,.63]],[[.05,.63],[.93,.63]],[[.48,.06],[.48,.49],[.40,.73],[.09,.96]],[[.49,.62],[.83,.96]]],
        [[[.21,.11],[.27,.22]],[[.02,.29],[.45,.29]],[[.10,.38],[.16,.69]],[[.37,.36],[.29,.77]],[[.02,.81],[.44,.75]],[[.65,.05],[.65,.50]],[[.65,.25],[.96,.25]],[[.50,.53],[.91,.53],[.91,.92],[.50,.92],[.50,.53]]]
      ];
      function label(t,s,h,size,color,dir) {
        glyphs.forEach((glyph,index)=>{
          const at=([x,y])=>[t,s+dir*(index+x-1.5)*size,h+(1-y)*size];
          for(const stroke of glyph) for(let i=1;i<stroke.length;i++) rail(at(stroke[i-1]),at(stroke[i]),size*.046,color,7);
        });
      }
      for(const [t,swung] of [[-6,false],[-34,true]]) {
        const s=(edge+back)/2, bottom=3.34, w=2.36, height=1.28;
        box(t,s,bottom,w,height,.16,charcoal);
        if(swung) {
          for(const h of [bottom+.27,bottom+.91]) rail([t,s+w/2,h],[t,back,h],.049,charcoal);
          box(t,back,bottom+.13,.17,1.11,.25,charcoal);
          rail([t,back,bottom+1.15],[t,back,ceiling],.083,charcoal);
        } else {
          for(const u of [-.70,.70]) rail([t,s+u,bottom+height],[t,s+u,ceiling],.04,charcoal);
        }
        for(const dir of [-1,1]) {
          const panel=(l,r,b,h,depth,color)=>{
            const at=(u,v)=>[t+dir*depth,s+dir*u,bottom+v];
            skin(at(l,b),at(r,b),at(r,h),at(l,h),color,7);
          };
          panel(-1.11,.32,.08,1.20,.086,0x5cbbd2);
          panel(.33,1.11,.08,1.20,.086,0x145387);
          label(t+dir*.10,s+dir*.72,bottom+.77,.208,0xf2eab4,dir);
          // Illustrated tram on the safety panel and rows on the blue service panel.
          panel(-.99,.12,.91,1.02,.097,0x256189);
          panel(-.93,-.03,.32,.68,.097,0xe7dbb8);
          panel(-.93,-.03,.32,.42,.104,0xb7483f);
          for(let j=0;j<4;j++) panel(-.86+j*.21,-.70+j*.21,.48,.62,.106,0x557b85);
          for(let j=0;j<3;j++) {
            panel(.41,.62,.22+j*.14,.24+j*.14,.100,0xb9dbd4);
            panel(.76,1.01,.22+j*.14,.24+j*.14,.100,0xe9cf81);
          }
        }
      }

    }
    for (const stop of stops) {
      if (stop.id==="A" || stop.id==="B" || stop.id==="F" || stop.id==="H") continue; // The station building includes its platform.
      if (stop.id === "C") {
        centralStation();
        continue;
      }
      const [x,z] = stop.rail, y = ground(x,z);
      const track = trainPoint(stop.offset).yaw;
      const dx = Math.cos(track), dz = Math.sin(track);
      const base = (t,s) => [x+dz*t+dx*s,z-dx*t+dz*s];
      const side = stop.platformSide;
      const p = base(0,5.4*side), a = base(-12,5.4*side), b = base(12,5.4*side);
      if (stop.id==="D" || stop.id==="E") {
        const platform=shelteredStops.find(p=>p.stop===stop);
        const variant=stop.id==="E" && town;
        StationHalls.shelter(variant ? town.real : solid,stop.id,platform,side,soffit-y);
        if(variant)StationHalls.shelter(town.pixel,stop.id,platform,side,soffit-y,true);
        if(town && stop.id==="D")SakuraDistrict.platform(town.spring,platform,soffit-y);
        continue;
      }
      groundRibbon([a,b],6.4,0xc7bba3,6,false,.24);
      groundRibbon([base(-12,2.45*side),base(12,2.45*side)],.27,0xe0bd77,0,false,.27);
      for (let i=-2;i<=2;i++) {
        const node = base(i*4.4,5.4*side), frameY = y+3.68;
        const left = top(base(i*4.4,5.4*side-2.75),frameY+.43), right = top(base(i*4.4,5.4*side+2.75),frameY+.43);
        solid.box(node[0],ground(...node),node[1],.62,.29,.62,0x9e9580);
        solid.beam(top(node),top(node,frameY),.22,0x936040,6);
        solid.beam(top(node,frameY-.82),left,.1,0x8e5e43,5);
        solid.beam(top(node,frameY-.82),right,.1,0x8e5e43,5);
      }
      const left = (t) => top(base(t,5.4*side-2.95),y+4.1);
      const right = (t) => top(base(t,5.4*side+2.95),y+4.1);
      const ridge = (t) => top(base(t,5.4*side),y+4.48);
      const roofColor = 0xb28661;
      for (const [a,b] of [[left,ridge],[ridge,right]]) {
        const corners = [a(-12),b(-12),b(12),a(12)];
        solid.quad(...corners,roofColor,3);
        const underside = corners.reverse().map(([x,y,z]) => [x,y-.12,z]);
        solid.quad(...underside,0xc0a485,3);
      }
      for (const edge of [left,right,ridge]) solid.beam(edge(-12),edge(12),.10,0xa07556,4);
      const [sx,sz] = base(-8.8,3.95*side);
      solid.box(sx,y+2.33,sz,.16,.71,1.67,0x4c6d66,3,track);
      for (const t of [-9.38,-8.22]) {
        const hanger = base(t,3.95*side);
        solid.beam(top(hanger,y+3.03),top(hanger,y+4.27),.04,0x536158,4);
      }
      const glyph = ([u,v]) => top(base(-8.8-(u-.5)*.39*side,3.84*side),y+2.45+v*.45);
      for (const stroke of stationLetters[stop.id]) {
        for (let i=1;i<stroke.length;i++) solid.beam(glyph(stroke[i-1]),glyph(stroke[i]),.031,0xf6e4ba,4);
      }
      lamp(p[0],p[1]);
    }

    for (const {zone,points,width,color,material,lift} of streetRoutes) {
      // Sample across the paving as well as along it, especially where a street
      // crosses the toe of a raised district lawn.
      const closed=distance(points[0],points.at(-1))<.001;
      const path=closed ? points.slice(0,-1) : points;
      const variant=town && (zone==="D" || zone==="E");
      groundRibbon(path,width,color,material,closed,lift,ground,0,1.4,variant ? town.real : solid);
      if(variant && zone==="E")groundRibbon(path,width,[0xb5a282,0xc2ad8c,0xb9a98e,0xac9a81,0xcab69a],3,
        closed,lift,ground,0,1.18,town.pixel);
      if(variant && zone==="D"){
        const {sidewalk,curb}=SakuraTownArt.colors;
        groundRibbon(path,width,sidewalk,Mesh.springPaving,closed,lift,ground,0,1.4,town.spring);
        if(width>=5)for(const side of [-1,1])groundRibbon(path,.20,curb,springMatte,closed,lift+.013,ground,side*(width/2-.11),1.4,town.spring);
      }
    }
    for(const road of ringRoads) if (road.frames) buildRingRoad(road);
    for (const road of avenues) {
      if (road===southAvenue) continue; // Its pavement continues the south approach mesh.
      if (road===northAvenue) {
        const pavement=(x,z)=>northDeck(z);
        groundRibbon(northRoad,15,0x525358,0,false,.05,pavement);
        for(const sign of [-1,1]) {
          groundRibbon(northRoad,2.25,0xd5d3c9,6,false,.15,pavement,sign*6.375);
          groundRibbon(northRoad,.085,0xd4b06b,3,false,.075,pavement,sign*.12);
        }
        continue;
      }
      if (road===southGateStreet) {
        groundRibbon(road,7.2,0x646b70,3,false,.25);
        const eastFootway=[mapPoint([907,821]),...road.slice(1)];
        for (const side of [-1,1]) groundRibbon(eastFootway,1.5,0xc4c2b8,6,false,.31,ground,side*4.35);
      } else {
        groundRibbon(road,15,0xcac2ac,3,false,.20);
        groundRibbon(road,11,0x82877c,3,false,.24);
      }
    }
    // The dashcam turns east at the first crossing. Leave the right-hand gate lane open.
    for (const px of [892.9,898,903.1]) {
      const [x,z]=mapPoint([px,855]), y=ground(x,z)+.25;
      solid.box(x,y,z,.57,.20,3.9,0xd1ad56,3);
      solid.box(x,y+.20,z,.37,.92,.46,0x515952,3);
      solid.box(x,y+1.10,z,.28,.27,.31,0x61716d,4);
      solid.box(x,y+1.15,z+.16,.15,.11,.025,0x8cc896,7);
      solid.beam([x,y+1.19,z],[x+.18,y+3.12,z],.065,0xe2ded2,5);
    }
    for (const px of [893.4,898,902.6]) {
      const [x,z]=mapPoint([px,862]);
      solid.box(x,ground(x,z)+.26,z,.10,.018,6.4,0xe5e1d4,3);
    }
    for (const pz of [840,843,846]) {
      const [x,z]=mapPoint([900.5,pz]);
      solid.box(x,ground(x,z)+.26,z,3.3,.018,.20,0xdbae56,3);
    }
    const crossing=(px,pz,acrossRoad)=>{
      const [x,z]=mapPoint([px,pz]);
      for (let i=-4;i<=4;i++) {
        const cx=x+(acrossRoad ? 0 : i*.90), cz=z+(acrossRoad ? i*.74 : 0);
        const w=acrossRoad ? 1.225 : .21, d=acrossRoad ? .175 : 1.225;
        const corner=(sx,sz)=>[sx,acrossRoad ? ground(sx,sz)+.28 : southDeck(sz)+.035,sz];
        solid.quad(corner(cx-w,cz-d),corner(cx-w,cz+d),corner(cx+w,cz+d),corner(cx+w,cz-d),0xe7e3d3,3,up);
      }
    };
    crossing(898,706,false);
    crossing(898,794,false);
    crossing(898,831,false);
    crossing(909,821,true);
    const roadPaint=(px,pz)=>{
      const [x,z]=mapPoint([px,pz]);
      return [x,ground(x,z)+.275,z];
    };
    for (const px of [923,925,927]) {
      solid.quad(roadPaint(px,821.5),roadPaint(px,824.5),roadPaint(px+.30,824.5),roadPaint(px+.30,821.5),0xd2ad62,3,up);
    }
    solid.quad(roadPaint(935,822.8),roadPaint(935,823.2),roadPaint(938,823.2),roadPaint(938,822.8),0xe1e0d4,3,up);
    solid.tri(roadPaint(938,822.3),roadPaint(938,823.7),roadPaint(939.6,823),0xe1e0d4,3,up);
    for (const [px,pz] of [[907.8,849],[907.8,830],[921,828],[962,828]]) {
      const [x,z]=mapPoint([px,pz]), y=ground(x,z), arm=px<910 ? -1 : 1;
      solid.beam([x,y,z],[x,y+4.5,z],.068,0x826d5e,5);
      solid.beam([x,y+4.5,z],[x+arm*.78,y+4.74,z],.065,0x826d5e,5);
      solid.box(x+arm*.82,y+4.68,z,.45,.08,.18,0xe1d9c5,3);
    }
    for (const [px,pz] of [[915,814],[921,813],[927,813],[950,814],[956,814],[968,814],
      [1018,829],[1030,829],[1074,829],[1085,829],[1104,829],[1158,829],[1174,827]]) {
      const [x,z]=mapPoint([px,pz]);
      solid.ellipsoid(x,ground(x,z)+.31,z,2.45,.63,1.18,0x758353,5,9,4);
    }

    groundRibbon(rail,3.85,0xa0977b,3,true,.11,railGround);
    const [westTrack,zStart]=mapPoint([1007,680]), [eastTrack,zEnd]=mapPoint([1222,699]);
    const cGrassTrack=rail.filter(([x,z])=>x>=westTrack && x<=eastTrack && z>=zStart && z<=zEnd);
    groundRibbon(cGrassTrack,3.80,0x778253,1,false,.20,railGround);
    groundRibbon(CampusPlan.fNorthTrack.map(mapPoint),3.78,0x748a54,1,false,.20,railGround,0,1.4);
    // From the carriage at Hongdou and Chunsun the grass meets the running rails.
    for (const stop of stops.filter(s=>s.id==="G" || s.id==="E")) {
      const verge=Array.from({length:19},(_,i)=>{
        const {position:[x,,z]}=trainPoint(stop.offset+(i-9)*4);
        return [x,z];
      });
      groundRibbon(verge,3.78,0x748a54,1,false,.20,railGround);
    }
    for (const offset of [-.97,.97]) {
      const shifted = rail.map(([x,z],i) => {
        const [a,b] = rail[(i+1)%rail.length], d = Math.hypot(a-x,b-z);
        return [x+(b-z)*offset/d,z+(x-a)*offset/d];
      });
      groundRibbon(shifted,.14,0x766e60,3,true,.24,railGround);
    }
    for (const {p,q,length} of sections) {
      const x=(p[0]+q[0])/2, z=(p[1]+q[1])/2;
      if (!nearGCourt(x,z) && railGround(x,z)-naturalGround(x,z)>.01) {
        const nx=(q[1]-p[1])/length,nz=(p[0]-q[0])/length;
        const bed=(v,s,h)=>[v[0]+nx*s,railGround(...v)+h,v[1]+nz*s];
        const inHall=z>=hallNorth && z<=hallSouth;
        solid.quad(bed(p,-1.76,.08),bed(q,-1.76,.08),bed(q,1.76,.08),bed(p,1.76,.08),0x82796b,3,up);
        solid.quad(bed(p,-1.76,-.40),bed(p,1.76,-.40),bed(q,1.76,-.40),bed(q,-1.76,-.40),0xcfc6b5,3,[0,-1,0]);
        for (const s of [-1,1]) {
          const lower=v=>inHall ? bed(v,s*1.76,-.40) : top([v[0]+nx*s*3.0,v[1]+nz*s*3.0],naturalGround(...v));
          solid.quad(bed(p,s*1.76,.10),bed(q,s*1.76,.10),lower(q),lower(p),inHall ? 0xc5bbaa : 0x788a5e,inHall ? 3 : 1);
        }
      }
      if (isWater([x,z]) || isWater(p) || isWater(q)) {
        solid.box(x,ground(x,z)-.52,z,3.9,.6,length+.12,0xb8ad98,3,Math.atan2(q[0]-p[0],p[1]-q[1]));
      }
    }
    const tieSpacing = railLength/Math.ceil(railLength/1.6);
    for (let i = 0; i < railLength; i+=tieSpacing) {
      const { position:[x,y,z],yaw } = trainPoint(i);
      const edge = (s,t) => [x+Math.cos(yaw)*s+Math.sin(yaw)*t,y-.035,z+Math.sin(yaw)*s-Math.cos(yaw)*t];
      solid.quad(edge(-1.48,-.19),edge(-1.48,.19),edge(1.48,.19),edge(1.48,-.19),0x746b57,3,up);
    }
    for (let offset=0;offset<railLength;offset+=12) {
      const { position:[x,y,z] } = trainPoint(offset);
      if (isWater([x,z])) solid.box(x,.01,z,1.28,Math.max(.6,y-.16),1.28,0xc0baa7,3);
    }

    const stairPlantingLimit=[[-2,-13],[-2,13],[17,13],[17,-13]].map(([r,s])=>stairPoint(r,s));
    const sculptureLawn=[[450,404],[471,398],[483,403],[470,425],[452,432]].map(mapPoint);
    const pondGallery=UrbanQuarter.galleryPlan.map(mapPoint);
    const openLand = (x,z,spacing) => !isWater([x,z]) && !bridgeAt(x,z,spacing) && gardenSurface(x,z)===null
      && !inside([x,z],pondGallery)
      && !(nearBCourt(x,z) && (edgeDistance(x,z,bStair.a,bStair.b)<bStair.width/2+spacing ||
        bPools.some(pool=>inside([x,z],pool) || pool.some((a,i)=>edgeDistance(x,z,a,pool[(i+1)%pool.length])<spacing+1.4))))
      && !(nearGCourt(x,z) && gStairs.some(s=>edgeDistance(x,z,s.a,s.b)<s.width/2+spacing))
      && !(nearDCourt(x,z) && dStairs.some(s=>edgeDistance(x,z,s.a,s.b)<s.width/2+spacing))
      && !(nearDCourt(x,z) && d6Path.some((p,i)=>i && edgeDistance(x,z,d6Path[i-1],p)<1.3+spacing))
      && !(nearECourt(x,z) && (eRetainingWallAt(x,z) || edgeDistance(x,z,eStair.a,eStair.b)<eStair.width/2+spacing))
      && stationEntrance.floor(x,z)===undefined && !fountainCourt.near(x,z,spacing) && !centralPlatform.nearHall(x,z,spacing) && !shelteredStops.some(p=>p.nearby(x,z,spacing))
      && !inside([x,z],quayCourt) && !inside([x,z],stairPlantingLimit) && !inside([x,z],sculptureLawn)
      && !(x>=squareStation.bounds[0]-20 && x<=squareStation.bounds[0] && z>=hallNorth-2 && z<=hallSouth+2)
      && !(byBrook(x,z) && inside([x,z],brookOutline))
      && distance([x,z],squareCenter)>13+spacing
      && distance([x,z],towerCenter)>22+spacing
      && !inside([x,z],hallApron)
      && !inside([x,z],universityCourt)
      && !inside([x,z],stationSquare) && !inside([x,z],lakeSquare) && !inside([x,z],squareStation.outline)
      && !inside([x,z],kongqiao.outline)
      && !inside([x,z],rockCourt)
      && !inside([x,z],townSquare)
      && !inside([x,z],shellPlaza) && !inside([x,z],h7Lot.outline) && h7Hall.floor(x,z)===undefined
      && !atRoof(x,z) && !nearRoofFace(x,z,spacing+1,true)
      && !buildingAt(x,z,spacing)
      && !avenues.some(line => line.some((p,i) => i && edgeDistance(x,z,line[i-1],p)<spacing+7.5))
      && !nearStreet(x,z,spacing);

    // A separate deterministic scatter leaves the park's shared random sequence untouched.
    if(town){
      const [courtX,courtZ]=mapPoint([1198,482]);
      for(let i=0;i<540;i++){
        const [x,z]=mapPoint([1100+337*((i*.618034)%1),307+197*((i*.754878)%1)]);
        if(!inGarden(x,z) || !inside([x,z],campusOutline) || !openLand(x,z,1.3) ||
          rail.some(p=>distance([x,z],p)<5) || Math.hypot((x-courtX)/25,(z-courtZ)/13)<1.1)continue;
        for(let j=0;j<3;j++){
          const a=i+j*2.4,px=x+j*.48*Math.cos(a),pz=z+j*.48*Math.sin(a);
          plantGarden("meadow",px,ground(px,pz),pz,1.16,.77+.29*Math.cos(a),1.12,a);
        }
      }
    }

    // The F–G window sequence shows clipped planting beds and pairs of hanging lanterns.
    const plazaStop=stops.find(s=>s.id==="F"), hongdouStop=stops.find(s=>s.id==="G");
    for (let offset=plazaStop.offset+64;offset<hongdouStop.offset-23;offset+=24) {
      const {position:[x,,z],yaw}=trainPoint(offset);
      const dx=Math.cos(yaw),dz=Math.sin(yaw);
      const px=x+dx*4.6,pz=z+dz*4.6;
      if (!openLand(px,pz,2.2)) continue;
      const y=ground(px,pz), metal=0x514842;
      const post=(s,h)=>[px+dx*s,y+h,pz+dz*s];
      solid.beam(post(0,0),post(0,3.65),.092,metal,6,.68);
      for (const s of [-1,1]) {
        solid.beam(post(0,3.25),post(s*.42,3.58),.045,metal,5);
        solid.beam(post(s*.42,3.58),post(s*.66,3.37),.045,metal,5);
        const [lx,,lz]=post(s*.66,0);
        solid.ellipsoid(lx,y+3.26,lz,.19,.10,.19,metal,3,8,4);
        solid.ellipsoid(lx,y+3.05,lz,.15,.22,.15,0xe7ddc7,3,8,4);
      }
      for (const t of [-1.4,0,1.4]) {
        const hx=px-dz*t,hz=pz+dx*t;
        solid.ellipsoid(hx,ground(hx,hz)+.29,hz,1.02,.48,1.02,0x74804c,5,8,4);
      }
    }
    shorePlaces.forEach(({ point,normal },i) => {
      const offset = (width) => point.map((v,j) => v+normal[j]*width);
      const curb = offset(.38);
      if (i%2 === 0 && openLand(...curb,.7) && !rail.some(p => distance(p,curb) < 2.9)) {
        const [x,z] = curb, y = ground(x,z)+.21;
        solid.box(x,y,z,.29,.53,.29,0xcfc4a8,3);
        solid.box(x,y+.53,z,.33,.09,.33,0xe8d8b8,3);
      }
      const [x,z] = offset(4.65);
      if (!openLand(x,z,2.5) || rail.some(p => distance(p,[x,z]) < 3.7) || stops.some(s => distance(s.view,[x,z]) < 7)) return;
      if (i%5 === 0) bench(x,z,Math.atan2(-normal[0],normal[1]));
      else if (i%4 === 0) lamp(x,z);
      else if (i%3 === 0) tree(x,z,4.2+rand()*4,"broad");
      else {
        const y = ground(x,z);
        const color = select(treeColors);
        solid.ellipsoid(x,y+.21,z,1.18,.65,.76,color,5,7,4);
        for (const side of [-1,1]) {
          const a = x+normal[1]*side*.93, b = z-normal[0]*side*.93;
          solid.ellipsoid(a,ground(a,b)+.16,b,.65,.39,.60,color,5,5,3);
        }
      }
    });
    for (let i = 0; i < 1150; i++) {
      const x = (rand()-.5)*1490, z = (rand()-.5)*545;
      if (!inside([x,z],campusOutline) || !openLand(x,z,3.6)) continue;
      if (distance([x,z],urbanCourt)<11.5) continue;
      if (island.onSite(x,z) || townPlatforms.some(outline=>inside([x,z],outline))) continue;
      if (rail.some((p) => distance(p,[x,z]) < 5.2) || stops.some((s) => distance(s.view,[x,z]) < 7)) continue;
      const wood = x < -385 && z > 95;
      if (wood || rand() < .57) tree(x,z,4+rand()*(wood ? 8 : 6),rand() < .14 ? "cypress" : "broad");
    }
    // Broad, uneven crowns read as stands of trees from the aircraft. Use a
    // closed canopy per crown instead of generating thousands of leaf cards.
    const parkGreens=[0x536847,0x647544,0x747841,0x7f7949,0x5e7352,0x586d46];
    function standTree(x,z,y,height,radius,stem=true) {
      const tint=select(parkGreens), yaw=rand()*TAU;
      // Thin the field and perimeter groves by position. Some field-edge
      // crowns fall inside the campus boundary and belong to the park.
      if((stem || inside([x,z],campusOutline) || keepFieldTree(x,z)) && ringPlantingClear(x,z,y,radius*.5)){
        const pixel=!!town && inPixelTown(x,z);
        const painted=stem && !!inGarden(x,z);
        const realOnly=pixel || painted;
        if(pixel)pixelTree(x,z,height,y);
        if(painted)paintedTree(x,y,z,height,radius*2.49);
        plants.push({kind:stem?"stand":"grove",pose:[x,y,z,yaw,radius,height,radius,tint],realOnly});
      }
      // Keep the original seeded scatter. Each nine-sided crown consumed
      // one phase and four random offsets per side, plus two branch heights.
      const remaining=stem?3*37+2:36;
      for(let i=0;i<remaining;i++)rand();
    }
    function keepFieldTree(x,z){
      let hash=Math.imul(Math.round(x*16),73856093)^Math.imul(Math.round(z*16),19349663);
      hash=Math.imul(hash^(hash>>>16),0x85ebca6b);
      return ((hash^(hash>>>13))>>>0)%5===0;
    }
    // Follow the actual street and railway alignments. Keep open plazas and
    // station sightlines clear; an unplanted stretch breaks long tree rows.
    function plantedStrip(line,offset,interval,bothSides) {
      for(let i=1;i<line.length;i++){
        const a=line[i-1], b=line[i], len=distance(a,b);
        const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
        for(let run=interval*.5;run<len;run+=interval) for(const side of bothSides?[-1,1]:[1]){
          if(rand()<.20)continue;
          const edge=side*(offset+rand()*2);
          const x=a[0]+run*dx-dz*edge,z=a[1]+run*dz+dx*edge;
          if(!inside([x,z],campusOutline)||inside([x,z],cityPlanting)||!openLand(x,z,2.2))continue;
          if(rail.some(p=>distance([x,z],p)<5.4)||island.onSite(x,z)||stops.some(s=>distance([x,z],s.view)<7))continue;
          const h=5.2+rand()*3.8;
          standTree(x,z,ground(x,z),h,h*(.29+.11*rand()));
        }
      }
    }
    for(const {kind,points,width} of streetRoutes) {
      if(kind==="main" || kind==="lane") plantedStrip(points,width/2+3.7,kind==="main" ? 12 : 16,true);
    }
    for(const line of avenues)plantedStrip(line,12.8,12.2,true);
    // The site ends at the perimeter road. The agricultural landscape beyond
    // it is an aerial approximation: hedged parcels and irregular tree belts.
    for(let row=-9;row<=9;row++)for(let col=-15;col<=15;col++){
      const x=col*112+row*15, z=row*75-col*4;
      if(inside([x,z],campusOutline)||isWater([x,z]))continue;
      if(avenues[0].some((p,i,l)=>i&&edgeDistance(x,z,l[i-1],p)<74))continue;
      const fieldColor=select([0x819057,0x9b9966,0x767f51,0x8c865b,0x65784d,0x9e956b]);
      const point=(u,v)=>{const px=x+u+v*.20,pz=z+v-u*.036;return [px,naturalGround(px,pz)+.12,pz];};
      solid.quad(point(-55,-36),point(-55,36),point(55,36),point(55,-36),fieldColor,1,up);
      if(rand()<.30)continue;
      const count=5+Math.floor(rand()*8);
      for(let j=0;j<count;j++){
        const [px,y,pz]=point(-52+10*j+rand()*4,32+rand()*7);
        const h=5+rand()*6;
        standTree(px,pz,y,h,h*(.64+rand()*.31),false);
      }
    }
    // A continuous belt on the field side of the perimeter road anchors the
    // viaduct in the distance, with gaps where groves give way to open fields.
    for(let i=1;i<campusOutline.length+1;i++){
      const a=campusOutline[i-1],b=campusOutline[i%campusOutline.length];
      const len=distance(a,b),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
      for(let run=4;run<len;run+=7.8){
        if(Math.sin(run*.036)+Math.cos(run*.011+i)<-.52)continue;
        const offset=85+17*Math.sin(run*.027)+rand()*13;
        const x=a[0]+run*dx+dz*offset,z=a[1]+run*dz-dx*offset;
        if(isWater([x,z]))continue;
        const h=7+rand()*6;
        standTree(x,z,naturalGround(x,z),h,h*(.62+.18*rand()),false);
      }
    }

    for (const [x,z,h] of [[672,704,3.8],[664,746,3.1],[697,765,3.4],[729,752,3.1],[752,716,3.5],[816,742,3.9],[613,707,4.3],[590,718,3.6]]) {
      tree(...mapPoint([x,z]),h);
    }
    for (let i=0;i<23;i++) {
      const x=518+i*15.2, z=835+3*Math.sin(i*.65);
      const p=mapPoint([x,z]);
      if(!nearStreet(...p,1.6)) tree(...p,3.4+.8*Math.cos(i*.7));
    }

    const autumn=[0xa95741,0x994a3c,0xb86a49], evergreen=[0x527954,0x486e50,0x618162];
    for (const [px,pz,h] of [[540,411,3.2],[551,424,3.9],[571,444,3.3],[579,458,3.5]]) {
      const [x,z]=mapPoint([px,pz]);
      tree(x,z,h,"broad",ground(x,z),autumn);
    }
    for (const [px,pz,h,colors] of [[910,854,4.9,evergreen],[912,842,3.3,autumn],[910,834,4.3,evergreen],
      [917,809,4.4,autumn],[929,807,3.6,autumn],[954,809,4.1,evergreen],[974,809,3.3,autumn],
      [1016,827,4.1,evergreen],[1067,826,3.6,autumn],[1111,826,4.3,evergreen]]) {
      const [x,z]=mapPoint([px,pz]);
      tree(x,z,h,"broad",ground(x,z),colors);
    }

    // Four independently oriented cars follow the same curved rail centerline.
    const enamel=0xd85732, roofGray=0xbebbb2, rubber=0x393c3b;
    train.box(0,.25,0,2.53,.59,10.6,0x3b4744);
    const profile=[[-1.26,.70],[-1.36,.84],[-1.36,2.86],[-1.33,3.03],[-1.20,3.18],
      [-.94,3.29],[.94,3.29],[1.20,3.18],[1.33,3.03],[1.36,2.86],[1.36,.84],[1.26,.70]];
    const coachRing=(i,z)=>{
      const [x,y]=profile[i];
      return [x*(Math.abs(z)>5.3 ? .93 : 1),y,z];
    };
    for(let i=0;i<profile.length;i++) {
      const j=(i+1)%profile.length, color=i>=3 && i<=7 ? roofGray : enamel;
      for(const [a,b] of [[-5.45,-5.16],[-5.16,5.16],[5.16,5.45]])
        train.quad(coachRing(i,a),coachRing(i,b),coachRing(j,b),coachRing(j,a),color,0);
      for(const dir of [-1,1]) train.tri([0,2.01,dir*5.45],coachRing(i,dir*5.45),coachRing(j,dir*5.45),enamel,0,[0,0,dir]);
    }
    for (const z of [-3.55,0,3.55]) {
      train.box(0,3.24,z,1.38,.26,1.32,0x999c98);
      for(let k=-3;k<=3;k++) train.box(0,3.502,z+k*.145,1.08,.012,.056,0x656b68);
    }
    // Rounded glazing, rubber seals and belt line stand out at platform eye height.
    function coachPane(at,w,h,r,color,mat,normal) {
      const rim=[];
      for(const [sx,sy,angle] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]) {
        for(let j=0;j<=3;j++){
          const a=(angle+j/3)*Math.PI/2;
          rim.push(at(sx*(w/2-r)+r*Math.cos(a),sy*(h/2-r)+r*Math.sin(a)));
        }
      }
      for(let j=0;j<rim.length;j++) train.tri(at(0,0),rim[j],rim[(j+1)%rim.length],color,mat,normal);
    }
    for (const side of [-1,1]) {
      const windscreen=(u,v,d)=>[u,2.03+v,side*d];
      train.quad([-1.2,2.78,side*5.455],[1.2,2.78,side*5.455],[1.09,3.15,side*5.455],[-1.09,3.15,side*5.455],roofGray,0,[0,0,side]);
      train.box(0,1.10,side*5.465,.73,1.66,.026,0x9a472b);
      for(const u of [-.81,0,.81]) {
        const width=u===0 ? .53 : .69;
        coachPane((x,y)=>windscreen(x+u,y,5.485),width+.07,1.01,.10,rubber,0,[0,0,side]);
        coachPane((x,y)=>windscreen(x+u,y,5.493),width,.93,.075,0x58747a,4,[0,0,side]);
      }
      coachPane((x,y)=>[x,2.88+y,side*5.466],1.02,.25,.09,rubber,0,[0,0,side]);
      for(const x of [-.84,.84]) train.box(x,1.27,side*5.48,.34,.16,.052,0xffdf9f,7);
      train.box(0,.54,side*5.45,.57,.25,.16,0x555957,14);
      train.box(side*1.364,.87,0,.026,.064,10.20,rubber);
      for (const z of [-4.18,0,4.18]) {
        const at=(u,v,d)=>[side*d,2.09+v,z+u];
        coachPane((u,v)=>at(u,v,1.372),1.88,1.25,.14,rubber,0,[side,0,0]);
        coachPane((u,v)=>at(u,v,1.382),1.76,1.13,.10,0x678189,4,[side,0,0]);
      }
      for (const doorway of [-2.14,2.14]) {
        train.box(side*1.366,.80,doorway,.045,2.10,1.72,0x423c35,3);
        for (const half of [-1,1]) {
          const z=doorway+half*.42;
          train.box(side*1.396,.82,z,.034,2.06,.80,enamel,0);
          train.box(side*1.418,1.46,z,.024,1.07,.60,0x35474a,4);
        }
      }
      for (const z of [-3.35,3.35]) {
        train.beam([side*1.14,.38,z],[side*1.48,.38,z],.37,0x3c4745,10);
        train.beam([side*1.48,.38,z],[side*1.52,.38,z],.14,0x7a7b6b,8,1,14);
      }
    }

    return { solid, canopy, distantCanopy, water, train, plants, virtualMarks, town };
  }

  const expoRides=viewpoints.filter(v=>v.expoRide).map(viewpoint=>{
    const {expoRide,guideTarget:id,view,target}=viewpoint;
    const balloon=expoRide.kind==="balloon";
    const center=balloon ? target : view, floor=surface(...center);
    const berth=[target[0],balloon ? floor+2.8 : 0,target[1]];
    const [tx,tz]=mapPoint([284,434]);
    // Face the clock tower between two suspension lines. Boats lie parallel to the quay.
    const bearing=balloon ? Math.atan2(tx-target[0],target[1]-tz) : viewpoint.yaw-Math.PI/2;
    const yaw=balloon ? bearing+Math.PI/4 : bearing-Math.PI/2;
    const focusDistance=balloon ? distance(target,[tx,tz]) : 0;
    return {...expoRide,id,viewpoint,center,floor,berth,yaw,bearing,focusDistance,radius:balloon ? 12 : 10};
  });
  const gShoreStart=CampusPlan.shorelines[0].indexOf(CampusPlan.gLawnBank[0]);
  const gShoreEnd=CampusPlan.shorelines[0].findIndex(([x,z])=>x===949 && z===573);
  const gScene=[...shorelines[0].slice(gShoreStart,gShoreEnd+1),...gCurb,...gBack.slice(1,6)];
  const cfCourse = {
    center:viewpoints.find(v=>v.activityId==="cf-trial").view,
    boundary:gCourt, sceneBoundary:gScene,
    // A: lane by G1. B: northwest of G15. Defenders: west lakeshore. Attackers: northeast road verge.
    layoutAnchors:[[719,516],[732,358],[586,427],[968,306]].map(mapPoint),
  };
  const bridgeCourse = (() => {
    const half = moonBridge.width / 2 - 1.35;
    const spine = [
      ...moonApproach.path.slice(10),
      moonBridge.end,
      ...gApproach.path.slice(10, 16).reverse(),
    ];
    const left = [], right = [];
    for (let i = 0; i < spine.length; i++) {
      const prev = spine[Math.max(0, i - 1)];
      const next = spine[Math.min(spine.length - 1, i + 1)];
      const dx = next[0] - prev[0], dz = next[1] - prev[1];
      const len = Math.hypot(dx, dz) || 1;
      const nx = -dz / len, nz = dx / len;
      left.push([spine[i][0] + nx * half, spine[i][1] + nz * half]);
      right.push([spine[i][0] - nx * half, spine[i][1] - nz * half]);
    }
    return {
      center: bridgeSouthHead,
      boundary: [...left, ...right.reverse()],
      sceneBoundary: [[-45, -72], [35, -72], [35, -83], [92, -83], [92, -19], [124, -19], [124, 60], [78, 60], [78, 140], [5, 140], [5, 102], [-78, 102], [-78, 40], [-45, 40]],
      bridgeStart: moonBridge.start,
      bridgeEnd: moonBridge.end,
      axis: moonBridge.axis,
      width: moonBridge.width,
      southApproach: moonApproach.path[11],
      northApproach: gApproach.path[11],
    };
  })();
  return { build, harborFloor, expoRides, cfCourse, bridgeCourse, frontlineBlocks:frontlineDepot.blocks, royaleArenaCenter, floorBattleLobby, tablePositions, gomokuPosition:island.tablePosition, stationFloorProbe:centralPlatform.floorProbe, escalatorVelocity:centralPlatform.convey, centralStationFloor:stationFloor, stops, viewpoints, buildings, buildingAt, pixelTownBlocks, pixelTownAtmosphere, sakuraTownBlocks, sakuraAtmosphere, inSakuraDistrict, terrainLabels, avenues, hRoofOutline, guideRoutes, guideNorthRad:Math.PI/6, streetRoutes, streets:streetRoutes.map(route=>route.points), shorelines, rail, bridges, ground, surface, isWater, bridgeDeckAt, distance, railLength, trainPoint, mapPoint, welcomeRoute, ringRoads, tunnelGarden, gridStride:[110,124,122,137,140,146,171] };
})();
