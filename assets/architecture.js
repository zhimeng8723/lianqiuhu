"use strict";

// Facades follow the visitor guide's building outlines, including the diagonal streets.
// Dimensions above the footprints are visual approximations in scene units.
const CampusArchitecture = (() => {
  function shellLayout({center:[cx,cz],bounds},apronY,courtY) {
    const rx=(bounds[2]-bounds[0])*.52, rz=(bounds[3]-bounds[1])*.415;
    const yaw=-1.13, cs=Math.cos(yaw), sn=Math.sin(yaw), taper=.23;
    const world=(x,y,z)=>[cx+cs*x-sn*z,apronY+(y-.66),cz+sn*x+cs*z];
    const ring=(a,scale,y)=>world(rx*Math.cos(a)*(1-taper*Math.sin(a))*scale,y,rz*Math.sin(a)*scale);
    const terrace=(a,y)=>ring(a,1.055+.05*Math.cos(a-yaw),y);
    const outline=sample=>Array.from({length:96},(_,i)=>{
      const [x,,z]=sample(i*Math.PI/48);
      return [x,z];
    });
    // The upper court meets the inland glass at the narrow-axis end.
    const doorHalf=1.55, doorSill=courtY-apronY+.66;
    const doorScale=.79+.11*(doorSill-.68)/(10.1+.83-.40-.68);
    const entry=(across,inset,y=doorSill)=>world(across,y,-rz*doorScale+inset);
    function inEntry(x,z,margin) {
      const u=(x-cx)*cs+(z-cz)*sn, v=-(x-cx)*sn+(z-cz)*cs;
      return Math.abs(u)<doorHalf-margin && v<-rz*doorScale+2.3-margin;
    }
    return {rx,rz,cs,sn,taper,world,ring,terrace,apronY,doorHalf,doorSill,doorScale,entry,inEntry,
      apron:outline(a=>terrace(a,.66)), facade:outline(a=>ring(a,.888,.68))};
  }

  function shellStation(lot,mapPoint,ground,platformY,courtY) {
    const [west,north,east,south]=lot.bounds, [cx,cz]=lot.center;
    const [stopX,trackZ]=mapPoint(CampusPlan.h7Berth);
    const edge=trackZ+1.66, back=trackZ+5.18;
    const left=stopX-40.8,right=east+3.1, ramp=4.5;
    const exit=[east-.18,back+.98];
    const stair={foot:cx-7.4,head:cx+4.0,z:exit[1],half:1.24,count:30};
    const tread=i=>platformY+(courtY-platformY)*i/stair.count;
    const upperWidth=(east-west)*.79, upperDepth=(south-north)*.78;
    const doorHalf=1.58;
    function floor(x,z,fromHeight) {
      if(x>=stair.foot && x<stair.head && Math.abs(z-stair.z)<=stair.half)
        return tread(Math.floor((x-stair.foot)/(stair.head-stair.foot)*stair.count));
      if(fromHeight>=courtY-.62 && x>=west && x<=east && z>=north && z<=south) return courtY;
      if(z>=edge && z<=back && x>=left-ramp && x<=right+ramp) {
        const fraction=Math.max(left-x,x-right,0)/ramp;
        return platformY+(ground(x,z)-platformY)*fraction;
      }
      if(x>=west && x<=east && z>back && z<=south) return Math.max(ground(x,z),platformY);
    }
    const columns=[];
    const streetDoorX=mapPoint([1100,557])[0];
    const add=(x,z)=>{
      if(Math.abs(z-trackZ)<2.35 || Math.abs(z-exit[1])<2.05 && x>cx ||
          z===south-.7 && Math.abs(x-streetDoorX)<2.2) return;
      columns.push([x,z]);
    };
    for(const z of [north+.7,south-.7]) for(let i=0;i<=8;i++) add(west+.7+(east-west-1.4)*i/8,z);
    for(const x of [west+.7,east-.7]) for(let i=1;i<7;i++) add(x,north+.7+(south-north-1.4)*i/7);
    const screenZ=back+4.85;
    const screens=[[west+2,streetDoorX-2.7],[streetDoorX+2.7,east-2.0]];
    function blocks(x,z,m,fromHeight) {
      if(fromHeight>=courtY-.62) {
        const dx=x-cx,dz=z-cz, rim=.11+m;
        const endWall=Math.abs(Math.abs(dx)-upperWidth/2)<rim && Math.abs(dz)<=upperDepth/2+rim;
        return endWall && (dx<0 || Math.abs(z-exit[1])>=doorHalf-m) ||
          Math.abs(Math.abs(dz)-upperDepth/2)<rim && Math.abs(dx)<=upperWidth/2+rim;
      }
      return columns.some(([px,pz])=>Math.abs(x-px)<.22+m && Math.abs(z-pz)<.22+m)
        || Math.abs(z-screenZ)<.13+m && screens.some(([a,b])=>x>a-m && x<b+m);
    }
    return {cx,cz,west,east,north,south,edge,back,left,right,ramp,platformY,floor,columns,
      courtY,stair,tread,upperWidth,upperDepth,doorHalf,exit,screenZ,screens,blocks};
  }

  function create(mesh, ground, roof, edgeDistance, mapPoint) {
    const stone = 0xe5ddcb, chalk = 0xf2e8d5, bronze = 0x625a4d, glass = 0x46616c;
    function face(a,b) {
      const width = Math.hypot(b[0]-a[0],b[1]-a[1]);
      const dx = (b[0]-a[0])/width, dz = (b[1]-a[1])/width;
      const n = [dz,0,-dx], yaw = Math.atan2(dz,dx);
      const point = (u,y,d) => [a[0]+dx*u+dz*d,y,a[1]+dz*u-dx*d];
      function panel(u,v,y,h,d,color,mat = 3) {
        mesh.quad(point(u,y,d),point(u,y+h,d),point(v,y+h,d),point(v,y,d),color,mat,n);
      }
      function block(u,v,y,h,d,depth,color,mat = 3) {
        const [x,,z] = point((u+v)/2,y,d);
        mesh.box(x,y,z,v-u,h,depth,color,mat,yaw);
      }
      return {width,point,panel,block,n};
    }

    // Wall panels, projecting piers and parapets seen in the C district flyover.
    const cityFinishes = {
      red:       [0xb95641,0xc2634c,0xefe7d8],
      vermilion: [0xd45f40,0xde674b,0xbc4b37],
      rose:      [0xb87d71,0xd39784,0xe6e0d9],
      ochre:     [0xc78158,0xe5ad76,0xf0d4a9],
      ivory:     [0xc58e79,0xf2ebe0,0xf6efe4],
      graphite:  [0x4d525b,0xe3ded5,0xd7d9d6],
      ribbon:    [0x40535a,0x809194,0xe9e6dd],
      limestone: [0xc7b59f,0xe9ddca,0xf5ead9],
      sandstone: [0x5c514c,0xd4b89f,0xece4d8],
    };

    function glazedDoor(f,mid,y,width,trim) {
      const u=mid-width/2, v=mid+width/2;
      f.panel(u,v,y,3.05,.07,0x344651,8);
      for (const x of [u,mid,v]) f.block(x-.045,x+.045,y,3.05,.17,.12,bronze);
      f.panel(u,v,y+2.44,.085,.24,trim);
      for (const x of [mid-.16,mid+.16]) f.block(x-.027,x+.027,y+.89,.54,.29,.08,0xe2c99c);
      f.block(u-.28,v+.28,y+3.09,.20,.37,.78,trim);
    }

    function archSpandrel(f,u,v,spring,rise,top,offset,color) {
      const point=(t,y)=>f.point((u+v)/2+(v-u)*.5*Math.cos(t),y,offset);
      for (let j=0;j<10;j++) {
        const a=j*Math.PI/10, b=(j+1)*Math.PI/10;
        mesh.quad(point(b,spring+rise*Math.sin(b)),point(b,top),point(a,top),point(a,spring+rise*Math.sin(a)),color,3);
      }
    }

    function cityRoof(outline, y, treatment, coping, wall, court=false) {
      if (treatment==="hip" || treatment==="blue-hip") {
        roof(outline,y,treatment==="blue-hip" ? 0x587798 : 0x76616b,(x,z)=>Math.min(2.7,...outline.map((a,i)=>edgeDistance(x,z,a,outline[(i+1)%outline.length])*.42)));
        return;
      }
      let roofColor=court ? 0xb9b9b5 : 0x9d9da0;
      if (treatment==="brown-terrace") roofColor=0x906d61;
      if (treatment==="meadow") roofColor=0x95904f;
      if (treatment==="garden") roofColor=court ? 0x75625f : 0x596650;
      roof(outline,y,roofColor,null,court ? 17 : 3);
      let longest;
      for (const [i,a] of outline.entries()) {
        const f=face(a,outline[(i+1)%outline.length]);
        if (!longest || f.width>longest.width) longest=f;
        // Crown beams stand clear of the roof on the taller south-row building.
        const gap=treatment==="crown" ? 1.10 : 0;
        f.block(0,f.width,y+gap,.34,0,.28,coping);
        if (gap) {
          const bays=Math.ceil(f.width/4);
          for (let j=0;j<bays;j++) f.block(j*f.width/bays,j*f.width/bays+.24,y,gap,0,.28,coping);
        }
      }
      // Lay out equipment along the longest roof edge, including the diagonal wings.
      if (treatment==="solar-court" || treatment==="solar-skylight") {
        const edges=treatment==="solar-court" ? 3 : outline.length;
        for (let i=0;i<edges;i++) {
          const f=face(outline[i],outline[(i+1)%outline.length]);
          const count=Math.max(1,Math.floor((f.width-7)/2.5)), bay=(f.width-7)/count;
          for (let j=0;j<count;j++) {
            for (const offset of [-1.6,-3.05]) f.block(3.5+j*bay,3.5+(j+1)*bay-.07,y+.08,.12,offset,1.37,0x455468);
          }
        }
        if (treatment==="solar-court") return;
      }
      if (treatment==="terrace" || treatment==="brown-terrace" || treatment==="meadow") return;
      const f=longest, u=f.width/2;
      if (treatment==="barrel" || treatment==="copper-vault") {
        const depth=Math.min(...outline.map(p=>Math.hypot(p[0]-outline[0][0],p[1]-outline[0][1])).filter(d=>d>0));
        const half=depth*.41, end=f.width-.75;
        const arc=(i,at)=>f.point(at,y+.12+2.4*Math.sin(i*Math.PI/16),-depth/2+half*Math.cos(i*Math.PI/16));
        for (let i=0;i<16;i++) {
          mesh.quad(arc(i,.75),arc(i+1,.75),arc(i+1,end),arc(i,end),treatment==="copper-vault" ? 0xad6355 : 0x55616a,3);
          for (const at of [.75,end]) mesh.tri(f.point(at,y+.12,-depth/2),arc(i,at),arc(i+1,at),0x89483e);
        }
        return;
      }
      const width=f.width*(treatment==="solar" ? .77 : treatment==="garden" ? .62 : .48);
      const halfWidth=width*(treatment==="solar" || treatment==="garden" ? .51 : .62);
      const [x,,z]=f.point(u,0,0), [nx,,nz]=f.point(u,0,1);
      const local=outline.map(([px,pz])=>[(px-x)*(z-nz)+(pz-z)*(nx-x),(px-x)*(nx-x)+(pz-z)*(nz-z)]);
      // Limit the equipment strip at the first opposing edge, including re-entrant corners.
      let depth=-Infinity;
      for (const [i,[a,da]] of local.entries()) {
        const [b,db]=local[(i+1)%local.length];
        if (Math.min(a,b)>halfWidth || Math.max(a,b)<-halfWidth || Math.min(da,db)>-.01) continue;
        const clip=value=>Math.max(0,Math.min(1,(value-a)/(b-a)));
        const ts=Math.abs(b-a)<.001 ? [0,1] : [clip(-halfWidth),clip(halfWidth)];
        for (const t of ts) {
          const distance=da+(db-da)*t;
          if (distance<-.01) depth=Math.max(depth,distance);
        }
      }
      if (!Number.isFinite(depth) || depth>-.9) return;
      const d=depth*.48;
      if (treatment==="solar") {
        f.block(u-width/2,u+width/2,y,.20,d,-depth*.73,0xb5b6af);
        for (let row=0;row<4;row++) {
          const cols=Math.max(2,Math.floor(width/2.4)), span=width/cols;
          for (let j=0;j<cols;j++) {
            const left=u-width/2+j*span;
            f.block(left+.04,left+span-.04,y+.21,.10,d+depth*(row-1.5)*.165,-depth*.15,0x424f68,court ? 18 : 3);
          }
        }
      } else if (treatment==="skylight" || treatment==="solar-skylight") {
        const rise=1.1, half=-depth*.13;
        for (let i=0;i<8;i++) {
          const arc=(t,at)=>f.point(at,y+.17+rise*Math.sin(t),d+half*Math.cos(t));
          const a=i*Math.PI/8, b=(i+1)*Math.PI/8;
          mesh.quad(arc(a,u-width/2),arc(b,u-width/2),arc(b,u+width/2),arc(a,u+width/2),0x83a6b1,8);
        }
        f.block(u-width/2-.12,u+width/2+.12,y,.18,d,half*2+.22,coping);
      } else if (treatment==="garden") {
        const offset=depth*.62;
        f.block(u-width/2,u+width/2,y,1.32,offset,-depth*.45,wall);
        f.block(u-width/2-.09,u+width/2+.09,y+1.32,.15,offset,-depth*.45+.18,0xc5c5bf);
        f.block(u-width*.36,u+width*.29,y,.18,depth*.20,-depth*.13,0x6c8056);
      } else {
        const serviceWidth=width*.68;
        f.block(u-serviceWidth/2,u+serviceWidth/2,y,.58,d,-depth*.24,0xacaca8);
        f.block(u-serviceWidth/2-.09,u+serviceWidth/2+.09,y+.58,.11,d,-depth*.24+.18,0xdad7cc);
        f.block(u-width*.58,u+width*.45,y,.24,depth*.26,.45,0xc2c6c4);
        f.block(u-width*.60,u-width*.54,y,.24,depth*.38,-depth*.24,0xc2c6c4);
        for (let j=0;j<3;j++) {
          const left=u+(j-1)*serviceWidth*.28;
          f.block(left-.31,left+.31,y+.69,.07,d,.68,0x626d70);
        }
      }
    }

    // The lake-facing ensemble has a taller crossbar and two flat-topped wings.
    // The other offices retain their guide outlines, with the clock above A9.
    function hillBlock({code,outline},town) {
      const ivory=0xeee6d5, rose=0xbc806e, wine=0x9c6057, window=0x455762;
      const rectangle=(x,z,xx,zz)=>[[x,z],[xx,z],[xx,zz],[x,zz]].map(mapPoint);
      const base=Math.max(...outline.map(p=>ground(...p)))+.15;
      // The same recessed pane in both modes. Only the virtual copy carries
      // local coordinates (across, storey) and a stable seed for each window bay.
      function glazing(f,left,right,y,h,d,levels=1,color=window) {
        if(!town)return f.panel(left,right,y,h,d,color,8);
        const a=f.point(left,y,d),b=f.point(left,y+h,d),c=f.point(right,y+h,d),e=f.point(right,y,d);
        town.real.quad(a,b,c,e,color,8,f.n);
        // Keep ordinary glazing, individual bays and the entrance in distinct tint ranges.
        const seed=color===window ? 1.01+.98*(Math.abs(Math.sin(a[0]*31.1+a[2]*17.7)*43758.55)%1) : 2.5;
        const low=levels===1 ? 0 : .28/3.12, high=levels===1 ? 1 : levels-.38/3.12;
        const bl=[0,low,seed],tl=[0,high,seed],tr=[1,high,seed],br=[1,low,seed];
        town.hillGarden.tri(a,b,c,color,8,f.n,[bl,tl,tr]);
        town.hillGarden.tri(a,c,e,color,8,f.n,[bl,tr,br]);
      }
      function range(loop,foot,levels,finish,cap,rise=0) {
        const top=foot+levels*3.12;
        for (const [i,a] of loop.entries()) {
          const b=loop[(i+1)%loop.length], f=face(a,b), w=f.width;
          const bottom=foot===base ? Math.min(foot,ground(...a),ground(...b))-.55 : foot;
          if (bottom<foot) f.panel(0,w,bottom,foot-bottom,0,0xd0c9b7);
          f.panel(0,w,foot,top-foot,-.28,finish);
          const bays=Math.max(1,Math.round(w/2.85)), span=w/bays;
          for (let j=0;j<bays;j++) {
            const left=(j+.17)*span, right=(j+.85)*span;
            if (foot-bottom>1.7) glazing(f,left,right,bottom+.28,foot-bottom-.52,.05);
            glazing(f,left,right,foot+.28,top-foot-.66,-.19,levels);
            f.block(left-.16,left,foot+.23,top-foot-.51,-.015,.45,finish);
            f.block(right,right+.16,foot+.23,top-foot-.51,-.015,.45,finish);
            for (let level=1;level<levels;level++) {
              const y=foot+level*3.12;
              f.block(left,right,y-.25,.45,-.035,.42,level===levels-1 ? ivory : finish);
            }
            f.panel((left+right)/2-.034,(left+right)/2+.034,foot+.28,top-foot-.66,-.13,bronze,16);
          }
          f.block(0,w,top-.22,.31,.06,.43,ivory);
        }
        if (rise) {
          const slope=(x,z)=>Math.min(rise,...loop.map((p,i)=>edgeDistance(x,z,p,loop[(i+1)%loop.length])*.48));
          // Continuous coated roof over the main hall; its two long planes catch
          // different amounts of sun in the 01:21 pass over the garden.
          roof(loop,top+.09,cap,slope,17);
          if (!code) {
            for (const i of [0,2]) {
              const f=face(loop[i],loop[i+1]);
              const run=rise/.48;
              for(let u=run;u<f.width-run;u+=2.4){
                const eave=f.point(u,top+.115,0), ridge=f.point(u,top+.115+rise,-run);
                mesh.beam(eave,ridge,.023,0xc5b493,4,1,16);
              }
            }
          }
        } else cityRoof(loop,top+.09,"terrace",ivory,finish);
        return top+.09+rise;
      }
      function inset(x,z,xx,zz,y,color) {
        roof(rectangle(x,z,xx,zz),y+.035,color);
      }
      if (!code) {
        const hall=rectangle(1235,407,1324,424);
        range(hall,base,6,0xbe8776,0xe2d1ac,2.8);
        for (const i of [0,2]) {
          const f=face(hall[i],hall[i+1]), bays=24, span=f.width/bays;
          const sill=base+5*3.12;
          f.panel(0,f.width,sill,3.12,.16,ivory);
          for (let j=0;j<bays;j++) {
            const left=j*span;
            glazing(f,left+span*.18,left+span*.82,sill+.55,1.92,.19);
            f.block(left,left+.53,base,6.18,.26,.65,ivory);
            f.block(left+.03,left+.36,base+6.32,8.96,.18,.44,j%3===0 ? ivory : wine);
          }
          f.block(0,f.width,base+6.12,.36,.25,.80,ivory);
          f.block(0,f.width,sill-.16,.32,.29,.85,ivory);
        }
        for (const x of [1235,1307]) {
          const top=range(rectangle(x,424,x+17,458),base,4,0xe0bd9f);
          inset(x+2,426,x+15,456,top,0xd6d3c8);
          const [rx,rz]=mapPoint([x+8.5,440.5]);
          mesh.box(rx,top+.07,rz,8.2,1.10,21.8,0xa8afaa,17);
          mesh.box(rx,top+1.17,rz,8.6,.24,22.2,0xe2dece,17);
          for(const s of [-1,1]) mesh.box(rx+s*3.95,top+1.40,rz,.35,.24,21.7,ivory);
        }
        const entry=face(hall[2],hall[3]), middle=entry.width/2;
        glazing(entry,middle-5.1,middle+5.1,base+.10,5.55,.62,1,0x263734);
        entry.block(middle-5.75,middle+5.75,base+5.62,.56,1.21,2.82,ivory);
        for(const s of [-1,1]) entry.block(middle+s*5.35-.28,middle+s*5.35+.28,base,5.62,2.15,.6,ivory);
        return;
      }
      const storeys={A3:3,A4:3,A5:2,A6:3,A7:4,A8:3,A9:2};
      const tint=code==="A4" ? 0xae4053 : code==="A6" ? 0x4d88b9 : 0;
      const top=range(outline,base,storeys[code],code==="A9" || code==="A7" ? rose : ivory,tint,tint ? 1.65 : 0);
      if (code==="A6") {
        inset(1210,348,1242,351,top,0xd8d8d1);
        for (const x of [1209.5,1239.5]) inset(x,348,x+3,372,top,0xd8d8d1);
      } else if (code==="A4") {
        inset(1329,366,1336,388,top,0xe0dbcf);
        inset(1346,386,1362,419,top,0xe0dbcf);
      } else if (code==="A3" || code==="A7") {
        const beds=code==="A3" ? [[1348,449,1388,457],[1349,482,1375,492]] : [[1149,355,1159,373],[1165,360,1184,369]];
        for (const bed of beds) inset(...bed,top,0x85845d);
      } else if (code==="A9") {
        const upper=range(rectangle(1184,415,1218,428),top,2,rose);
        inset(1187,418,1207,425,upper,0x85855f);
        inset(1210,418,1215,425,upper,0xb57562);
        range(rectangle(1192,445,1218,462),top,1,ivory);
        const tower=rectangle(1184.4,402.4,1195.6,415);
        const crown=range(tower,top,8,0xe4e2d6);
        const [cx,cz]=mapPoint([1190,408.7]);
        mesh.box(cx,crown,cz,10.3,.44,11.55,ivory);
        // Pale clock stage and its projecting cap are visible above the dark vertical glazing.
        for (const [i,a] of tower.entries()) {
          const f=face(a,tower[(i+1)%4]), mid=f.width/2, cy=crown-1.70;
          for (let j=0;j<4;j++) {
            const u=f.width*j/4;
            f.block(u,u+.28,top,crown-top-3.46,.15,.44,ivory);
          }
          f.block(0,f.width,crown-3.47,.32,.18,.62,ivory);
          f.panel(mid-1.47,mid+1.47,cy-1.44,2.9,.15,ivory);
          for (let j=0;j<24;j++) {
            const point=(k,r)=>f.point(mid+r*Math.sin(k*Math.PI/12),cy+r*Math.cos(k*Math.PI/12),.20);
            mesh.quad(point(j,1.16),point(j+1,1.16),point(j+1,.99),point(j,.99),bronze,3);
          }
          mesh.beam(f.point(mid,cy,.24),f.point(mid-.53,cy+.29,.24),.055,bronze,4);
          mesh.beam(f.point(mid,cy,.24),f.point(mid+.21,cy+.77,.24),.047,bronze,4);
        }
      }
    }

    // B1, 00:11. The glazing sits behind the tall piers. The outer lip
    // follows each arch over the roof edge and around the clipped corner.
    function scallopedHall(outline,base,levels) {
      const top=base+3.85+(levels-1)*3.15, spring=top-2.55;
      const rim=0xf4e6c9, shell=0xe3cdb1, reveal=0xc3a88b;
      const normals=outline.map((a,i)=>{
        const b=outline[(i+1)%outline.length], len=Math.hypot(b[0]-a[0],b[1]-a[1]);
        return [(b[1]-a[1])/len,(a[0]-b[0])/len];
      });
      // Miter parallel contours so the roof and soffit meet at every corner.
      const offsets=normals.map((n,i)=>{
        const p=normals[(i+normals.length-1)%normals.length], dot=n[0]*p[0]+n[1]*p[1];
        return [(n[0]+p[0])/(1+dot),(n[1]+p[1])/(1+dot)];
      });
      const contour=d=>outline.map((a,i)=>a.map((v,k)=>v+d*offsets[i][k]));
      const glazing=contour(-1.06), eaves=contour(.85);
      const frontRib=contour(.275), backRib=contour(-.275), shoulder=contour(.43);
      const roofY=top-.16;
      roof(glazing,roofY,0x898887);
      for (const [i,a] of outline.entries()) {
        const k=(i+1)%outline.length, f=face(a,outline[k]), wall=face(glazing[i],glazing[k]);
        const bays=Math.max(1,Math.round(f.width/4.45)), span=f.width/bays;
        const footing=Math.min(ground(...a),ground(...outline[k]))-.42;
        wall.panel(0,wall.width,footing,roofY-footing,0,0x48616a,8);
        for (let j=0;j<=2*bays;j++) {
          const u=j*wall.width/(2*bays);
          wall.block(u-.035,u+.035,base,roofY-base,.04,.09,0x594e48);
        }
        for (let level=1;level<levels;level++) {
          const y=base+3.85+(level-1)*3.15;
          wall.block(0,wall.width,y-.30,.35,.05,.20,0x574d49);
          wall.panel(0,wall.width,y+.65,.06,.08,bronze);
        }
        if (i===0 || i===3) {
          const t=(Math.floor(bays/2)+.5)/bays, [x,,z]=f.point(t*f.width,0,.65);
          glazedDoor(wall,wall.width*t,ground(x,z)+.03,2.6,stone);
        }
        const point=(ring,t,y)=>[ring[i][0]+(ring[k][0]-ring[i][0])*t,y,ring[i][1]+(ring[k][1]-ring[i][1])*t];
        for (let j=0;j<bays;j++) {
          const pier=j*span;
          f.block(pier-.18,pier+.18,footing,spring-footing,0,.55,shell);
          f.block(pier-.13,pier+.13,base+.14,.12,.29,.09,0xffcd89,7);
          // The arch reveals widen towards the crest. Its lower and outer
          // curves are sampled together so the soffit has real depth.
          const section=(s,edge)=>{
            const theta=Math.PI*s, arch=Math.sin(theta);
            const u=edge ?? (.5*span-(.5*span-.18)*Math.cos(theta));
            const t=(pier+u)/f.width;
            const innerY=spring+2.28*arch;
            const lipY=top+.24+.68*arch;
            return [point(glazing,t,roofY), point(eaves,t,lipY+.11),
              point(eaves,t,lipY), point(shoulder,t,innerY+(lipY-innerY)*.64),
              point(frontRib,t,innerY), point(backRib,t,innerY)];
          };
          let prev=section(0,0);
          const archSections=Array.from({length:13},(_,s)=>section(s/12));
          for (const next of archSections.concat([section(1,span)])) {
            mesh.quad(prev[0],next[0],next[1],prev[1],0xc7baaa,3);
            mesh.quad(prev[1],next[1],next[2],prev[2],rim,7);
            mesh.quad(prev[2],next[2],next[3],prev[3],shell);
            mesh.quad(prev[3],next[3],next[4],prev[4],shell);
            mesh.quad(prev[4],next[4],next[5],prev[5],reveal);
            mesh.quad(prev[5],next[5],next[0],prev[0],reveal);
            prev=next;
          }
        }
      }
      for (const [x,z] of [[1466,553],[1466,558],[1454,577],[1454,583],[1465,588],[1465,593]]) {
        const [px,pz]=mapPoint([x,z]);
        mesh.box(px,roofY,pz,5.6,.76,2.5,0xb7b9b7,3);
        for (const u of [-1.38,1.38]) mesh.box(px+u,roofY+.76,pz,1.54,.10,1.54,0x738088,3);
      }
      for (let row=0;row<3;row++) for (let col=0;col<5;col++) {
        const [x,z]=mapPoint([1443+col*1.9,584+row*2.6]);
        mesh.box(x,roofY,z,1.51,.21,2.02,0x536779,3);
      }
    }

    function harborTowerFacade(wing,base) {
      const entry=base+CampusPlan.harborLandingRise, belt=entry+5.7, cornice=belt+19.4;
      const center=wing.reduce(([x,z],[px,pz])=>[x+px/4,z+pz/4],[0,0]);
      const attic=wing.map(p=>p.map((v,k)=>center[k]+(v-center[k])*.83));
      const cream=0xe2d6be, chamfer=0xc6b89e, frame=0x8b6052;
      function arcade(f,level,top,count,recess,tall) {
        const bay=f.width/count;
        f.panel(0,f.width,level,top-level,-recess-.09,cream);
        for (let j=0;j<count;j++) {
          const u=(j+.13)*bay,v=(j+.87)*bay,r=(v-u)/2,mid=(u+v)/2;
          const spring=top-r-.38, pane=-recess;
          f.panel(u,v,level+.07,top-level-.24,pane,0x526675,8);
          f.panel(mid-.045,mid+.045,level+.07,top-level-.48,pane+.045,frame,16);
          const levels=tall ? 6 : 2;
          for (let k=1;k<levels;k++) {
            const sill=level+(spring-level)*k/levels;
            f.panel(u,v,sill,.10,pane+.055,frame,16);
            if (tall) f.panel(u,v,sill+.16,.18,pane+.052,0x9c9e96,16);
          }
          for (const [edge,sign] of [[u,-1],[v,1]]) {
            const width=bay*.13;
            f.block(Math.min(edge,edge+sign*width),Math.max(edge,edge+sign*width),level,top-level,-recess/2,recess+.18,cream);
            f.block(edge-.047,edge+.047,level,spring-level,.10,.14,chamfer);
          }
          archSpandrel(f,u,v,spring,r,top,.065,cream);
          const arc=(t,d,extra)=>f.point(mid+(r+extra)*Math.cos(t),spring+(r+extra)*Math.sin(t),d);
          for (let k=0;k<12;k++) {
            const a=k*Math.PI/12,b=(k+1)*Math.PI/12;
            mesh.quad(arc(a,.075,0),arc(b,.075,0),arc(b,pane,0),arc(a,pane,0),chamfer,3);
            mesh.quad(arc(a,.11,0),arc(b,.11,0),arc(b,.11,.11),arc(a,.11,.11),cream,3);
          }
        }
        f.block(0,f.width,top-.16,.19,.07,.37,cream);
      }
      for (let i=0;i<4;i++) {
        const f=face(wing[i],wing[(i+1)%4]);
        f.panel(0,f.width,base-.5,entry-base+.5,0,cream);
        arcade(f,entry,belt,6,.65,false);
        arcade(f,belt,cornice,6,.30,true);
        arcade(face(attic[i],attic[(i+1)%4]),cornice,cornice+2.95,8,.22,false);
      }
      roof(wing,cornice,0xb2ab9d);
      cityRoof(attic,cornice+2.95,"plant",cream,chamfer);
    }

    function c6ShopWall(f,bottom,top) {
      const bays=Math.max(1,Math.round(f.width/4.4)),span=f.width/bays;
      f.panel(0,f.width,bottom,top-bottom,-.14,glass,8);
      for(let j=0;j<bays;j++) {
        f.block(j*span,(j+.53)*span,bottom,top-bottom,.09,.46,0xb86249);
        f.block((j+.76)*span-.04,(j+.76)*span+.04,bottom,top-bottom,.05,.16,bronze);
      }
    }

    // The lake-level lobby follows the projecting floor slab. Glazing sits
    // behind the masonry openings and the paving reaches the door thresholds.
    function shoreLobby(a,b,grade,deck,finish,entrance) {
      const f=face(a,b), w=f.width, count=Math.max(1,Math.round(w/3.8)), span=w/count;
      const [wall,pier,cap]=cityFinishes[finish];
      const base=Math.min(grade(...a),grade(...b)), head=deck-.48;
      f.panel(0,w,base-.25,head-base+.25,-.24,0x496a76,8);
      f.block(0,w,head,.48,0,.65,cap);
      for(let i=0;i<count;i++) {
        const u=i*span, v=u+span, mid=(u+v)/2;
        const door=entrance && i===Math.floor(count/2);
        const [x,,z]=f.point(mid,0,.2), floor=grade(x,z)+.08;
        f.block(u,u+.23,base-.16,head-base+.16,0,.55,pier);
        f.block(v-.23,v,base-.16,head-base+.16,0,.55,pier);
        if(door) glazedDoor(f,mid,floor,Math.min(2.6,span-.5),cap);
        else {
          f.block(u+.22,v-.22,base-.16,.65,0,.46,wall);
          f.panel(mid-.045,mid+.045,base+.44,head-base-.44,-.16,bronze,16);
        }
        f.panel(u+.22,v-.22,head-1.45,.11,-.15,bronze,16);
        archSpandrel(f,u+.22,v-.22,head-1.06,.73,head,.17,wall);
        const paving=(along,out)=>{
          const [px,,pz]=f.point(along,0,out);
          return [px,grade(px,pz)+.08,pz];
        };
        mesh.quad(paving(u,-.26),paving(v,-.26),paving(v,1.32),paving(u,1.32),0xcac1b3,6,[0,1,0]);
      }
    }

    function cityBlock(lot,stationEntrance,onRoof) {
      const {code,style,outline}=lot, wings=CampusPlan.cityWings[code || style];
      const court=lot.zone==="C";
      const base=lot.quayY ?? lot.entryY ?? Math.max(...outline.map(p=>ground(...p))), lobby=lot.courtY ?? base+3.85;
      if (code==="B1") return scallopedHall(outline,base,wings[0][0]);
      const entrance={B2:21,B4:7,B5:0,"canal-arcade":7,C1:7,C2:12,C3:7,C4:5,C5:4,C6:3,D6:14,D4:8,"east-bend":0,"bridge-wings":2}[code || style] ?? outline.findIndex((a,i)=>face(a,outline[(i+1)%outline.length]).width>8);
      for (const [i,a] of outline.entries()) {
        const b=outline[(i+1)%outline.length], f=face(a,b), w=f.width;
        if (style==="square-tower" && (i===3 || i===4)) continue; // The tower has its own stone plinth here.
        const foot=Math.min(lot.quayY ?? Infinity,ground(...a),ground(...b))-.72;
        const portal=stationEntrance && i===CampusPlan.centralEntrance.edge;
        const center=portal ? Math.hypot(a[0]-stationEntrance.origin[0],a[1]-stationEntrance.origin[1]) : 0;
        const opening=portal ? stationEntrance.half : 0;
        const spans=portal ? [[0,center-opening],[center+opening,w]] : [[0,w]];
        // These are the three exposed sides of C6's waterfront rail wing.
        const railBay=code==="C6" && i>=6 && i<=8;
        const shopFront=code==="C6" && i===0;
        if(shopFront) {
          c6ShopWall(f,foot,lobby);
          continue;
        }
        if(railBay && i!==7) {
          f.panel(0,w,base,lobby-base,-.12,glass,8);
          for(const u of [0,w-.43]) f.block(u,u+.43,base,lobby-base,.14,.46,chalk);
          for(const u of [w/3,2*w/3]) f.block(u-.30,u+.30,base,lobby-base,.08,.26,0xb66652);
          f.block(0,w,base-.14,.42,.18,.50,chalk);
          continue;
        }
        const lowWindows=(code==="C4" || code==="C5") && base-foot>2.8;
        for(const [lo,hi] of spans) {
          if(lowWindows) {
            f.panel(lo,hi,foot,1,0,stone);
            f.panel(lo,hi,foot+1,base-foot-.64,-.12,glass,8);
          } else if(!railBay) f.panel(lo,hi,foot,base+.36-foot,0,0xb5a795);
          if(railBay || lowWindows) f.block(lo,hi,base-.12,.48,.04,.28,chalk);
          f.panel(lo,hi,base+.36,lobby-base-.36,0,0x46545a,8);
        }
        if(portal) {
          const sill=stationEntrance.point(0,0)[1],head=sill+3.45;
          f.panel(center-opening,center+opening,foot,sill-foot,0,0xb5a795);
          if(head<lobby) f.panel(center-opening,center+opening,head,lobby-head,0,stone);
        }
        const count=Math.max(1,Math.round(w/3.1)), span=w/count;
        for (let j=0;j<count;j++) {
          if(portal && j*span<center+opening && j*span+.28>center-opening) continue;
          f.block(j*span,j*span+.28,base+.12,lobby-base-.12,.08,.42,stone);
          if(lowWindows) f.block(j*span,j*span+.28,foot+.75,base-foot-.75,.08,.42,stone);
          if (style==="canal-arcade") archSpandrel(f,j*span+.25,(j+1)*span,base+1.9,1.33,lobby,.31,stone);
          if (!stationEntrance && (i===entrance || (code==="C1" && i===10)) && j===Math.floor(count/2)) glazedDoor(f,(j+.5)*span,base+.10,Math.min(2.8,span-.4),stone);
        }
        f.block(0,w,lobby-.17,.17,.06,.32,chalk);
      }
      if (style!=="square-tower") roof(outline,lobby,0x626c5b);
      for (const [levels,finish,treatment,points,corniceHeight] of wings) {
        const wing=points.map(mapPoint), [wall,pier,coping]=cityFinishes[finish];
        if (treatment==="arcaded-attic") {
          harborTowerFacade(wing,base);
          continue;
        }
        const top=corniceHeight===undefined ? lobby+(levels-1)*3.15 : base+corniceHeight;
        const storey=(top-lobby)/(levels-1);
        const upperEntry=(lot.zone==="B" || lot.zone==="F") && lot.courtY!==undefined ? wing.findIndex((a,i)=>{
          const f=face(a,wing[(i+1)%wing.length]), [x,,z]=f.point(f.width/2,0,1);
          return f.width>5 && Math.abs(ground(x,z)-lobby)<.20;
        }) : -1;
        for (const [i,a] of wing.entries()) {
          const f=face(a,wing[(i+1)%wing.length]), w=f.width;
          const bays=Math.max(1,Math.round(w/3.45)), span=w/bays;
          if(code==="C6" && finish==="red" && levels===4 && i===1) {
            c6ShopWall(f,lobby,top);
            continue;
          }
          // Above the rail mouth, two terracotta strips rise through the dark
          // glass to a pale lintel and a separately glazed top storey.
          if(code==="C6" && finish==="ivory" && (i===1 || i===3)) {
            const attic=top-storey;
            f.panel(0,w,lobby,top-lobby,0,glass,8);
            for(const u of [0,w-.43]) f.block(u,u+.43,lobby,top-lobby,.14,.46,chalk);
            for(const u of [w/3,2*w/3]) f.block(u-.30,u+.30,lobby,attic-lobby,.08,.26,0xb66652);
            f.block(0,w,attic-.18,.34,.18,.48,chalk);
            for(let j=1;j<6;j++) f.block(j*w/6-.055,j*w/6+.055,attic,top-attic,.12,.25,chalk);
            continue;
          }
          const brickCourt=code==="F4" && treatment==="solar-court";
          // Recess the glazing behind the C district's brick and stone reveals.
          // A continuous back wall closes the bays when viewed along a street.
          const recessed=court || brickCourt;
          const glazing=recessed ? -.22 : .04;
          f.panel(0,w,lobby,top-lobby,recessed ? -.37 : 0,wall);
          for (let j=0;j<bays;j++) {
            const left=j*span, mainPier=j%3===0;
            const thick=Math.min(span*.28,mainPier ? .82 : .46);
            const u=left+thick+.14, v=left+span-Math.min(.42,span*.14), mid=(u+v)/2;
            f.panel(u,v,lobby+.12,top-lobby-.32,glazing,glass,8);
            f.panel(mid-.045,mid+.045,lobby+.12,top-lobby-.32,glazing+.06,bronze,court ? 16 : 3);
            if (recessed) {
              f.block(u-.10,u,lobby,top-lobby,-.06,.44,pier);
              f.block(v,v+.10,lobby,top-lobby,-.06,.44,pier);
            }
            if (finish!=="ribbon") f.block(left,left+thick,lobby,top-lobby,.16,mainPier ? .62 : .38,mainPier || finish!=="ivory" ? pier : wall);
            if (brickCourt) {
              f.block(left+.08,left+thick-.04,lobby,top-lobby-2.65,.38,.76,0xaa5039,9);
              f.panel(u,v,top-2.3,2.02,.10,0x594e4a,8);
              f.block(u-.09,u+.08,top-2.38,2.30,.17,.25,0xad6952);
            }
            if (code==="C1" && finish==="red") {
              // Tall pale reveals flank the narrow windows on the brick wing facing the gate.
              f.block(u-.14,u+.03,lobby,top-lobby-.24,.23,.22,coping);
              f.block(v-.03,v+.14,lobby,top-lobby-.24,.23,.22,coping);
            }
            for (let floor=1;floor<levels-1;floor++) {
              const y=lobby+floor*storey;
              if (court) {
                f.block(u,v,y-.29,.36,-.055,.53,finish==="ochre" ? pier : wall);
                f.block(u-.03,v+.03,y+.07,.075,.08,.40,coping);
              } else f.panel(u,v,y-.24,.33,.11,finish==="ochre" ? pier : wall);
            }
            if (finish==="limestone") {
              const upper=top-storey;
              f.panel(u,v,upper-.20,.35,.19,coping);
              archSpandrel(f,u,v,top-1.27,.91,top,.18,pier);
              if (levels>4) archSpandrel(f,u,v,upper-1.05,.86,upper,.18,pier);
            }
          }
          if (finish==="ribbon") for (let level=0;level<levels-1;level++) f.block(-.18,w+.18,lobby+level*storey,.37,.22,.60,coping);
          if (code==="B10" && levels===9) {
            const panels=Math.max(1,Math.round(w/8));
            for (let j=0;j<panels;j++) f.block(j*w/panels,j*w/panels+.48,lobby,top-lobby,.31,.72,chalk);
            f.block(0,w,top-.45,.45,.26,.68,chalk);
          }
          if (treatment==="loggia") {
            const spring=top-1.8;
            const count=Math.max(1,Math.round(w/3)), span=w/count;
            for (let j=0;j<count;j++) {
              f.block(j*span,j*span+.28,top-storey,storey-1.8,.32,.48,wall);
              archSpandrel(f,j*span+.28,(j+1)*span,spring,1.18,top,.55,wall);
            }
          }
          if (treatment==="cap" || treatment==="solar" && finish==="vermilion") {
            f.block(0,w,top-storey,.30,.15,.43,chalk);
            if (treatment==="cap") for (let j=0;j<bays;j+=2) f.panel(j*span+.42,(j+1)*span-.27,top-storey+.34,storey-.58,.16,0xb86152);
          }
          f.block(0,w,top-.24,.24,.10,.42,coping);
          if(i===upperEntry) glazedDoor(f,w/2,lobby+.04,2.55,stone);
          if (brickCourt || code==="F11") f.block(0,w,top-2.56,.23,.22,.68,brickCourt ? wall : chalk);
          // At 01:39 the long C2 facade has a red finned central bay flanked by dark slots.
          if (code==="C2" && levels===9 && w>30) {
            const left=w*.38, right=w*.62;
            f.panel(left,right,lobby,top-lobby-.32,.50,0x363f46,8);
            for (let j=1;j<=7;j++) {
              const x=left+(right-left)*(.20+.60*j/8);
              f.block(x-.07,x+.07,lobby,top-lobby-.32,.56,.34,0xb75f45);
            }
            for (const x of [left,right]) f.block(x-.21,x+.21,lobby,top-lobby,.55,.48,coping);
          }
        }
        cityRoof(wing,top,treatment,coping,wall,court);
        onRoof?.(wing,top,treatment,lobby);
      }
    }

    // The dark office in the 01:22 orbit has continuous glazing around the
    // bends. Draw each pale slab as a closed ring against the recessed glass.
    function ribbonOffice({code,outline}) {
      const base=Math.max(...outline.map(p=>ground(...p)));
      roof(outline,base+.10,0xbdb8ae);
      for (const [i,a] of outline.entries()) {
        const b=outline[(i+1)%outline.length], f=face(a,b);
        const foot=Math.min(ground(...a),ground(...b))-.22;
        f.panel(0,f.width,foot,base+.10-foot,0,0xa39d90);
      }
      const [linkX,linkZ]=mapPoint([1557,629.7]);
      mesh.box(linkX,base+.10,linkZ,13.5,9.1,2.4,0x41545d,8,-Math.PI/4);
      mesh.box(linkX,base+9.2,linkZ,13.5,.20,2.4,0xcfcec2,3,-Math.PI/4);
      for (const [levels,,,points] of CampusPlan.cityWings[code]) {
        const wing=points.map(mapPoint);
        const center=wing[0].map((_,k)=>wing.reduce((sum,p)=>sum+p[k],0)/wing.length);
        const ring=wing.flatMap((corner,i)=>{
          const towards=p=>{
            const length=Math.hypot(p[0]-corner[0],p[1]-corner[1]);
            return corner.map((v,k)=>v+(p[k]-v)*Math.min(.24,2.15/length));
          };
          const start=towards(wing[(i+wing.length-1)%wing.length]), end=towards(wing[(i+1)%wing.length]);
          return Array.from({length:7},(_,j)=>{
            const t=j/6;
            return corner.map((v,k)=>(1-t)**2*start[k]+2*t*(1-t)*v+t*t*end[k]);
          });
        });
        const inset=(p,scale)=>p.map((v,k)=>center[k]+(v-center[k])*scale);
        const glazing=ring.map(p=>inset(p,.96)), top=base+levels*3.15;
        const at=([x,z],y)=>[x,y,z];
        for (const [i,a] of ring.entries()) {
          const j=(i+1)%ring.length, b=ring[j], f=face(a,b), g=face(glazing[i],glazing[j]);
          const foot=Math.min(ground(...a),ground(...b))-.28;
          g.panel(0,g.width,foot,base+.25-foot,0,0x605e58);
          g.panel(0,g.width,base+.25,top-base-.25,0,0x394e59,8);
          const bays=Math.max(1,Math.round(g.width/1.85));
          for (let k=0;k<bays;k++) g.panel(k*g.width/bays,k*g.width/bays+.055,base+.25,top-base-.25,.025,bronze);
          if (levels===6 && i===ring.length-1) {
            const mid=g.width/2;
            glazedDoor(g,mid,base+.12,3.1,stone);
            g.block(mid-2.5,mid+2.5,base+3.33,.15,.73,1.55,0xc2cdcc);
          }
          for (let level=0;level<=levels;level++) {
            const y=base+level*3.15;
            f.panel(0,f.width,y,.27,0,0xe6e7df);
            mesh.quad(at(a,y+.27),at(glazing[i],y+.27),at(glazing[j],y+.27),at(b,y+.27),0xf1eee6,3,[0,1,0]);
            mesh.quad(at(a,y),at(b,y),at(glazing[j],y),at(glazing[i],y),0xb2b8b7,3,[0,-1,0]);
          }
          const frameY=levels===6 ? top+1.26 : top+.96, capY=frameY+(levels===6 ? .30 : .09);
          const innerA=inset(a,.978), innerB=inset(b,.978);
          f.panel(0,f.width,frameY,capY-frameY,0,0xf2eee3);
          mesh.quad(at(a,capY),at(innerA,capY),at(innerB,capY),at(b,capY),chalk,3,[0,1,0]);
          mesh.quad(at(innerA,frameY),at(innerB,frameY),at(innerB,capY),at(innerA,capY),stone,3);
          if (i%7===3 || f.width>3) f.block(0,.12,top+.26,frameY-top-.26,0,.14,chalk);
        }
        roof(glazing,top+.27,0x938573);
        if (levels===6) {
          const plant=wing.map(p=>inset(p,.58));
          for (const [i,a] of plant.entries()) {
            const f=face(a,plant[(i+1)%plant.length]);
            f.panel(0,f.width,top+.27,1.14,0,0x859397);
          }
          roof(plant,top+1.41,0xdadedb);
        }
      }
    }

    function waterHouse({code,outline,center:[cx,cz]},shape) {
      const lengths=outline.map((a,i)=>face(a,outline[(i+1)%4]).width);
      const i=lengths.indexOf(Math.max(...lengths)), a=outline[i], b=outline[(i+1)%4];
      const len=lengths[i], ux=(b[0]-a[0])/len, uz=(b[1]-a[1])/len;
      const half=len/2, deep=Math.max(...outline.map(([x,z])=>Math.abs((z-cz)*ux-(x-cx)*uz)));
      const floor=Math.max(...outline.map(p=>ground(...p)))+.22, timber=0x86533e;
      const point=(u,v,y)=>[cx+u*ux-v*uz,y,cz+u*uz+v*ux];
      function wing(left,right,back,front,levels,crosswise,plaster,cap,hipped=false) {
        // Rotate each ridge independently, as on the cross-wings around the paved lane.
        const p=(s,d,y)=>crosswise ? point((left+right)/2-d,(back+front)/2+s,y) : point((left+right)/2+s,(back+front)/2+d,y);
        const w=(crosswise ? front-back : right-left)/2, d=(crosswise ? right-left : front-back)/2;
          const rise=plaster ? .49 : crosswise ? .66 : .54;
          const eave=floor+levels*2.55, ridge=eave+d*rise;
        const corners=[p(-w,-d,floor),p(w,-d,floor),p(w,d,floor),p(-w,d,floor)];
        for (const [j,start] of corners.entries()) {
          const end=corners[(j+1)%4], f=face([start[0],start[2]],[end[0],end[2]]);
          const bays=Math.max(1,Math.round(f.width/2.6)), span=f.width/bays;
          f.panel(0,f.width,floor-.22,eave-floor+.22,0,plaster ? 0xe6dfd5 : timber,plaster ? 3 : 13);
          f.panel(0,f.width,floor-.14,.23,.025,0x9a9084);
          for (let k=0;k<bays;k++) for (let level=0;level<levels;level++) {
            const sill=floor+level*2.55+.23, u=k*span+.18, v=(k+1)*span-.18;
            // The white lane houses have solid infill between smaller windows.
            if (plaster && j%2===0 && k%3===1) {
              f.panel(u+.18,v-.18,sill+.66,1.24,.04,0x485450,8);
              f.block(u+.11,v-.11,sill+.57,.10,.06,.16,stone);
              continue;
            }
            f.panel(u,v,sill,2.05,.04,plaster ? 0x475752 : level ? 0x776457 : 0x62524a,24);
            f.panel((u+v)/2-.035,(u+v)/2+.035,sill,2.05,.07,timber);
            f.panel(u,v,sill+1.63,.08,.07,timber);
            if(!plaster && level===0 && (k+j)%3===0) {
              const screen=Math.min(.82,(v-u)*.40);
              for(let bar=0;bar<5;bar++){
                const left=u+bar*screen/5;
                f.block(left,left+screen*.12,sill,2.04,.13,.12,0x8c5a43,13);
              }
            }
            if (!plaster && level===0 && k===Math.floor(bays/2) && j%2===1) {
              f.panel(u,v,floor+.10,.13,.085,timber);
              const mid=(u+v)/2;
              for (const at of [mid-.13,mid+.13]) f.block(at-.025,at+.025,sill+.63,.34,.115,.08,0xc59c70);
            }
          }
          f.block(0,f.width,eave-.15,.17,.12,.28,timber);
          if (levels>1) f.block(-.12,f.width+.12,floor+2.48,.18,.18,.46,plaster || code==="B15" ? stone : timber);
          if (code==="B15" && j===3) {
            for (const u of [.10,f.width-.24]) f.block(u,u+.14,floor,2.48,.16,.25,stone);
          }
        }
        if (!hipped) for (const s of [-w,w]) {
          const normal=crosswise ? [-Math.sign(s)*uz,0,Math.sign(s)*ux] : [Math.sign(s)*ux,0,Math.sign(s)*uz];
          mesh.tri(p(s,-d,eave),p(s,0,ridge),p(s,d,eave),plaster ? 0xf2e8d9 : timber,3,normal);
          if (levels===2) {
            const front=s+Math.sign(s)*.04;
            mesh.tri(p(front,-d*.86,eave+.04),p(front,0,ridge-.16),p(front,d*.86,eave+.04),0x857b6e,24,normal);
            for (const at of [-.5,0,.5]) mesh.beam(p(front,d*at,eave),p(front,d*at,ridge-(ridge-eave)*Math.abs(at)-.12),.068,timber,4);
          }
        }
          const over=plaster ? .66 : .96, end=w+over, dripY=eave-over*rise;
        const ridgeEnd=hipped ? Math.max(end*.24,end-d*.85) : end;
        const ridgeColor=0x545560;
        for (const sign of [-1,1]) {
          const drip=sign*(d+over);
          const e0=p(-end,drip,dripY), e1=p(end,drip,dripY);
          const normal=crosswise ? [-sign*ux*.46,.89,-sign*uz*.46] : [-sign*uz*.46,.89,sign*ux*.46];
          const axis=crosswise ? [-uz,0,ux] : [ux,0,uz];
          const bevelNormal=normal.map((n,k)=>n-.18*axis[k]), panNormal=normal.map((n,k)=>n+.042*axis[k]);
          // Each roof turns independently around the lane. Tile runs follow
          // its fall line from ridge to eave, including the clipped hipped ends.
          const tiles=Math.max(1,Math.round(2*end/.32));
          const edge=(s,lift)=>{
            const hip=ridgeEnd<end ? Math.max(0,Math.abs(s)-ridgeEnd)/(end-ridgeEnd) : 0;
            return [p(s,drip,dripY+lift),p(s,drip*hip,ridge+(dripY-ridge)*hip+lift)];
          };
          for (let tile=0;tile<tiles;tile++){
            const start=-end+2*end*tile/tiles, pitch=2*end/tiles;
            const [base,crest]=edge(start,0), [lip,upperLip]=edge(start+pitch*.19,.034);
            const [next,upperNext]=edge(start+pitch,0);
            mesh.quad(base,crest,upperLip,lip,cap,17,bevelNormal);
            mesh.quad(lip,upperLip,upperNext,next,cap,17,panNormal);
          }
          mesh.quad(e1,e0,p(-end,drip,dripY-.15),p(end,drip,dripY-.15),0x635851,13);
          const peak=p(sign*ridgeEnd,0,ridge), left=p(sign*end,-d-over,dripY), right=p(sign*end,d+over,dripY);
          if (hipped) {
            if (sign>0) mesh.tri(left,peak,right,cap,10);
            else mesh.tri(right,peak,left,cap,10);
          }
          for (const corner of [left,right]) mesh.beam(corner,peak,.083,ridgeColor,4);
        }
        mesh.beam(p(-ridgeEnd,0,ridge+.025),p(ridgeEnd,0,ridge+.025),.095,ridgeColor,5);
          // Sheltered veranda along the timber flank, set below the upper gable.
          if(!plaster && levels===2){
            const side=d, edge=d+1.38, shelter=floor+2.66;
            mesh.quad(p(-w,side,shelter+.25),p(-w,edge,shelter-.10),p(w,edge,shelter-.10),p(w,side,shelter+.25),
              0x4e5261,17,[0,1,0]);
            mesh.quad(p(-w,edge,shelter-.10),p(-w,edge,shelter-.25),p(w,edge,shelter-.25),p(w,edge,shelter-.10),timber,13);
            const count=Math.max(2,Math.ceil(w*2/3.6));
            for(let post=0;post<=count;post++){
              const s=w*(2*post/count-1);
              mesh.beam(p(s,edge-.17,floor-.12),p(s,edge-.17,shelter-.12),.095,0x815245,6);
            }
          }
          // Timber screen and balcony under the wide glazed gable (01:49).
        if (levels===2) {
          const s=-w, y=floor+2.5, rail=0x765448;
          const [ax,,az]=p(s,d,y), [bx,,bz]=p(s,-d,y);
          const side=face([ax,az],[bx,bz]);
          side.block(-.08,side.width+.08,y-.12,.16,.38,.82,plaster || code==="B15" ? chalk : timber);
          side.block(0,side.width,y+.80,.075,.73,.08,rail);
          const posts=Math.ceil(side.width/.94);
          for (let j=0;j<=posts;j++) {
            const u=j*side.width/posts;
            side.block(u-.027,u+.027,y+.04,.76,.73,.055,rail);
          }
        }
      }
      if (shape==="paired" || shape==="court-gable" || shape==="hipped-landing") {
        const split=half*.17, gap=.64;
        if(code==="B15"){
          wing(-half,split-gap,-deep,deep*.82,2,true,false,0x414957);
          wing(split+gap,half,-deep*.67,deep,2,true,false,0x5f6068);
        }else if(shape==="court-gable"){
          // Middle landing in the 01:52 orbit: a low cross-wing steps back from the projecting gable.
          wing(-half,split-gap,-deep,deep*.38,1,false,false,0x4c5360,true);
          wing(split+gap,half,-deep*.96,deep,1,true,false,0x646675);
        }else{
          wing(-half,split-gap,-deep,deep,2,false,false,0x414754,true);
          wing(split+gap,half,-deep*.65,deep*.80,1,true,true,0x656974);
        }
        const [x,,z]=point(split,0,floor), yaw=Math.atan2(uz,ux);
          const linkHeight=code==="B15" ? 4.75 : 2.42;
          mesh.box(x,floor,z,2*gap,linkHeight,deep*1.22,0x795846,13,yaw);
          mesh.box(x,floor+linkHeight,z,2*gap+.12,.13,deep*1.22+.16,0x58555b,10,yaw);
        const [bx,,bz]=point(split,-deep,floor);
        mesh.box(bx,floor+2.36,bz,2*gap,.18,1.6,chalk,3,yaw);
      } else if (shape==="cross") {
        wing(-half,half,-deep,deep*.18,1,false,true,0x505867,true);
        wing(-half,-half*.05,deep*.18,deep,2,true,false,0x414955,true);
        wing(-half*.05,half*.81,deep*.18,deep*.68,1,false,true,0x72717a);
      } else {
        if(shape==="white" && half>5.4){
          wing(-half,half*.24,-deep,deep,1,false,true,0x515967,true);
          wing(half*.24,half,-deep*.58,deep,2,true,true,0x73737d);
        }else wing(-half,half,-deep,deep,1,false,shape==="white",shape==="white" ? 0x656873 : 0x545866);
      }
    }

    function cascadeHouse({outline}) {
      const y=ground(...outline[5])+.46, h=10.7;
      const minGround=Math.min(...outline.map(p=>ground(...p)));
      for (const [i,a] of outline.entries()) {
        const f=face(a,outline[(i+1)%outline.length]), w=f.width;
        const count=Math.max(1,Math.round(w/3.45)), span=w/count;
        f.panel(0,w,minGround-.7,y-minGround+h+.7,0,0xb77859,9);
        f.panel(0,w,y+.15,3.05,.035,0x434d47);
        f.panel(0,w,y+7.24,3.18,.04,0x435d66,8);
        for (let j=0;j<count;j++) {
          const u=span*j+.25, v=span*(j+1)-.25;
          f.panel(u+.17,v-.17,y+.31,2.49,.072,0x3f5757,8);
          f.panel((u+v)/2-.045,(u+v)/2+.045,y+.31,2.49,.13,bronze);
          f.panel(u+.17,v-.17,y+2.31,.09,.13,bronze);
          f.panel(u,v,y+3.9,2.65,.08,glass,8);
          f.panel((u+v)/2-.05,(u+v)/2+.05,y+3.9,2.65,.14,bronze);
          f.block(j*span,j*span+.33,y+.04,3.26,.21,.46,chalk);
          f.block(j*span,j*span+.22,y+7.2,3.26,.16,.34,chalk);
          // Burgundy canvas valances on the two walls facing the terrace.
          if (i===4 || i===5) {
            const left=u+.22,right=v-.22;
            mesh.quad(f.point(left,y+3.34,.12),f.point(left,y+2.63,1.42),f.point(right,y+2.63,1.42),f.point(right,y+3.34,.12),0xae5446,3,[0,1,0]);
            f.panel(left,right,y+2.40,.23,1.42,0x8c4239);
          }
        }
        for (const at of [3.18,7.03]) f.block(-.08,w+.08,y+at,.28,.18,.55,chalk);
        f.block(-.20,w+.20,y+h-.29,.28,.28,.81,0xdad9c9);
        f.block(-.26,w+.26,y+h-.03,.14,.34,.94,0x596a67);
      }
      // Shallow blue-green slopes meet above the glazed storey at the Y junction.
      roof(outline,y+h+.11,0x849b98,(x,z)=>Math.min(1.65,...outline.map((p,i)=>
        .25*edgeDistance(x,z,p,outline[(i+1)%outline.length]))),17);
    }

    function diningHall(outline) {
      const north=face(outline[0],outline[1]), south=face(outline[2],outline[3]);
      const deep=face(outline[1],outline[2]).width, bays=9, span=north.width/bays;
      const lower=Math.min(...outline.slice(0,2).map(p=>ground(...p)))+.10;
      const upper=Math.max(...outline.slice(2).map(p=>ground(...p)))+.10;
      const eave=upper+6.4;
      const peak=j=>eave+(j%3===1 ? 3.1 : 2.3);
      // The same roof spans both fronts. Only the station side shows the lower storey.
      for (const [f,sill] of [[north,lower],[south,upper]]) {
        for (let j=0;j<bays;j++) {
          const u=j*span, v=(j+1)*span, mid=(u+v)/2;
          f.panel(u,v,sill-.50,eave-sill+.50,0,0x5d3830);
          f.panel(u+.18,v-.18,sill+.18,eave-sill-.23,.05,0x46585b,8);
          mesh.tri(f.point(u,eave,0),f.point(mid,peak(j),0),f.point(v,eave,0),0x596668,8);
          for (const x of [u+.12,(u+mid)/2,mid,(mid+v)/2])
            f.block(x-.07,x+.07,sill,eave-sill,0,.32,0x975642);
          f.block(u,v,upper+3.15,.27,0,.42,0x8b4f3b);
          if (f===north) f.block(u,v,upper-.19,.28,0,.42,0x8b4f3b);
          for (const x of [u,v]) {
            mesh.beam(f.point(x,eave,.07),f.point(mid,peak(j),.07),.12,0xad694a,4);
            mesh.beam(f.point(mid,eave,.10),f.point((x+mid)/2,(eave+peak(j))/2,.10),.065,0xa76a51,4);
          }
        }
      }
      for (let j=0;j<bays;j++) {
        const u=j*span, v=(j+1)*span, mid=(u+v)/2;
        for (const x of [u,v]) {
          const front=north.point(x,eave,.27), back=north.point(x,eave,-deep-.27);
          const ridgeFront=north.point(mid,peak(j),.27), ridgeBack=north.point(mid,peak(j),-deep-.27);
          const crown=north.point(mid,peak(j)+(j%3===1 ? 1.35 : .46),-deep*.52);
          mesh.tri(front,ridgeFront,crown,0x535c67,3);
          mesh.tri(front,crown,back,0x464f5b,3);
          mesh.tri(back,crown,ridgeBack,0x59616b,3);
        }
      }
      for (const i of [1,3]) {
        const end=face(outline[i],outline[(i+1)%4]);
        end.panel(0,end.width,lower-.50,eave-lower+.50,0,0x80503e);
        for (let k=0;k<4;k++) {
          const u=(k+.12)*end.width/4, v=(k+.88)*end.width/4;
          const [x,,z]=end.point((u+v)/2,0,0);
          const sill=Math.max(lower,ground(x,z))+.25;
          if (sill<upper-1.1) end.panel(u,v,sill,upper-sill-.25,.06,glass,8);
          end.panel(u,v,upper+.3,5.8,.06,glass,8);
        }
      }
    }

    function forestClock(base) {
      const outline=[[364,784],[371,777],[378,784],[371,791]].map(mapPoint);
      const top=base+24;
      for (const [i,a] of outline.entries()) {
        const f=face(a,outline[(i+1)%4]), w=f.width;
        f.panel(0,w,base,24,0,0xb5543e,9);
        f.panel(w*.22,w*.78,base+.25,22.9,.06,0x394951,8);
        for (const u of [.18,.78]) f.block(w*u,w*(u+.04),base,23.7,.13,.32,0xe2d8be);
        for (let k=1;k<7;k++) f.panel(w*.22,w*.78,base+2.87*k,.30,.11,0x914c3d);
        const clockY=top-2.6, r=1.15;
        const dial=(angle,radius)=>f.point(w/2+radius*Math.cos(angle),clockY+radius*Math.sin(angle),.16);
        for (let k=0;k<24;k++) {
          const a=k*Math.PI/12, b=(k+1)*Math.PI/12;
          mesh.tri(dial(a,0),dial(a,r),dial(b,r),0xd7d8c6,3);
          mesh.quad(dial(a,r),dial(b,r),dial(b,r+.13),dial(a,r+.13),0x656f77,3);
        }
        mesh.beam(f.point(w/2,clockY,.21),f.point(w/2-.45,clockY+.32,.21),.075,0x354555,4);
        mesh.beam(f.point(w/2,clockY,.21),f.point(w/2+.17,clockY+.78,.21),.055,0x354555,4);
        f.block(-.3,w+.3,top-.25,.27,0,.69,0xe0d4bc);
      }
      roof(outline,top,0x505866,(x,z)=>Math.min(1.45,...outline.map((a,i)=>edgeDistance(x,z,a,outline[(i+1)%4])*.42)));
    }

    function forestPavilion({style,outline,center},base) {
      const lobed=style==="lobed-pavilion", tiers=lobed ? [1] : [1,.79,.59];
      for (const [level,scale] of tiers.entries()) {
        const ring=outline.map(p=>p.map((v,k)=>center[k]+(v-center[k])*scale));
        const y=base+level*2.85, height=lobed ? 6.1 : 2.85;
        for (const [i,a] of ring.entries()) {
          const f=face(a,ring[(i+1)%ring.length]), w=f.width;
          f.panel(0,w,y-(level ? 0 : 2),height+(level ? 0 : 2),0,lobed ? 0x85474a : 0xe6cfbd);
          f.panel(0,w,y+.22,height-.45,.045,0x48484a,8);
          const count=Math.max(1,Math.round(w/1.2));
          for (let j=0;j<count;j++) f.panel(w*j/count,w*(j+.32)/count,y+.14,height-.26,.10,lobed ? 0x985856 : 0xa86656);
          f.block(0,w,y+height-.20,.24,.10,.37,0xd49d87);
        }
        roof(ring,y+height+.04,lobed ? 0x675b62 : 0xb77e71);
      }
      if (lobed) for (let j=-2;j<=2;j++) for (let k=-2;k<=2;k++) {
        if (Math.abs(j)+Math.abs(k)>3) continue;
        mesh.box(center[0]+j*2.65,base+6.16,center[1]+k*2.25,2.53,.09,2.16,0x434f64);
      }
    }

    function forestHouse(lot) {
      const {code,outline,style}=lot;
      if (code==="E6") return cascadeHouse(lot);
      if (style==="station-dining") return diningHall(outline);
      const heights=outline.map(p=>ground(...p));
      const foot=Math.min(...heights)-.65, base=(Math.min(...heights)+Math.max(...heights))*.5+.12;
      if (style==="lobed-pavilion" || style==="copper-pavilion") return forestPavilion(lot,base);
      const red=style==="clock-court" || style==="solar-wing", tallBays=code==="E8";
      const wall=red ? 0xba5744 : code==="E7" ? 0xb66e5c : 0xe1d7c6;
      const floors=code==="E3" || style==="solar-wing" || tallBays || style==="mansard-wing" ? 2 : 3;
      const storey=3.32, lobby=base, top=lobby+floors*storey;
      for (const [i,a] of outline.entries()) {
        const f=face(a,outline[(i+1)%outline.length]), w=f.width;
        f.panel(0,w,foot,lobby-foot,0,red ? 0x9f6553 : 0xc3b8a4);
        f.panel(0,w,lobby,top-lobby,0,wall,red || code==="E7" ? 9 : 3);
        const count=Math.max(1,Math.round(w/(red ? 3.0 : 3.7))), span=w/count;
        for (let j=0;j<count;j++) {
          const u=(j+.13)*span, v=(j+.87)*span;
          const [wx,,wz]=f.point((u+v)/2,0,0), sill=ground(wx,wz)+.28;
          if (lobby-sill>1.30) f.panel(u,v,sill,lobby-sill-.25,.06,glass,8);
          if (tallBays) {
            f.panel(u-.21,v+.21,lobby,top-lobby,.05,0x9d7060);
            f.block(u-.28,u-.06,lobby,top-lobby,.21,.43,chalk);
          }
          for (let level=0;level<floors;level++) {
            const y=lobby+level*storey+.43;
            f.panel(u,v,y,storey-(red ? 1.13 : .74),.09,glass,8);
            f.panel((u+v)/2-.055,(u+v)/2+.055,y,storey-.74,.25,0x504d49);
          }
        }
        f.block(-.10,w+.10,top-.21,.23,.10,.42,red ? 0xcf7967 : chalk);
      }
      if (red) {
        if (style==="solar-wing") cityRoof(outline,top,"solar",0xbc695a,wall);
        else {
          roof(outline,top,0x8b8863);
          for (const i of [0,1,2]) {
            const f=face(outline[i],outline[i+1]);
            f.block(f.width*.19,f.width*.61,top,.12,-3.35,5.95,i===1 ? 0x947c63 : 0x9f9964);
            f.block(f.width*.60,f.width*.80,top,.31,-2.8,3.48,0xc3bdb0);
          }
          forestClock(lobby);
        }
      } else {
        const cap=style==="mansard-wing" || code==="E3" ? 0x64575a : 0x555e69;
        roof(outline,top,cap);
        // The aerial pass shows separate recessed top floors along the arms of each block.
        const edges=code==="E7" ? [2,7,8] : code==="E8" ? [1,2] : code==="E3" ? [1,2] :
          code==="E4" ? [0] : style==="mansard-wing" ? [4] : code==="E12" ? [] : [0];
        for (const i of edges) {
          const f=face(outline[i],outline[(i+1)%outline.length]), u=1.8, v=f.width-1.8;
          const depth=code==="E7" ? 9.9 : 10.7, h=tallBays ? 3.0 : 2.1;
          f.block(u,v,top,h,-depth/2-1.2,depth,code==="E7" ? wall : 0xd5cbb9);
          for (const d of [-1.16,-depth-1.24]) {
            for (let s=u+.35;s<v-.65;s+=2.28) f.panel(s,Math.min(s+1.88,v-.25),top+.22,h-.44,d,0x495964,8);
          }
          f.block(u-.18,v+.18,top+h,.22,-depth/2-1.2,depth+.41,cap);
          f.block(u+1.12,v-1.12,top+h+.22,.19,-depth/2-1.2,depth*.58,0x737a7e);
        }
        if (code==="E12") {
          const f=face(outline[1],outline[2]), depth=face(outline[0],outline[1]).width;
          f.block(f.width*.34,f.width*.70,top,2.55,-depth/2,depth*.62,0xcbab68);
          f.block(f.width*.33,f.width*.71,top+2.55,.19,-depth/2,depth*.65,stone);
        }
      }
    }

    function pixelHouse({code,outline,style,bounds},inside) {
      const dining=style==="station-dining", tower=style==="clock-court";
      const pavilion=style==="lobed-pavilion" || style==="copper-pavilion";
      const red=tower || style==="solar-wing" || code==="E7";
      const [wall,beam,cap,tiles]=red ? [0xb66a51,0x734630,0x6d4c3c,[0x8b5541,0xa16348,0x9a5c43]] :
        code==="E6" ? [0xd8b68a,0x644e40,0x365b59,[0x46726a,0x548175,0x3d655d]] :
        [0xe1c299,0x79533a,0x594336,[0x835f43,0x906749,0x77553c]];
      const heights=outline.map(p=>ground(...p)), low=Math.min(...heights), high=Math.max(...heights);
      const base=dining ? high+.08 : (low+high)/2;
      const floors=tower || code==="E6" ? 3 : pavilion ? 1 : 2;
      const storey=pavilion ? 4.6 : 3, eave=base+storey*floors;
      for(const [i,a] of outline.entries()){
        const f=face(a,outline[(i+1)%outline.length]), w=f.width;
        f.panel(0,w,low-.62,eave-low+.62,0,wall);
        f.panel(0,w,low-.61,base-low+.61,.025,0x8e8376);
        f.block(-.10,w+.10,eave-.26,.26,.08,.35,cap);
        const bays=Math.max(1,Math.round(w/(dining ? 4.5 : 3.2))), span=w/bays;
        if(span<.95)continue;
        for(let j=0;j<bays;j++){
          const u=span*j, mid=u+span*.5, pane=Math.min(span*.69,2.5);
          f.block(u,u+.24,base,eave-base,.09,.27,beam);
          for(let level=dining && i===0 ? -1 : 0;level<floors;level++){
            const y=base+level*storey;
            f.panel(mid-pane*.53,mid+pane*.53,y+.65,1.87,.05,beam);
            f.panel(mid-pane/2,mid+pane/2,y+.77,1.63,.06,0x345258);
            const grid=pane/4;
            f.panel(mid-pane*.44,mid-pane*.44+grid,y+1.86,.44,.071,0x83b8bd);
            f.panel(mid-pane*.44+grid,mid-pane*.44+grid*1.74,y+1.45,.41,.071,0x65919b);
            f.panel(mid-.055,mid+.055,y+.71,1.76,.083,0xc2a786);
            f.panel(mid-pane/2,mid+pane/2,y+1.51,.10,.083,0xc2a786);
            f.block(mid-pane*.57,mid+pane*.57,y+.56,.20,.13,.33,beam);
          }
          f.panel(u+span*.12,u+span*.37,eave-.51,.20,.06,0xc59864);
        }
        for(let level=0;level<floors;level++)f.panel(0,w,base+level*storey,.24,.04,beam);
      }
      roof(outline,eave,cap);
      if(dining){
        const f=face(outline[0],outline[1]), depth=face(outline[1],outline[2]).width;
        for(let bay=0;bay<7;bay++){
          const span=f.width/7, mid=(bay+.5)*span;
          for(let step=0;step<4;step++){
            const half=span*(.5-.10*step);
            f.block(mid-half,mid+half,eave+.48*step,.48,-depth/2,depth+.75,tiles[(bay+step)%3]);
          }
        }
      }else{
        const [left,near,right,far]=bounds, size=1.2;
        for(let row=Math.floor(near/size);(row+.5)*size<far;row++){
          for(let col=Math.floor(left/size);(col+.5)*size<right;col++){
            const x=(col+.5)*size,z=(row+.5)*size;
            if(!inside([x,z],outline))continue;
            const distance=Math.min(...outline.map((p,i)=>edgeDistance(x,z,p,outline[(i+1)%outline.length])));
            if(distance<size*Math.SQRT1_2)continue;
            const steps=Math.min(pavilion ? 5 : 4,Math.floor(distance/size));
            const tint=tiles[Math.abs((Math.imul(row,61)^Math.imul(col,73))%3)];
            mesh.box(x,eave-.01,z,size,.28+steps*.49,size,tint,3);
          }
        }
      }
      if(tower)pixelClock(base);
    }

    function pixelClock(base) {
      const outline=[[364,784],[371,777],[378,784],[371,791]].map(mapPoint);
      const [cx,cz]=mapPoint([371,784]);
      const top=base+24;
      for(const [i,a] of outline.entries()){
        const f=face(a,outline[(i+1)%4]), mid=f.width/2;
        f.panel(0,f.width,base,24,0,0xa3573f);
        for(const u of [0,f.width-.52])f.block(u,u+.52,base,24,.08,.30,0xd4ac7c);
        for(let y=base+2.8;y<top-5;y+=3)f.panel(mid-1.07,mid+1.07,y,1.9,.06,0x456768);
        for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++){
          if(Math.abs(row)+Math.abs(col)>4)continue;
          const hand=col===0 && row>=0 || row===0 && col<0;
          const x=mid+(col-.5)*.57,y=top-3.7+(row-.5)*.57;
          f.panel(x,x+.57,y,.57,.095,hand ? 0x393d36 : 0xf7d889);
        }
        for(let step=0;step<3;step++){
          const inset=step*.77-.32;
          f.panel(inset,f.width-inset,top+step*.60,.60,-inset,0x534437);
        }
      }
      for(let step=0;step<3;step++){
        const scale=1.08-step*.19;
        roof(outline.map(([x,z])=>[cx+(x-cx)*scale,cz+(z-cz)*scale]),top+(step+1)*.60,0x745940);
      }
    }

    function foldedHall({center,quayY:floor,courtY}) {
      function vertex(x,z,h) {
        const [px,pz]=mapPoint([x,z]);
        return [px,floor+h,pz];
      }
      const rows=CampusPlan.foldedSections.map(([x,back,front,dx,rise,eave])=>[
        vertex(x,back,eave),vertex(x+dx,(back+front)/2,rise),vertex(x,front,eave),
      ]);
      // The curtain wall sits behind the blades. All adjoining bays share the
      // same inset corner, including the two short faces below the end gable.
      const insetPane=p=>[center[0]+(p[0]-center[0])*.975,p[1],center[1]+(p[2]-center[1])*.975];
      function glazing(a,b,entryY) {
        const f=face([a[0],a[2]],[b[0],b[2]]), sill=floor-.18;
        const p=insetPane(a),q=insetPane(b),g=face([p[0],p[2]],[q[0],q[2]]);
        mesh.quad([p[0],sill,p[2]],p,q,[q[0],sill,q[2]],0x405461,8);
        mesh.quad(a,p,q,b,0xc6c7bf,16,[0,-1,0]);
        const bays=Math.ceil(f.width/1.55);
        for (let j=0;j<bays;j++) {
          const t=j/bays;
          const u=t*f.width, cap=a[1]+(b[1]-a[1])*t;
          // A narrow foot opens into the deeper ivory blade visible against the glass.
          const fin=(h,tip,side)=>f.point(u+side*(tip ? .095 : .065),sill+(cap-sill)*h,
            tip ? .15+.38*h : .035);
          for (const side of [-1,1]) mesh.quad(fin(0,false,side),fin(1,false,side),fin(1,true,side),fin(0,true,side),0xe8e4d3,3);
          mesh.quad(fin(0,true,-1),fin(1,true,-1),fin(1,true,1),fin(0,true,1),0xf4efe1,3);
          const left=j*g.width/bays, right=(j+1)*g.width/bays;
          g.panel(left,right,floor+.10,2.95,.035,j%3===0 ? 0x706458 : 0x4c6363,24);
          g.block(left,left+.055,floor+.06,cap-floor-.14,.04,.075,0x6e706a,16);
          g.panel(left,right,floor+3.13,.45,.04,0x81786e,16);
          if (entryY!==undefined && j===Math.floor(bays/2)) glazedDoor(g,(left+right)/2,entryY+.09,right-left-.13,stone);
        }
        g.block(0,g.width,floor+3.1,.075,.09,.14,0x69747a,16);
        g.block(0,g.width,courtY-.18,.18,.09,.14,0x69747a,16);
        g.block(0,g.width,sill,.27,.16,.45,0xbeb8aa);
        // A thin folded fascia shades the glass. Its height follows each sloping eave.
        const fascia=(t,d,h)=>f.point(t*f.width,a[1]+(b[1]-a[1])*t+h,d);
        mesh.quad(fascia(0,0,0),fascia(1,0,0),fascia(1,.48,0),fascia(0,.48,0),0xe4e8e5,17,[0,1,0]);
        mesh.quad(fascia(0,.48,-.24),fascia(0,.48,0),fascia(1,.48,0),fascia(1,.48,-.24),0xc4cdd0,16);
        mesh.quad(fascia(0,0,-.24),fascia(0,.48,-.24),fascia(1,.48,-.24),fascia(1,0,-.24),0x788387,16,[0,-1,0]);
        // Rounded haunches join the outer column to the canopy at each fold.
        for (const end of [0,1]) {
          const span=1.3/f.width;
          const knee=(t,upper)=>fascia(end+(1-2*end)*span*(1-Math.cos(t)),.44,
            upper ? -.18 : -.22-1.32*(1-Math.sin(t)));
          for (let j=0;j<8;j++) {
            const p=j*Math.PI/16, q=(j+1)*Math.PI/16;
            mesh.quad(knee(p,false),knee(p,true),knee(q,true),knee(q,false),0xeae6d9,3);
          }
        }
      }
      for (let i=1;i<rows.length;i++) {
        const [a,r,b]=rows[i-1], [c,s,d]=rows[i];
        mesh.tri(a,r,c,0xe3e6e4,17);
        mesh.tri(r,b,d,0xe9ecea,17);
        mesh.tri(r,d,s,0xe4e8e7,17);
        // At 00:53 the two triangular roof lights divide along a central bar.
        // Cut their openings into the sloping face so adjacent surfaces share edges.
        if (i===2 || i===4) {
          const along=(p,t)=>r.map((v,k)=>v+(p[k]-v)*t);
          const p=along(s,.52), q=along(c,.34), center=r.map((v,k)=>(v+p[k]+q[k])/3);
          mesh.quad(p,s,c,q,0xdde2e3,17);
          const rim=[r,p,q], pane=rim.map(v=>v.map((n,k)=>n*.92+center[k]*.08-(k===1 ? .12 : 0)));
          for (let j=0;j<3;j++) {
            const next=(j+1)%3;
            mesh.quad(rim[j],rim[next],pane[next],pane[j],0xa8b2b7,16);
          }
          mesh.tri(...pane,0x818f98,8);
          const mid=pane[1].map((v,k)=>(v+pane[2][k])/2);
          mesh.beam(pane[0],mid,.045,0xbdc6ca,4,1,16);
        } else mesh.tri(r,s,c,0xdde2e3,17);
        glazing(a,c);
        glazing(d,b,i===3 ? floor : undefined);
      }
      const [townBack,townRidge,townFront]=rows[0];
      glazing(townFront,townRidge);
      glazing(townRidge,townBack,courtY);
      const [tipBack,tipRidge,tipFront]=rows.at(-1);
      glazing(tipBack,tipRidge);
      glazing(tipRidge,tipFront);
    }

    function kongqiaoStation({outline,bounds:[left,back,right,front]},platformEdge,floor,ceiling) {
      const x=(left+right)/2, z=(back+front)/2, width=right-left, depth=front-back;
      const bays=11, span=width/bays, limestone=0xe6d8bf, reveals=0xcdbda4;
      mesh.box(x,floor-.75,(back+platformEdge)/2,width,.75,platformEdge-back,0xd9cbb1,6);
      mesh.box(x,floor+.005,platformEdge-.28,width,.02,.14,0xc3a66b,3);
      mesh.box(x,1,back+.07,width,ceiling-1,.18,0xc7b99f,3);
      mesh.box(x,.06,front-.30,width,floor-.06,.60,limestone,3);
      mesh.box(x,ceiling,z,width+.36,.34,depth+.36,chalk,3);

      // Two faces and a curved reveal give each arch depth from the platform and lake.
      function arch(f,u,v,spring,rise,thickness,moulded=false) {
        for (const d of [0,-thickness]) archSpandrel(f,u,v,spring,rise,ceiling,d,limestone);
        const rim=(i,d)=>f.point((u+v)/2-(v-u)*.5*Math.cos(Math.PI*i/10),
          spring+rise*Math.sin(Math.PI*i/10),d);
        for (let i=0;i<10;i++) mesh.quad(rim(i,0),rim(i+1,0),rim(i+1,-thickness),rim(i,-thickness),reveals,3);
        if (moulded) {
          const mid=(u+v)/2;
          const ring=(i,r,d)=>f.point(mid-((v-u)/2+r)*Math.cos(Math.PI*i/10),
            spring+(rise+r)*Math.sin(Math.PI*i/10),d);
          for (let i=0;i<10;i++) {
            mesh.quad(ring(i,0,.09),ring(i,.12,.09),ring(i+1,.12,.09),ring(i+1,0,.09),chalk,3);
            mesh.quad(ring(i,.12,.09),ring(i,.12,0),ring(i+1,.12,0),ring(i+1,.12,.09),reveals,3);
          }
        }
      }
      const facade=face(outline[2],outline[3]);
      for (let i=0;i<=bays;i++) {
        const pier=i*span, half=.46;
        const l=Math.max(0,pier-half), r=Math.min(width,pier+half);
        facade.block(l,r,floor,ceiling-floor,-.30,.60,limestone);
        facade.block(l-.08,r+.08,floor+1.79,.17,-.25,.74,chalk);
        facade.block(l+.12,r-.12,floor+.08,.08,.02,.12,0xffcf91,7);
        if (i===bays) break;
        arch(facade,pier+half,pier+span-half,floor+1.90,2.87,.60,true);
        const lampX=right-pier-span/2;
        mesh.ellipsoid(lampX,ceiling-.12,z,1.05,.15,.66,0xffe4ac,7,16,5);
      }
      // The transverse ribs end high enough for the cars' roof equipment.
      for (let i=0;i<=bays;i++) {
        const ribX=left+.16+i*(width-.32)/bays;
        const rib=face([ribX,back],[ribX,front]);
        arch(rib,0,depth,i===0 || i===bays ? floor+2.6 : ceiling-1.5,
          i===0 || i===bays ? 2.40 : 1.32,.22);
      }

      const glassBase=ceiling+.34, glassHeight=3.5;
      for (const [i,a] of outline.entries()) {
        const f=face(a,outline[(i+1)%4]), panels=Math.ceil(f.width/2.75);
        if (i!==2) f.panel(0,f.width,glassBase,glassHeight,0,0x52717a,8);
        for (let j=0;j<panels;j++) {
          const u=j*f.width/panels;
          f.block(u,u+.065,glassBase,glassHeight,.04,.09,0x526066);
        }
        f.panel(0,f.width,glassBase+3.15,.055,.06,bronze);
      }
      // Looking through the lake-facing glazing at 00:08, the seating is
      // silhouetted against a second line of windows deeper in the gallery.
      const innerZ=front-3.4;
      mesh.box(x,glassBase,innerZ,width,glassHeight,.14,0xa4b6af,8);
      mesh.box(x,glassBase,front-1.68,width,.075,3.32,0xcbbca2,6);
      for (let i=0;i<bays;i++) {
        const mid=left+(i+.5)*span;
        mesh.box(mid-span*.48,glassBase,innerZ+.12,.23,glassHeight,.28,stone,3);
        mesh.box(mid,glassBase+glassHeight-.08,front-1.8,span*.78,.045,.19,0xffdbad,7);
        mesh.box(mid-.45,glassBase+.10,front-1.18,2.15,.31,.63,0x90755e,3);
        mesh.box(mid-.45,glassBase+.41,front-1.19,2.25,.17,.73,0x849e88,3);
        mesh.box(mid-.45,glassBase+.56,front-1.46,2.25,.43,.16,0x93a88e,3);
        if (i%2===0) {
          mesh.box(mid+1.7,glassBase+.08,front-1.8,.65,.52,.65,0xc1aa8e,3);
          mesh.beam([mid+1.7,glassBase+.60,front-1.8],[mid+1.7,glassBase+1.64,front-1.8],.055,bronze,5);
          mesh.ellipsoid(mid+1.7,glassBase+1.77,front-1.8,.55,.58,.48,0x698561,5,7,4);
        }
      }
      facade.block(0,width,ceiling+.05,.16,.13,.50,0x675f58);
      mesh.box(x,glassBase+glassHeight,z,width+.72,.25,depth+.72,stone,3);
      // At 00:15 the front of the terrace has a pale axial rectangle with
      // narrow planted strips to either side, directly above the lake gallery.
      const terrace=glassBase+glassHeight+.25;
      for(const side of [-1,1]){
        const run=width*.355, mx=x+side*width*.283;
        mesh.box(mx,terrace,z,run,.18,depth*.60,0xa59e84,20);
        mesh.box(mx,terrace+.18,z,run-.50,.055,depth*.60-.50,0x818453,1);
        for(let i=0;i<8;i++){
          const bx=mx+(i/7-.5)*(run-3.2);
          mesh.ellipsoid(bx,terrace+.49,z+(i%3-1)*.49,1.07,.48,.80,
            [0x7a824e,0x986d47,0x6b7948][i%3],5,7,4);
        }
      }
      const lantern=width*.162;
      mesh.box(x,terrace,z,lantern,.32,depth*.72,0xd0ccbd,20);
      mesh.box(x,terrace+.32,z,lantern-.40,.07,depth*.72-.40,0xa3bbc0,8);
      for(let bay=-2;bay<=2;bay++) mesh.box(x+bay*lantern/5,terrace+.39,z,.065,.06,depth*.72-.30,0xcecdc2,16);

      // Double-sided hanging sign, with the station name drawn as four small glyphs.
      const glyphs=[
        [[[0,1],[.46,0],[.92,1]],[[.2,.64],[.73,.64]]],
        [[[0,.12],[.46,.1],[.25,.36],[.25,.88],[.13,.97]],[[0,.58],[.51,.48]],[[.60,.04],[.60,.85],[.68,.93],[.91,.92],[.96,.77]]],
        [[[.02,.30],[.39,.30]],[[.22,.05],[.22,.97]],[[.2,.34],[.03,.70]],[[.24,.39],[.39,.59]],[[.44,.2],[.87,.08]],[[.40,.32],[.94,.32]],[[.68,.17],[.60,.40],[.39,.60]],[[.67,.36],[.94,.58]],[[.51,.58],[.51,.79],[.43,.95]],[[.81,.57],[.81,.96]]],
        [[[.20,.08],[.24,.19]],[[.02,.26],[.46,.26]],[[.10,.39],[.17,.65]],[[.38,.37],[.28,.72]],[[.01,.81],[.47,.70]],[[.65,.06],[.65,.51]],[[.65,.24],[.96,.24]],[[.52,.52],[.93,.52],[.93,.93],[.52,.93],[.52,.52]]]
      ];
      for (const signX of [left+2.5*span,right-2.5*span]) {
        const signZ=(back+platformEdge)/2, bottom=ceiling-2.10;
        mesh.box(signX,bottom,signZ,.12,.83,3.25,0x303740,3);
        for (const side of [-1,1]) {
          mesh.beam([signX,bottom+.83,signZ+side*1.4],[signX,ceiling,signZ+side*1.4],.033,bronze,5);
          glyphs.forEach((strokes,j)=>{
            const p=([u,v])=>[signX+side*.073,bottom+.66-v*.47,signZ+side*(1.30-j*.70-u*.52)];
            for (const stroke of strokes) for (let k=1;k<stroke.length;k++)
              mesh.beam(p(stroke[k-1]),p(stroke[k]),.022,0xffebcd,4);
          });
        }
      }
    }

    function hexagonalHall({outline,center:[cx,cz]}) {
      const base=Math.max(...outline.map(p=>ground(...p))), cap=base+9.1;
      for (const [i,a] of outline.entries()) {
        const f=face(a,outline[(i+1)%outline.length]), w=f.width;
        f.panel(0,w,base-.4,9.5,-.50,0xe8e2d6);
        for (let j=0;j<4;j++) {
          const u=(j+.24)*w/4, v=(j+.76)*w/4;
          f.block(j*w/4,u,base-.4,9.5,-.19,.58,0xe8e2d6);
          f.block(v,(j+1)*w/4,base-.4,9.5,-.19,.58,0xe8e2d6);
          f.block(u,v,base-.4,.75,-.19,.58,0xd7cdbc);
          f.block(u,v,base+8,1.1,-.19,.58,0xe8e2d6);
          f.panel(u,v,base+.35,7.65,-.39,0x493f3d,8);
          f.panel((u+v)/2-.045,(u+v)/2+.045,base+.35,7.65,-.32,bronze,16);
          for(const y of [2.8,5.35]) f.panel(u,v,base+y,.085,-.31,bronze,16);
        }
        f.block(-.12,w+.12,cap-.25,.38,.12,.55,0xf3ede3);
      }
      roof(outline,cap+.12,0xc6c9c8,null,17);
      // The local flyover at 01:39 shows concentric hexagonal upstands and a
      // faceted, gridded lantern. Three white ridges connect it to the eaves.
      const ring=(scale,h)=>outline.map(([x,z])=>[cx+(x-cx)*scale,cap+h,cz+(z-cz)*scale]);
      const apron=ring(.65,1.05), foot=ring(.435,1.66), crown=ring(.21,3.34);
      const outer=ring(1,.71), lip=ring(.966,.71), gutter=ring(.966,.12);
      const lerp=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
      for (let i=0;i<6;i++) {
        const j=(i+1)%6;
        const parapet=face(outline[i],outline[j]);
        parapet.panel(0,parapet.width,cap+.11,.60,0,0xeae5de);
        mesh.quad(outer[i],lip[i],lip[j],outer[j],0xf1eee8,17,[0,1,0]);
        mesh.quad(lip[i],gutter[i],gutter[j],lip[j],0x969fa0,16);
        // Six sloping pans lead up to the lantern. Their folded returns and
        // raised drainage spines are visible in the 01:39 shot from above.
        const atApron=apron[i].map((v,k)=>k===1 ? v-.28 : v);
        const nextApron=apron[j].map((v,k)=>k===1 ? v-.28 : v);
        mesh.quad(gutter[i],atApron,nextApron,gutter[j],0xcfd2ce,17);
        mesh.quad(apron[i],foot[i],foot[j],apron[j],0xe3e3da,17);
        mesh.quad(apron[i].map((v,k)=>k===1 ? cap+.12 : v),apron[i],apron[j],apron[j].map((v,k)=>k===1 ? cap+.12 : v),0xc6c9c7,3);
        mesh.quad(foot[i],crown[i],crown[j],foot[j],0x758b9a,8);
        mesh.tri(crown[i],[cx,cap+3.61,cz],crown[j],0x8094a2,8);
        for (let bar=0;bar<8;bar++) mesh.beam(lerp(foot[i],foot[j],bar/8),lerp(crown[i],crown[j],bar/8),.039,0xacc0c3,4,1,16);
        mesh.beam(crown[i],[cx,cap+3.63,cz],.05,0xb9c6c6,4,1,16);
        for (const t of [0,.33,.67,1]) mesh.beam(lerp(foot[i],crown[i],t),lerp(foot[j],crown[j],t),.05,0xb2bfc5,4);
        if (i%2===0) {
          const outside=[(outline[i][0]+outline[j][0])/2,cap+.27,(outline[i][1]+outline[j][1])/2];
          const outerA=lerp(gutter[i],gutter[j],.483),outerB=lerp(gutter[i],gutter[j],.517);
          const innerA=lerp(foot[i],foot[j],.46),innerB=lerp(foot[i],foot[j],.54);
          const peak=outside.map((n,k)=>k===1?n+.30:n);
          const head=lerp(innerA,innerB,.5);head[1]+=.45;
          mesh.quad(outerA,innerA,head,peak,0xd8ddd9,17);
          mesh.quad(peak,head,innerB,outerB,0xdddcd2,17);
        }
      }
    }

    function exhibition({outline},{halfWidth,length,doorHalf,floor}) {
      const f=face(outline[0],outline[1]), half=f.width/2, depth=f.width*CampusPlan.hallDepth;
      const base=floor-.02, sill=base+.24, rise=half*.48;
      const doorLeft=half-doorHalf, doorRight=half+doorHalf, head=floor+2.65;
      const wallBase=base-.22;
      const curve=(t,s)=>{
        const u=half*(1+Math.cos(t)), back=-depth*Math.sin(t);
        const [x,,z]=f.point(u,0,back);
        const rearRise=ground(x,z)+.22-sill;
        return f.point(u,sill+rise*Math.sin(t)*Math.cos(s)+rearRise*Math.sin(s),back*Math.sin(s));
      };
      for (let i=0;i<24;i++) {
        const t=i*Math.PI/24, next=(i+1)*Math.PI/24;
        const rear=curve(t,Math.PI/2), end=curve(next,Math.PI/2);
        const skirt=p=>[p[0],p[1]-.48,p[2]];
        mesh.quad(rear,end,skirt(end),skirt(rear),0xd5d4cc);
        for (let j=0;j<12;j++) {
          const s=j*Math.PI/24, back=(j+1)*Math.PI/24;
          const a=curve(t,s), b=curve(t,back), c=curve(next,back), d=curve(next,s);
          if (i===0) mesh.tri(d,c,a,0xe6e7e5);
          else if (i===23) mesh.tri(d,b,a,0xe6e7e5);
          else mesh.quad(d,c,b,a,0xe6e7e5);
        }
        const u=half*(1+Math.cos(next)), v=half*(1+Math.cos(t));
        const h=rise*Math.sin(next), k=rise*Math.sin(t);
        const glazed=i>=4 && i<20;
        const topAt=x=>sill+h+(k-h)*(x-u)/(v-u);
        function facade(left,right,bottom) {
          if (right<=left) return;
          mesh.quad(f.point(left,bottom,0),f.point(left,topAt(left),0),f.point(right,topAt(right),0),f.point(right,bottom,0),
            glazed ? 0x4e6269 : 0xe5e5dd,glazed ? 8 : 3);
        }
        facade(u,Math.min(v,doorLeft),wallBase);
        facade(Math.max(u,doorLeft),Math.min(v,doorRight),head);
        facade(Math.max(u,doorRight),v,wallBase);
        if (glazed) {
          const mullionBase=u>=doorLeft && u<doorRight ? head : base;
          f.block(u,u+.11,mullionBase,sill+h-mullionBase,.06,.17,0xb4b5ac);
          for (let y=2.8;y<Math.min(h,k);y+=2.8) f.panel(u,v,sill+y,.08,.10,0x8f9998);
        }
        mesh.beam(curve(t,0),curve(next,0),.16,0xf6f3e8,5);
      }
      for (const jamb of [doorLeft,doorRight]) f.block(jamb-.055,jamb+.055,wallBase,head-wallBase,0,.28,bronze);
      f.block(doorLeft-.055,doorRight+.055,head,.12,0,.28,stone);
      const left=half-halfWidth,right=half+halfWidth;
      f.block(left-.10,right+.10,floor-.18,.18,-length/2,length,0xd6cec0,6);
      for (const wall of [left-.07,right+.07]) f.block(wall-.07,wall+.07,floor-.14,3.57,-length/2,length,0xe2ded6);
      f.block(left,right,floor-.14,3.57,-length-.08,.16,0x8b9d99);
      f.block(left,right,floor+3.4,.13,-length/2,length,0xe2ded6);
      // A row of warm panels lights the route to the game tiles.
      for (const run of [1.1,3.6]) f.block(half-1.35,half+1.35,floor+3.34,.06,-run,.22,0xffecc6,7);
    }

    function courtyardTower({outline,center:[cx,cz]},onRoof) {
      const base=Math.max(...outline.map(p=>ground(...p))), levels=[4.6,10.4,16.2,22,27.8,35.1];
      const inner=outline.map(([x,z])=>[cx+(x-cx)*.62,cz+(z-cz)*.62]);
      for (const [i,a] of outline.entries()) {
        const f=face(a,outline[(i+1)%4]), w=f.width;
        f.panel(0,w,base-.45,35.55,-.48,0x344b5b,8);
        // Glazed lobby and crown, with four paired storeys between the projecting slabs.
        for (const at of [0,w-1.25]) f.block(at,at+1.25,base,35.1,-.02,1.02,0xc65039);
        for (let j=1;j<8;j++) {
          const u=w*j/8;
          f.panel(u-.045,u+.045,base,35.1,-.38,0x9caaa9,16);
          // Deep red blades overlap in an oblique view, then reveal narrow
          // strips of glazing as the drone turns past the corner at 01:59.
          f.block(u-.54,u+.54,base+levels[0],levels[4]-levels[0],.06,1.10,0xcb523b);
        }
        for (const h of levels.slice(0,4)) f.panel(0,w,base+h+2.85,.19,-.35,0x788484,16);
        for (let j=0;j<8;j++) {
          const u=w*(j+.5)/8;
          f.panel(u-.032,u+.032,base+levels[4],levels[5]-levels[4],-.35,0x83949a,16);
        }
        for (const h of [30.2,32.9]) f.panel(1.25,w-1.25,base+h,.067,-.34,0x8d9da0,16);
        for (const h of levels) f.block(-.65,w+.65,base+h-.23,.36,.16,1.44,0xf2e9db);
        glazedDoor(f,w/2,base,2.6,stone);
        const b=outline[(i+1)%4], c=inner[(i+1)%4], d=inner[i], y=base+35.2;
        const at=(p,h)=>[p[0],h,p[1]];
        mesh.quad(at(a,y),at(d,y),at(c,y),at(b,y),0xe0dace,17,[0,1,0]);
        mesh.quad(at(d,y),at(d,y-1.9),at(c,y-1.9),at(c,y),0x62696b,16);
      }
      roof(outline,base+33.30,0xaaa9a1,null,17);
      mesh.box(cx,base+33.31,cz,2.6,.47,1.35,0x878a85);
      onRoof?.(outline,base+35.2,"tower");
    }

    function cloverWing({outline,center:[cx,cz],floors,height,cap},onRoof) {
      const base=Math.max(...outline.map(p=>ground(...p))), storey=height/floors, top=base+height;
      for (const [i,a] of outline.entries()) {
        const f=face(a,outline[(i+1)%outline.length]), w=f.width;
        f.panel(0,w,base-.4,top-base+.4,0,0xb74540);
        for (let k=0;k<floors;k++) {
          // The dark curved windows shift one bay between adjacent storeys.
          if ((i+2*k)%5>=3) continue;
          f.panel(0,w,base+k*storey+.34,storey-.64,.035,0x374e53,8);
          f.panel(0,.07,base+k*storey+.34,storey-.64,.08,0x555953);
        }
        const b=outline[(i+1)%outline.length];
        const lip=(p,k)=>[cx+(p[0]-cx)*k,top+.26,cz+(p[1]-cz)*k];
        f.panel(0,w,top-.14,.40,0,0xdbc5b9);
        mesh.quad(lip(a,1),lip(a,.96),lip(b,.96),lip(b,1),0xe5d9cc,3,[0,1,0]);
      }
      roof(outline,top+.06,cap);
      onRoof?.(outline,top+.26,"round");
      if (floors===4) {
        mesh.box(cx+1.6,top+.07,cz-1.1,4.8,.13,2.5,0x5a6670,3,-.73);
      } else if (floors===2) {
        mesh.box(cx-2,top+.07,cz,1.7,.37,1.25,0xd2cbc0,3,.20);
      }
    }

    function domeHall(hall,domeMesh=mesh) {
      const {cx,cz,west,east,north,south,edge,back,left,right,ramp,platformY:y,columns}=hall;
      const {courtY:upper,stair,upperWidth:w,upperDepth:d,doorHalf}=hall;
      const width=east-west, depth=south-north, soffit=upper-.45;
      const terracotta=0xc38b70, pale=0xe5dfd2;
      // The long platform shares its central bays with the open lower storey.
      mesh.box((left+right)/2,y-1.04,(edge+back)/2,right-left,1.04,back-edge,0xc5bdae,6);
      mesh.box(cx,y-1.04,(back+south)/2,width,1.04,south-back,0xcfc6b8,6);
      mesh.box((left+right)/2,y+.012,edge+.19,right-left,.025,.26,0xddbc78,3);
      for(const [lip,toe] of [[left,left-ramp],[right,right+ramp]]) {
        const at=(x,z)=>[x,x===lip ? y : ground(x,z)+.018,z];
        mesh.quad(at(lip,edge),at(lip,back),at(toe,back),at(toe,edge),0xcac3b6,6,[0,1,0]);
        for(const z of [edge,back])
          mesh.tri(at(lip,z),[lip,ground(lip,z),z],at(toe,z),0xb5a997,3);
      }
      for(const [x,z] of columns) {
        const foot=ground(x,z);
        mesh.box(x,foot,z,.44,soffit-foot,.44,pale,3);
        mesh.box(x,soffit-.18,z,.54,.18,.54,0xf0e7d6,3);
      }
      for(const [a,b] of hall.screens) {
        const mid=(a+b)/2, z=hall.screenZ;
        mesh.box(mid,y,z,b-a,soffit-y,.18,0x61868a,24);
        const bays=Math.ceil((b-a)/2.3);
        for(let i=0;i<=bays;i++) mesh.box(a+(b-a)*i/bays,y,z,.10,soffit-y,.25,pale,3);
        mesh.box(mid,y+2.54,z,b-a,.12,.28,pale,3);
      }
      // The copper slab is the upper floor. Leave a real opening over the station stair.
      const slab=(x0,x1,z0,z1)=>mesh.box((x0+x1)/2,soffit,(z0+z1)/2,x1-x0,.45,z1-z0,terracotta,3);
      const z0=stair.z-stair.half,z1=stair.z+stair.half;
      slab(west,east,north,z0);
      slab(west,east,z1,south);
      slab(west,stair.foot,z0,z1);
      slab(stair.head,east,z0,z1);
      const run=(stair.head-stair.foot)/stair.count;
      for(let i=0;i<stair.count;i++) {
        const top=hall.tread(i);
        mesh.box(stair.foot+(i+.5)*run,y-.15,stair.z,run,top-y+.15,stair.half*2,0xc9c1b4,6);
      }
      for(const z of [z0,z1]) {
        for(let i=0;i<=stair.count;i+=5) {
          const x=stair.foot+i*run, foot=hall.tread(i);
          mesh.beam([x,foot,z],[x,foot+.92,z],.045,bronze,6);
        }
        mesh.beam([stair.foot,y+.92,z],[stair.head,upper+.92,z],.065,bronze,6);
        // Guard the upper stairwell.
        mesh.box((stair.foot+stair.head)/2,upper,z,stair.head-stair.foot,.98,.08,0x778d91,24);
      }
      mesh.box(stair.foot,upper,stair.z,.08,.98,2*stair.half,0x778d91,24);
      const outer=cx+w/2;
      for(const side of [-1,1]) {
        mesh.box(cx,upper,cz+side*d/2,w,3.32,.16,0x405863,8);
        const z=stair.z+side*doorHalf;
        const far=cz+side*d/2;
        mesh.box(outer,upper,(z+far)/2,.16,3.32,Math.abs(z-far),0x405863,8);
      }
      mesh.box(cx-w/2,upper,cz,.16,3.32,d,0x405863,8);
      mesh.box(outer,upper+3.04,stair.z,.20,.28,doorHalf*2,pale,3);
      for(const side of [-1,1]) {
        for(let i=0;i<=13;i++) mesh.box(cx+w*(i/13-.5),upper,cz+side*d/2,.17,3.32,.32,pale,3);
        for(let i=0;i<=10;i++) {
          const z=cz+d*(i/10-.5);
          if(side<0 || Math.abs(z-stair.z)>doorHalf)
            mesh.box(cx+side*w/2,upper,z,.32,3.32,.17,pale,3);
        }
      }
      mesh.box(cx,upper+3.32,cz,w+.80,.32,d+.80,terracotta,3);
      mesh.box(cx,upper+3.64,cz,w-.64,.06,d-.64,0xa5aaa8,3);
      const spring=upper+3.70, r=d*.39, rise=r*.53;
      const point=(t,a)=>[cx+r*Math.cos(t)*Math.cos(a),spring+rise*Math.sin(t),cz+r*Math.cos(t)*Math.sin(a)];
      for(let i=0;i<32;i++) for(let j=0;j<8;j++) {
        const t=j*Math.PI/16,next=(j+1)*Math.PI/16,a=i*Math.PI/16,b=(i+1)*Math.PI/16;
        if(j===7) domeMesh.tri(point(t,a),point(next,a),point(t,b),0x7bb8cd,24);
        else domeMesh.quad(point(t,a),point(next,a),point(next,b),point(t,b),0x7bb8cd,24);
        domeMesh.beam(point(t,a),point(next,a),.038,0xbfd3d5,5);
        if(j%2===0) domeMesh.beam(point(t,a),point(t,b),j===0 ? .13 : .035,0xc2d3d2,5);
      }
      // Hang the marker across the platform sightline so it reads in both directions.
      const signZ=edge+1.45;
      mesh.box(cx,soffit-1.7,signZ,.14,.81,2.15,0x32535a,3);
      for(const offset of [-.78,.78]) mesh.box(cx,soffit-.89,signZ+offset,.055,.89,.055,bronze,3);
      for(const side of [-1,1]) {
        for(const z of [-.16,.16]) mesh.box(cx+side*.076,soffit-1.56,signZ+z,.024,.51,.065,pale,3);
        mesh.box(cx+side*.076,soffit-1.34,signZ,.024,.068,.32,pale,3);
      }
    }

    // Both the roof and the low apron project beyond the continuously glazed wall.
    // The long tapered skylights run across the crown (01:02 and 02:27).
    function shell({shellPlan}) {
      const {rx,rz,cs,sn,taper,world,ring,terrace}=shellPlan;
      const eaveHeight=10.1, crownRise=5.9, tilt=.83;
      const crown=(u,v)=>{
        const chord=Math.sqrt(Math.max(0,1-v*v));
        return world(rx*u*chord*(1-taper*v),eaveHeight+crownRise*chord*Math.sqrt(Math.max(0,1-u*u))-tilt*v,rz*v);
      };
      const crownNormal=(u,v)=>{
        const chord=Math.sqrt(Math.max(0,1-v*v)), x=u*chord;
        const y=chord*Math.sqrt(Math.max(0,1-u*u));
        const nx=x/(rx*(1-taper*v)), ny=y/crownRise;
        const nz=(v+taper*x*x/(1-taper*v)+tilt*ny)/rz;
        const length=Math.hypot(nx,ny,nz);
        return [(cs*nx-sn*nz)/length,ny/length,(sn*nx+cs*nz)/length];
      };
      const slices=48, slots=11;
      const shoulder=[-1,-.997,-.986,-.965,-.935,-.894,-.842,-.781,-.71];
      const rows=x=>{
        const spread=.040*Math.max(0,1-(x/.94)**2);
        const points=[...shoulder];
        for (let k=0;k<slots;k++) {
          const v=(k-(slots-1)/2)*.116;
          points.push(v-spread,v+spread);
        }
        return points.concat(shoulder.map(v=>-v).reverse());
      };
      for (let i=0;i<slices;i++) {
        const u=-Math.cos(i*Math.PI/slices), next=-Math.cos((i+1)*Math.PI/slices);
        const left=rows(u), right=rows(next);
        for (let j=1;j<left.length;j++) {
          const slotEdge=j-shoulder.length;
          const skylight=slotEdge>=0 && slotEdge<2*slots && slotEdge%2===1;
          const a=crown(u,left[j-1]), b=crown(u,left[j]), c=crown(next,right[j]), d=crown(next,right[j-1]);
          const color=skylight ? 0x4b7182 : 0xf3f3ef, mat=skylight ? 8 : 25;
          // At either tip one triangle collapses; the other needs its own normal.
          const na=crownNormal(u,left[j-1]), nb=crownNormal(u,left[j]);
          const nc=crownNormal(next,right[j]), nd=crownNormal(next,right[j-1]);
          if (j<left.length-1) mesh.tri(a,b,c,color,mat,[na,nb,nc]);
          if (j>1) mesh.tri(a,c,d,color,mat,[na,nc,nd]);
        }
      }
      const rightEdge=[...new Set(rows(1))].map(Math.asin);
      const rim=rightEdge.concat(rightEdge.slice(1,-1).reverse().map(a=>Math.PI-a));
      const doorArc=Math.asin(shellPlan.doorHalf/(rx*(1+taper)*shellPlan.doorScale));
      rim.push(-Math.PI/2+doorArc,1.5*Math.PI-doorArc);
      rim.sort((a,b)=>a-b);
      for (const [i,a] of rim.entries()) {
        const b=rim[(i+1)%rim.length];
        const eave=t=>eaveHeight-tilt*Math.sin(t);
        const strip=(lower,upper,color,mat=3)=>mesh.quad(lower(a),upper(a),upper(b),lower(b),color,mat);
        strip(t=>ring(t,.98,.66-shellPlan.apronY),t=>ring(t,.98,.35),0x737a76);
        strip(t=>ring(t,.98,.35),t=>terrace(t,.39),0x939591);
        strip(t=>terrace(t,.39),t=>terrace(t,.46),0xb0b1ac);
        strip(t=>terrace(t,.46),t=>terrace(t,.66),0xe5e4dc);
        mesh.tri(world(0,.66,0),terrace(b,.66),terrace(a,.66),0xe8e4da,3,[0,1,0]);
        const sill=.68;
        const pane=(t,f)=>ring(t,.79+.11*f,sill+(eave(t)-.40-sill)*f);
        // The sorted rim starts at the door centre and wraps back to it.
        const opening=a< -Math.PI/2+doorArc || a>=1.5*Math.PI-doorArc;
        if(opening) {
          const atHeight=(t,y)=>pane(t,(y-sill)/(eave(t)-.40-sill));
          strip(t=>pane(t,0),t=>atHeight(t,shellPlan.doorSill),0x336c72,24);
          strip(t=>atHeight(t,shellPlan.doorSill+3.08),t=>pane(t,1),0x497e89,24);
        } else {
          strip(t=>pane(t,0),t=>pane(t,.67),0x336c72,24);
          strip(t=>pane(t,.67),t=>pane(t,.678),0x576c70,16);
          strip(t=>pane(t,.678),t=>pane(t,1),0x497e89,24);
        }
        strip(t=>ring(t,.90,eave(t)-.40),t=>ring(t,1,eave(t)-.27),0xd4d7cd);
        strip(t=>ring(t,1,eave(t)-.27),t=>ring(t,1.004,eave(t)-.09),0xf6f4ef,17);
        strip(t=>ring(t,1.004,eave(t)-.09),t=>ring(t,1,eave(t)),0xf2f0e7,17);
      }
      // The white blades wrap onto the apron and flare into the soffit.
      // Their inboard edge follows the inclined glass all the way up.
      for(let i=0;i<64;i++){
        const a=2*Math.PI*i/64, head=eaveHeight-tilt*Math.sin(a)-.39;
        if(Math.abs(a-1.5*Math.PI)<doorArc) continue;
        const sections=[[.68,.888],[.84,.852],[1.08,.826],[1.40,.816],
          [head-.95,.906],[head-.47,.928],[head-.19,.951],[head,.982]];
        let previous;
        for (const [y,outer] of sections) {
          const inner=.79+.11*(y-.68)/(head-.68)-.004;
          const corners=[ring(a-.0048,inner,y),ring(a-.0048,outer,y),
            ring(a+.0048,outer,y),ring(a+.0048,inner,y)];
          if (previous) for (let side=0;side<3;side++) {
            mesh.quad(previous[side],corners[side],corners[side+1],previous[side+1],
              side===1 ? 0xf4f2ea : 0xd8dedb,17);
          }
          previous=corners;
        }
      }
      const door=shellPlan.entry, w=shellPlan.doorHalf, sill=shellPlan.doorSill, head=sill+3.08;
      mesh.quad(door(-w,.12),door(-w,2.3),door(w,2.3),door(w,.12),0xd6cfc1,6,[0,1,0]);
      for(const u of [-w,w])
        mesh.quad(door(u,-.52),door(u,-.52,head),door(u,2.3,head),door(u,2.3),0xb8c6c6,3);
      mesh.quad(door(-w,2.3),door(-w,2.3,head),door(w,2.3,head),door(w,2.3),0x426977,8);
      mesh.quad(door(-w,-.52,head),door(w,-.52,head),door(w,2.3,head),door(-w,2.3,head),0xd6dedb,3);
    }

    function watersideHall(layout) {
      const {halfLength:l,halfWidth:w,point,y,shore}=layout;
      const wood=0xaa6950, edge=0xede7dc;
      function slab(u,v,length,width,bottom,height,color,radius=.9) {
        const loop=[];
        for (const [i,[sx,sz]] of [[1,1],[-1,1],[-1,-1],[1,-1]].entries()) {
          for (let j=0;j<=4;j++) {
            const a=(i+j/4)*Math.PI/2;
            loop.push(point(u+sx*(length-radius)+radius*Math.cos(a),v+sz*(width-radius)+radius*Math.sin(a),bottom));
          }
        }
        for (const [i,p] of loop.entries()) {
          const q=loop[(i+1)%loop.length], a=[p[0],bottom+height,p[2]], b=[q[0],bottom+height,q[2]];
          mesh.quad(p,a,b,q,color,3);
          mesh.tri(point(u,v,bottom+height),b,a,color,3,[0,1,0]);
        }
      }
      slab(0,0,l,w,.13,y-.13,edge);
      slab(0,0,l-.13,w-.13,y,.08,wood);
      // A short gangway meets the low timber deck on its shore side.
      mesh.quad(point(-1.32,-w,y+.08),point(1.32,-w,y+.08),point(1.32,-shore,y+.08),point(-1.32,-shore,y+.08),0xd1c7b8,6,[0,1,0]);
      slab(-l*.09,0,l*.71,w*.61,y+.08,2.0,0x598480);
      slab(-l*.06,0,l*.84,w*.82,y+2.08,.31,edge);
      slab(-l*.06,0,l*.83,w*.80,y+2.39,.08,wood);
      slab(-l*.15,0,l*.58,w*.58,y+2.47,1.84,0x526c69);
      slab(-l*.14,0,l*.67,w*.75,y+4.31,.36,edge);
      slab(-l*.14,0,l*.61,w*.62,y+4.67,.09,0x829355);
      const along=point(1,0,0), origin=point(0,0,0), yaw=Math.atan2(along[2]-origin[2],along[0]-origin[0]);
      const box=(u,v,h,length,height,width,color)=>{
        const [x,,z]=point(u,v,h);
        mesh.box(x,h,z,length,height,width,color,3,yaw);
      };
      for (let j=-4;j<=4;j++) {
        for (const s of [-1,1]) box(l*(j*.14-.08),s*w*.615,y+.08,.095,2,.08,bronze);
      }
      box(-l*.11,w*.585,y+2.47,l*.5,1.84,.20,0xad5442);
      // Paved ends and a table interrupt the planted roof in the overhead close-up.
      for (const u of [-.64,.34]) box(l*u,0,y+4.76,l*.14,.045,w*1.04,0xc8c5b9);
      box(-l*.14,0,y+4.76,.28,.40,.28,bronze);
      box(-l*.14,0,y+5.16,1.35,.09,.81,wood);
      for (const [u,v] of [[-.62,-.32],[-.42,.36],[-.04,-.38],[.29,.34]]) {
        const [x,h,z]=point(l*u,w*v,y+4.76);
        mesh.beam([x,h,z],[x,h+1.15,z],.075,0x715d46,5);
        mesh.ellipsoid(x,h+1.3,z,.66,.81,.68,0x718348,1);
      }
    }
    return {face,hillBlock,cityBlock,shoreLobby,ribbonOffice,waterHouse,forestHouse,pixelHouse,foldedHall,kongqiaoStation,hexagonalHall,exhibition,courtyardTower,cloverWing,shell,domeHall,watersideHall};
  }
  return {create,shellLayout,shellStation};
})();
