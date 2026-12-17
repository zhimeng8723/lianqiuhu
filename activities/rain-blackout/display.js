import * as T from '../monster-rise/assets/three.module.js';
import {createWorld} from './world.js';
import {createEffects} from './effects.js';
import {maps} from './maps.js';
import {equipment} from './rules.js';
import {createBossArt} from './boss-art.js';
import {createMissionArt} from './mission-art.js';
import {createRailWorld} from './rail-world.js';
import {createRailArt} from './rail-art.js';
import {createWeakArt} from './weak-art.js';
import {dashTicks} from './dash.js';

const clamp=T.MathUtils.clamp;
const smooth=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
const lerp=T.MathUtils.lerp;
const eye=new T.Vector3(),look=new T.Vector3();
function cameraTrack(camera,g) {
  const t=g.elapsed;
  if(g.stage==='intro') {
    const turn=smooth(4.6,11,t),walk=smooth(8,29,t),focus=smooth(23,29,t)-smooth(29,35,t);
    eye.set(lerp(-5,0,walk),1.65+.028*Math.sin(t*3)*Math.sin(walk*Math.PI),lerp(30,27,walk));
    look.set(lerp(-19,-2,turn)+smooth(12,21,t)*2,lerp(4.1,8.8,turn)-7.15*smooth(16,33,t)-focus*16,lerp(11,-54,turn));
  } else {
    const train=smooth(9,14,t)-smooth(17,24,t);
    eye.set(6*smooth(5,18,t),2+4*smooth(2,20,t),17-7*smooth(0,20,t));
    look.set(-28*train,4+4*smooth(3,11,t),-15+train*12);
  }
  camera.position.copy(eye);camera.lookAt(look);
}

// Main scene and foreground share one linear colour attachment. Only the final
// presentation pass encodes sRGB, including in the optional directional blur.
function compositor(renderer) {
  const target=new T.WebGLRenderTarget(1,1);
  const highlights=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const vertexShader='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const extract=new T.ShaderMaterial({
    uniforms:{source:{value:target.texture},stepUV:{value:new T.Vector2()}},
    depthTest:false,depthWrite:false,toneMapped:false,vertexShader,
    fragmentShader:`
      varying vec2 v;
      uniform vec2 stepUV;
      uniform sampler2D source;
      void main(){
        vec3 sum=vec3(0.);
        for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
          vec3 pixel=texture2D(source,v+vec2(float(i),float(j))*stepUV).rgb;
          sum+=pixel*smoothstep(.59,.98,max(max(pixel.r,pixel.g),pixel.b));
        }
        gl_FragColor=vec4(sum/9.,1.);
      }`
  });
  const material=new T.ShaderMaterial({
    uniforms:{source:{value:target.texture},velocity:{value:new T.Vector2()},freeze:{value:0},flare:{value:0},
      glowMap:{value:highlights.texture},bloom:{value:0},stepUV:{value:new T.Vector2()}},
    depthTest:false,depthWrite:false,toneMapped:false,vertexShader,
    fragmentShader:`
      varying vec2 v;
      uniform sampler2D source;
      uniform sampler2D glowMap;
      uniform vec2 velocity,stepUV;
      uniform float freeze,flare,bloom;
      void main(){
        vec3 c=texture2D(source,v).rgb;
        if(dot(velocity,velocity)>.0000001){
          vec2 blur=velocity*min(length(v-.5)*1.6,1.);
          c=(c*2.+texture2D(source,v+blur).rgb+texture2D(source,v-blur).rgb
            +texture2D(source,v+blur*.48).rgb+texture2D(source,v-blur*.48).rgb)/6.;
        }
        if(bloom>0.) {
          vec2 shift=vec2(stepUV.x,-stepUV.y);
          vec3 glow=texture2D(glowMap,v).rgb*2.+texture2D(glowMap,v+stepUV).rgb
                   +texture2D(glowMap,v-stepUV).rgb+texture2D(glowMap,v+shift).rgb+texture2D(glowMap,v-shift).rgb;
          c+=glow*.047*(1.-c);
        }
        float y=dot(c,vec3(.2126,.7152,.0722));
        vec3 frost=mix(c,vec3(y),.52)*vec3(.45,1.12,1.42)+vec3(0.,.02,.046);
        c=mix(c,frost,freeze*.84)+vec3(.78,.91,1.)*flare;
        gl_FragColor=vec4(c,1.);
        #include <encodings_fragment>
      }`
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  scene.add(quad);
  return {target,
    present(x,y,freeze,flare,glow) {
      const u=material.uniforms;
      u.bloom.value=glow?1:0;
      if(glow) {
        highlights.setSize(Math.ceil(target.width/8),Math.ceil(target.height/8));
        extract.uniforms.stepUV.value.set(2.6/target.width,2.6/target.height);
        u.stepUV.value.set(10/target.width,10/target.height);
        quad.material=extract;renderer.setRenderTarget(highlights);renderer.render(scene,camera);
        quad.material=material;
      }
      u.velocity.value.set(clamp(x,-.024,.024),clamp(y,-.024,.024));
      u.freeze.value=freeze;u.flare.value=flare;
      renderer.setRenderTarget(null);renderer.render(scene,camera);
    },
    dispose(){quad.geometry.dispose();material.dispose();target.dispose();extract.dispose();highlights.dispose();}
  };
}

export function createDisplay(canvas,models,quality,settings) {
  const context=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
  if(!context)throw new Error('WebGL 2 unavailable');
  const renderer=new T.WebGLRenderer({canvas,context});
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.info.autoReset=false;
  const camera=new T.PerspectiveCamera(72,1,.065,380),nearCamera=new T.PerspectiveCamera(58,1,.01,8);
  const scene=new T.Scene(),foreground=new T.Scene();
  const bossArt=createBossArt(scene),missionArt=createMissionArt(scene);
  const railArt=createRailArt(scene);
  const weakArt=createWeakArt(scene);
  const sky=new T.HemisphereLight(0xd7f4ff,0x80624a,.86);
  const key=new T.DirectionalLight(0xe2f7ff,1.9),rim=new T.DirectionalLight(0xffb766,2.15);
  key.position.set(-1,1.8,1);rim.position.set(2,.5,-1.4);
  foreground.add(sky,key,rim,models.view);
  const post=compositor(renderer),fx=createEffects(scene,camera),actors=new Map();
  const fallen=[];
  const hero=new T.Group(),keyLight=new T.SpotLight(0x89d1ff,1.75,12,.72,.76);
  hero.add(keyLight,keyLight.target);keyLight.position.set(-1,4,26);keyLight.target.position.set(1,1,23);
  scene.add(hero);
  const featured=models.createEnemy('heavy');
  hero.add(featured);featured.position.set(1.35,0,22.5);featured.rotation.y=-.34;
  const scaleCaps={ray:2560,high:2160,balanced:1728,low:1280};
  const coarse=matchMedia('(pointer:coarse)').matches;
  const budget=coarse?33.34:16.67;
  let level=quality.level,scale=1,elapsedMs=0,samples=0,slow=0;
  let world,mapId=-1,sceneTime=0,dirty=true,currentW=0,currentH=0,flare=0,chill=0;
  let swayX=0,swayY=0,lastTime=0;
  function releaseActors() {
    for(const body of actors.values()) models.releaseEnemy(body);
    for(const {body} of fallen)models.releaseEnemy(body);
    fallen.length=0;
    actors.clear();
  }
  function build(id) {
    world?.dispose();releaseActors();fx.clear();mapId=id;
    flare=chill=swayX=swayY=0;
    renderer.shadowMap.enabled=level==='high'||level==='ray';
    const create=id===3 ? createRailWorld : createWorld;
    world=create({scene,renderer,camera,quality:level,map:maps[id]});
    foreground.environment=scene.environment;
    dirty=true;
  }
  function resize() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w===currentW&&h===currentH&&!dirty) return;
    if(!w||!h) return;
    currentW=w;currentH=h;
    const pixel=Math.min(window.devicePixelRatio||1,scaleCaps[level]/Math.max(w,h))*scale;
    const width=Math.ceil(w*pixel),height=Math.ceil(h*pixel);
    renderer.setSize(width,height,false);
    post.target.samples=level==='ray'?4:level==='high'?2:0;
    post.target.setSize(width,height);
    camera.aspect=nearCamera.aspect=w/h;
    nearCamera.updateProjectionMatrix();
    dirty=false;
  }
  function sample(ms) {
    if(quality.mode!=='auto'||ms<=0||ms>500)return;
    elapsedMs+=ms;
    if(++samples<45)return;
    const mean=elapsedMs/samples;
    slow=mean>budget*1.22?slow+1:0;
    elapsedMs=samples=0;
    if(slow>=2) {
      if(scale>.72)scale=Math.max(.72,scale-.1);
      else if(level!=='low') {
        level={ray:'high',high:'balanced',balanced:'low'}[level];
        // Keep the existing world and broken lamps, reduce only expensive passes.
        scale=.88;world.reduce(level);renderer.shadowMap.enabled=false;
      }
      slow=0;dirty=true;
    } else if(mean<=budget*1.04&&scale<1) {
      scale=Math.min(1,scale+.04);dirty=true;
    }
  }
  function event(e,g) {
    if((e.type==='kill'||e.type==='offline')&&actors.has(e.id)) {
      const body=actors.get(e.id);
      fallen.push({body,start:g.worldTime,y:body.position.y,kind:e.kind});
      actors.delete(e.id);
    }
    if(e.type==='shot'&&e.wall)world.impact(e.x,e.y,e.z);
    if(e.type==='thaw'||e.type==='phase')flare=.27;
    if(e.type==='fracture'||e.type==='terminal'||e.type==='bossDodge')flare=.19;
    if(e.type==='kill'&&e.kind==='boss')flare=.92;
    fx.event(e,g);
  }
  function placeActors(g) {
    for(let i=fallen.length-1;i>=0;i--) {
      const {body,start,y,kind}=fallen[i];
      const boss=kind==='boss',drone=kind==='drone'||kind==='wraith',heavy=kind==='heavy'||kind==='bastion';
      const f=(g.worldTime-start)/(boss?3.9:drone?.58:heavy?.97:.72);
      if(f>=1) {models.releaseEnemy(body);fallen.splice(i,1);continue;}
      models.updateEnemy(body,{kind,hp:0,phase:g.phase,flash:Math.max(0,1-f*5)},g.worldTime);
      body.rotation.z=(drone?5:heavy?.33:boss?.16:1.23)*f;
      body.rotation.x=(boss?.43:heavy?.8:-.3)*f*f;
      body.position.y=y-(boss?11:drone?y:1)*f*f;
      body.scale.setScalar(1-smooth(.58,1,f)*.94);
    }
    for(const [id,body] of actors) if(!g.enemies.some(e=>e.id===id)) {
      models.releaseEnemy(body);actors.delete(id);
    }
    for(const e of g.enemies) {
      let body=actors.get(e.id);
      if(!body) {
        body=models.createEnemy(e.kind);scene.add(body);actors.set(e.id,body);
      }
      body.position.set(e.x,e.y,e.z);body.rotation.y=e.yaw;
      models.updateEnemy(body,e,g.worldTime);
    }
  }
  function draw(g,dt,view,menu=false,approach=0,blackout=null) {
    if(mapId!==g.mapId)build(g.mapId);
    resize();renderer.info.reset();
    const p=g.player,active=!menu&&g.stage==='play',intro=g.stage==='intro';
    hero.visible=menu;
    let visible=active;
    if(menu) {
      sceneTime+=dt;
      camera.position.set(-.8+Math.sin(sceneTime*.22)*.3,1.24,27);
      camera.lookAt(-.7,1.63,21);
      models.updateEnemy(featured,{kind:'heavy',hp:1},sceneTime);
    } else if(active) {
      const shake=settings.shake;
      const roll=(p.hurt*.026*Math.sin(g.time*21)+fx.kick*.006)*shake;
      camera.position.set(p.x,p.y+1.65,p.z);
      camera.rotation.set(view.pitch,view.yaw,roll,'YXZ');
      if(blackout) {
        camera.position.y-=blackout.drop;
        camera.rotation.z+=blackout.rollRad;
        camera.rotation.x=lerp(view.pitch,-.08,blackout.rollRad);
        visible=blackout.lower<1;
      }
      if(approach) {
        // Descend with the lift, step onto the moving car, then look up
        // from the platform as the train pulls in. End at the exact spawn.
        if(mapId===1)camera.position.y+=1.65*approach;
        else camera.position.z+=(mapId===3?2.8:1.35)*approach;
        camera.rotation.x-=(mapId===2?.16:.065)*approach;
      }
    } else {
      cameraTrack(camera,g);
      visible=intro&&g.elapsed>24;
      if(intro&&g.elapsed>=5&&lastTime<5)flare=.85;
      lastTime=g.elapsed;
    }
    const dash=8*settings.shake*p.dashLeft/dashTicks;
    camera.fov=active?settings.fov-p.aim*[15,11,30][p.weapon]+p.sprint*3+dash:menu?52:64;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    placeActors(g);
    bossArt.update(g);
    missionArt.update(g);
    railArt.update(g);
    weakArt.update(g);
    const frozen=g.freeze>0;
    const time=menu?sceneTime:g.worldTime-approach;
    world.update({time,dt:frozen?0:dt,frozen,restored:g.stage==='outro',railDistance:g.mission?.railDistance,
      phase:g.phase,player:p,stage:menu?'intro':g.stage,elapsed:menu?4:g.elapsed,terminalIndex:g.terminalIndex});
    fx.update(g,dt,menu?featured.position:null);
    renderer.setRenderTarget(post.target);
    renderer.render(scene,camera);
    if(visible) {
      swayX=lerp(swayX,clamp(view.dx/54,-1,1),1-Math.exp(-dt*13));
      swayY=lerp(swayY,clamp(view.dy/54,-1,1),1-Math.exp(-dt*13));
      key.intensity=(g.mapId===1?.78:1.08)+fx.kick*2.1;
      rim.intensity=g.mapId===1?1.48:1.9;
      models.updateView({...p,dt,time:g.time,kick:fx.kick,swayX,swayY,
        swap:blackout?lerp(p.swap,.5,blackout.lower):active?Math.max(p.swap,.5*smooth(0,.48,approach)):1-smooth(24,25,g.elapsed),
        energy:p.energy/equipment[p.weapon].capacity});
      renderer.autoClear=false;renderer.clearDepth();renderer.render(foreground,nearCamera);renderer.autoClear=true;
    }
    chill=lerp(chill,frozen?1:0,1-Math.exp(-dt*12));
    const blur=active&&settings.blur?.00022:0;
    post.present(view.dx*blur,-view.dy*blur,chill,flare,level==='high'||level==='ray');
    flare*=Math.exp(-dt*7);
    if(!active||!g.target) return null;
    const marker=project(g.target,p);
    if(g.mission?.kind==='crystals'&&!g.mod) {
      marker.choices=g.mission.crystals.map(c=>({...project(c,p),mod:c.mod}));
    }
    return marker;
  }
  function project(t,p) {
    look.set(t.x,t.y+(t.kind==='terminal'?.72:t.kind==='boss'?5:t.kind==='ally'?.65:1.35),t.z);
    const behind=eye.copy(look).applyMatrix4(camera.matrixWorldInverse).z>=0;
    if(!behind)look.project(camera);
    const x=behind?(eye.x>0?94:6):clamp(50+look.x*50,6,94);
    return {x,y:behind?52:clamp(50-look.y*50,18,75),kind:t.kind,
      edge:behind||x<=6||x>=94,metres:Math.round(Math.hypot(t.x-p.x,t.z-p.z))};
  }
  return {
    draw,event,sample,reset(){fx.clear();releaseActors();flare=chill=swayX=swayY=lastTime=0;},
    warm() {
      build(0);resize();
      renderer.compile(scene,camera);
      renderer.compile(foreground,nearCamera);
    },
    metrics(){return {level,scale,width:canvas.width,height:canvas.height,...renderer.info.render,...renderer.info.memory};},
    dispose() {
      releaseActors();models.releaseEnemy(featured);
      weakArt.dispose();railArt.dispose();bossArt.dispose();missionArt.dispose();
      world?.dispose();fx.dispose();post.dispose();models.dispose();
      renderer.dispose();renderer.forceContextLoss();
    }
  };
}
