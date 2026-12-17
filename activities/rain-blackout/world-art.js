import * as T from '../monster-rise/assets/three.module.js';

// A compact radiance probe for curved armour and polished trims. Unlike the
// visible sky, the small softboxes here contain specular headroom.
export function environment(renderer,inside){
  const width=192,height=96,values=new Float32Array(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const u=x/width,v=y/height,sky=Math.max(0,v-.42);
    const blue=Math.exp(-((u-.28)**2+(v-.72)**2)*145)*7+(Math.abs(v-.58)<.009?.55:0);
    const white=Math.exp(-((u-.68)**2+(v-.74)**2)*390)*28;
    const amber=Math.abs(v-.53)<.018&&Math.cos(u*48)>0?3.2:0;
    const ambient=inside?.042:.074;
    values.set([
      ambient+sky*.19+blue*.24+white*.6+amber,
      ambient*1.4+sky*.48+blue*.72+white*.95+amber*.35,
      ambient*1.75+sky*.92+blue+white+amber*.09,1
    ],(y*width+x)*4);
  }
  const texture=new T.DataTexture(values,width,height,T.RGBAFormat,T.FloatType);
  texture.mapping=T.EquirectangularReflectionMapping;
  texture.needsUpdate=true;
  const generator=new T.PMREMGenerator(renderer);
  const result=generator.fromEquirectangular(texture);
  generator.dispose();texture.dispose();
  return result;
}

export function addSky(group,uniforms){
  const sky=new T.Mesh(new T.SphereGeometry(175,40,26),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);
        gl_Position.z=gl_Position.w*.999995;
      }`,
    fragmentShader:`
      uniform sampler2D weather;
      uniform float rainClock, lightning, dawn;
      varying vec3 ray;
      float skyNoise(vec2 p) {
        vec2 point=floor(p), f=fract(p);
        return texture2D(weather,(point+f*f*(3.-2.*f)+.5)/256.).x;
      }
      void main(){
        vec3 dir=normalize(ray);
        vec2 p=dir.xz/(max(.01,dir.y)+.12)*1.4+vec2(-.017,-.002)*rainClock;
        float fogLayer=skyNoise(p)*.51+skyNoise(p*2.08)*.26+skyNoise(p*4.3)*.14+skyNoise(p*9.)*.07+skyNoise(p*19.7)*.033;
        float cloud=smoothstep(.22,.72,fogLayer);
        float edge=1.-smoothstep(.0,.61,dir.y);
        vec3 horizon=mix(vec3(.042,.132,.22),vec3(.94,.43,.19),dawn);
        vec3 base=mix(vec3(.009,.024,.068),vec3(.13,.36,.65),dawn);
        vec3 sky=mix(base,horizon,edge)*mix(1.28,.19,cloud);
        float sun=max(dot(dir,normalize(vec3(-.34,.25,-1.))),0.);
        sky+=mix(vec3(.46,.82,1.),vec3(1.6,.76,.32),dawn)
          *(pow(sun,22.)*.38+pow(sun,450.)*1.25+smoothstep(.9992,.99965,sun)*4.)*(1.-cloud*.97);
        sky+=lightning*(.55+fogLayer)*vec3(.68,.92,1.);
        gl_FragColor=vec4(sky,1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`
  }));
  sky.renderOrder=-20;
  sky.frustumCulled=false;
  group.add(sky);
}

export function addLake(group,uniforms){
  const lake=new T.Mesh(new T.PlaneGeometry(300,300),new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 coord;
      void main(){
        coord=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(coord,1.);
      }`,
    fragmentShader:`
      uniform sampler2D weather;
      uniform float rainClock, dawn, lightning, cityPower;
      varying vec3 coord;
      void main(){
        vec2 p=coord.xz;
        float wave=texture2D(weather,p*vec2(.006,.048)+rainClock*vec2(.002,.005)).g;
        wave+=texture2D(weather,p*vec2(.021,.093)-rainClock*vec2(.002,.005)).r*.33-.67;
        vec3 v=normalize(coord-cameraPosition);
        float gleam=pow(.5+.5*sin(atan(v.x,v.z)*34.+wave*2.),14.);
        vec3 hue=mix(vec3(.06,.32,.54),vec3(.95,.4,.13),dawn);
        float city=pow(.5+.5*cos(atan(v.x,v.z)*23.+wave*2.),6.);
        vec3 radiance=vec3(.009,.031,.054)+hue*(.22+wave*.32+gleam*.78)
          +vec3(1.,.36,.105)*city*cityPower+lightning*.42;
        gl_FragColor=vec4(radiance,1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
      }`
  }));
  lake.rotation.x=-Math.PI/2;
  lake.position.y=-2.45;
  group.add(lake);
  return lake;
}

function materialSet(uniforms){
  const metal=new T.MeshStandardMaterial({metalness:.44,roughness:.49,envMapIntensity:.21});
  const windowGlass=new T.MeshStandardMaterial({metalness:.72,roughness:.26,envMapIntensity:.24});
  const city=new T.MeshBasicMaterial();
  for(const mat of [metal,windowGlass,city]){
    const kind=mat===metal?'weathered':mat===city?'city':'glass';
    mat.customProgramCacheKey=()=>`blackout-${kind}`;
    mat.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 worldP; varying vec3 worldN;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>',`
        #include <begin_vertex>
        worldP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
        worldN=normalize(mat3(modelMatrix*instanceMatrix)*normal);
      `);
      Object.assign(shader.uniforms,uniforms);
      shader.fragmentShader=`
        varying vec3 worldP;
        varying vec3 worldN;
        uniform sampler2D weather;
        uniform float rainClock, rainPower, cityPower, dawn;
      `+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 facade=abs(worldN.x)>.66 ? worldP.zy : abs(worldN.z)>.66 ? worldP.xy : worldP.xz;
        ${kind==='city'?`
          vec2 unit=facade*vec2(.63,.32);
          vec2 segment=floor(unit);
          vec2 seed=texture2D(weather,(segment+.5+floor(worldP.xx*.005))/256.).rg;
          vec2 pane=fract(unit);
          float lit=step(.1,pane.x)*step(pane.x,.93)*step(.17,pane.y)*step(pane.y,.84);
          float power=smoothstep(seed.y-.15,seed.y+.15,cityPower);
          float room=smoothstep(.44,.53,seed.x)*power;
          vec3 light=mix(vec3(.28,.68,1.05),vec3(1.42,.71,.36),step(.42,seed.y));
          diffuseColor.rgb=diffuseColor.rgb*(.5+.75*dawn)+lit*(.004+light*room*(.28+seed.x));
          diffuseColor.rgb+=.014*smoothstep(.06,.17,pane.y)*step(pane.y,.17);
        `:`
          vec3 detail=texture2D(weather,facade*vec2(.23,.14)).rgb;
          float stain=texture2D(weather,facade*vec2(.038,.002)).r;
          diffuseColor.rgb*=.73+.23*detail.r+.31*stain;
        `}
      `);
      if(kind!=='city'){
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          ${kind==='glass'?`
            float streak=texture2D(weather,facade*vec2(.29,.16)+vec2(0.,rainClock*.043)).b;
            normal=normalize(normal+rainPower*vec3(streak*.085,detail.b*.127,0.));
            roughnessFactor+=streak*rainPower*.18;
            diffuseColor.rgb+=rainPower*(streak*.086+detail.b*.026);
          `:`
            normal=normalize(normal+vec3((detail.rg-.5)*.069,0.));
            roughnessFactor+=.24*(stain-.5)+detail.b*.21;
          `}
        `);
      }
    };
  }
  const bloom=new T.MeshBasicMaterial({toneMapped:false,color:new T.Color(1.42,1.42,1.42)});
  const mains=bloom.clone();
  const halo=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,
    vertexShader:`
      varying vec2 uv2d;
      varying vec3 hue;
      void main(){
        uv2d=uv*2.-1.;
        hue=instanceColor;
        vec4 point=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
        point.xy+=uv2d*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        gl_Position=projectionMatrix*point;
      }`,
    fragmentShader:`
      varying vec2 uv2d;
      varying vec3 hue;
      void main(){
        float r=dot(uv2d,uv2d);
        float fade=max(0.,1.-r);
        float center=fade*fade/(1.+r*28.);
        float star=exp(-abs(uv2d.y)*58.)*fade;
        gl_FragColor=vec4(hue,.62*center+.125*star);
      }`
  });
  const pool=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,
    vertexShader:`
      varying vec2 uv2d;
      varying vec3 hue;
      void main(){
        uv2d=uv*2.-1.;
        hue=instanceColor;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 uv2d;
      varying vec3 hue;
      void main(){
        float alpha=max(0.,1.-dot(uv2d,uv2d));
        gl_FragColor=vec4(hue,alpha*alpha*.24);
      }`
  });
  const veil=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms,side:T.BackSide,
    vertexShader:`
      varying float level;
      varying vec3 hue;
      varying vec3 worldP;
      void main(){
        level=uv.y;
        hue=instanceColor;
        vec4 pos=modelMatrix*instanceMatrix*vec4(position,1.);
        worldP=pos.xyz;
        gl_Position=projectionMatrix*viewMatrix*pos;
      }`,
    fragmentShader:`
      uniform sampler2D weather;
      uniform float rainClock;
      varying vec3 worldP;
      varying vec3 hue;
      varying float level;
      void main(){
        float mist=texture2D(weather,worldP.xy*.009+vec2(rainClock*.009,0.)).x;
        gl_FragColor=vec4(hue,pow(level,1.65)*(.062+.096*mist));
      }`
  });
  return {metal,glass:windowGlass,city,bloom,mains,halo,pool,veil};
}

// A battery of repeated fixtures (brackets, pipes, rivets, etc.) is uploaded
// once per geometry/material and rigid parent, not as thousands of draw calls.
export function builder(group,uniforms){
  const materials=materialSet(uniforms), shapes={
    box:new T.BoxGeometry(), pipe:new T.CylinderGeometry(1,1,1,12),
    dome:new T.SphereGeometry(1,32,14), torus:new T.TorusGeometry(1,.033,8,52),
    card:new T.PlaneGeometry(), veil:new T.CylinderGeometry(.047,1,1,24,1,true)
  };
  const bins=new Map(),boards=new Map();
  const scratch=new T.Object3D(), from=new T.Vector3(0,1,0), delta=new T.Vector3();
  let parent=group;
  function stamp(shape,material,color){
    const key=parent.id+':'+shape+':'+material;
    let bin=bins.get(key);
    if(!bin){bin={shape,material,parent,items:[]};bins.set(key,bin);}
    scratch.updateMatrix();
    const ref={bin,index:bin.items.length};
    bin.items.push({matrix:scratch.matrix.clone(),color});
    return ref;
  }
  function part(shape,color,x,y,z,w,h,d,material='metal',rx=0,ry=0,rz=0){
    scratch.position.set(x,y,z);scratch.scale.set(w,h,d);
    scratch.rotation.set(rx,ry,rz);
    return stamp(shape,material,color);
  }
  const box=(...args)=>part('box',...args);
  function pipe(c,x,y,z,X,Y,Z,r,m='metal'){
    scratch.position.set((x+X)*.5,(y+Y)*.5,(z+Z)*.5);
    delta.set(X-x,Y-y,Z-z);
    scratch.scale.set(r,delta.length(),r);
    scratch.quaternion.setFromUnitVectors(from,delta.normalize());
    return stamp('pipe',m,c);
  }
  function sign(text,sub,x,y,z,width,height,ry=0,tint='#bfffff',bg='#102930'){
    const key=text+sub+tint+bg;
    let board=boards.get(key);
    if(!board){
      const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
      canvas.width=768;canvas.height=224;
      c.fillStyle=bg;c.fillRect(0,0,768,224);
      c.fillStyle=tint;c.fillRect(0,0,12,224);
      c.fillRect(34,24,261,3);c.fillRect(636,192,105,6);
      c.fillRect(604,192,22,6);
      c.textBaseline='middle';
      c.font='bold 92px "Microsoft Yahei", sans-serif';c.fillText(text,34,94,700);
      c.font='bold 34px monospace';c.fillText(sub,36,179,548);
      for(let i=0;i<7;i++)c.fillRect(628+i*17,23,10,22);
      const map=new T.CanvasTexture(canvas);
      map.encoding=T.sRGBEncoding;map.anisotropy=4;
      board='board'+boards.size;
      materials[board]=new T.MeshBasicMaterial({map,toneMapped:false});
      boards.set(key,board);
    }
    part('card',0xffffff,x,y,z,width,height,1,board,0,ry);
  }
  const halo=(color,x,y,z,w,h)=>part('card',color,x,y,z,w,h,1,'halo');
  const pool=(color,x,z,w,d)=>part('card',color,x,.013,z,w,d,1,'pool',-Math.PI/2);
  const veil=(color,x,y,z,r)=>part('veil',color,x,y*.5,z,r,y,r,'veil');
  const rig=(x,y,z,build)=>{
    const outer=parent, root=new T.Group();
    outer.add(root);parent=root;
    root.position.set(x,y,z);build();
    parent=outer;
    return root;
  };
  function build(){
    const tint=new T.Color();
    for(const bin of bins.values()){
      const {shape,material,parent,items}=bin;
      const mesh=new T.InstancedMesh(shapes[shape],materials[material],items.length);
      items.forEach(({matrix,color},i)=>{
        mesh.setMatrixAt(i,matrix);
        tint.set(color);
        // Three r149 normally treats hex literals as linear. Convert this
        // art palette only, preserving the host's global colour settings.
        if(T.ColorManagement.legacyMode)tint.convertSRGBToLinear();
        mesh.setColorAt(i,tint);
      });
      mesh.castShadow=material==='metal';
      mesh.receiveShadow=material==='metal'||material==='glass';
      if(material==='halo')mesh.renderOrder=4;
      if(material==='pool')mesh.renderOrder=1;
      parent.add(mesh);
      bin.mesh=mesh;
      bin.items.length=0;
    }
    bins.clear();
  }
  function tint(ref,color){
    const mesh=ref.bin.mesh;
    mesh.setColorAt(ref.index,color);
    mesh.instanceColor.needsUpdate=true;
  }
  function dispose(){
    for(const mat of Object.values(materials)){
      mat.map?.dispose();
      mat.dispose();
    }
    for(const geo of Object.values(shapes))geo.dispose();
  }
  return {box,pipe,part,halo,pool,veil,sign,rig,build,tint,materials,dispose};
}
