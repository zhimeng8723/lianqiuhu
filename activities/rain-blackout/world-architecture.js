import { lampLayout } from './maps.js';

// Solid cover and street furniture are built from the same layout used for
// collision. Larger scenic buildings and moving machinery sit outside it.
const steel=0x485567,iron=0x1b2734,rubber=0x111a25,trim=0x97adb5,white=0xc2ced2;
const orange=0xe5802b,cyan=0x64e9ff,amber=0xffaf4a,red=0xff4431;
const sides=[-1,1];

export function streetKit(b,map,quality){
  const {box,pipe,halo,part,sign,pool}=b;
  const terminals=[];
  for(const {x,z,w,d,h,kind} of map.boxes){
    const isColumn=kind==='column', unit=kind==='generator', low=kind==='barrier';
    const skin=low?0x9da7aa:unit?0x344863:isColumn?0x8fa0a8:0x47596a;
    box(iron,x,h*.5,z,w-.16,h-.03,d-.16);
    box(skin,x,h*.5,z,w-.04,h-.25,d-.055);
    box(steel,x,.105,z,w,.21,d);
    box(iron,x,h-.095,z,w,.19,d);
    box(trim,x,h-.18,z,w+.012,.025,d+.012);
    for(const s of sides){
      const face=z+s*(d*.5-.012);
      for(const r of sides){
        box(iron,x+(w*.5-.113)*r,h*.5,z+(d*.5-.12)*s,.23,h,.24);
        box(trim,x+(w*.5-.113)*r,h*.5,face+.014*s,.1,h-.13,.024);
        for(const y of [.22,h-.25]){
          box(unit||isColumn?orange:trim,x+(w*.5-.135)*r,y,face+.024*s,.24,.133,.039);
          if(quality!=='low')pipe(rubber,x+(w*.5-.135)*r,y,face+.04*s,x+(w*.5-.135)*r,y,face+.055*s,.038);
        }
      }
      if(low){
        box(rubber,x,h*.57,face,w-.51,.36,.032);
        for(let i=-6;i<=6;i++){
          box(i===0?white:orange,x+i*.267,h*.57,face+s*.019,.125,.307,.029,'metal',0,0,.46);
        }
        box(amber,x,h-.074,face+.02*s,.61,.05,.035,'bloom');
      }else if(unit){
        box(iron,x,h*.51,face,w-.53,1.84,.045);
        box(steel,x+.98,h*.54,face+.024*s,.75,1.43,.058);
        for(let i=0;i<9;i++){
          box(i===0?trim:steel,x-.52,.78+i*.17,face+.037*s,1.74,.073,.079,'metal',s*.4);
        }
        for(let i=0;i<3;i++)box(i===0?red:cyan,x+.97,1.27+i*.21,face+.061*s,.42,.058,.028,'bloom');
        sign('高压设备','⚠   H I G H   V O L T A G E',x+.95,.63,face+.068*s,.97,.32,s<0?Math.PI:0,'#ffbf54');
        box(orange,x,h-.38,face+.016*s,w-.5,.18,.054);
        for(const r of sides)pipe(steel,x+(w*.5-.01)*s,.2,z+r*.74,x+(w*.5-.01)*s,h-.1,z+r*.74,.11);
        box(rubber,x+(w*.5)*s,h*.52,z,.072,1.95,1.11);
        for(let j=0;j<9;j++)box(trim,x+(w*.5+.045)*s,.73+j*.19,z,.045,.093,.94);
        box(cyan,x+(w*.5+.067)*s,h-.31,z,.056,.083,1.3,'bloom');
      }else if(isColumn){
        box(steel,x,1.25,face,w-.38,1.94,.061);
        box(orange,x,1.92,z,w+.072,.38,d+.072);
        box(iron,x,2.2,z,w+.08,.16,d+.08);
        box(cyan,x,2.21,z,w+.085,.052,d+.087,'bloom');
        box(steel,x,6.6,z,w+.11,.41,d+.11);
        box(rubber,x,4.47,face,.84,3.59,.046);
        box(amber,x,4.44,face+s*.03,.123,3.44,.056,'bloom');
        for(const r of sides)pipe(steel,x+s*(w*.5+.01),.12,z+r*.61,x+s*(w*.5+.01),h,z+r*.61,.085);
      }else{
        box(iron,x,h*.52,face,w-.64,h-.76,.03);
        box(steel,x,h*.52,face+.021*s,w-.81,h-.91,.028);
        const count=Math.max(4,Math.round((w-.9)/.28));
        for(let j=0;j<count;j++){
          box(skin,x+((j+.5)/count-.5)*(w-.91),h*.51,face+.046*s,.129,h-.96,.061);
        }
        for(const r of sides){
          box(orange,x+r*w*.28,h*.5,face+.067*s,.082,h-.24,.052);
          box(rubber,x+r*w*.28,.38,face+.092*s,.185,.21,.068);
          box(trim,x+r*w*.28,.38,face+.13*s,.106,.081,.028);
        }
        box(iron,x+s*(w*.5-.018),h*.55,z,.061,.59,d-.72);
        box(trim,x+s*(w*.5+.026),h*.55,z,.03,.15,d-.74);
        sign('G  //  02','CARGO   ·   红豆站',x,.65,face+.106*s,.97,.345,s<0?Math.PI:0,'#e5f5f9','#283745');
      }
    }
  }
  for(const [i,{x,z}] of map.terminals.entries()){
    const refs=[];
    // Open-frame service beacon. The player can trigger it from either side.
    box(iron,x,.054,z,1.3,.102,.72);
    box(steel,x,.74,z,.31,1.31,.28);
    for(const s of sides){
      box(orange,x+s*.37,.68,z,.088,1.23,.16);
      box(iron,x,1.237,z,.93,.67,.29);
      refs.push(box(cyan,x,1.25,z+s*.15,.74,.46,.041,'bloom'));
      for(let j=0;j<3;j++)box(iron,x-.12,1.14+j*.108,z+s*.176,.45,.037,.018);
      refs.push(box(cyan,x+s*.385,.53,z,.088,.61,.177,'bloom'));
    }
    refs.push(halo(cyan,x,1.6,z,1.58,.67),pool(cyan,x,z,4.3,3.65));
    refs.push(part('torus',cyan,x,.034,z,1.56,1.56,1.56,'bloom',-Math.PI/2));
    sign('0'+(i+1)+'   供能','RELAY   /   LQL',x,.87,z+.16,.71,.209);
    terminals.push(refs);
  }
  return terminals;
}

export function skyline(b,rng,map,quality){
  const {box,pipe,part}=b;
  for(const s of sides){
    for(let row=0;row<2;row++){
      for(let i=-6;i<=6;i++){
        const x=i*16+rng()*6,z=(73+rng()*12+row*28)*s+(s<0&&map.id===0?-18:0);
        const h=10+rng()**2*(row?65:48),w=10+rng()*7,d=12+rng()*7;
        const tint=rng()>.5?0x182637:0x202f42;
        if(quality==='low'&&row)continue;
        box(tint,x,h/2-3,z,w,h,d,'city');
        box(iron,x,h-2.9,z,w+.5,.49,d+.5);
        box(steel,x,h-2.8,z,w*.59,2.3,d*.67);
        if(h>35){
          pipe(steel,x,h-2,z,x,h+5,z,.17);
          box(red,x,h+5,z,.32,.43,.32,'bloom');
          box(cyan,x,h-4,z,w+.3,.23,d+.3,'mains');
        }
        if(i%2===0)for(const r of sides)box(trim,x+r*(w/2-.37),h*.5-3,z,.35,h,d+.22);
      }
    }
    for(let j=-5;j<5;j++){
      let x=(60+24*rng())*s,z=j*18,h=12+rng()*36;
      box(0x152638,x,h*.5-3,z,18,h,15,'city');
      box(iron,x,h-3,z,18.5,.72,15.5);
      if(j%3===0)box(amber,x,h-4,z,18.1,.32,15.1,'mains');
    }
  }
  // The terraced gold tower and red rooftop dome of the G district.
  const az=map.id===2?-33:-68;
  for(let j=0;j<7;j++){
    box(0x334050,33+j*.56,j*6,az,20-j*1.38,6.1,18-j*.89,'city');
    box(0xa89a78,33+j*.56,j*6+3,az,20.46-j*1.38,.7,18.42-j*.89);
    box(amber,33+j*.56,j*6+2.57,az,20.2-j*1.38,.113,18.23-j*.89,'mains');
  }
  box(0xb7b6ad,-38,4,az,23,13,15,'city');
  part('dome',0xb6442f,-38,10,az,9.6,6.5,7.2);
  pipe(trim,-38,12,az,-38,19,az,.095);
}

export function beanStation(b,map){
  const {box,pipe,halo,sign,rig}=b;
  const x=map.id===2?-28:-19.35, y=map.id===2?5:3.85;
  for(const s of sides){
    box(0x808889,x+s*1.25,y-.95,-6,1.17,1.35,125);
    box(iron,x+s*1.25,y-1.56,-6,1.24,.29,125);
    box(steel,x+s*.72,y-.23,-6,.22,.28,125);
    box(trim,x+s*1.91,y-.65,-6,.17,.24,125);
    box(amber,x+s*1.913,y-.57,-6,.186,.05,125,'mains');
  }
  for(let z=-63;z<57;z+=10){
    box(0x80909b,x,y*.29-1.45,z,1.45,y+3.2,1.68);
    box(0xabb4b3,x,y-1.43,z,4.28,.67,2.13);
    box(iron,x,y-.44,z,3.95,.21,10);
    for(const s of sides){
      pipe(trim,x,y-3,z,x+s*1.78,y-1.35,z,.28);
      pipe(steel,x+s*2.17,y-.63,z,x+s*2.17,y+5.39,z,.093);
      pipe(iron,x+s*.71,y+4.32,z,x+s*.71,y+4.32,z+10,.028);
      pipe(iron,x+s*.71,y+4.93,z,x+s*.71,y+4.93,z+10,.028);
      pipe(steel,x+s*.71,y+4.32,z+5,x+s*.71,y+4.93,z+5,.023);
    }
    box(steel,x,y+5.19,z,4.6,.22,.22);
  }
  // Low-slung two-car heritage train. Detail is concentrated on the right
  // flank where the player stands, and the rear cab where the story opens.
  return rig(x,y,11,()=>{
    for(let j=-1;j<=1;j++){
      const z=j*9.61;
      box(0xc6ccb9,0,1.83,z,3.36,2.84,9.26);
      box(0x9e2325,0,.9,z,3.41,1.21,9.28);
      box(0xbe2e28,0,3.09,z,3.45,.51,9.33);
      box(iron,0,3.4,z,2.72,.19,8.97);
      box(steel,0,3.6,z,2,.34,3.46);
      box(0x17232c,0,.41,z,3.12,.44,9.43);
      for(const s of sides){
        box(iron,s*1.69,2.15,z,.086,1.33,9.14);
        box(amber,s*1.71,1.23,z,.052,.087,9.22);
        box(trim,s*1.71,.64,z,.062,.087,9.22);
        for(let i=-4;i<=4;i++){
          const door=Math.abs(i)===3;
          if(door)box(0xc64e35,s*1.748,1.68,z+i,.038,2.34,.96);
          box(door?0xffbc70:0xffdb9a,s*1.757,2.16,z+i,.06,door?.91:1.06,door?.72:.81,'mains');
          box(steel,s*1.797,2.56,z+i,.021,.058,.81);
          if(door){
            box(iron,s*1.793,1.68,z+i,.044,2.41,.046);
            box(trim,s*1.792,1.44,z+i-.14,.044,.29,.04);
          }else{
            box(0x443738,s*1.791,1.76,z+i,.026,.29,.62);
          }
        }
        for(const a of sides){
          pipe(rubber,-1.44,.39,z+a*3.2,1.44,.39,z+a*3.2,.49);
          box(iron,s*.79,2.1,z+a*4.64,1.53,1.39,.15);
          box(0x97cdda,s*.78,2.15,z+a*4.72,1.26,1.04,.028,'glass');
          box(red,s*1.26,.97,z+a*4.7,.31,.19,.12,'bloom');
          halo(red,s*1.26,.97,z+a*4.81,.71,.5);
        }
      }
      sign('红豆站   G','HONGDOU   /   LQ  07',1.743,1.024,z,2.91,.712,Math.PI/2,'#ffedc7','#7e1b20');
      sign('末班车','23:59    LAST TRAIN',0,3.013,z+4.72,2.08,.53,0,'#ffbe65','#172125');
    }
  });
}

function rib(b,color,x,y,z,w,h,r,mat='metal'){
  for(let i=0;i<24;i++){
    let a=i*Math.PI/24,e=(i+1)*Math.PI/24;
    b.pipe(color,x+w*Math.cos(a),y+h*Math.sin(a),z,
      x+w*Math.cos(e),y+h*Math.sin(e),z,r,mat);
  }
}

export function pavilion(b,map){
  const {box,pipe,part,halo,sign}=b;
  const z=map.id===2?-52:map.farZ-.7;
  const x=map.id===2?-15:0;
  // G24's curved white ribs close over a broad, two-storey glass shell.
  part('dome',0x9baeb7,x,1.2,z-11,20,12,11.4);
  part('dome',0x7798ae,x,1,z-8,18,10.8,8.29,'glass');
  for(let i=0;i<7;i++){
    const dz=z-.18*i*i, rise=9.63+i*.63;
    rib(b,i===1?cyan:white,x,.8,dz,16+i*.65,rise,i===1?.061:.278,i===1?'mains':'metal');
    if(i===0)rib(b,white,x,.8,z-.03,15.53,9.34,.12);
  }
  box(steel,x,3.95,z-.38,30,.28,.61);
  box(amber,x,4.11,z-.082,30,.063,.127,'mains');
  for(let i=-12;i<=12;i++){
    let y=9.15*Math.sqrt(1-(i/12)**2);
    pipe(trim,x+i*1.21,0,z-.64,x+i*1.21,y+.91,z-.64,.089);
  }
  box(iron,x,2.83,z+.09,10.6,5.71,.79);
  for(const s of sides){
    box(steel,x+s*2.1,2.4,z+.49,4.17,4.82,.21);
    box(0x577181,x+s*1.77,2.98,z+.61,2.37,.78,.128,'glass');
    box(cyan,x+s*4.57,2.36,z+.43,.167,4.72,.17,'bloom');
    box(amber,x+s*.09,2.2,z+.63,.08,4.37,.061,'bloom');
    halo(cyan,x+s*4.57,1.67,z+.65,1.23,2);
  }
  sign('白壳实验室','G24   /   LAKE   RESEARCH',x,6.42,z+.41,7.87,1.96);
  if(map.id===0){
    box(iron,0,2.52,map.nearZ+.43,33,5.3,.69);
    for(let i=-4;i<=4;i++){
      box(0x526e8b,i*3.56,2.24,map.nearZ+.067,3.48,3.88,.076,'glass');
      box(amber,i*3.56,4.37,map.nearZ,3.46,.068,.132,'mains');
    }
    sign('红豆站   G','HONGDOU    STATION',0,3.5,map.nearZ-.056,7.4,1.8,Math.PI);
  }
}

export function promenade(b,map,rng){
  const {box,pipe,halo,sign}=b;
  const w=map.halfWidth;
  // Enclosed passenger canopy at spawn; the centre opens into a skyline view.
  for(const s of sides){
    for(let i=0;i<4;i++){
      const z=map.nearZ-6*i;
      box(steel,s*(w+.21),5,z,.39,10.3,.59);
      pipe(trim,s*(w+.19),6.14,z,s*9,9.1,z,.147);
      pipe(trim,s*15.97,8.93,z,s*6,9.84,z,.16);
      box(0x54758c,s*11,9.43,z-2.92,10,.26,5.77,'glass',0,0,-s*.09);
      box(cyan,s*6.2,9.55,z-2.97,.133,.196,5.83,'mains');
    }
    for(let i=0;i<2;i++){
      const z=18.2+i*10.4;
      box(iron,s*9.5,6.12,z,6.76,1.92,.32);
      sign(s<0?'红豆站  G':'G2   二层横街',s<0?'HONGDOU   //   LAST TRAIN':'LAKESIDE   PROMENADE',s*9.5,6.12,z+.17,6.41,1.65,0,s<0?'#ffe6b7':'#c4ffff');
      box(steel,s*7.3,8.33,z,.081,2.74,.071);
      box(steel,s*11.8,8.13,z,.081,2.46,.071);
    }
    for(let i=0;i<45;i++){
      const z=map.nearZ-i*2;
      box(steel,s*(w+.08),.64,z,.13,1.29,.12);
      box(0x62798a,s*(w+.14),.53,z-1,.09,.86,1.9,'glass');
      box(trim,s*(w+.088),1.12,z-1,.125,.093,2);
      box(amber,s*(w+.09),.19,z-1,.17,.06,1.89,'mains');
    }
  }
  // A staggered row of offices behind the station and its service arcade.
  for(let i=0;i<6;i++){
    const z=25-15*i, h=21+rng()*17, x=w+8.4+(i%2)*2;
    box(0x273849,x,h/2,z,12,h,14.71,'city');
    for(const side of sides){
      box(white,x-6.13,h/2,z+side*7.25,.78,h,.47);
      box(steel,x-6.57,h/2,z+side*6.72,.27,h,.26);
    }
    for(let y=1;y<h;y+=3.2){
      box(trim,x-6.11,y,z,.65,.19,14.74);
      box(i%2?amber:cyan,x-6.55,y+.14,z,.13,.089,14.26,'mains');
    }
    box(0x486782,w+1.86,2.07,z,1.26,4.7,14.85,'glass');
    for(let j=0;j<=7;j++){
      box(trim,w+1.16,2.31,z-7.45+j*2.12,.29,4.59,.122);
    }
    box(iron,w+1.57,4.56,z,4,.51,14.84);
    box(amber,w-.28,4.42,z,.23,.08,14.25,'mains');
    sign('G  '+String(2+i).padStart(2,'0'),'红豆前线   //   SECTOR',w+1.01,2.58,z,5.91,1.62,-Math.PI/2);
  }
  for(const z of [10,-13,-36]){
    // Cross-street skyways and bundled power cables.
    box(iron,0,10.2,z,34,.51,2.59);
    box(0x4f7482,0,11.68,z,34,2.56,2.14,'glass');
    box(steel,0,13.06,z,34,.34,2.54);
    for(const s of sides){
      for(let i=-16;i<=16;i+=2){
        box(trim,i,11.6,z+1.13*s,.098,2.98,.084);
        pipe(steel,i,10.39,z+s*1.18,i+1.93,12.93,z+1.18*s,.067);
      }
      box(cyan,0,9.97,z+s*1.29,32,.084,.17,'mains');
      for(let j=-12;j<12;j++){
        const line=t=>10.21-2.25*(1-t*t/144);
        pipe(iron,j*1.31,line(j),z+2.25*s,(j+1)*1.31,line(j+1),z+2.25*s,.046);
      }
    }
    sign(z===10?'G2  ↘  临湖区':'G24  ↑  白壳','LAKE   FACILITY    //    24 H',0,11.58,z+1.35,7.82,2.06);
    halo(cyan,0,10.17,z+1.49,5,1.2);
  }
}

export function lab(b,map){
  const {box,pipe,halo,sign,part,rig}=b;
  const w=map.halfWidth;
  const fans=[];
  box(iron,0,10.9,-13,37,1,95);
  for(const s of sides){
    box(rubber,s*(w+.7),5,-13,1.15,11,95);
    box(steel,s*(w+.04),1,-13,.12,2,95);
    for(let j=0;j<12;j++){
      const z=map.nearZ-4-j*8;
      box(j%3===1?0x623e37:0x456274,s*(w+.017),4.1,z,.13,4.82,7.6,'glass');
      box(steel,s*w,4.12,z+3.9,.46,8.34,.36);
      box((j%3===1?red:cyan),s*(w-.16),6.4,z,.16,.094,7.29,'bloom');
      box(white,s*w,1.43,z,.21,.31,7.81);
      pipe(steel,s*(w-.08),6.42,z+3.9,s*12,9.99,z+3.9,.341);
      box(steel,0,9.44,z+3.9,33,.56,.49);
      box(steel,s*7.2,9.44,z+3.9,.67,.69,.69);
      box(0x9cbdca,s*5,10.32,z,4.3,.112,7.94);
      box(j%3===1?red:cyan,s*5,10.1,z,2.89,.139,5.53,'mains');
      for(let i=-2;i<=2;i++)box(rubber,s*5,9.98,z+i,3.91,.167,.11);
      if(j%3===0){
        sign('B 3   //   0'+(1+j/3),'白壳研究所    Λ    LABORATORY',s*(w-.23),4.07,z,5.62,1.64,-s*Math.PI/2);
      }else{
        for(let j=-2;j<=2;j++){
          pipe(iron,s*(w-.15),1.81,z+j,s*(w-.15),6.29,z+j,.071);
          box(cyan,s*(w-.21),2.4,z+j,.093,.061,.76,'mains');
        }
      }
    }
    for(let i=0;i<6;i++){
      const x=s*(8.63+i*.651),y=8.87+.73*(i%2);
      pipe(i%3===1?orange:trim,x,y,map.farZ,x,y,map.nearZ,.21);
      for(let j=0;j<12;j++)pipe(iron,x,y,29-j*8,x,y,29.22-j*8,.26);
    }
    for(let j=0;j<4;j++){
      const z=17-j*22;
      box(iron,s*11.1,6.7,z,4.04,1.03,2.4);
      box(red,s*11.1,6.43,z,4.13,.185,2.48,'bloom');
      halo(red,s*10.1,6.49,z+1.33,3.1,1.55);
      box(iron,s*6,6.99,z,11.85,.36,.41);
      pipe(trim,s*10.34,7,z,s*6,9.7,z,.134);
      box(amber,s*5.54,6.79,z,8.98,.063,.19,'mains');
    }
  }
  for(const z of [map.farZ-.15,map.nearZ+.15]){
    const dir=-Math.sign(z);
    box(steel,0,5,z,36.6,10.3,.29);
    box(iron,0,2.87,z+dir*.18,11.1,6.12,.23);
    for(const s of sides){
      box(trim,s*2.35,2.51,z+dir*.25,4.66,5.03,.24);
      box(red,s*.116,2.51,z+dir*.42,.08,5,.18,'bloom');
      box(orange,s*2.42,1.72,z+dir*.39,4.58,.31,.12);
      for(let j=0;j<12;j++)box(steel,s*2.42,2.34+j*.21,z+dir*.41,4.18,.047,.08);
      const x=s*10.5,y=5;
      part('torus',iron,x,y,z+dir*.35,4.2,4.2,4.2);
      part('torus',cyan,x,y,z+dir*.42,3.91,3.91,3.91,'mains');
      pipe(iron,x,y,z+dir*.15,x,y,z+dir*.32,3.84);
      const fan=rig(x,y,z+dir*.56,()=>{
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6;
          box(trim,2.11*Math.cos(a),2.11*Math.sin(a),0,3.03,.55,.22,'metal',0,0,a+.21);
        }
        pipe(iron,0,0,-.18,0,0,.18,.91);
      });
      fans.push(fan);
    }
    sign('能源升降井','TURBINE    //    EXIT',0,6.42,z+dir*.46,8.62,2.18,dir===1?0:Math.PI,'#ffbd73');
  }
  return fans;
}

export function platform(b,map){
  const {box,pipe,halo,part,rig}=b;
  const lifts=[];
  for(const s of sides){
    const x=(map.halfWidth+.08)*s;
    box(iron,x,-.62,-1,.41,1.49,46);
    box(amber,x,.101,-1,.46,.07,46,'bloom');
    box(iron,0,-.62,s*23-1,42,1.5,.59);
    box(cyan,0,.091,s*23-1,42,.064,.59,'bloom');
    for(let i=-3;i<=3;i++){
      box(iron,x,.44,i*6-1,.64,.91,.72);
      box(red,x,.84,i*6-1,.67,.11,.75,'bloom');
      box(iron,i*6,.44,s*23-1,.64,.91,.72);
      box(cyan,i*6,.84,s*23-1,.67,.11,.75,'bloom');
    }
    for(let i=-1;i<=1;i++){
      const z=i*18-1;
      const support=rig(s*24.1,-12,z,()=>{
        box(iron,0,4.52,0,3.6,12.9,3.57);
        for(const a of sides){
          box(trim,a*1.85,4.07,0,.31,13.89,3.66);
          box(red,-s*2.03,6.09,a*1.41,.15,9.5,.28,'bloom');
          for(let j=0;j<6;j++)box(steel,0,2.11+j*1.51,0,4.12,.32,4.02);
        }
        box(orange,0,10.48,0,4.18,.69,4.17);
        pipe(iron,0,10.7,0,0,12.37,0,1.15);
        pipe(red,0,11.87,0,0,12.4,0,1.2,'bloom');
        halo(red,0,12.66,0,4,3);
      });
      lifts.push({support,phase:i===0?2:3});
    }
    for(const j of sides){
      const x=s*24,z=j*25-1;
      pipe(iron,x,-3,z,x,14,z,1.1);
      pipe(trim,x,-3,z,x-s*3,14,z-j*2,.3);
      pipe(cyan,x,11,z,x,13.3,z,1.14,'mains');
      box(steel,x,14,z,4.7,1.1,3.98);
      halo(cyan,x,14,z-.85,4.6,3.33);
    }
  }
  const rotor=rig(0,5.3,-26.4,()=>{
    for(const r of [10.4,11.1,12.3]){
      part('torus',r===11.1?cyan:iron,0,0,0,r,r,r,r===11.1?'bloom':'metal');
    }
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24, c=Math.cos(a),s=Math.sin(a);
      box(i%4===0?trim:steel,11.54*c,11.54*s,0,i%4===0?3.31:1.5,.59,1.55,'metal',0,0,a);
      if(i%4===0)box(amber,10.61*c,10.61*s,.93,.84,.26,.32,'bloom',0,0,a);
    }
  });
  return {lifts,rotor};
}

export function fixtures(b,map,quality){
  const {box,pipe,halo,veil,pool}=b;
  const lights=[];
  const lab=map.id===1;
  function lamp(x,y,z,hue){
    const color=lab?red:hue;
    box(iron,x,y+.182,z,.82,.27,1.56);
    const refs=[box(color,x,y,z,.73,.125,1.35,'bloom'),
      pool(color,x,z,9.9,11.3),halo(color,x,y-.127,z,2.83,1.56)];
    if(quality==='high'||quality==='ray')refs.push(veil(color,x,y,z,4.31));
    lights.push({x,y,z,refs,color,broken:false});
  }
  for(const {x,y,z,side:s,index:i} of lampLayout(map)){
    const poleX=s*(map.halfWidth+.45);
    if(!lab){
      pipe(iron,poleX,-.53,z,poleX,y-.35,z,.154);
      pipe(steel,poleX,y-.36,z,poleX-s*.64,y+.21,z,.136);
      box(steel,poleX-s*1.76,y+.21,z,2.44,.23,.29);
      box(amber,poleX,1.8,z,.32,.21,.34,'bloom');
    }else pipe(steel,x,y,z,x,10.6,z,.092);
    lamp(x,y,z,i%3===0?cyan:amber);
  }
  return lights;
}
