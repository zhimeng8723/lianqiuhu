"use strict";

// The festival follows the existing lanes and building footprints of district D.
const SakuraDistrict = (() => {
  const tau=2*Math.PI, up=[0,1,0];
  const {colors,models,shapes,pigments}=SakuraTownArt;
  const {lacquer:wood,oxblood:beam,bronze:cedar,plaster,silk:paper,ink}=pigments;
  const dyes=[pigments.lacquer,pigments.jade,pigments.oxblood];
  const matte=Lake3D.Mesh.springMatte, bloom=Lake3D.Mesh.springBlossom, lit=Lake3D.Mesh.springPaper;
  const finishes={matte,blossom:bloom,paper:lit};
  const templates=new Map();
  const lerp=(a,b,t)=>a+(b-a)*t;

  function frame(x,z,yaw=0) {
    const c=Math.cos(yaw), s=Math.sin(yaw);
    const point=(u,y,v)=>[x+c*u-s*v,y,z+s*u+c*v];
    point.yaw=yaw;
    return point;
  }

  // The festival exporter keeps shared geometry and its instance transforms compact.
  // Expand a template once. A placement changes only its orientation, height and scale.
  function template(name) {
    if(templates.has(name))return templates.get(name);
    const parts=[];
    for(const {shape,color,finish,transforms,nearOnly} of models[name]){
      const {points,faces}=shapes[shape];
      for(const m of transforms){
        const vertices=[];
        for(let i=0;i<points.length;i+=3){
          const x=points[i]/1000,y=points[i+1]/1000,z=points[i+2]/1000;
          vertices.push([m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]]);
        }
        parts.push({vertices,faces,color,material:finishes[finish],nearOnly});
      }
    }
    templates.set(name,parts);
    return parts;
  }

  // Cluster each independent ornament in model space. Shared corners collapse
  // together and the representative stays inside the original model bounds.
  function clustered(vertices,step){
    const bins=new Map();
    const points=vertices.map(p=>{
      const key=p.map(x=>Math.round(x/step)).join(',');
      if(!bins.has(key))bins.set(key,{sum:[0,0,0],count:0});
      const bin=bins.get(key);
      for(let k=0;k<3;k++)bin.sum[k]+=p[k];
      bin.count++;
      return bin.sum;
    });
    for(const {sum,count} of bins.values())for(let k=0;k<3;k++)sum[k]/=count;
    return points;
  }

  function festivalModel(name){
    const tree=name.startsWith('cherry');
    function build(step){
      const mesh=new Lake3D.Mesh();
      for(const {vertices,faces,color,material,nearOnly} of template(name)){
        if(step && nearOnly)continue;
        // Each spray has its own centre and colour. Collapse its small facets
        // more aggressively than the narrow forks that support it.
        const spacing=tree && material===bloom ? Math.min(step*2,.76) : step;
        const points=spacing ? clustered(vertices,spacing) : vertices;
        for(let i=0;i<faces.length;i+=3){
          const a=points[faces[i]],b=points[faces[i+1]],c=points[faces[i+2]];
          if(a!==b && b!==c && a!==c)mesh.tri(a,b,c,color,-1-material);
        }
      }
      return new Float32Array(mesh.data);
    }
    return {near:build(0),mid:build(tree ? .19 : .055),far:build(tree ? .48 : .14)};
  }

  function place(mesh,name,p,y,scale=1) {
    if(mesh.instances && (name.startsWith('cherry') || name.startsWith('silkLantern') || name==='wallHanging')){
      mesh.instances.push({kind:name,pose:[...p(0,y,0),p.yaw,scale,scale,scale,0]});
      return;
    }
    for(const {vertices,faces,color,material,nearOnly} of template(name)){
      const points=vertices.map(([x,h,z])=>p(x*scale,y+h*scale,z*scale));
      const target=nearOnly && mesh.details ? mesh.details : mesh;
      for(let i=0;i<faces.length;i+=3)target.tri(points[faces[i]],points[faces[i+1]],points[faces[i+2]],color,material);
    }
  }

  const wall=(mesh,p,l,r,foot,head,d,color,mat=matte)=>
    mesh.quad(p(l,foot,d),p(l,head,d),p(r,head,d),p(r,foot,d),color,mat);

  function crest(mesh,p,u,y,d,r,color) {
    for(let i=0;i<5;i++){
      const angle=tau*i/5, petal=(side,reach)=>p(u+r*(Math.sin(angle)*reach+Math.cos(angle)*side),
        y+r*(Math.cos(angle)*reach-Math.sin(angle)*side),d);
      const root=petal(0,.08), left=petal(-.28,.68), right=petal(.28,.68), notch=petal(0,.81);
      mesh.tri(root,left,notch,color,matte);mesh.tri(root,notch,right,color,matte);
      mesh.tri(left,petal(-.15,1),notch,color,matte);mesh.tri(notch,petal(.15,1),right,color,matte);
    }
  }

  function lantern(mesh,[x,y,z],r,variant=0,yaw=0) {
    place(mesh,'silkLantern'+variant%2,frame(x,z,yaw),y+r,r/.30);
  }

  function valance(mesh,p,l,r,y,d,dye) {
    const count=4, span=(r-l)/count;
    for(let i=0;i<count;i++){
      const a=l+i*span+.018,b=a+span-.045, hem=y-.58-.045*Math.cos(i*2.2);
      mesh.quad(p(a,y,d),p(b,y,d),p(b-.035,hem,d+.055),p(a+.012,hem+.028,d+.09),dye,matte);
      wall(mesh,p,a+.035,b-.035,hem+.075,hem+.108,d+.097,pigments.gold);
      if(i===1 || i===2)crest(mesh,p,(a+b)/2,y-.28,d+.095,Math.min(.17,span*.30),pigments.giltLight);
    }
  }

  // Nine world-locked tiles cover the local breeze. Keep a tile when turning,
  // replace it only after walking out of range, and never simulate on the CPU.
  function petalField(trees,buffer){
    // 14 m visible in driftPetal + 3 m of canopy spread + 3 m of wind.
    const range=14,pad=6,size=range+pad,tiles=[];
    const [petal]=template('petal');
    // Fan out from the notch, retaining the curved lobes with six facets.
    const rim=[8,10,11,2,3,4,6],corners=[];
    for(let i=1;i<rim.length;i++)corners.push(petal.vertices[7],petal.vertices[rim[i]],petal.vertices[rim[i-1]]);
    function build(x,z){
      let seed=Math.imul(x,73856093)^Math.imul(z,19349663);
      function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
      const local=trees.filter(t=>t.x>=x && t.x<x+size && t.z>=z && t.z<z+size);
      const rounds=24,scattered=6;
      const data=new Float32Array(rounds*(scattered+local.length)*corners.length*10);
      let at=0;
      function scatter(px,pz,height){
        const y=Campus.ground(px,pz)+.27,phase=random(),spin=random(),scale=.79+random()*.51;
        // The unlit material uses the normal slot for the corner relative to
        // the centre. Each triangle therefore follows the same tumbling arc.
        for(const [u,v,w] of corners){
          data[at++]=px;data[at++]=y;data[at++]=pz;
          data[at++]=u*scale;data[at++]=v*scale;data[at++]=w*scale;
          data[at++]=phase;data[at++]=spin;data[at++]=height;data[at++]=Lake3D.Mesh.springPetal;
        }
      }
      // Interleave the canopy and the wider scattering along the paths so
      // a lower quality draw can take a prefix of exactly the same buffer.
      for(let i=0;i<rounds;i++){
        for(let j=0;j<scattered;j++)scatter(x+random()*size,z+random()*size,4.6+random()*2.5);
        for(const t of local){
          const angle=tau*random(),reach=t.h*(.09+.26*random());
          scatter(t.x+reach*Math.cos(angle),t.z+reach*Math.sin(angle),t.h*(.66+.26*random()));
        }
      }
      const mesh=buffer(data,true);
      return {mesh,light:{...mesh,count:mesh.count*2/3}};
    }
    let cx,cz;
    function release(){
      for(const tile of tiles)tile.batch?.mesh.dispose();
      tiles.length=0;cx=cz=undefined;
    }
    function draw(eye,seen,submit,low){
      const ix=Math.floor(eye[0]/size),iz=Math.floor(eye[2]/size);
      if(ix!==cx || iz!==cz){
        cx=ix;cz=iz;
        for(let i=tiles.length-1;i>=0;i--){
          const tile=tiles[i];
          if(Math.abs(tile.ix-ix)<=1 && Math.abs(tile.iz-iz)<=1)continue;
          tile.batch?.mesh.dispose();tiles.splice(i,1);
        }
        for(let a=ix-1;a<=ix+1;a++)for(let b=iz-1;b<=iz+1;b++){
          if(tiles.some(t=>t.ix===a && t.iz===b))continue;
          const x=a*size,z=b*size;
          tiles.push({ix:a,iz:b,x,z,min:[x-pad,0,z-pad],max:[x+size+pad,16,z+size+pad]});
        }
      }
      for(const tile of tiles){
        if(LakeSpatial.distanceSquared(tile,eye)>range*range || !seen(tile))continue;
        const batch=tile.batch??=build(tile.x,tile.z);
        submit(low ? batch.light : batch.mesh);
      }
    }
    return {draw,release};
  }

  const cherries=['cherry501','cherry502','cherry506','cherry190'];
  function cherryTree(mesh,x,z,y,h,index,ground) {
    const phase=.52+index*1.37;
    place(mesh,cherries[index%cherries.length],frame(x,z,phase),y,h/6.1);
    const detail=mesh.details||mesh;
    if(index%3!==1)place(detail,'flowerBed',frame(x,z,phase),y+.11,h/6.1);
    for(let i=0;i<35;i++){
      const angle=phase+i*2.40, radius=h*(.08+.51*((i*17)%37)/37);
      const px=x+Math.cos(angle)*radius,pz=z+Math.sin(angle)*radius,floor=ground(px,pz)+.265,w=.04+.012*(i%4);
      detail.quad([px-w,floor,pz],[px-w*.3,floor+.01,pz+w*.48],[px+w,floor,pz+w*.14],
        [px+w*.12,floor,pz-w*.48],i%3 ? colors.petal : colors.petalDeep,bloom,up);
    }
  }

  const stallWidth=3.65,stallDepth=1.68;
  function stall(mesh,p,y,dye,tea) {
    const r=stallWidth/2,d=stallDepth/2;
    for(const u of [-r,r])for(const v of [-d,d])
      mesh.beam(p(u,y-.04,v),p(u,y+2.61,v),.075,wood,6,.95,matte);
    // Raised counter, stock shelf and a shadowed back wall below the sloping cloth awning.
    wall(mesh,p,-r,r,y+.12,y+1.02,d,cedar);
    wall(mesh,p,-r,r,y+.16,y+2.16,-d,wood);
    for(const v of [d,-d])wall(mesh,p,-r-.10,r+.10,y+.93,y+1.03,v+.10,beam);
    mesh.quad(p(-r-.10,y+1.03,-d),p(-r-.10,y+1.03,d+.13),p(r+.10,y+1.03,d+.13),p(r+.10,y+1.03,-d),plaster,matte,up);
    for(const u of [-r,r])
      mesh.quad(p(u,y+.12,-d),p(u,y+1.01,-d),p(u,y+1.01,d),p(u,y+.12,d),wood,matte);
    place(mesh,'marketRoof',p,y+2.60);
    valance(mesh,p,-r-.21,r+.21,y+2.55,d+.13,dye);
    for(const s of [-1,1]){
      mesh.beam(p(s*(r-.13),y+2.72,-.15),p(s*(r-.13),y+2.24,-.15),.018,beam,4);
      lantern(mesh,p(s*(r-.13),y+2.04,-.15),.17,tea ? 1 : 2,Math.PI);
    }
    for(let i=0;i<5;i++){
      const u=(i-2)*.54, [x,,z]=p(u,y,.22);
      if(tea){
        mesh.ellipsoid(x,y+1.15,z,.15,.14,.15,i%2 ? 0x849c91 : 0xc59875,matte,9,4);
        mesh.beam([x,y+1.25,z],[x,y+1.29,z],.105,ink,8,.78,matte);
      }else{
        mesh.beam(p(u-.12,y+1.06,.44),p(u+.13,y+1.42,.12),.024,cedar,5);
        for(let j=0;j<3;j++){
          const [px,py,pz]=p(u-.07+j*.073,y+1.16+j*.102,.36-j*.09);
          mesh.ellipsoid(px,py,pz,.094,.091,.094,[0x91aa78,paper,0xe6a2a8][j],matte,7,4);
        }
      }
    }
  }

  function layout(mapPoint,ground,buildingAt,isWater) {
    const trees=[],stalls=[],strings=[],standards=[],obstacles=[];
    const gatePoint=mapPoint(CampusPlan.sakuraGate), gate=frame(...gatePoint,Math.PI/2);
    const gateY=ground(...gatePoint)+.23;
    function obstacle(x,z,rx,rz) {obstacles.push({x,z,rx,rz});}
    for(const u of [-2.86,2.86]){
      const [x,,z]=gate(u,0,0);obstacle(x,z,.43,.43);
      const [lx,,lz]=gate(Math.sign(u)*4.05,0,1.35);obstacle(lx,lz,.34,.34);
    }
    for(const [px,pz,yaw,dye,tea] of [
      [663.8,753.0,0,0,false],[684.8,765.4,Math.PI,1,true],[706.3,752.7,0,2,true],
      [729.3,766.2,Math.PI,0,false],[772.0,753.7,0,1,false],[619.0,713.2,.76,2,true],
    ]){
      const [x,z]=mapPoint([px,pz]),p=frame(x,z,yaw);stalls.push({p,y:ground(x,z)+.20,dye:dyes[dye],tea});
      const c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
      obstacle(x,z,(stallWidth*c+stallDepth*s)/2,(stallWidth*s+stallDepth*c)/2);
    }
    for(const [px,pz,angle] of [[673,759.2,.17],[711,759.5,-.22],[750,759.9,.14]]){
      const [x,z]=mapPoint([px,pz]),p=frame(x,z,Math.PI/2+angle),y=ground(x,z);
      strings.push({p,y});
      for(const u of [-4.65,4.65]){
        const [xx,,zz]=p(u,0,0);obstacle(xx,zz,.12,.12);
      }
    }
    for(const [i,[px,pz]] of [[640,766],[658,752],[686,766],[704,753],[736,766],[754,752],[783,766],
      [618,719],[632,696],[656,679],[652,646],[800,704]].entries()){
      const [x,z]=mapPoint([px,pz]);if(buildingAt(x,z,.3)||isWater([x,z]))continue;
      standards.push({p:frame(x,z,i%2 ? -.45 : Math.PI-.45),y:ground(x,z)+.15});
      obstacle(x,z,.15,.15);
    }
    const planting=[
      [636,765,6.1],[642,752,6.7],[656,765,7.6],[658,751,8.2],[670,764.2,7.6],[678,753.8,7.1],
      [691,751.4,8.3],[698,766,6.9],[716,752,7.2],[720,765,8.5],[738,752.4,7.7],[747,766.5,7.0],
      [758,753.2,7.8],[766,766,8.0],[778,752,6.9],[790,766.6,7.7],[806,761,7.1],
      [619,728,6.3],[625,741,7.2],[662,731,6.2],[671,750,5.6],[742,719,6.1],[756,737,6.6],
      [802,738,7.1],[805,726,6.0],[799,713,7.4],[830,704,6.3],[611,710,6.7],[606,740,7.3],
      [606,698,6.4],[619,699,7.2],[635,690,6.9],[654,686,7.3],[678,685,7.8],[711,693,7.4],
      [749,700,6.9],[780,700,7.1],[811,688,6.6],[821,712,7.2],[620,753,7.0],[620,767,8.1],
      [650,613.8,6.1],[642,619.8,6.3],[658.4,627,7.0],[653,640,7.2],[650,657,7.0],[643,675,7.1],
      [568,657,5.8],[583,674,6.2],[598,686,7.2],[534,707,6.2],[524,693,6.6],[576,715,7.6],
    ];
    for(const [i,[px,pz,h]] of planting.entries()){
      const [x,z]=mapPoint([px,pz]);
      if(buildingAt(x,z,.60) || isWater([x,z]))continue;
      if(obstacles.some(o=>Math.abs(x-o.x)<o.rx+.75 && Math.abs(z-o.z)<o.rz+.75))continue;
      trees.push({x,z,y:ground(x,z)+.11,h,index:i});
      obstacle(x,z,h*.048,h*.048);
    }
    const [west,north]=mapPoint([515,596]),[east,south]=mapPoint([843,780]);
    function blocks(x,z,margin=0) {
      if(x<west-margin || x>east+margin || z<north-margin || z>south+margin)return false;
      return obstacles.some(o=>Math.abs(x-o.x)<o.rx+margin && Math.abs(z-o.z)<o.rz+margin);
    }
    function dress(mesh) {
      place(mesh,'festivalGate',gate,gateY);
      for(const side of [-1,1]){
        const [x,,z]=gate(side*4.05,0,1.35);
        place(mesh,'stoneLantern',frame(x,z),ground(x,z)+.14,.84);
      }
      for(const {p,y} of standards)place(mesh,'silkStandard',p,y,1.12);
      for(const s of stalls)stall(mesh,s.p,s.y,s.dye,s.tea);
      for(const {p,y} of strings){
        const cable=u=>p(u,y+4.32+.70*(u/4.65)**2,0);
        for(const u of [-4.65,4.65])mesh.beam(p(u,y+.12,0),cable(u),.096,cedar,7,.70,matte);
        for(let i=0;i<8;i++){
          const u=lerp(-4.65,4.65,i/8),v=lerp(-4.65,4.65,(i+1)/8);
          mesh.beam(cable(u),cable(v),.024,beam,4,1,matte);
          const mid=(u+v)/2, [x,h,z]=cable(mid);
          mesh.beam([x,h,z],[x,h-.17,z],.016,wood,4);
          lantern(mesh,[x,h-.43,z],.22,i%3,-Math.PI/2);
        }
      }
      for(const t of trees)cherryTree(mesh,t.x,t.z,t.y,t.h,t.index,ground);
      mesh.petalTrees=trees;
    }
    return {blocks,dress};
  }

  function platform(mesh,{point,start,end},soffit) {
    for(let t=start+2.4;t<end;t+=4.8){
      const [x,y,z]=point(t,6.78,soffit-.13);
      mesh.beam([x,y,z],[x,y-.32,z],.024,beam,5);
      lantern(mesh,[x,y-.68,z],.30,Math.floor((t-start)/4.8)%3);
      mesh.beam(point(t-2.38,6.78,soffit-.12),point(t+2.38,6.78,soffit-.12),.10,wood,6,1,matte);
    }
  }
  function hangTextiles(mesh,lot,ground) {
    for(const {x,z,nx,nz,lift,scale} of SakuraTownArt.wallHangingSites(lot))
      place(mesh,'wallHanging',frame(x,z,Math.atan2(-nx,nz)),ground(x,z)+lift,scale);
  }
  function roof(mesh,site) {
    SakuraTownArt.drawFestivalRoof(site,(kind,a,b,c)=>{
      const tile=kind==='tile', mat=tile?Lake3D.Mesh.springTile:kind==='paving'?Lake3D.Mesh.springPaving:matte;
      const uv=tile ? [a,b,c].map(p=>[p[3],p[4],0]) : undefined;
      mesh.tri(a.slice(0,3),b.slice(0,3),c.slice(0,3),pigments[kind],mat,undefined,uv);
    },(x,y,z,scale,yaw)=>place(mesh,'cherry502',frame(x,z,yaw),y,scale));
  }
  return {layout,platform,hangTextiles,roof,festivalModel,petalField};
})();
