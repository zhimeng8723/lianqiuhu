"use strict";

const InkTown=(()=>{
  const mix=(a,b,t)=>a+(b-a)*t;
  const between=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

  // Sweep tile courses between a lifted eave and a shorter saddle-shaped ridge.
  function roof(mesh,outline,eave,clay=false){
    if(outline.length!==4)return;
    const center=between(outline[0],outline[2],.5);
    const corners=outline.map(p=>p.map((v,i)=>center[i]+(v-center[i])*1.10));
    if(distance(corners[0],corners[1])<distance(corners[1],corners[2]))corners.push(corners.shift());
    const [a,b,c,d]=corners,left=between(a,d,.5),right=between(b,c,.5);
    const ridgeL=between(left,right,.17),ridgeR=between(left,right,.83);
    const height=Math.max(2.3,distance(a,d)*.32);
    const crest=(p,y)=>[p[0],eave+.48+y,p[1]];
    for(const [start,end,topL,topR,hip] of [[a,b,ridgeL,ridgeR,false],[c,d,ridgeR,ridgeL,false],[b,c,ridgeR,ridgeR,true],[d,a,ridgeL,ridgeL,true]]){
      const n=Math.max(4,Math.round(distance(start,end)/.68));
      const point=(t,s)=>{
        const toe=between(start,end,t),head=between(topL,topR,t);
        const lift=(2*t-1)**4;
        return crest(between(toe,head,s),mix(.92*lift,height+.40*(hip?1:lift),.34*s+.66*s*s));
      };
      for(let i=0;i<n;i++){
        const l=i/n,r=(i+1)/n;
        for(let row=0;row<4;row++){
          const s=row/4,h=(row+1)/4,cap=(clay?0xbf714d:0x606873)+(i%3)*0x040404;
          if(hip && row===3)mesh.tri(point(l,s),point(l,h),point(r,s),cap,20);
          else mesh.quad(point(l,s),point(l,h),point(r,h),point(r,s),cap,20);
        }
        mesh.beam(point(l,0),point(r,0),.13,0x2b2924,5);
        if(start===a)mesh.beam(point(l,1),point(r,1),.15,0x282723,5);
      }
      for(let k=0;k<4;k++)mesh.beam(point(0,k/4),point(0,(k+1)/4),.10,0x36332f,5);
    }
  }

  function willows(mesh,mapPoint,ground){
    for(const [px,pz,h,turn] of [[1418,630,6.6,2.8],[1393,623,5.4,.7],[1384,573,6.1,-2.1],
      [1320,720,5.8,1.4],[1274,720,5.1,-2.5],[1382,720,7.2,2.7],[1359,732,6.3,-1.8],
      [1309,745,9.6,2.1],[1329,739,7.4,-1.3]]){
      const [x,z]=mapPoint([px,pz]),y=ground(x,z);
      if(mesh.instances)mesh.instances.push({kind:"willow",pose:[x,y,z,turn,h,h,h,0]});
      else willow(mesh,"near",x,y,z,h,turn);
    }
  }

  // Thin the hanging sprays without shifting the eight high points of the crown.
  function willow(mesh,lod,x=0,y=0,z=0,h=1,turn=0){
    const near=lod==="near",far=lod==="far";
    const point=(u,v,w)=>[x+h*u,y+h*v,z+h*w];
    const foot=point(0,0,0),fork=point(.09,far ? .65 : .43,-.03);
    mesh.beam(foot,fork,h*.046,0x474038,near?7:far?3:5,.64,21);
    const steps=near?4:far?1:2;
    const sprays=near ? [0,1,2,3,4,5,6,7,8,9,10] : far ? [5] : [0,3,6,9];
    const width=h*(near ? .032 : far ? .14 : .065);
    for(let i=0;i<8;i++){
      const angle=turn+i*2.40,dx=Math.cos(angle),dz=Math.sin(angle);
      const spread=.25+.22*(i%3)/2,high=.82+.17*Math.sin(i*1.9);
      const tip=point(.07+dx*spread,high,dz*spread);
      const color=[0x879459,0xadb37b,0x78874f,0x9da664][i%4];
      if(near){
        const knee=point(.09+dx*.17,.58+.09*Math.sin(i),dz*.14);
        mesh.beam(fork,knee,h*.026,0x494239,5,.66,21);
        mesh.beam(knee,tip,h*.018,0x544d3f,5,.22,21);
      }else if(!far)mesh.beam(fork,tip,h*.026,0x494239,3,.22,21);
      if(far){
        mesh.ellipsoid(...point(.07+dx*spread*.72,high-.16,dz*spread*.72),h*.34,h*.21,h*.33,color,5,4,2);
      }else{
        mesh.ellipsoid(tip[0],tip[1]-.07*h,tip[2],h*(.16+.03*(i%2)),h*.11,h*.15,color,5,near?8:5,near?4:3);
      }
      for(const j of sprays){
        const yaw=angle+(j-5)*.19,reach=.18+.14*Math.cos(j*2.3+i);
        const length=h*(.28+.27*(.5+.5*Math.sin(1.7*j+i)));
        const strand=t=>[tip[0]+h*reach*Math.cos(yaw)*Math.sin(t*2.1),
          tip[1]+h*.085*Math.sin(t*4.)-length*t*t,tip[2]+h*reach*Math.sin(yaw)*Math.sin(t*2.1)];
        const flank=(p,t)=>[p[0]-Math.sin(yaw)*width*(1-t),p[1],p[2]+Math.cos(yaw)*width*(1-t)];
        const tone=[0x788955,0x9da767,0xb4b77f,0x647c52][(j+i)%4];
        for(let k=0;k<steps;k++){
          const a=strand(k/steps),b=strand((k+1)/steps);
          if(k+1===steps)mesh.tri(a,flank(a,k/steps),b,tone,5,[0,1,0]);
          else mesh.quad(a,flank(a,k/steps),flank(b,(k+1)/steps),b,tone,5,[0,1,0]);
        }
      }
    }
  }

  function pines(mesh,mapPoint,ground){
    for(const [i,[px,pz,h]] of [[1451,776,7],[1460,761,6.2],[1515,780,9],[1532,769,6.8],
      [1545,757,8.1],[1564,737,9.4],[1593,727,8.7],[1611,739,11],[1633,766,10],[1557,780,7.3],
      [1536,788,8.7],[1491,820,8.5],[1292,771,10.2],[1326,774,7.8]].entries()){
      const [x,z]=mapPoint([px,pz]),y=ground(x,z);
      if(mesh.instances)mesh.instances.push({kind:"pine",pose:[x,y,z,i*1.2,h,h,h,0]});
      else pine(mesh,"near",x,y,z,h,i);
    }
  }

  function pine(mesh,lod,x=0,y=0,z=0,h=1,i=0){
    const near=lod==="near",far=lod==="far",steps=far?2:4;
    const at=(t,dx=0,dz=0)=>[x+h*(.16*Math.sin(t*3+i)*t+dx),y+h*t,z+h*(.08*t*t+dz)];
    const colors=[0x48503d,0x5b624d,0x72755d,0x535844];
    for(let j=0;j<steps;j++){
      mesh.beam(at(j/steps),at((j+1)/steps),h*(.036-.024*j/steps),0x463e34,near?6:far?3:4,far ? .58 : .77,21);
    }
    for(let b=0;b<7;b++){
      const a=b*2.40+i*1.2,dx=Math.cos(a),dz=Math.sin(a),reach=.46-.04*b;
      const t=.44+b*.077,head=at(t+.08,dx*reach,dz*reach);
      if(far){
        // A single flat lobe spans the branch and its four tufts.
        const r=h*(.25+reach*.34);
        mesh.ellipsoid(...at(t+.08,dx*reach*.66,dz*reach*.66),r,h*.09,r,colors[b%4],5,4,2);
        continue;
      }
      mesh.beam(at(t-.09),head,h*.021,0x423c32,near?5:3,.28,21);
      for(let s=0;s<4;s+=near?1:3){
        const side=(s-1.5)*h*.088,tip=(s%2)*h*.08;
        mesh.ellipsoid(head[0]-side*dz+tip*dx,head[1]+h*.015*Math.sin(b+s),head[2]+side*dx+tip*dz,
          h*(near ? .17 : .2),h*(.069+.009*(s%2)),h*(near ? .15 : .18),colors[(s+b)%4],5,near?7:5,near?3:2);
      }
    }
  }

  function treeModel(kind,lod){
    const mesh=new Lake3D.Mesh();
    if(kind==="willow")willow(mesh,lod);
    else pine(mesh,lod);
    return mesh;
  }

  const mooring={point:[1269,709],axis:[.20,.98]};
  function skiff(mesh,mapPoint){
    const [x,z]=mapPoint(mooring.point),[dx,dz]=mooring.axis;
    const at=(u,y,v)=>[x+dx*u+dz*v,y,z+dz*u-dx*v];
    const width=t=>.76*(1-t*t);
    for(let j=0;j<12;j++){
      const t=j/6-1,s=(j+1)/6-1;
      const board=(v,k)=>at(v*3.45,.39+.30*v**4,k*width(v));
      mesh.quad(board(t,1),board(t,-1),board(s,-1),board(s,1),0xa98761,13);
      for(const side of [-1,1]){
        const low=v=>at(v*3.45,-.065+.24*v**4,side*width(v)*.72);
        mesh.quad(low(t),board(t,side),board(s,side),low(s),0x775338,13);
        mesh.beam(board(t,side),board(s,side),.052,0x342e26,5);
      }
    }
    const hood=(u,angle)=>at(u,.42+1.02*Math.sin(angle),.69*Math.cos(angle));
    for(let k=0;k<10;k++){
      const a=Math.PI*k/10,b=Math.PI*(k+1)/10;
      mesh.quad(hood(-1.55,a),hood(1.17,a),hood(1.17,b),hood(-1.55,b),0x887251,13);
      for(const u of [-1.55,-.76,.22,1.17])mesh.beam(hood(u,a),hood(u,b),.045,0x513e2e,4);
    }
  }
  return {roof,willows,pines,treeModel,skiff,mooring};
})();
