"use strict";

// Instanced planting for the hill garden. All sizes are local to the
// plant. Keep the same branch forks, flower centres and colours across LODs.
const HillGarden=(()=>{
  const tau=Math.PI*2,up=[0,1,0];
  const {Mesh,rgb}=Lake3D;
  const leaf=-1-Mesh.hillCrown,paint=-1-Mesh.hillPetal;
  const polar=(x,y,z,r,a)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)];
  const scatter=n=>{
    const value=Math.sin(n*74.21+1.8)*43758.5453;
    return value-Math.floor(value);
  };

  // Wrap the interior of the leaf painting around a scalloped volume. The
  // mirrored return arc meets the outward one at both seams. Tint.b stores
  // the amount of skylight reaching each tier of leaves.
  function cluster(mesh,center,rx,ry,rz,sides,rings,seed,light){
    const [x,y,z]=center;
    const vertex=(k,j)=>{
      const t=k/sides,a=t*tau+seed,v=j/rings;
      const r=Math.sin(Math.PI*v)*(1+.11*Math.sin(3*a+seed)+.075*Math.cos(5*a-j));
      const h=Math.cos(Math.PI*v)+.12*r*Math.cos(4*a+seed);
      const n=[r*Math.cos(a),h,r*Math.sin(a)];
      return {p:[x+n[0]*rx,y+h*ry,z+n[2]*rz],n,
        tint:[.19+.62*Math.abs(2*t-1),.22+.57*v,light*(1.05-.59*v)]};
    };
    const face=(a,b,c)=>mesh.tri(a.p,b.p,c.p,0,leaf,[a.n,b.n,c.n],[a.tint,b.tint,c.tint]);
    for(let k=0;k<sides;k++)for(let j=0;j<rings;j++){
      const a=vertex(k,j),b=vertex(k+1,j),c=vertex(k+1,j+1),d=vertex(k,j+1);
      if(j)face(a,b,d);
      if(j+1<rings)face(b,c,d);
    }
  }

  // A bent spray follows the branch, never the camera. Map the whole painting
  // once across the arch so no triangle pinches a row of leaves into a pole.
  function spray(mesh,center,angle,width,height,depth,light,seed,detail=false){
    const [x,y,z]=center,c=Math.cos(angle),s=Math.sin(angle);
    const lean=.55*(scatter(seed+37)-.5),flip=scatter(seed+71)<.5;
    const vertex=(u,v)=>{
      const side=u-.5,down=v-.5;
      const arch=1-2.9*side*side-2.1*down*down;
      const reach=depth*(.57*down+.36*arch),across=width*side;
      const p=[x+c*reach-s*across,y+height*(.23*arch-down+lean*side),z+s*reach+c*across];
      const n=[c-1.9*s*side,.58-1.7*down,s+1.9*c*side];
      return {p,n,tint:[flip?1-u:u,v,light-.42*down+.09*arch]};
    };
    const face=(a,b,c)=>mesh.tri(a.p,b.p,c.p,0,leaf,[a.n,b.n,c.n],[a.tint,b.tint,c.tint]);
    const rim=[[.5,0],[.90,.10],[1,.5],[.89,.90],[.5,1],[.11,.90],[0,.5],[.10,.10]];
    const middle=vertex(.5,.5);
    const ring=scale=>rim.map(([u,v])=>vertex(.5+scale*(u-.5),.5+scale*(v-.5)));
    const outer=ring(1),inner=detail?ring(.5):outer;
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      face(middle,inner[i],inner[j]);
      if(detail){
        face(inner[i],outer[i],outer[j]);
        face(inner[i],outer[j],inner[j]);
      }
    }
  }

  // Shared rings let the bark continue across bends, from the flared base
  // to the small forks. Radius and height are fractions of the tree height.
  function limb(mesh,points,sides){
    const face=(a,b,c)=>mesh.tri(a.p,b.p,c.p,0x685440,-1-21,[a.n,b.n,c.n]);
    const first=points[0][0],last=points[points.length-1][0];
    const dx=last[0]-first[0],dz=last[2]-first[2];
    const yaw=Math.atan2(dz,dx),c=Math.cos(yaw),s=Math.sin(yaw);
    const tilt=Math.atan2(Math.hypot(dx,dz),last[1]-first[1]);
    let previous;
    for(const [center,r] of points){
      const ring=Array.from({length:sides},(_,i)=>{
        const a=i*tau/sides,u=Math.cos(a)*Math.cos(tilt),v=Math.sin(a);
        const n=[c*u-s*v,-Math.cos(a)*Math.sin(tilt),s*u+c*v];
        const radius=r*(.9+.22*scatter(i));
        return {p:center.map((p,k)=>p+radius*n[k]),n};
      });
      if(previous)for(let i=0;i<sides;i++){
        const j=(i+1)%sides;
        face(previous[i],ring[i],ring[j]);
        face(previous[i],ring[j],previous[j]);
      }
      previous=ring;
    }
  }

  function tree(mesh,lod){
    const near=lod===2,fork=[.026,.302,-.016],top=[-.036,.81,.025];
    if(!lod){
      limb(mesh,[[[0,0,0],.035],[fork,.024],[top,.009]],3);
      for(let i=0;i<3;i++){
        const a=i*tau/3;
        spray(mesh,polar(0,.655+.035*i,0,.057,a),a,1,.59,.67,.67,i);
      }
      return;
    }
    const base=[0,0,0],bend=[.014,.43,.006];
    limb(mesh,near ? [[base,.047],[[.002,.064,.008],.033],[[.018,.22,.002],.025],
      [fork,.026],[bend,.018],[top,.006]] : [[base,.037],[fork,.026],[top,.008]],near?8:4);
    for(let i=0;i<5;i++){
      const a=i*2.4, end=polar(0,.54+.05*i,0,.284-.012*i,a);
      const elbow=polar(0,.407+.047*i,0,.153,a-.22);
      const start=i<3 ? fork.map((v,k)=>v+.29*i*(bend[k]-v)) : bend;
      if(near){
        const joint=polar(...start,.075,a-.08);
        joint[1]+=.038+.013*i;
        limb(mesh,[[start,.016],[joint,.013],[elbow,.01],[end,.003]],4);
        const twigs=polar(0,end[1]-.06,0,.246,a+.21);
        limb(mesh,[[elbow,.008],[twigs,.005],[polar(0,end[1]+.046,0,.33,a+.44),.001]],3);
      }else if(i<3)limb(mesh,[[start,.016],[end,.004]],3);
      const width=.46+.12*scatter(i),light=.43+.067*i;
      spray(mesh,end,a,width,.33,.35,light,i,near);
      const tip=polar(...end,.165,a+1.75);
      tip[1]+=.037+.085*Math.cos(i);
      spray(mesh,tip,a+.84,width*.75,.27,.30,light+.11,10+i,near);
      if(near){
        for(const side of [-1,1]){
          const twig=polar(...end,.158,a+side*.95);
          twig[1]+=.11*(scatter(i+side*15)-.6);
          spray(mesh,twig,a+side*.78,.28,.18,.17,light,20+i+side*5);
        }
        const inner=polar(0,end[1]-.031,0,.11,a);
        spray(mesh,inner,a+.34,.34,.24,.26,light-.18,40+i);
      }
    }
    for(let i=0;i<3;i++){
      const a=i*tau/3+.67;
      const bud=polar(...top,.062,a);
      bud[1]-=.035*i;
      spray(mesh,bud,a,.62,.38,.48,.88,30+i,near);
    }
  }

  // Each tuft fans out from a shared dark foot. Warm tips and thin blades
  // keep it legible against both the cool underside of a tree and sunlit turf.
  function tuft(mesh,root,h,a,count){
    for(let i=0;i<count;i++){
      const angle=a+i*2.4,w=h*(.043+.021*(i%3)),spread=h*(.29+.186*(i%4));
      const foot=polar(...root,spread*.32,angle);
      const left=polar(...foot,w,angle-1.57),right=polar(...foot,w,angle+1.57);
      const tip=polar(...root,spread,angle);
      tip[1]+=h*(1-.125*(i%4));
      const base=rgb(0x103d34),mid=rgb(i%2?0x487438:0x285839),sun=rgb(i%3?0x87b43d:0xc4ce52);
      mesh.tri(left,right,tip,0,paint,up,[base,mid,sun]);
    }
  }

  function bloom(mesh,center,r,angle,color,lod){
    const [x,y,z]=center;
    const point=(a,size,lift)=>{
      const p=polar(x,y,z,r*size,a);
      p[1]+=r*(lift+.56*size*Math.sin(a-angle));
      return p;
    };
    if(lod<2){
      const a=point(angle,1,0),b=point(angle+tau/4,.93,.35);
      const c=point(angle+tau/2,1,0),d=point(angle-tau/4,.93,.35);
      mesh.quad(a,b,c,d,color,paint,up);
      return;
    }
    const inner=rgb(0xf6a83f),outer=rgb(color);
    for(let i=0;i<5;i++){
      const a=angle+i*tau/5;
      const left=point(a-.49,.82,.24),right=point(a+.49,.82,.24),tip=point(a,1.06,.37);
      mesh.tri(center,left,right,0,paint,up,[inner,outer,outer]);
      mesh.tri(left,tip,right,color,paint,up);
    }
    mesh.tri(point(angle,.36,.19),point(angle+2,.36,.19),point(angle+4,.36,.19),0xffd548,paint,up);
  }

  function border(mesh,lod,kind){
    const meadow=kind==="meadow";
    const palette=kind==="poppy" ? [0xff4032,0xff6649,0xffb32e,0xfff5c7] :
      [0xfffadd,0xfffcef,0x638cfb,0x995adf];
    if(!meadow){
      // Interrupted cushions of foliage below the flowers, with a low
      // skirt of longer blades reaching the path edge.
      cluster(mesh,[0,.14,0],.90,.29,.74,lod===2?10:6,lod===2?4:2,2,.35);
      if(lod===2)for(let i=0;i<3;i++){
        cluster(mesh,polar(0,.23,0,.43,2.1*i),.44,.25,.37,6,3,i,.42+.10*i);
      }
    }
    const count=meadow?[0,3,9][lod]:[0,5,18][lod];
    for(let i=0;i<count;i++){
      const a=2.4*i,r=meadow ? .78*Math.sqrt(scatter(i)) : .53+.30*scatter(i);
      tuft(mesh,polar(0,-.025,0,r,a),.24+.32*scatter(i+51),a,lod===2?5:3);
    }
    const blooms=meadow?[0,2,3][lod]:[4,9,17][lod];
    for(let i=0;i<blooms;i++){
      const a=i*2.4,r=.14+.63*scatter(i+18);
      const h=(meadow ? .34 : .59)+.27*scatter(i+4)-.17*r;
      const center=polar(0,h,0,r,a);
      if(lod){
        const base=polar(0,0,0,r*.91,a);
        mesh.tri(base,polar(...base,.032,a+1),center,0x618a36,paint,up);
      }else center[1]=.45-.29*r;
      bloom(mesh,center,lod===2 ? .096+.068*scatter(i) : .18,a,palette[i%4],lod);
    }
  }

  function model(kind){
    function build(lod){
      const mesh=new Mesh();
      if(kind==="tree")tree(mesh,lod);
      else border(mesh,lod,kind);
      return new Float32Array(mesh.data);
    }
    return {near:build(2),mid:build(1),far:build(0)};
  }
  // Small flowers become flecks well before a tree loses its silhouette.
  return {model,rangeScale:{tree:1,meadow:.43,poppy:.62,daisy:.62}};
})();
