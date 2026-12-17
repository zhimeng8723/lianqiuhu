import {clamp} from './config.js';

// The simulation and model use the same contact times, in seconds.
export const CLAW_MOTION={duration:.34,contact:.14};
export const STOMP_MOTION={duration:.65,contact:.27};
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function clawPose(remaining){
  if(remaining<=0)return {swing:0,windup:0};
  const elapsed=CLAW_MOTION.duration-remaining;
  if(elapsed<.08)return {swing:0,windup:smooth(elapsed/.08)};
  if(elapsed<CLAW_MOTION.contact){const t=smooth((elapsed-.08)/(CLAW_MOTION.contact-.08));return {swing:t,windup:1-t};}
  return {swing:1-smooth((elapsed-CLAW_MOTION.contact)/(CLAW_MOTION.duration-CLAW_MOTION.contact)),windup:0};
}
export function stompPose(remaining){
  if(remaining<=0)return {lift:0,impact:0};
  const elapsed=STOMP_MOTION.duration-remaining;
  if(elapsed<.18)return {lift:smooth(elapsed/.18),impact:0};
  if(elapsed<STOMP_MOTION.contact)return {lift:1-smooth((elapsed-.18)/(STOMP_MOTION.contact-.18)),impact:0};
  return {lift:0,impact:1-smooth((elapsed-STOMP_MOTION.contact)/.18)};
}
