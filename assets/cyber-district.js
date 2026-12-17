"use strict";

const CyberDistrict=(()=>{
  const teal=0x0acce1, pink=0xec158e, ice=0x83fff4, brass=0xff8741;
  const steel=0x383f50, luminous=7, tau=2*Math.PI;
  // Single-line neon tubing. Coordinates run left to right, top to bottom on a 10-unit square.
  const glyphs={
    水:["50 58 49","04 34 26 08","85 66 54","54 76 99"],
    岸:["21 23 83 81","50 53","24 94","24 27 09","46 86","37 97","66 69"],
    核:["23 29","04 44","24 07","24 46","60 71","42 92","62 44 74","84 47","76 98","86 59"],
    心:["14 06","34 38 49 79 87","41 64","84 97"],
    重:["21 80","03 93","24 84 87 27 24","25 85","51 59","17 87","09 99"],
    工:["12 82","52 58","08 98"],
    科:["02 41","23 29","04 44","24 07","24 46","51 63","54 65","46 96","80 89"],
    技:["20 29 18","03 43","06 45","70 74","42 92","44 84 77 49","54 68 99"],
    云:["21 81","03 93","54 28 87","76 98"],
    港:["00 12","04 15","17 09","32 92","50 54","80 84","34 94","54 36","74 96","56 86 87 57 59 89 98"],
    光:["50 55","11 33","91 73","04 94","44 37 09","64 68 79 99 97"],
    电:["50 58 69 99 97","12 82 86 16 12","14 84"],
    园:["11 91 99 19 11","33 73","25 85","45 47 28","65 68 88"],
    区:["91 11 19 99","32 77","82 37"]
  };
  const buildings={
    C1:[0,0,"云港",pink,0], C2:[1,0,"科技园区",teal,1], C3:[1,0,"核心重工",brass,2],
    C4:[0,0,"光电",teal,3], C5:[1,0,"水岸核心",ice,4], C6:[0,0,"水岸",brass,5]
  };

  function neonLetter(mesh,char,size,color,point){
    for(const stroke of glyphs[char]){
      const points=stroke.split(" ").map(pair=>point(Number(pair[0])*size*.09,(9-Number(pair[1]))*size*.095));
      for(let i=1;i<points.length;i++)mesh.beam(points[i-1],points[i],size*.042,color,4,1,luminous);
    }
  }

  function rooftopSign(mesh,point,width,base,label,color){
    const size=Math.min(2.1,(width-1)/(label.length+1));
    const half=(size*label.length+.95)/2;
    const p=(x,y,depth)=>point(width/2-x,base+y,depth);
    mesh.quad(p(-half,0,.83),p(half,0,.83),p(half,size+.55,.83),p(-half,size+.55,.83),0x142334,20);
    mesh.quad(p(-half,.04,.86),p(half,.04,.86),p(half,.13,.86),p(-half,.13,.86),color,luminous);
    [...label].forEach((char,index)=>{
      const start=(index-label.length/2)*size+.07*size;
      neonLetter(mesh,char,size,color,(x,y)=>p(start+x,.27+y,.90));
    });
  }

  // Double-sided signs face pedestrians looking along the street.
  function bladeSign(mesh,{point,yaw},u,base,label,color){
    const [x,,z]=point(u,base,2.28),height=label.length*1.65+.84;
    mesh.box(x,base,z,.32,height,2.04,steel,20,yaw);
    for(const h of [.16,height-.16]){
      mesh.beam(point(u,base+h,0),point(u,base+h,1.3),.13,steel,5,1,16);
      mesh.beam(point(u,base+h,1.26),point(u,base+h,3.33),.075,color,4,1,luminous);
    }
    for(const side of [-1,1]){
      const p=(d,h)=>point(u+side*.22,base+h,2.28+side*d);
      [...label].forEach((char,i)=>neonLetter(mesh,char,1.55,color,(x,y)=>p(x-.63,height-1.9-i*1.65+y)));
      mesh.beam(p(.89,.1),p(.89,height-.1),.046,ice,4,1,luminous);
    }
  }

  function facade(a,b){
    const width=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const dx=(b[0]-a[0])/width,dz=(b[1]-a[1])/width;
    const point=(u,y,offset)=>[a[0]+dx*u+dz*offset,y,a[1]+dz*u-dx*offset];
    return {width,point,yaw:Math.atan2(dz,dx)};
  }

  // Split the first atlas bay between the original 云港 artwork (above)
  // and the fountain wing portrait (below).
  const portraitWidth=196, towerHeight=352, bayHeight=608;
  function waterfrontAtlas(city,portrait){
    const canvas=document.createElement("canvas");
    canvas.width=1536;canvas.height=1024;
    const ctx=canvas.getContext("2d");
    if(city)ctx.drawImage(city,0,0);
    ctx.fillStyle="#08162b";
    ctx.fillRect(0,416,256,bayHeight);
    if(city)ctx.drawImage(city,0,416,256,bayHeight,0,416,portraitWidth,towerHeight);
    if(portrait)ctx.drawImage(portrait,0,416+towerHeight,portraitWidth,bayHeight-towerHeight);
    return canvas;
  }

  // Square-ended channel letters, drawn on a 20-unit grid. Keep the front faces
  // separate from the metal returns so the sky shows between the strokes.
  const departmentStrokes={
    游:[[2,1,4,3],[1,7,3,9],[1,18,4,12],[8,1,9,4],[5,5,12,5],[7,5,7,11,6,15,4,19],
        [7,9,11,9,10,18,8,18],[15,1,12,7],[14,4,19,4],[13,8,19,8,16,11,16,18,14,18],[12,13,19,13]],
    戏:[[1,4,8,4,7,10,5,15,1,19],[1,8,9,16],[9,9,19,6],[12,1,13,10,15,16,18,19,19,15],[16,1,18,4],[18,10,14,15,9,19]],
    生:[[5,2,4,6,1,10],[4,6,18,6],[10,1,10,18],[4,12,17,12],[1,18,19,18]],
    态:[[2,5,18,5],[10,1,10,4,8,8,5,10,1,12],[11,5,14,9,19,11],[9,10,11,12],
        [4,14,1,19],[7,13,7,17,8,18,14,18,15,15],[10,13,12,15],[16,13,19,18]],
    开:[[2,3,18,3],[1,10,19,10],[7,3,7,11,6,15,3,19],[14,3,14,19]],
    发:[[4,2,2,6,19,6],[10,1,8,8,5,14,1,18],[15,1,18,4],[8,10,17,10,14,14,10,17,6,19],[8,10,11,14,15,17,19,19]],
    部:[[6,1,7,3],[1,4,12,4],[3,5,5,9],[10,5,8,9],[1,9,12,9],[3,19,3,13,10,13,10,18,3,18],
        [14,19,14,2,19,2,16,8,19,12,19,15,17,16,16,16]]
  };
  function departmentSign(mesh,{point,width,yaw},top,night){
    const title="游戏生态开发部",pitch=width*(night ? .86 : .74)/title.length,unit=pitch/24;
    const mid=width/2,span=pitch*title.length;
    const rail=(offset,y,w,h)=>mesh.box(...point(mid+offset,top+y,-.08),w,h,.23,steel,16,yaw);
    rail(0,.55,span,.13);
    for(let i=-3;i<=3;i++)rail(i*pitch,0,.10,.93);
    [...title].forEach((letter,index)=>{
      const at=(x,y,depth)=>point(mid+(3-index)*pitch+(10-x)*unit,top+.80+(20-y)*unit,depth);
      for(const path of departmentStrokes[letter]){
        for(let i=2;i<path.length;i+=2){
          const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y;
          const length=Math.hypot(dx,dy),u=dx/length,v=dy/length;
          const corner=(t,s,d)=>at(x+t*u-s*v,y+t*v+s*u,d);
          const corners=d=>[corner(-.72,-1,d),corner(length+.72,-1,d),corner(length+.72,1,d),corner(-.72,1,d)];
          const front=corners(.18),back=corners(-.08);
          mesh.quad(front[3],front[2],front[1],front[0],night ? 0x91faff : 0x17565e,night ? luminous : 3);
          mesh.quad(...back,steel,16);
          for(let j=0;j<4;j++){
            const k=(j+1)%4;
            mesh.quad(front[j],front[k],back[k],back[j],night ? 0x25768b : 0xd8bf8d,3);
          }
        }
      }
    });
  }

  // Cantilevered graphic light boxes, visible from the street as well as from above.
  function lightBox(mesh,face,u,top,height,width,color,poster,artwork="district"){
    const {point,yaw}=face,[x,,z]=point(u,top,1.12);
    mesh.box(x,top-height-.11,z,width+.22,height+.22,.42,steel,20,yaw);
    const rect=[[0,0],[1,0],[1,1],[0,1]];
    const corners=rect.map(([s,t])=>point(u+(.5-s)*width,top-t*height,1.35));
    const uv=rect.map(([s,t])=>{
      if(poster!==0)return [s,t,poster/5];
      // Inset both portraits at the shared seam to avoid bleeding with linear filtering.
      const row=artwork==="department" ? towerHeight+2+t*(bayHeight-towerHeight-2) : t*(towerHeight-2);
      return [s*(portraitWidth-2)/256,row/bayHeight,0];
    });
    for(const [a,b,c] of [[0,1,2],[0,2,3]])mesh.tri(corners[a],corners[b],corners[c],0,Lake3D.Mesh.cyberScreen,undefined,[uv[a],uv[b],uv[c]]);
    mesh.beam(corners[0],corners[1],.052,color,4,1,luminous);
  }

  function serviceDeck(mesh,face,top,number,color){
    const {point,width,yaw}=face;
    const span=Math.min(width*.62,11),tall=number===2?9.3:number===3?6.9:3.6;
    const [x,,z]=point(width/2,top,-3.55);
    mesh.box(x,top+.28,z,span,tall,5.9,0x47545c,20,yaw);
    for(const side of [-1,1]){
      const d=-3.55+side*3.02;
      for(let i=1;i<6;i++){
        const u=width/2-span/2+i*span/6;
        mesh.beam(point(u,top+.5,d),point(u,top+tall-.18,d),.14,0x737e83,4,1,16);
      }
      for(let i=0;i<3;i++){
        const y=top+tall-.34*i;
        mesh.beam(point((width-span)/2,y,d),point((width+span)/2,y,d),.082,i===1?color:0x80929b,5,1,i===1?luminous:16);
      }
    }
    for(const d of [-3.92,-3.23]){
      const a=point(width*.11,top+.78,d),b=point(width*.11,top+1.42,d),c=point((width-span)/2,top+1.42,d);
      mesh.beam(a,b,.17,0x657479,6,1,16);mesh.beam(b,c,.17,0x657479,6,1,16);
    }
    return top+tall+.33;
  }

  function skyline(mesh,lot,mapPoint,real){
    const [tower,signFace,label,color,poster]=buildings[lot.code];
    CampusPlan.cityWings[lot.code].forEach(([, , ,outline,height],index)=>{
      const wing=outline.map(mapPoint),top=(lot.quayY??lot.entryY)+height;
      for(let i=0;i<wing.length;i++){
        const face=facade(wing[i],wing[(i+1)%wing.length]),{width,point,yaw}=face;
        if(width<5)continue;
        const stroke=(a,b,r,c)=>mesh.beam(a,b,r,c,4,1,luminous);
        if(i%2===0 || index===tower)stroke(point(.22,top+.24,.35),point(width-.22,top+.24,.35),.10,color);
        if(index===tower || width>16){
          stroke(point(width-.3,top,.68),point(width-.3,top-height*.66,.68),.105,color);
          for(let j=0;j<3;j++){
            const y=top-height*.66-.45-j*.48;
            stroke(point(width-.74,y,.69),point(width-.22,y,.69),.075,j===0?ice:color);
          }
        }
        const courtFront=lot.code==="C1" && index===1 && i===0;
        if(courtFront){
          departmentSign(mesh,face,top,true);
          if(real)departmentSign(real,face,top,false);
          lightBox(mesh,face,width*.78,top-.68,7.65,2.5,teal,poster,"department");
        }else if(index===tower && (i===signFace || i===Math.floor(wing.length/2)) && width>7){
          rooftopSign(mesh,point,width,top+.33,label,color);
          const panelWidth=Math.min(width*.46,7.7,height*.34);
          lightBox(mesh,face,width*.61,top-.55,panelWidth*2.36,panelWidth,color,poster);
        }else if(width>12 && i%2===0){
          stroke(point(.38,top-.35,.65),point(.38,top-5.2,.65),.084,color);
          stroke(point(1.0,top-.35,.65),point(1.0,top-3.8,.65),.044,ice);
        }
        if(width>11 && (i===0 || i===2) && lot.code!=="C6"){
          const floor=top-height, shopWidth=Math.min(width*.55,12),u=width*.39;
          const [sx,,sz]=point(u,floor+4.2,1.05);
          mesh.box(sx,floor+4.2,sz,shopWidth,.43,2.35,0x434950,20,yaw);
          stroke(point(u-shopWidth*.47,floor+4.22,2.24),point(u+shopWidth*.47,floor+4.22,2.24),.075,color);
          if((i===0 && (lot.code==="C2" || lot.code==="C3")) || (i===2 && (lot.code==="C5" || lot.code==="C4"))){
            bladeSign(mesh,face,width*.16,floor+4.86,label.slice(0,2),index===tower?color:pink);
          }
          if(index!==tower && !courtFront)lightBox(mesh,face,width*.75,top+.16,5.6,2.35,color,(poster+2)%6);
        }
      }
      if(index!==tower)return;
      const face=facade(wing[0],wing[1]),{point,width}=face;
      const deck=serviceDeck(mesh,face,top,poster+1,color),[x,,z]=point(width*.43,deck,-3.62);
      // Paired cooling fans sit behind the parapet. Their collars read from the aerial tour.
      for(const u of [.47,.62]){
        const [fx,,fz]=point(width*u,deck,-4.15);
        mesh.box(fx,deck,fz,2.32,1.04,2.28,steel,20,face.yaw);
        mesh.ellipsoid(fx,deck+1.06,fz,.94,.14,.94,0x17232b,16,12,4);
        for(let j=0;j<6;j++){
          const a=j*tau/6;
          mesh.beam([fx+.2*Math.cos(a),deck+1.21,fz+.2*Math.sin(a)],
            [fx+.78*Math.cos(a+.36),deck+1.18,fz+.78*Math.sin(a+.36)],.08,0x84949c,4,1,16);
        }
      }
      mesh.box(x,deck,z,1.8,.9,1.8,steel,20);
      const tip=[x,deck+5.9,z];
      for(const offset of [-.68,.68])for(const side of [-.68,.68]){
        mesh.beam([x+offset,deck+.9,z+side],tip,.095,steel,5,.55,16);
      }
      mesh.beam(tip,[x,deck+7.5,z],.085,steel,5,.6,16);
      mesh.ellipsoid(x,deck+7.5,z,.16,.22,.16,0xff2d43,luminous,8,4);
    });
  }

  function koi(mesh,x,y,z){
    // Each vertex carries nose-to-tail position, circumferential UV and the skin/fin/eye region.
    const vertex=(s,h,d,u,v,region)=>({p:[x+s,y+h+s*.055,z+d+.018*s*s],tint:[u,v,region]});
    const tri=(a,b,c)=>mesh.tri(a.p,b.p,c.p,0,Lake3D.Mesh.holoKoi,undefined,[a.tint,b.tint,c.tint]);
    function ribbon(segments,point){
      for(let i=0;i<segments;i++){
        const a=point(i/segments,0),b=point((i+1)/segments,0),c=point((i+1)/segments,1),d=point(i/segments,1);
        tri(a,b,c);tri(a,c,d);
      }
    }
    const body=(t,v)=>{
      const a=tau*v,girth=Math.pow(Math.max(0,Math.sin(t*Math.PI)),.58)*(.32+1.17*t);
      return vertex(-4.4+10.0*t,1.67*girth*Math.sin(a),1.38*girth*Math.cos(a),t,v,0);
    };
    for(let j=0;j<24;j++)ribbon(22,(v,edge)=>body((j+edge)/24,v));
    // Broad forked caudal fin, long dorsal crest, and paired swept pectoral fins.
    for(const side of [-1,1]){
      ribbon(13,(t,edge)=>vertex(-4.0-edge*(1.35+2.38*Math.pow(t,.83)),side*(.18*t+edge*(.20+1.98*t)),
        edge*(.20+.46*t*t),.035*(1-edge),t,.48));
      ribbon(12,(t,edge)=>vertex(2.45-1.55*t-edge*(1.0+1.97*t),-.35-.44*t-edge*.57,
        side*(1.22+edge*2.2*Math.sin(t*Math.PI*.87)),.67-.25*edge,t,.48));
      const eye=(a,r)=>vertex(4.52+.18*r*Math.cos(a),.35+.17*r*Math.sin(a),side*(.94+.025*(1-r)),.89,.5,.98);
      for(let i=0;i<12;i++)tri(eye(0,0),eye(i*tau/12,1),eye((i+1)*tau/12,1));
      ribbon(9,(t,edge)=>vertex(5.05+t*.93,-.19-.40*t*t+edge*.055,side*(.47+t*.51),.94,t,.48));
    }
    ribbon(18,(t,edge)=>vertex(-2.95+5.98*t-.38*edge,
      1.60*Math.pow(Math.sin((.15+.58*t)*Math.PI),.72)*(.51+.70*t)
      +edge*(.18+.85*Math.sin(Math.PI*t)),.035*t,.15+.58*t,t,.48));
  }

  function projector(mesh,[x,z],base){
    for(const [radius,height,color] of [[3.7,.33,teal],[3.36,.31,pink],[2.1,3.85,teal]]){
      for(let i=0;i<48;i++){
        if(i%12===0)continue;
        const at=j=>[x+radius*Math.cos(tau*j/48),base+height,z+radius*Math.sin(tau*j/48)];
        mesh.beam(at(i),at(i+1),height>1?.031:.048,color,4,1,luminous);
      }
    }
    koi(mesh,x,base+7.2,z);
  }
  function skywalk(mesh,start,end,floor,color){
    const {width:length,point}=facade(start,end);
    const yaw=Math.atan2(end[1]-start[1],end[0]-start[0]);
    const [x,,z]=point(length/2,floor,0);
    for(const h of [0,2.64])mesh.box(x,floor+h,z,length,.29,3.08,steel,20,yaw);
    for(const side of [-1.37,1.37]){
      mesh.quad(point(0,floor+.28,side),point(length,floor+.28,side),point(length,floor+2.65,side),point(0,floor+2.65,side),0x376579,8);
      const bays=Math.ceil(length/3.3);
      for(let i=0;i<=bays;i++){
        const u=length*i/bays;
        mesh.beam(point(u,floor+.2,side*1.03),point(u,floor+2.7,side*1.03),.11,steel,4,1,16);
      }
      mesh.beam(point(0,floor+.19,side*1.13),point(length,floor+.19,side*1.13),.085,color,4,1,luminous);
      mesh.beam(point(0,floor+2.84,side*1.13),point(length,floor+2.84,side*1.13),.065,pink,4,1,luminous);
      for(let i=0;i<3;i++){
        const u=length/2+(i-1)*1.5;
        for(const sign of [-1,1])mesh.beam(point(u+sign*.53,floor+1.11,side*1.12),
          point(u,floor+1.83,side*1.12),.095,i===1?ice:color,4,1,luminous);
      }
    }
    for(let i=1;i<8;i++){
      const u=length*i/8;
      mesh.beam(point(u,floor-.02,-1.1),point(u,floor-.02,1.1),.068,i%2?color:pink,4,1,luminous);
    }
  }
  function shuttle(trim,glass){
    const mesh=new Lake3D.Mesh();
    const at=(u,h,d)=>[u,h,d];
    // Layered hull, sloped windscreen and two outrigger lift nacelles.
    const sections=[[-2.7,.67,.19],[-1.96,1.05,.59],[-.93,1.14,1.07],[.71,1.04,1.03],[2.26,.87,.55],[2.88,.66,.36]];
    for(let i=1;i<sections.length;i++){
      const [a,wa,ha]=sections[i-1],[b,wb,hb]=sections[i];
      const windshield=i===2 || i===4;
      mesh.quad(at(a,ha,-wa*.77),at(b,hb,-wb*.77),at(b,hb,wb*.77),at(a,ha,wa*.77),windshield?glass:0x70808a,windshield?luminous:16);
      for(const side of [-1,1]){
        mesh.quad(at(a,ha,wa*.77*side),at(b,hb,wb*.77*side),at(b,.15,wb*side),at(a,.15,wa*side),i===3?glass:0x52616d,i===3?luminous:16);
        mesh.quad(at(a,.15,wa*side),at(b,.15,wb*side),at(b,-.15,wb*.78*side),at(a,-.15,wa*.78*side),0x29353e,20);
      }
      mesh.quad(at(a,-.15,-wa*.78),at(b,-.15,-wb*.78),at(b,-.15,wb*.78),at(a,-.15,wa*.78),0x333e49,20);
    }
    for(const [u,w,h] of [sections[0],sections.at(-1)]){
      mesh.quad(at(u,h,-w*.77),at(u,h,w*.77),at(u,-.15,w*.78),at(u,-.15,-w*.78),steel,16);
    }
    mesh.box(2.88,.12,0,.05,.115,1.08,ice,luminous);
    mesh.box(-2.71,.02,0,.05,.14,1.08,0xff1149,luminous);
    for(const side of [-1,1]){
      mesh.box(-.30,-.04,side*1.18,2.54,.34,.43,0x59616a,16);
      mesh.beam(at(-1.55,.10,side*1.40),at(.82,.10,side*1.40),.09,trim,5,1,luminous);
      mesh.beam(at(2.32,.4,side*.86),at(2.85,.2,side*.53),.095,ice,5,1,luminous);
      mesh.beam(at(-2.4,-.16,side*.51),at(2.32,-.16,side*.46),.075,trim,5,1,luminous);
      mesh.beam(at(-2.57,.24,side*.51),at(-.93,1.07,side*.88),.052,trim,4,1,luminous);
      mesh.beam(at(-.93,1.07,side*.88),at(.71,1.03,side*.8),.052,trim,4,1,luminous);
      // Taper the exhaust to a dim point, keeping it visible from above and below.
      const nozzle=at(-1.62,.12,side*1.18), tip=at(-7.2,.12,side*1.18);
      mesh.beam(at(-1.54,.12,side*1.18),nozzle,.214,ice,8,1,luminous);
      const rim=a=>at(-1.65,.12+.17*Math.sin(a),side*1.18+.17*Math.cos(a));
      const light=[trim>>16,(trim>>8)&255,trim&255].map(v=>v/180);
      for(let j=0;j<6;j++)mesh.tri(rim(j*tau/6),rim((j+1)*tau/6),tip,0,luminous,undefined,[light,light,light.map(v=>v*.035)]);
    }
    return new Float32Array(mesh.data);
  }

  // Two straight runs joined by semicircles. Sample by distance so the shuttles
  // keep their speed and heading through both turns and across the loop seam.
  function airLane(mapPoint,start,end,edge,altitude,speedMps){
    const [x,z]=mapPoint(start),[ex,ez]=mapPoint(end),[rx,rz]=mapPoint(edge);
    const length=Math.hypot(ex-x,ez-z),radius=Math.hypot(rx-x,rz-z);
    const heading=Math.atan2(ez-z,ex-x),c=Math.cos(heading),s=Math.sin(heading);
    const half=length+Math.PI*radius,west=mapPoint([1034,760])[0];
    return (item,timeS,phase)=>{
      const lap=timeS*speedMps/(2*half)+phase;
      const distance=(lap-Math.floor(lap))*2*half;
      const returning=distance>=half;
      const along=returning ? distance-half : distance;
      const turn=Math.max(0,along-length)/radius;
      const u=Math.min(along,length)+radius*Math.sin(turn),v=-radius*Math.cos(turn);
      const dx=returning ? length-u : u,dz=returning ? -v : v;
      const p=item.position;
      p[0]=x+c*dx-s*dz;
      p[2]=z+s*dx+c*dz;
      // Climb above the central station before banking over the fountain.
      const t=Math.max(0,Math.min(1,(west-p[0])/65));
      p[1]=altitude+12*t*t*(3-2*t)+.55*Math.sin(timeS*1.3+phase*tau);
      item.yaw=heading+turn+(returning?Math.PI:0)+(speedMps<0?Math.PI:0);
    };
  }

  function airTraffic(mapPoint){
    const models={"cyber-cyan":shuttle(teal,0x021627),"cyber-magenta":shuttle(pink,0x210620),
      "cyber-gold":shuttle(brass,0x201008)};
    const types=Object.keys(models),items=[],flights=[];
    function fleet(count,route,offset){
      for(let i=0;i<count;i++){
        const phase=(i+offset+.13*Math.sin(i*2.37))/count;
        const item={model:types[items.length%types.length],id:"cyber-"+items.length,position:[0,0,0],yaw:0};
        items.push(item);
        flights.push(timeS=>route(item,timeS,phase));
      }
    }
    // The low lanes clear the glass skywalk. The express crosses both through
    // the gaps on either side of C5, above the roof plant and antennae.
    fleet(9,airLane(mapPoint,[1002,718],[1178,718],[1002,759],21,13),.24);
    fleet(9,airLane(mapPoint,[958,717],[1171,717],[958,763],27,-17),.53);
    fleet(5,airLane(mapPoint,[1069,725],[1069,781],[1115,725],43,19),.18);
    return {models,at(timeS){
      for(const fly of flights)fly(timeS);
      return items;
    }};
  }
  function waterfront(mesh,mapPoint,ground){
    for(let i=0;i<12;i++){
      const [x,z]=mapPoint([1014+i*16,689]),y=ground(x,z);
      mesh.box(x,y,z,.36,.45,.36,steel,20);
      mesh.beam([x,y+.4,z],[x,y+3.9,z],.095,0x606770,6,.72,16);
      mesh.beam([x,y+3.9,z],[x,y+4.30,z-.78],.088,0x65737a,6,1,16);
      mesh.box(x,y+4.18,z-.91,.23,.08,.76,i%4===1?ice:0xffb77b,luminous);
    }
    mesh.motion=airTraffic(mapPoint);
  }
  return {skyline,projector,skywalk,waterfront,waterfrontAtlas};
})();
