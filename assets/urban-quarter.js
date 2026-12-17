"use strict";

// G district. The plan and the meshes share outlines for the curved landmarks.
const UrbanQuarter = (() => {
  const pi=Math.PI;
  function curvedWing(cx,cz,length,depth,angle,bend) {
    const corner=(t,side)=>{
      const u=(t-.5)*length, v=side*depth/2+bend*(2*t-1)**2;
      return [cx+u*Math.cos(angle)-v*Math.sin(angle),cz+u*Math.sin(angle)+v*Math.cos(angle)];
    };
    const stations=Array.from({length:11},(_,i)=>i/10);
    return [...stations.map(t=>corner(t,-1)),...stations.reverse().map(t=>corner(t,1))];
  }

  function roundedRect(left,back,right,front,r) {
    const corners=[[right-r,front-r],[left+r,front-r],[left+r,back+r],[right-r,back+r]];
    return corners.flatMap(([x,z],i)=>Array.from({length:5},(_,j)=>{
      const t=(i+j/4)*pi/2;
      return [x+r*Math.cos(t),z+r*Math.sin(t)];
    }));
  }
  const goldTiers=[
    roundedRect(691,451,735,486,4.5),roundedRect(692,451.5,733,479,4),
    roundedRect(694,452.5,722,476,3.6),
  ];

  // Pond-side group in plan coordinates. The tower is at the road end and
  // the copper-fronted hall widens towards the opposite end of the spine.
  function pondPoint(s,v) {
    const bend=2.7*Math.sin(pi*s/72);
    return [938-.54*s-.842*(v+bend),365+.842*s-.54*(v+bend)];
  }
  function pondStrip(stations) {
    return [...stations.map(([s,w])=>pondPoint(s,-w)),
      ...stations.slice().reverse().map(([s,w])=>pondPoint(s,w))];
  }
  const towerStations=[[-4,6.2],[9,6.2]], neckStations=[[9,3.2],[14,3.2]];
  const spineStations=[[14,6],[24,5.8],[35,5.8],[46,6.3]];
  const hallStations=[[46,6.3],[50,7.4],[57,8],[62,7.5],[66,6.4],[69,4.7],[71,2.5],[71.6,.85]];
  const pondOutline=pondStrip([...towerStations,...neckStations,...spineStations,...hallStations.slice(1)]);
  const crescent=curvedWing(892,365,60,13.6,-.32,-6.8);
  const galleryPlan=[crescent.at(-3),crescent.at(-10),pondPoint(17,5.94),pondPoint(35,5.8),
    [904,388],[898,385],[891,383],[883,381]];

  // Both terraces meet on the straight party wall between these two corners.
  const terracesHigh=[[877.5,455.5],[886,453],[895,453],[897.4,454.2],[898.6,456.5],
    [898.6,478.5],[897.7,484.7],[896,487],[893,488],[877.5,486]];
  const terracesLow=[[877.5,486],[867,488.5],[858.5,488.5],[856.6,487.5],[855.8,485.6],
    [855.8,457.5],[856.6,455.4],[858.6,454.5],[869,454.5],[877.5,455.5]];
  const terracesOutline=[...terracesHigh,...terracesLow.slice(1,-1)];

  // G7's pool-facing edge runs diagonally into a rounded shoulder; the
  // opposite end is almost square. Cut tangent arcs into the plan corners.
  function roundedPlan(corners) {
    return corners.flatMap(([x,z,cut],i)=>{
      const tangent=([px,pz])=>{
        const t=cut/Math.hypot(px-x,pz-z);
        return [x+(px-x)*t,z+(pz-z)*t];
      };
      const a=tangent(corners[(i+corners.length-1)%corners.length]), b=tangent(corners[(i+1)%corners.length]);
      return Array.from({length:9},(_,j)=>{
        const t=j/8,s=1-t;
        return [s*s*a[0]+2*s*t*x+t*t*b[0],s*s*a[1]+2*s*t*z+t*t*b[1]];
      });
    });
  }
  const copperPavilion=roundedPlan([[912,451,5.3],[939,462.2,4.4],[935.6,475,3.2],
    [935.8,488,3.6],[914,488,4.1]]);
  const pavilionHousing=roundedPlan([[920.1,460.7,2.1],[929.0,464.2,1.4],
    [927.3,480.0,1.6],[921.5,480.3,1.7]]);

  // Bend the long axis toward the bank at both tips. The recessed side faces the path.
  function beanPoint(t,v) {
    const u=21*Math.cos(t), d=11*Math.sin(t)*Math.cos(v)+14*Math.cos(t)**2-2.7*Math.exp(-u*u/54);
    return [594+(u+d)*Math.SQRT1_2,489+(u-d)*Math.SQRT1_2];
  }
  const slices=32, angles=Array.from({length:slices+1},(_,i)=>pi*i/slices);
  const beanOutline=[...angles.map(t=>beanPoint(t,pi)),...angles.slice(1,-1).reverse().map(t=>beanPoint(t,0))];

  const finishes={
    stone:[0xc4b6a4,0xf0e4d1,0xc9c8bd], white:[0xe8e6df,0xf4f0e8,0xbebbb2],
    brick:[0x993f32,0xcd5e46,0x9c8071], rust:[0x884e43,0xd4c2ac,0xa98d7e],
    slate:[0x495454,0x8c9390,0xb1b7b4], gold:[0xa58a50,0xd9bd7b,0xbea37c],
  };
  // Heights are storey estimates from the orbit. Unnumbered blocks use their plan style.
  const blocks={
    G1:[5,"white"], G2:[5,"stone"], G4:[4,"white"],
    G9:[4,"rust"], G10:[3,"brick"],
    G14:[3,"stone"], G16:[3,"white"], G17:[3,"stone"], G18:[1,"slate"],
    G19:[2,"gold"], G20:[3,"white"], G23:[4,"brick"], G25:[4,"stone"],
    "gold-annex":[2,"gold"], "rail-court":[3,"brick"], "avenue-corner":[4,"brick"],
    "copper-dome":[5,"brick"],
  };
  // Office roofs flanking the G15 plaza have a pale perimeter and long, raised
  // service housings. Keep each housing inside one leg of the mapped footprint.
  const plazaRoofs={
    G16:[[709,332],[729,347],0x79745d],
    G14:[[806,355],[839,369],0x81765e],
    G10:[[806,393],[835,404],0x836749],
    "rail-court":[[701,418],[728,429],0x877860],
  };

  // Coordinates on a painted roof panel, viewed from the Moon Bridge approach.
  const stencils={
    G:[[[.84,.16],[.70,.07],[.27,.07],[.14,.20],[.14,.79],[.27,.92],[.75,.92],[.85,.82],[.85,.55],[.55,.55]]],
    A:[[[.10,.94],[.43,.07],[.57,.07],[.90,.94]],[[.25,.61],[.75,.61]]],
    B:[[[.18,.94],[.18,.07],[.65,.07],[.80,.18],[.80,.39],[.65,.49],[.18,.49]],
      [[.65,.49],[.85,.61],[.85,.81],[.70,.94],[.18,.94]]],
  };
  function roofMark(mesh,letter,x,y,z,width,height,yaw) {
    const c=Math.cos(yaw),s=Math.sin(yaw),up=[0,1,0];
    const at=(u,v,lift)=>[x+c*u-s*v,y+lift,z+s*u+c*v];
    const face=(a,b,d,e,lift,color)=>mesh.quad(...[a,b,d,e].map(([u,v])=>at(u,v,lift)),color,17,up);
    const w=width/2,h=height/2;
    face([-w,-h],[w,-h],[w,h],[-w,h],.045,0x4e514b);
    for(const line of stencils[letter]){
      const points=line.map(([u,v])=>[(u-.5)*width*.86,(v-.5)*height*.76-height*.06]);
      for(let i=1;i<points.length;i++){
        const [a,b]=points[i-1],[d,e]=points[i],length=Math.hypot(d-a,e-b);
        const thickness=Math.min(width,height)*.064,du=(d-a)*thickness/length,dv=(e-b)*thickness/length;
        face([a-dv-du*.4,b+du-dv*.4],[d-dv+du*.4,e+du+dv*.4],
          [d+dv+du*.4,e-du+dv*.4],[a+dv-du*.4,b-du-dv*.4],.085,0xe9debf);
      }
    }
    for(let i=0;i<5;i++){
      const u=w-width*.48+i*width*.085;
      face([u,h*.94],[u+width*.046,h*.94],[u+width*.115,h*.70],[u+width*.069,h*.70],.085,0xe7a02f);
    }
  }

  function frontlineDepot(mapPoint) {
    // Leave the station exit, rail line, bridge landing and trial triggers open.
    const crates=[[785,491],[790,491],[853,416],[853,420],[873,435],[777,414],[938,515]];
    const signals=[[784,492],[850,415],[775,414],[936,514]];
    const sites=[...crates.map(p=>({kind:"crate",at:mapPoint(p),w:2.65,d:1.36})),
      ...signals.map(p=>({kind:"signal",at:mapPoint(p),w:.52,d:.52}))];
    const blocks=(x,z,margin)=>sites.some(({at,w,d})=>
      Math.abs(x-at[0])<w/2+margin && Math.abs(z-at[1])<d/2+margin);
    function dress(mesh,surface) {
      for(const {kind,at:[x,z],w,d} of sites){
        const y=surface(x,z);
        if(y===null)continue;
        if(kind==="signal"){
          mesh.box(x,y,z,w,.15,d,0x303a36,17);
          mesh.box(x,y+.15,z,.20,2.45,.20,0x35433d,16);
          mesh.box(x,y+2.60,z,.36,.45,.36,0xffad3c,7);
          mesh.box(x,y+3.05,z,.46,.08,.46,0x283732,16);
        }else{
          mesh.box(x,y,z,w-.12,.19,d-.12,0x353931,17);
          mesh.box(x,y+.19,z,w-.10,.94,d-.08,0x495b44,17);
          mesh.box(x,y+1.13,z,w,.13,d,0x647058,16);
          for(const offset of [-.92,.92]){
            mesh.box(x+offset,y+.18,z,.13,1.12,d+.03,0x303c35,16);
            for(const side of [-1,1])mesh.box(x+offset,y+.88,z+side*d*.5,.17,.18,.065,0xbc9763,16);
          }
          for(const side of [-1,1]){
            const face=z+side*d/2;
            for(const rib of [-.63,-.38,.38,.63])mesh.box(x+rib,y+.26,face,.07,.78,.10,0x63715a,17);
            mesh.box(x,y+.62,face,.44,.24,.07,0xcaba91,17);
            for(const digit of [-.07,.07])mesh.box(x+digit,y+.66,face+side*.038,.035,.16,.014,0x353931,17);
          }
        }
      }
    }
    return {dress,blocks};
  }

  function build(lot,mesh,ground,roof,mapPoint,frontline) {
    const {code,style,outline,center:[cx,cz]}=lot;
    const base=Math.max(...outline.map(p=>ground(...p)));
    function edge(a,b) {
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]), dx=(b[0]-a[0])/length, dz=(b[1]-a[1])/length;
      const point=(u,y,d)=>[a[0]+dx*u+dz*d,y,a[1]+dz*u-dx*d];
      const panel=(u,v,y,h,d,color,mat=3)=>mesh.quad(point(u,y,d),point(u,y+h,d),point(v,y+h,d),point(v,y,d),color,mat,[dz,0,-dx]);
      return {length,point,panel};
    }
    function tier(points,y,levels,finish,bands=false) {
      const [wall,trim,cap]=finishes[finish], storey=3.35, top=y+levels*storey;
      for (const [i,a] of points.entries()) {
        const f=edge(a,points[(i+1)%points.length]), w=f.length;
        f.panel(0,w,y,top-y,0,0x3c5057,8);
        const bays=Math.max(1,Math.round(w/(bands ? 3.8 : 3.05))), span=w/bays;
        for (let j=0;j<bays;j++) {
          const pier=Math.min(span*.22,bands ? .09 : .53);
          f.panel(j*span,j*span+pier,y,top-y,.05,trim);
          if (!bands && span>2) f.panel((j+.55)*span,(j+.55)*span+.06,y,top-y,.06,0x6a6a60);
          if (code==="G1" && w>15) {
            for (let fin=0;fin<3;fin++) {
              const u=(j+fin/3)*span;
              f.panel(u,u+.14,y+2.5,top-y-2.5,.31,trim);
              mesh.quad(f.point(u,y+2.5,0),f.point(u,top,0),f.point(u,top,.31),f.point(u,y+2.5,.31),trim,3);
            }
          }
        }
        for (let j=0;j<levels;j++) {
          const sill=y+j*storey, depth=bands ? .28 : .09;
          f.panel(0,w,sill,bands ? .75 : .43,depth,wall);
          if (code==="G9" && j%2===0) f.panel(0,w,sill,.28,.13,trim);
          if (bands) {
            f.panel(0,w,sill+.75,.15,depth,trim);
            mesh.quad(f.point(0,sill+.9,depth),f.point(w,sill+.9,depth),f.point(w,sill+.9,0),f.point(0,sill+.9,0),trim,3,[0,1,0]);
          }
        }
        f.panel(0,w,top-.30,.32,.09,trim);
      }
      roof(points,top,plazaRoofs[code || style]?.[2] ?? cap,null,plazaRoofs[code || style] ? 17 : 3);
      return top;
    }
    function glassDome(radius,y,rise) {
      const point=(ring,j)=>{
        const t=pi*ring/16, a=2*pi*j/32;
        return [cx+radius*Math.cos(t)*Math.cos(a),y+rise*Math.sin(t),cz+radius*Math.cos(t)*Math.sin(a)];
      };
      for (let j=0;j<32;j++) for (let k=0;k<8;k++) {
        mesh.quad(point(k,j),point(k+1,j),point(k+1,j+1),point(k,j+1),0x82959e,8);
        if (!(j%2)) mesh.beam(point(k,j),point(k+1,j),.055,0xd0d1c9,4);
      }
    }
    const faces=(points,draw)=>points.forEach((a,i)=>draw(edge(a,points[(i+1)%points.length]),i));
    function glazed(f,y,height,bay,color,frame,material=8) {
      f.panel(0,f.length,y,height,0,color,material);
      const count=Math.max(1,Math.round(f.length/bay));
      for(let i=0;i<count;i++) {
        const u=i*f.length/count;
        f.panel(u,u+.085,y,height,.035,frame,16);
      }
    }
    // A shallow open parapet leaves the service roof visible from above.
    function parapet(points,y,height,width,color) {
      faces(points,f=>{
        f.panel(0,f.length,y,height,0,color,17);
        f.panel(0,f.length,y,height,-width,color,17);
        mesh.quad(f.point(0,y+height,0),f.point(0,y+height,-width),
          f.point(f.length,y+height,-width),f.point(f.length,y+height,0),color,17,[0,1,0]);
      });
    }
    if(code==="G7") {
      const inset=(sx,sz=sx)=>outline.map(([x,z])=>[cx+(x-cx)*sx,cz+(z-cz)*sz]);
      // Stitch complete contours so the slab edges and cornice wrap the
      // rounded corners without gaps between offset facade panels.
      function band(lower,y,upper,top,color,material) {
        const directions=lower===upper ? lower.map(([x,z],i)=>{
          const [nx,nz]=lower[(i+1)%lower.length], length=Math.hypot(nx-x,nz-z);
          return [(nz-z)/length,(x-nx)/length];
        }) : null;
        const normals=directions?.map(([x,z],i)=>{
          const [px,pz]=directions[(i+lower.length-1)%lower.length];
          const scale=Math.sign(top-y)/Math.hypot(x+px,z+pz);
          return [(x+px)*scale,0,(z+pz)*scale];
        });
        lower.forEach(([x,z],i)=>{
          const j=(i+1)%lower.length, [nx,nz]=lower[j];
          const a=[x,y,z],b=[upper[i][0],top,upper[i][1]],c=[upper[j][0],top,upper[j][1]],d=[nx,y,nz];
          if(normals) {
            mesh.tri(a,b,c,color,material,[normals[i],normals[i],normals[j]]);
            mesh.tri(a,c,d,color,material,[normals[i],normals[j],normals[j]]);
          } else mesh.quad(a,b,c,d,color,material);
        });
      }
      const glass=inset(.908,.947), ledge=inset(.965,.982);
      const foot=inset(.932,.96);
      band(foot,Math.min(...outline.map(p=>ground(...p)))-.18,foot,base+.71,0x494642,17);
      band(foot,base+.71,outline,base+.74,0x6b5752,17);
      band(outline,base+.74,outline,base+.92,0xb49b87,17);
      band(outline,base+.92,glass,base+.94,0xc1a486,17);
      for(let storey=0;storey<2;storey++) {
        const sill=base+.94+storey*3.42;
        faces(glass,f=>{
          glazed(f,sill,3.42,1.75,0x384544,0x574e46,24);
          f.panel(0,f.length,sill+2.73,.065,.04,0x414b4b,16);
        });
        if(storey===0) {
          band(glass,sill+2.92,ledge,sill+2.95,0x5e504b,17);
          band(ledge,sill+2.95,ledge,sill+3.34,0xad8270,16);
          band(ledge,sill+3.34,glass,sill+3.42,0xc5a795,17);
        }
      }
      const lip=base+9.35, deck=base+8.41, rim=inset(.987), well=inset(.80,.854);
      band(glass,base+7.76,outline,base+7.83,0x62514a,17);
      band(outline,base+7.83,outline,lip-.10,0xb78a69,16);
      band(outline,lip-.10,rim,lip,0xd6b699,17);
      band(rim,lip,well,lip-.10,0xcda88a,17);
      band(well,lip-.10,well,deck,0xa68c79,17);
      roof(well,deck,0xc6c3bb,null,17);
      band(inset(.66,.73),deck+.026,inset(.648,.722),deck+.026,0x847f77,17);
      const housing=pavilionHousing.map(mapPoint), cap=deck+1.05;
      const lid=housing.map(([x,z])=>[cx+(x-cx)*.978,cz+(z-cz)*.987]);
      band(housing,deck,housing,cap-.12,0xac9887,17);
      band(housing,cap-.12,lid,cap,0xccc6bb,17);
      roof(lid,cap,0xb5b6b3,null,17);
      faces(housing,f=>{
        if(f.length<4) return;
        for(const t of [.38,.54,.70]) f.panel(f.length*t,f.length*t+.32,deck+.28,.34,.025,0x655f57,16);
      });
      return;
    }
    if(code==="G8") {
      function ribbonStoreys(points,y,count) {
        faces(points,f=>{
          for(let floor=0;floor<count;floor++) {
            const sill=y+floor*3.32;
            glazed(f,sill,3.32,2.15,0x344852,0x52636a);
            f.panel(0,f.length,sill,.78,.12,0x666a6c,17);
            f.panel(0,f.length,sill+.78,.18,.13,0xa4a5a2,17);
            f.panel(0,f.length,sill+2.97,.35,.08,0x303a43,16);
          }
        });
        return y+count*3.32;
      }
      const terrace=ribbonStoreys(outline,base-.18,3);
      const upper=terracesHigh.map(mapPoint), low=terracesLow.map(mapPoint);
      const crown=ribbonStoreys(upper,terrace,2);
      for(const [points,y] of [[low,terrace],[upper,crown]]) {
        roof(points,y,0xb1b5b7,null,17);
        parapet(points,y,.53,.38,0xc9cccb);
      }
      for(const [px,pz,w,d,h,y] of [[866.7,471,11,18,1.55,terrace],[887.8,470.7,12.6,23,.48,crown]]) {
        const [x,z]=mapPoint([px,pz]);
        mesh.box(x,y,z,w,h,d,0xbfc3c4,17);
        mesh.box(x,y+h,z,w-.55,.09,d-.55,0xb1b5b6,17);
        for(const side of [-1,1]) mesh.box(x+side*w*.30,y+h+.09,z-d*.35,w*.21,.18,d*.19,0x8d9699,16);
      }
      return;
    }
    if(code==="G12") {
      // Split the slim tower lengthwise: ivory stair shaft with a slot,
      // beside a red-framed stack of dark glazing.
      const towerTop=base+24.5;
      for(const [left,right,shaft] of [[-6.2,.25,false],[.25,6.2,true]]) {
        const points=[pondPoint(-4,left),pondPoint(9,left),pondPoint(9,right),pondPoint(-4,right)].map(mapPoint);
        faces(points,(f,i)=>{
          glazed(f,base-.2,towerTop-base+.2,2.45,0x39474a,0x575a53);
          if(shaft) {
            f.panel(0,f.length,base-.2,4.5,.05,0x51484a,16);
            const slot=i===2 || i===3;
            f.panel(0,slot ? f.length*.61 : f.length,base+4.3,20.2,.07,0xeae3d6,17);
            if(slot) f.panel(f.length*.72,f.length,base+4.3,20.2,.07,0xeae3d6,17);
          } else {
            for(let j=0;j<=6;j++) f.panel(0,f.length,base+j*4,.53,.12,0x954f41,16);
          }
        });
        roof(points,towerTop,0xafa9a2,null,17);
        parapet(points,towerTop,shaft ? .70 : .42,.28,shaft ? 0xe0d9cf : 0xa6624e);
      }
      const neck=pondStrip(neckStations).map(mapPoint);
      faces(neck,f=>glazed(f,base-.16,5.6,2.2,0x433e42,0x555451));
      roof(neck,base+5.44,0x85534c,null,16);
      const spine=pondStrip(spineStations).map(mapPoint), eave=base+8.6;
      faces(spine,(f,i)=>{
        f.panel(0,f.length,base-.18,8.78,0,0xe7dbc8,17);
        if(i===1 || i===4) {
          f.panel(f.length*.13,f.length*.88,base+4.15,1.38,.035,0x374349,8);
          f.panel(f.length*.28,f.length*.74,base,2.62,.035,0x3e4548,8);
        }
      });
      roof(spine,eave,0xbcb6aa,null,17);
      parapet(spine,eave,.82,.36,0xe3d6c1);
      const lantern=pondStrip([[20,1.62],[30,1.62],[41,1.62]]).map(mapPoint);
      faces(lantern,f=>glazed(f,eave,.62,1.6,0x627680,0x929797));
      roof(lantern,eave+.62,0x91a0a3,null,16);
      const hall=pondStrip(hallStations).map(mapPoint), cap=eave+.69;
      faces(hall,f=>{
        glazed(f,base-.18,cap-base+.18,1.55,0x29383d,0x665c54,24);
        f.panel(0,f.length,base,1.15,.06,0x5f4443);
        f.panel(0,f.length,cap-.68,.73,.16,0xac604c,16);
        f.panel(0,f.length,cap-.25,.12,.18,0xd28b6d,16);
      });
      roof(hall,cap+.05,0xa76155,null,17);
      return;
    }
    if(code==="G13") {
      const eave=base+10.15, last=outline.length/2-1;
      faces(outline,(f,i)=>{
        const end=i===last || i===outline.length-1;
        glazed(f,base-.18,eave-base+.18,end ? 1.45 : 2.3,0x414b4a,0x70675a);
        if(end) {
          for(const u of [0,f.length-.42]) f.panel(u,u+.42,base-.18,10.33,.12,0x9a4939,16);
          for(const h of [3.18,6.48]) f.panel(0,f.length,base+h,.22,.08,0x958675,16);
        } else {
          // The ivory shell sweeps over a recessed ground-floor window.
          const index=i<last ? i : 2*last-i;
          const sill=t=>base+2.3+1.45*Math.sin(pi*t/last);
          const first=i<last ? index : index+1, next=i<last ? index+1 : index;
          mesh.quad(f.point(0,sill(first),.11),f.point(0,eave,.11),f.point(f.length,eave,.11),
            f.point(f.length,sill(next),.11),0xe7d9c6,17);
          if(index===2 || index===3 || index===7 || index===8)
            f.panel(0,f.length,base+6.45,.70,.14,0x424649,8);
          f.panel(0,f.length,base-.16,.84,.06,0x875343,16);
        }
        f.panel(0,f.length,eave-.26,.31,.16,0xb16b59,16);
      });
      roof(outline,eave+.05,0xa45c52,null,17);
      for(let i=0;i<last;i++) {
        const a=edge(outline[i],outline[i+1]), b=edge(outline.at(-1-i),outline.at(-2-i));
        for(let j=0;j<6;j++) {
          const t=j/6;
          mesh.beam(a.point(a.length*t,eave+.10,0),b.point(b.length*t,eave+.10,0),.052,0xb47669,4,1,17);
        }
      }
      // Raised gallery spanning the two wings; its small triangular lightwell
      // stays open to the paved approach beneath.
      const gallery=galleryPlan.map(mapPoint);
      const well=[[899,378],[904,382],[906,376]].map(mapPoint);
      const deck=base+6.05;
      for(const loop of [gallery,well]) faces(loop,f=>{
        glazed(f,deck-2.55,2.55,1.75,0x384044,0x66544d,24);
        f.panel(0,f.length,deck-.28,.30,.045,0xa46655,16);
      });
      roof(gallery,deck,0xa26a5c,null,17,well);
      roof(gallery,deck-2.55,0x6d5851,null,17,well);
      roof(gallery,.08,0xc4bdb0,ground,6);
      return;
    }
    if (code==="G24") {
      const terrace=[[601,481],[606,477],[612,480],[611,485],[607,490],[603,491]].map(mapPoint);
      roof(terrace,base+.23,0xc0aa94);
      // Sample the white shell and both long windows on the same curved surface.
      // In the lake elevation the glass has level sills and a radiused return at either end.
      const sections=angles.flatMap((t,i)=>i===6 || i===25
        ? [t,t+pi/(4*slices),t+pi/(2*slices),t+3*pi/(4*slices)] : [t]);
      const surface=(t,v)=>{
        const [x,z]=mapPoint(beanPoint(t,v));
        return [x,base+2.85+6.15*Math.sin(t)*Math.sin(v),z];
      };
      // Differentiate the bent skin in world coordinates so the curved white
      // end caps share continuous highlights with the window surrounds.
      const skinNormal=(t,v)=>{
        t=Math.max(.0001,Math.min(pi-.0001,t));
        const p=surface(t,v), along=surface(t+.00001,v), around=surface(t,v+.00001);
        const [ax,ay,az]=along.map((n,k)=>n-p[k]), [bx,by,bz]=around.map((n,k)=>n-p[k]);
        const normal=[ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx];
        const length=Math.hypot(...normal);
        return normal.map(n=>n/length);
      };
      const rings=sections.map(t=>{
        const radius=6.15*Math.sin(t), along=21*Math.abs(Math.cos(t));
        const end=21*Math.cos(angles[6]), round=Math.min(1,Math.max(0,(along-end+2.6)/2.6));
        const halfHeight=2.75*Math.sqrt(1-round*round);
        const opening=radius>.001 ? Math.asin(Math.min(.83,halfHeight/radius)) : 0;
        const skylight=.03+.10*Math.sqrt(Math.max(0,Math.sin((t-angles[9])*slices/14)));
        // Each quadrant runs from the belt rail to the roof or underside.
        return [0,1,2,3].map(quadrant=>{
          const upper=quadrant<2;
          const profile=[0,opening*.5,opening,(opening+pi/2)*.5,pi/2-(upper ? skylight : .22),pi/2];
          return profile.map(angle=>{
            const v=[angle,pi-angle,pi+angle,2*pi-angle][quadrant];
            return {p:surface(t,v),n:skinNormal(t,v)};
          });
        });
      });
      for (let i=0;i<sections.length-1;i++) {
        const t=sections[i], next=sections[i+1];
        const glazed=t>=angles[6] && next<=angles[26];
        for (let q=0;q<4;q++) {
          const upper=q<2, reverse=q===1 || q===3;
          const here=rings[i][q], there=rings[i+1][q];
          for (let j=0;j<here.length-1;j++) {
            const window=j<2, skylight=upper && j===4 && t>=angles[9] && next<=angles[23];
            if (window && !glazed) continue;
            const color=window ? (upper ? 0x80acb9 : 0x284f5b) : skylight ? 0x567782 : 0xf2f1ed;
            const mat=window ? 24 : skylight ? 8 : 17;
            const [a,d]=reverse ? [here[j+1],here[j]] : [here[j],here[j+1]];
            const [b,c]=reverse ? [there[j+1],there[j]] : [there[j],there[j+1]];
            if (next<pi && (!window || next<angles[26])) mesh.tri(a.p,b.p,c.p,color,mat,[a.n,b.n,c.n]);
            if (t>0 && (!window || t>angles[6])) mesh.tri(a.p,c.p,d.p,color,mat,[a.n,c.n,d.n]);
            if (!glazed) continue;
            if (j===2) mesh.beam(here[j].p,there[j].p,.09,0xc0ccce,6,1,16);
            if (upper && j===0) mesh.beam(here[j].p,there[j].p,.105,0x617f88,6,1,16);
            if (j===1) mesh.beam(here[j].p,there[j].p,.028,0x75909a,4,1,16);
            if (window && angles.includes(t) && t>angles[6]) mesh.beam(a.p,d.p,.048,0x84979d,5,1,16);
          }
        }
      }
      return;
    }
    if (code==="G6") {
      // Two white screens rise past the recessed service roof. On the long faces
      // the fins run from the ground to the cap without a break at the storeys.
      const top=base+46, footing=Math.min(...outline.map(p=>ground(...p)))-.3;
      for (const [i,a] of outline.entries()) {
        const f=edge(a,outline[(i+1)%outline.length]), w=f.length;
        f.panel(0,w,footing,base-.3-footing,0,0xc7c5bf,3);
        f.panel(0,w,base-.3,top-base+.3,0,0x3e4c56,8);
        if (i%2) {
          const bays=15;
          if(frontline){
            // A folded, swallowtail race pennant hangs in front of the white fins.
            const p=(u,v,lift=0)=>f.point(w*.30+u,top-v,.58+lift);
            frontline.quad(p(-1.7,1),p(1.7,1),p(1.7,14),p(-1.7,16),0x943b32,3);
            frontline.quad(p(-1.55,12.1,.025),p(1.55,10.1,.025),p(1.55,11.4,.025),p(-1.55,13.4,.025),0xf0b24f,3);
          }
          for (let j=0;j<=bays;j++) {
            const u=(w-.36)*j/bays;
            mesh.quad(f.point(u,base,.40),f.point(u,top+1.0,.40),f.point(u+.36,top+1,.40),f.point(u+.36,base,.40),0xeceae4,3);
            mesh.quad(f.point(u+.36,base,.40),f.point(u+.36,top+1,.40),f.point(u+.36,top+1,0),f.point(u+.36,base,0),0xc7c9c7,3);
          }
          for (let j=0;j<bays;j++) {
            const cap=(k,inset)=>{
              const t=k/bays, rise=1+2.0*(2*t-1)**2;
              return f.point(w*t,top+rise,inset ? -1.15-2.6*(2*t-1)**2 : .42);
            };
            mesh.quad(f.point(w*j/bays,top,.42),cap(j,false),cap(j+1,false),f.point(w*(j+1)/bays,top,.42),0xf4f0e9,3);
            mesh.quad(cap(j,false),cap(j,true),cap(j+1,true),cap(j+1,false),0xf2eee8,3,[0,1,0]);
          }
        } else {
          for (const [u,v] of [[0,w*.40],[w*.59,w]]) f.panel(u,v,base-.3,top-base+1.3,.06,0xeeeae1);
        }
      }
      roof(outline,top,0xaaa9a2);
      return;
    }
    if (code==="G22") {
      let y=base;
      goldTiers.forEach((points,i)=>{ y=tier(points.map(mapPoint),y,[2,5,4][i],"gold",true); });
      return;
    }
    const [levels,finish]=blocks[code || style];
    const top=tier(outline,base-.15,levels,finish,["G4","G10","G17"].includes(code));
    const courtyardRoof=plazaRoofs[code || style];
    if(courtyardRoof){
      for(const [i,a] of outline.entries()){
        const b=outline[(i+1)%outline.length],f=edge(a,b),yaw=Math.atan2(b[1]-a[1],b[0]-a[0]);
        mesh.box((a[0]+b[0])/2,top,(a[1]+b[1])/2,f.length,.72,.52,0xddd7c7,17,yaw);
      }
      const [[ax,az],[bx,bz]]=courtyardRoof.slice(0,2).map(mapPoint);
      const x=(ax+bx)/2,z=(az+bz)/2,w=(bx-ax)*.87,d=(bz-az)*.66;
      mesh.box(x,top+.03,z,w,1.68,d,0x989486,17);
      mesh.box(x,top+1.71,z,w+.32,.21,d+.32,0xc4bfb1,17);
      for(let j=-1;j<=1;j++) mesh.box(x+w*j*.27,top+1.92,z+d*.18,w*.18,.22,d*.28,0x7f8582,16);
    } else if (code==="G9") {
      tier([[804,455],[836,455],[836,477],[804,477]].map(mapPoint),top,7,"rust");
    } else if (code==="G1" || code==="G2") {
      const [x,z]=mapPoint(code==="G1" ? [752,519] : [813,519]);
      const w=code==="G1" ? 19 : 28, d=12;
      mesh.box(x,top+.03,z,w,.24,d,0x858b87,3);
      for (const sign of [-1,1]) {
        mesh.box(x,top+.25,z+sign*d/2,w+.55,.82,.38,0xe1dfd5,3);
        mesh.box(x+sign*w/2,top+.25,z,.38,.82,d,0xe1dfd5,3);
      }
      mesh.box(x-2,top+.27,z,8,.86,4.2,0xb6b8b5,3);
      for (const off of [-4,-2,0]) mesh.box(x+off,top+1.13,z,1.4,.07,2.5,0x677483,3);
      if (code==="G2") mesh.box(x+w*.43,top+.27,z,w*.18,1.1,d+.4,0xc49d6b,3);
      if (frontline && code==="G2"){
        // A service canopy carries the large stencil above the existing roof vents.
        for(const side of [-1,1])frontline.box(x-1,top+.27,z+side*4.8,13.8,1.08,.20,0x465048,16);
        frontline.box(x-1,top+1.35,z,14,.18,10.2,0x5b625a,16);
        roofMark(frontline,"B",x-1,top+1.53,z,10.1,13.9,-pi/2);
      }
    } else if (style==="copper-dome") {
      glassDome(8.6,top+.07,4.9);
    } else if (code==="G19" || style==="gold-annex") {
      // Broad metal fascia sweeps around each low curved wing.
      for (const [i,a] of outline.entries()) {
        const f=edge(a,outline[(i+1)%outline.length]);
        f.panel(0,f.length,top-2.25,2.36,.17,0xe2bc82);
      }
    } else {
      const scale=.63;
      const inset=outline.map(([x,z])=>[cx+(x-cx)*scale,cz+(z-cz)*scale]);
      // Use a simple raised inset only on convex roofs.
      if (outline.every((a,i)=>{
        const b=outline[(i+1)%outline.length], c=outline[(i+2)%outline.length];
        return (b[0]-a[0])*(c[1]-b[1]) >= (b[1]-a[1])*(c[0]-b[0]);
      })) {
        roof(inset,top+.32,0xc4c3b9);
        for (const [i,a] of inset.entries()) {
          const f=edge(a,inset[(i+1)%inset.length]);
          f.panel(0,f.length,top,.32,0,0x92928c);
        }
      }
      if(frontline && code==="G4")roofMark(frontline,"G",cx,top+.32,cz,10.0,15.8,-pi/4);
    }
  }
  return {curvedWing,goldTiers,beanOutline,pondOutline,crescent,galleryPlan,terracesOutline,copperPavilion,frontlineDepot,roofMark,build};
})();
