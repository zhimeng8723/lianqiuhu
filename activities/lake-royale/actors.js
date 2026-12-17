import * as T from '../monster-rise/assets/three.module.js';
import {createActors} from '../cf-trial/actors.js';
import {FLAG_VACANT} from '../cf-trial/rules.js';
import {buildWarehouseEnvMap,createWarehouseTextures} from '../cf-trial/textures.js';
import {KNIFE} from '../cf-trial/weapons.js';
import {MAX_PLAYERS,STEP_MS} from './rules.js';
import {cfFirearms,weapons} from './rifle.js';

export function createRoyaleActors(scene,renderer,tier) {
  const world=new T.Group(), env=buildWarehouseEnvMap(renderer), textures=createWarehouseTextures(tier);
  const teamLayout=Array.from({length:MAX_PLAYERS},(_,i)=>i%2);
  const actors=createActors(world,textures,env.texture,tier,{teamLayout});
  const players=teamLayout.map(()=>({flags:FLAG_VACANT}));
  const frustum=new T.Frustum(), projection=new T.Matrix4(), bounds=new T.Sphere(new T.Vector3(),3);
  scene.add(world);
  let shotGun=0, shotSide=0;

  return {
    overlay:actors.overlay,
    begin() {for(const player of players) player.flags=FLAG_VACANT;},
    setPlayer(i,{x,y,z,yaw,pitch=0,gun=0,ammo=0,reload=0,blend=0,aim=false,shotTick=-100,shotSide=0,noShadow=false,throwable=0,alive=true}) {
      const duration=weapons[gun]?.reload ?? 0;
      Object.assign(players[i],{x,y,z,yaw,pitch,ammo:throwable?1:ammo,shotTick,shotSide,noShadow,utilityTick:-100,
        flags:Number(alive)|(reload?4:0)|(aim?32:0),weapon:throwable || (cfFirearms[gun]?.id ?? KNIFE),unarmed:!gun && !throwable,
        reloadDurationSec:duration*STEP_MS/1000,
        reloadProgress:reload?T.MathUtils.clamp(1-(reload-blend)/duration,0,1):null});
    },
    shot(gun,side) {shotGun=gun; shotSide=side;},
    triggerHitFlinch:actors.triggerHitFlinch,
    update(camera,viewIndex,gun,now,currentTick,moveSpeed,viewLower,viewFragProgress) {
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      // The CF rig disables mesh-level culling to keep animated limbs in view.
      for(const [i,player] of players.entries()) {
        if(i===viewIndex || player.flags&FLAG_VACANT) continue;
        bounds.center.set(player.x,player.y+1,player.z);
        if(!frustum.intersectsSphere(bounds)) player.flags=FLAG_VACANT;
      }
      actors.update({players,viewIndex,now,aspect:camera.aspect,currentTick,moveSpeed,viewLower,viewFragProgress,
        viewShotSide:gun && gun===shotGun?shotSide:0});
      shotSide=0;
    },
    draw() {
      const {toneMapping,toneMappingExposure}=renderer;
      renderer.toneMapping=T.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.02;
      try {
        renderer.clearDepth();
        renderer.render(actors.overlay,actors.lens);
      } finally {
        renderer.toneMapping=toneMapping;
        renderer.toneMappingExposure=toneMappingExposure;
      }
    },
    dispose() {
      scene.remove(world);
      actors.dispose(); textures.dispose(); env.dispose();
    }
  };
}
