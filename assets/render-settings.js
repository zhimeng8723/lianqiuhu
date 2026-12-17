"use strict";

const LakeRender = (() => {
  const tiers = {
    low: { pixels: 1080, dpr: 1, reflection: 0, gardenRange: 9, cyberDetail: 0, shadow: 1024, foliage: 100, farErrorPixels: 3.2,
      treeLimits:{mid:18,cutoffSq:110**2} },
    balanced: { pixels: 1600, dpr: 1.35, reflection: .25, gardenRange: 16, cyberDetail: 1, shadow: 2048, foliage: 190, farErrorPixels: 230/190,
      treeLimits:{mid:36,cutoffSq:170**2} },
    high: { pixels: 2560, dpr: 1.75, reflection: .5, gardenRange: 24, cyberDetail: 2, shadow: 2048, foliage: 270, farErrorPixels: 230/270 },
    ray: { pixels: 2560, dpr: 1.75, reflection: .75, gardenRange: 34, cyberDetail: 2, shadow: 2048, foliage: 270, farErrorPixels: 230/270 },
  };
  // Touch screens usually have several physical pixels per CSS pixel. Bound
  // the long edge as well as the density so tablets stay within the budget.
  const touchResolution = {
    low: { pixels: 1280, dpr: 1.5 },
    balanced: { pixels: 1728, dpr: 2 },
    high: { pixels: 2160, dpr: 2.5 },
  };
  const touchHigh={...tiers.high,...touchResolution.high,preblurBloom:true};
  const aerialDetail={foliage:0,farErrorPixels:4.8};
  const lakeReflectionDistortion=.042;
  const defaultFar=3400;
  const glUltra={...tiers.ray,foliage:360,farErrorPixels:230/360};
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=a=>a.map(v=>v/(Math.hypot(...a)||1));
  const sun=unit([.90,.45,.22]), lightRight=unit(cross(sun,[0,1,0])), lightUp=cross(lightRight,sun);
  // Cloudless reflections depend on height and sun alignment. Neon silhouettes
  // and race skies also depend on azimuth, so keep the original shader there.
  const reflectionSky={
    width:257,height:193,cacheSalt:[0x63405e2b,0x7c465046],
    enabled(level,v,race){
      return level==="low" && !v.cyberView && !(race?.[0]>.5);
    },
    changed(v,old){
      return !old || v.dusk!==old.dusk || v.spring!==old.spring || v.inkView!==old.inkView ||
        v.frontlineView!==old.frontlineView || v.expoView!==old.expoView || v.harborView!==old.harborView ||
        (v.spring>0 && Math.max(18,v.eye[1])!==Math.max(18,old.eye[1]));
    }
  };
  const farShadow=[680,435,1800];
  const emptyBounds=[0,0,0,0];
  let hillGardenBounds,fExpoBounds;
  let cCyberBounds,bInkBounds,gFrontlineBounds,harborBounds;

  const districtFields=["hillView","inkView","cyberView","spring","pixelClouds","expoView","frontlineView","harborView"];
  const districtIds="ABCDEFGH";
  const noAtmosphere={hillGarden:emptyBounds,inkBounds:emptyBounds,cyberBounds:emptyBounds,frontlineBounds:emptyBounds,harbor:emptyBounds,
    hillView:0,inkView:0,cyberView:0,spring:0,pixelClouds:0,expoView:0,frontlineView:0,harborView:0};
  function fade(inset,start=0,end=15){
    const t=Math.max(0,Math.min(1,(inset-start)/(end-start)));
    return t*t*(3-2*t);
  }
  function insetAt(x,z,bounds){
    return Math.min(x-bounds[0],z-bounds[1],bounds[2]-x,bounds[3]-z);
  }
  function gardenShore(x,z,garden){
    return x-garden[0]-1.42*Math.max(0,z-garden[3]+83);
  }

  // Use CPU and memory hints only at startup. When a hint is unavailable,
  // keep the baseline for the renderer and primary pointer.
  function initialQuality(backend,coarse){
    const hint=value=>Number.isFinite(value) && value>0 ? value : undefined;
    const threads=hint(globalThis.navigator?.hardwareConcurrency);
    const memoryGB=hint(globalThis.navigator?.deviceMemory);
    if(coarse)return threads>=8 && memoryGB>=8 ? "balanced" : "low";
    if(threads<=2 || memoryGB<=2)return "low";
    const limited=threads<=4 || memoryGB<=4;
    if(backend==="WebGPU")return limited?"balanced":"high";
    return limited?"low":"balanced";
  }

  function controller(backend,preference,coarse,hasFinePointer=false,autoLevel=initialQuality(backend,coarse)){
    const supportsUltra=!coarse || hasFinePointer;
    const supportsRayTracing=backend==="WebGPU" && supportsUltra;
    let mode,level;
    function select(value){
      mode=Object.hasOwn(tiers,value) && (value!=="ray" || supportsUltra) ? value : "auto";
      level=mode==="auto"?autoLevel:mode;
    }
    select(preference);
    return {
      get mode(){return mode;}, get level(){return level;},
      get tier(){
        if(level==="ray" && !supportsRayTracing)return glUltra;
        return coarse && level==="high"?touchHigh:tiers[level];
      },
      select, autoLevel, coarse, supportsUltra, supportsRayTracing,
      size(canvas){
        const t=(coarse && touchResolution[level])||tiers[level],w=canvas.clientWidth,h=canvas.clientHeight;
        const ratio=Math.min(devicePixelRatio||1,t.dpr,t.pixels/Math.max(1,w,h));
        return [Math.max(1,Math.round(w*ratio)), Math.max(1,Math.round(h*ratio))];
      }
    };
  }

  // Over the open lake, follow the deck from bank to bank. Taper on the
  // approaches and beside the deck so flying across it also stays continuous.
  let skyBridges;
  function blendBridge(state,x,y,z){
    skyBridges??=(Campus.bridges || []).filter(b=>b.skyZones).map(b=>({
      ...b,deck:Campus.bridgeDeckAt(...b.start),
      fromStyle:districtFields[districtIds.indexOf(b.skyZones[0])],
      toStyle:districtFields[districtIds.indexOf(b.skyZones[1])],
    }));
    for(const b of skyBridges){
      const dx=x-b.start[0],dz=z-b.start[1];
      const along=dx*b.axis[0]+dz*b.axis[1];
      const side=Math.abs(dx*b.axis[1]-dz*b.axis[0]);
      // The train passes underneath the moon and rainbow bridges.
      const influence=fade(y-b.deck,-2,1)*(1-fade(Math.max(-along,along-b.length,side-b.width*.5),0,16));
      if(!influence)continue;
      const progress=fade(along/b.length,0,1);
      for(const key of districtFields)state[key]*=1-influence;
      state[b.fromStyle]+=(1-progress)*influence;
      state[b.toStyle]+=progress*influence;
    }
  }

  // Material bounds stay in world space. Only the observer's sky, fog and
  // finishing passes share the bands across neighbouring districts.
  function atmosphereAt(camera){
    if(!camera.glasses || camera.district)return noAtmosphere;
    const hillGarden=hillGardenBounds??=[...Campus.mapPoint([1080,242]),...Campus.mapPoint([1470,546])];
    const inkBounds=bInkBounds??=[...Campus.mapPoint([1232,518]),...Campus.mapPoint([1790,865])];
    const cyberBounds=cCyberBounds??=[...Campus.mapPoint([898,647]),...Campus.mapPoint([1223,846])];
    const expo=fExpoBounds??=[...Campus.mapPoint([96,278]),...Campus.mapPoint([527,646])];
    const frontlineBounds=gFrontlineBounds??=[...Campus.mapPoint([527,295]),...Campus.mapPoint([1057,581])];
    const harbor=harborBounds??=[...Campus.mapPoint([940,510]),...Campus.mapPoint([1231,667])];
    // An orbit can put the camera on the opposite shore from its subject.
    const [x,y,z]=camera.harborFocus || camera.expoFocus || camera.frontlineFocus || camera.eye;
    const south=inkBounds[1]-z;
    const hillView=(!camera.orbitZone || camera.orbitZone==="A") && !camera.frontlineFocus
      ? Math.min(fade(south),fade(insetAt(x,z,hillGarden),-15,15),fade(gardenShore(x,z,hillGarden),-28,20)) : 0;

    // B and C are separated by an unpainted strip of quay. Centre their
    // 38 m handover on that strip. On the north shore finish A at the waterline.
    const east=fade(x-(inkBounds[0]+cyberBounds[2])*.5,-19,19);
    const inkView=Math.min(east,1-fade(south),fade(Math.min(inkBounds[2]-x,inkBounds[3]-z)));
    const cyberView=Math.min(1-east,fade(x-cyberBounds[0]),fade(cyberBounds[3]-z),
      fade(z-cyberBounds[1],-6,20));
    const spring=Campus.sakuraAtmosphere(x,z);
    const pixelClouds=Campus.pixelTownAtmosphere(x,z);

    // F and G meet on a single meridian. To the east the two diagonal
    // approaches follow the moon bridge and the harbour avenue.
    const west=fade(x-frontlineBounds[0],-16,16);
    const expoView=Math.min(1-west,fade(Math.min(x-expo[0],z-expo[1])),fade(expo[3]-z,-12,26));
    const bridge=frontlineBounds[2]-x-.44*Math.max(0,z-frontlineBounds[3]+125);
    const frontlineView=Math.min(west,fade(z-frontlineBounds[1]),fade(frontlineBounds[3]-z,-16,16),fade(bridge,-15,15));
    const avenue=x-harbor[0]-Math.max(0,harbor[1]+60-z);
    const harborView=Math.min(fade(avenue),fade(z-harbor[1],-20,15),fade(harbor[2]-x,-15,15),fade(harbor[3]-z));

    const result={hillGarden,inkBounds,cyberBounds,frontlineBounds,harbor,
      hillView,inkView,cyberView,spring,pixelClouds,expoView,frontlineView,harborView};
    const total=hillView+inkView+cyberView+spring+pixelClouds+expoView+frontlineView+harborView;
    // Leave the ordinary sky at the outer perimeter. Inside the park the
    // two irregular banks may only partly cover the water between them.
    const sum=total+(1-fade(total,.28,.72));
    if(sum!==1)for(const key of districtFields)result[key]/=sum;
    if(!camera.orbitZone)blendBridge(result,x,y,z);
    return result;
  }

  // One history per tour, never shared with reflections, probes or other
  // cameras. A stationary camera converges too, including at low frame rates.
  function createDistrictBlend(){
    let previous,mode;
    return {
      reset(){previous=undefined;},
      sample(camera,dt,activeMode){
        const next=atmosphereAt(camera);
        // Sky colours fade over time. Motion must stop on the actual crossing.
        if(next!==noAtmosphere)next.motionZone=dominantDistrict(next);
        if(previous && activeMode===mode && next!==noAtmosphere){
          const seconds=activeMode==="ride" ? .10 : .045;
          const retain=Math.exp(-dt/seconds);
          for(const key of districtFields){
            const tail=(previous[key]-next[key])*retain;
            if(Math.abs(tail)>.0001)next[key]+=tail;
          }
        }
        mode=activeMode;
        previous=next===noAtmosphere?undefined:next;
        return next;
      }
    };
  }

  function districtAt(camera,previousZone){
    if(!camera.glasses || camera.district)return null;
    return dominantDistrict(camera.atmosphere || atmosphereAt(camera),previousZone);
  }

  function dominantDistrict(state,previousZone){
    const old=districtIds.indexOf(previousZone);
    let best=old>=0 ? state[districtFields[old]] : 0, zone=best>0 ? previousZone : null;
    // Keep the previous name while both sides have nearly equal strength.
    const threshold=Math.max(.3,best+.10);
    for(let i=0;i<districtFields.length;i++){
      const value=state[districtFields[i]];
      if(value>best && value>=threshold){best=value;zone=districtIds[i];}
    }
    return zone;
  }

  function motionDistrict(camera){
    if(!camera?.glasses || camera.district || camera.orbitalLift || camera.race)return null;
    // Follow the subject of a guided orbit even when its eye crosses the lake.
    const focus=camera.orbitZone || (camera.harborFocus ? "H" : camera.expoFocus ? "F" :
      camera.frontlineFocus ? "G" : null);
    if(focus)return focus;
    const zone=camera.atmosphere?.motionZone!==undefined ? camera.atmosphere.motionZone : districtAt(camera);
    return zone==="D" && !Campus.inSakuraDistrict(camera.eye[0],camera.eye[2]) ? null : zone;
  }

  function view(camera,w,h) {
    const {eye,yaw,pitch}=camera, c=Math.cos(pitch);
    const forward=[Math.sin(yaw)*c,Math.sin(pitch),-Math.cos(yaw)*c];
    const right=[Math.cos(yaw),0,Math.sin(yaw)],up=cross(right,forward);
    const fy=(w<h?1.46:1.79)*(camera.zoom||1);
    const minNear=Number.isFinite(camera.near) && camera.near>0 ? camera.near : .15;
    const atmosphere=camera.glasses && !camera.district ? camera.atmosphere || atmosphereAt(camera) : noAtmosphere;
    let {inkView}=atmosphere;
    if(inkView>0 && eye[1]>32 && forward[1]<-.08){
      // A glance down from B reveals the garden without changing district
      // identity. Fade both the angle and the footprint of the gaze.
      const garden=atmosphere.hillGarden,run=(7.57-eye[1])/forward[1];
      const x=eye[0]+run*forward[0],z=eye[2]+run*forward[2];
      const inset=Math.min(gardenShore(x,z,garden),insetAt(x,z,garden));
      inkView*=1-fade(-forward[1],.08,.38)*fade(eye[1],32,60)*fade(inset,0,36);
    }
    // A standalone district may need a close near plane even when flying high.
    const sightFar=camera.far??defaultFar,launchZ=camera.launchVista;
    const closeFlight=launchZ!==undefined && eye[2]>launchZ && !camera.orbitalLift;
    return {eye:[...eye],forward,right,up,fx:fy*h/w,fy,...atmosphere,inkView,
      near:closeFlight || camera.expoRide ? minNear : Math.max(minNear,Math.min(30,(eye[1]-45)*.12)),
      far:launchZ===undefined ? sightFar : Math.max(sightFar,defaultFar),sightFar,launchZ,dusk:camera.dusk||0};
  }

  function viewChanged(a,b) {
    return !b || a.fx!==b.fx || a.fy!==b.fy || a.near!==b.near || a.dusk!==b.dusk || a.far!==b.far || a.sightFar!==b.sightFar ||
      a.cyberBounds!==b.cyberBounds || a.inkBounds!==b.inkBounds || districtFields.some(key=>a[key]!==b[key]) ||
      a.eye.some((value,i)=>value!==b.eye[i]) || a.forward.some((value,i)=>value!==b.forward[i]);
  }

  // A 0.4 m glyph on a distant sign subtends about 12 CSS pixels on either backend.
  const plaqueScale=(view,height)=>60/(view.fy*Math.max(1,height));

  // Plane equations use world space, including the mirrored camera's Y axis.
  function frustum(v,mirror=1,clip){
    const {forward:f,right:r,up:u,eye}=v;
    const plane=(axis,scale,depth=1,padding=0)=>{
      const n=f.map((a,i)=>a*depth+axis[i]*scale);
      return [n[0],n[1]*mirror,n[2],padding-dot(n,eye)];
    };
    const near=plane(r,0,1,-v.near),far=plane(r,0,-1,v.far);
    const jitterX=v.screen?.[2]||0,jitterY=v.screen?.[3]||0;
    const fx=v.fx/(1+Math.abs(jitterX)),fy=v.fy/(1+Math.abs(jitterY));
    if(clip){
      const [left,right,bottom,top]=clip;
      const edge=(axis,scale,depth)=>{
        const p=plane(axis,scale,depth);
        // The pennant vertices can move by up to .052 metres in the shader.
        p[3]+=.06*Math.hypot(p[0],p[1],p[2]);
        return p;
      };
      return [left===-1?plane(r,fx):edge(r,v.fx,jitterX-left),right===1?plane(r,-fx):edge(r,-v.fx,right-jitterX),
        bottom===-1?plane(u,fy):edge(u,v.fy,jitterY-bottom),top===1?plane(u,-fy):edge(u,-v.fy,top-jitterY),near,far];
    }
    // The high-quality projection shifts by a fraction of a pixel for temporal AA.
    return [plane(r,fx),plane(r,-fx),plane(u,fy),plane(u,-fy),near,far];
  }

  function reflectionRegion(cells,v,w,h){
    const {eye,forward,right,up,near,far}=v;
    if(up[1]<.05)return null;
    const sight=sightSphere(v);
    const jitterX=v.screen?.[2]||0,jitterY=v.screen?.[3]||0;
    let left=1,rightEdge=-1,bottom=1,top=-1;
    for(const cell of cells){
      if(sight && LakeSpatial.distanceSquared(cell,eye)>sight.radiusSquared)continue;
      const {min,max}=cell;
      const x=(min[0]+max[0])*.5-eye[0],y=(min[1]+max[1])*.5-eye[1],z=(min[2]+max[2])*.5-eye[2];
      const halfX=(max[0]-min[0])*.5,halfY=(max[1]-min[1])*.5,halfZ=(max[2]-min[2])*.5;
      const depth=x*forward[0]+y*forward[1]+z*forward[2];
      const span=halfX*Math.abs(forward[0])+halfY*Math.abs(forward[1])+halfZ*Math.abs(forward[2]);
      const closest=Math.max(near-.001,depth-span),farthest=Math.min(far+.001,depth+span);
      if(farthest<closest)continue;
      const across=x*right[0]+z*right[2],halfAcross=halfX*Math.abs(right[0])+halfZ*Math.abs(right[2]);
      const loX=across-halfAcross,hiX=across+halfAcross;
      const x0=v.fx*loX/(loX<0?closest:farthest)+jitterX,x1=v.fx*hiX/(hiX>0?closest:farthest)+jitterX;
      // right.y is zero. Solve for camera-space up from world-space height and forward depth.
      const loY=y-halfY,hiY=y+halfY;
      const y0=v.fy/up[1]*(loY/(loY<0?closest:farthest)-forward[1])+jitterY;
      const y1=v.fy/up[1]*(hiY/(hiY>0?closest:farthest)-forward[1])+jitterY;
      if(x0>1+2/w || x1< -1-2/w || y0>1+2/h || y1< -1-2/h)continue;
      left=Math.min(left,x0);rightEdge=Math.max(rightEdge,x1);
      bottom=Math.min(bottom,y0);top=Math.max(top,y1);
    }
    if(left>rightEdge || bottom>top)return null;
    // Wave distortion can sample outside the water silhouette. Include the linear-filter footprint as well.
    const padX=lakeReflectionDistortion*w+2,padY=lakeReflectionDistortion*h+2;
    const x=Math.max(0,Math.floor((left+1)*.5*w-padX)),endX=Math.min(w,Math.ceil((rightEdge+1)*.5*w+padX));
    const y=Math.max(0,Math.floor((bottom+1)*.5*h-padY)),endY=Math.min(h,Math.ceil((top+1)*.5*h+padY));
    const width=endX-x,height=endY-y;
    if(width<=0 || height<=0 || (width===w && height===h))return null;
    const clip=[2*x/w-1,2*endX/w-1,2*y/h-1,2*endY/h-1];
    return {x,y,width,height,planes:frustum(v,-1,clip)};
  }
  function shadowPlanes(center,extent){
    const planes=[];
    for(const [i,axis] of [lightRight,lightUp,sun].entries())for(const sign of [-1,1])
      planes.push([...axis.map(x=>x*sign),extent[i]-dot(center,axis)*sign]);
    return planes;
  }
  function inPlane({min,max},plane){
    const x=plane[0],y=plane[1],z=plane[2];
    return x*(x>0?max[0]:min[0])+y*(y>0?max[1]:min[1])+z*(z>0?max[2]:min[2])+plane[3]>=0;
  }
  function sightSphere(v,mirror=1){
    const radius=v.sightFar??v.far;
    if(radius>=defaultFar)return null;
    const [x,y,z]=v.eye;
    return {eye:[x,y*mirror,z],radiusSquared:radius*radius};
  }
  function visible(cell,planes,sight){
    if(sight && LakeSpatial.distanceSquared(cell,sight.eye)>sight.radiusSquared)return false;
    for(let i=0;i<planes.length;i++)if(!inPlane(cell,planes[i]))return false;
    return true;
  }
  // For each region, retain only planes intersecting its bounds. Children
  // cannot leave any half-space containing the entire parent.
  function clipPlanes({min,max},planes,bits){
    let remaining=0;
    while(bits){
      const i=31-Math.clz32(bits),p=planes[i],x=p[0],y=p[1],z=p[2];
      bits^=1<<i;
      if(x*(x>0?min[0]:max[0])+y*(y>0?min[1]:max[1])+z*(z>0?min[2]:max[2])+p[3]>=0)continue;
      if(x*(x>0?max[0]:min[0])+y*(y>0?max[1]:min[1])+z*(z>0?max[2]:min[2])+p[3]<0)return -1;
      remaining|=1<<i;
    }
    return remaining;
  }
  function insidePlanes(cell,planes,bits){
    while(bits){
      const i=31-Math.clz32(bits);
      if(!inPlane(cell,planes[i]))return false;
      bits^=1<<i;
    }
    return true;
  }

  // District membership is just a grouping hint. A bridge or facade that
  // crosses a boundary expands the district instead of being clipped to it.
  function indexAreas(groups,byDistrict){
    const areas=new Map();
    for(const group of groups){
      const {min,max}=group,x=(min[0]+max[0])*.5,z=(min[2]+max[2])*.5;
      const district=byDistrict ? districtAt({eye:[x,1,z],glasses:true}) : null;
      const key=district??(Math.floor(x/192)+","+Math.floor(z/192));
      let area=areas.get(key);
      if(!area){
        area={min:[...min],max:[...max],clip:0};
        areas.set(key,area);
      }else for(let i=0;i<3;i++){
        area.min[i]=Math.min(area.min[i],min[i]);area.max[i]=Math.max(area.max[i],max[i]);
      }
      group.area=area;
    }
    return [...areas.values()];
  }
  function classifyAreas(areas,planes,sight,bits){
    for(const area of areas){
      area.clip=sight && LakeSpatial.distanceSquared(area,sight.eye)>sight.radiusSquared ? -1 : clipPlanes(area,planes,bits);
    }
  }

  // Clip only within the already selected LOD interval. A cluster may straddle
  // two cells: never expand to its boundaries or revive a removed building.
  function drawClusters(mesh,first,count,planes,bits,draw,maxGap){
    const {blocks,leaves,step,stride}=mesh.drawBounds;
    const limit=first+count;
    let start=first,end=first;
    function keep(a,b){
      if(a-end>maxGap && end>start){
        draw(mesh,start,end-start);start=a;
      }else if(end===start)start=a;
      end=b;
    }
    for(let a=first;a<limit;){
      const i=Math.floor(a/stride),block=blocks[i],b=Math.min(limit,(i+1)*stride);
      const clip=block.dynamic ? bits : clipPlanes(block,planes,bits);
      if(!clip)keep(a,b);
      else if(clip>0){
        for(let j=Math.floor(a/step);j*step<b;j++){
          const leaf=leaves[j];
          if(leaf.dynamic || insidePlanes(leaf,planes,clip))keep(Math.max(a,j*step),Math.min(b,(j+1)*step));
        }
      }
      a=b;
    }
    if(end>start)draw(mesh,start,end-start);
  }
  function waterOcclusion(){
    let last,revision=0;
    return {
      hidden(v,timeSeconds){
        // The query reports a previous frame. Keep the reflection after a cut or a stale result.
        if(!last || last.visible || timeSeconds<last.seconds || timeSeconds-last.seconds>.18)return false;
        const old=last.view;
        return v.fx===old.fx && v.fy===old.fy && v.far===old.far && dot(v.forward,old.forward)>.98 &&
          Math.hypot(v.eye[0]-old.eye[0],v.eye[1]-old.eye[1],v.eye[2]-old.eye[2])<8;
      },
      sample(view,seconds){
        const requestedRevision=revision;
        return visible=>{if(requestedRevision===revision)last={view,seconds,visible};};
      },
      reset(){last=null;revision++;}
    };
  }
  function instanceVisible(bounds,{position,yaw},planes,sight){
    const {min,max}=bounds;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    // Transform each plane into model space so a rotated carriage can straddle the edge.
    for(const [x,y,z,w] of planes){
      const nx=x*c+z*s,nz=z*c-x*s;
      const offset=w+x*position[0]+y*position[1]+z*position[2];
      if(offset+nx*(nx>0?max[0]:min[0])+y*(y>0?max[1]:min[1])+nz*(nz>0?max[2]:min[2]) < -.001)return false;
    }
    if(!sight)return true;
    const dx=sight.eye[0]-position[0],dy=sight.eye[1]-position[1],dz=sight.eye[2]-position[2];
    return LakeSpatial.distanceSquared(bounds,[c*dx+s*dz,dy,c*dz-s*dx])<=sight.radiusSquared;
  }
  function visibleRuns(bounds,objects,planes,draw,sight){
    let first=0,count=0;
    for(let i=0;i<objects.length;i++){
      if(instanceVisible(bounds,objects[i],planes,sight)){
        if(!count)first=i;
        count++;
      }else if(count){draw(first,count);count=0;}
    }
    if(count)draw(first,count);
  }
  function detailPlane(v,height,mirror=1){
    // The omitted width projects to one render-target pixel at this depth.
    const depth=Lake3D.detailWidth*height*v.fy*.5, [x,y,z]=v.forward;
    return [-x,-y*mirror,-z,dot(v.forward,v.eye)+depth];
  }
  function distantPlane(v,height,mirror,farErrorPixels){
    // The 2-unit grid moves a coordinate by at most one unit. Keep the
    // original geometry throughout the 100-unit occluder neighborhood.
    const pixelsPerUnit=height*v.fy*.5, depth=Math.max(110,pixelsPerUnit/farErrorPixels);
    const [x,y,z]=v.forward;
    return [-x,-y*mirror,-z,dot(v.forward,v.eye)+depth];
  }

  // Use physical distance to the closest point of a cell. High phone DPR
  // should sharpen the image without pushing ornamental LOD past the fog.
  function virtualLod(camera,tier,coarse){
    if(!camera.glasses || camera.district)return null;
    const scale=(camera.zoom || 1)*Math.min(1,tier.foliage/240);
    const detail=Math.min(camera.far??defaultFar,(coarse?52:96)*scale);
    const garden=(tier.gardenRange??24)*(coarse ? .58 : 1)*(camera.zoom||1);
    return {garden,detail,foliage:(coarse?72:140)*scale,near:(coarse?19:32)*scale,mid:(coarse?58:105)*scale};
  }

  function solidChunks(mesh){
    // Store near-only faces at the end so both LODs share a GPU buffer and draw call.
    const details=mesh.details?.cells;
    const keys=new Set([...mesh.cells.keys(),...(details?.keys() ?? [])]);
    return Array.from(keys,key=>{
      const base=mesh.cells.get(key), detail=details?.get(key);
      const baseUsed=base?.used || 0, size=baseUsed+(detail?.used || 0);
      let data=base?.data || detail.data;
      if (base && detail) {
        if(data.length<size){
          data=new Float32Array(size);
          data.set(base.data.subarray(0,baseUsed));
        }
        data.set(detail.data.subarray(0,detail.used),baseUsed);
      }
      const bounds=base || detail;
      return {key,part:bounds.part,effectZone:bounds.effectZone,data:data.subarray(0,size),baseCount:baseUsed/10,
        min:bounds.min.map((v,i)=>Math.min(v,detail?.min[i] ?? v)),
        max:bounds.max.map((v,i)=>Math.max(v,detail?.max[i] ?? v)),
        detailBounds:detail && {min:detail.min,max:detail.max}};
    });
  }

  function festivalFacade(cell){
    const data=cell.data.slice(), {springPaper,springWindow,springMatte}=Lake3D.Mesh;
    for(let i=0;i<data.length;i+=30){
      const id=data[i+9];
      if(id===7)continue;
      const glass=id===4 || id===8, material=glass ? springWindow : id===12 ? springPaper : springMatte;
      const roof=Math.abs(data[i+4])>.76 && data[i+1]>10;
      const pigment=Lake3D.rgb(SakuraTownArt.facadePigment(SakuraTownArt.pigments,data[i+6],data[i+7],data[i+8],roof));
      const pane=glass && SakuraTownArt.paneCoordinates([i,i+10,i+20].map(j=>[data[j],data[j+1],data[j+2]]),data[i+3],data[i+5]);
      for(let j=i;j<i+30;j+=10){
        data[j+9]=material;
        if(glass)data.set(pane[(j-i)/10],j+6);
        else if(material===springMatte)data.set(pigment,j+6);
      }
    }
    return {...cell,data};
  }

  function pixelCloudLayer(){
    const mesh=new Lake3D.Mesh(), [originX,originZ]=Campus.mapPoint([286,745]);
    const cell=12, bottom=72, top=78;
    const silhouettes=[
      ["...###....",".#######..","#########.",".#########","...######.",".....##..."],
      ["....####....","..########..",".###########","###########.",".####.####.."],
      ["..###.",".#####","######",".####."],
      [".####..","#######",".######","...###."],
    ];
    const layout=[
      [-15,-13,3],[-4,-13,0],[11,-13,1],[-21,-6,2],[3,-6,3],[17,-5,2],
      [-13,1,1],[-2,1,2],[8,2,0],[-22,6,3],[1,9,3],[16,8,1],
      [-17,13,0],[-6,15,3],[8,17,2],[-24,18,2],[20,19,0],
    ];
    const cells=new Set();
    for(const [x,z,shape] of layout){
      silhouettes[shape].forEach((row,dz)=>{
        for(let dx=0;dx<row.length;dx++)if(row[dx]==="#")cells.add(`${x+dx},${z+dz}`);
      });
    }
    const edges=[[0,-1,0,1],[1,0,1,2],[0,1,2,3],[-1,0,3,0]];
    for(const key of cells){
      const [x,z]=key.split(",").map(Number);
      const floor=[[x,z],[x+1,z],[x+1,z+1],[x,z+1]].map(([u,v])=>[originX+u*cell,bottom,originZ+v*cell]);
      const roof=floor.map(([u,,v])=>[u,top,v]);
      mesh.quad(...floor,0xffffff);
      mesh.quad(roof[0],roof[3],roof[2],roof[1],0xffffff);
      for(const [dx,dz,a,b] of edges){
        if(!cells.has(`${x+dx},${z+dz}`))mesh.quad(floor[a],roof[a],roof[b],floor[b],0xffffff);
      }
    }
    return new Float32Array(mesh.data);
  }

  const pixelCloudOffset=time=>[20*Math.sin(time*.035),0,7*Math.sin(time*.026)];

  function createTownMotion(town){
    const local={C:town.cyber.motion,F:town.expo.motion};
    const life=LakeLife.create(Campus,town.hillGarden?.instances);
    const items=[];
    return {
      models:Object.assign({},local.C?.models,local.F?.models,life.models),
      at(timeS,objects,camera,tier,zone=motionDistrict(camera)){
        items.length=0;
        if(!zone)return objects;
        // Do not sample off-district paths or submit their instances to either backend.
        const motion=local[zone];
        if(motion)items.push(...motion.at(timeS,camera));
        items.push(...life.at(timeS,camera,tier,zone),...objects);
        return items;
      }
    };
  }

  function prepare(scene){
    const pack=mesh=>{mesh.data=new Float32Array(mesh.data);return mesh;};
    const chunks=mesh=>Array.from(mesh.cells,([key,cell])=>({key,part:cell.part,effectZone:cell.effectZone,min:cell.min,max:cell.max,
      data:cell.data.subarray(0,cell.used),center:cell.min.map((n,i)=>(n+cell.max[i])*.5)}));
    const original=solidChunks(scene.solid);
    // Keep the measured campus geometry for both the real facades and their festival finish.
    const sakura=scene.town ? solidChunks(scene.town.sakuraBuildings) : [];
    const town=scene.town && {real:solidChunks(scene.town.real).concat(sakura),petalTrees:scene.town.spring.petalTrees,
      virtual:solidChunks(scene.town.pixel).concat(solidChunks(scene.town.spring),sakura.map(festivalFacade),chunks(scene.town.frontline))};
    if(town)town.virtual.push(...solidChunks(scene.town.ink));
    if(town)town.virtual.push(...chunks(scene.town.cyber));
    if(town)town.virtual.push(...solidChunks(scene.town.harbor));
    if(town)town.virtual.push(...solidChunks(scene.town.expo));
    const campusLight=LakeDistrictLight.bake(town ? original.concat(town.real) : original,Campus.shorelines,scene.plants);
    if(scene.town?.hillGarden)town.virtual.push(...solidChunks(scene.town.hillGarden));
    LakeSpatial.distantSolids(original,scene.solid.cellSize);
    const solid=LakeSpatial.mergeSparse(original);
    const occluders=solid.concat(sakura).map(c=>({part:c.part,min:c.min,max:c.max,faces:LakeSpatial.occluders(c)})).filter(c=>c.faces.length);
    // Preserve the original occlusion faces and detail boundaries.
    const water=pack(scene.water);
    if(town){
      LakeSpatial.compactGround(solid);
      water.data=LakeSpatial.compactWater(water.data);
    }
    let firstInstance=0;
    function planting(items,model){
      const stream=LakeSpatial.plants(items,model,firstInstance);
      firstInstance+=items.length;
      return stream;
    }
    const plants=planting(scene.plants||[]);
    const festival=scene.town?.spring.instances && planting(scene.town.spring.instances,SakuraDistrict.festivalModel);
    const garden=scene.town?.hillGarden?.instances && planting(scene.town.hillGarden.instances,HillGarden.model);
    const virtualTrees=town && planting([...(scene.town.pixel.instances||[]),...(scene.town.ink.instances||[])]);
    const townMotion=town && createTownMotion(scene.town);
    return {solid,occluders,campusLight,plants,festival,garden,virtualTrees,canopy:chunks(scene.canopy),distantCanopy:chunks(scene.distantCanopy),
      water,train:pack(scene.train),town,townMotion,
      pixelClouds:town && pixelCloudLayer(),virtualMarks:scene.virtualMarks && {
        park:chunks(scene.virtualMarks),train:scene.welcomeTrails ? chunks(scene.welcomeTrails.train) : []}};
  }
  // A temporary district owns its buffers. Keep the shared instance meshes
  // available to both backends and release only this district on exit.
  function mountDistrict(registry,name,create,base,buffer){
    const meshes=[];
    const release=()=>{
      registry.delete(name);
      for(const mesh of meshes)mesh.dispose();
      meshes.length=0;
    };
    try{
      const section=create(solidChunks,data=>{
        const mesh=buffer(data,true);
        meshes.push(mesh);
        return mesh;
      });
      registry.set(name,{geometry:{...base,pixelClouds:null,waterInView:()=>false,...section}});
      return release;
    }catch(error){release();throw error;}
  }
  function modelBounds(data){
    const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
    const {birdWing,neonWing}=Lake3D.Mesh;
    for(let i=0;i<data.length;i+=10){
      for(let k=0;k<3;k++){
        min[k]=Math.min(min[k],data[i+k]);max[k]=Math.max(max[k],data[i+k]);
      }
      if(data[i+9]>=birdWing && data[i+9]<=neonWing){
        // The wing rotates around local X, including at the edge of the frustum.
        const radius=Math.hypot(data[i+1],data[i+2]);
        min[1]=Math.min(min[1],-radius);max[1]=Math.max(max[1],radius);
        min[2]=Math.min(min[2],-radius);max[2]=Math.max(max[2],radius);
      }
    }
    return {min,max};
  }
  function upload(scene,buffer,base,coarse=false){
    function boundedBuffer(data){
      return {...buffer(data),bounds:modelBounds(data)};
    }
    const batch=items=>items.map(({data,...bounds})=>({...bounds,mesh:buffer(data)}));
    const far=new Map(batch(scene.distantCanopy).map(cell=>[cell.key,cell]));
    const trees=batch(scene.canopy).map(cell=>({near:cell,far:far.get(cell.key)}));
    const scratch=coarse ? {} : null;
    const solid=LakeSpatial.uploadSolids(scene.solid,buffer,!!scene.town,scratch);
    // Match prepare's offsets. World visibility is independent of the number of LODs.
    const vegetation=[],streams=[scene.plants,scene.festival,scene.garden,scene.virtualTrees].filter(Boolean);
    const instanceData=streams.length===1 ? scene.plants.data : new Float32Array(streams.reduce((n,s)=>n+s.data.length,0));
    let offset=0;
    for(const stream of streams){
      const virtualOnly=stream!==scene.plants;
      if(streams.length>1){instanceData.set(stream.data,offset);offset+=stream.data.length;}
      for(const {cells,blocks,near,mid,far,kind,levelAt,tree} of stream.groups){
        const gardenScale=stream===scene.garden ? HillGarden.rangeScale[kind] : 0;
        const groundCover=gardenScale && kind!=="tree";
        const bounds=virtualOnly && cells.length && {
          min:[0,1,2].map(i=>Math.min(...cells.map(c=>c.min[i]))),
          max:[0,1,2].map(i=>Math.max(...cells.map(c=>c.max[i])))
        };
        const group={blocks:blocks.map(block=>({...block})),virtualOnly,levelAt,tree,gardenScale,groundCover,bounds,
          near:buffer(near),mid:buffer(mid),far:far.length?buffer(far):null};
        // Only A's trees need alpha testing. Keep their instance runs intact.
        if(stream===scene.garden && kind==="tree"){
          for(const mesh of [group.near,group.mid,group.far])mesh.hillTree=true;
        }
        vegetation.push(group);
      }
    }
    const water=base?.water ?? buffer(scene.water.data);
    const waterCells=base ? null : LakeSpatial.waterCellBounds(scene.water.data);
    const allOccluders=scene.occluders;
    let sceneOccluders=allOccluders,removedParts,partRegions,affected;
    const town=scene.town && {real:LakeSpatial.townRegions(scene.town.real,buffer,null,scratch),virtual:LakeSpatial.virtualRegions(scene.town.virtual,buffer,scratch)};
    const hasMotion=!!scene.townMotion;
    if(town){
      town.realAreas=indexAreas(town.real,hasMotion);
      town.virtualAreas=indexAreas(town.virtual.groups,hasMotion);
    }
    const plantAreas=indexAreas(vegetation.flatMap(group=>group.blocks),false);
    const virtual=scene.virtualMarks && Object.fromEntries(Object.entries(scene.virtualMarks).map(([key,cells])=>[key,batch(cells)]));
    let lastView,maskView,hidden,neighborhood,faces;
    const petalTrees=scene.town?.petalTrees;
    let lod,treeLimits,zone,petals,lowPetals;
    function releasePetals(){petals?.release();petals=null;}
    return {water,instanceData,
      // Cropped districts share the campus camera and its current quality.
      get treeLimits(){return treeLimits;},
      releaseRegions(){town?.virtual.update(null);releasePetals();lod=null;},
      updateRegions(camera,tier,coarse){
        // An immutable mask is shared by the main, reflection and shadow passes.
        if(removedParts!==camera.removedParts){
          removedParts=camera.removedParts;
          affected=undefined;
          if(removedParts?.size){
            partRegions??=LakeSpatial.partRegions(solid.concat(town?.real||[],town?.virtual.groups||[],vegetation.flatMap(g=>g.blocks)));
            affected=new Set();
            for(const key of removedParts)for(const box of partRegions.get(key)||[])affected.add(box);
          }
          lastView=maskView=hidden=neighborhood=null;
          sceneOccluders=removedParts ? allOccluders.filter(c=>!removedParts.has(c.part)) : allOccluders;
        }
        lod=virtualLod(camera,tier,coarse);
        treeLimits=tier.treeLimits;
        if(treeLimits && camera.focusDistance){
          // An orbit can put the eye hundreds of metres from the subject.
          treeLimits={mid:treeLimits.mid,cutoffSq:(camera.focusDistance+Math.sqrt(treeLimits.cutoffSq))**2};
        }
        zone=hasMotion && motionDistrict(camera);
        if(zone==="D" && petalTrees && (!camera.orbitZone || Campus.inSakuraDistrict(camera.eye[0],camera.eye[2]))){
          petals??=SakuraDistrict.petalField(petalTrees,buffer);
          lowPetals=coarse || tier.reflection===0;
        }else if(petals)releasePetals();
        town?.virtual.update(lod && camera.eye,lod?.detail,zone);
        return zone;
      },
      train:base?.train ?? boundedBuffer(scene.train.data),visitor:base?.visitor ?? boundedBuffer(Lake3D.visitorMesh()),
      pixelClouds:scene.pixelClouds && buffer(scene.pixelClouds),
      labelOccluded(box){return !!hidden && hidden(box);},
      drawVirtual(route,planes,sight,draw){
        if(!virtual || route==="scenic")return;
        for(const cell of virtual.park)if(visible(cell,planes,sight))draw(cell.mesh);
        if(route)for(const cell of virtual[route])if(visible(cell,planes,sight))draw(cell.mesh);
      },
      treasure:base?.treasure ?? boundedBuffer(Lake3D.treasureMesh()),
      reflectionRegion:base?.reflectionRegion ?? ((v,w,h)=>reflectionRegion(waterCells,v,w,h)),
      waterInView:base?.waterInView ?? ((planes,sight)=>{
        // A lake-wide box overlaps dry views and the gaps between disconnected ponds.
        return waterCells.some(cell=>visible(cell,planes,sight));
      }),
      campus(planes,eye,range,draw,detailLimit,options={}){
        const {view:v,drawPlants,farPlane,sight,glasses}=options;
        // Backends consume offsets directly, without allocating a new mesh per visible range.
        const submit=options.drawRange??((mesh,first,count)=>draw({...mesh,first,count}));
        const allPlanes=(1<<planes.length)-1;
        let groupClip=allPlanes;
        // Multi-draw handles gaps in one call. On other paths split only if
        // the gap saves more than a thousand triangles.
        const maxGap=options.multiDraw ? 0 : 1152*3;
        function drawRange(mesh,first,count){
          if(groupClip && detailLimit && mesh.drawBounds && count>=mesh.drawBounds.step)
            drawClusters(mesh,first,count,planes,groupClip,submit,maxGap);
          else submit(mesh,first,count);
        }
        const previousMask=hidden;
        if(v && viewChanged(v,lastView)){
          const center=v.eye.map(p=>Math.floor(p/8)*8+4);
          if(!neighborhood || center.some((p,i)=>p!==neighborhood[i])){
            neighborhood=center;faces=LakeSpatial.nearbyFaces(sceneOccluders,center);
          }
          if(!LakeSpatial.coversView(maskView,v)){
            maskView={...v,fx:v.fx*.88,fy:v.fy*.88,near:v.near*1.35};
            hidden=LakeSpatial.occlusion(faces,maskView);
          }
          lastView=v;
        }
        // Shadow maps and reflection probes must not pull in near detail.
        const scale=v ? 1 : detailLimit && range ? .5 : 0;
        const detailRadius=glasses && lod ? lod.detail*scale : Infinity;
        if(!scale)range=0;
        else if(glasses && lod)range=Math.min(range,lod.foliage*scale);
        // Moving the eye invalidates the entire mask. Populate its per-box
        // caches only when a second frame actually reuses it.
        const mask=v && hidden && (hidden===previousMask ? hidden : hidden.uncached);
        const inRange=cell=>!sight || LakeSpatial.distanceSquared(cell,sight.eye)<=sight.radiusSquared;
        const seen=cell=>!removedParts?.has(cell.part) && inRange(cell) && insidePlanes(cell,planes,groupClip) && !(mask && mask(cell));
        // Call after plane containment. A partial sphere or mask can still
        // exclude some children, and removed parts must never be batched back in.
        const whole=(group,occlusion=mask)=>!affected?.has(group) &&
          (!sight || LakeSpatial.farthestSquared(group,sight.eye)<=sight.radiusSquared) &&
          (!occlusion || occlusion.clear(group));
        const beyondDetail=box=>(detailLimit && !inPlane(box,detailLimit)) ||
          (lod && (!detailRadius || LakeSpatial.distanceSquared(box,eye)>detailRadius*detailRadius));
        if(petals && glasses && v)petals.draw(eye,seen,draw,lowPetals);
        for(const group of solid){
          if(!inRange(group))continue;
          groupClip=clipPlanes(group,planes,allPlanes);
          if(groupClip<0 || (mask && mask(group)))continue;
          const distantGroup=farPlane && !inPlane(group,farPlane);
          const baseOnly=!group.hasDetail || beyondDetail(group);
          // If the distant mesh snapped any terrain columns, it is only
          // interchangeable with the base mesh beyond the error plane.
          const useFar=distantGroup || (!group.hasDistant && (!group.hasDetail || (farPlane && baseOnly)));
          if(useFar && !groupClip && whole(group)){
            if(group.far)draw(group.far);
            continue;
          }
          let source,first=0,count=0;
          function append(mesh,start,vertices){
            if(!vertices)return;
            if(count && (source!==mesh.source || first+count!==start)){
              drawRange(source,first,count);count=0;
            }
            if(!count){source=mesh.source;first=start;}
            count+=vertices;
          }
          for(const cell of group.cells){
            if(!seen(cell))continue;
            const distant=distantGroup || (farPlane && !inPlane(cell,farPlane));
            const mesh=distant?cell.far:cell.mesh;
            const omitDetail=!distant && cell.detailBounds && (baseOnly || beyondDetail(cell.detailBounds));
            if(lod && !distant && cell.runs && detailLimit && !(baseOnly && !clipPlanes(cell,planes,groupClip) && whole(cell))){
              for(const run of cell.runs){
                if(run.detail && (omitDetail || LakeSpatial.distanceSquared(run,eye)>detailRadius*detailRadius))continue;
                if(seen(run))append(mesh,mesh.first+run.first,run.count);
              }
            }else append(mesh,mesh.first,omitDetail?cell.baseCount:mesh.count);
          }
          if(count)drawRange(source,first,count);
        }
        // Real facades can be occluders themselves. Only test virtual overlays.
        const townMask=glasses ? mask : null;
        if(town)classifyAreas(glasses?town.virtualAreas:town.realAreas,planes,sight,allPlanes);
        if(town)for(const group of (glasses?town.virtual.groups:town.real)){
          // Cached shadows and probes (zero detail radius) outlive district changes.
          if(group.effectZone && (group.effectZone!==zone || !detailRadius))continue;
          if(group.area.clip<0 || !inRange(group))continue;
          groupClip=clipPlanes(group,planes,group.area.clip);
          if(groupClip<0 || (townMask && townMask(group)))continue;
          const baseOnly=!group.hasDetail || beyondDetail(group);
          if(baseOnly && !groupClip && whole(group,townMask)){
            if(group.mesh)draw(group.mesh);
            continue;
          }
          let first=0,count=0;
          for(const cell of group.cells){
            if(removedParts?.has(cell.part) || !inRange(cell) || !insidePlanes(cell,planes,groupClip) || (townMask && townMask(cell)))continue;
            if(count && first+count!==cell.first){drawRange(group.mesh,first,count);count=0;}
            if(!count)first=cell.first;
            count+=cell.count;
            const page=cell.page;
            if(!baseOnly && page?.mesh && !beyondDetail(page) && (!glasses || seen(page)))draw(page.mesh);
          }
          if(count)drawRange(group.mesh,first,count);
        }
        groupClip=allPlanes;
        for(const pair of trees){
          const c=pair.near.center, dist=Math.hypot(c[0]-eye[0],c[1]-eye[1],c[2]-eye[2]);
          const tree=dist<range?pair.near:pair.far;
          if(tree && seen(tree))draw(tree.mesh);
        }
        // Cached shadows, probes and aerial passes need stable far silhouettes.
        const limits=range && (base?.treeLimits ?? treeLimits);
        if(drawPlants)classifyAreas(plantAreas,planes,sight,allPlanes);
        if(drawPlants)for(const group of vegetation){
          if(group.virtualOnly && !glasses)continue;
          if(group.bounds && !visible(group.bounds,planes,sight))continue;
          const budget=group.tree && limits;
          const near=(group.gardenScale ? group.gardenScale*(lod?.garden??24) : lod?.near??32)*scale;
          const mid=group.gardenScale ? near*3 : (lod?.mid??105)*scale;
          // Grass disappears after its tuft mesh. Flower beds retain a short
          // low-detail colour band before giving way to the painted ground.
          const cutoffSq=group.groundCover ? (group.far ? near*5 : mid)**2 : budget?.cutoffSq ?? Infinity;
          if(!range && (group.groundCover || !group.far))continue;
          if(group.bounds && cutoffSq!==Infinity && LakeSpatial.distanceSquared(group.bounds,eye)>=cutoffSq)continue;
          let mesh,first=0,count=0;
          function select(d){
            if(group.levelAt)return group[group.levelAt(d,range,budget)];
            if(d>=cutoffSq)return null;
            if(budget)return d<Math.min(mid,budget.mid*scale)**2 ? group.mid : group.far;
            return d<near*near ? group.near : d<mid*mid ? group.mid : group.far;
          }
          function append(selected,cell){
            if(count && (mesh!==selected || first+count!==cell.first)){
              drawPlants(mesh,first,count);count=0;
            }
            if(affected?.has(cell) && cell.parts){
              // Split an instance run only at a felled tree. Neighbours remain batched.
              for(let i=0;i<cell.count;i++){
                if(removedParts.has(cell.parts[i])){
                  if(count)drawPlants(mesh,first,count);
                  count=0;continue;
                }
                if(!count){first=cell.first+i;mesh=selected;}
                count++;
              }
            }else{
              if(!count){first=cell.first;mesh=selected;}
              count+=cell.count;
            }
          }
          for(const block of group.blocks){
            if((glasses && block.realOnly) || block.area.clip<0 || !inRange(block))continue;
            groupClip=clipPlanes(block,planes,block.area.clip);
            if(groupClip<0 || (mask && mask(block)))continue;
            // If even the closest point is far away, every child has the
            // same silhouette. A stand or flower bed can straddle its cutoff.
            const closest=range ? select(LakeSpatial.distanceSquared(block,eye)) : group.far;
            if(!closest)continue;
            if(block.cells.length===1){
              append(closest,block.cells[0]);
              continue;
            }
            const uniform=closest===group.far && (cutoffSq===Infinity || LakeSpatial.farthestSquared(block,eye)<cutoffSq);
            if(uniform && !groupClip && whole(block)){
              append(closest,block);
              continue;
            }
            for(const cell of block.cells){
              if(!seen(cell))continue;
              const selected=uniform ? closest : select(LakeSpatial.distanceSquared(cell,eye));
              if(selected)append(selected,cell);
            }
          }
          if(count)drawPlants(mesh,first,count);
        }
      }
    };
  }
  return {controller,createDistrictBlend,districtAt,motionDistrict,aerialDetail,view,viewChanged,plaqueScale,frustum,sightSphere,detailPlane,distantPlane,shadowPlanes,visible,instanceVisible,visibleRuns,waterOcclusion,modelBounds,prepare,upload,mountDistrict,pixelCloudOffset,sun,lightRight,lightUp,farShadow,defaultFar,dot,lakeReflectionDistortion,reflectionSky};
})();
