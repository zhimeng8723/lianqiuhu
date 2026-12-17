"use strict";

const Lake3D = (() => {
  // Largest cross-section in scene units that the solid LOD can omit.
  const detailWidth = .22;
  const rgb = (hex) => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
  const normal = (a, b, c) => unit(cross(sub(b, a), sub(c, a)));
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (v) => {
    const length = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / length, v[1] / length, v[2] / length];
  };

  class Mesh {
    static springMatte = 32;
    static springBlossom = 33;
    static springPaper = 34;
    static springWindow = 35;
    static springPaving = 36;
    static springTile = 37;
    static springPetal = 38;
    static cyberScreen = 39;
    static hillCrown = 40;
    static hillPetal = 44;
    static holoKoi = 41;
    static expoSteam = 42;
    // The fractional part encodes a local XY spin rate in [-.5, .5) rad/s.
    static expoGear = 43;
    static birdWing = 49;
    static butterflyWing = 50;
    static neonWing = 51;
    static tailRotor = 52;
    static tailHub = [0,2.8,5.58];
    static lodBias = [79,93,92,88,80,91,82];

    constructor(cellSize = 0, detailLOD = false) {
      this.data = [];
      this.cellSize = cellSize;
      if (cellSize) this.cells = new Map();
      if (detailLOD) this.details = new Mesh(cellSize);
    }

    // Match the centimetre coordinates in the destructible campus manifest.
    static partKey(kind,x,z) { return kind+Math.round(x*100)+":"+Math.round(z*100); }

    setPart(part) {
      this.part=part;
      if(this.details)this.details.part=part;
    }

    beginTree(x,z,lockCell=false) {
      if(!this.partition && !lockCell)return;
      const {part,anchor}=this;
      if(this.partition)this.setPart(Mesh.partKey("t",x,z));
      if(lockCell)this.anchor=this.cell(x,z);
      return ()=>{this.setPart(part);this.anchor=anchor;};
    }

    cell(x, z, material) {
      // Keep shader-animated ornaments separable from their static surroundings.
      const effectZone = material===Mesh.holoKoi ? "C" : material===Mesh.springPetal ? "D" :
        material===Mesh.expoSteam ? "F" : undefined;
      // Consecutive faces often share a cell. Avoid rebuilding its string key.
      const cx = Math.floor(x / this.cellSize), cz = Math.floor(z / this.cellSize);
      const last = this.lastCell;
      if (last && this.lastX===cx && this.lastZ===cz && last.part===this.part && last.effectZone===effectZone) return last;
      const key = cx + "," + cz + (this.part ? ","+this.part : "") +
        (effectZone ? ",effect-"+effectZone : "");
      let cell = this.cells.get(key);
      if (!cell) {
        cell = { part:this.part, effectZone, data: new Float32Array(480), used: 0,
          min: [Infinity,Infinity,Infinity], max: [-Infinity,-Infinity,-Infinity] };
        this.cells.set(key, cell);
      }
      this.lastCell = cell;
      this.lastX = cx;
      this.lastZ = cz;
      return cell;
    }

    tri(a, b, c, hex, material = 0, n = normal(a, b, c), vertexTints) {
      const color = rgb(hex);
      const cell = this.cells && (this.anchor || this.cell((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3,material));
      if (cell && cell.used+30>cell.data.length) {
        const grown=new Float32Array(cell.data.length*2);
        grown.set(cell.data);cell.data=grown;
      }
      const smooth = Array.isArray(n[0]);
      for (let i=0;i<3;i++) {
        const v = i === 0 ? a : i === 1 ? b : c;
        if (cell) for (let k=0;k<3;k++) {
          cell.min[k]=Math.min(cell.min[k],v[k]);
          cell.max[k]=Math.max(cell.max[k],v[k]);
        }
        const direction=smooth ? n[i] : n;
        const tint=vertexTints ? vertexTints[i] : color;
        if (cell) {
          // Write the fixed vertex layout directly instead of nine short set() calls per triangle.
          const at=cell.used, data=cell.data;
          data[at]=v[0]; data[at+1]=v[1]; data[at+2]=v[2];
          data[at+3]=direction[0]; data[at+4]=direction[1]; data[at+5]=direction[2];
          data[at+6]=tint[0]; data[at+7]=tint[1]; data[at+8]=tint[2];
          data[at+9]=material;
          cell.used+=10;
        } else this.data.push(...v,...direction,...tint,material);
      }
    }

    quad(a, b, c, d, hex, material = 0, n = normal(a, b, c)) {
      // At a dome pole b and c coincide. The second triangle still has area.
      if (n[0]===0 && n[1]===0 && n[2]===0) n=normal(a,c,d);
      this.tri(a, b, c, hex, material, n);
      this.tri(a, c, d, hex, material, n);
    }

    box(x, y, z, w, h, d, color, material = 0, yaw = 0) {
      const cos = Math.cos(yaw), sin = Math.sin(yaw);
      const corner = (u, v) => [x+cos*u-sin*v,y,z+sin*u+cos*v];
      const a = corner(-w/2,-d/2), b = corner(w/2,-d/2);
      const c = corner(w/2,d/2), e = corner(-w/2,d/2);
      const A = [a[0], y + h, a[2]], B = [b[0], y + h, b[2]], C = [c[0], y + h, c[2]], E = [e[0], y + h, e[2]];
      let front=this, side=this, lid=this;
      if (this.details) {
        // Only the narrow edge faces of a thin slab disappear. Keep long
        // slender rails and cables continuous even at grazing angles.
        const thinW=Math.abs(w)<=detailWidth, thinH=Math.abs(h)<=detailWidth, thinD=Math.abs(d)<=detailWidth;
        const slender=(thinW && thinH) || (thinW && thinD) || (thinH && thinD);
        if (!slender || Math.max(Math.abs(w),Math.abs(h),Math.abs(d))<=10) {
          if (thinW || thinH) front=this.details;
          if (thinD || thinH) side=this.details;
          if (thinW || thinD) lid=this.details;
        }
      }
      front.quad(a, A, B, b, color, material);
      side.quad(b, B, C, c, color, material);
      front.quad(c, C, E, e, color, material);
      side.quad(e, E, A, a, color, material);
      lid.quad(A, E, C, B, color, material);
      lid.quad(a, b, c, e, color, material);
    }

    beam(a, b, radius, color, sides = 6, taper = 1, material = 0) {
      // A thin trunk must stay with its instanced crown beyond the rail/detail cutoff.
      if (this.details && !this.part?.startsWith("t") && radius*2*Math.max(1,taper)<=detailWidth && Math.hypot(...sub(b,a))<=10)
        return this.details.beam(a,b,radius,color,sides,taper,material);
      const axis = unit(sub(b, a));
      const u = unit(cross(axis, Math.abs(axis[1]) > .8 ? [1, 0, 0] : [0, 1, 0]));
      const v = cross(axis, u);
      const point = (center, angle, r) => {
        const c = Math.cos(angle), s = Math.sin(angle);
        return [center[0]+r*(c*u[0]+s*v[0]), center[1]+r*(c*u[1]+s*v[1]), center[2]+r*(c*u[2]+s*v[2])];
      };
      let start = point(a, 0, radius), end = point(b, 0, radius * taper);
      for (let i = 0; i < sides; i++) {
        const right = (i + 1) * Math.PI * 2 / sides;
        const nextStart = point(a, right, radius), nextEnd = point(b, right, radius * taper);
        this.quad(start, nextStart, nextEnd, end, color, material);
        this.tri(b, end, nextEnd, color, material, axis);
        start = nextStart;
        end = nextEnd;
      }
    }

    ellipsoid(x, y, z, rx, ry, rz, color, material, slices = 9, rings = 5) {
      if (this.plants && material === 5) {
        // Some station and island trees have several crowns on one trunk.
        const part=this.part?.startsWith("t") ? this.part : undefined;
        this.plants.push({kind:"shrub",pose:[x,y,z,0,rx,ry,rz,color],part});
        return;
      }
      const point = (u, v) => [x + rx * Math.cos(u) * Math.sin(v), y + ry * Math.cos(v), z + rz * Math.sin(u) * Math.sin(v)];
      for (let i = 0; i < slices; i++) {
        const u = i * Math.PI * 2 / slices, next = (i + 1) * Math.PI * 2 / slices;
        for (let j = 0; j < rings; j++) {
          const v = j * Math.PI / rings, below = (j + 1) * Math.PI / rings;
          const a = point(u, v), b = point(next, v), c = point(next, below), d = point(u, below);
          const n = unit([Math.cos((u + next) / 2) * Math.sin((v + below) / 2), Math.cos((v + below) / 2), Math.sin((u + next) / 2) * Math.sin((v + below) / 2)]);
          const leafNormal=p=>unit([(p[0]-x)/(rx*rx),(p[1]-y)/(ry*ry),(p[2]-z)/(rz*rz)]);
          if (j > 0) this.tri(a, b, d, color, material, material===5 ? [a,b,d].map(leafNormal) : n);
          if (j < rings - 1) this.tri(b, c, d, color, material, material===5 ? [b,c,d].map(leafNormal) : n);
        }
      }
    }
  }

  function visitorMesh() {
    const mesh = new Mesh();
    const jacket = 0x288e86, trousers = 0x344859, skin = 0xd89972;
    for (const side of [-1, 1]) {
      const x = side * .13, step = side * .055;
      mesh.beam([x,.79,0], [x,.13,step], .105, trousers, 8, .8);
      mesh.box(x,.04,step-.043,.19,.13,.28,0x513e34);
      mesh.beam([side*.22,1.34,0], [side*.29,.94,-step], .085, jacket, 8, .8);
      mesh.ellipsoid(side*.29,.91,-step,.066,.083,.066,skin,0);
    }
    mesh.ellipsoid(0,1.06,0,.26,.39,.18,jacket,0);
    mesh.ellipsoid(0,1.56,-.015,.15,.195,.145,skin,0);
    mesh.ellipsoid(0,1.69,.005,.16,.10,.15,0x493831,0);
    mesh.box(0,.91,.12,.29,.38,.17,0xe4ab62);
    return new Float32Array(mesh.data);
  }

  function treasureMesh() {
    const mesh = new Mesh();
    const enamel = 0x19635c, brass = 0xdfae55;
    mesh.box(0,.025,0,1.08,.46,.74,enamel);
    mesh.box(0,.46,0,1.12,.075,.78,brass);
    mesh.box(0,.535,0,1.06,.12,.72,enamel);
    for (const x of [-.37,.37]) {
      mesh.box(x,.035,0,.075,.625,.745,brass);
    }
    for (const z of [-.383,.383]) mesh.box(0,.38,z,.14,.19,.04,brass);
    mesh.beam([0,.655,0],[0,.68,0],.12,brass,8);
    return new Float32Array(mesh.data);
  }

  // The street trees share the same forks in all views. Rotate the whole
  // template per tree so neighbouring crowns don't line up along the street.
  function cityTree(mesh,lod){
    const near=lod==="near",far=lod==="far";
    const leaves=[0x52613e,0x69734b,0x858851,0x9b995e,0x717c4a],trunk=0x716454;
    const point=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a)];
    mesh.beam([0,0,0],[.028,.66,0],.026,trunk,near?9:far?3:5,.44,21);
    if(far){
      mesh.ellipsoid(0,.81,0,.39,.32,.38,leaves[1],5,6,3);
      return;
    }
    let seed=73541;
    const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for(let limb=0;limb<10;limb++){
      const level=limb/10,a=limb*2.40+.15*Math.sin(limb*5.7);
      const r=(.28+.05*Math.cos(limb*3.1))*(1-.55*level),y=.54+level*.40;
      const fork=point(a,r*.72,y),end=point(a,r,y+.10),base=[.018,.34+level*.34,0];
      if(!near){
        mesh.beam(base,end,.017-.007*level,trunk,3,.35,21);
        mesh.ellipsoid(...end,.16,.115,.16,leaves[limb%5],5,5,2);
        continue;
      }
      mesh.beam(base,fork,.017-.007*level,trunk,6,.44,21);
      mesh.beam(fork,end,.007,trunk,4,.36,21);
      for(const side of [-1,0,1]){
        const tip=point(a+side*.46,r+.055,y+.13+.08*random());
        mesh.beam(fork,tip,.004,trunk,4,.35,21);
        for(let j=0;j<8;j++)for(const sign of [-1,1]){
          const t=(j+.4+.4*random())/8,angle=a+sign*(.56+random()*1.22);
          const width=.012+.014*random(),length=.045+.036*random();
          const [cx,cy,cz]=fork.map((p,k)=>p+(tip[k]-p)*t);
          const dx=Math.cos(angle),dz=Math.sin(angle),lift=length*(random()-.58);
          const leaf=(u,v,dy)=>[cx+u*dx-v*dz,cy+dy,cz+u*dz+v*dx];
          const root=leaf(0,0,0),end=leaf(length,0,lift-.003),color=leaves[Math.floor(random()*leaves.length)];
          for(const edge of [-1,1]){
            const normal=[dx*.45+edge*dz*.28,.81,dz*.45-edge*dx*.28];
            mesh.quad(root,leaf(.32*length,edge*width,lift*.35),leaf(.70*length,edge*width*.82,lift*.82),end,color,5,normal);
          }
        }
      }
    }
  }

  function pixelTree(mesh,kind,lod){
    const greens=kind==="pixelLight" ? [0x537838,0x719647,0x88ac51] : [0x3c693b,0x558344,0x68994d];
    mesh.box(0,0,0,.123,.68,.123,0x735235,3);
    if(lod==="far"){
      mesh.box(0,.51,0,.64,.51,.64,greens[1],3);
      return;
    }
    for(const [level,scale,x,z] of [[0,1,0,0],[1,.82,.075,-.07],[2,.54,-.03,.045]]){
      const y=.51+level*.16,size=.67*scale;
      mesh.box(x,y,z,size,.16,size,greens[level],3);
      if(lod==="near")for(const side of [-1,1]){
        mesh.box(x+side*size*.26,y+.16,z+side*size*.24,size*.26,.066,size*.26,greens[(level+1)%3],3);
      }
    }
  }

  // Plant vertices use negative material IDs in the vertex buffer. The two
  // backends restore the material after applying the static instance transform.
  function plantVertices(mesh){
    const data=new Float32Array(mesh.data);
    for(let i=9;i<data.length;i+=10)data[i]=-1-data[i];
    return data;
  }

  function plantModel(kind,lod) {
    if(kind==="willow" || kind==="pine")return plantVertices(InkTown.treeModel(kind,lod));
    const near=lod==="near",far=lod==="far";
    const mesh=new Mesh();
    const leaf=0xffffff, wood=0x746553;
    function crown(x,y,z,rx,ry,rz,material=5) {
      mesh.ellipsoid(x,y,z,rx,ry,rz,leaf,material,near?9:far?5:6,near?5:far?2:3);
    }
    if(kind==="city"){
      cityTree(mesh,lod);
    }else if(kind==="pixel" || kind==="pixelLight"){
      pixelTree(mesh,kind,lod);
    }else if(kind==="reed"){
      if(!far)for(const side of (near?[-1,0,1]:[0]))
        mesh.tri([-.3,0,0],[.3,0,.21],[side*.52,1,.18],leaf,5,[0,1,0]);
    }else if(kind==="shrub"){
      crown(0,0,0,1,1,1);
    }else if(kind==="grove"){
      crown(0,.51,0,.9,.49,.78,22);
    }else{
      const sapling=kind==="sapling";
      mesh.beam([0,0,0],sapling?[0,.72,0]:[.035,.68,0],kind==="stand"?.07:sapling?.03:.044,
        sapling?0x786956:wood,near?6:far?3:4,sapling?.6:.4,21);
      if(kind==="cypress") crown(0,.67,0,.19,.43,.18);
      else if(kind==="stand"){
        if(!far) for(const side of [-1,1]){
          if(near)mesh.beam([0,.37,0],[side*.54,.65,0],.042,wood,5,.35,21);
          crown(side*.54,.65,0,.57,.20,.48,22);
        }
        crown(0,.74,0,far?1.05:.89,.26,.77,22);
      }else if(far) crown(0,.76,0,.39,.32,.37);
      else for(let i=0;i<7;i++){
        const a=i*2.4, spread=.24-.14*i/7, x=spread*Math.cos(a),z=spread*Math.sin(a);
        const y=.60+.37*i/7, r=.18+.045*Math.sin(a*1.7);
        if(near && i<4)mesh.beam([0,.34+.12*i/7,0],[x,y,z],.019,wood,5,.33,21);
        if(near)crown(x,y,z,r*1.12,r*1.13,r);
        else mesh.ellipsoid(x,y,z,r*1.21,r*1.18,r*1.1,leaf,5,5,2);
      }
    }
    return plantVertices(mesh);
  }

  return { Mesh, rgb, visitorMesh, treasureMesh, plantModel, detailWidth };
})();
