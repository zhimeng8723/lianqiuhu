"use strict";

const PixelVillagers = (() => {
  // Short, straight stretches of the E district's paved paths, in plan coordinates.
  const residents = [
    {
      id:"carpenter", name:"阿栗", trade:"木匠", from:[331.2,723.75], to:[341.6,724.55], start:.14, speed:1.15,
      greeting:"刚从春笋站上来？当心脚下，我刚换了最后一级台阶。",
      questions:[
        ["哪里能盖房子？","沿这条石路往庭院走，金色光环就是方境的入口。进去采点木头，先给自己搭个能避雨的小屋吧。"],
        ["你在忙什么？","钟伯想要一把不会吱呀响的椅子。可他每坐一下，口袋里那一串发条就响一次！"]
      ]
    },
    {
      id:"clockmaker", name:"钟伯", trade:"钟表匠", from:[353.3,727.2], to:[372,730.7], start:.38, speed:.92,
      greeting:"嘘，听见了吗？我兜里的怀表和塔顶的大钟，今天总算走到一块儿了。",
      questions:[
        ["去哪儿看钟塔？","打开地图，在 E 区选「像素小镇 · 方块山与钟塔」。从那里看，红砖钟塔正好从山后探出头。"],
        ["怀表准吗？","每天慢一小会儿。我把它拨快了两分钟，结果今天赶火车，还是输给了石阶。"]
      ]
    },
    {
      id:"gardener", name:"小禾", trade:"园丁", from:[187.4,733.2], to:[188.3,747.8], start:.79, speed:1.02,
      greeting:"来溪谷赏花呀？我刚沿着小溪走了一圈，鞋底还粘着两片花瓣。",
      questions:[
        ["峡谷怎么走？","沿溪谷花园的小路往南，找金色光环。进了方块峡谷，记得和队友商量好各走哪条路。"],
        ["帽子上的花呢？","这朵是阿栗用边角料刻的。下雨天别人都把花收回屋，我的还能戴着出门。"]
      ]
    },
    {
      id:"miner", name:"石头", trade:"矿工", from:[305.5,785.65], to:[322,784], start:.07, speed:1.28, road:"main",
      greeting:"见过那辆小矿车吗？今早它拉来的第一车货，是给大家吃的热包子！",
      questions:[
        ["怎么加入工程队？","往两座方块山中间看，走到金矿石旁就能参加愚公移山。先开采方块，再把铁路铺起来。"],
        ["矿灯借我看看？","灯罩是钟伯用旧表壳做的。你看，边上还留着一圈小刻度。"]
      ]
    }
  ];
  const steps = 16;
  const strideMeters = 1.04;

  function create(campus) {
    const villagers = residents.map(person => {
      const [x,z] = campus.mapPoint(person.from), [endX,endZ] = campus.mapPoint(person.to);
      const dx = endX-x, dz = endZ-z;
      const {lift} = campus.streetRoutes.find(route => route.zone==="E" && route.kind===(person.road || "garden"));
      const yaw = Math.atan2(dx,-dz);
      const v = {...person, x:x+dx*person.start, z:z+dz*person.start, lift, length:Math.hypot(dx,dz),
        yaw:yaw+Math.PI, pathYaw:yaw, direction:-1, progress:person.start,
        restSeconds:0, blinkSeconds:person.start*4, gait:0};
      v.floor = campus.ground(v.x,v.z);
      return v;
    });

    function nearby(x,z,floor,radius=4.5) {
      return villagers.find(v => Math.abs(v.x-x)<=radius && Math.abs(v.floor-floor)<1 && Math.hypot(v.x-x,v.z-z)<=radius);
    }

    function advance(v,dt,eye,talking) {
      const dx=eye[0]-v.x, dz=eye[2]-v.z;
      // Give way to a walker in the path without trapping either of them.
      const ahead=(dx*Math.sin(v.pathYaw)-dz*Math.cos(v.pathYaw))*v.direction;
      if (!talking && ahead>0 && Math.abs(eye[1]-v.floor-1.7)<1 && dx*dx+dz*dz<1.35**2) {
        v.direction*=-1;
        v.restSeconds=.9;
      }
      const goal=talking ? Math.atan2(dx,-dz) : v.pathYaw+(v.direction<0 ? Math.PI : 0);
      const turn=Math.atan2(Math.sin(goal-v.yaw),Math.cos(goal-v.yaw));
      v.yaw+=talking ? turn : Math.sign(turn)*Math.min(Math.abs(turn),dt*4.5);
      if (talking || v.restSeconds>0 || Math.abs(turn)>.12) {
        v.restSeconds=Math.max(0,v.restSeconds-dt);
        return false;
      }
      const delta=v.direction*dt*v.speed;
      const next=Math.max(0,Math.min(1,v.progress+delta/v.length));
      const meters=(next-v.progress)*v.length;
      v.x+=Math.sin(v.pathYaw)*meters;
      v.z-=Math.cos(v.pathYaw)*meters;
      v.floor=campus.ground(v.x,v.z);
      v.gait=(v.gait+Math.abs(meters)/strideMeters)%1;
      v.progress=next;
      if (next===0 || next===1) {
        v.direction*=-1;
        v.restSeconds=1.2;
      }
      return true;
    }

    function draw(objects,dt,cam,speaker,hints) {
      if (!cam.glasses) return;
      const [x,y,z]=cam.eye;
      for (const v of villagers) {
        const distanceSq=(v.x-x)**2+(v.floor-y)**2+(v.z-z)**2;
        if (distanceSq>70**2) continue;
        const walking=advance(v,dt,cam.eye,v===speaker);
        const pose=walking ? Math.round(v.gait*steps)%steps : steps;
        const bob=walking ? .033*Math.abs(Math.sin(v.gait*2*Math.PI)) : 0;
        const id="villager-"+v.id, feet=v.floor+v.lift;
        v.blinkSeconds=(v.blinkSeconds+dt)%4.2;
        const position=[v.x,feet+bob,v.z];
        objects.push({model:id,id,yaw:v.yaw,position},
          {model:v.blinkSeconds<.13 ? "villager-blink" : "villager-eyes",id:id+"-eyes",yaw:v.yaw,position},
          {model:"villager-step-"+pose,id:id+"-step",yaw:v.yaw,position:[v.x,feet,v.z]});
        if (hints && !speaker && distanceSq<14**2) {
          objects.push({model:"villager-speech",id:id+"-speech",yaw:Math.atan2(x-v.x,v.z-z),position:[v.x,feet+2.34+bob,v.z]});
        }
      }
    }
    return {nearby,draw};
  }

  return {create,residents,steps};
})();
