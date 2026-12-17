"use strict";

const LakeGPU=(()=>{
  const HDR="rgba16float", DEPTH="depth24plus";
  const instanceStride=48; // position + yaw, previous pose, current and previous tilt
  const vertexBuffers=[
    {arrayStride:40,attributes:[
      {shaderLocation:0,offset:0,format:"float32x3"},{shaderLocation:1,offset:12,format:"float32x3"},
      {shaderLocation:2,offset:24,format:"float32x4"}]},
    {arrayStride:instanceStride,stepMode:"instance",attributes:[
      {shaderLocation:3,offset:0,format:"float32x4"},{shaderLocation:4,offset:16,format:"float32x4"},
      {shaderLocation:5,offset:32,format:"float32x4"}]},
  ];
  async function create(canvas,scene,settings,onLost,debug){
    const adapter=await navigator.gpu?.requestAdapter({powerPreference:"high-performance"});
    if(!adapter)throw Error("WebGPU adapter unavailable");
    const features=debug && adapter.features.has("timestamp-query")?["timestamp-query"]:[];
    const device=await adapter.requestDevice({requiredFeatures:features});
    let disposed=false,profile;
    try{
      const ctx=canvas.getContext("webgpu");
      if(!ctx)throw Error("WebGPU canvas unavailable");
      const surfaceFormat=navigator.gpu.getPreferredCanvasFormat();
      ctx.configure({device,format:surfaceFormat,alphaMode:"opaque"});
      const detailCode=LakeShaders.parkDetailWGSL;
      const lightingModule=(label,source)=>device.createShaderModule({label,code:"diagnostic(off, derivative_uniformity);\n"+source+detailCode});
      const shaders=lightingModule("Lake lighting",LakeShaders.scene);
      const cached=lightingModule("Lake lighting with cached sky",LakeShaders.cachedScene);
      const post=device.createShaderModule({label:"Lake post processing",code:LakePost+LakeShaders.entranceWGSL});
      await Promise.all([shaders,cached,post].map(async mod=>{
        const info=await mod.getCompilationInfo();
        const errors=info.messages.filter(m=>m.type==="error");
        if(errors.length)throw Error(errors.map(m=>m.lineNum+":"+m.linePos+" "+m.message).join("\n"));
      }));
      function pipeline(vs,fs,formats,depth=false,background=false,module=shaders){
        const descriptor={label:fs||vs,layout:"auto",vertex:{module,entryPoint:vs,buffers:vs==="screen"?[]:vertexBuffers},
          primitive:{topology:"triangle-list"}};
        if(fs)descriptor.fragment={module,entryPoint:fs,targets:formats.map(format=>({format}))};
        if(depth)descriptor.depthStencil={format:DEPTH,depthWriteEnabled:!background,depthCompare:background?"less-equal":"less"};
        return device.createRenderPipelineAsync(descriptor);
      }
      const pipelines={};
      const compiling=Promise.all([
        ["captureSky",pipeline("screen","captureSky",[HDR],false,false,cached)],
        ["solidCached",pipeline("world","solidForward",[HDR],true,false,cached)],
        ["waterCached",pipeline("world","waterForward",[HDR],true,false,cached)],
        ["far",pipeline("farDepth",null,[],true)],["near",pipeline("nearDepth",null,[],true)],
        ...[["High",[HDR,HDR,HDR]],["Forward",[HDR]],["Mirror",[HDR]]].flatMap(([mode,formats])=>{
          const world=mode==="Mirror"?"mirrored":"world";
          const passes=[
            ["solid"+mode,pipeline(world,"solid"+mode,formats,true)],
            ["sky"+mode,pipeline("screen","sky"+mode,formats,true,true)]];
          if(scene.garden)passes.push(["tree"+mode,pipeline(world,"tree"+mode,formats,true)]);
          if(scene.pixelClouds)passes.push(["cloud"+mode,pipeline(mode==="Mirror"?"cloudReflected":"cloudWorld","cloud"+mode,formats,true)]);
          if(mode!=="Mirror")passes.push(["water"+mode,pipeline("world","water"+mode,formats,true)]);
          return passes;
        }),
        ...[["ao","rg8unorm"],["temporal",HDR],["bright",HDR],["blurBloom",HDR],["filmPreblurred",surfaceFormat],["film",surfaceFormat],["fastAA",surfaceFormat]].map(
          ([name,format])=>[name,pipeline("screen",name,[format],false,false,post)])
      ].map(async([name,promise])=>{pipelines[name]=await promise;}));
      [scene]=await Promise.all([scene.load?.() ?? scene,compiling]);

      const frameFloats=136;
      const makeUniform=()=>device.createBuffer({size:frameFloats*Float32Array.BYTES_PER_ELEMENT,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});
      const uniform=makeUniform(),probeUniform=makeUniform();
      let instanceCapacity=16,instances=device.createBuffer({size:instanceCapacity*instanceStride,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});
      const indexGroups=new Map();
      function uploadVertices(data,streamed=false,indices){
        const buffer=device.createBuffer({size:data.byteLength,usage:GPUBufferUsage.VERTEX,mappedAtCreation:true});
        new Float32Array(buffer.getMappedRange()).set(data);buffer.unmap();
        const mesh={buffer,count:indices?.length??data.length/10};
        if(indices){
          // One shared index buffer per format avoids a bind for every tile.
          mesh.indexFormat=indices.BYTES_PER_ELEMENT===2?"uint16":"uint32";
          if(!indexGroups.has(mesh.indexFormat))indexGroups.set(mesh.indexFormat,{count:0,parts:[]});
          const group=indexGroups.get(mesh.indexFormat);
          mesh.indexFirst=group.count;
          group.parts.push({mesh,indices:indices.slice()});
          group.count+=indices.length;
        }
        if(streamed)mesh.dispose=()=>buffer.destroy();
        return mesh;
      }
      const campusGeometry=LakeRender.upload(scene,uploadVertices,undefined,settings.coarse);
      for(const [format,{count,parts}] of indexGroups){
        const Type=format==="uint16"?Uint16Array:Uint32Array;
        // Odd-length uint16 buffers still need a four-byte mapped size.
        const size=Math.ceil(count*Type.BYTES_PER_ELEMENT/4)*4;
        const buffer=device.createBuffer({size,usage:GPUBufferUsage.INDEX,mappedAtCreation:true});
        const elements=new Type(buffer.getMappedRange());
        for(const {mesh,indices} of parts){
          elements.set(indices,mesh.indexFirst);
          mesh.indexBuffer=buffer;
        }
        buffer.unmap();
      }
      indexGroups.clear();
      const customModels=new Map();
      function registerModels(models){
        if(!models||disposed)return;
        for(const [name,data] of Object.entries(models)){
          if(!data||!data.length||customModels.has(name))continue;
          customModels.set(name,{...uploadVertices(data),bounds:LakeRender.modelBounds(data)});
        }
      }
      const motion=scene.townMotion;
      registerModels(motion?.models);
      function uploadPlants(data){
        if(!data.length)return null;
        // Static plants share the instance layout but have no tilt.
        const padded=new Float32Array(data.length/8*12);
        for(let i=0,j=0;i<data.length;i+=8,j+=12){
          for(let k=0;k<8;k++)padded[j+k]=data[i+k];
        }
        return uploadVertices(padded).buffer;
      }
      const campusPlants=uploadPlants(campusGeometry.instanceData);
      const districtViews=new Map();
      let previousRemoved,usingDistrict=false;
      function registerDistrict(section,name="cf"){
        if(typeof section==="function")return LakeRender.mountDistrict(districtViews,name,section,campusGeometry,uploadVertices);
        if(!districtViews.has(name)) districtViews.set(name,{geometry:LakeRender.upload(section,uploadVertices,campusGeometry),plants:uploadPlants(section.plants.data)});
      }
      const sampler=device.createSampler({magFilter:"linear",minFilter:"linear",mipmapFilter:"linear"});
      const landscape=scene.inkLandscape;
      const mountainTexture=device.createTexture({label:"Ink landscape",size:landscape?[landscape.width,landscape.height]:[1,1],
        format:"rgba8unorm",usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT});
      if(landscape)device.queue.copyExternalImageToTexture({source:landscape},{texture:mountainTexture},[landscape.width,landscape.height]);
      else device.queue.writeTexture({texture:mountainTexture},new Uint8Array([242,235,215,255]),{},[1,1]);
      const mountains=[9,mountainTexture.createView()];
      function gardenTexture(binding,label,image,fallback,mips=false){
        const size=image?[image.width,image.height]:[1,1];
        const mipLevelCount=mips?1+Math.floor(Math.log2(Math.max(...size))):1;
        const texture=device.createTexture({label,size,mipLevelCount,format:"rgba8unorm",
          usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT});
        if(image)device.queue.copyExternalImageToTexture({source:image},{texture},size);
        else device.queue.writeTexture({texture},new Uint8Array(fallback),{},size);
        // Downsample the painted leaf edges once at upload, including coverage.
        if(mipLevelCount>1){
          const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
          canvas.width=size[0]>>1;canvas.height=size[1]>>1;
          ctx.imageSmoothingQuality="high";
          for(let level=1;level<mipLevelCount;level++){
            const w=Math.max(1,size[0]>>level),h=Math.max(1,size[1]>>level);
            ctx.clearRect(0,0,w,h);
            ctx.drawImage(image,0,0,w,h);
            device.queue.copyExternalImageToTexture({source:canvas},{texture,mipLevel:level},[w,h]);
          }
        }
        return [binding,texture.createView()];
      }
      const clouds=gardenTexture(11,"Summer cloud panorama",scene.hillClouds,[82,157,213,0]);
      const canopy=gardenTexture(12,"Summer leaf clusters",scene.hillCanopy,[89,130,68,255],true);
      const brush=gardenTexture(13,"Garden surface brushwork",scene.hillBrush,[188,188,188,255]);
      const skyBindings=frame=>[frame,[5,sampler],clouds];
      const city=scene.cityAtlas;
      const cityTexture=device.createTexture({label:"Waterfront skyline and advertisements",size:city?[city.width,city.height]:[1,1],
        format:"rgba8unorm",usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT});
      if(city)device.queue.copyExternalImageToTexture({source:city},{texture:cityTexture},[city.width,city.height]);
      else device.queue.writeTexture({texture:cityTexture},new Uint8Array([28,51,66,255]),{},[1,1]);
      const cityBinding=[10,cityTexture.createView()];
      const district=device.createTexture({label:"Campus daylight",size:LakeDistrictLight.size,
        dimension:"3d",format:"rgba8unorm",usage:GPUTextureUsage.COPY_DST|GPUTextureUsage.TEXTURE_BINDING});
      const [columns,rows]=LakeDistrictLight.size;
      device.queue.writeTexture({texture:district},scene.campusLight,{bytesPerRow:columns*4,rowsPerImage:rows},LakeDistrictLight.size);
      const districtBinding=[7,district.createView()];
      const compare=device.createSampler({compare:"less-equal",minFilter:"linear",magFilter:"linear"});
      const textures=new Map(), groups=new Map();
      function texture(name,width,height,format){
        const texture=device.createTexture({label:name,size:[width,height],format,
          usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});
        textures.set(name,{texture,view:texture.createView()});
      }
      let lastSize="",lastCam=null,lastTime=-1,oldEntities=new Map(),ping=0,serial=0;
      let nearCenter=[],prevLift,nearHadMovers=false,farDirty=true,lastReflection=-1,oldGlasses=false,skyView;
      const waterOcclusion=LakeRender.waterOcclusion(),waterQuery=device.createQuerySet({type:"occlusion",count:1});
      const queryBytes=8;
      const waterResolve=device.createBuffer({size:queryBytes,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC});
      const waterRead=device.createBuffer({size:queryBytes,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});
      let waterPending=false;
      const halton=(i,base)=>{let result=0,weight=1/base;while(i){result+=(i%base)*weight;i=Math.floor(i/base);weight/=base;}return result;};
      function reset(){lastCam=null;lastReflection=-1;oldEntities.clear();serial=0;waterOcclusion.reset();}
      function allocate(w,h,rw,rh,tier,high){
        groups.clear();
        for(const {texture} of textures.values())texture.destroy();
        textures.clear();
        skyView=null;
        texture("far",tier.shadow,tier.shadow,DEPTH);texture("near",high?1536:1,high?1536:1,DEPTH);
        texture("mirror",rw,rh,HDR);texture("mirrorDepth",rw,rh,DEPTH);
        texture("direct",w,h,HDR);texture("depth",w,h,DEPTH);
        if(high){
          for(const name of ["indirect","motion","history0","history1"])texture(name,w,h,HDR);
          texture("ao",Math.max(1,w>>1),Math.max(1,h>>1),"rg8unorm");
          texture("bloom",Math.max(1,w>>2),Math.max(1,h>>2),HDR);
          if(tier.preblurBloom)texture("blurredBloom",Math.max(1,w>>2),Math.max(1,h>>2),HDR);
        }
        nearCenter=[];farDirty=true;reset();
      }
      function bind(pass,name,entries,key=name){
        pass.setPipeline(pipelines[name]);
        let group=groups.get(key);
        if(!group){
          group=device.createBindGroup({layout:pipelines[name].getBindGroupLayout(0),entries:entries.map(([binding,value])=>({
            binding,resource:typeof value==="string"?textures.get(value).view:value
          }))});
          groups.set(key,group);
        }
        pass.setBindGroup(0,group);
        return group;
      }
      const frameBinding=[0,{buffer:uniform}],linear=[6,sampler];
      const probeSize=128;
      const makeCube=size=>device.createTexture({size:[size,size,6],format:HDR,
        usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING});
      const skyOnly=makeCube(1).createView({dimension:"cube"});
      let probeDepth;
      // Fixed outdoor locations keep the reflected street still as a visitor walks past a window.
      function probeSite([x,z],[px,pz]=[x,z],height=Campus.surface(px,pz)+4.2){
        return {x,z,origin:[px,height,pz],face:0,key:px+","+pz};
      }
      const probes=Campus.stops.map(stop=>probeSite(stop.view));
      probes.push(probeSite(Campus.mapPoint([1016,752])),probeSite(Campus.mapPoint([444,627])),
        probeSite(Campus.mapPoint([1189,694]),Campus.mapPoint([1175,617]),3.6));
      const hallProbe={origin:Campus.stationFloorProbe.origin,face:0,key:"central-hall"};
      const faceAngles=[[Math.PI/2,0],[-Math.PI/2,0],[0,Math.PI/2],[0,-Math.PI/2],[0,0],[Math.PI,0]];
      const lighting=(frame,cube)=>[frame,[1,"far"],[2,"near"],[3,compare],[5,sampler],[6,cube],clouds,canopy,brush,districtBinding,cityBinding];
      // Only ray tracing reads mirror depth. Binding the discarded attachment would force a clear.
      const waterBindings=(frame,rayTracing=false)=>[frame,[1,"far"],[2,"near"],[3,compare],[4,"mirror"],[5,sampler],districtBinding,[8,rayTracing?"mirrorDepth":"far"]];
      function writeFrame(buffer,v,prev,near,options,cyberDetail,probe=[0,0,0,0],flagPulse=0){
        const u=new Float32Array(frameFloats);let at=8;
        u.set(v.hillGarden,0);
        u[4]=v.expoView;
        u[5]=v.sightFar;u[6]=v.launchZ??1e6;
        const vec=(a,b)=>{u.set([...a,b],at);at+=4;};
        for(const c of [v,prev]){
          vec(c.eye,c.near);vec(c.right,c.fx);vec(c.up,c.fy);vec(c.forward,c.dusk);u.set(c.screen,at);at+=4;
        }
        vec(LakeRender.sun,options[3]?lastTime:options[0]); // The spare lane carries the previous animation time for reprojection.
        vec(LakeRender.lightRight,v.hillView); // lightRight.w carries the camera's A-district sky blend.
        vec(LakeRender.lightUp,cyberDetail);vec(LakeRender.farShadow,v.harborView);
        u.set(near,at);u.set(options,at+4);u.set(probe,at+8);
        u[at+12]=flagPulse;
        u[at+13]=v.far;
        u[at+14]=LakeRender.plaqueScale(v,canvas.clientHeight);
        u[at+15]=v.spring;
        u.set(v.cyberBounds,at+16);
        u[at+20]=v.pixelClouds;
        u[at+21]=v.cyberView;
        u[at+22]=v.inkView;
        u.set(v.inkBounds,at+24);
        u[at+23]=v.frontlineView;
        u.set(v.frontlineBounds,at+28);
        u.set(v.harbor,at+32);
        if(v.race){
          u.set(v.race,100);
          if(v.raceCar)u.set(v.raceCar,116);
          u.set(v.kart,104);
          u.set(prev.kart || v.kart,108);
          u[112]=prev.race?.[3] ?? v.race[3];
          if(v.wheelSpin){
            u.set(v.wheelSpin,120);
            u.set(prev.wheelSpin || v.wheelSpin,124);
            u.set(v.wheelTravel,128);
            u.set(prev.wheelTravel || v.wheelTravel,132);
          }
        }
        device.queue.writeBuffer(buffer,0,u);
      }
      function frame(camera,trains,time,visitors=[],treasure,flagPulse=0,benchmark,dynamicObjects=[]){
        const districtKey=camera.district===true ? "cf" : camera.district || false;
        const activeDistrict=districtKey ? districtViews.get(districtKey) : null;
        const geometry=activeDistrict ? activeDistrict.geometry : campusGeometry;
        const plantBuffer=activeDistrict ? activeDistrict.plants : campusPlants;
        const activeKey=activeDistrict ? districtKey : false;
        const glasses=!!camera.glasses;
        if(usingDistrict!==activeKey || oldGlasses!==glasses || prevLift!==camera.orbitalLift || previousRemoved!==camera.removedParts){
          previousRemoved=camera.removedParts;
          usingDistrict=activeKey;oldGlasses=glasses;prevLift=camera.orbitalLift;nearCenter=[];farDirty=true;reset();
        }
        const level=benchmark?"high":settings.level;
        profile?.beginRender(level);
        const sample=profile?.sample;
        const rayTracing=level==="ray",high=rayTracing || level==="high",tier=benchmark?.tier??settings.tier;
        const motionZone=campusGeometry.updateRegions(camera,tier,settings.coarse);
        const detail=camera.aerial?LakeRender.aerialDetail:tier;
        const [w,h]=benchmark?.size??settings.size(canvas);
        const viewWidth=benchmark?.originalSize[0]??w,viewHeight=benchmark?.originalSize[1]??h;
        const rw=Math.max(1,Math.round(viewWidth*tier.reflection)),rh=Math.max(1,Math.round(viewHeight*tier.reflection));
        const sizeKey=w+","+h+","+level+","+rw+","+rh;
        if(sizeKey!==lastSize){
          canvas.width=w;canvas.height=h;allocate(w,h,rw,rh,tier,high);lastSize=sizeKey;
        }
        const v=LakeRender.view(camera,viewWidth,viewHeight);
        const sky=LakeRender.reflectionSky;
        const cacheSky=sky.enabled(level,v,camera.race);
        if(camera.race || camera.kart){
          v.race=camera.race || [0,0,0,camera.kartLift || 0];
          v.raceCar=camera.raceCar;
          v.kart=camera.kart || [0,0,0,0];
          v.wheelSpin=camera.wheelSpin;
          v.wheelTravel=camera.wheelTravel;
        }
        const moving=LakeRender.viewChanged(v,lastCam);
        // At rest, use pixel centers so thin facade details keep the same coverage.
        const jitter=high&&lastCam&&moving?[2*(halton(serial%8+1,2)-.5)/viewWidth,2*(halton(serial%8+1,3)-.5)/viewHeight]:[0,0];
        v.screen=[w,h,...jitter];
        const mainPlanes=LakeRender.frustum(v),mainSight=LakeRender.sightSphere(v);
        const waterInView=geometry.waterInView(mainPlanes,mainSight);
        const prev=lastCam||v;
        const cut=!lastCam||time<lastTime||Math.hypot(...v.eye.map((x,i)=>x-prev.eye[i]))>12||
          LakeRender.dot(v.forward,prev.forward)<.92||Math.abs(v.fy-prev.fy)>.12||prev.dusk!==v.dusk||prev.far!==v.far;
        const extent=Math.min(180,48+Math.max(v.eye[1],0)*.45);
        const nearGoal=v.eye.map((x,i)=>Math.round((x+v.forward[i]*extent*.39)/8)*8);
        const nearMoved=nearGoal.some((x,i)=>x!==nearCenter[i])||nearCenter[3]!==extent;
        nearCenter=[...nearGoal,extent];
        const potentialStrength=!camera.aerial && waterInView && tier.reflection && benchmark?.lakeReflection!==false?
          1-Math.min(1,Math.max(0,(v.eye[1]-140)/180)):0;
        if(!potentialStrength)waterOcclusion.reset();
        const reflections=waterOcclusion.hidden(v,time)?0:potentialStrength;
        const sampleWater=potentialStrength && !waterPending;
        const poses=[[0,0,0,0]],ids=["world"];
        for(const [i,t] of trains.entries()){poses.push([...t.position,t.yaw]);ids.push("t"+i);}
        for(const visitor of visitors){poses.push([...visitor.position,visitor.yaw]);ids.push("visitor:"+visitor.id);}
        if(treasure){poses.push([...treasure.position,treasure.yaw]);ids.push("treasure:"+treasure.id);}
        const cloudInstance=geometry.pixelClouds && glasses ? poses.length : -1;
        if(cloudInstance>=0){poses.push([...LakeRender.pixelCloudOffset(time),0]);ids.push("cloud-layer");}
        const dynamicGroups=[];
        if(motionZone && !activeDistrict)dynamicObjects=motion.at(time,dynamicObjects,camera,tier,motionZone);
        if(dynamicObjects&&dynamicObjects.length&&customModels.size){
          const byModel=new Map();
          for(const obj of dynamicObjects){
            const mesh=customModels.get(obj.model);
            if(!mesh)continue;
            let list=byModel.get(obj.model);
            if(!list){list=[];byModel.set(obj.model,list);}
            list.push(obj);
          }
          for(const [name,items] of byModel){
            const first=poses.length;
            for(let i=0;i<items.length;i++){
              const item=items[i];
              const pose=[...item.position,item.yaw];
              if(item.tilt)pose.push(...item.tilt);
              poses.push(pose);
              ids.push("dyn:"+(item.id??(name+":"+i)));
            }
            dynamicGroups.push({mesh:customModels.get(name),first,items});
          }
        }
        const transforms=new Float32Array(poses.length*12);
        for(const [i,p] of poses.entries()){
          const prevPose=(!cut&&oldEntities.get(ids[i]))||p, at=i*12;
          for(let k=0;k<4;k++){
            transforms[at+k]=p[k];
            transforms[at+4+k]=prevPose[k];
          }
          if(p.length>4){transforms[at+8]=p[4];transforms[at+9]=p[5];}
          if(prevPose.length>4){transforms[at+10]=prevPose[4];transforms[at+11]=prevPose[5];}
        }
        oldEntities=new Map(ids.map((id,i)=>[id,poses[i]]));
        if(poses.length>instanceCapacity){
          instances.destroy();instanceCapacity=poses.length;
          instances=device.createBuffer({size:instanceCapacity*instanceStride,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST});
        }
        device.queue.writeBuffer(instances,0,transforms);
        const encoder=device.createCommandEncoder({label:"Lake frame"});
        function beginPass(descriptor,texture){
          if(profile)descriptor.timestampWrites=profile.beginPass(descriptor.label,texture.width,texture.height);
          return encoder.beginRenderPass(descriptor);
        }
        const colorAttachment=view=>({view,loadOp:"clear",storeOp:"store",clearValue:{r:0,g:0,b:0,a:0}});
        const inkActive=v.spring>0 || v.cyberView>0 || v.inkView>0 || (high && v.hillView>0);
        const depthAttachment=(name,store=true)=>({view:textures.get(name).view,depthLoadOp:"clear",depthStoreOp:store?"store":"discard",depthClearValue:1});
        let boundPass,boundVertices,boundIndices;
        function draw(pass,mesh,firstInstance=0,instances=1,first=mesh.first||0,count=mesh.count){
          if(!instances)return;
          if(pass!==boundPass || mesh.buffer!==boundVertices){
            pass.setVertexBuffer(0,mesh.buffer);
            if(pass!==boundPass)boundIndices=null;
            boundPass=pass;boundVertices=mesh.buffer;
          }
          if(mesh.indexBuffer){
            if(boundIndices!==mesh.indexBuffer){
              pass.setIndexBuffer(mesh.indexBuffer,mesh.indexFormat);
              boundIndices=mesh.indexBuffer;
            }
            pass.drawIndexed(count,instances,mesh.indexFirst+first,0,firstInstance);
          }else pass.draw(count,instances,first,firstInstance);
          sample?.draw(count,instances);
        }
        function campus(pass,planes,range,detailLimit,eye=v.eye,view,farPlane,sight,mode,probe){
          const useTable=cacheSky && mode==="Forward" && !probe;
          const solid=useTable?"solidCached":"solid"+mode;
          let worldGroup;
          if(mode){
            const entries=probe?lighting(probe,skyOnly):lighting(frameBinding,cube);
            if(useTable)entries.push([14,"skyTable"]);
            worldGroup=bind(pass,solid,entries,probe?"probeSolid":solid+cubeKey);
          }
          let drawingTrees=false,plantsBound=false;
          function restoreSolid(){
            pass.setPipeline(pipelines[solid]);
            pass.setBindGroup(0,worldGroup);
            drawingTrees=false;
          }
          const drawPlants=(mesh,first,count)=>{
            if(mode && mesh.hillTree && !drawingTrees){
              bind(pass,"tree"+mode,[probe||frameBinding,[5,sampler],canopy],probe?"probeTree":"tree"+mode);
              drawingTrees=true;
            }else if(!mesh.hillTree && drawingTrees)restoreSolid();
            if(!plantsBound){pass.setVertexBuffer(1,plantBuffer);plantsBound=true;}
            draw(pass,mesh,first,count);
          };
          const drawRange=(mesh,first,count)=>draw(pass,mesh,0,1,first,count);
          geometry.campus(planes,eye,range,drawRange,detailLimit,{view,farPlane,drawPlants,drawRange,sight,glasses,orbitalLift:camera.orbitalLift});
          if(drawingTrees)restoreSolid();
          if(plantsBound)pass.setVertexBuffer(1,instances);
        }
        function shadow(name,planes,dynamic){
          const pass=beginPass({label:name+" shadows",colorAttachments:[],depthStencilAttachment:depthAttachment(name)},textures.get(name).texture);
          bind(pass,name,[frameBinding]);pass.setVertexBuffer(1,instances);
          campus(pass,planes,dynamic?tier.foliage:0);
          if(dynamic)drawMoving(pass,planes);
          pass.end();sample?.endPass();
        }
        if(farDirty){shadow("far",LakeRender.shadowPlanes([0,0,0],LakeRender.farShadow),false);farDirty=false;}
        if(high){
          const planes=LakeRender.shadowPlanes(nearGoal,[extent,extent,LakeRender.farShadow[2]]);
          // A train elsewhere in the park or a visor label cannot move this shadow.
          // Refresh once after the last caster leaves to erase its silhouette.
          const casts=(mesh,obj)=>LakeRender.instanceVisible(mesh.bounds,obj,planes);
          const movingShadow=trains.some(obj=>casts(geometry.train,obj)) || visitors.some(obj=>casts(geometry.visitor,obj)) ||
            (treasure && casts(geometry.treasure,treasure)) || dynamicGroups.some(group=>
              !group.items[0].visorLabel && !group.items[0].noShadow && group.items.some(obj=>casts(group.mesh,obj)));
          if(nearMoved || cut || nearHadMovers || movingShadow)shadow("near",planes,true);
          nearHadMovers=movingShadow;
        }

        let cube=skyOnly,cubeKey="sky",probeData;
        if(!camera.aerial && tier.reflection && v.eye[1]<180){
          let site,nearest=Infinity,second=Infinity;
          for(const p of probes){
            const d=Math.hypot(p.x-v.eye[0],p.z-v.eye[2]);
            if(d<nearest){second=nearest;nearest=d;site=p;}else second=Math.min(second,d);
          }
          if(Campus.stationFloorProbe.contains(v.eye)){
            site=hallProbe;nearest=0;second=Infinity;
          }
          // Keep the same completed street probes across all benchmark rounds.
          if(!benchmark && (site.far!==v.far || site.glasses!==glasses)){site.far=v.far;site.glasses=glasses;site.face=0;}
          if(!benchmark && site.face<6){
            if(!site.texture){
              site.texture=makeCube(probeSize);site.view=site.texture.createView({dimension:"cube"});
            }
            probeDepth??=device.createTexture({size:[probeSize,probeSize],format:DEPTH,usage:GPUTextureUsage.RENDER_ATTACHMENT}).createView();
            const [yaw,pitch]=faceAngles[site.face];
            const pv=LakeRender.view({eye:site.origin,yaw,pitch,zoom:1/1.79,far:v.far,glasses,district:activeKey},probeSize,probeSize);
            site.hillView=pv.hillView;
            pv.screen=[probeSize,probeSize,0,0];
            writeFrame(probeUniform,pv,pv,nearCenter,[0,0,0,0],tier.cyberDetail);
            const pb=[0,{buffer:probeUniform}];
            const faceView=site.texture.createView({dimension:"2d",baseArrayLayer:site.face,arrayLayerCount:1});
            const pass=beginPass({label:"Street reflection",colorAttachments:[colorAttachment(faceView)],
              depthStencilAttachment:{view:probeDepth,depthLoadOp:"clear",depthStoreOp:"discard",depthClearValue:1}},site.texture);
            pass.setVertexBuffer(1,instances);
            const planes=LakeRender.frustum(pv),sight=LakeRender.sightSphere(pv);
            campus(pass,planes,0,LakeRender.detailPlane(pv,probeSize),pv.eye,undefined,LakeRender.distantPlane(pv,probeSize,1,tier.farErrorPixels),sight,"Forward",pb);
            if(cloudInstance>=0 && pv.pixelClouds>0){
              bind(pass,"cloudForward",[pb],"probeCloud");draw(pass,geometry.pixelClouds,cloudInstance);
            }
            if(geometry.waterInView(planes,sight)){
              bind(pass,"waterForward",waterBindings(pb),"probeWater");draw(pass,geometry.water);
            }
            bind(pass,"skyForward",skyBindings(pb),"probeSky");pass.draw(3);sample?.draw(3);pass.end();sample?.endPass();
            if(++site.face===6)site.readyTime=time;
          }
          if(site.face===6 && site.far===v.far && site.glasses===glasses){
            cube=site.view;cubeKey=site.key;
            // A completed cube may still contain A's painted sky across the district boundary.
            const weight=Math.min(site.hillView ? v.hillView : 1,(second-nearest)/18,Math.max(0,(180-v.eye[1])/40),
              Math.max(0,(time-site.readyTime)*4));
            probeData=[...site.origin,weight];
          }
        }
        writeFrame(uniform,v,prev,nearCenter,[time,reflections,rayTracing?2:+high,+!cut],tier.cyberDetail,probeData,flagPulse);
        if(cacheSky && sky.changed(v,skyView)){
          if(!skyView)texture("skyTable",sky.width,sky.height,HDR);
          const target=textures.get("skyTable");
          const pass=beginPass({label:"Reflection sky",colorAttachments:[colorAttachment(target.view)]},target.texture);
          bind(pass,"captureSky",[frameBinding]);
          pass.draw(3);sample?.draw(3);pass.end();sample?.endPass();
          skyView=v;
        }
        function drawMoving(pass,planes,sight,mode="shadow"){
          LakeRender.visibleRuns(geometry.train.bounds,trains,planes,(first,count)=>draw(pass,geometry.train,1+first,count),sight);
          LakeRender.visibleRuns(geometry.visitor.bounds,visitors,planes,(first,count)=>draw(pass,geometry.visitor,1+trains.length+first,count),sight);
          if(treasure && LakeRender.instanceVisible(geometry.treasure.bounds,treasure,planes,sight))draw(pass,geometry.treasure,1+trains.length+visitors.length);
          for(const group of dynamicGroups){
            if(mode!=="main" && group.items[0].visorLabel)continue;
            if(mode==="shadow" && group.items[0].noShadow)continue;
            LakeRender.visibleRuns(group.mesh.bounds,group.items,planes,(first,count)=>draw(pass,group.mesh,group.first+first,count),sight);
          }
        }
        function scenePass(mode){
          const mirror=mode==="Mirror",mrt=mode==="High";
          const names=mirror?["mirror"]:mrt?["direct","indirect","motion"]:["direct"];
          const queryWater=!mirror && sampleWater;
          const pass=beginPass({label:mode,colorAttachments:names.map(n=>colorAttachment(textures.get(n).view)),
            depthStencilAttachment:mirror?depthAttachment("mirrorDepth",rayTracing):depthAttachment("depth",inkActive),
            occlusionQuerySet:queryWater?waterQuery:undefined},textures.get(names[0]).texture);
          pass.setVertexBuffer(1,instances);
          const mirrorY=mirror?-1:1, height=mirror?rh:viewHeight;
          // Ray tracing can sample beyond the projected shoreline.
          const region=mirror && !rayTracing?geometry.reflectionRegion(v,rw,rh):null;
          if(region)pass.setScissorRect(region.x,rh-region.y-region.height,region.width,region.height);
          const planes=mirror?(region?.planes??LakeRender.frustum(v,mirrorY)):mainPlanes;
          const sight=mirror?LakeRender.sightSphere(v,mirrorY):mainSight;
          campus(pass,planes,detail.foliage*(mirror?.62:1),LakeRender.detailPlane(v,height,mirrorY),
            v.eye,mirror?undefined:v,LakeRender.distantPlane(v,height,mirrorY,detail.farErrorPixels),sight,mode);
          if(!mirror && camera.glasses && !camera.orbitalLift)geometry.drawVirtual(camera.welcomeTrail,planes,sight,mesh=>draw(pass,mesh));
          drawMoving(pass,planes,sight,mirror?"mirror":"main");
          if(cloudInstance>=0 && v.pixelClouds>0){
            bind(pass,"cloud"+mode,[frameBinding]);draw(pass,geometry.pixelClouds,cloudInstance);
          }
          if(!mirror && waterInView){
            if(cacheSky)bind(pass,"waterCached",[frameBinding,[1,"far"],[2,"near"],[3,compare],[5,sampler],districtBinding,[14,"skyTable"]]);
            else bind(pass,"water"+mode,waterBindings(frameBinding,rayTracing));
            if(queryWater)pass.beginOcclusionQuery(0);
            draw(pass,geometry.water);
            if(queryWater)pass.endOcclusionQuery();
          }
          bind(pass,"sky"+mode,skyBindings(frameBinding));pass.draw(3);sample?.draw(3);pass.end();sample?.endPass();
        }
        if(!reflections)lastReflection=-1;
        else if((high && !glasses)||cut||moving||time-lastReflection>.085||lastReflection<0){
          scenePass("Mirror");lastReflection=time;
        }
        scenePass(high?"High":"Forward");
        function full(name,output,entries,key=name){
          const target=output?textures.get(output):null;
          const texture=target?target.texture:ctx.getCurrentTexture();
          const view=target?target.view:texture.createView();
          const pass=beginPass({label:name,colorAttachments:[colorAttachment(view)]},texture);
          bind(pass,name,entries,key);pass.draw(3);sample?.draw(3);pass.end();sample?.endPass();
        }
        // Outside the illustrated districts the main depth is discarded. Bind the already initialised shadow
        // texture to the unused ink input so WebGPU needn't initialise that attachment.
        const inkDepth=inkActive ? "depth" : "far", inkBinding=[8,inkDepth];
        if(high){
          const old="history"+ping,next="history"+(1-ping);
          full("ao","ao",[frameBinding,[3,"motion"]]);
          full("temporal",next,[frameBinding,[1,"direct"],[2,"indirect"],[3,"motion"],[4,old],[5,"ao"],linear],"temporal"+ping);
          full("bright","bloom",[[4,next],linear],"bright"+ping);
          if(tier.preblurBloom){
            full("blurBloom","blurredBloom",[linear,[7,"bloom"]]);
            full("filmPreblurred",null,[frameBinding,[3,"motion"],[4,next],linear,[7,"blurredBloom"],inkBinding,mountains,cityBinding],"filmPreblurred"+ping+inkDepth);
          }else full("film",null,[frameBinding,[3,"motion"],[4,next],linear,[7,"bloom"],inkBinding,mountains,cityBinding],"film"+ping+inkDepth);
          ping=1-ping;
        }else full("fastAA",null,[frameBinding,[1,"direct"],linear,inkBinding,mountains,cityBinding],"fastAA"+inkDepth);
        if(sampleWater){
          encoder.resolveQuerySet(waterQuery,0,1,waterResolve,0);
          encoder.copyBufferToBuffer(waterResolve,0,waterRead,0,queryBytes);
        }
        sample?.timer?.resolve(encoder);
        device.queue.submit([encoder.finish()]);
        if(sampleWater){
          // Read back in the background so the main pass can keep drawing water.
          waterPending=true;
          const report=waterOcclusion.sample(v,time);
          waterRead.mapAsync(GPUMapMode.READ).then(()=>{
            if(disposed)return;
            const visible=new BigUint64Array(waterRead.getMappedRange())[0]>0n;
            waterRead.unmap();report(visible);
          }).catch(()=>{}).finally(()=>{waterPending=false;});
        }
        lastCam=v;lastTime=time;serial++;
        profile?.endRender();
      }
      let loss;
      device.lost.then(info=>{loss=info;if(!disposed)onLost(info.message);});
      profile=debug?.createProfiler("WebGPU",canvas,settings,debug.webgpuTimer(device),debug.webgpuCompletion?.(device.queue));
      return {frame,reset,registerModels,registerDistrict,profile,labelOccluded:campusGeometry.labelOccluded,async firstFrame(...args){
        device.pushErrorScope("validation");
        if(profile)profile.beginFrame(performance.now());
        frame(...args);profile?.endFrame();await device.queue.onSubmittedWorkDone();
        const error=await device.popErrorScope();if(error||loss)throw Error((error||loss).message);
      },dispose(){disposed=true;campusGeometry.releaseRegions();profile?.dispose();for(const m of customModels.values())m.buffer?.destroy();customModels.clear();ctx.unconfigure();device.destroy();}};
    }catch(e){disposed=true;profile?.dispose();device.destroy();throw e;}
  }
  return {create};
})();
