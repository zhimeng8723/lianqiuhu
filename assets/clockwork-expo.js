"use strict";

const ClockworkExpo=(()=>{
  const brass=0xd8a553, highlight=0xf2cb83, bronze=0x6a4933, iron=0x34474a;
  const brick=0xa8553e, cream=0xffe8ba, enamel=0x23666c, copper=0xb87749;
  const tau=Math.PI*2;
  const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);

  // Keep the models and stable instance IDs local to this build of the virtual town.
  function movingPart(mesh,model,build,position,yaw,animate){
    const motion=mesh.motion??={models:{},items:[],animations:[],at(timeS,camera){
      for(const update of this.animations)update(timeS,camera);
      return this.items;
    }};
    if(!motion.models[model]){
      const local=new Lake3D.Mesh();
      build(local);
      motion.models[model]=new Float32Array(local.data);
    }
    const item={model,id:"expo-"+motion.items.length,position,yaw};
    motion.items.push(item);
    if(animate)motion.animations.push((timeS,camera)=>animate(item,timeS,camera));
    return item;
  }

  // Upright wheels spin before the wall's yaw. Roof wheels turn around world Y.
  function wheel(mesh,center,yaw,radius,teeth,horizontal=false){
    const rateRadPerSec=3.75/teeth;
    const model="expo-wheel-"+radius+"-"+teeth+(horizontal?"-roof":"");
    return movingPart(mesh,model,local=>{
      const point=horizontal ? (u,h,d)=>[u,d,h] : (u,h,d)=>[u,h,d];
      wheelModel(local,point,radius,Math.abs(teeth));
      if(!horizontal)for(let i=9;i<local.data.length;i+=10)local.data[i]=Lake3D.Mesh.expoGear+.5+rateRadPerSec;
    },center,yaw,horizontal ? (item,timeS)=>{item.yaw=yaw+timeS*rateRadPerSec;} : null);
  }

  function wheelModel(mesh,point,radius,teeth){
    const rim=(angle,r,d)=>point(Math.cos(angle)*r,Math.sin(angle)*r,d);
    const sections=teeth*4;
    for(let i=0;i<sections;i++){
      const a=tau*i/sections,b=tau*(i+1)/sections;
      const outer=j=>radius*([.88,1,1,.88][j%4]);
      const r=outer(i),s=outer(i+1),inside=radius*.72,depth=radius*.09;
      for(const side of [-depth,depth])
        mesh.quad(rim(a,inside,side),rim(a,r,side),rim(b,s,side),rim(b,inside,side),brass);
      mesh.quad(rim(a,r,-depth),rim(b,s,-depth),rim(b,s,depth),rim(a,r,depth),bronze);
      mesh.quad(rim(a,inside,depth),rim(b,inside,depth),rim(b,inside,-depth),rim(a,inside,-depth),copper);
    }
    for(let i=0;i<6;i++)mesh.beam(point(0,0,0),rim(tau*i/6,radius*.77,0),radius*.075,brass,5);
    mesh.beam(point(0,0,-radius*.16),point(0,0,radius*.16),radius*.21,bronze,12);
  }

  function clock(mesh,point,r){
    mesh.beam(point(0,0,-.32),point(0,0,.22),r,brass,32);
    mesh.beam(point(0,0,.21),point(0,0,.27),r*.87,cream,32);
    for(let i=0;i<12;i++){
      const t=i*tau/12,at=s=>point(r*s*Math.sin(t),r*s*Math.cos(t),.30);
      mesh.beam(at(i%3 ? .69 : .59),at(.79),i%3 ? .075 : .13,bronze,5);
    }
    mesh.beam(point(0,0,.39),point(-r*.45,r*.26,.39),.17,iron,5);
    mesh.beam(point(0,0,.42),point(r*.55,r*.38,.42),.12,iron,5);
    mesh.beam(point(0,0,.37),point(0,0,.53),.26,copper,10);
  }

  function tower(mesh,wing,base){
    const [x,z]=mix(wing[0],wing[2],.5);
    const yaw=Math.atan2(wing[1][1]-wing[0][1],wing[1][0]-wing[0][0]);
    const roof=base+CampusPlan.harborLandingRise+28.05;
    const block=(y,w,h,color)=>mesh.box(x,roof+y,z,w,h,w,color,0,yaw);
    block(-.35,16.7,1.45,bronze);
    block(1.1,14.6,9.7,0x774230);
    block(10.8,15.6,.95,brass);
    block(11.75,11.5,4.3,enamel);
    block(15.8,12.2,.74,highlight);
    for(let side=0;side<4;side++){
      const t=yaw+side*Math.PI/2,c=Math.cos(t),s=Math.sin(t);
      const p=(u,y,d)=>[x+c*u-s*d,roof+y,z+s*u+c*d];
      clock(mesh,(u,h,d)=>p(u,6.1+h,7.37+d),4.25);
      const a=wing[side],b=wing[(side+1)%4];
      const depth=Math.hypot((a[0]+b[0])/2-x,(a[1]+b[1])/2-z)+.6;
      // Signed tooth counts keep both pinions turning against the driving wheel.
      wheel(mesh,p(0,-10,depth),t,5.65,20);
      // Place each pinion so the tip of one tooth faces a gap on the other rim.
      wheel(mesh,p(5.855,-15.855,depth),t,2.94,-10);
      wheel(mesh,p(-5.104,-4.288,depth),t,2.24,-8);
      for(const u of [-6.85,6.85]){
        mesh.beam(p(u,1.1,7.25),p(u,10.8,7.25),.42,brass,8);
        for(const h of [1.28,9.92])mesh.beam(p(u,h,7.25),p(u,h+.57,7.25),.68,bronze,8);
        mesh.beam(p(u,11.75,6.8),p(u,14.7,6.8),.52,copper,8,.15);
        mesh.ellipsoid(...p(u,14.75,6.8),.36,.48,.36,brass,16,8,5);
      }
      for(const u of [-4.8,-2.4,0,2.4,4.8])mesh.beam(p(u,12,5.7),p(u,15.8,5.7),.19,brass,8);
    }
    mesh.ellipsoid(x,roof+16.5,z,5.75,6.2,5.75,copper,0,24,12);
    for(let i=0;i<12;i++){
      const t=i*tau/12;
      const p=a=>[x+5.8*Math.cos(a)*Math.cos(t),roof+16.5+6.25*Math.sin(a),z+5.8*Math.cos(a)*Math.sin(t)];
      for(let j=0;j<6;j++)mesh.beam(p(j*Math.PI/12),p((j+1)*Math.PI/12),.14,brass,5);
    }
    mesh.beam([x,roof+22.5,z],[x,roof+26.5,z],.55,brass,8,.18);
    mesh.tri([x,roof+26.4,z],[x+2.6,roof+25.9,z],[x,roof+25.25,z],brick);
  }

  // Cross sections follow the surveyed walls, including the narrowing end of F8.
  function vault(mesh,sections,eave,rise){
    const steps=12;
    const point=(row,j)=>{
      const a=Math.PI*j/steps,[x,z]=mix(row[0],row[1],(1-Math.cos(a))/2);
      return [x,eave+rise(row)*Math.sin(a),z];
    };
    for(let i=0;i<sections.length;i++){
      const row=sections[i],next=sections[i+1];
      for(let j=0;j<steps;j++){
        const a=point(row,j),b=point(row,j+1);
        mesh.beam(a,b,i%3===0 ? .18 : .095,i%3===0 ? brass : bronze,5);
        if(next){
          mesh.quad(a,b,point(next,j+1),point(next,j),j%3===1 ? 0x839d9c : 0x648587);
          if(j%2===0)mesh.beam(a,point(next,j),.13,bronze,5);
        }
        if(i===0 || !next){
          const mid=mix(point(row,0),point(row,steps),.5);
          mesh.tri(mid,a,b,0x51767a,8);
          if(j%2===0)mesh.beam(mid,a,.15,brass,6);
        }
      }
    }
  }

  function conservatory(mesh,mapPoint,floor){
    const rows=CampusPlan.foldedSections.map(([x,back,front])=>[mapPoint([x,back]),mapPoint([x,front])]);
    const eave=floor+8.9,sections=[];
    for(let i=0;i<rows.length-1;i++){
      for(let j=0;j<4;j++)sections.push(rows[i].map((p,k)=>mix(p,rows[i+1][k],j/4)));
    }
    sections.push(rows.at(-1));
    vault(mesh,sections,eave,([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1])*.39);
    // The lantern drum meets the vault below its ridge, so there is no daylight gap.
    const [cx,cz]=mix(rows[3][0],rows[3][1],.5),cap=eave+13.8,r=7.35;
    const axis=h=>[cx,h,cz];
    mesh.beam(axis(eave+6),axis(cap),r,enamel,24);
    mesh.beam(axis(cap-2.7),axis(cap-2.35),r+.35,brass,24);
    mesh.beam(axis(cap-.4),axis(cap+.12),r+.45,bronze,24);
    mesh.ellipsoid(cx,cap,cz,r,5.9,r,0x678789,0,24,12);
    for(let i=0;i<16;i++){
      const t=i*tau/16;
      const rib=a=>[cx+(r+.12)*Math.cos(t)*Math.cos(a),cap+6*Math.sin(a),cz+(r+.12)*Math.sin(t)*Math.cos(a)];
      const [x,,z]=rib(0);
      mesh.beam([x,cap-3,z],rib(0),.16,brass,6);
      for(let j=0;j<6;j++)mesh.beam(rib(j*Math.PI/12),rib((j+1)*Math.PI/12),.14,brass,6);
    }
    mesh.beam(axis(cap+5.7),axis(cap+7.7),.6,brass,8,.16);
    const outline=rows.map(r=>r[0]).concat(rows.map(r=>r[1]).reverse());
    outline.forEach((a,i)=>{
      const b=outline[(i+1)%outline.length],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const bays=Math.ceil(length/4.3),yaw=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const p=(t,h)=>{const [x,z]=mix(a,b,t);return [x,floor+h,z];};
      mesh.quad(p(0,-.2),p(0,8.9),p(1,8.9),p(1,-.2),0x38565a,8);
      for(const [h,height,color] of [[-.2,1.4,brick],[1.2,.24,brass],[8.45,.55,bronze],[9,.22,brass]])
        mesh.box(...p(.5,h),length,height,.6,color,0,yaw);
      for(let j=0;j<bays;j++){
        mesh.box(...p(j/bays,0),.58,8.95,.67,brick,9,yaw);
        mesh.box(...p((j+.5)/bays,1.4),.12,5.6,.37,brass,0,yaw);
        const arch=k=>p((j+.5-.44*Math.cos(k*Math.PI/8))/bays,6.45+1.65*Math.sin(k*Math.PI/8));
        for(let k=0;k<8;k++)mesh.beam(arch(k),arch(k+1),.22,brass,5);
      }
    });
  }

  function barrelRoof(mesh,wing,y){
    const [a,b,c,d]=wing,longFirst=Math.hypot(b[0]-a[0],b[1]-a[1])>Math.hypot(d[0]-a[0],d[1]-a[1]);
    const start=longFirst ? [a,d] : [b,a],end=longFirst ? [b,c] : [c,d];
    const span=Math.hypot(start[0][0]-start[1][0],start[0][1]-start[1][1]);
    const sections=Array.from({length:11},(_,i)=>start.map((p,k)=>mix(p,end[k],i/10)));
    vault(mesh,sections,y+.32,()=>span*.32);
  }

  function windingKey(mesh,x,y,z){
    const p=(u,h,d)=>[x+u,y+h,z+d];
    mesh.beam(p(0,0,0),p(0,1.5,0),5.1,bronze,24,.88);
    wheel(mesh,p(0,2,0),0,5.2,16,true);
    mesh.beam(p(0,2,0),p(0,9.2,0),.87,brass,12);
    for(const side of [-1,1]){
      const loop=a=>p(side*2.15+2.45*Math.cos(a),10.15+2.22*Math.sin(a),0);
      for(let i=0;i<24;i++)mesh.beam(loop(i*tau/24),loop((i+1)*tau/24),.68,highlight,8);
    }
  }

  function orrery(mesh,x,y,z){
    mesh.beam([x,y,z],[x,y+1.5,z],4.9,bronze,24,.8);
    mesh.beam([x,y+1.4,z],[x,y+5,z],1.6,brass,12,.55);
    const cy=y+7.2;
    mesh.ellipsoid(x,cy,z,1.7,1.7,1.7,copper,0,16,8);
    for(const tilt of [.22,1.19,2.25]){
      const orbit=t=>[x+4.5*Math.cos(t),cy+4.5*Math.sin(t)*Math.sin(tilt),z+4.5*Math.sin(t)*Math.cos(tilt)];
      for(let j=0;j<32;j++)mesh.beam(orbit(j*tau/32),orbit((j+1)*tau/32),.17,brass,6);
      mesh.ellipsoid(...orbit(tilt*2),.59,.59,.59,enamel,0,10,6);
    }
  }

  function airship(mesh,x,y,z,side,scale){
    const radiusX=side<0 ? 34 : 39,radiusZ=side<0 ? 23 : 27;
    const speedRadPerSec=side<0 ? .092 : -.078;
    movingPart(mesh,"expo-airship-"+scale,local=>airshipModel(local,scale),[x,y,z],0,(item,timeS)=>{
      const angle=timeS*speedRadPerSec+(side<0 ? Math.PI : 0);
      const c=Math.cos(angle),s=Math.sin(angle);
      item.position[0]=x+radiusX*c;
      item.position[1]=y+1.25*Math.sin(timeS*.43+side);
      item.position[2]=z+radiusZ*s;
      item.yaw=Math.atan2(radiusZ*c*speedRadPerSec,-radiusX*s*speedRadPerSec);
    });
  }

  function airshipModel(mesh,scale){
    const p=(u,h,d)=>[scale*u,scale*h,scale*d];
    const shell=(i,j)=>{
      const a=Math.PI*i/12,t=tau*j/16;
      return p(-14*Math.cos(a),4.65*Math.sin(a)*Math.cos(t),4.35*Math.sin(a)*Math.sin(t));
    };
    for(let i=0;i<12;i++)for(let j=0;j<16;j++){
      const a=shell(i,j),b=shell(i,j+1),d=shell(i+1,j),e=shell(i+1,j+1);
      mesh.quad(a,b,e,d,j%4===1 ? 0xe3bb7f : 0xf1d6a5);
      if([2,4,6,8,10].includes(i))mesh.beam(a,b,.12*scale,bronze,5);
      if(j%4===0)mesh.beam(a,d,.1*scale,brass,5);
    }
    for(const side of [-1,1]){
      mesh.quad(p(-8,0,side*2),p(-11,0,side*5.4),p(-15,0,side*5.7),p(-13.4,0,0),copper);
      mesh.quad(p(-8,side*1.5,0),p(-11,side*5.1,0),p(-14.6,side*5.4,0),p(-13.6,0,0),brick);
      for(const u of [-4,4])mesh.beam(p(u*1.3,-2.2,side*3.25),p(u,-6.65,side*.98),.105*scale,bronze,5);
    }
    mesh.box(...p(0,-7.4,0),9*scale,1.5*scale,2.5*scale,bronze);
    mesh.box(...p(0,-6.75,0),6.4*scale,1.3*scale,2.3*scale,enamel);
    mesh.box(...p(0,-5.45,0),7*scale,.25*scale,2.8*scale,brass);
    for(let i=-2;i<=2;i++)for(const side of [-1,1])mesh.box(...p(i*1.1,-6.52,side*1.16),.72*scale,.70*scale,.07*scale,cream);
  }

  function steamLaunch(mesh){
    const p=(u,h,d)=>[u,h,d];
    const frames=[[-8.1,.14],[-6.3,1.65],[-4,1.95],[3.7,1.95],[6.3,1.3],[8.6,.08]];
    for(let i=1;i<frames.length;i++){
      const [a,w]=frames[i-1],[b,v]=frames[i];
      for(const side of [-1,1]){
        mesh.quad(p(a,-.24,side*w*.7),p(a,.84,side*w),p(b,.84,side*v),p(b,-.24,side*v*.7),iron);
        mesh.quad(p(a,.84,side*w),p(a,1.06,side*w),p(b,1.06,side*v),p(b,.84,side*v),cream);
      }
      mesh.quad(p(a,1.06,-w),p(a,1.06,w),p(b,1.06,v),p(b,1.06,-v),copper);
    }
    for(const [u,w] of [frames[0],frames.at(-1)]){
      mesh.quad(p(u,-.24,-w*.7),p(u,-.24,w*.7),p(u,.84,w),p(u,.84,-w),iron);
      mesh.quad(p(u,.84,-w),p(u,.84,w),p(u,1.06,w),p(u,1.06,-w),cream);
    }
    mesh.box(-.4,1.06,0,7.9,1.55,2.85,cream);
    mesh.box(-.4,2.61,0,8.45,.26,3.35,enamel);
    mesh.box(-.4,2.6,0,8.5,.07,3.4,brass);
    mesh.box(-4.37,1.06,0,.08,1.48,.77,bronze);
    mesh.box(-4.42,1.67,0,.04,.7,.56,iron);
    for(const side of [-1,1]){
      for(let j=0;j<5;j++){
        const u=-3.4+1.45*j;
        mesh.box(u,1.53,side*1.44,1.16,.9,.08,brass);
        mesh.box(u,1.58,side*1.49,1.06,.8,.05,iron);
        mesh.box(u,1.58,side*1.52,.05,.8,.05,brass);
      }
      mesh.box(3.56,1.58,side*.63,.06,.8,1.05,iron);
      const buoy=a=>p(-4.41,1.91+.32*Math.sin(a),side*.93+.32*Math.cos(a));
      for(let j=0;j<16;j++)mesh.beam(buoy(tau*j/16),buoy(tau*(j+1)/16),.078,j%4 ? brick : cream,6);
      for(const [i,[u,w]] of frames.entries()){
        const post=h=>p(u,h,side*w);
        mesh.beam(post(1.06),post(1.91),.045,brass,6);
        if(i && i!==3)for(const h of [1.48,1.9])mesh.beam(p(frames[i-1][0],h,side*frames[i-1][1]),post(h),.04,brass,6);
      }
    }
    mesh.beam(p(.6,2.87,0),p(.6,5.25,0),.59,copper,12);
    mesh.beam(p(.6,4.85,0),p(.6,5.38,0),.62,iron,12);
    for(const h of [2.87,4.72,5.35])mesh.beam(p(.6,h,0),p(.6,h+.1,0),.65,brass,12);
    steam(mesh,p(.6,5.38,0),.68);
    mesh.beam(p(7.7,1.06,.52),p(7.7,3.22,.52),.036,brass,6);
    mesh.tri(p(7.7,3.2,.52),p(6.9,3,.78),p(7.7,2.8,.52),brick);
  }

  function paddleWake(){
    const mesh=new Lake3D.Mesh();
    for(const side of [-1,1]){
      for(let i=0;i<64;i++){
        const t=i/64, x=-.55-10.5*t, z=side*(2.2+1.8*t+.44*Math.sin(23*i));
        const w=.025+.075*(1-t), length=.08+.23*Math.cos(i)**2;
        const y=.012+.022*Math.sin(i*7);
        mesh.quad([x+length,y,z-side*.04],[x,y,z-w],[x-length,y,z+side*.04],[x,y,z+w],
          i%3 ? 0x85b7b7 : 0xdff6ef,0,[0,1,0]);
      }
    }
    return new Float32Array(mesh.data);
  }

  function balloon(mesh,size,color){
    const at=(h,r,t)=>[size*r*Math.cos(t),(14+h)*size,size*r*Math.sin(t)];
    const profile=[[-10,1.42],[-8,2.4],[-4,5.62],[0,7.1],[3,6.71],[5.5,5.32],[7,3.1],[7.7,0]];
    for(let i=0;i<24;i++){
      const a=tau*i/24,b=tau*(i+1)/24;
      for(let j=1;j<profile.length;j++){
        const low=profile[j-1],high=profile[j];
        mesh.quad(at(...low,a),at(...high,a),at(...high,b),at(...low,b),j===3 ? cream : i%4<2 ? color : 0xeed4a2);
        if(i%2===0)mesh.beam(at(...low,a),at(...high,a),.068*size,bronze,4);
      }
      if(i%6===0)mesh.beam(at(-10,1.42,a),at(-13,1.15,a),.042,bronze,5);
    }
    // Open wicker basket with a low rim so the passenger can look down.
    mesh.beam([0,-.12,0],[0,0,0],size,bronze,12);
    for(let i=0;i<12;i++){
      const a=tau*i/12,b=tau*(i+1)/12;
      const rim=(h,t)=>at(h-14,1+.15*h,t);
      for(let j=0;j<8;j++){
        const h=j/8,k=(j+1)/8;
        mesh.quad(rim(h,a),rim(k,a),rim(k,b),rim(h,b),(i+j)%2 ? copper : 0x99613e);
      }
      mesh.beam(rim(0,a),rim(1,a),.034,bronze,5);
      mesh.beam(rim(1,a),rim(1,b),.078,brass,8);
      mesh.beam(at(-10,1.42,a),at(-10,1.42,b),.09,brass,6);
    }
    mesh.beam([0,2.59,0],[0,2.86,0],.27,iron,10,1.25);
    mesh.beam([0,2.86,0],[0,3.65,0],.21,0xffb245,8,.18,7);
    for(const side of [-1,1])mesh.beam([0,2.7,0],at(-11,1.33,side*Math.PI/2),.045,bronze,6);
  }

  function landingStage(mesh,{center:[x,z],floor,yaw}){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    // The tiled quay and path decals sit above the walking surface.
    const p=(u,h,d)=>[x+c*u-s*d,floor+.24+h,z+s*u+c*d];
    for(let i=0;i<15;i++)mesh.box(...p(0,-.26,-.44+i*.35),4.8,.26,.34,i%2 ? copper : 0x966444,0,yaw);
    for(const side of [-1,1]){
      const post=(h,d)=>p(side*2.3,h,d);
      for(const d of [0,2.15,4.3]){
        mesh.beam(post(-.35,d),post(.86,d),.12,iron,8);
        mesh.beam(post(.84,d),post(.98,d),.15,brass,8);
        if(d)mesh.beam(post(.74,d-2.15),post(.74,d),.05,bronze,6);
      }
      mesh.ellipsoid(...post(1.08,4.3),.13,.17,.13,cream,7,8,5);
    }
  }

  function rideModel(mesh,site){
    const {kind,size,berth}=site, flying=kind==="balloon";
    const height=flying ? size*12.8 : .69, width=flying ? size*6.97 : 2.04;
    const gears=[-1,1].map(side=>wheel(mesh,[berth[0],berth[1]+height,berth[2]+side*width],site.yaw,flying ? size*size*2.12 : 1.55,12));
    const build=flying ? local=>balloon(local,size,size>1 ? claret : enamel) : steamLaunch;
    movingPart(mesh,flying ? site.id : "expo-boat",build,[...berth],site.yaw,(item,timeS,camera)=>{
      const ride=camera?.expoRide?.site.id===site.id ? camera.expoRide : null;
      const [x,y,z]=ride?.position ?? berth;
      const yaw=ride?.yaw ?? site.yaw;
      item.position[0]=x;item.position[1]=y;item.position[2]=z;item.yaw=yaw;
      for(let i=0;i<2;i++){
        const gear=gears[i], offset=i ? width : -width;
        gear.position[0]=x-offset*Math.sin(yaw);
        gear.position[1]=y+height;
        gear.position[2]=z+offset*Math.cos(yaw);
        gear.yaw=yaw;
      }
    });
    if(!flying)landingStage(mesh,site);
  }

  function waterfront(mesh,mapPoint,sites){
    for(const site of sites)rideModel(mesh,site);
    mesh.motion.models["expo-wake"]=paddleWake();
    for(const [from,to] of [[[223,420],[223,458]],[[243,462],[266,436]],[[333,441],[327,495]],[[358,381],[358,411]],[[337,505],[349,517]]]){
      const a=mapPoint(from),b=mapPoint(to),count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.36);
      const cord=(t,drop=0)=>{
        const [x,z]=mix(a,b,t);
        return [x,13.55-2.35*Math.sin(Math.PI*t)-drop,z];
      };
      for(let i=0;i<count;i++){
        mesh.beam(cord(i/count),cord((i+1)/count),.043,bronze,4);
        mesh.tri(cord((i+.09)/count),cord((i+.91)/count),cord((i+.53)/count,1.12),[claret,cream,enamel,brass][i%4],20);
      }
    }
  }

  // Shopfronts are hung from the masonry above head height along public streets.
  function frontage(mesh,a,b,y,sign){
    const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz),yaw=Math.atan2(dz,dx);
    const p=(u,h,d)=>[a[0]+(u*dx+d*dz)/w,y+h,a[1]+(u*dz-d*dx)/w];
    const bays=Math.max(1,Math.floor(w/5)),span=w/bays;
    for(let j=0;j<bays;j++){
      for(let k=0;k<7;k++){
        const u=span*(j+.08+k*.12),v=u+span*.12,tint=k%2===0 ? cream : sign ? brick : enamel;
        mesh.quad(p(u,0,.45),p(v,0,.45),p(v,-.62,2),p(u,-.62,2),tint);
        mesh.quad(p(u,-.62,2),p(v,-.62,2),p(v,-.94,2),p(u,-.94,2),tint);
      }
    }
    if(!sign)return;
    mesh.box(...p(w/2,.45,1.5),11.2,3.4,.45,brass,0,yaw);
    mesh.box(...p(w/2,.62,1.77),10.8,3.06,.14,enamel,0,yaw);
    const letters=[
      [[0,0,0,1],[0,1,.7,1],[0,.5,.55,.5],[0,0,.7,0]],
      [[0,0,.7,1],[0,1,.7,0]],
      [[0,0,0,1],[0,1,.62,1],[.62,1,.70,.76],[.70,.76,.62,.51],[.62,.51,0,.51]],
      [[0,.13,0,.87],[0,.87,.13,1],[.13,1,.57,1],[.57,1,.7,.87],[.7,.87,.7,.13],[.7,.13,.57,0],[.57,0,.13,0],[.13,0,0,.13]]
    ];
    letters.forEach((strokes,i)=>{
      const ink=(x,h)=>p(w/2+3.86-2*(i*1.05+x),1.12+1.96*h,1.89);
      for(const [x,h,u,v] of strokes)mesh.beam(ink(x,h),ink(u,v),.105,cream,6);
    });
  }

  const stone=0xe2bf8b, dark=0x493227, claret=0x8f3529;
  // Each frontage uses its own outward normal. The outlines wind clockwise on the plan.
  function facade(mesh,a,b,base,top,wall,portal,isTower){
    const dx=b[0]-a[0],dz=b[1]-a[1],width=Math.hypot(dx,dz),yaw=Math.atan2(dz,dx);
    const p=(u,y,d)=>[a[0]+(u*dx+d*dz)/width,y,a[1]+(u*dz-d*dx)/width];
    const slab=(u,y,d,w,h,depth,color,id=0)=>mesh.box(...p(u,y,d),w,h,depth,color,id,yaw);
    const panel=(l,r,y,h,d,color,id=0)=>mesh.quad(p(l,y,d),p(l,y+h,d),p(r,y+h,d),p(r,y,d),color,id);
    const band=(y,h,d,color)=>slab(width/2,y,.04,width+d,h,d,color);
    const count=Math.max(1,Math.round(width/4.65)),span=width/count;
    const foot=base-.6,transom=base+4.55;
    panel(0,width,foot,top-foot,0,wall,9);
    band(foot,1.1,.44,dark);
    band(base+.46,.26,.49,stone);
    band(transom,.36,.55,stone);
    band(transom+.36,.14,.65,bronze);
    band(top-.95,.45,.63,stone);
    band(top-.50,.28,.87,dark);
    band(top-.22,.28,1.07,brass);

    function archedWindow(mid,sill,crown,r){
      const spring=crown-r;
      const rim=(i,rad,d)=>p(mid-rad*Math.cos(i*Math.PI/8),spring+rad*Math.sin(i*Math.PI/8),d);
      panel(mid-r,mid+r,sill,spring-sill,.055,0x304946,8);
      for(let i=0;i<8;i++){
        mesh.tri(p(mid,spring,.055),rim(i,r,.055),rim(i+1,r,.055),0x304946,8);
        mesh.quad(rim(i,r,.17),rim(i,r+.22,.17),rim(i+1,r+.22,.17),rim(i+1,r,.17),i===3||i===4 ? highlight : stone);
        if(i%2===0 && i>0)mesh.beam(p(mid,spring,.11),rim(i,r,.11),.052,copper,4);
      }
      for(const side of [-1,1]){
        slab(mid+side*(r+.09),sill,.105,.18,spring-sill,.23,stone);
        panel(mid+side*r*.40-.055,mid+side*r*.40+.055,sill,spring-sill,.14,brass);
      }
      for(let y=spring;y>sill+.48;y-=1.55)panel(mid-r,mid+r,y-.06,.12,.15,copper);
      slab(mid,sill-.14,.14,2*r+.62,.21,.44,stone);
    }

    for(let i=0;i<count;i++){
      const mid=(i+.5)*span;
      if(span<2.5)continue;
      archedWindow(mid,base+.87,transom-.28,span*.305);
      archedWindow(mid,transom+.95,top-1.35,span*.324);
      if(i%2===0){
        slab(i*span,foot,.17,.54,top-foot,.48,wall,9);
        slab(i*span,top-1.32,.27,.79,.52,.60,stone);
        slab(i*span,transom-.26,.24,.72,.38,.53,brass);
      }
    }
    if(!portal || width<11)return;
    const mid=width/2,half=isTower ? 4.4 : 3.65;
    const cap=isTower ? base+8 : top-.28;
    slab(mid,base,.43,half*2,.1+cap-base,.74,wall,9);
    slab(mid,base,.86,half*1.40,4.28,.22,dark);
    for(const sign of [-1,1]){
      const u=mid+sign*(half-.32);
      slab(u,base,.84,.56,cap-base,1,stone);
      slab(u,base,.96,.86,1.08,1.2,bronze);
      slab(u,cap-.45,.96,.96,.45,1.2,brass);
      slab(mid+sign*1.14,base,1,2.14,3.98,.1,enamel);
      for(const y of [.6,2.3])panel(mid+sign*1.14-.86,mid+sign*1.14+.86,base+y,1.42,1.09,0x294443,8);
      slab(mid+sign*.23,base+1.23,1.12,.085,.77,.08,brass);
    }
    slab(mid,base+4.05,.87,half*2+.65,.32,1.3,brass);
    const arch=(i,r,d)=>p(mid-r*Math.cos(i*Math.PI/16),cap+r*Math.sin(i*Math.PI/16),d);
    for(let i=0;i<16;i++){
      mesh.tri(p(mid,cap,.81),arch(i,half,.81),arch(i+1,half,.81),dark);
      mesh.quad(arch(i,half,.97),arch(i+1,half,.97),arch(i+1,half+.43,.97),arch(i,half+.43,.97),stone);
      mesh.quad(arch(i,half+.43,.97),arch(i+1,half+.43,.97),arch(i+1,half+.43,-1.6),arch(i,half+.43,-1.6),copper,15);
    }
    if(isTower){
      wheel(mesh,p(mid,cap-.48,1.24),yaw,2.82,14);
      for(const sign of [-1,1])mesh.beam(p(mid+sign*2.1,base+4.4,1.1),p(mid+sign*2.1,cap-.5,1.1),.15,brass,8);
    }
    else{
      const center=cap-1.25;
      slab(mid,base+4.37,.86,half*1.62,cap-base-4.34,.16,iron);
      for(let i=-3;i<=3;i++)slab(mid+i*.73,base+4.48,.98,.095,cap-base-4.65,.12,copper);
      for(let h=base+5.22;h<center-2.7;h+=1.26)slab(mid,h,.98,5.67,.11,.13,brass);
      if(wall===0x754334 || wall===0xa25232)clock(mesh,(u,h,d)=>p(mid+u,center+h,1.19+d),2.85);
      else wheel(mesh,p(mid,center,1.35),yaw,3.12,16);
      for(const sign of [-1,1]){
        const x=mid+sign*(half+1.12);
        panel(x-.68,x+.68,base+4.7,cap-base-5.1,.54,claret);
        panel(x-.68,x+.68,base+5.03,.18,.57,highlight);
        mesh.beam(p(x-.86,cap-.3,.56),p(x+.86,cap-.3,.56),.08,brass);
      }
    }
  }

  function copperRoof(mesh,outline,y,cover,roofColor){
    // Miter the metal apron at both outer corners and the inside bends of the courts.
    const normals=outline.map(([x,z],i)=>{
      const [u,v]=outline[(i+1)%outline.length],w=Math.hypot(u-x,v-z);
      return [(z-v)/w,(u-x)/w];
    });
    const inset=outline.map(([x,z],i)=>{
      const a=normals.at(i-1),b=normals[i],scale=1.65/Math.max(.48,1+a[0]*b[0]+a[1]*b[1]);
      return [x+(a[0]+b[0])*scale,z+(a[1]+b[1])*scale];
    });
    cover(inset,y+2.75,roofColor);
    for(let i=0;i<outline.length;i++){
      const k=(i+1)%outline.length;
      const point=(ring,j,h)=>[ring[j][0],y+h,ring[j][1]];
      const a=point(outline,i,0),b=point(outline,k,0),c=point(inset,k,2.75),d=point(inset,i,2.75);
      mesh.quad(a,d,c,b,roofColor,15);
      mesh.beam(d,c,.16,brass,5);
      const seams=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/1.4);
      for(let j=0;j<seams;j++)mesh.beam(mix(a,b,j/seams),mix(d,c,j/seams),.058,bronze,4);
    }
  }

  function steam(mesh,[x,y,z],scale){
    // The red channel offsets the wave and green encodes distance from the flue.
    for(let i=0;i<10;i++){
      const t=i/9,h=scale*(.33+8*t),r=scale*(.43+1.15*Math.sin(t*2.42));
      const phase=Math.round(255*(.71*t+.15*Math.sin(x)+.15));
      mesh.ellipsoid(x+scale*(4.6*t*t+.41*Math.sin(13*t)),y+h,z+scale*(1.6*t+.55*Math.sin(i*1.8)),
        r,r*.92,r*.88,(phase<<16)+(Math.round(t*255)<<8),Lake3D.Mesh.expoSteam,8,5);
    }
  }

  function chimney(mesh,[x,z],y,height){
    const at=h=>[x,y+h,z];
    mesh.box(x,y-.15,z,2.46,1.65,2.46,bronze);
    mesh.beam(at(1.42),at(height),1.02,0x8c4630,12,.74,9);
    for(const h of [1.7,height*.67,height-.72,height-.22])
      mesh.beam(at(h),at(h+.22),1.18-.27*h/height,brass,12);
    mesh.beam(at(height),at(height+.06),.65,iron,12);
    if(height>9)steam(mesh,at(height),1.22);
  }

  function pavilion(mesh,lot,mapPoint,ground,cover){
    const code=lot.code || lot.style;
    const base=lot.quayY ?? Math.max(...lot.outline.map(p=>ground(...p)));
    const wings=CampusPlan.cityWings[code];
    const isTower=code==="square-tower";
    const top=base+Math.max(...wings.map(([levels])=>levels))*3.13+1.5;
    const wall=({F2:0x974531,F4:0x98402b,F7:0xa25232,F9:0x754334,F10:0x8b4733,F14:0x98553c})[code] ?? 0x9e4935;
    const entries={F2:[0],F3:[0,3],F4:[0,1],F5:[1,2],F6:[0,11],F7:[1,2],F9:[0,2,7],F10:[1,2,3],F11:[1,2],F14:[4,7],"outer-white-block":[3]};
    function build(outline,eave,towerHall=false){
      outline.forEach((a,i)=>{
        const b=outline[(i+1)%outline.length];
        const foot=towerHall ? base+CampusPlan.harborLandingRise : Math.min(base,ground(...a),ground(...b));
        if(towerHall){
          const bottom=base-.2;
          mesh.quad([a[0],bottom,a[1]],[a[0],foot,a[1]],[b[0],foot,b[1]],[b[0],bottom,b[1]],bronze);
        }
        facade(mesh,a,b,foot,eave,wall,towerHall || entries[code]?.includes(i),towerHall);
      });
      cover(outline,eave,bronze);
    }
    if(isTower){
      for(const [levels,,,points] of wings.slice(1))build(points.map(mapPoint),base+levels*3.45);
      const main=CampusPlan.harborTower.map(mapPoint);
      build(main,base+CampusPlan.harborLandingRise+28.05,true);
      tower(mesh,main,base);
      return;
    }
    build(lot.outline,top);
    if(code==="F11")barrelRoof(mesh,lot.outline,top-.32);
    else copperRoof(mesh,lot.outline,top,cover,["F2","F4","F6","F14"].includes(code) ? 0x47706a : 0x975e47);
    const roofY=top+2.75;
    for(const [levels,,treatment,points] of wings){
      const wing=points.map(mapPoint),[x,z]=mix(wing[0],wing[2],.5);
      const key=code==="F3" && treatment==="solar",globe=code==="F10" && treatment==="terrace";
      if(key || globe){
        const side=key ? -1 : 1;
        if(key)windingKey(mesh,x,roofY,z);
        else orrery(mesh,x,roofY,z);
        airship(mesh,x,roofY+(key ? 38 : 45),z,side,key ? 1.07 : .84);
      }
      if(wing.length===4 && (code==="F9" || code==="F10" && levels===5 || code==="F5" && treatment==="hip" || code==="F14" && treatment==="terrace")){
        barrelRoof(mesh,wing.map(p=>mix(p,[x,z],.23)),roofY-.32);
      }
    }
    if(code==="F4" || code==="F7" || code==="outer-white-block"){
      const [x,z]=lot.center;
      const radius=code==="F4" ? 8.3 : 5.2;
      mesh.beam([x,roofY,z],[x,roofY+1.08,z],radius,bronze,24,.94);
      mesh.beam([x,roofY+1,z],[x,roofY+1.35,z],radius*.98,brass,24);
      if(code==="F4"){
        wheel(mesh,[x,roofY+2.28,z],0,radius*.96,24,true);
        orrery(mesh,x,roofY+3,z);
      }else{
        mesh.ellipsoid(x,roofY+1.28,z,radius*.92,4.3,radius*.92,copper,15,20,10);
        mesh.beam([x,roofY+5.5,z],[x,roofY+8.1,z],.55,brass,8,.12);
      }
    }
    const stacks={F2:[172,486],F4:[299,480],F5:[261,520],F6:[326,590],F7:[371,552],F9:[435,368],F14:[215,382],"outer-white-block":[251,351]};
    if(stacks[code]){
      const [x,z]=stacks[code];
      chimney(mesh,mapPoint([x,z]),roofY,10.5);
      chimney(mesh,mapPoint([x+3.6,z]),roofY,7.6);
    }
    if(code==="F3"){
      frontage(mesh,lot.outline[3],lot.outline[0],base+4.4,false);
      frontage(mesh,lot.outline[0],lot.outline[1],base+4.4,true);
    }
    if(code==="F4" || code==="F11" || code==="F7"){
      const i=code==="F11" ? 2 : 1;
      frontage(mesh,lot.outline[i],lot.outline[i+1],(lot.courtY ?? base)+4.45,false);
    }
  }

  return {pavilion,conservatory,waterfront};
})();
