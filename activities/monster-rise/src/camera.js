import * as T from '../assets/three.module.js';
import {clamp,OBJECTS} from './config.js';
import {heightAt,MAP} from './world.js';
import {footprintSegmentRange} from './sight.js';
import {victorySequence,victoryCameraPose} from './victory.js';
export class CameraRig {
  constructor(camera) {this.camera=camera;this.yaw=MAP.spawnYaw??Math.PI;this.pitch=MAP.spawnPitch??.31;this.shake=0;this.kickTime=0;this.kickStrength=0;this.kickDirection=new T.Vector3();this.target=new T.Vector3();this.position=new T.Vector3();this.basePosition=new T.Vector3();this.distance=0;this.initial=true;}
  resetMotion() {this.initial=true;this.shake=0;this.kickTime=0;this.kickStrength=0;this.setPullback(0);}
  setPullback(amount){
    const fov=57+amount;
    if(this.camera.fov!==fov){this.camera.fov=fov;this.camera.updateProjectionMatrix();}
  }
  reset() {this.yaw=MAP.spawnYaw??Math.PI;this.pitch=MAP.spawnPitch??.31;this.resetMotion();}
  drag(dx,dy) {this.yaw-=dx*.006;this.pitch=clamp(this.pitch+dy*.003,.16,.72);}
  kick(dx,dz,strength){const length=Math.hypot(dx,dz);if(length<.001)return;this.kickDirection.set(dx/length,0,dz/length);this.kickStrength=Math.max(this.kickStrength,strength);this.kickTime=0;}
  update(state,height,dt,grid) {
    if(victorySequence(state)||state.status==='won'&&state.victory){this.setPullback(0);this.updateVictory(state,height,grid);return;}
    this.victoryEntry=null;
    const p=state.player;
    const distance=5.8+height*2.05,lookY=p.y+height*.68;
    const follow=this.initial?1:1-Math.exp(-dt*12);
    this.target.lerp(new T.Vector3(p.x,lookY,p.z),follow);
    this.position.set(this.target.x-Math.sin(this.yaw)*distance,this.target.y+distance*Math.sin(this.pitch),this.target.z-Math.cos(this.yaw)*distance);
    this.avoidObstacles(state,grid);
    // Pull in immediately; only returning to the normal orbit distance is damped.
    const safeDistance=this.position.distanceTo(this.target);
    this.distance=this.initial||safeDistance<this.distance?safeDistance:this.distance+(safeDistance-this.distance)*(1-Math.exp(-dt*3));
    if(safeDistance>.001)this.position.sub(this.target).multiplyScalar(this.distance/safeDistance).add(this.target);
    // A wall behind a giant can push the lens inside its back. Pivot upwards
    // along the clear side of the wall instead of losing sight of the impact.
    const clearance=height*1.45;
    if(this.distance<clearance){
      const dx=this.position.x-this.target.x,dz=this.position.z-this.target.z;
      this.position.y=this.target.y+Math.sqrt(Math.max(0,clearance*clearance-dx*dx-dz*dz));
    }
    this.clearTerrain();
    this.basePosition.copy(this.position);this.camera.position.copy(this.basePosition);this.initial=false;
    this.shake=Math.max(0,this.shake-dt*1.5);if(this.shake) {this.camera.position.x+=Math.sin(state.time*63)*this.shake*.17;this.camera.position.y+=Math.cos(state.time*51)*this.shake*.1;}
    let pullback=0;
    if(this.kickStrength>0){
      this.kickTime+=dt;const t=clamp(this.kickTime/.18,0,1),pulse=Math.sin(t*Math.PI)*(1-t)*this.kickStrength;
      this.camera.position.addScaledVector(this.kickDirection,-pulse*Math.min(.65,.18+height*.035));this.camera.position.y+=pulse*.07;
      pullback=pulse*pulse*8;
      if(t>=1)this.kickStrength=0;
    }
    this.setPullback(pullback);
    this.camera.lookAt(this.target);
  }
  avoidObstacles(state,grid){
    // Test the whole view segment: a building between the camera and player also obscures them.
    const a=this.target,b=this.position,pad=.7;
    const candidates=grid?.querySegment(Math.min(a.x,b.x)-pad,Math.min(a.z,b.z)-pad,
      Math.max(a.x,b.x)+pad,Math.max(a.z,b.z)+pad) ?? state.world.objects;
    for(const e of candidates) {
      if(e.destroyed||!OBJECTS[e.kind].building)continue;
      if(e.footprint){
        const range=footprintSegmentRange(e.footprint,this.target,this.position);if(!range)continue;
        const [entry,exit]=range,dy=this.position.y-this.target.y;
        if(exit<=0||entry>=1||Math.min(this.target.y+dy*entry,this.target.y+dy*exit)>e.y+e.height+1)continue;
        const length=this.position.distanceTo(this.target);this.position.lerp(this.target,1-Math.max(.001,entry-.5/length));continue;
      }
      const dx=this.position.x-this.target.x,dz=this.position.z-this.target.z,len=Math.hypot(dx,dz);
      if(len<.01)break;
      const ox=e.x-this.target.x,oz=e.z-this.target.z,along=(ox*dx+oz*dz)/len,r=e.radius+.7,perp2=ox*ox+oz*oz-along*along;
      if(perp2>=r*r)continue;
      const half=Math.sqrt(Math.max(0,r*r-perp2)),entry=(along-half)/len,exit=(along+half)/len;
      if(exit<=0||entry>=1)continue;
      const dy=this.position.y-this.target.y,nearY=this.target.y+dy*clamp(entry,0,1),farY=this.target.y+dy*clamp(exit,0,1);
      if(Math.min(nearY,farY)>e.y+e.height+1)continue;
      this.position.lerp(this.target,1-Math.max(.001,entry-.5/len));
    }
  }
  clearTerrain(){
    this.position.y=Math.max(this.position.y,heightAt(this.position.x,this.position.z)+1.2);
    // Raising the camera above its endpoint alone is insufficient on a convex ridge.
    for(let i=1;i<20;i++){const t=i/20,x=this.target.x+(this.position.x-this.target.x)*t,z=this.target.z+(this.position.z-this.target.z)*t;
      this.position.y=Math.max(this.position.y,this.target.y+(heightAt(x,z)+.35-this.target.y)/t);
    }
  }
  updateVictory(state,height,grid){
    const v=state.victory,pose=victoryCameraPose(state,height,this.camera.aspect);
    if(this.victoryEntry?.sequence!==v)this.victoryEntry={sequence:v,position:this.basePosition.clone(),target:this.target.clone(),blend:this.basePosition.lengthSq()>1};
    const entry=this.victoryEntry,t=entry.blend?clamp(v.elapsed/.65,0,1):1,ease=t*t*(3-2*t);
    this.target.set(pose.target.x,pose.target.y,pose.target.z).lerp(entry.target,1-ease);
    this.position.set(pose.position.x,pose.position.y,pose.position.z).lerp(entry.position,1-ease);
    this.avoidObstacles(state,grid);this.clearTerrain();this.basePosition.copy(this.position);this.camera.position.copy(this.position);this.initial=false;
    this.camera.lookAt(this.target);
  }
}
