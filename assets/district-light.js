"use strict";

// The campus uses 3-unit probes from the western creek to the B district hills.
// Pack east-west strips into depth slices to fit WebGL 2's minimum 3D texture limit.
const LakeDistrictLight = (() => {
  const tileWidth=176, tiles=3, width=tileWidth*tiles, depth=192, layers=13, step=3, rise=3.5;
  const left=-788, north=-280, stride=tileWidth+2;
  const size=[stride,depth,layers*tiles];
  const origin=[left,north,-rise*.5], span=[width*step,depth*step,layers*rise];

  function roofHeights(chunks) {
    const heights=new Float32Array(width*depth);
    for (const {min,max,data} of chunks) {
      if (max[0]<left || min[0]>left+span[0] || max[2]<north || min[2]>north+span[1] || max[1]<4) continue;
      for (let t=0;t<data.length;t+=30) {
        if (Math.max(data[t+1],data[t+11],data[t+21])<4 || Math.abs(data[t+4])<.3 || data[t+9]===5) continue;
        const ax=(data[t]-left)/step-.5, az=(data[t+2]-north)/step-.5;
        const bx=(data[t+10]-left)/step-.5, bz=(data[t+12]-north)/step-.5;
        const cx=(data[t+20]-left)/step-.5, cz=(data[t+22]-north)/step-.5;
        const det=(bx-ax)*(cz-az)-(bz-az)*(cx-ax);
        if (Math.abs(det)<.001) continue;
        const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))), x1=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)));
        const z0=Math.max(0,Math.ceil(Math.min(az,bz,cz))), z1=Math.min(depth-1,Math.floor(Math.max(az,bz,cz)));
        for (let z=z0;z<=z1;z++) for (let x=x0;x<=x1;x++) {
          const u=((x-ax)*(cz-az)-(z-az)*(cx-ax))/det, v=((bx-ax)*(z-az)-(bz-az)*(x-ax))/det;
          if (u<0 || v<0 || u+v>1) continue;
          const y=data[t+1]+u*(data[t+11]-data[t+1])+v*(data[t+21]-data[t+1]);
          const i=z*width+x;
          heights[i]=Math.max(heights[i],y);
        }
      }
    }
    return heights;
  }

  function shoreDistance(outlines) {
    const range=16, field=new Float32Array(width*depth).fill(range);
    for (const loop of outlines) for (let i=0;i<loop.length;i++) {
      const [ax,az]=loop[i], [bx,bz]=loop[(i+1)%loop.length], dx=bx-ax, dz=bz-az;
      const x0=Math.max(0,Math.floor((Math.min(ax,bx)-range-left)/step));
      const x1=Math.min(width-1,Math.ceil((Math.max(ax,bx)+range-left)/step));
      const z0=Math.max(0,Math.floor((Math.min(az,bz)-range-north)/step));
      const z1=Math.min(depth-1,Math.ceil((Math.max(az,bz)+range-north)/step));
      for (let z=z0;z<=z1;z++) for (let x=x0;x<=x1;x++) {
        const px=left+(x+.5)*step-ax, pz=north+(z+.5)*step-az;
        const t=Math.max(0,Math.min(1,(px*dx+pz*dz)/(dx*dx+dz*dz || 1)));
        const at=z*width+x;
        field[at]=Math.min(field[at],Math.hypot(px-t*dx,pz-t*dz));
      }
    }
    return field;
  }

  function bake(chunks,outlines,plants=[]) {
    const roofs=roofHeights(chunks), shore=shoreDistance(outlines);
    // The broad tree belts previously contributed their crown tops to the
    // daylight field. Sample their envelope directly from the instances.
    for(const {kind,pose} of plants){
      if(kind!=="stand" && kind!=="grove")continue;
      const [px,py,pz,,radius,height]=pose;
      const x0=Math.max(0,Math.ceil((px-radius-left)/step-.5)),x1=Math.min(width-1,Math.floor((px+radius-left)/step-.5));
      const z0=Math.max(0,Math.ceil((pz-radius-north)/step-.5)),z1=Math.min(depth-1,Math.floor((pz+radius-north)/step-.5));
      const half=kind==="stand"?.26:.49;
      for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
        const dx=(left+(x+.5)*step-px)/radius,dz=(north+(z+.5)*step-pz)/radius;
        const q=1-dx*dx-dz*dz;
        if(q>0)roofs[z*width+x]=Math.max(roofs[z*width+x],py+height*(1-half+half*Math.sqrt(q)));
      }
    }
    const data=new Uint8Array(stride*depth*layers*tiles*4);
    const directions=Array.from({length:8},(_,i)=>{
      const a=i*Math.PI/4;
      return [Math.cos(a),Math.sin(a)];
    });
    const rays=directions.map(([dx,dz])=>[1,2,3,5,8,13,20].map(radius=>{
      const x=Math.round(dx*radius), z=Math.round(dz*radius);
      return [x,z,1/(step*Math.hypot(x,z))];
    }));
    const slopes=new Float32Array(layers*8);
    const plane=stride*depth;
    for (let z=0;z<depth;z++) for (let x=0;x<width;x++) {
      const cell=z*width+x;
      const tile=Math.floor(x/tileWidth), column=1+x%tileWidth;
      const base=tile*layers*plane+z*stride+column;
      // Read each roof sample once for the entire vertical column. Empty
      // samples cannot occlude the sky at any height.
      slopes.fill(0);
      let occupiedLayers=0;
      for (let d=0;d<rays.length;d++) {
        for (const [dx,dz,invDistance] of rays[d]) {
          if (x+dx<0 || x+dx>=width || z+dz<0 || z+dz>=depth) break;
          const height=roofs[cell+dx+dz*width];
          if (height<=0) continue;
          const count=Math.min(layers,Math.ceil(height/rise));
          occupiedLayers=Math.max(occupiedLayers,count);
          for(let k=0;k<count;k++){
            const slot=k*8+d;
            slopes[slot]=Math.max(slopes[slot],(height-k*rise)*invDistance);
          }
        }
      }
      for (let layer=0;layer<layers;layer++) {
        const at=(base+layer*plane)*4;
        let sky=layer>=occupiedLayers ? 8 : 0, east=0, south=0;
        if(layer<occupiedLayers) for (let d=0;d<rays.length;d++) {
          const slope=slopes[layer*8+d];
          // Cosine-weighted visible sky above this azimuth's horizon.
          const open=1/(1+slope*slope);
          sky+=open; east+=open*directions[d][0]; south+=open*directions[d][1];
        }
        data[at]=Math.round(255*sky/8);
        data[at+1]=Math.round(128+127*east/4);
        data[at+2]=Math.round(128+127*south/4);
        data[at+3]=Math.round(255*shore[cell]/16);
      }
    }
    // One overlapping column on either side keeps trilinear sampling
    // continuous at a strip boundary without blending different heights.
    for(let tile=0;tile<tiles;tile++) for(let layer=0;layer<layers;layer++) for(let z=0;z<depth;z++){
      const row=((tile*layers+layer)*plane+z*stride)*4;
      const west=tile>0 ? row-layers*plane*4+tileWidth*4 : row+4;
      const east=tile+1<tiles ? row+layers*plane*4+4 : row+tileWidth*4;
      data.copyWithin(row,west,west+4);
      data.copyWithin(row+(stride-1)*4,east,east+4);
    }
    return data;
  }
  const weight="smoothstep(0.,.018,q.x)*(1.-smoothstep(.982,1.,q.x))*smoothstep(0.,.035,q.y)*(1.-smoothstep(.965,1.,q.y))";
  const stripIndex=`clamp(floor(q.x*${tiles}.),0.,${tiles-1}.)`;
  const coordinates=`(q.x*${width}.-strip*${tileWidth}.+1.)/${stride}.,q.y,(strip+clamp(q.z,${.5/layers},${1-.5/layers}))/${tiles}.`;
  return {bake,size,origin,span,weight,stripIndex,coordinates};
})();
