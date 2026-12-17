"use strict";

// The guide shows a neck of land on the D bank. Local u follows the long frontage,
// and v increases from the lake-facing arcade towards that neck.
const VipIsland = (() => {
  function create(mapPoint) {
    const [cx,cz]=mapPoint([447,615]), k=Math.SQRT1_2, angle=-Math.PI/4;
    const point=(u,v)=>[cx+(u+v)*k,cz+(v-u)*k];
    const local=(x,z)=>[((x-cx)-(z-cz))*k,((x-cx)+(z-cz))*k];
    const extent=42;
    function onSite(x,z) {
      if (Math.abs(x-cx)>60 || Math.abs(z-cz)>60) return false;
      const [u,v]=local(x,z);
      return (Math.abs(u)<extent && Math.abs(v)<extent) ||
        (v>=extent && v<62 && Math.abs(u-2)<8);
    }
    // The court stays level while the planted edges descend to the lake.
    const courtLevel=3.15;
    function elevation(x,z,base) {
      if (!onSite(x,z)) return base;
      const [u,v]=local(x,z);
      const ramp=Math.max(0,Math.min(1,(extent-Math.abs(u))/12,(extent-Math.abs(v))/17));
      const lakeEdge=Math.max(0,Math.min(1,(-v-22)/6))*Math.max(0,Math.min(1,(42+v)/7));
      const frontLawn=Math.max(0,Math.min(1,(36-Math.abs(u))/6));
      return base+(courtLevel-base)*ramp-1.75*lakeEdge*frontLawn;
    }

    const hallV=-16, houseV=17, hallWidth=14, arcadeEnd=26, bayCount=4;
    const bay=(arcadeEnd-hallWidth/2)/bayCount, arcadeDepth=4.4, houseDepth=7.8;
    function lot(u0,v0,u1,v1,blocks) {
      const outline=[point(u0,v0),point(u1,v0),point(u1,v1),point(u0,v1)];
      const xs=outline.map(p=>p[0]), zs=outline.map(p=>p[1]);
      return {zone:"D",code:"",style:"vip-island",outline,center:point((u0+u1)/2,(v0+v1)/2),
        bounds:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)],blocks};
    }
    const lots=[lot(-hallWidth/2,hallV-4.7,hallWidth/2,hallV+4.7)];
    for (const side of [-1,1]) {
      const end=side*arcadeEnd, inner=side*hallWidth/2;
      lots.push(lot(Math.min(end,inner)-.72,hallV-arcadeDepth/2-1,Math.max(end,inner)+.72,hallV+arcadeDepth/2+1,
        (x,z,margin)=>{
          const [u,v]=local(x,z), along=(side*u-hallWidth/2)/bay;
          const pier=Math.max(0,Math.min(bayCount,Math.round(along)));
          const endPier=pier===bayCount;
          return Math.abs(along-pier)*bay<(endPier ? .72 : .58)+margin &&
            Math.abs(Math.abs(v-hallV)-arcadeDepth/2)<(endPier ? 1.0 : .58)+margin;
        }));
    }
    const houseHalf=29, wingFace=houseV+houseDepth/2, entryFace=wingFace+1;
    lots.push(lot(-houseHalf,houseV-houseDepth/2,houseHalf,wingFace));
    lots.push(lot(-14,houseV-8.2,14,houseV-houseDepth/2));
    lots.push(lot(-9,wingFace,9,entryFace));
    const fountainV=28, fountainRadius=1.35;
    const tableU=6.3, tableV=28, tablePosition=point(tableU,tableV);
    const tableFootprints=[lot(tableU-.92,tableV-.92,tableU+.92,tableV+.92)];
    for (const side of [-1,1]) tableFootprints.push(lot(tableU+side*1.47-.27,tableV-.53,tableU+side*1.47+.27,tableV+.53));
    lots.push(lot(-fountainRadius,fountainV-fountainRadius,fountainRadius,fountainV+fountainRadius,
      (x,z,margin)=>{const [u,v]=local(x,z);return Math.hypot(u,v-fountainV)<=fountainRadius+margin;}));
    const wallV=-27.6, wallBay=3, wallCount=16;
    lots.push(lot(-24.55,wallV-.32,24.55,wallV+1.38));
    for(const s of [-1,1]) lots.push(lot(s<0 ? -29.05 : 24.55,wallV-.34,s<0 ? -24.55 : 29.05,wallV+.34));

    function build(mesh,ground) {
      const ivory=0xebeadc, shade=0xcac9b9, white=0xf7f1dc, bronze=0xa5894c;
      const vertex=(u,v,h)=>{const [x,z]=point(u,v);return [x,courtLevel+h,z];};
      function box(u,v,y,w,h,d,color,mat=11) {
        const [x,z]=point(u,v);
        mesh.box(x,courtLevel+y,z,w,h,d,color,mat,angle);
      }
      function column(u,v,y,h,r) {
        box(u,v,y,2.7*r,.24,2.7*r,shade);
        mesh.beam(vertex(u,v,y+.2),vertex(u,v,y+h-.26),r,ivory,8,.88,3);
        box(u,v,y+h-.28,2.65*r,.28,2.65*r,white);
      }
      // Two faces and a soffit leave daylight and a walkable opening below each arch.
      function arch(u,v,width,spring,top,thickness,soffit=shade) {
        const r=width/2;
        for (let i=0;i<12;i++) {
          const a=Math.PI*i/12,b=Math.PI*(i+1)/12;
          const x=u+r*Math.cos(a),xx=u+r*Math.cos(b), y=spring+r*Math.sin(a),yy=spring+r*Math.sin(b);
          for (const s of [-1,1]) {
            const z=v+s*thickness/2;
            mesh.quad(vertex(x,z,y),vertex(xx,z,yy),vertex(xx,z,top),vertex(x,z,top),ivory,11,[s*k,0,s*k]);
            const rim=v+s*(thickness/2+.075), border=.16;
            const lip=(angle,depth,radius)=>vertex(u+radius*Math.cos(angle),depth,spring+radius*Math.sin(angle));
            mesh.quad(lip(a,z,r-.035),lip(b,z,r-.035),lip(b,rim,r),lip(a,rim,r),ivory,11);
            mesh.quad(vertex(x,rim,y),vertex(xx,rim,yy),vertex(u+(r+border)*Math.cos(b),rim,spring+(r+border)*Math.sin(b)),
              vertex(u+(r+border)*Math.cos(a),rim,spring+(r+border)*Math.sin(a)),white,3,[s*k,0,s*k]);
          }
          mesh.quad(vertex(x,v-thickness/2,y),vertex(x,v+thickness/2,y),vertex(xx,v+thickness/2,yy),vertex(xx,v-thickness/2,yy),soffit,soffit===shade ? 11 : 7);
        }
      }
      const glass=0x688290;
      const lamplight=0xffce80, slate=0x746258, roofRed=0x904c46;
      function balustrade(u,v,length,y) {
        box(u,v,y,length,.09,.36,ivory);
        box(u,v,y+.43,length+.12,.11,.39,white);
        const count=Math.ceil(length/.67);
        for(let i=0;i<=count;i++) box(u+length*(i/count-.5),v,y+.08,i%5 ? .12 : .32,.37,.23,ivory);
      }
      function statue(u,v,y,facing) {
        box(u,v,y,.59,.14,.51,shade);
        mesh.beam(vertex(u,v,y+.13),vertex(u+.05*facing,v,y+.88),.22,ivory,6,.71,3);
        mesh.ellipsoid(...vertex(u+.05*facing,v,y+.91),.23,.27,.15,white,3,6,4);
        mesh.ellipsoid(...vertex(u+.08*facing,v,y+1.24),.14,.17,.14,white,3,7,4);
        mesh.beam(vertex(u-.10*facing,v,y+1.01),vertex(u-.28*facing,v+.08,y+.75),.079,ivory,6,.8,3);
      }
      function archedWindow(u,v,side) {
        const r=1.28, sill=1.0, spring=3.6, z=v+side*.08;
        box(u,z,sill,2*r,spring-sill,.12,glass,8);
        for (let i=0;i<10;i++) {
          const a=Math.PI*i/10,b=Math.PI*(i+1)/10;
          const arc=(t,rad)=>vertex(u+rad*Math.cos(t),z+side*.07,spring+rad*Math.sin(t));
          mesh.tri(vertex(u,z+side*.07,spring),arc(a,r),arc(b,r),glass,8,[side*k,0,side*k]);
          mesh.quad(arc(a,r),arc(b,r),arc(b,r+.16),arc(a,r+.16),white,3,[side*k,0,side*k]);
        }
        for (const du of [-r,0,r]) box(u+du,z+side*.12,sill,.10,du===0 ? spring+r-sill : spring-sill,.1,white);
        for (const y of [sill,2.2,spring]) box(u,z+side*.13,y,2*r+.2,.12,.11,white);
      }
      box(0,hallV,-.07,hallWidth,6.52,9.4,ivory);
      for (const side of [-1,1]) {
        for (const u of [-3.65,0,3.65]) archedWindow(u,hallV+side*4.7,side);
        for (const u of [-6.65,6.65]) box(u,hallV+side*4.73,.4,.55,5.52,.42,white);
      }
      box(0,hallV,0,hallWidth+.65,.65,9.85,shade);
      box(0,hallV,6.20,hallWidth+.63,.5,9.97,white);
      box(0,hallV,6.57,hallWidth+.67,.09,10.01,lamplight,7);
      box(0,hallV,6.7,10.5,1.57,7.6,ivory);
      box(0,hallV,8.27,11,.25,8,white);
      box(0,hallV,8.52,5.95,1.62,4.95,ivory);
      for (const s of [-1,1]) for (const u of [-1.8,0,1.8]) {
        box(u,hallV+s*2.49,8.64,.55,.72,.09,glass,8);
        box(u,hallV+s*2.55,8.64,.07,.72,.08,white);
      }
      box(0,hallV,10.14,6.3,.24,5.2,white);
      for (const u of [-1.2,0,1.2]) for(const d of [-.96,.96]) column(u,hallV+d,10.38,1.55,.18);
      box(0,hallV,11.93,3.35,.28,2.85,white);
      mesh.beam(vertex(0,hallV,12.21),vertex(0,hallV,24.4),.28,bronze,8,.16,12);
      const star=(i,face)=>{
        const t=Math.PI*i/5, radius=i%2 ? .34 : .84;
        return vertex(radius*Math.sin(t),hallV+face,24.65+radius*Math.cos(t));
      };
      for (let i=0;i<10;i++) for(const s of [-1,1])
        mesh.tri(vertex(0,hallV+s*.19,24.65),star(i,0),star(i+1,0),i%2 ? 0x826a3f : 0xc3a35c,3,[s*k,0,s*k]);

      for (const side of [-1,1]) {
        const middle=side*(hallWidth/2+arcadeEnd)/2, length=arcadeEnd-hallWidth/2;
        for (const v of [hallV-arcadeDepth/2,hallV+arcadeDepth/2]) {
          for (let i=0;i<=bayCount;i++) column(side*(hallWidth/2+i*bay),v,.02,3.55,.49);
          for (let i=0;i<bayCount;i++) arch(side*(hallWidth/2+(i+.5)*bay),v,bay,3.15,5.95,.78);
        }
        box(middle,hallV,5.93,length+.78,.31,arcadeDepth+.94,white);
        box(middle,hallV,6.23,length+.64,.32,arcadeDepth+.78,shade);
        for(const s of [-1,1]) {
          box(side*arcadeEnd,hallV+s*arcadeDepth/2,0,1.44,5.94,1.95,ivory);
          box(side*arcadeEnd,hallV+s*arcadeDepth/2,.01,1.59,.32,2.1,shade);
        }
        box(side*arcadeEnd,hallV,4.26,1.44,1.70,arcadeDepth,ivory);
        for (const v of [hallV-arcadeDepth/2,hallV+arcadeDepth/2]) {
          box(middle,v,6.45,length+.68,.09,.84,lamplight,7);
          balustrade(middle,v,length+.4,6.54);
          for (let i=0;i<=bayCount;i+=2) statue(side*(hallWidth/2+i*bay),v,7.08,side);
        }
      }
      // The entrance faces the D bank. The flat-roofed gallery on the other
      // side projects into the lawn, below the taller three-window pavilion.
      function hip(u,v,w,d,y,rise) {
        const corner=(sx,sz,inset,h)=>vertex(u+sx*(w/2-inset),v+sz*(d/2-inset),h);
        const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
        const shoulder=Math.min(d*.18,w*.18);
        const eaves=corners.map(([x,z])=>corner(x,z,0,y));
        const upper=corners.map(([x,z])=>corner(x,z,shoulder,y+rise*.70));
        for (let i=0;i<4;i++) {
          const j=(i+1)%4;
          mesh.quad(eaves[i],upper[i],upper[j],eaves[j],roofRed,10);
        }
        const ridge=Math.max(0,(w-d)/2), a=vertex(u-ridge,v,y+rise), b=vertex(u+ridge,v,y+rise);
        if (ridge) mesh.quad(upper[0],a,b,upper[1],roofRed,10);
        else mesh.tri(upper[0],a,upper[1],roofRed,10);
        mesh.tri(upper[1],b,upper[2],roofRed,10);
        if (ridge) mesh.quad(upper[2],b,a,upper[3],roofRed,10);
        else mesh.tri(upper[2],b,upper[3],roofRed,10);
        mesh.tri(upper[3],a,upper[0],roofRed,10);
      }
      function sash(u,v,y,w,h,side,arched=false,door=false) {
        const frame=door ? slate : white, pane=door ? 0x51473f : glass;
        const rect=(du,offset,height,width,tall,color,mat=3)=>
          box(u+du,v+side*offset,height,width,tall,.055,color,mat);
        rect(0,.04,y,w,h,pane,door ? 3 : 8);
        if (arched) {
          const r=w/2, spring=y+h;
          for (let i=0;i<10;i++) {
            const arc=(j,radius)=>vertex(u+radius*Math.cos(j*Math.PI/10),v+side*.075,spring+radius*Math.sin(j*Math.PI/10));
            mesh.tri(vertex(u,v+side*.075,spring),arc(i,r),arc(i+1,r),pane,door ? 3 : 8,[side*k,0,side*k]);
            mesh.quad(arc(i,r),arc(i+1,r),arc(i+1,r+.14),arc(i,r+.14),white,3,[side*k,0,side*k]);
          }
        }
        for (const du of [-w/2,w/2]) rect(du,.10,y,.14,h,white);
        rect(0,.12,y,.075,h+(arched ? w/2 : 0),frame);
        for (const dy of [0,h*.63,h]) rect(0,.14,y+dy,w+.15,.09,frame);
        if (!door) rect(0,.17,y-.12,w+.37,.13,ivory);
      }
      box(0,houseV,-.28,houseHalf*2,4.68,houseDepth,ivory);
      box(0,houseV,4.35,houseHalf*2+.45,.27,houseDepth+.44,white);
      box(0,houseV,4.54,houseHalf*2+.49,.06,houseDepth+.48,lamplight,7);
      const pavilionWidth=7.8, pavilionU=houseHalf-pavilionWidth/2;
      hip(0,houseV,2*(houseHalf-pavilionWidth)+1.1,houseDepth+.8,4.6,2.06);
      // The two end lanterns clear the connecting roof. From the lake the
      // three red caps read separately above the long, lower gallery.
      for (const side of [-1,1]) {
        const u=side*pavilionU;
        box(u,houseV,4.60,pavilionWidth,1.38,houseDepth,ivory);
        for (const s of [-1,1]) {
          for (const du of [-2.45,0,2.45]) sash(u+du,houseV+s*houseDepth/2,4.79,1.16,.88,s);
        }
        box(u,houseV,5.92,pavilionWidth+.44,.21,houseDepth+.50,white);
        hip(u,houseV,pavilionWidth+.7,houseDepth+.8,6.13,2.10);
        for (const face of [-1,1]) {
          const v=houseV+face*houseDepth/2;
          for(let i=0;i<6;i++) {
            const x=side*(10.7+i*3.32);
            sash(x,v,.52,1.14,2.85,face);
          }
          for(const x of [12.3,17.9]) {
            const dormer=side*x, z=v-face*.50;
            box(dormer,z,4.67,1.03,1.22,1.15,ivory);
            sash(dormer,z+face*.575,4.82,.59,.86,face);
            hip(dormer,z,1.32,1.3,5.89,.46);
          }
        }
        for(const dv of [-2.5,0,2.5]) {
          box(side*(houseHalf+.035),houseV+dv,.55,.09,2.83,1.28,glass,8);
          box(side*(houseHalf+.10),houseV+dv,2.28,.10,.10,1.42,white);
        }
      }
      const galleryV=houseV-8.2;
      box(0,houseV-5.6,-.06,28,4.68,5.2,ivory);
      box(0,houseV-5.6,4.60,28.45,.32,5.62,white);
      box(0,houseV-5.6,4.91,28.1,.12,5.35,slate);
      for(let u=-12;u<=12;u+=3) sash(u,galleryV,.43,1.22,2.82,-1,true);
      box(0,houseV,0,18,4.7,(entryFace-houseV)*2,ivory);
      box(0,houseV,4.55,18.4,.30,(entryFace-houseV)*2+.4,white);
      box(0,entryFace+.12,3.9,18,.12,.27,shade);
      sash(0,entryFace,.08,1.67,2.85,1,true,true);
      for(const side of [-1,1]) {
        for (const x of [2.55,5.0,7.55]) sash(side*x,entryFace,.52,1.01,2.54,1);
        for (const x of [1.35,3.77,6.25,8.65]) {
          box(side*x,entryFace+.17,.16,.33,3.73,.33,white);
          box(side*x,entryFace+.19,.09,.48,.27,.41,ivory);
          box(side*x,entryFace+.19,3.69,.51,.19,.42,ivory);
        }
        balustrade(side*7,entryFace,3.85,4.85);
        statue(side*6,entryFace,5.39,side);
        statue(side*8.1,entryFace,5.39,-side);
      }
      box(0,houseV,4.65,9.7,3.28,houseDepth+.56,ivory);
      for (const side of [-1,1]) {
        const v=houseV+side*(houseDepth+.56)/2;
        for (const u of [-2.85,0,2.85]) sash(u,v,4.97,1.12,1.84,side,true);
        for (const u of [-4.52,-1.43,1.43,4.52]) box(u,v+side*.1,4.81,.28,3.04,.24,white);
        balustrade(0,v,9.85,7.99);
        for(const u of [-4.4,-1.55,1.55,4.4]) statue(u,v,8.53,side);
      }
      box(0,houseV,7.83,10.04,.22,houseDepth+.84,white);
      box(0,houseV,8.01,10.08,.085,houseDepth+.88,lamplight,7);
      hip(0,houseV,9.68,houseDepth+.48,8.10,3.15);

      // Sample the paving across the change in grade on the neck and lower lawn.
      function path(coords,width,color=0xcfc4ac) {
        for(let i=1;i<coords.length;i++) {
          const a=coords[i-1], b=coords[i], dx=b[0]-a[0], dz=b[1]-a[1], len=Math.hypot(dx,dz);
          const edge=(t,s)=>{
            const [x,z]=point(a[0]+dx*t-dz/len*s,a[1]+dz*t+dx/len*s);
            return [x,ground(x,z)+.09,z];
          };
          const n=Math.ceil(len/2);
          for(let j=0;j<n;j++)
            mesh.quad(edge(j/n,-width/2),edge(j/n,width/2),edge((j+1)/n,width/2),edge((j+1)/n,-width/2),color,6,[0,1,0]);
        }
      }
      for(const s of [-1,1]) {
        path([[0,33],[s*12,32],[s*26,28],[s*31,22],[s*31,11],[s*28,5],
          [s*26,-8],[s*28,-17],[s*30.5,-25],[s*30.5,-28.6],[s*24,-32],[s*18,-34],[0,-35]],1.34);
        path([[s*28,5],[s*14,7.7],[0,7.7]],1.05);
        path([[s*26,-8],[s*15,-10.8],[0,-10.8]],1.12);
        path([[0,31.5],[s*2.9,29.5],[s*2.9,26.7],[0,24.5]],1.65);
      }
      path([[0,24.8],[0,entryFace]],3.65);
      path([[0,31.2],[0,37],[1,44],[2,52],[7,62]],3.65);
      function lamp(u,v,h) {
        const [x,z]=point(u,v), y=ground(x,z), at=dy=>[x,y+dy,z];
        mesh.beam(at(.04),at(h),h*.035,0x4c4942,6,.68,3);
        mesh.beam(at(h),at(h*1.17),h*.058,lamplight,5,1.5,7);
        mesh.beam(at(h*1.17),at(h*1.21),h*.10,0x4d4a41,5,.32,3);
      }
      for(const s of [-1,1]) {
        for(const v of [25,32,37,42]) lamp(s*(v===25 || v===32 ? 4 : 2.5)+(v===42 ? .8 : 0),v,1.78);
        for(const [u,v] of [[9,-34.4],[19,-33.7],[26,-30],[29,-23],[30,8],[30,24],[23,29.6],[13,32.7]]) lamp(s*u,v,.57);
      }
      const basinBase=ground(...point(0,fountainV))-courtLevel;
      const axis=h=>vertex(0,fountainV,basinBase+h);
      mesh.beam(axis(.03),axis(.29),fountainRadius,shade,32,1,3);
      mesh.beam(axis(.29),axis(.32),1.21,0x7daba7,32,1,4);
      mesh.beam(axis(.31),axis(.9),.30,white,10,.63,3);
      mesh.beam(axis(.9),axis(1.12),.22,ivory,16,2.55,3);
      mesh.beam(axis(1.14),axis(1.66),.105,white,8,.8,3);
      mesh.ellipsoid(...axis(1.70),.13,.16,.13,white,3,7,4);
      // A wooden board and two stone seats face each other beside the entrance path.
      const tableBase=ground(...tablePosition)-courtLevel;
      const boardBox=(u,v,h,w,dy,d,color)=>box(tableU+u,tableV+v,tableBase+h,w,dy,d,color);
      boardBox(0,0,-.24,.74,1.05,.74,shade);
      boardBox(0,0,.8,1.84,.17,1.84,0x855334);
      boardBox(0,0,.97,1.70,.035,1.70,0xe6ba79);
      for(let i=-7;i<=7;i++) {
        boardBox(i*.11,0,1.006,.012,.006,1.55,0x67472d);
        boardBox(0,i*.11,1.006,1.55,.006,.012,0x67472d);
      }
      for(const [col,row,dark] of [[0,0,true],[0,1,false],[1,-1,true],[-1,1,false],[2,-2,true]]) {
        mesh.ellipsoid(...vertex(tableU+col*.11,tableV+row*.11,tableBase+1.035),.048,.029,.048,dark?0x262a2d:white,3,8,4);
      }
      for(const side of [-1,1]) {
        boardBox(side*1.47,0,-.24,.35,.66,.67,shade);
        boardBox(side*1.47,0,.42,.54,.11,1.06,white);
      }
      // A two-tone parasol marks the table from the D-bank approach.
      const pole=(du,dv,h)=>vertex(tableU+du,tableV+dv,tableBase+h);
      mesh.beam(pole(0,-1.18,-.18),pole(0,-1.18,2.89),.05,bronze,8);
      for(let i=0;i<8;i++) {
        const rim=t=>pole(1.62*Math.cos(t),-1.18+1.62*Math.sin(t),2.48);
        mesh.tri(pole(0,-1.18,2.91),rim((i+1)*Math.PI/4),rim(i*Math.PI/4),i%2 ? 0xece2bd : 0x39877a,3);
      }
      // The illuminated recesses sit below the planted upper terrace.
      box(0,wallV+1.19,-1.95,48.5,3.49,.38,0xe8d2ae,12);
      for(let i=0;i<=wallCount;i++) {
        const u=(i-wallCount/2)*wallBay;
        box(u,wallV,-2.0,.48,1.84,.64,ivory);
        if (i<wallCount) arch(u+wallBay/2,wallV,wallBay,-.20,1.54,.64,lamplight);
      }
      box(0,wallV+.52,1.53,wallCount*wallBay+.49,.17,1.94,white);
      for (const s of [-1,1]) {
        for(let i=0;i<5;i++) {
          const u=s*(25+i*.9);
          box(u,wallV,-1.83,.90,3.43-i*.57,.68,ivory);
        }
      }
      // Folded metal birds flank the grass at the landward entrance.
      for(const [u,v,scale,turn] of [[-9,30,.82,1],[-11,31,1.0,-1],[-13.5,30.8,.76,1],[8.4,31,.85,-1],[10.7,32,.70,1]]) {
        const base=ground(...point(u,v))-courtLevel;
        const bird=(a,b,h)=>vertex(u+a*scale,v+b*turn*scale,base+h*scale);
        mesh.tri(bird(-.5,0,1.08),bird(.66,0,.97),bird(-.12,.19,.79),white,3);
        mesh.tri(bird(.38,0,.94),bird(.96,0,1.17),bird(1.21,0,1.08),ivory,3);
        for(const s of [-1,1]) {
          const wingTip=s===1 ? 2.35 : .03;
          mesh.tri(bird(.34,0,1.0),bird(-.40,s*.50,1.13),bird(-.65,s*.83,wingTip),0xf0eee7,3);
          mesh.tri(bird(-.40,s*.50,1.13),bird(-.65,s*.83,wingTip),bird(-.86,s*.62,wingTip+.12),0xb5bfba,3);
        }
      }
      // The low borders flank the terrace without screening the three arched windows.
      for (const side of [-1,1]) for (let i=0;i<10;i++) {
        const u=side*(21+.93*i),v=-23.5+i*.8+Math.sin(i)*1.15;
        const [x,z]=point(u,v),y=ground(x,z);
        mesh.ellipsoid(x,y+.38,z,1.6,.67,1.28,i%3 ? 0x9fa54e : 0x78914e,5,7,4);
      }
      for (const [u,v,h,color] of [[-28,-7,4.5,0x77944f],[28,-7,5.2,0x688747],[25,24,5.1,0x809951],[-24,24,3.8,0x77924c]]) {
        const [x,z]=point(u,v), y=ground(x,z);
        if(mesh.onTree) { mesh.onTree(x,y,z,h); continue; }
        const endTree=mesh.beginTree?.(x,z);
        mesh.beam([x,y,z],[x,y+h*.75,z],.18,0x746850,6,.76);
        mesh.ellipsoid(x,y+h*.76,z,h*.43,h*.45,h*.38,color,5,8,5);
        endTree?.();
      }
      for(const s of [-1,1]) {
        for(const [u,v,length] of [[7,23,6],[16,22.7,9],[24,22.8,4],[18,-9.1,8],[8,-22,8],[19,-22,8]]) {
          for(let i=0;i<length;i++) {
            const [x,z]=point(s*(u+i-length/2),v+.13*Math.sin(i));
            mesh.ellipsoid(x,ground(x,z)+.34,z,.78,.42,.72,i%3 ? 0x566b45 : 0x667b4a,5,7,4);
          }
        }
      }
    }
    return {point,onSite,elevation,lots,build,tablePosition,tableFootprints};
  }
  return {create};
})();
