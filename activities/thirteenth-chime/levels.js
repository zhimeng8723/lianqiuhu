const point = (x,z) => ({x,z});
const deck = (x,z,w,d) => ({x,z,w,d});
const dial = (x,z,r) => ({x,z,r});
const hold = (x,z) => ({x,z,r:1,kind:'hold'});
const lever = (x,z) => ({x,z,r:1.15,kind:'lever'});
const bridge = (x,z,w,d,...needs) => ({x,z,w,d,needs});
const rotor = (x,z,d,...needs) => bridge(x,z,2.4,d,...needs);
const pendulum = (x,z,period,phase=0) => ({x,z,r:.53,period,phase});

const acts = ['停摆','昨日','齿轮之海','星辰倒悬','第十三响'];
function scene(act,title,story,goal,hints,layout) {
  const {plates,bell} = layout;
  return {
    act,actTitle:acts[act-1],title,story,goal,hints,
    bridges:[],rotors:[],pendulums:[],
    limit:plates.filter(p => p.kind==='hold').length,
    ...layout,bell:{...bell,r:1.4,needs:plates.map((_,i) => i)}
  };
}

// World coordinates are metres on the clock face. Looking down, XII points to -Z.
export const levels = [
  scene(1,'两个人的独奏','午夜，所有的钟声都消失了。除了你怀里的那一枚。',
    '站上左侧踏板，按空格留下分身',[
      '踏板需要有人一直踩着。站上去，留下这一刻。',
      '新一轮往右走。等过去的你踩亮踏板，到钟旁按 E。'
    ],{
      spawn:point(0,3.5),platforms:[dial(0,0,5.65)],
      plates:[hold(-3.55,0)],bell:point(3.55,0)
    }),
  scene(1,'金丝笼','笼里有一只停住的机械鸟，脚上系着一截红围巾。',
    '同时踩亮两翼，敲钟放飞机械鸟',[
      '左右两座圆台上，各需要一个留下的你。',
      '分两轮去两侧留影。第三轮沿正中间向上，到鸟笼前敲钟。'
    ],{
      spawn:point(0,3.6),
      platforms:[deck(0,0,3.6,10.5),deck(-3,0,2.4,2.2),deck(3,0,2.4,2.2),
        dial(-6,0,2),dial(6,0,2)],
      plates:[hold(-6,0),hold(6,0)],bell:point(0,-3.65)
    }),
  scene(2,'云端渡口','你曾教它飞越云海。可你想不起，是什么时候。',
    '留影架桥，去对岸给发条上弦',[
      '圆踏板要踩住，发条只需靠近按一次 E，本轮就会一直转动。',
      '先在左上留影。下一轮从中央过桥，去右下上弦，再向上敲钟。'
    ],{
      spawn:point(-6,3.5),platforms:[deck(-6,0,4,10.6),deck(6,0,4,10.6)],
      plates:[hold(-6,-3.5),lever(6,3.5)],bell:point(6,-3.5),
      bridges:[bridge(0,0,8,2.35,0)]
    }),
  scene(2,'没有回程的桥','桥身上刻着你的字迹。「这一次，别回头。」',
    '让两个分身接力撑起折桥',[
      '第一座桥的开关在左下角。你的分身能在远岸留下另一个分身。',
      '左下留影，下一轮沿右侧桥去右上留影，最后一轮顺着两座桥去左上。'
    ],{
      spawn:point(0,4),platforms:[deck(0,4,15.6,3.5),deck(6,-4,3.6,3.5),deck(-6,-4,3.6,3.5)],
      plates:[hold(-6,4),hold(6,-4)],bell:point(-6,-4),
      bridges:[bridge(6,0,2.35,4.5,0),bridge(0,-4,8.4,2.35,1)]
    }),
  scene(2,'致昨日的我','钟声落进云里。好几秒后，过去的你接住了它。',
    '只有一个分身，记住上弦的动作',[
      '分身也会重复按 E 的动作。在留下它之前，先替未来的自己上弦。',
      '沿左侧向上，给发条上弦后踩住左上踏板留影。下一轮走右边，上弦，再穿过两座桥。'
    ],{
      spawn:point(0,4),platforms:[deck(0,4,15.6,3.4),deck(-6,-1.6,3.6,7.8),
        deck(6,.7,3.6,3.2),deck(6,-4.25,3.6,2.9),deck(0,-4.25,3.5,2.9)],
      plates:[lever(-6,1),hold(-6,-4),lever(6,3.7)],bell:point(0,-4.25),
      bridges:[bridge(6,-1.85,2.35,1.9,0,2),bridge(3,-4.25,2.5,2.2,1)]
    }),
  scene(3,'擒纵轮','齿轮深处，红色的线头不止一根。',
    '登上转盘，在轴心上弦改变方向',[
      '转盘会带着人转动。站在正中央上弦，再等它转向。',
      '左上留影，下一轮沿横桥向右，走到轴心按 E。旋转停止后向上走。'
    ],{
      spawn:point(-6.4,3.65),platforms:[deck(-6.4,0,3.6,10.8),deck(0,-4.55,3.8,2.9)],
      plates:[hold(-6.4,-3.65),lever(0,0)],bell:point(0,-4.55),
      bridges:[bridge(-3.85,0,1.5,2.35,0)],rotors:[rotor(0,0,6.2,1)]
    }),
  scene(3,'摆渡人','这座塔里，最先学会等待的是钟摆。',
    '避开钟摆，点亮两端的踏板',[
      '摆锤扫过时会把你送回起点。先停在摆锤前约两步远。',
      '等锤头刚刚掠过正中央，一口气直走。两侧分别留影，最后从中间过桥。'
    ],{
      spawn:point(0,4),platforms:[deck(0,4,15,3.5),deck(-6,-1.6,3,7.7),
        deck(6,-1.6,3,7.7),dial(0,-3.9,1.95)],
      plates:[hold(-6,-3.9),hold(6,-3.9)],bell:point(0,-3.9),
      bridges:[bridge(0,.1,2.3,4.3,0,1)],
      pendulums:[pendulum(-6,0,3.8),pendulum(6,0,3.8,Math.PI/2)]
    }),
  scene(3,'双重奏','每一个咬合的齿尖，都是一次恰好的重逢。',
    '让第一位分身旋转左桥，让第二位转动右桥',[
      '左侧发条连接左转盘，左上踏板连接右转盘。让过去的你转动它们。',
      '第一轮在左下上弦，回到发条右边的踏板留影。第二轮去左上留影。最后沿右侧走，穿过摆锤。'
    ],{
      spawn:point(0,4.3),platforms:[deck(0,4.3,14,3),deck(-5,-4.3,3.7,3),deck(5,-4.3,3.7,3)],
      plates:[lever(-5,4.3),hold(-2.1,4.3),hold(-5,-4.3)],bell:point(5,-4.3),
      rotors:[rotor(-5,0,5.6,0),rotor(5,0,5.6,1,2)],pendulums:[pendulum(5,0,3.7)]
    }),
  scene(4,'双星轨','星星没有掉下来。是整座城市被挂在了天上。',
    '使两条星轨归位，在三颗星上留影',[
      '先点亮最下面的一颗星。它能打开通往左右两侧的路。',
      '下方留影。分别到左、右轴心上弦，走向两端的北星留影。最后一轮直奔中央。'
    ],{
      spawn:point(0,0),platforms:[deck(0,2,3,7.4),deck(-5.75,-4.25,3.6,3),
        deck(5.75,-4.25,3.6,3),dial(0,-4.25,1.7)],
      plates:[hold(0,4.25),lever(-5.75,0),hold(-5.75,-4.25),lever(5.75,0),hold(5.75,-4.25)],
      bell:point(0,-4.25),rotors:[rotor(-5.75,0,5.5,1),rotor(5.75,0,5.5,3)],
      bridges:[bridge(-2.25,0,1.5,2.3,0),bridge(2.25,0,1.5,2.3,0),bridge(0,-2,2.15,1.45,2,4)]
    }),
  scene(4,'迟来的光','一束来自十二秒前的光，正好照亮你脚下的路。',
    '沿星轨逆行，接力抵达天球仪',[
      '先向右给转盘上弦，再去右下角留影。第二个你要跟着它过右桥。',
      '躲开摆锤去右上留影，第三轮从右上过横桥向左再留影。最后一轮在左下上弦直达。'
    ],{
      spawn:point(0,4.25),platforms:[deck(0,4.25,15.8,3),deck(-6,-4.25,3.8,3),
        deck(6,-4.25,3.8,3),deck(0,-4.25,3.6,3)],
      plates:[lever(3,4.25),hold(6,4.25),hold(6,-4.25),hold(0,-4.25),lever(-6,4.25)],
      bell:point(-6,-4.25),rotors:[rotor(6,0,5.5,0,1),rotor(-6,0,5.5,3,4)],
      bridges:[bridge(2.95,-4.25,2.3,2.3,2)],pendulums:[pendulum(6,0,3.9)]
    }),
  scene(5,'昨日合唱团','每个分身都在看你。原来，被留下的人也会记得。',
    '让四个过去的你一起推开钟门',[
      '两侧下方的踏板分别控制对面的转盘。先让两个分身为你开路。',
      '左下、右下各留一个分身。再分别穿过摆锤，去左右上方留影。最后从中间直达。'
    ],{
      spawn:point(0,4.25),platforms:[deck(0,4.25,16,3),deck(-6,-4.25,4,3),
        deck(6,-4.25,4,3),dial(0,-3.8,2.1)],
      plates:[hold(-6,4.25),hold(6,4.25),hold(-6,-4.25),hold(6,-4.25)],
      bell:point(0,-3.8),rotors:[rotor(-6,0,5.5,1),rotor(6,0,5.5,0)],
      bridges:[bridge(0,.65,2.4,4.7,2,3)],
      pendulums:[pendulum(-6,0,3.4),pendulum(6,0,3.4,Math.PI/2)]
    }),
  scene(5,'第十三响','十二声钟响，十二次告别。你把最后一次留给了谁？',
    '五个分身，六座踏板。让它们同时发光',[
      '从下往上。先点亮左下和右下，再分别沿桥向上，点亮两侧。',
      '第五个你留在中央最下方。最后一轮，到中央的桥头等一位老朋友。'
    ],{
      spawn:point(0,1.35),platforms:[dial(0,1.35,3.05),deck(0,5,2.6,1.6),
        deck(-6.35,1.35,3.5,3.5),deck(6.35,1.35,3.5,3.5),
        deck(-6.35,-4.1,3.5,3),deck(6.35,-4.1,3.5,3),
        deck(-3.75,1.35,1.7,1.9),deck(3.75,1.35,1.7,1.9),
        dial(0,-4.1,1.85),dial(3.25,-3.8,1.05)],
      plates:[hold(-6.35,1.35),hold(6.35,1.35),hold(-6.35,-4.1),hold(6.35,-4.1),
        hold(0,4.85),{...hold(3.25,-3.8),kind:'bird'}],
      bell:point(0,-4.1),
      bridges:[bridge(-6.35,-1.5,2.3,2.2,0),bridge(6.35,-1.5,2.3,2.2,1),
        bridge(0,-1.975,1.75,.95,5)]
    })
];
