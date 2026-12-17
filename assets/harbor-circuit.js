"use strict";

const HarborCircuit=(()=>{
  const white=0xf7f3e7, red=0xd93332, navy=0x202e3a, steel=0xaab9bf, teal=0x098c99;
  const colors=[red,0xf4b526,0x2286bd,white,0xe87530,teal];
  const halfRoad=3.2, deckEdge=4.8, up=[0,1,0];
  // Plan coordinates, heading (radians), scale. The water shader uses the same moorings.
  const moorings=[[1025,654,.15,1.05],[1044,656,-.3,.78],[1090,656,.07,.76],
    [1146,657,-.32,1.1],[1175,641,-.7,.78],[1214,573,-1.34,.86],[1199,553,.42,.62]];
  // The front straight passes below the footbridge. The return climbs to the plaza
  // between the offices and the station. The third coordinate is height above the low quay.
  const route=[
    [1080,639,0],[1121,639,0],[1150,632,0],[1183,620,0],[1196,610,0],
    [1202,594,0],[1201,579,0],[1193,566,.4],[1174,558,1.9],[1156,554,3.7],
    [1144,557,5.6],[1136,563,6.24],[1122,564,6.24],[1107,568,6.24],
    [1086,568.4,6.24],[1072,569.6,6.24],[1048,571,6.24],[1036,567,6.24],
    [1017,550,5],[1006,547,3.1],[993,551,1.9],[973,570,0],[964,579,0],
    [965,587,0],[981,603,0],[1005,628,0],[1016,638,0],[1030,639,0]
  ];

  function create(mapPoint,ground){
    let corners=route.map(([x,z,rise])=>{
      const [wx,wz]=mapPoint([x,z]);
      return [wx,1.61+rise,wz];
    });
    const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
    for(let pass=0;pass<3;pass++){
      corners=corners.flatMap((a,i)=>{
        const b=corners[(i+1)%corners.length];
        return [mix(a,b,.25),mix(a,b,.75)];
      });
    }
    const lengths=[0];
    corners.forEach(([x,,z],i)=>{
      const [bx,,bz]=corners[(i+1)%corners.length];
      lengths.push(lengths[i]+Math.hypot(bx-x,bz-z));
    });
    const length=lengths.at(-1), count=Math.ceil(length/1.55), spacing=length/count;
    let segment=0;
    const points=Array.from({length:count},(_,i)=>{
      const s=i*spacing;
      while(lengths[segment+1]<s)segment++;
      const p=mix(corners[segment],corners[(segment+1)%corners.length],(s-lengths[segment])/(lengths[segment+1]-lengths[segment]));
      p[1]=Math.max(p[1],ground(p[0],p[2])+.25);
      return p;
    });
    const rows=points.map(([x,y,z],i)=>{
      const a=points[(i+count-1)%count],b=points[(i+1)%count];
      const yaw=Math.atan2(b[2]-a[2],b[0]-a[0]);
      const dx=Math.cos(yaw),dz=Math.sin(yaw);
      return {x,y,z,yaw,at:(along,h,side)=>[x+along*dx-side*dz,y+h,z+along*dz+side*dx]};
    });
    // Index the actual deck triangles, including the apron between H6 and
    // the seawall. Their slopes and curved edges also define the walking floor.
    const floorCells=new Map(),cellSize=12,apron=[];
    function indexTriangle(a,b,c){
      const ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vz=c[2]-a[2],det=ux*vz-uz*vx;
      if(Math.abs(det)<1e-8)return;
      const floorAt=(x,z)=>{
        const dx=x-a[0],dz=z-a[2],u=(dx*vz-dz*vx)/det,v=(ux*dz-uz*dx)/det;
        if(u>=-1e-6 && v>=-1e-6 && u+v<=1.000001)return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
      };
      const cell=(p,k)=>Math.floor(p[k]/cellSize);
      for(let i=Math.min(cell(a,0),cell(b,0),cell(c,0));i<=Math.max(cell(a,0),cell(b,0),cell(c,0));i++){
        for(let j=Math.min(cell(a,2),cell(b,2),cell(c,2));j<=Math.max(cell(a,2),cell(b,2),cell(c,2));j++){
          const key=i+','+j;
          if(!floorCells.has(key))floorCells.set(key,[]);
          floorCells.get(key).push(floorAt);
        }
      }
    }
    const [cx,cz]=mapPoint([1173,590]),apronCenter=[cx,1.39,cz],eastLimit=mapPoint([1146,0])[0];
    rows.forEach((row,i)=>{
      const next=rows[(i+1)%count],a=row.at(0,0,-deckEdge),b=row.at(0,0,deckEdge);
      const c=next.at(0,0,deckEdge),d=next.at(0,0,-deckEdge);
      indexTriangle(a,b,c);indexTriangle(a,c,d);
      if(a[0]>eastLimit && d[0]>eastLimit){
        const tri=[apronCenter,[a[0],1.39,a[2]],[d[0],1.39,d[2]]];
        apron.push(tri);indexTriangle(...tri);
      }
    });
    const pier=mapPoint([1174,536]),pierHead=mapPoint([1131,536])[0];
    const piers=[
      [pier[0],pier[1],37,14],
      [(pierHead+pier[0]-18.5)/2,pier[1],pier[0]-18.5-pierHead,2.5]
    ];
    for(const [x,z,w,d] of piers){
      const a=[x-w/2,1.37,z-d/2],b=[x+w/2,1.37,z-d/2],c=[x+w/2,1.37,z+d/2],e=[x-w/2,1.37,z+d/2];
      indexTriangle(a,b,c);indexTriangle(a,c,e);
    }
    function floor(x,z,fromHeight,clearanceMeters=.62){
      const cell=floorCells.get(Math.floor(x/cellSize)+','+Math.floor(z/cellSize));
      if(!cell)return;
      let top;
      for(const floorAt of cell){
        const y=floorAt(x,z);
        if(y!==undefined && (fromHeight===undefined || fromHeight>=y-clearanceMeters))top=Math.max(top ?? -Infinity,y);
      }
      return top;
    }
    function draw(mesh,watersideDeck){
      for(const tri of apron)mesh.tri(...tri,0xd5c8b4,6,up);
      rows.forEach((row,i)=>{
        const next=rows[(i+1)%count],p=(side,h=0)=>row.at(0,h,side),q=(side,h=0)=>next.at(0,h,side);
        const band=(a,b,h,color)=>mesh.quad(p(a,h),p(b,h),q(b,h),q(a,h),color,0,up);
        band(-halfRoad,halfRoad,0,0x41444a);
        for(const sign of [-1,1]){
          band(sign*halfRoad,sign*(halfRoad+.42),.012,i%4<2 ? red : white);
          band(sign*(halfRoad+.42),sign*deckEdge,-.014,0xd2c8b7);
          band(sign*(halfRoad-.19),sign*(halfRoad-.08),.016,white);
          const edge=sign*deckEdge;
          mesh.quad(p(edge,-.04),q(edge,-.04),q(edge,-.60),p(edge,-.60),0x969795,3);
        }
        if(i%5<2)band(-.055,.055,.018,0xe0ddd3);
        if(i%6===0)mesh.box(...p(0,-row.y),.65,row.y-.04,4.6,steel,3,row.yaw);
        if(i*spacing<111 || i*spacing>length-40){
          mesh.quad(p(deckEdge,0),q(deckEdge,0),q(deckEdge,.55),p(deckEdge,.55),i%12<4 ? red : i%12<8 ? navy : white);
          if(i%3===0)mesh.beam(p(deckEdge,.52),p(deckEdge,1.15),.035,steel,4);
          mesh.beam(p(deckEdge,1.13),q(deckEdge,1.13),.033,steel,4);
        }
        if(i%10===2 && (i*spacing<113 || i*spacing>length-50))flag(mesh,row.at(0,0,4.55),row.yaw,i%20===2 ? red : navy);
      });
      // A staggered grid behind a two-row chequered finish line.
      const finish=rows[2],p=finish.at;
      for(let i=0;i<10;i++)for(let j=0;j<2;j++){
        mesh.box(...p(j*.63,.03,(i-4.5)*.63),.63,.014,.63,(i+j)%2 ? navy : white,0,finish.yaw);
      }
      for(const side of [-1,1])mesh.box(...p(0,0,side*3.98),.45,4.65,.45,steel,16,finish.yaw);
      mesh.box(...p(0,4.15,0),.78,1.0,8.55,navy,0,finish.yaw);
      for(let i=0;i<9;i++)mesh.box(...p(.405,4.48,(i-4)*.8),.06,.27,.64,i<3 ? red : white,0,finish.yaw);
      for(let i=0;i<6;i++){
        const row=rows[(count-4-i*3)%count],side=i%2 ? 1.45 : -1.45;
        for(const s of [-1,1])mesh.box(...row.at(0,.027,side+s*.80),2.7,.013,.10,white,0,row.yaw);
        mesh.box(...row.at(1.32,.027,side),.10,.014,1.7,white,0,row.yaw);
        raceCar(mesh,row,side,colors[i]);
      }
      for(const [fraction,side,color] of [[.10,-1.1,teal],[.19,1.1,red],[.26,-1.4,white],[.46,1.2,red],[.63,-1,0xf4b526],[.81,1.2,0x2286bd]]){
        raceCar(mesh,rows[Math.floor(count*fraction)],side,color);
      }
      for(const [x,z,span,yaw] of [[1053,648,24,0],[1089,648,24,0],[1143,642,18,-.25],[1211,594,18,-1.46]]){
        stand(mesh,mapPoint([x,z]),span,yaw);
      }
      for(const [x,z,yaw,size] of moorings){
        yacht(mesh,mapPoint([x,z]),yaw,size);
      }
      for(const [x,z,w,d] of piers){
        mesh.box(x,.15,z,w,1.10,d,0xb0a79a,3);
        mesh.box(x,1.25,z,w,.12,d,0xc9b9a2);
      }
      festivalPier(mesh,pier);
      sailTerrace(mesh,watersideDeck);
      for(const [i,[px,pz,yaw]] of [[1176,615,-.4],[1181,613,-.45],[1186,610,-.55],[1190,606,-.78],[1193,601,-1.16],[1194,596,-1.43]].entries()){
        const [x,z]=mapPoint([px,pz]),cs=Math.cos(yaw),sn=Math.sin(yaw);
        const at=(u,h,d)=>[x+u*cs-d*sn,1.40+h,z+u*sn+d*cs];
        mesh.box(...at(0,0,0),3.9,.035,1.96,0xb7ad9c,0,yaw);
        raceCar(mesh,{at,yaw},0,colors[i]);
      }
      for(const [x,z] of [[1054,580],[1061,580],[1068,580],[1119,584]]){
        const [wx,wz]=mapPoint([x,z]);
        tent(mesh,[wx,ground(wx,wz)+.20,wz],2.05,white);
      }
      const [sx,sz]=mapPoint([1046,578.1]);
      paddockStage(mesh,sx,ground(sx,sz)+.20,sz);
    }
    return {draw,floor};
  }

  function flag(mesh,[x,y,z],yaw,color){
    const point=(u,h)=>[x+Math.cos(yaw)*u,y+h,z+Math.sin(yaw)*u];
    mesh.beam(point(0,0),point(0,3.65),.045,steel,5);
    mesh.quad(point(0,3.57),point(1.02,3.39),point(.84,1.55),point(0,1.76),color);
    mesh.quad(point(.02,2.32),point(.93,2.57),point(.95,2.78),point(.02,2.52),white);
  }

  function raceCar(mesh,{at,yaw},side,color){
    const p=(u,h,d)=>at(u,h,side+d);
    const box=(u,h,d,w,t,b,c)=>mesh.box(...p(u,h,d),w,t,b,c,0,yaw);
    box(-.07,.17,0,2.58,.27,1.12,color);
    for(const u of [-.91,.91])for(const d of [-.68,.68]){
      mesh.beam(p(u,.31,d-.13),p(u,.31,d+.13),.32,0x202228,8);
    }
    box(-.23,.43,0,.91,.28,.60,navy);
    mesh.ellipsoid(...p(-.23,.71,0),.18,.18,.18,white,0,6,4);
    box(.94,.26,0,1.14,.18,.42,color);
    box(1.4,.18,0,.25,.12,1.46,color);
    box(-1.12,.49,0,.18,.28,.36,navy);
    box(-1.12,.75,0,.36,.10,1.5,color);
  }

  function stand(mesh,[x,z],span,yaw){
    const p=(u,h,d)=>[x+u*Math.cos(yaw)-d*Math.sin(yaw),h,z+u*Math.sin(yaw)+d*Math.cos(yaw)];
    const box=(u,h,d,w,t,b,color)=>mesh.box(...p(u,h,d),w,t,b,color,0,yaw);
    for(let u=-span/2+1;u<span/2;u+=4)for(const d of [-1.8,1.8])box(u,0,d,.28,1.45,.28,steel);
    box(0,1.14,0,span,.40,4.85,navy);
    for(let r=0;r<4;r++){
      const d=-1.72+r*1.01,h=1.51+r*.49;
      box(0,1.48,d,span,h-1.43,1.02,0xa3adb1);
      for(let i=0;i<Math.floor(span/1.16);i++){
        if(i%8===4 || (i*13+r*7)%17===0)continue;
        const u=-span/2+.65+i*1.16;
        box(u,h,d,.53,.35,.39,colors[(i*7+r*3)%colors.length]);
        box(u,h+.35,d,.29,.25,.27,(i+r)%3 ? 0xc39978 : 0x725143);
      }
    }
    for(const side of [-1,1])box(side*(span/2-.28),1.5,1.98,.18,2.12,.18,steel);
    box(0,3.56,2.04,span,.10,.10,steel);
    box(0,1.34,2.47,span,.64,.12,red);
  }

  function yacht(mesh,[x,z],yaw,size){
    const p=(u,h,d)=>[x+size*(u*Math.cos(yaw)-d*Math.sin(yaw)),h*size,z+size*(u*Math.sin(yaw)+d*Math.cos(yaw))];
    const hull=[[-4,-1.2],[1.8,-1.4],[3.65,-.83],[4.9,0],[3.65,.83],[1.8,1.4],[-4,1.2]];
    hull.forEach(([u,d],i)=>{
      const [v,e]=hull[(i+1)%hull.length];
      mesh.quad(p(u*.91,-.08,d*.73),p(u,.88,d),p(v,.88,e),p(v*.91,-.08,e*.73),white);
      mesh.tri(p(0,.88,0),p(v,.88,e),p(u,.88,d),0xc89969,0,up);
    });
    const cabin=(u,h,w,t,b,color)=>mesh.box(...p(u,h,0),w*size,t*size,b*size,color,0,yaw);
    cabin(-.36,.88,4.5,.30,2.04,white);
    for(const side of [-1,1]){
      mesh.quad(p(-2.5,1.18,.99*side),p(1.85,1.18,.99*side),p(1.05,1.84,.78*side),p(-2.22,1.84,.78*side),0x476575,8);
      for(const u of [-1.55,-.3,.78])mesh.beam(p(u,1.18,side),p(u-.16,1.84,.79*side),.055,white,4);
      mesh.beam(p(-3.6,1.10,side*1.13),p(1.6,1.10,side*1.27),.045,white,4);
    }
    mesh.quad(p(1.85,1.18,-.99),p(1.85,1.18,.99),p(1.05,1.84,.78),p(1.05,1.84,-.78),0x436572,8);
    cabin(-.64,1.84,3.7,.13,1.84,white);
    cabin(-.55,1.95,1.6,.18,1.2,white);
  }

  function sailTerrace(mesh,{point,y,halfWidth,halfLength}){
    // Pale balustrades above the two teak decks of the floating clubhouse.
    for(const side of [-1,1]){
      for(const [length,width,level] of [[.81,.79,2.47],[.62,.71,4.67]]){
        const edge=side*halfWidth*width;
        const start=-(length+.06)*halfLength,end=(length-.09)*halfLength;
        const rail=(u,h)=>point(u,edge,y+level+h);
        mesh.beam(rail(start,.88),rail(end,.88),.054,white,5);
        mesh.beam(rail(start,-.16),rail(end,-.16),.12,teal,6);
        for(let i=0;i<=12;i++){
          const u=start+(end-start)*i/12;
          mesh.beam(rail(u,0),rail(u,.88),.034,steel,4);
        }
      }
    }
    const high=y+8.3,low=y+6.85,v=halfWidth*.63;
    for(let i=0;i<3;i++){
      const u=(i*.40-.77)*halfLength, end=u+halfLength*.37;
      const a=point(u,-v,high),b=point(u,v,low),c=point(end,v+.36,high),d=point(end,-v,low);
      const middle=point((u+end)/2,0,low+.35);
      for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]]){
        mesh.tri(p,q,middle,white,0,up);
        mesh.beam([p[0],y+4.73,p[2]],p,.06,steel,5);
      }
    }
  }

  function paddockStage(mesh,x,y,z){
    mesh.box(x,y,z,8.8,.58,3.6,navy);
    mesh.box(x,y+.58,z-1.15,7.8,3.35,.30,navy);
    for(const d of [-1.57,1.57])for(const u of [-4.1,4.1]){
      mesh.beam([x+u,y+.58,z+d],[x+u,y+4.60,z+d],.095,steel,5);
    }
    mesh.box(x,y+4.5,z,9.0,.17,3.85,0x3d4854);
    // An original split-colour broadcast graphic and chequered masthead.
    mesh.quad([x-3.65,y+.90,z-.98],[x-1.2,y+.90,z-.98],[x+.25,y+3.52,z-.98],[x-3.65,y+3.52,z-.98],red);
    for(let i=0;i<5;i++)mesh.box(x+1.5+i*.46,y+2.4,z-.97,.28,.8-i*.10,.035,white);
    for(let i=0;i<14;i++)for(let j=0;j<2;j++)if((i+j)%2)
      mesh.box(x-3.55+i*.55,y+3.87+j*.24,z+1.90,.55,.24,.08,white);
    for(const u of [-3,-1,1,3])mesh.box(x+u,y+.60,z+1.53,.60,.23,.20,red);
    for(let i=0;i<34;i++){
      const px=x+Math.sin(i*8.71)*4.3+(i%3)*.36,pz=z+3.15+(i%7)*.84+Math.cos(i*2.3)*.38;
      mesh.box(px,y,pz,.31,.64,.22,navy);
      mesh.box(px,y+.64,pz,.46,.53,.25,colors[i%6]);
      mesh.box(px,y+1.17,pz,.25,.28,.24,i%3 ? 0xc19679 : 0x93654d);
    }
  }

  function tent(mesh,[x,y,z],radius,color){
    const tips=Array.from({length:8},(_,i)=>[x+radius*Math.cos(i*Math.PI/4),y+1.9,z+radius*Math.sin(i*Math.PI/4)]);
    tips.forEach((a,i)=>{
      const b=tips[(i+1)%8];
      mesh.tri(a,[x,y+3.25,z],b,i%2 ? color : red);
      if(i%2===0)mesh.beam([a[0],y,a[2]],a,.045,steel,4);
    });
  }

  function festivalPier(mesh,[x,z]){
    tent(mesh,[x-13,1.37,z+1],3.7,white);
    tent(mesh,[x-5.4,1.37,z-2],2.6,white);
    const cx=x+6,radius=9.1,cy=radius+2.5;
    const rim=(angle,side)=>[cx+radius*Math.cos(angle),cy+radius*Math.sin(angle),z+side];
    for(const side of [-.58,.58]){
      for(const sign of [-1,1])mesh.beam([cx+sign*4,1.37,z+side*3.5],[cx,cy,z+side],.19,white,6);
      for(let i=0;i<32;i++){
        const angle=i*Math.PI/16,a=rim(angle,side),b=rim(angle+Math.PI/16,side);
        mesh.beam(a,b,.17,white,5);
        if(i%2===0)mesh.beam([cx,cy,z+side],a,.09,white,4);
        if(side>0 && i%2===0){
          mesh.beam(a,rim(angle,-side),.08,steel,5);
          mesh.box(a[0],a[1]-.82,z,1.02,.62,1.33,colors[i/2%6]);
          mesh.box(a[0],a[1]-.20,z,1.12,.11,1.43,white);
        }
      }
    }
  }
  // Each wing follows the surveyed footprint. Use the same outward-facing frame
  // as the office builder so the diagonal blocks meet at their actual corners.
  function paddock(mesh,face,code,wing,top,treatment,lobby){
    const tower=code==="H1",copper=0xb46443;
    const accent=tower ? teal : red;
    const walls=wing.map((a,i)=>face(a,wing[(i+1)%wing.length]));
    const longest=walls.reduce((a,b)=>a.width>b.width ? a : b);
    for(const wall of walls){
      const {point,panel,block,width:w}=wall;
      const bays=Math.max(1,Math.round(w/(tower ? 2.32 : 3.22))),span=w/bays;
      // Recess the glass between projecting fins. Stop the spandrel bands
      // behind the fins, so a glancing view retains a continuous vertical rhythm.
      panel(0,w,lobby,top-lobby,.51,0x274155,8);
      const fin=tower ? .16 : .34;
      for(let i=0;i<=bays;i++){
        const u=i*span;
        const pier=tower || i%3===0 || i===bays ? white : copper;
        block(u-fin*.5,u+fin*.5,lobby,top-lobby,.54,.57,pier,17);
        if(i<bays)panel(u+span*.5-.041,u+span*.5+.041,lobby,top-lobby,.535,0x556574,16);
      }
      for(let y=lobby+3.15;y<top-.6;y+=3.15){
        panel(0,w,y-.33,.34,.555,0x26313c,16);
        panel(0,w,y,.052,.58,steel,16);
      }
      block(-.35,w+.35,top-.46,.72,.23,.91,white,17);
      block(-.35,w+.35,top+.26,.18,.24,.91,treatment==="meadow" ? red : white);
      block(-.26,w+.26,lobby-.21,.28,.28,1.16,white,17);
      if(w<6)continue;
      block(-.12,w+.12,lobby-1.42,1.2,.30,.65,navy);
      panel(0,w,lobby-1.42,.13,.645,accent);
      const bannerWidth=Math.min(w*.36,7);
      panel(w-bannerWidth,w,lobby-1.29,1.04,.65,accent);
      for(let col=0;col<8;col++)for(let row=0;row<3;row++){
        if((col+row)%2===0)panel(.32*col,.32*(col+1),lobby-1.24+.32*row,.32,.66,white);
      }
      const stripe=(u,y)=>point(u,y,.675);
      for(let k=0;k<3;k++){
        const u=w-bannerWidth+.47+k*.37,y=lobby-1.11;
        mesh.quad(stripe(u,y),stripe(u+.47,y+.69),stripe(u+.69,y+.69),stripe(u+.22,y),white);
      }
      if(w>15 && (wall===longest || w>20)){
        const u=span*.5,h=Math.min(8,top-lobby-1.3);
        block(u-.83,u+.83,top-h-.46,h,.94,.22,accent);
        for(let j=0;j<3;j++){
          const v=top-h-.28+j*.60;
          mesh.quad(point(u-.83,v,1.07),point(u-.83,v+.32,1.07),
            point(u+.83,v+1.02,1.07),point(u+.83,v+.70,1.07),white);
        }
        // The district's H monogram on the suspended pennant.
        for(const s of [-.39,.39])panel(u+s-.10,u+s+.10,top-2.78,1.39,1.07,white);
        panel(u-.36,u+.36,top-2.18,.21,1.07,white);
      }
    }
    if(code==="H2" && treatment==="terrace"){
      for(let i=0;i<4;i++){
        const [x,,z]=longest.point(longest.width*(i+.5)/4,top,-3.5);
        mesh.beam([x,top,z],[x,top+2.5,z],.052,steel,6);
        const rim=a=>[x+1.58*Math.cos(a),top+2.02,z+1.58*Math.sin(a)];
        for(let j=0;j<8;j++)mesh.tri(rim(j*Math.PI/4),[x,top+2.55,z],rim((j+1)*Math.PI/4),white);
        mesh.box(x,top+.82,z,1.16,.09,1.16,0xb9926b,3,Math.PI/4);
      }
    }
  }

  function station(mesh,{cx,cz,upperWidth,upperDepth,courtY}){
    const base=courtY+3.70,radius=upperDepth*.43;
    const glass=[0x84c1d8,0xb0deea,0x6395b5,0x8ecbd6,0xabcbd9];
    // Stagger the rings to give each pane a different angle to the lake.
    function vertex(row,column){
      const angle=(column+(row%2)*.5)*Math.PI/10,t=row*Math.PI/10;
      const r=radius*Math.cos(t);
      return [cx+r*Math.cos(angle),base+radius*.59*Math.sin(t),cz+r*Math.sin(angle)];
    }
    for(let row=0;row<5;row++)for(let i=0;i<20;i++){
      const a=vertex(row,i),b=vertex(row,i+1),j=i+row%2;
      const c=vertex(row+1,j),d=vertex(row+1,j+1);
      mesh.tri(a,c,b,glass[(i+row*2)%5],16);
      if(row<4)mesh.tri(b,c,d,glass[(i*3+row)%5],16);
      mesh.beam(a,b,row===0 ? .16 : .043,navy,4);
      mesh.beam(a,c,.043,navy,4);
      if(row<4)mesh.beam(b,c,.043,navy,4);
    }
    for(const side of [-1,1]){
      mesh.box(cx,base-.36,cz+side*(upperDepth*.5+.4),upperWidth+.93,.24,.20,white);
      mesh.box(cx+side*(upperWidth*.5+.4),base-.36,cz,.20,.24,upperDepth+.93,white);
      mesh.box(cx,courtY-.37,cz+side*upperDepth*.5,upperWidth,.23,.44,red);
    }
  }

  function shellTrim(mesh,{ring}){
    // A slim visor wraps the eave above the entrance and follows the crown tilt.
    const at=(a,h,s)=>ring(a,s,10.1-.83*Math.sin(a)+h);
    for(let i=0;i<128;i++){
      const a=i*Math.PI/64,b=(i+1)*Math.PI/64;
      const band=(bottom,top,color)=>mesh.quad(at(a,bottom,1.011),at(a,top,1.011),
        at(b,top,1.011),at(b,bottom,1.011),color);
      band(-.79,-.62,red);
      band(-.62,-.16,i%32<5 && i%2===0 ? white : navy);
      band(-.16,.04,white);
      mesh.quad(at(a,-.79,.94),at(a,-.79,1.011),at(b,-.79,1.011),at(b,-.79,.94),steel);
    }
  }

  return {create,paddock,station,shellTrim,moorings};
})();
