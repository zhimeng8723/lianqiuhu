import {clamp,dashDurationSeconds} from './config.js';
import {clawPose,stompPose} from './attack-motion.js';

// Use simulation time so pausing, evolution and frame rate changes freeze the pose.
export function dashMotion(player){
  const duration=dashDurationSeconds(player.upgrades.charge||0);
  const elapsed=clamp(duration-player.dashTime,0,duration);
  const ease=t=>t*t*(3-2*t);
  const weight=player.dashTime>0?ease(clamp(elapsed/.07,0,1))*ease(clamp(player.dashTime/.12,0,1)):0;
  return {elapsed,weight,phase:elapsed*(player.stage===3?19:29)};
}

export function animateMonster(rig,player,time,walk,collapse=0){
  const giant=player.stage===3,{weight:dash,phase:run}=dashMotion(player);
  const claw=clawPose(player.attackAnim),ground=stompPose(player.skillAnim),phase=time*(giant?4:9),attack=claw.swing*(1-dash*.7),windup=claw.windup*(1-dash*.7),stomp=ground.lift;
  rig.body.position.set(0,Math.sin(phase*2)*.025*walk+stomp*.22-ground.impact*.07-dash*.07+Math.abs(Math.sin(run))*.09*dash, dash*.12+attack*.06-windup*.035);
  rig.body.rotation.x=-attack*.18+windup*.08+ground.impact*.1+dash*(giant?.34:.16)+collapse*.18;
  // A claw strike rocks back on the heels, behind the body origin.
  rig.body.position.y+=Math.sin(attack*.18)*(giant?.53:.76);
  rig.body.scale.set(1+dash*.03,1-dash*.06,1+dash*.06);
  rig.head.rotation.x=Math.sin(phase)*.035*walk-attack*.19+dash*(giant?.12:.24)+collapse*.3;
  rig.jaw.rotation.x=attack*.45+dash*.22+collapse*.15;
  rig.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(phase+i*Math.PI)*.37*walk*(1-dash)+Math.sin(run+i*Math.PI)*1.07*dash-dash*.12-collapse*.45);
  rig.arms.forEach((arm,i)=>{
    const gait=-Math.sin(phase+i*Math.PI)*.32*walk*(1-dash)+Math.sin(run+i*Math.PI+(giant?Math.PI:Math.PI/2))*(giant?.18:.92)*dash;
    arm.rotation.x=gait-dash*(giant?.8:.15)-attack*1.2+windup*.4+collapse*.4;
    arm.rotation.z=(i?1:-1)*(stomp*.36+dash*.15+collapse*.25);
  });
  // Counter the backward lean so the extended tail clears the ground on a swipe.
  rig.tail.rotation.set(dash*.24+attack*.26,Math.sin(time*2)*.1*(1-dash*.8)+(player.upgrades.tail?attack*1.9:0),Math.sin(run)*dash*.07,'YXZ');
}
