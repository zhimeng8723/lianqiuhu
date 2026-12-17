const cyan=0x017cc3, ice=0x48f9ee, gold=0xff6304, ivory=0xffbd45;
const luminous=7, up=[0,1,0], tau=2*Math.PI;

function band(mesh, point, inner, outer, start, end, color, steps, radiance) {
  const tints=radiance && [radiance,radiance,radiance];
  for(let i=0;i<steps;i++){
    const a=start+(end-start)*i/steps, b=start+(end-start)*(i+1)/steps;
    const p=point(inner,a),q=point(outer,a),r=point(outer,b),s=point(inner,b);
    if(tints){
      mesh.tri(p,q,r,color,luminous,undefined,tints);mesh.tri(p,r,s,color,luminous,undefined,tints);
    }else mesh.quad(p,q,r,s,color,luminous);
  }
}

function routeMarks(mesh,campus,{points,width,lift=0,zone}) {
  const step=9;
  if(zone==="D")return; // Stone paving and the festival gate lead through the cherry district.
  let next=step/2;
  for(let i=1;i<points.length;i++){
    const [ax,az]=points[i-1], [bx,bz]=points[i], length=Math.hypot(bx-ax,bz-az);
    if(!length)continue;
    const dx=(bx-ax)/length, dz=(bz-az)/length;
    for(;next<length;next+=step){
      const offset=width*.32;
      const x=ax+dx*next-dz*offset, z=az+dz*next+dx*offset;
      const y=campus.surface(x,z);
      if(y===null || campus.buildingAt(x,z,0,y))continue;
      const near=campus.surface(x-dx,z-dz,y), far=campus.surface(x+dx,z+dz,y);
      if(near===null || far===null || Math.abs(far-near)>.65)continue;
      const pavement=lift ? Math.max(y,campus.ground(x,z)+lift) : y;
      const at=(s,t)=>[x-dz*s+dx*t,pavement+.045+(far-near)*t/2,z+dx*s+dz*t];
      if(zone==="G"){
        mesh.quad(at(-.10,-2.65),at(.10,-2.65),at(.10,2.65),at(-.10,2.65),0xcf922f,17,up);
        mesh.quad(at(-.14,2.98),at(.14,2.98),at(.14,3.27),at(-.14,3.27),0xffaf42,luminous,up);
      }else{
        mesh.quad(at(-.085,-1.2),at(.085,-1.2),at(.085,1.2),at(-.085,1.2),cyan,luminous,up);
        mesh.quad(at(-.085,1.48),at(.085,1.48),at(.085,1.78),at(-.085,1.78),ice,luminous,up);
      }
    }
    next-=length;
  }
}

// The panel and its two posts stay in the park. The interactive face is
// projected with the same lens as the mesh, including on rotated phones.
function gateSign(mesh,x,y,z){
  for(const side of [-1,1]){
    const px=x+side*2.06;
    mesh.box(px,y-.45,z,.20,3.22,.2,0x273845,3);
    mesh.box(px,y-.45,z,.50,.71,.59,0x58636c,3);
    mesh.box(px,y+.27,z,.21,.13,.21,ivory,luminous);
  }
  mesh.box(x,y+1.02,z,5.36,1.66,.29,0x183342,3);
  for(const h of [1.035,2.61])mesh.box(x,y+h,z,5.32,.041,.33,ice,luminous);
  return [x,y+3.55,z];
}

export function projectGateSign(button,trial,view,w,h){
  const [x,z]=trial.center,[ex,ey,ez]=view.eye;
  const side=ez>z?1:-1;
  const dx=x-ex,dy=trial.floor+2.60-ey,dz=z+side*.16-ez;
  const {forward,right,up,fx,fy}=view;
  const column=(a,b,c)=>{
    const depth=a*forward[0]+b*forward[1]+c*forward[2];
    return [(depth+fx*(a*right[0]+c*right[2]))*w/2,
      (depth-fy*(a*up[0]+b*up[1]+c*up[2]))*h/2,0,depth];
  };
  const across=column(.01*side,0,0),down=column(0,-.01,0);
  const origin=column(dx-2.6*side,dy,dz);
  button.hidden=Math.abs(dz)<.7 || Math.min(origin[3],origin[3]+520*across[3])+Math.min(0,150*down[3])<.1;
  if(!button.hidden)button.style.transform="matrix3d("+[...across,...down,0,0,1,0,...origin].join(",")+")";
}

function landing(mesh,campus,target){
  const [x,y,z]=target.position, station=target.kind==="station";
  if(target.id==="orbital-lift")return gateSign(mesh,x,y,z);
  const radius=station ? 1.55 : Math.min(2.35,target.radius*.43);
  const at=(r,a)=>[x+r*Math.cos(a),y+.10,z+r*Math.sin(a)];
  for(let i=0;i<12;i++){
    const a=tau*i/12, b=a+tau*.064;
    const [px,,pz]=at(radius,(a+b)/2), h=campus.surface(px,pz,y);
    if(h===null || Math.abs(h-y)>.28)continue;
    const onFloor=(r,angle)=>{const p=at(r,angle);p[1]=h+.10;return p;};
    band(mesh,onFloor,radius-.06,radius+.06,a,b,station ? cyan : gold,3);
  }
  if(station)return [x,y+2.75,z];
  if(target.kind==="ride")return [x,y+3.1,z];
  // The festival arch itself frames the entrance. Put its name over the lintel.
  if(target.id==="sakura-town")return [x,y+4.8,z];

  const dx=Math.sin(target.yaw), dz=-Math.cos(target.yaw);
  const advance=Math.min(target.radius*.68,5.7);
  let cx=x+advance*dx, cz=z+advance*dz, floor=campus.surface(cx,cz,y);
  if(floor===null || Math.abs(floor-y)>.55 || campus.buildingAt(cx,cz,.15,floor)){
    cx=x;cz=z;floor=y;
  }
  const r=target.id==="train-snake" ? .82 : Math.min(target.id==="monster-rise" ? 2.55 : 1.7,Math.max(1.02,target.radius*.30));
  const cy=floor+r+.22;
  const ring=(size,a)=>[cx-dz*size*Math.cos(a),cy+size*Math.sin(a),cz+dx*size*Math.cos(a)];
  band(mesh,ring,r*.958,r,0,tau,ivory,64);
  // A thin HDR core feeds the existing bloom pass while the surrounding ring reads at low quality.
  band(mesh,ring,r*.941,r*.957,0,tau,ivory,64,[8,2.6,.13]);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    band(mesh,ring,r*1.025,r*1.069,a+.034,a+tau/12-.067,gold,5);
    band(mesh,ring,r*.88,r*.915,a,a+.035,ivory,1);
  }
  for(const side of [-1,1])mesh.beam(ring(r*1.08,side>0 ? 0 : Math.PI),
    ring(r*1.28,side>0 ? 0 : Math.PI),.027,gold,4,1,luminous);
  // A narrow light column beside outdoor gates remains visible above the path at a distance.
  if(target.radius>=5 && target.id!=="train-snake"){
    const bx=cx-dz*r*1.35, bz=cz+dx*r*1.35, top=floor+2*r+2.6;
    const projection=(radius,angle)=>[bx+Math.cos(angle)*radius,floor+.09,bz+Math.sin(angle)*radius];
    for(let i=0;i<4;i++)band(mesh,projection,.40,.49,i*tau/4,i*tau/4+1.28,cyan,5);
    for(const offset of [-.065,.065]){
      const x=bx+offset*dz,z=bz-offset*dx;
      mesh.beam([x,floor+.12,z],[x,top-.48,z],.035,cyan,4,.34,luminous);
    }
    const tip=[bx,top,bz], foot=[bx,top-.61,bz];
    for(let i=0;i<4;i++){
      const a=i*tau/4,p=[bx+.23*Math.cos(a),top-.29,bz+.23*Math.sin(a)];
      mesh.beam(foot,p,.028,ice,4,1,luminous);mesh.beam(p,tip,.028,ice,4,1,luminous);
    }
  }
  return [cx,cy+r*1.14+.35,cz];
}

export function buildVirtualLandmarks(mesh,campus,targets){
  for(const route of campus.guideRoutes){
    if(route.kind==="main" || (route.kind==="walk" && (route.overview || route.zone)) || (route.zone==="G" && route.kind==="lane"))
      routeMarks(mesh,campus,route);
  }
  return targets.map(target=>{
    const model="visor-label-"+target.id;
    const position=landing(mesh,campus,target);
    return {model,id:model,name:target.name,kind:target.kind,position,groundPosition:target.position,anchor:{min:position,max:position}};
  });
}

// All dimensions are CSS pixels in the rotated scene, independent of the render scale.
export function visibleLabels(labels,view,limit,activeId,screen) {
  const candidates=[];
  const activeModel="visor-label-"+activeId;
  const {width=1280,height=720,occluded}=screen || {};
  const narrow=width<=760 || height<=500;
  const fontPx=narrow ? 13 : Math.min(17,Math.max(14,width*.012));
  for(const label of labels){
    const active=label.model===activeModel;
    const activity=label.kind==="activity";
    if(!activity && screen?.guided && (!active || activeId==="station-ticket" || activeId==="train-snake"))continue;
    const [x,y,z]=label.position, dx=x-view.eye[0], dy=y-view.eye[1], dz=z-view.eye[2];
    const depth=dx*view.forward[0]+dy*view.forward[1]+dz*view.forward[2];
    const ground=label.groundPosition || label.position;
    const meters=activity ? Math.hypot(ground[0]-view.eye[0],ground[2]-view.eye[2]) : Math.hypot(dx,dy,dz);
    const displayDistanceMeters=activity ? 100 : active ? 115 : 42;
    if((depth<1.5 && (!activity || meters>2)) || meters>Math.min(displayDistanceMeters,view.far))continue;
    if(!activity && label.model==="visor-label-orbital-lift" && meters<16)continue;
    if(label.model==="visor-label-station-C" && meters<23)continue;
    if(!activity && label.model==="visor-label-train-snake" && meters<32)continue;
    if(label.kind==="station" && meters<10)continue;
    if(label.kind==="ride" && meters<13)continue;
    const projectionDepth=Math.max(depth,1.5);
    const sx=(dx*view.right[0]+dz*view.right[2])*view.fx/projectionDepth;
    const sy=(dx*view.up[0]+dy*view.up[1]+dz*view.up[2])*view.fy/projectionDepth;
    const halfWidth=((label.name?.length || 4)*fontPx+24)/2;
    const px=activity ? Math.max(halfWidth+10,Math.min(width-halfWidth-10,(sx+1)*.5*width)) : (sx+1)*.5*width;
    const py=activity ? Math.max(52,Math.min(height-72,(1-sy)*.5*height)) : (1-sy)*.5*height;
    const top=py-42;
    if(!activity && (px-halfWidth<10 || px+halfWidth>width-10 || top<10 || py>height-72))continue;
    if(!activity && top<(narrow ? 86 : 124) && (px-halfWidth<Math.min(width*.43,340) || px+halfWidth>width-(narrow ? 148 : 200)))continue;
    if(!activity && narrow && py>height-137 && (px-halfWidth<140 || px+halfWidth>width-120))continue;
    if(!activity && screen && !active && Math.abs(sx)<.34 && Math.abs(sy)<.42)continue;
    if(!activity && occluded && label.anchor && occluded(label.anchor))continue;
    candidates.push({label,meters,px,py,halfWidth,active});
  }
  candidates.sort((a,b)=>Number(b.active)-Number(a.active) || a.meters-b.meters);
  const visible=[];
  for(const item of candidates){
    if(item.label.kind!=="activity" && visible.length>=limit)continue;
    if(item.label.kind!=="activity" && visible.some(other=>Math.abs(item.px-other.px)<item.halfWidth+other.halfWidth+14 && Math.abs(item.py-other.py)<48))continue;
    if(item.label.kind==="activity"){
      while(item.py+48<=height-72 && visible.some(other=>Math.abs(item.px-other.px)<item.halfWidth+other.halfWidth+14 && Math.abs(item.py-other.py)<48))item.py+=48;
    }
    item.label.screenX=item.px/width;
    item.label.screenY=item.py/height;
    visible.push(item);
  }
  return visible.map(item=>item.label);
}
