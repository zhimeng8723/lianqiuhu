const stationColor=0x089ab9;
const emissive=7, up=[0,1,0];

function paintTrail(mesh, campus, path, color) {
  for (let i=1;i<path.length;i++) {
    const [x,z]=path[i-1], [endX,endZ]=path[i];
    const length=Math.hypot(endX-x,endZ-z), dx=(endX-x)/length, dz=(endZ-z)/length;
    for (let meters=1.35;meters<length-.65;meters+=3.4) {
      const px=x+dx*meters+dz*.66, pz=z+dz*meters-dx*.66;
      const y=campus.surface(px,pz);
      if (y===null) continue;
      const near=campus.surface(px-dx*.32,pz-dz*.32,y), far=campus.surface(px+dx*.32,pz+dz*.32,y);
      if (near===null || far===null) continue;
      const lift=.038;
      const point=(side,along,height)=>[px-dz*side+dx*along,height+lift,pz+dx*side+dz*along];
      const width=.46;
      if (Math.abs(far-near)>.08) {
        // Short strips sit on the individual treads without spanning risers.
        const treadWidth=.31, treadDepth=.055;
        mesh.quad(point(-treadWidth,-treadDepth,y),point(treadWidth,-treadDepth,y),
          point(treadWidth,treadDepth,y),point(-treadWidth,treadDepth,y),color,emissive,up);
      } else {
        const tail=(side)=>point(side,-.34,near), tip=point(0,.36,far), notch=point(0,.11,far);
        mesh.quad(tail(-width),notch,tip,point(-width,-.095,near),color,emissive,up);
        mesh.quad(notch,tail(width),point(width,-.095,near),tip,color,emissive,up);
      }
    }
  }
}

function markDoor(mesh, campus, [entry,door]) {
  const length=campus.distance(entry,door), dx=(door[0]-entry[0])/length, dz=(door[1]-entry[1])/length;
  const [x,z]=[door[0]-dx*.22,door[1]-dz*.22], y=campus.surface(x,z);
  const point=(side,height)=>[x+dz*side,y+height,z-dx*side];
  for (const side of [-1.92,1.92]) {
    mesh.beam(point(side,.22),point(side,2.72),.047,stationColor,4,1,emissive);
    const outer=side*1.10;
    mesh.beam(point(outer,.54),point(outer,2.43),.020,0x27a8d7,4,1,emissive);
    for (const height of [.54,2.43]) {
      mesh.beam(point(side,height),point(outer,height),.023,0x9fffe8,4,1,emissive);
    }
    for(let i=0;i<7;i++){
      const h=.38+i*.32;
      mesh.beam(point(outer,h),point(outer+Math.sign(side)*(i%3===0 ? .29 : .13),h),.019,stationColor,4,1,emissive);
    }
  }
  mesh.beam(point(-1.92,2.72),point(1.92,2.72),.047,stationColor,4,1,emissive);
}

export function addWelcomeMarks(marks, trails, campus) {
  const {toPlatform}=campus.welcomeRoute;
  markDoor(marks,campus,toPlatform);
}

export function letterSign(mesh, ink, words, x, y, height, color) {
  if (!ink) return;
  const {width,height:rows}=ink.canvas;
  ink.clearRect(0,0,width,rows);
  ink.font='bold 38px "Microsoft YaHei", "PingFang SC", sans-serif';
  ink.textAlign="center";
  ink.textBaseline="middle";
  ink.fillStyle="#fff";
  ink.fillText(words,width/2,rows/2);
  const pixels=ink.getImageData(0,0,width,rows).data, scale=height/rows;
  const point=(column,row)=>[x+(column-width/2)*scale,y+(rows/2-row)*scale,.089];
  for (let row=0;row<rows;row++) {
    const filled=column=>pixels[(row*width+column)*4+3]>=112;
    for (let column=0;column<width;) {
      if (!filled(column)) { column++; continue; }
      const start=column++;
      while (column<width && filled(column)) column++;
      mesh.quad(point(start,row+1),point(column,row+1),point(column,row),point(start,row),color,emissive);
    }
  }
}

function stationSign(mesh, ink, claimed) {
  const trim=claimed ? 0xff961b : 0x1397ac;
  mesh.box(0,-.43,0,3.45,.86,.16,0x0c202c,0);
  mesh.box(0,.415,0,3.52,.036,.175,trim,emissive);
  mesh.box(0,-.451,0,3.52,.036,.175,0x2699bc,emissive);
  for (const side of [-1,1]) {
    mesh.box(side*1.73,-.31,.081,.042,.62,.013,trim,emissive);
    for (const height of [-.50,.474]) {
      mesh.box(side*1.59,height,0,.32,.025,.09,trim,emissive);
    }
  }
  mesh.box(-1.29,-.25,.088,.56,.51,.018,0x092a38,0);
  mesh.box(-1.29,-.071,.104,.34,.23,.013,trim,emissive);
  for (const x of [-1.39,-1.19]) mesh.box(x,-.015,.115,.076,.10,.013,0x17465c,emissive);
  mesh.box(-1.29,-.138,.104,.25,.052,.013,trim,emissive);
  letterSign(mesh,ink,"方块小火车",.22,.133,.47,0xdbfff7);
  letterSign(mesh,ink,claimed ? "车票已领取" : "下楼到站台",.22,-.203,.27,trim);
}

export function buildStationWelcomeModels(Mesh) {
  const letters=document.createElement("canvas");
  letters.width=256;
  letters.height=48;
  const ink=letters.getContext("2d",{willReadFrequently:true});
  const sign=new Mesh(), claimed=new Mesh(), ticket=new Mesh();
  stationSign(sign,ink,false);
  stationSign(claimed,ink,true);
  ticket.box(0,-.19,0,.76,.38,.15,0xff6f04,emissive);
  for (const y of [-.26,.19]) ticket.box(0,y,0,.63,.07,.15,0xffbb36,emissive);
  for (const side of [-1,1]) {
    ticket.box(-.14,-.102,side*.079,.28,.204,.017,0x633516,0);
    ticket.box(-.14,-.043,side*.090,.15,.084,.016,0xffedbf,emissive);
    for (const y of [-.125,-.025,.075]) ticket.box(.18,y,side*.08,.17,.038,.018,0x94632c,emissive);
  }
  return {"c6-station-sign":new Float32Array(sign.data),"c6-station-sign-claimed":new Float32Array(claimed.data),
    "c6-station-ticket":new Float32Array(ticket.data)};
}
