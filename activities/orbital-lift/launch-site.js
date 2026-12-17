import {hitsGuide,ties as collars,guideRadius as leg,s1Guide} from './guide-frame.js';
import {hitsFreight} from './fleet-plan.js';
// Independent metre grid. Keep the deck beyond the park lighting volume.
export const LaunchSite=(()=>{
  const half=750,rise=18,height=960,bay=48;
  const signs=[-1,1],tau=2*Math.PI;
  const iron=0x26323e,steel=0x536471,silver=0xa4b0b5,ivory=0xd8d8cc;
  const rust=0xc64d28,amber=0xffb53b,ice=0x81efff,red=0xff3117;
  const braceWidth=h=>6+9*(1-h/height);

  function create(){
    const cx=0,cz=1250,floor=20,start=cz-half,end=cz+half;
    const anchor=[cx,cz],door=[cx,cz-11];
    const buildings=[];
    for(const s of signs){
      for(const t of signs){
        buildings.push({x:s*171,z:t*152,w:24,d:24,h:288,kind:"mast"});
        for(let i=0;i<3;i++)buildings.push({x:s*(305+i*125),z:t*362,w:96,d:170,h:46+i*11,kind:"hangar"});
        for(let i=0;i<3;i++)buildings.push({x:s*(284+i*73),z:t*(i===0?50:71),w:50,d:50,h:64,kind:"tank"});
      }
      buildings.push({x:s*118,z:-490,w:112,d:72,h:90,kind:"control"});
    }
    function deck(x,z){
      if(z>=start && z<=end && Math.abs(x-cx)<=half)return floor;
    }
    // Conservative solids for the tapered pylons, collars and service buildings.
    // Airborne movement tests the height of the eye. Walking uses deck height.
    function blocked(x,z,y=floor+1.7,margin=.35){
      const u=x-cx,v=z-cz,a=Math.abs(u),b=Math.abs(v),h=y-floor;
      if(b>half || a>half)return false;
      if(v<=-33 && v>=-707 && h<8.2+margin && Math.abs(a-36)<.62+margin &&
        Math.abs(((-v-13)%42)-21)<.62+margin)return true;
      if(h<65+margin && (a<=8.6+margin && b<=5.7+margin ||
        a<=12+margin && v>=-4.4-margin && v<=3.2+margin))return true;
      if(Math.abs(a-s1Guide.xM)<.45+margin && Math.abs(b-s1Guide.zM)<.45+margin)return true;
      if(hitsGuide(u,h,-v,margin))return true;
      if(hitsFreight(-u,h,-v,margin))return true;
      if(h<=height+10+margin){
        const y=Math.max(0,Math.min(h,height)),p=leg(y),r=braceWidth(y)+2.5+margin;
        if(Math.abs(a-p)<=r && Math.abs(b-p)<=r)return true;
        if(collars.some(k=>Math.abs(h-k)<6+margin && Math.abs(Math.max(a,b)-leg(k))<=braceWidth(k)+margin))return true;
      }
      return buildings.some(lot=>h<=lot.h+margin && Math.abs(u-lot.x)<=lot.w/2+margin && Math.abs(v-lot.z)<=lot.d/2+margin);
    }
    function move(eye,dx,dy,dz){
      // Substeps prevent a boosted frame from crossing a tether or a tower wall.
      const count=Math.max(1,Math.ceil(Math.hypot(dx,dy,dz)/.6));
      for(let i=0;i<count;i++){
        const x=Math.max(cx-half+1,Math.min(cx+half-1,eye[0]+dx/count));
        const z=Math.max(start+1,Math.min(end-1,eye[2]+dz/count));
        const y=Math.max(floor+1.7,Math.min(floor+1350,eye[1]+dy/count));
        if(!blocked(x,z,y)) {eye[0]=x;eye[1]=y;eye[2]=z;}
        else if(!blocked(eye[0],eye[2],y))eye[1]=y;
      }
    }
    function build(mesh){
      const point=(x,y,z)=>[cx+x,floor+y,cz+z];
      const box=(x,y,z,w,h,d,color,m=29,yaw=0)=>mesh.box(...point(x,y,z),w,h,d,color,m,yaw);
      const beam=(a,b,r,color,m=28,n=5,taper=1)=>mesh.beam(point(...a),point(...b),r,color,n,taper,m);
      const line=(x,z,w,d,c,m=3,angle=0)=>box(x,.028,z,w,.04,d,c,m,angle);
      function ring(y,r,width,h,color,material=29,n=64){
        for(let i=0;i<n;i++){
          const t=tau*i/n;
          box(r*Math.sin(t),y,r*Math.cos(t),2*r*Math.tan(Math.PI/n)+.05,h,width,color,material,-t);
        }
      }
      box(0,-rise-1,0,half*2,rise+1,half*2,0x515e68);
      for(let i=-7;i<=7;i++){
        line(i*100,0,.56,1499,iron);line(0,i*100,1499,.56,iron);
      }
      for(const s of signs){
        for(const t of signs){
          // Heavy footings and staggered service corridors below each pylon.
          for(let i=0;i<5;i++){
            const w=35-i*1.1;
            box(s*90,i*3,t*90,w,3,w,i===3?rust:steel);
          }
          for(let i=-2;i<=2;i++){
            box(s*90+i*6,0,t*90,2,17,34,iron);
            box(s*90,0,t*90+i*6,34,17,2,iron);
          }
          box(s*90,14,t*90,34,1.5,34,silver);
          box(s*90,15.5,t*90,34,.48,34,amber,7);
        }
        for(const t of signs){
          line(s*209,t*375,32,750,iron);
          line(s*375,t*209,750,32,iron);
          for(let i=0;i<24;i++){
            line(s*209,t*(15+i*31),.66,12,ivory);
            line(s*(15+i*31),t*209,12,.66,ivory);
          }
        }
        for(const x of [8,12,31]){
          box(s*x,.078,-380,x===12?1:.32,.045,740,x===12?iron:ice,x===12?29:7);
        }
        for(let i=0;i<48;i++)box(s*3,.15,-20-i*15,6.7,.036,1,amber,7,-s*.48);
        for(let i=0;i<17;i++){
          const z=-34-i*42;
          box(s*36,0,z,1.1,8,1.1,iron);
          box(s*36,6,z,1.24,2.2,1.24,ice,7);
        }
        // Service rails with expansion joints and paired cable ducts.
        for(let i=0;i<47;i++){
          const z=-35-i*15;
          box(s*12,.13,z,1.65,.10,.58,steel);
          for(const offset of [-.43,.43])box(s*12+offset,.17,z,.17,.13,15.01,silver,28);
        }
        for(const x of [16,17])box(s*x,.1,-380,.43,.09,740,ivory,3);
      }
      // Inlaid circular launch apron with alignment tracks and segmented markings.
      beam([0,-1,0],[0,.075,0],188,0x374550,29,96);
      for(const [r,w,c,m] of [[187,2,ivory,3],[180,.7,amber,7],[145,4,steel,28],[139,1,ice,7],
        [86,2,iron,29],[82,1,ivory,3],[52,.45,amber,7],[31,.32,ice,7],[19,.55,ivory,3]]){
        ring(.08,r,w,.05,c,m);
      }
      for(let i=0;i<96;i++){
        const t=tau*i/96;
        box(162*Math.sin(t),.09,162*Math.cos(t),i%4?1.1:3,.05,i%4?5:18,i%4?silver:amber,3,-t);
      }
      for(const s of signs)for(const t of signs){
        // Four inclined trusses converge around a clear central elevator shaft.
        for(let y=0;y<height;y+=bay){
          const node=(h,i,j)=>[s*(leg(h)+i*braceWidth(h)),h,t*(leg(h)+j*braceWidth(h))];
          const hi=y+bay;
          beam(node(y,0,0),node(hi,0,0),braceWidth(y)*.72,iron,29,8,braceWidth(hi)/braceWidth(y));
          for(const i of signs){
            for(const j of signs)beam(node(y,i,j),node(hi,i,j),2.05,i===j?ivory:steel,28,6);
            const flip=y/bay%2?1:-1;
            beam(node(y,i,flip),node(hi,i,-flip),1.36,rust);
            beam(node(y,flip,i),node(hi,-flip,i),1.36,silver);
          }
          const w=braceWidth(y)*2+5;
          box(s*leg(y),y,t*leg(y),w,3,w,steel);
          box(s*leg(y),y+3,t*leg(y),w+.1,.72,w+.1,y%144?ice:red,7);
        }
        box(s*22,960,t*22,15,7,15,rust);
        box(s*22,967,t*22,3,3,3,red,7);
      }
      for(const y of collars){
        const r=leg(y),width=braceWidth(y)*2;
        for(const s of signs)for(const rotate of [false,true]){
          const strip=(dy,w,h,c,m)=>box(rotate?s*r:0,y+dy,rotate?0:s*r,2*r,h,w,c,m,rotate?Math.PI/2:0);
          strip(-5,width,10,iron,29);strip(-2,width+.5,2,rust,29);strip(2,width+.7,.88,ice,7);
          const at=(u,h)=>rotate?[s*(r+width*.5),y+h,u]:[u,y+h,s*(r+width*.5)];
          for(let i=-6;i<6;i++)beam(at(i*r/6,i%2?4:-4),at((i+1)*r/6,i%2?-4:4),.72,silver,28,4);
        }
      }
      for(const {x,z,w,d,h,kind} of buildings){
        if(kind!=="mast")line(x,z,w+9,d+9,0x26343b,29);
        if(kind==="mast"){
          box(x,0,z,w,18,d,iron);
          for(let i=0;i<h;i+=24){
            for(const s of signs){
              for(const t of signs)box(x+s*9,i,z+t*9,2,24,2,ivory);
              beam([x+s*9,i,z-9],[x+s*9,i+24,z+9],1.35,rust);
              beam([x-9,i,z+s*9],[x+9,i+24,z+s*9],1.35,steel);
            }
            box(x,i+21,z,w,3,d,i%72?iron:rust);
            box(x,i+23,z,w+.1,1.2,d+.1,i+24===h?red:amber,7);
          }
        }else if(kind==="tank"){
          beam([x,0,z],[x,h-5,z],24,ivory,28,24);
          for(const y of [5,42,52])beam([x,y,z],[x,y+2,z],24.4,y===52?rust:steel,29,24);
          beam([x,h-5,z],[x,h,z],24,steel,28,24,.42);
          for(const y of [4,12,20,28,36,49,58])beam([x,y,z],[x,y+.49,z],24.48,steel,28,24);
          for(const s of signs){
            beam([x+s*2,0,z-24],[x+s*2,h-4,z-24],.82,iron);
            beam([x+s*2,h-4,z-24],[x+s*2,h-1,z-9],.82,iron);
          }
        }else{
          const control=kind==="control";
          box(x,0,z,w*.88,h,d*.88,steel);
          box(x,h-6,z,w,6,d,ivory);
          box(x,h-8,z,w,2,d,amber,7);
          for(let i=-4;i<=4;i++)box(x+w*i*.105,0,z,3,h-8,d*.93,i%3?iron:rust);
          if(control)for(let j=0;j<4;j++){
            box(x,h-14-j*9,z,w,6,d,iron);
            box(x,h-13-j*9,z,w+.2,1.6,d+.2,ice,7);
          }
          if(control){
            box(x,6,z-d*.48,44,34,2,iron);
            for(const [u,y,b,l] of [[6,14,17,3],[-1,19,3,11],[6,25,17,3],[13,30,3,11],[6,36,17,3],
              [-10,14,3,25],[-10,14,12,3],[-8,36,7,3]]){
              box(x+u,y-1,z-d*.5,b,l,.5,ivory,7);
            }
          }else{
            for(let j=-5;j<=5;j++)box(x,h,z+j*13,w*.94,1.4,2.6,iron);
            for(const s of signs){
              box(x,0,z+s*d*.47,w*.71,h*.65,1.3,iron);
              for(let i=1;i<9;i++)box(x,i*h*.07,z+s*d*.477,w*.67,.7,.44,steel);
            }
          }
        }
      }
    }
    return {anchor,door,start,end,half,floor,buildings,deck,blocked,move,build};
  }
  return {create};
})();
