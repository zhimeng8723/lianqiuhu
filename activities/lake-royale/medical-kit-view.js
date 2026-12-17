import * as T from '../monster-rise/assets/three.module.js';
import {StaticBatcher,createViewmodelHands} from '../cf-trial/firearm-models.js';
import {soldierPalettes} from '../cf-trial/soldier-model.js';
import {HEAL_TICKS} from './rules.js';
import {createMedicalKitGeometries} from './loot-models.js';

const {clamp,lerp,smoothstep}=T.MathUtils;
const dressingGrip=new T.Vector3(-.03,-.065,.01);

export function medicalKitProgress(remainingTicks,blend) {
  return remainingTicks>0?clamp((HEAL_TICKS-remainingTicks+blend)/HEAL_TICKS,0,1):null;
}

// Hand positions in case-local coordinates, from lifting the latch to pressing the dressing.
const handPoses=[
  [0,.37,.08,.22,.2],
  [.17,.32,.18,.21,.12],
  [.25,.05,.19,.24,-.27],
  [.33,.04,.32,.18,-.45],
  [.39,.03,.285,.045,-.24],
  [.46,.025,.43,.13,-.23],
  [.57,-.21,.17,.24,-.62],
  [.64,-.14,.27,.24,-.34],
  [.70,-.21,.17,.24,-.62],
  [.77,.04,.32,.2,-.27],
  [.83,.06,.20,.24,-.27],
  [.91,.34,.08,.23,.15],
  [1,.37,.08,.22,.2],
];

export function createMedicalKitView() {
  const group=new T.Group(), assets=[];
  const track=asset=>{assets.push(asset); return asset;};
  const paint=color=>track(new T.MeshLambertMaterial({color:new T.Color(color).convertSRGBToLinear()}));
  const kitPaint=track(new T.MeshLambertMaterial({vertexColors:true}));
  const {base,lid,hinge}=createMedicalKitGeometries();
  const cover=new T.Mesh(track(lid),kitPaint);
  cover.position.set(...hinge);
  const dressing=new T.Mesh(track(new T.CylinderGeometry(.045,.045,.113,14).rotateZ(Math.PI/2)),paint(0xf8edda));
  group.add(new T.Mesh(track(base),kitPaint),cover,dressing);

  const sphere=new T.SphereGeometry(.5,10,8), cyl=new T.CylinderGeometry(.5,.5,1,12);
  const handAndArm=createViewmodelHands({
    sphere,cyl,cylHi:cyl,gloveMat:paint(0x23272e),knuckleMat:paint(0x3a424d),sleeveMat:paint(soldierPalettes[0].uniform)
  });
  const hands=[-1,1].map(side=>{
    const hand=new T.Group(), batch=new StaticBatcher(track);
    handAndArm(batch,side,0,0,0);
    batch.flush(hand);
    hand.scale.setScalar(1.36);
    group.add(hand);
    return hand;
  });
  sphere.dispose(); cyl.dispose();
  const [support,working]=hands;
  support.position.set(-.257,.067,.153);
  support.rotation.set(.11,.36,-.18);
  group.visible=false;

  function pose(progress,aspect) {
    group.visible=progress!==null;
    if(!group.visible) return;
    const lift=smoothstep(progress,.06,.23)*(1-smoothstep(progress,.80,.97));
    const open=smoothstep(progress,.25,.34)*(1-smoothstep(progress,.77,.85));
    group.scale.setScalar(.54*Math.min(1,aspect/.78));
    group.position.set(-.018,-.63+lift*.387,-.63);
    group.rotation.set(.1+lift*.13,-.13,-.12+lift*.19);
    cover.rotation.x=-1.88*open;
    const next=handPoses.findIndex(([time])=>time>=progress && time>0);
    const [from,x,y,z,yaw]=handPoses[next-1], [to,nx,ny,nz,nyaw]=handPoses[next];
    const blend=smoothstep(progress,from,to);
    working.position.set(lerp(x,nx,blend),lerp(y,ny,blend),lerp(z,nz,blend));
    working.rotation.set(.16,lerp(yaw,nyaw,blend),-.24*open);
    if(progress<.57) {
      if(progress<.39) dressing.position.set(0,.22,.055);
      else dressing.position.copy(working.position).add(dressingGrip);
      dressing.rotation.set(0,.08,0);
      dressing.scale.setScalar(1);
    } else {
      // Once applied, the gauze stays wrapped around the supporting wrist.
      dressing.position.set(-.26,.034,.321);
      dressing.rotation.set(.56,-Math.PI/2,0);
      dressing.scale.set(.64,1.52,1.52);
    }
  }

  return {group,pose,dispose() {for(const asset of assets) asset.dispose();}};
}
