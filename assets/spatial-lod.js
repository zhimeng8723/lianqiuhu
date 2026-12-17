"use strict";

const LakeSpatial = (() => {
  function bounds(){
    return {min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};
  }
  function extend(box,min,max){
    for(let i=0;i<3;i++){
      box.min[i]=Math.min(box.min[i],min[i]);
      box.max[i]=Math.max(box.max[i],max[i]);
    }
  }

  function waterCellBounds(data){
    const cells=new Map(),cellSize=48;
    for(let i=0;i<data.length;i+=30){
      const x=(data[i]+data[i+10]+data[i+20])/3,z=(data[i+2]+data[i+12]+data[i+22])/3;
      const key=Math.floor(x/cellSize)+","+Math.floor(z/cellSize);
      let cell=cells.get(key);
      if(!cell){cell=bounds();cells.set(key,cell);}
      for(let offset=i;offset<i+30;offset+=10)for(let axis=0;axis<3;axis++){
        const value=data[offset+axis];
        cell.min[axis]=Math.min(cell.min[axis],value);
        cell.max[axis]=Math.max(cell.max[axis],value);
      }
    }
    return Array.from(cells.values());
  }

  // The two inset rows can meet in a narrow channel. Coincident corners
  // produce empty triangles even when their shore-distance attributes differ.
  function compactWater(data){
    const same=(a,b)=>data[a]===data[b] && data[a+1]===data[b+1] && data[a+2]===data[b+2];
    let used=0;
    for(let i=0;i<data.length;i+=30){
      if(same(i,i+10) || same(i+10,i+20) || same(i,i+20))continue;
      if(used!==i)data.copyWithin(used,i,i+30);
      used+=30;
    }
    return data.subarray(0,used);
  }

  // Grid surfaces are emitted as ABC, ACD, followed by the neighboring
  // quad. Join flat runs only when both outside edges stay straight. Keep
  // the original elevations, material and outline of each paved/lawn strip.
  function flatStrips(src,exact=false){
    const merged=new Float32Array(60);
    const same=(a,b)=>src[a]===src[b] && src[a+1]===src[b+1] && src[a+2]===src[b+2];
    const style=(a,b)=>src[a+6]===src[b+6] && src[a+7]===src[b+7] && src[a+8]===src[b+8] && src[a+9]===src[b+9];
    const turn=(a,b,c)=>(src[b]-src[a])*(src[c+2]-src[b+2])-(src[b+2]-src[a+2])*(src[c]-src[b]);
    function quad(i){
      if(i+60>src.length || (src[i+9]!==1 && src[i+9]!==6) || src[i+4]!==1)return false;
      const b=i+10,c=i+20,d=i+50;
      if(!same(i,i+30) || !same(c,i+40) || !style(i,i+30) || src[i+34]!==1 ||
        src[i+1]!==src[b+1] || src[i+1]!==src[c+1] || src[i+1]!==src[d+1])return false;
      // The unsnapped surface may be seen up close. Reject interpolated
      // normals and tints, even if the first corner of each triangle matches.
      if(exact)for(let j=i;j<i+60;j+=10){
        if(src[j+3]!==0 || src[j+4]!==1 || src[j+5]!==0 || !style(i,j))return false;
      }
      // Snapping can fold a narrow trapezoid over itself. Preserve its
      // original triangle split unless the perimeter still bounds a convex face.
      const ab=turn(i,b,c),bc=turn(b,c,d),cd=turn(c,d,i),da=turn(d,i,b);
      if(exact)return Math.min(ab,bc,cd,da)>0 || Math.max(ab,bc,cd,da)<0;
      return Math.min(ab,bc,cd,da)>=0 || Math.max(ab,bc,cd,da)<=0;
    }
    function straight(a,b,c){
      const ux=src[b]-src[a],uz=src[b+2]-src[a+2],vx=src[c]-src[b],vz=src[c+2]-src[b+2];
      const cross=ux*vz-uz*vx;
      if(exact)return ux*vx+uz*vz>0 && cross===0;
      return ux*vx+uz*vz>=0 && cross*cross<=1e-10*((ux+vx)**2+(uz+vz)**2);
    }
    let used=0,copyStart=0;
    for(let i=0;i<src.length;){
      if(!quad(i)){i+=30;continue;}
      let a=i,b=i+10,c=i+20,d=i+50, next=i+60;
      while(quad(next) && style(a,next)){
        if(same(d,next) && same(c,next+10) && straight(a,d,next+50) && straight(b,c,next+20)){
          d=next+50;c=next+20;
        }else if(same(b,next) && same(c,next+50) && straight(a,b,next+10) && straight(d,c,next+20)){
          b=next+10;c=next+20;
        }else break;
        next+=60;
      }
      if(next>i+60){
        let at=0;
        for(const k of [a,b,c,a,c,d]){
          merged.set(src.subarray(k,k+10),at);at+=10;
        }
        if(used!==copyStart)src.copyWithin(used,copyStart,i);
        used+=i-copyStart;src.set(merged,used);used+=60;copyStart=next;
      }
      i=next;
    }
    if(used!==copyStart)src.copyWithin(used,copyStart);
    return used+src.length-copyStart;
  }

  // Run after the distant mesh and occluders have been built. Compact only
  // the base surface, retaining each dense run's visibility and LOD bounds.
  function compactGround(cells){
    for(const cell of cells){
      const {data,baseCount}=cell;
      if(baseCount<12)continue;
      const baseEnd=baseCount*10;
      let used=0;
      if(cell.runs || data.length>=2400*30){
        cell.runs??=denseRuns(cell);
        for(const run of cell.runs){
          if(run.detail){run.first-=baseCount-used/10;continue;}
          const start=run.first*10;
          const size=flatStrips(data.subarray(start,start+run.count*10),true);
          if(used!==start)data.copyWithin(used,start,start+size);
          run.first=used/10;run.count=size/10;
          used+=size;
        }
      }else used=flatStrips(data.subarray(0,baseEnd),true);
      if(used===baseEnd)continue;
      data.copyWithin(used,baseEnd);
      cell.data=data.subarray(0,used+data.length-baseEnd);
      cell.baseCount=used/10;
      // Prefer the exact base if snapping no longer saves faces. Keep its
      // slot in both packs so its neighbours still draw as one range.
      if(cell.distant && cell.distant.length>=used)cell.distant=cell.data.subarray(0,used);
    }
  }

  // Adjacent chunks may switch LOD independently. Pin any column used
  // across a chunk boundary, including the ends of long shoreline triangles.
  function distantSolids(cells,size){
    const locked=new Set();
    // A grid snap can collapse the whole trunk of an individually owned tree.
    const dense=cells.filter(c=>c.baseCount>=120 && !c.part?.startsWith("t"));
    // A collision only pins an extra column. Use the float bits directly to
    // avoid allocating string keys for millions of repeated vertex positions.
    const columnKey=(x,z)=>Math.imul(x===0x80000000?0:x,0x9e3779b1)^(z===0x80000000?0:z);
    for(const c of cells){
      const [ix,iz]=c.key.split(",").map(Number);
      const x0=ix*size,z0=iz*size;
      const bits=new Uint32Array(c.data.buffer,c.data.byteOffset,c.data.length);
      for(let i=0;i<c.baseCount*10;i+=10){
        const x=c.data[i],z=c.data[i+2];
        if(x<x0 || x>=x0+size || z<z0 || z>=z0+size)locked.add(columnKey(bits[i],bits[i+2]));
      }
    }
    for(const c of dense){
      const baseEnd=c.baseCount*10;
      const out=c.data.slice(0,baseEnd);
      const bits=new Uint32Array(out.buffer);
      // Collapse nearby columns horizontally. Preserve elevations so a path,
      // grass and steps layered centimeters apart retain their depth order.
      for(let i=0;i<baseEnd;i+=10){
        if(locked.has(columnKey(bits[i],bits[i+2])))continue;
        out[i]=Math.round(out[i]/2)*2;out[i+2]=Math.round(out[i+2]/2)*2;
      }
      // Merge after snapping: a shared diagonal edge can turn into a
      // staircase on the distant grid and must keep its intermediate corners.
      const end=flatStrips(out);
      let used=0;
      for(let i=0;i<end;i+=30){
        const a=i,b=a+10,e=a+20;
        const ux=out[b]-out[a],uy=out[b+1]-out[a+1],uz=out[b+2]-out[a+2];
        const vx=out[e]-out[a],vy=out[e+1]-out[a+1],vz=out[e+2]-out[a+2];
        if(uy*vz===uz*vy && uz*vx===ux*vz && ux*vy===uy*vx)continue;
        if(i!==used)out.copyWithin(used,i,i+30);
        used+=30;
      }
      if(used<baseEnd*.8){
        c.distant=out.slice(0,used);
        for(const i of [0,2]){c.min[i]-=1;c.max[i]+=1;}
      }
    }
  }

  // Combine sparsely populated terrain tiles. Near architecture stays in
  // smaller chunks for frustum and occlusion tests.
  function mergeSparse(cells){
    const groups=new Map(), result=[];
    for(const c of cells){
      if(c.part || c.detailBounds || c.baseCount>1500 || c.distant){result.push(c);continue;}
      const [x,z]=c.key.split(",").map(Number);
      const key=Math.floor(x/4)+","+Math.floor(z/4);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(c);
    }
    for(const group of groups.values()){
      if(group.length===1){result.push(group[0]);continue;}
      const baseCount=group.reduce((n,c)=>n+c.baseCount,0);
      const merged={...bounds(),key:group[0].key,baseCount,data:new Float32Array(baseCount*10)};
      let offset=0;
      for(const c of group){
        merged.data.set(c.data,offset);offset+=c.data.length;
        extend(merged,c.min,c.max);
      }
      result.push(merged);
    }
    return result;
  }

  // Shared by the campus colour pass and the activities' depth meshes. A
  // zero foliage budget (aerial views and shadow maps) keeps only silhouettes.
  function treeLevel(distanceSq,range,limits){
    if(range && limits){
      if(distanceSq>=limits.cutoffSq)return null;
      return distanceSq<Math.min(limits.mid,range*.70)**2 ? "mid" : "far";
    }
    return distanceSq<(range*.22)**2 ? "near" : distanceSq<(range*.70)**2 ? "mid" : "far";
  }
  function reedLevel(distanceSq,range){
    return distanceSq<(range*.08)**2 ? "near" : distanceSq<(range*.22)**2 ? "mid" : null;
  }

  // The centre only decides which neighbours share a batch. Use the union
  // of the full rotated bounds for every visibility and LOD decision.
  function regions(cells,size){
    const map=new Map();
    for(const cell of cells){
      const {min,max,realOnly,effectZone}=cell;
      const x=Math.floor((min[0]+max[0])/(2*size)),z=Math.floor((min[2]+max[2])/(2*size));
      const key=x+","+z+(realOnly?",real":"")+(effectZone||"");
      let region=map.get(key);
      if(!region){
        region={...bounds(),realOnly,effectZone,cells:[]};
        map.set(key,region);
      }
      region.cells.push(cell);
      extend(region,min,max);
    }
    return [...map.values()];
  }

  function plants(items,model,firstInstance=0){
    const kinds=new Map();
    for(const {kind,pose,realOnly=false,part} of items){
      if(!kinds.has(kind)){
        const meshes=model ? model(kind) : {
          near:Lake3D.plantModel(kind,"near"),mid:Lake3D.plantModel(kind,"mid"),far:Lake3D.plantModel(kind,"far")
        };
        const local=bounds();
        for(const data of Object.values(meshes))for(let i=0;i<data.length;i+=10){
          const p=data.subarray(i,i+3);extend(local,p,p);
        }
        kinds.set(kind,{...meshes,local,cells:new Map()});
      }
      const {cells,local}=kinds.get(kind),[x,y,z,yaw,sx,sy,sz]=pose;
      // Keep sparse field groves batched, and use finer cells for small ground cover.
      const size=model || kind==="reed" ? 12 : kind==="grove" ? 48 : 32;
      const cellX=Math.floor(x/size),cellZ=Math.floor(z/size);
      const key=cellX+","+cellZ+(realOnly ? ",real" : "")+(part ? ",crown" : "");
      if(!cells.has(key))cells.set(key,{...bounds(),x:cellX,z:cellZ,poses:[],realOnly});
      const cell=cells.get(key), cos=Math.cos(yaw),sin=Math.sin(yaw);
      for(const u of [local.min[0]*sx,local.max[0]*sx])for(const w of [local.min[2]*sz,local.max[2]*sz]){
        const px=x+u*cos-w*sin,pz=z+u*sin+w*cos;
        extend(cell,[px,y+local.min[1]*sy,pz],[px,y+local.max[1]*sy,pz]);
      }
      cell.poses.push(pose);
      if(part)(cell.parts??=[]).push(part);
    }
    const data=new Float32Array(items.length*8),groups=[];
    let first=0;
    for(const [kind,{cells:map,near,mid,far}] of kinds){
      const sorted=[...map.values()].sort((a,b)=>a.z-b.z||a.x-b.x);
      const blocks=regions(sorted,model || kind==="reed" ? 96 : kind==="grove" ? 576 : 192);
      const cells=blocks.flatMap(block=>block.cells);
      const levelAt=model ? undefined : kind==="reed" ? reedLevel : treeLevel;
      const ownsTree=kind==="tree" || (!model && kind!=="shrub" && kind!=="reed");
      const tree=ownsTree || kind.startsWith("cherry");
      groups.push({kind,cells,blocks,near,mid,far,levelAt,tree});
      for(const c of cells){
        c.first=firstInstance+first;c.count=c.poses.length;
        if(ownsTree){
          c.parts=c.poses.map(([x,,z])=>Lake3D.Mesh.partKey("t",x,z));
        }
        for(const pose of c.poses)data.set(pose,8*first++);
        delete c.poses;
      }
      for(const block of blocks){
        const last=block.cells[block.cells.length-1];
        block.first=block.cells[0].first;
        block.count=last.first+last.count-block.first;
      }
    }
    return {groups,data};
  }

  function distanceSquared(box,p){
    const dx=Math.max(0,box.min[0]-p[0],p[0]-box.max[0]);
    const dy=Math.max(0,box.min[1]-p[1],p[1]-box.max[1]);
    const dz=Math.max(0,box.min[2]-p[2],p[2]-box.max[2]);
    return dx*dx+dy*dy+dz*dz;
  }
  const distance=(box,p)=>Math.sqrt(distanceSquared(box,p));
  function farthestSquared({min,max},p){
    const x=Math.max(max[0]-p[0],p[0]-min[0]);
    const y=Math.max(max[1]-p[1],p[1]-min[1]);
    const z=Math.max(max[2]-p[2],p[2]-min[2]);
    return x*x+y*y+z*z;
  }

  // A part can own several pieces of a building, or a trunk and a set of
  // instanced crowns. Index them once, only for scenes that support removal.
  function partRegions(groups){
    const index=new Map();
    function add(key,box){
      let boxes=index.get(key);
      if(!boxes){boxes=[];index.set(key,boxes);}
      boxes.push(box);
    }
    for(const group of groups)for(const cell of group.cells){
      if(cell.part)add(cell.part,group);
      if(cell.parts)for(const key of cell.parts){
        add(key,group);
        add(key,cell);
      }
    }
    return index;
  }

  // Dense station cells often span a whole block because a single wall or
  // roof crosses it. Bound consecutive runs without duplicating or moving
  // vertices. Keep detail separate so an off-screen railing costs no draw.
  function denseRuns(cell){
    const runs=[],{data,baseCount}=cell;
    for(let first=0;first<data.length/10;){
      const detail=first>=baseCount;
      const end=Math.min(first+288*3,detail ? data.length/10 : baseCount);
      const run={...bounds(),first,count:end-first,detail};
      for(let i=first*10;i<end*10;i+=10)for(let k=0;k<3;k++){
        run.min[k]=Math.min(run.min[k],data[i+k]);
        run.max[k]=Math.max(run.max[k],data[i+k]);
      }
      runs.push(run);first=end;
    }
    return runs;
  }

  // Read the tiles directly instead of concatenating them into another full-size
  // array first. Synchronous GPU uploads can reuse the same scratch space.
  function indexedMesh(parts,count,buffer,scratch){
    const slots=scratch.slots??=new Int32Array(4096);
    if(!(scratch.words?.length>=count*10)){
      scratch.words=new Uint32Array(count*10);
      scratch.indices=new Uint32Array(count);
    }
    const {words:packed,indices}=scratch;
    slots.fill(-1);
    let used=0,n=0;
    for(const part of parts){
      const words=new Uint32Array(part.buffer,part.byteOffset,part.length);
      for(let i=0;i<words.length;i+=10,n++){
        const hash=Math.imul(words[i],73856093)^Math.imul(words[i+1],19349663)^Math.imul(words[i+2],83492791);
        const slot=(hash^(hash>>>16))&(slots.length-1);
        const previous=slots[slot];
        // A collision can only miss a reuse. Compare all ten words including
        // normal, colour and material, and keep the original triangle order.
        let k=0;
        if(previous>=0)while(k<10 && words[i+k]===packed[previous+k])k++;
        if(k===10){indices[n]=previous/10;continue;}
        slots[slot]=used;
        indices[n]=used/10;
        for(let j=0;j<10;j++)packed[used++]=words[i+j];
      }
    }
    // WebGL reserves 0xffff for primitive restart. Choose the format by the
    // compact vertex count, even when there are more than 65535 indices.
    const small=used/10<=65535;
    if(used*4+count*(small?2:4)>count*40*.875)return null;
    let elements=indices.subarray(0,count);
    if(small){
      if(!(scratch.shorts?.length>=count))scratch.shorts=new Uint16Array(count);
      scratch.shorts.set(elements);
      elements=scratch.shorts.subarray(0,count);
    }
    return buffer(new Float32Array(packed.buffer,0,used),false,elements);
  }

  // Bounds refer to draw order, so indexed and flat meshes share the same
  // ranges. A parent covers eight consecutive clusters in the same buffer.
  const clusterVertices=96*3,clustersPerBlock=8;
  function drawBounds(parts,size){
    const leaves=[],blocks=[];
    let vertex=0,leaf,block;
    for(const data of parts)for(let i=0;i<data.length;i+=10,vertex++){
      if(vertex%clusterVertices===0){
        if(leaves.length%clustersPerBlock===0){
          block=bounds();blocks.push(block);
        }
        leaf=bounds();leaves.push(leaf);
      }
      // Animated vertices can move outside the static bounds in the shader.
      const material=data[i+9];
      if(material===30 || material===31 || material>=38){
        leaf.dynamic=block.dynamic=true;
      }
      for(let k=0;k<3;k++){
        leaf.min[k]=Math.min(leaf.min[k],data[i+k]);
        leaf.max[k]=Math.max(leaf.max[k],data[i+k]);
      }
      if((vertex+1)%clusterVertices===0 || (vertex+1)*10===size)extend(block,leaf.min,leaf.max);
    }
    return {leaves,blocks,step:clusterVertices,stride:clusterVertices*clustersPerBlock};
  }

  function pack(parts,buffer,scratch,refine=true){
    const size=parts.reduce((n,part)=>n+part.length,0);
    if(!size)return null;
    let mesh=scratch && size>=256*10 ? indexedMesh(parts,size/10,buffer,scratch) : null;
    if(!mesh){
      if(parts.length===1)mesh=buffer(parts[0]);
      else{
        const data=new Float32Array(size);
        let offset=0;
        for(const part of parts){data.set(part,offset);offset+=part.length;}
        mesh=buffer(data);
      }
    }
    if(refine && size>=clusterVertices*20)mesh.drawBounds=drawBounds(parts,size);
    return mesh;
  }

  // Pack neighboring cells in draw order for both LODs. Cells whose original
  // geometry already fits the distant budget share a single copy on the GPU.
  function uploadSolids(cells,buffer,refine=false,scratch){
    const groups=new Map();
    for(const cell of cells){
      const [x,z]=cell.key.split(",").map(Number);
      const key=Math.floor(x/4)+","+Math.floor(z/4);
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(cell);
    }
    // A sparse outer tile is often the only cell in its original 192 m
    // group. Pack these tiles together without changing their leaf bounds.
    const batches=[],sparse=[];
    for(const batch of groups.values()){
      const [cell]=batch;
      if(batch.length===1 && !cell.part && !cell.detailBounds && !cell.distant)sparse.push(cell);
      else batches.push(batch);
    }
    for(const region of regions(sparse,768))batches.push(region.cells);
    return batches.map(cells=>{
      const group={...bounds(),cells:[]};
      const farBuffer=pack(cells.map(c=>c.distant??c.data.subarray(0,c.baseCount*10)),buffer,scratch,refine);
      group.far=farBuffer;
      group.hasDistant=cells.some(c=>c.distant);
      group.hasDetail=cells.some(c=>c.detailBounds);
      const nearBuffer=pack(cells.filter(c=>c.distant || c.detailBounds).map(c=>c.data),buffer,scratch,refine);
      let farFirst=0,nearFirst=0;
      for(const c of cells){
        const far={source:farBuffer,first:farFirst,count:c.distant?c.distant.length/10:c.baseCount};
        farFirst+=far.count;
        let mesh=far;
        if(c.distant || c.detailBounds){
          mesh={source:nearBuffer,first:nearFirst,count:c.data.length/10};
          nearFirst+=mesh.count;
        }
        const runs=refine ? c.runs??(mesh.count>=2400*3 ? denseRuns(c) : null) : null;
        group.cells.push({part:c.part,min:c.min,max:c.max,mesh,far,baseCount:c.baseCount,detailBounds:c.detailBounds,runs});
        extend(group,c.min,c.max);
      }
      return group;
    });
  }

  // Both worlds keep contiguous silhouettes. Only the virtual world's
  // detail pages are streamed by the main camera.
  function townRegions(cells,buffer,pages,scratch){
    const groups=regions(cells.map(({data,baseCount=data.length/10,detailBounds,min,max,part,effectZone})=>{
      const cell={min,max,part,effectZone,base:data.subarray(0,baseCount*10)};
      if(detailBounds && baseCount*10<data.length){
        if(pages){
          // Copy just the streamed tail so the large construction buffers can be collected.
          cell.page={...detailBounds,effectZone,data:data.slice(baseCount*10),mesh:null};
          pages.push(cell.page);
        }else cell.page={...detailBounds,mesh:pack([data.subarray(baseCount*10)],buffer,scratch)};
      }
      return cell;
    }),96);
    for(const region of groups){
      region.hasDetail=region.cells.some(c=>c.page);
      const parts=[];
      let offset=0;
      for(const cell of region.cells){
        parts.push(cell.base);cell.first=offset;cell.count=cell.base.length/10;
        offset+=cell.count;delete cell.base;
      }
      if(offset)region.mesh=pack(parts,buffer,scratch);
    }
    return groups;
  }

  function virtualRegions(cells,buffer,scratch){
    const pages=[],groups=townRegions(cells,buffer,pages,scratch);
    let origin,radius,activeZone,queue=[];
    function update(eye,range,zone){
      if(!eye && !origin)return;
      if(!eye || !origin || range!==radius || zone!==activeZone || eye.some((x,i)=>Math.abs(x-origin[i])>4)){
        origin=eye && [...eye];radius=range;activeZone=zone;queue=[];
        for(const page of pages){
          const d=eye ? distanceSquared(page,eye) : Infinity;
          if(page.mesh){
            if(!eye || d>(range+36)**2){page.mesh.dispose();page.mesh=null;}
          }else if(eye && (!page.effectZone || page.effectZone===zone) && d<=(range+14)**2)queue.push({page,d});
        }
        queue.sort((a,b)=>b.d-a.d);
      }
      // Allow a single oversized page to make progress, and spread a cold arrival over frames.
      const budget=1536*1024;
      let bytes=0;
      while(queue.length){
        const {page}=queue[queue.length-1];
        if(bytes && bytes+page.data.byteLength>budget)break;
        page.mesh=buffer(page.data,true);bytes+=page.data.byteLength;queue.pop();
      }
    }
    return {groups,update};
  }

  // Use only actual opaque faces. A rectangle or convex hull fitted to a
  // station would incorrectly seal its entrances and windows.
  function occluders(c){
    const d=c.data, walls=[],floors=[];
    for(let i=0;i<c.baseCount*10;i+=30){
      // Glass panels also write opaque color and depth in the main pass.
      // Only their actual triangles qualify, never the empty door bays.
      if(d[i+9]===5 || d[i+9]===22)continue;
      const ax=d[i+10]-d[i],ay=d[i+11]-d[i+1],az=d[i+12]-d[i+2];
      const bx=d[i+20]-d[i],by=d[i+21]-d[i+1],bz=d[i+22]-d[i+2];
      const side=Math.abs(ay*bz-az*by)+Math.abs(ax*by-ay*bx);
      const horizontal=Math.abs(az*bx-ax*bz), area=side+horizontal;
      if(area<=12)continue;
      // Mesh.quad emits ABC, ACD. Merge coplanar pairs. Testing all four
      // edge half-spaces retains only their interior, even at concave corners.
      let quad=false;
      if(i+60<=c.baseCount*10 && d[i+9]===d[i+39]){
        quad=[0,1,2].every(k=>d[i+k]===d[i+30+k] && d[i+20+k]===d[i+40+k])
          && Math.abs((ay*bz-az*by)*(d[i+50]-d[i])+(az*bx-ax*bz)*(d[i+51]-d[i+1])
            +(ax*by-ay*bx)*(d[i+52]-d[i+2]))<.001;
      }
      const faces=side>horizontal?walls:floors;
      faces.push({i,area:quad?2*area:area,quad});
      if(quad)i+=30;
    }
    const largest=(list,limit)=>list.sort((a,b)=>b.area-a.area).slice(0,limit);
    return largest(walls,96).concat(largest(floors,24)).map(({i,quad,area})=>{
      const points=(quad?[0,10,20,50]:[0,10,20]).map(k=>[d[i+k],d[i+k+1],d[i+k+2]]);
      const box=bounds();
      for(const p of points)extend(box,p,p);
      return {...box,points,area};
    });
  }

  // Rank once per neighborhood, then rasterize a bounded number of faces
  // while walking or turning. The mask itself always uses the current eye.
  function nearbyFaces(sources,center){
    const ranked=[];
    for(const c of sources){
      if(distance(c,center)>100)continue;
      for(const face of c.faces){
        const d=distance(face,center);
        if(d<96)ranked.push({face,weight:face.area/(36+d*d)});
      }
    }
    return ranked.sort((a,b)=>b.weight-a.weight).slice(0,96).map(item=>item.face);
  }

  function coversView(mask,v){
    if(!mask || mask.eye.some((x,i)=>x!==v.eye[i]))return false;
    for(const x of [-1,1])for(const y of [-1,1]){
      // Test slightly outside the viewport to account for subpixel jitter.
      const ray=v.forward.map((n,i)=>n+1.01*(x*v.right[i]/v.fx+y*v.up[i]/v.fy));
      const dot=a=>ray[0]*a[0]+ray[1]*a[1]+ray[2]*a[2], z=dot(mask.forward);
      if(z<=0 || z*v.near>=mask.near || Math.abs(dot(mask.right)*mask.fx)>z || Math.abs(dot(mask.up)*mask.fy)>z)return false;
    }
    return true;
  }

  const maskWidth=48,maskHeight=27;
  function cameraPoint(out,v,x,y,z){
    x-=v.eye[0];y-=v.eye[1];z-=v.eye[2];
    const {right,up,forward}=v;
    out[0]=(x*right[0]+y*right[1]+z*right[2])*v.fx;
    out[1]=(x*up[0]+y*up[1]+z*up[2])*v.fy;
    out[2]=x*forward[0]+y*forward[1]+z*forward[2];
  }

  // Reuse the same camera, clipped polygon and edge storage across faces.
  // Only the finished depth mask is retained for subsequent box tests.
  function rasterize(faces,v,depth){
    const cam=[],polygon=[],edges=[];
    let count,left,right,bottom,top,farthest;
    function project(x,y,z){
      const p=polygon[count++]??=[];
      p[0]=(1+x/z)*maskWidth/2;p[1]=(1+y/z)*maskHeight/2;
      left=Math.min(left,p[0]);right=Math.max(right,p[0]);
      bottom=Math.min(bottom,p[1]);top=Math.max(top,p[1]);
      farthest=Math.max(farthest,z);
    }
    let covered=false;
    facesLoop: for(const {points} of faces){
      let inFront=false;
      for(let i=0;i<points.length;i++){
        const p=points[i],q=cam[i]??=[];
        if((p[0]-v.eye[0])**2+(p[1]-v.eye[1])**2+(p[2]-v.eye[2])**2>100*100)continue facesLoop;
        cameraPoint(q,v,p[0],p[1],p[2]);
        if(q[2]>90)continue facesLoop;
        if(q[2]>v.near)inFront=true;
      }
      if(!inFront)continue;
      count=0;left=maskWidth;bottom=maskHeight;right=top=farthest=0;
      for(let i=0;i<points.length;i++){
        const a=cam[i],b=cam[(i+1)%points.length];
        if(a[2]>=v.near)project(a[0],a[1],a[2]);
        if((a[2]<v.near)!==(b[2]<v.near)){
          const t=(v.near-a[2])/(b[2]-a[2]);
          project(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),v.near);
        }
      }
      if(count<3)continue;
      left=Math.max(0,Math.ceil(left));right=Math.min(maskWidth,Math.floor(right));
      bottom=Math.max(0,Math.ceil(bottom));top=Math.min(maskHeight,Math.floor(top));
      if(left>=right || bottom>=top)continue;
      const [a,b,e]=polygon;
      const sign=Math.sign((b[0]-a[0])*(e[1]-a[1])-(b[1]-a[1])*(e[0]-a[0]));
      if(!sign)continue;
      const z=farthest+.25;
      for(let i=0;i<count;i++){
        const q=polygon[i],n=polygon[(i+1)%count],dx=(n[0]-q[0])*sign,dy=(n[1]-q[1])*sign;
        const edge=edges[i]??=[];
        edge[0]=-dy;edge[1]=dx;edge[2]=dy*q[0]-dx*q[1]+Math.min(0,-dy)+Math.min(0,dx);
      }
      for(let y=bottom;y<top;y++)for(let x=left;x<right;x++){
        const at=y*maskWidth+x;
        if(z>=depth[at])continue;
        let i=0;
        for(;i<count;i++){
          const edge=edges[i];
          if(edge[0]*x+edge[1]*y+edge[2]<=.001)break;
        }
        if(i===count){depth[at]=z;covered=true;}
      }
    }
    return covered;
  }

  // A tile is covered only if all four corners lie inside one real triangle.
  // Store its farthest depth, then compare with the nearest corner of a box.
  function occlusion(faces,v){
    if(!faces.length)return null;
    const width=maskWidth,height=maskHeight,depth=new Float32Array(width*height).fill(Infinity);
    if(!rasterize(faces,v,depth))return null;
    const center=[];
    const radius=(axis,x,y,z)=>Math.abs(axis[0])*x+Math.abs(axis[1])*y+Math.abs(axis[2])*z;
    // For a whole region we need the stronger inverse test. No mask tile
    // may be closer than even its farthest child, including at the edges.
    function test(box,clear){
      const dx=(box.max[0]-box.min[0])*.5,dy=(box.max[1]-box.min[1])*.5,dz=(box.max[2]-box.min[2])*.5;
      cameraPoint(center,v,box.min[0]+dx,box.min[1]+dy,box.min[2]+dz);
      const rz=radius(v.forward,dx,dy,dz),near=center[2]-rz,far=center[2]+rz;
      if(near<=v.near)return false;
      if(!clear){
        const mx=Math.floor((1+center[0]/center[2])*width/2),my=Math.floor((1+center[1]/center[2])*height/2);
        if(mx>=0 && mx<width && my>=0 && my<height && depth[my*width+mx]>=near)return false;
      }
      // Project an enclosing camera-space box; this overestimates the screen
      // rectangle but avoids transforming eight corners for every cell.
      const rx=radius(v.right,dx,dy,dz)*v.fx,ry=radius(v.up,dx,dy,dz)*v.fy;
      const lo=(n,size)=>(1+n/(n<0?near:far))*size*.5;
      const hi=(n,size)=>(1+n/(n>0?near:far))*size*.5;
      const left=lo(center[0]-rx,width),right=hi(center[0]+rx,width);
      const bottom=lo(center[1]-ry,height),top=hi(center[1]+ry,height);
      // Include the adjacent tile at the silhouette (also covers camera jitter).
      const x0=Math.max(0,Math.floor(left-.1)),x1=Math.min(width,Math.ceil(right+.1));
      const y0=Math.max(0,Math.floor(bottom-.1)),y1=Math.min(height,Math.ceil(top+.1));
      for(let y=y0;y<y1;y++)
        for(let x=x0;x<x1;x++)
          if(clear ? depth[y*width+x]<far : depth[y*width+x]>=near)return false;
      return true;
    }
    function cachedTest(clear){
      const cache=new WeakMap();
      return box=>{
        let result=cache.get(box);
        if(result===undefined){result=test(box,clear);cache.set(box,result);}
        return result;
      };
    }
    const hidden=cachedTest(false);
    hidden.clear=cachedTest(true);
    hidden.uncached=box=>test(box,false);
    hidden.uncached.clear=box=>test(box,true);
    return hidden;
  }
  return {distantSolids,compactGround,compactWater,mergeSparse,uploadSolids,townRegions,virtualRegions,plants,partRegions,distance,distanceSquared,farthestSquared,waterCellBounds,occluders,nearbyFaces,coversView,occlusion};
})();
