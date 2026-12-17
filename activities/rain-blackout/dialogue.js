// Each line is the subtitle and the lookup key for its section of the Mandarin track.
export const voiceCues = new Map();
function cue(startSec,durationSec,text) {
  voiceCues.set(text,{startSec,durationSec});
  return text;
}

export const lines = {
  departure:cue(0.00,4.01,'红豆站　／　开往贝壳站的末班列车，即将出发。'),
  brake:cue(4.09,3.61,'红豆站　／　紧急制动。请乘客留在车厢内。'),
  blackout:cue(7.78,5.41,'调度台　／　能听见我说话吗？这一带都停电了，二层横街还有个中继站。'),
  signal:cue(13.27,5.55,'调度台　／　信号来自白壳实验室，你看桥下，有个大家伙正在往上浮。'),
  time:cue(18.90,4.74,'调度台　／　你的凝时模组还能用。看到蓝光了吗？试试让雨停下来。'),
  patrol:cue(23.72,4.02,'调度台　／　前面的巡逻机失控了，咱们得先把线路接上。'),
  restart:cue(27.82,3.81,'调度台　／　异常信号消失了。练秋湖的网络正在重启。'),
  lights:cue(31.71,3.97,'调度台　／　你看，湖边的灯又亮起来了，车站也亮了。'),
  arrival:cue(35.76,5.00,'红豆站　／　列车恢复运行。下一站，贝壳站。'),
  home:cue(40.84,2.47,'调度台　／　雨终于停了，欢迎回家。'),
  shield:cue(43.39,4.02,'调度台　／　先打浮游体，紫色的相移蜂用凝时或潮汐四连击。'),
  rings:cue(47.49,4.20,'调度台　／　两道冲击环！连续躲过两次，反击伤害翻倍。'),
  tracking:cue(51.77,3.86,'调度台　／　它盯上你了！等地面变红，再换个方向闪移。'),
  rise:cue(55.71,2.72,'调度台　／　湖面不对劲，快往后退！'),
  exposed:cue(58.51,2.10,'调度台　／　护盾没了，快打巨像！'),
  relay:cue(60.69,4.19,'调度台　／　去金色标记那儿接通中继站，守卫就会停下来。'),
  escort:cue(64.96,3.68,'急救组　／　待在救援机的光圈里，用凝时还能让它加速。'),
  lift:cue(68.72,4.27,'急救组　／　壁垒挡住了升降梯！用震岳破甲，或凝时后用极光打核心。'),
  surge:cue(73.07,4.76,'调度台　／　身后的电墙追上来了，用凝时拦住它，快去闸门！'),
  crystals:cue(77.91,4.27,'调度台　／　三枚晶体都得打碎，先打哪一枚，就能带走它的能力。'),
  pickup:cue(82.26,3.46,'调度台　／　快去捡起那块电芯，然后往湖面撤。'),
  reflect:cue(85.80,3.81,'急救组　／　朝光球闪移就能反弹。先用凝时，反击更强。'),
  rail:cue(89.69,3.34,'抢修车　／　咱们往左走，穿过那个蓝色的缺口。'),
  descent:cue(93.11,1.68,'升降梯开始下行。'),
  escape:cue(94.87,2.12,'闸门关上了，安全了。'),
  platform:cue(97.07,2.00,'你听，水下有动静。')
};

export const crossings = {1:lines.descent, 3:lines.escape, 2:lines.platform};
