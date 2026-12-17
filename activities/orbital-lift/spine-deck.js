import * as T from '../floor-battle/vendor/three.module.min.js';
import {createLockDoor} from './lock-door.js';
import {cells,levels,sealed,shafts,hubM,halfH as H,halfAt,pointAt,lockX,lockY} from './spine-plan.js';
import {buildArrivals,buildWalkway,paintBoards} from './dock-deck.js';
import {hullFinish} from './station.js?v=drive-1';

const both=[-1,1],ink=0x111e2b,graphite=0x304053,steel=0x77899b,white=0xd5dcdd,
  brass=0xd48a43,ice=0xd9f6ff,mint=0x7effc8,orange=0xffab57;

// Shared type atlas. Every bay has its own name or serial, but all of the
// signs in a section draw in a single batch.
function signage(){
  const canvas=document.createElement('canvas');
  canvas.width=2048;canvas.height=4096;
  const ctx=canvas.getContext('2d'),entries=new Map();
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const material=new T.MeshBasicMaterial({map});
  function panel(batch,center,a,w,h,x,y,width,height){
    for(const [u,v] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]){
      batch.positions.push(center[0]+w*(u-.5)*Math.cos(a),center[1]+h*(v-.5),center[2]-w*(u-.5)*Math.sin(a));
      batch.uv.push((x+2+(width-4)*u)/canvas.width,1-(y+2+(height-4)*(1-v))/canvas.height);
    }
  }
  // Reserve the top strip for larger wayfinding panels at the transfer hub.
  paintBoards(ctx);
  function board(batch,center,a,index){
    panel(batch,center,a,1.98,1.98,index*512,0,512,512);
  }
  function sign(batch,title,tint,center,a,w){
    if(!entries.has(title)){
      const i=entries.size,x=i%5*408,y=512+Math.floor(i/5)*80;
      entries.set(title,[x,y]);
      ctx.fillStyle='#061526';ctx.fillRect(x,y,408,80);
      ctx.fillStyle='#'+tint.toString(16);ctx.fillRect(x+6,y+7,8,66);
      ctx.fillRect(x+378,y+23,9,34);ctx.fillRect(x+391,y+23,4,34);
      ctx.fillStyle='#e5f8ff';ctx.font='bold 44px sans-serif';
      ctx.fillText(title,x+29,y+56,331);
    }
    const [x,y]=entries.get(title);
    panel(batch,center,a,w,w/5.1,x,y,408,80);
  }
  return {material,map,sign,board};
}

export function createSpineDeck(scene){
  const root=new T.Group(),tmp=new T.Object3D(),chunks=new Map(),resources=new Set();
  root.name='固定舱区';scene.add(root);
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,16);
  const {coated,metal,map}=hullFinish(true),lamp=new T.MeshBasicMaterial(),labels=signage();
  for(const item of [cube,tube,coated,metal,map,lamp,labels.material,labels.map])resources.add(item);
  const transferDoor=createLockDoor(root,cube,coated,lamp);
  transferDoor.frame.position.set(lockX,lockY,0);
  transferDoor.frame.rotation.y=Math.PI/2;
  transferDoor.frame.traverse(o=>{if(o.isInstancedMesh)resources.add(o);});
  let batch;
  function section(key){
    if(!chunks.has(key))chunks.set(key,{key,items:new Map(),positions:[],uv:[]});
    batch=chunks.get(key);
  }
  function put(x,y,z,w,h,d,a,color,lit=false,shape=cube,roll=0){
    const mat=lit?lamp:color===steel?metal:coated,key=mat.id+'/'+shape.id;
    if(!batch.items.has(key))batch.items.set(key,{mat,shape,instances:[]});
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,a,roll,'YXZ');tmp.updateMatrix();
    batch.items.get(key).instances.push([tmp.matrix.clone(),new T.Color(color)]);
  }
  // A single tapered tile geometry per ring profile closes the chord joints.
  const tiles=new Map();
  function tile(c){
    const k=c.lo+'/'+c.slope;
    if(!tiles.has(k)){
      const g=cube.clone(),p=g.attributes.position;
      for(let i=0;i<p.count;i++)if(p.getZ(i)<0)p.setX(i,p.getX(i)*c.lo/c.hi);
      g.computeVertexNormals();tiles.set(k,g);resources.add(g);
    }
    return tiles.get(k);
  }

  for(const c of cells){
    const {a,lo,hi,level,kind}=c,{tint,y}=level,m=(lo+hi)/2,d=hi-lo;
    section(level.code+(y===51?'-'+Math.floor(c.a*4):''));
    function box(u,h,r,w,b,depth,color,lit=false,shape=cube){
      const [x,z]=pointAt(c,u,r);
      put(x,y+h,z,w,b,depth,a,color,lit,shape);
    }
    function placard(h,r,text,width,reverse=false){
      const [x,z]=pointAt(c,0,r);
      labels.sign(batch,text,tint,[x,y+h,z],a+(reverse?Math.PI:0),width);
    }
    function endWall(r,s,gap,window){
      const w=halfAt(c,r);
      if(gap){
        for(const t of both){
          if(w>gap)box(t*(w+gap)/2,0,r,w-gap,2*H,.24,steel);
          box(t*gap,0,r,.22,2*H,.38,white);
          box(t*gap,0,r-s*.203,.094,3.2,.05,tint,true);
        }
        box(0,1.97,r,gap*2,.8,.31,ink);
        box(0,1.56,r,gap*2,.058,.31,tint,true);
        box(0,-H+.025,r,gap*2,.05,.3,brass);
        if(s>0){
          placard(1.95,r-.17,c.destination,Math.min(3.48,2*gap-.16),true);
          placard(1.95,r+.17,'返回环廊',Math.min(3.48,2*gap-.16));
        }else placard(1.95,r+.17,c.inName,Math.min(3.48,2*gap-.16));
      }else{
        if(!window)box(0,0,r,w*2,2*H,.2,graphite);
        for(const t of both){
          box(0,t*2.04,r,2*w,.72,.32,graphite);
          box(0,t*1.73,r-s*.18,2*w,.11,.13,white);
          box(0,t*1.88,r-s*.18,2*w-.31,.041,.06,tint,true);
          box(t*(w-.14),0,r,.3,2*H,.37,steel);
        }
        const n=Math.max(1,Math.round(w/1.42));
        for(let i=0;i<n;i++){
          const u=w*((2*i+1)/n-1);
          if(!window){
            box(u,0,r-s*.14,w*2/n-.065,3.19,.15,white);
            box(u,0,r-s*.24,w*2/n-.26,2.76,.09,steel);
            box(u,.42,r-s*.3,w*2/n-.5,1.17,.09,ink);
            for(let j=0;j<4;j++)box(u,.14+j*.18,r-s*.36,w/n*(1+.48*Math.sin(j+i)),.058,.04,j===1?tint:ice,true);
          }
          if(i)box(u-w/n,0,r,.13,3.58,.24,steel);
        }
        box(0,-1.14,r-s*.35,2*w,.077,.094,brass);
      }
    }
    // The 4 m square hatch continues into the shaft. End decks cap one end.
    for(const s of both){
      const h=s*(H+.1),shaft=c.shaft;
      if(shaft && (s>0?y<shaft.high:y>shaft.low)){
        const center=shaft.z||Math.abs(shaft.x);
        const gap=1.92,span=halfAt(c,hi);
        for(const t of both){
          box(t*(gap+span)/2,h,m,span-gap,.2,d,graphite);
          const length=t<0?center-gap-lo:hi-center-gap;
          box(0,h,center+t*(gap+length/2),gap*2,.2,length,steel);
          box(t*gap,h-s*.13,center,.13,.11,3.98,orange,true);
          box(0,h-s*.13,center+t*gap,3.98,.11,.13,orange,true);
        }
      }else if(c.slope){
        box(0,h,m,2*halfAt(c,hi)+.012,.2,d,s>0?graphite:0x485c70,false,tile(c));
      }else{
        const count=Math.ceil(d/3.7),pitch=d/count;
        for(let i=0;i<count;i++)box(0,h,lo+pitch*(i+.5),2*c.half,.2,pitch+.01,s>0?graphite:i%2?0x405267:0x455a70);
      }
    }
    if(c.slope){
      endWall(lo,-1,c.in,c.index%3!==1);
      endWall(hi,1,c.out,!c.out);
      for(const s of both){
        const u=halfAt(c,m),r=m+s*2.29;
        box(0,H-.09,r,2*u,.22,.33,ink);
        box(0,H-.213,r,2*u-.61,.05,.19,ice,true);
        box(0,-H+.018,r,2*u-.16,.04,.092,tint,true);
        box(0,-H+.023,r-s*.2,u*1.52,.046,.065,white);
        if(!c.shaft)box(s*(u-.15),H-.06,m,.18,.15,d,steel);
        if(s<0?c.left:c.right){
          const beta=Math.atan(c.slope),[x,z]=pointAt(c,s*u,m);
          put(x,y,z,.21,H*2,d/Math.cos(beta),a+s*beta,graphite);
          for(const h of [-1,0,1])put(x-s*.24*c.cs,y+h,z+s*.24*c.sn,.1,.114,4,a+s*beta,orange,true);
        }
      }
      if(c.shaft && !c.in){
        box(0,0,lo+.41,3.89,.88,.15,ink);
        placard(0,lo+.5,'中央竖井  ↑ ↓',3.8);
      }else if(level.code==='DOCK' && c.shaft){
        box(0,1.08,hi-.38,4,.88,.15,ink);
        placard(1.08,hi-.47,'中央竖井 ↑ 上浮',3.87,true);
      }
      if(level.code==='DOCK' && (c.shaft || c.out)){
        for(const s of both)box(s*1.19,-H+.035,m,.095,.052,d,c.shaft?0x5ad8ff:0xff9f3a,true);
      }
      continue;
    }

    if(kind==='arrival'){
      buildArrivals(c,{put,tube,labels,batch});
      continue;
    }
    if(kind==='departure' || (level.code==='DOCK' && kind==='link')){
      buildWalkway(c,{put,box,placard});
      continue;
    }
    if(kind==='lock'){
      placard(1.98,lo+.3,'返回轴心舱',3.51);
      placard(1.95,hi-.17,'转轴机房',3.42,true);
      for(const s of both){
        box(s*1.48,-H+.044,m,.08,.06,d,orange,true);
        box(s*1.48,H-.09,m,.11,.1,d,ice,true);
        for(let i=0;i<5;i++){
          const r=lo+1.15+1.12*i;
          box(s*1.75,.15,r,.08,2.33,.15,steel);
          box(s*1.69,.15,r,.042,1.76,.065,orange,true);
        }
      }
    }else if(kind==='tower'){
      endWall(lo,-1,0,true);
    }else if(kind!=='link')endWall(hi,1,0,true);
    const count=Math.ceil(d/3.6),pitch=d/count;
    for(let i=0;i<count;i++){
      const r=lo+(i+.5)*pitch,w=c.half;
      if(kind==='solar')section('wing'+c.index+'-'+Math.floor(r/60));
      for(const s of both){
        const side=(u,h,width,b,color,lit=false)=>box(s*(w-u),h,r,width,b,pitch-.025,color,lit);
        const glazed=kind==='link' || kind==='solar' && i%3 || kind==='tower';
        if(!glazed)box(s*w,0,r,.21,2*H,pitch+.02,graphite);
        for(const t of both){
          side(.025,t*2.07,.38,.6,steel);
          side(.22,t*1.83,.061,.095,tint,true);
          box(s*(w-.12),0,r+t*pitch/2,.31,4.76,.13,white);
        }
        if(!c.shaft){
          side(.79,-H+.019,.1,.04,tint,true);
          side(.77,H-.13,.58,.26,ink);
          side(.77,H-.276,.34,.049,ice,true);
          box(s*(w-.79),H-.31,r,.41,.07,.18,steel);
        }
        if(kind==='lock'){
          side(.14,.18,.18,3.31,steel);
          side(.27,.18,.13,2.62,ink);
          side(.42,-.94,.12,.091,brass);
        }else if(glazed){
          side(.31,-1.21,.084,.09,brass);
          if(i%3===1)side(.09,1.57,.24,.22,white);
        }else if(kind==='STORES' || kind==='port'){
          for(let j=-1;j<=1;j++){
            box(s*(w-.21),j*1.12,r,.34,1.05,pitch-.14,(i+j)%3?white:brass);
            box(s*(w-.39),j*1.12,r,.06,.91,pitch-.37,steel);
            box(s*(w-.44),j*1.12,r,.058,.47,.87,ink);
            box(s*(w-.48),j*1.12,r,.03,.069,.52,j?ice:orange,true);
          }
        }else if(kind==='DRIVE' || kind==='tank' || kind==='ECLSS'){
          for(const t of both){
            const v=r+t*pitch*.23;
            box(s*(w-.19),0,v,.53,3.36,.86,kind==='ECLSS'?0x3a996e:steel,false,tube);
            for(const h of [-1.44,-1.17,.89,1.41])box(s*(w-.19),h,v,.6,.13,.92,h===.89?tint:brass,h===.89,tube);
          }
        }else{
          side(.13,0,.22,3.41,white);
          box(s*(w-.26),.38,r,.13,1.54,pitch-.4,ink);
          for(let j=0;j<9;j++){
            const b=.29+.88*Math.sin(i+2*j)**2;
            box(s*(w-.34),b/2-.22,r+(j-4)*pitch*.082,.05,b,.119,j%3?tint:mint,true);
          }
          side(.27,-.67,.46,.21,steel);
          side(.48,-.77,.04,.05,ice,true);
        }
      }
      if(kind==='solar' && i%15===0){
        box(0,1.98,r,5.6,.76,.34,ink);
        placard(1.97,r-.19,c.name+' '+Math.round(r)+'m',3.38,true);
        placard(1.97,r+.19,'中枢  '+Math.round(r-hubM)+'m',3.38);
      }
    }
    if(kind==='tank'){
      // Two vertical reservoirs with a clear passage between them.
      for(const s of both){
        box(s*3.18,0,123.6,3.52,4.71,3.52,white,false,tube);
        for(const h of [-1.58,-1.26,.94,1.52])box(s*3.18,h,123.6,3.65,.19,3.65,h===.94?mint:brass,h===.94,tube);
      }
    }
  }
  for(const shaft of shafts){
    section(shaft.name);
    const stops=levels.filter(l=>l.y>=shaft.low && l.y<=shaft.high);
    let bottom=shaft.low;
    for(const {y,tint,name} of stops){
      const top=y-H;
      if(top>bottom){
        const n=Math.ceil((top-bottom)/3),pitch=(top-bottom)/n;
        for(let i=0;i<n;i++){
          const h=bottom+pitch*(i+.5);
          for(const s of both){
            for(const a of [0,Math.PI/2]){
              function wall(u,v,w,b,d,color,lit=false){
                put(shaft.x+Math.cos(a)*u+Math.sin(a)*v,h,shaft.z+Math.cos(a)*v-Math.sin(a)*u,w,b,d,a,color,lit);
              }
              wall(0,s*2.03,4.19,pitch+.04,.23,graphite);
              wall(0,s*1.89,3.44,pitch-.11,.14,steel);
              wall(0,s*1.79,2.49,pitch-.3,.098,ink);
              for(const t of both)wall(t*1.46,s*1.76,.109,pitch,.11,tint,true);
            }
            const closed=sealed.find(l=>Math.abs(l.y-h)<=pitch/2);
            const label=closed?closed.name+' · 封闭':name+' ↑';
            labels.sign(batch,label,closed?orange:tint,[shaft.x,h,shaft.z+s*1.72],s>0?Math.PI:0,2.41);
          }
        }
      }
      bottom=y+H;
    }
    if(!shaft.low)put(shaft.x,-.12,shaft.z,4.2,.24,4.2,0,steel);
  }
  for(const {items,positions,uv} of chunks.values()){
    for(const {shape,mat,instances} of items.values()){
      const mesh=new T.InstancedMesh(shape,mat,instances.length);
      instances.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
      root.add(mesh);resources.add(mesh);
    }
    if(positions.length){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      resources.add(g);root.add(new T.Mesh(g,labels.material));
    }
  }
  chunks.clear();
  const light=new T.PointLight(0xdaf3ff,56,13);
  root.add(light);
  return {
    update({x,y,z},opening){light.position.set(x,y+.86,z);transferDoor.update(opening);},
    dispose(){
      root.removeFromParent();
      for(const item of resources)item.dispose();
    }
  };
}
