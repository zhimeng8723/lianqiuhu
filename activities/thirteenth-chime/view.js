import * as T from '../monster-rise/assets/three.module.js';
import {createFrameBudget} from '../lake-royale/render-budget.js';
import {workshop,disposeTree,haloTexture,glow,ice,light,fire,seeded} from './workshop.js';
import {createMaker,createBird} from './cast.js';
import {createTower} from './tower.js';
import {createStage} from './stage.js';
import {createSky} from './sky.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));

function dust(scene,halo,coarse){
  const rng=seeded(7812),count=coarse?420:940;
  const points=new Float32Array(count*3),seeds=new Float32Array(count);
  for(let i=0;i<count;i++){
    points.set([rng()*35-17.5,rng()*16-8,rng()*28-14],3*i);
    seeds[i]=rng();
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(points,3));
  geo.setAttribute('seed',new T.BufferAttribute(seeds,1));
  const uniforms={map:{value:halo},t:{value:0},height:{value:0},burst:{value:0}};
  const material=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`uniform float t,height,burst;
    attribute float seed;
    varying vec3 tint;
    void main(){
      vec3 p=position;
      float a=seed*75.+t*(.31+seed);
      p.y+=sin(a)*.53;
      p.x+=cos(a*.46);
      p.xz*=1.-.38*burst;
      vec4 v=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp((.18+seed*.28)*height/(-v.z),1.,39.);
      tint=mix(vec3(1.,.56,.2),vec3(.29,.94,1.),step(.78,seed))*(.46+.4*cos(a)+burst);
    }`,
    fragmentShader:`uniform sampler2D map;varying vec3 tint;
      void main(){gl_FragColor=vec4(tint,texture2D(map,gl_PointCoord).a);}`
  });
  const cloud=new T.Points(geo,material);cloud.frustumCulled=false;scene.add(cloud);
  return (time,height,burst,scale)=>{
    uniforms.t.value=time;uniforms.height.value=height;uniforms.burst.value=burst;
    geo.setDrawRange(0,Math.floor(count*scale*scale));
  };
}

function ribbon(scene,color){
  const data=new T.BufferAttribute(new Float32Array(721*3),3).setUsage(T.DynamicDrawUsage);
  const geo=new T.BufferGeometry();geo.setAttribute('position',data);
  const mat=new T.LineBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const line=new T.Line(geo,mat);scene.add(line);line.frustumCulled=false;
  return (tape,tick,flash)=>{
    line.visible=!!tape;
    if(!tape)return;
    const end=flash?tape.length:tick+1;
    for(let i=0;i<end;i++)data.setXYZ(i,tape[i].x,.29,tape[i].z);
    data.needsUpdate=true;
    mat.opacity=flash?.94:.52;
    geo.setDrawRange(flash?0:Math.max(0,end-98),flash?end:Math.min(end,98));
  };
}

function lens(renderer){
  const rt=new T.WebGLRenderTarget(1,1);
  const stage=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  // A narrow focus band keeps distant metalwork and foreground dust soft.
  const u={map:{value:rt.texture},px:{value:new T.Vector2()},flash:{value:0}};
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:u,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`varying vec2 st;uniform sampler2D map;uniform vec2 px;uniform float flash;
    void main(){
      vec2 d=st-.5;
      vec2 offset=(.39+2.3*smoothstep(.28,.56,abs(d.y))+flash*5.)*px;
      vec3 core=texture2D(map,st).rgb;
      vec3 blur=.25*(texture2D(map,st+offset).rgb+texture2D(map,st-offset).rgb+
        texture2D(map,st+vec2(offset.x,-offset.y)).rgb+texture2D(map,st+vec2(-offset.x,offset.y)).rgb);
      vec3 col=mix(core,blur,.43)+max(blur-.64,0.)*.21;
      col+=flash*vec3(.095,.51,.65)*dot(d,d)*2.;
      gl_FragColor=vec4(col,1.);
    }`
  }));
  stage.add(plane);
  return {draw(scene,camera,w,h,f){
    rt.setSize(w,h);u.px.value.set(1/w,1/h);u.flash.value=f;
    renderer.setRenderTarget(rt);renderer.render(scene,camera);
    renderer.setRenderTarget(null);renderer.render(stage,cam);
  },dispose(){disposeTree(plane);rt.dispose();}};
}

function makeShards(scene){
  const shard=new T.InstancedMesh(new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({color:ice,transparent:true,opacity:.62,blending:T.AdditiveBlending,depthWrite:false}),58);
  const node=new T.Object3D();
  scene.add(shard);
  return (flash,time)=>{
    shard.visible=flash>.01;
    if(!shard.visible)return;
    for(let i=0;i<58;i++){
      const a=i*2.39996+flash*1.65,r=(6+i%8)*flash;
      node.position.set(Math.cos(a)*r,flash*(i%7),Math.sin(a)*r);
      node.rotation.set(time+i,a,i*2);
      node.scale.set(.07,.36,.037).multiplyScalar(flash);
      node.updateMatrix();
      shard.setMatrixAt(i,node.matrix);
    }
    shard.instanceMatrix.needsUpdate=true;
  };
}

export function createView(canvas,{coarse=false,level='balanced'}={}){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});
  // Only use linear output with the r149 legacy palette. The render target
  // and direct mobile pass then see identical colours, without global changes.
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.12,160);
  const budget=createFrameBudget(level,coarse),post=coarse||level==='low'?null:lens(renderer);
  const sky=createSky(scene),shop=workshop(),halo=haloTexture(),tower=createTower(scene,shop,halo);
  const ambient=new T.HemisphereLight(0xfff4de,0x4b699c,.56);
  const sun=new T.DirectionalLight(0xffdfb2,1.05);
  sun.position.set(-5,12,6);
  const rim=new T.DirectionalLight(0x7ed7ff,1.29);
  rim.position.set(4,3,-8);
  const lantern=new T.PointLight(0xffae50,.78,8,1.8);
  scene.add(ambient,sun,rim,lantern);
  scene.fog=new T.FogExp2(0x09204a,.011);
  renderer.shadowMap.enabled=level!=='low';
  renderer.shadowMap.type=T.PCFShadowMap;
  sun.castShadow=renderer.shadowMap.enabled;
  Object.assign(sun.shadow.camera,{left:-12,right:12,top:11,bottom:-11,near:.5,far:40});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.setScalar(coarse?512:1024);
  sun.shadow.normalBias=.028;sun.shadow.bias=-.00024;
  const actors=[createMaker()],bird=createBird();
  scene.add(actors[0].root,bird.root);
  const trails=Array.from({length:6},(_,i)=>ribbon(scene,i===0?0xff6240:i%2?light:ice));
  const foot=glow(scene,halo,0,0,0,1.35,0xffbf61,.4);
  const airborne=glow(scene,halo,0,0,0,2.39,fire,.68);
  const motes=dust(scene,halo,coarse),shards=makeShards(scene);
  const landing=new T.Vector3();
  let stage,active=-1,aspect=1;
  function draw(g,mode,time,age,delta){
    const dawn=mode==='ending'&&age>=3.4;
    const menu=mode==='menu'||mode==='intro'||dawn,won=mode==='win'||mode==='ending';
    const zoom=mode==='intro'?Math.pow(clamp(age/1.42),2.3):0;
    const flash=menu?0:Math.sin(g.rewind*Math.PI);
    const finale=mode==='ending'?smooth(age/5):0;
    const t=menu?time:g.tick/60+(won?age:0);
    const w=canvas.clientWidth||1,h=canvas.clientHeight||1;
    aspect=camera.aspect=w/h;
    const density=Math.min(devicePixelRatio||1,(coarse?1240:2000)/Math.max(w,h),1.65)*budget.scale;
    const width=Math.round(w*density)||1,height=Math.round(h*density)||1;
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
    if(delta>0)budget.sample(delta*1000);
    tower.root.visible=menu;
    if(stage)stage.root.visible=!menu;
    foot.visible=!menu;
    sky.update(menu?time:t,aspect,menu?0:g.level.act,finale);
    motes(time-5*flash,height,flash+finale,budget.scale);
    shards(flash,t);
    ambient.intensity=(menu?.6:.52)+finale*.41;
    sun.intensity=menu?1.08:.85;
    rim.intensity=menu?1.32:.83;
    scene.fog.density=menu?.016:.014*Math.min(1,aspect*.78);
    if(sun.castShadow)renderer.shadowMap.enabled=budget.scale>=.78;
    if(menu){
      lantern.intensity=.86;
      actors.forEach((actor,i)=>{actor.root.visible=!i;});
      trails.forEach(line=>line(null));
      bird.root.visible=true;
      tower.update(time,aspect,zoom,actors[0].root,bird.root,camera,dawn?.01+.99*smooth((age-3.4)/4):0);
      lantern.position.copy(actors[0].root.position);lantern.position.y+=2.2;
      actors[0].pose(time,0,0);
      bird.pose(time,.48,0);
    }else{
      if(active!==g.index){
        if(stage)disposeTree(stage.root);
        active=g.index;
        stage=createStage(scene,g.level,g.index,shop,halo);
      }
      stage.update(g,t,won?age:0,delta);
      while(actors.length<=g.ghosts.length){
        const actor=createMaker(actors.length-1);
        actors.push(actor);scene.add(actor.root);
      }
      actors.forEach(({root,pose},i)=>{
        const p=i?g.ghosts[i-1]:g.player;
        root.visible=!!p;if(!p)return;
        root.position.set(p.x,.103,p.z);
        root.rotation.y=p.yaw;
        root.scale.setScalar(i?.94:1.04);
        pose(p.moving&&!won?t:time,p.moving&&!won?1:0,p.action>=0||won?1:0);
      });
      foot.position.copy(actors[0].root.position);foot.position.y+=.12;
      lantern.position.set(g.level.bell.x,2.4,g.level.bell.z);
      lantern.intensity=g.pressed.every(Boolean)?1.06:.29;
      trails.forEach((line,i)=>line(i?g.tapes[i-1]:g.trail,g.tick,flash));
      bird.root.visible=g.index===1||g.index===11&&g.bird;
      if(bird.root.visible){
        const {bell,plates}=g.level;
        const f=smooth(g.birdTicks/90),perch=plates.at(-1);
        const release=g.index===1&&won?smooth(age/2):0;
        if(g.index===1)bird.root.position.set(bell.x+release*5,2+release*4,bell.z+release*2);
        else bird.root.position.set(perch.x+(1-f)*7-finale*3.38,.36+3*(1-f)+finale*3.5,perch.z+Math.sin(f*Math.PI)*3+finale*4);
        bird.root.rotation.y=-1.1+f*1.65;
        bird.root.scale.setScalar(g.index===1?.79:1.1);
        bird.pose(time,release||finale||1-f,0);
      }
      const focus=won?smooth(age/2):0;
      const fit=g.index===0?17.4:26.4;
      const distance=Math.max(g.index===0?21.6:23.3,fit/aspect)*(1+flash*.16-focus*.38+finale*.54);
      const tilt=1.01-focus*.46+finale*.38;
      landing.set(g.player.x*.055,.12,g.player.z*.056);
      landing.lerp(actors[0].root.position,focus*(1-finale));
      camera.fov=41;
      camera.position.set(landing.x+focus*2,landing.y+distance*Math.sin(tilt),
        landing.z+distance*Math.cos(tilt));
      camera.lookAt(landing);
    }
    airborne.position.copy(bird.root.position);airborne.visible=bird.root.visible;
    camera.updateProjectionMatrix();
    if(post)post.draw(scene,camera,width,height,flash);
    else renderer.render(scene,camera);
  }
  function dispose(){
    for(const actor of [...actors,bird]){actor.root.removeFromParent();actor.dispose();}
    sky.dispose();tower.dispose();shop.clear();halo.dispose();post?.dispose();
    sun.shadow.dispose();disposeTree(scene);renderer.dispose();
    renderer.forceContextLoss();
  }
  return {draw,dispose};
}
