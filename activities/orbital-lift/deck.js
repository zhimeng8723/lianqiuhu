import {sections,edges,gallery,lock,hub,garden,drive,bridge,dock,pad,liftPosts} from './deck-plan.js';
import {buildSystems} from './deck-systems.js';

const both=[-1,1],half=Math.PI/2;
const ink=0x101b26,rail=0x3d4a5a,steel=0x88959e,bone=0xc6cac6,ice=0xc7edff;

// An arrow on the room side of each portal names the destination, including
// the two doglegs which connect the side bays directly to the flight deck.
function destination({section,axis,sign,link}){
  if(link===lock)return gallery;
  if(section===dock)return garden;
  if(section===garden && axis==='x' && sign>0)return dock;
  if(section===hub)return axis==='z'?bridge:sign>0?garden:drive;
  if(section===bridge)return axis==='z'?hub:sign>0?garden:drive;
  return axis==='z'?bridge:hub;
}

function makeSign(graphic,cabin){
  return graphic(768,160,c=>{
    const accent='#'+cabin.color.toString(16);
    c.fillStyle='#061722';c.fillRect(0,0,768,160);
    c.fillStyle=accent;c.fillRect(0,0,6,160);
    c.font='bold 106px monospace';c.fillText(cabin.id,32,116);
    c.fillRect(193,22,3,116);
    c.font='bold 68px sans-serif';c.fillStyle='#efffff';c.fillText(cabin.name,235,85);
    c.fillStyle=accent;c.font='bold 29px monospace';c.fillText(cabin.label,238,132);
    c.lineWidth=10;c.strokeStyle=accent;
    c.beginPath();c.moveTo(647,91);c.lineTo(688,50);c.lineTo(729,91);
    c.moveTo(688,52);c.lineTo(688,130);c.stroke();
  });
}

export function buildDeck(kit){
  const {box,lamps,metal,enamel,decal,graphic,glints}=kit;
  const signs=new Map();
  for(const cabin of sections){
    if(cabin===gallery || cabin===lock)continue;
    const {x0,x1,z0,z1}=cabin,w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;
    const accent=cabin.color??ice;
    box(x,-.11,z,w,.16,d,ink,enamel);
    box(x,4.49,z,w,.18,d,ink,enamel);
    const nx=Math.ceil(w/2),nz=Math.ceil(d/2),sx=w/nx,sz=d/nz;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=x0+sx*(i+.5),v=z0+sz*(j+.5);
      box(u,-.035,v,sx-.018,.07,sz-.018,(i+j)%2?0x425162:0x495868);
      box(u,4.375,v,sx-.026,.09,sz-.026,rail);
      for(const s of both){
        box(u+s*(sx/2-.17),.002,v-.6,.16,.005,.046,ink,enamel);
        box(u+s*.52,4.31,v,.044,.08,sz-.05,steel,metal);
      }
    }
    // Overhead raceways and paired inset guidance strips follow the long axis.
    const cross=w>d,span=cross?w:d,lanes=Math.round(span/2);
    for(const s of both){
      const strip=(a,y,b,width,h,length,color,mat)=>cross?
        box(x+b,y,z+s*a,length,h,width,color,mat):box(x+s*a,y,z+b,width,h,length,color,mat);
      const r=cabin.id?Math.min(w,d)*.33:1.27;
      strip(r,4.23,0,.64,.24,span,ink);
      strip(r-.31,4.08,0,.046,.1,span,steel,metal);
      strip(r+.31,4.08,0,.046,.1,span,steel,metal);
      strip(r,.005,0,.18,.011,span,ink,enamel);
      for(let i=0;i<lanes;i++){
        const b=span*((i+.5)/lanes-.5);
        strip(r,.013,b,.043,.009,span/lanes-.23,accent,lamps);
        strip(r,4.093,b,.32,.042,span/lanes-.34,ice,lamps);
        strip(r,4.062,b,.5,.039,.094,rail);
        glints.push([x+(cross?b:s*r),4,z+(cross?s*r:b),1.16,.5,accent]);
      }
    }
  }

  for(const edge of edges){
    const {section,axis,sign,at,from,to,link}=edge;
    if(section===gallery || section===lock)continue;
    const vertical=axis==='x',length=to-from,mid=(from+to)/2;
    const x=vertical?at:mid,z=vertical?mid:at;
    const accent=section.color??0x88a6b8;
    // Positive depth is towards the interior. All wall parts are inside
    // the clearance reserved along the perimeter by moveOnDeck.
    const part=(u,y,v,w,h,d,c,m)=>vertical?
      box(x-sign*v,y,z+u,d,h,w,c,m):box(x+u,y,z-sign*v,w,h,d,c,m);
    if(link){
      if(!section.id)continue;
      const target=destination(edge),tint=target.color;
      part(0,3.84,0,length+.18,1.22,.28,ink,enamel);
      part(0,3.8,.158,length-.2,.87,.11,rail);
      part(0,3.23,.02,length,.085,.42,tint,lamps);
      if(!signs.has(target))signs.set(target,makeSign(graphic,target));
      const size=Math.min(3.28,length-.29);
      decal(signs.get(target),x-(vertical?sign*.22:0),3.8,z-(vertical?0:sign*.22),
        size,size/4.8,0,vertical?-half*sign:sign>0?Math.PI:0);
      for(const s of both){
        const u=s*(length/2+.015);
        part(u,1.64,0,.35,3.31,.57,ink);
        part(u,1.66,.235,.279,3.18,.157,bone);
        part(u,1.64,.321,.1,2.24,.026,tint,lamps);
        for(const y of [.24,3.04])part(u,y,.29,.36,.31,.159,steel,metal);
      }
      part(0,.012,0,length,.02,.41,rail);
      for(let i=-5;i<=5;i++)part(i*length/12,.025,0,length/18,.01,.073,tint,lamps);
      continue;
    }
    const glazed=axis==='z' && ((at===8 && (section===garden || section===drive)) ||
      (at===34 && section===bridge) || (at===30 && !section.id));
    if(glazed){
      const panes=Math.ceil(length/4),step=length/panes;
      for(const s of both){
        part(0,2.2+s*1.982,0,length,.48,.42,rail);
        part(0,2.2+s*1.76,.12,length,.083,.38,bone);
        part(0,2.2+s*1.92,.22,length,.036,.035,accent,lamps);
      }
      for(let i=0;i<=panes;i++){
        const u=i*step-length/2;
        part(u,2.2,0,.24,4.4,.3,ink);
        part(u,2.2,.15,.11,4.29,.18,steel,metal);
        for(const y of [.62,3.78])part(u,y,.19,.18,.31,.19,bone);
      }
      part(0,.89,.23,length,.055,.064,steel,metal);
      continue;
    }
    part(0,2.2,-.095,length+.04,4.48,.2,ink,enamel);
    const n=Math.ceil(length/2),step=length/n;
    for(let i=0;i<n;i++){
      const u=(i+.5)*step-length/2,wide=step-.075;
      part(u,2.23,.042,wide,4.11,.126,rail);
      part(u,2.23,.113,wide-.14,2.92,.112,section.id?bone:steel);
      part(u,2.18,.179,wide-.28,2.39,.075,0x647484);
      part(u,2.14,.22,wide-.38,2.25,.038,rail,enamel);
      part(u,2.25,.247,wide-.44,1.89,.036,section.id?0x8b979d:0x546170);
      part(u,3.38,.192,wide-.32,.064,.077,accent,lamps);
      part(u,.41,.105,wide-.26,.29,.064,ink);
      for(let j=0;j<3;j++)part(u,.32+j*.089,.152,wide-.39,.033,.057,steel,metal);
      for(const s of both){
        const post=u+s*(wide/2-.066);
        part(post,2.2,.121,.084,4.38,.158,steel,metal);
        part(post,1.45,.201,.085,.61,.096,ink);
        part(post,1.45,.253,.053,.39,.021,accent,lamps);
      }
      part(u,4.03,.124,wide-.26,.31,.061,ink);
      part(u,4.03,.158,wide-.41,.062,.03,ice,lamps);
    }
    part(0,.078,.063,length,.156,.49,ink);
    part(0,.168,.203,length,.052,.089,steel,metal);
    // These outer skins are visible through the neighbouring windows.
    if(vertical && section===bridge && from===30){
      for(const s of both){
        part(s*.96,2.2,-.23,1.84,4.08,.2,steel);
        part(s*.96,2.2,-.34,1.53,3.62,.079,rail);
        part(s*.96,3.68,-.386,1.27,.091,.026,ice,lamps);
        for(let i=0;i<7;i++)part(s*.96,.93+i*.34,-.4,1.27,.135,.11,steel,metal);
      }
    }
  }
  // A flush lift hatch with illuminated chevrons and a matching ceiling lock.
  const {x,z}=pad;
  for(const post of liftPosts){
    box(post.x,2.04,post.z,post.w,4.12,post.d,steel,metal);
    box(post.x-Math.sign(post.x-x)*.11,2.07,post.z-Math.sign(post.z-z)*.11,.09,3.26,.09,ice,lamps);
  }
  for(const s of both){
    box(x+s*1.27,.024,z,2.52,.034,5.08,rail);
    for(const y of [.052,4.02]){
      box(x+s*2.59,y,z,.105,.07,5.29,dock.color,lamps);
      box(x,y,z+s*2.59,5.29,.07,.105,dock.color,lamps);
    }
    for(const t of both){
      for(let i=0;i<3;i++)box(x+s*(1+i*.46),.051,z+t*.32,.13,.018,.8,dock.color,lamps,0,s*t*.62);
    }
  }
  const board=graphic(1024,256,c=>{
    c.fillStyle='#061722';c.fillRect(0,0,1024,256);
    c.fillStyle='#ffca7b';c.font='bold 91px sans-serif';c.fillText('轴心   ↔   居住外环',65,119);
    c.fillStyle='#cff9ff';c.font='bold 46px monospace';c.fillText('00   /   48   /   88   /   153   /   202 M',60,208,906);
  });
  decal(board,31.65,2.2,z,5.4,1.35,0,-half);
  return buildSystems(kit);
}
