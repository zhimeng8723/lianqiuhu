import { ASTRA_SPEC, stepSteering, stepDriveSpeed, stepYawRate, applyAstraGrip } from "../activities/kart-race/handling.js";
import { resetChassis, stepSuspension, stepTransmission } from "../activities/kart-race/dynamics.js?v=3";

// Movement uses metres, seconds and the tour's yaw convention (zero faces -Z).
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const approach = (value, goal, step) => Math.abs(goal-value) <= step ? goal : value + Math.sign(goal-value)*step;

export function board(kind, {x,z,yaw}, floor) {
  const flying = kind === "helicopter";
  const v = {kind, x, y:floor + (flying ? 32 : 0), z, yaw, speed:0,
    look:0, elevation:flying ? .52 : .32};
  if (flying) {
    holdHover(v);
  } else {
    resetChassis(v);
    Object.assign(v, {vehicle:kind, speedMs:0, vx:0, vz:0, steer:0, driftDir:0,
      followYaw:yaw, wheelSpin:[0,0,0,0], wheelTravel:[0,0,0,0]});
  }
  return v;
}

// Losing focus or handing input to a panel should arrest the flight immediately.
// Simply releasing a control in flight still leaves the aircraft with momentum.
export function holdHover(v) {
  v.vx = v.vy = v.vz = v.speed = 0;
  v.pitch = v.roll = v.yawRate = 0;
  v.followYaw = v.yaw;
}

export function deployParachute(v) {
  if (v.kind !== "helicopter") return;
  holdHover(v);
  v.kind = "parachute";
  v.look = 0;
  v.elevation = .34;
}

// Hub order matches parts 3..6 in astra.js. Positive yaw turns right.
const hubs = [[-.93,-1.05],[.93,-1.05],[-.93,1.05],[.93,1.05]];

// Campus.surface marks narrow walls and stair dividers as holes in the floor.
// Sweep the leading corners too, leaving the other end free to back away.
function bumperBlocked(v, x, z, sin, cos, wheelFloor) {
  const reach = v.vx*sin-v.vz*cos < 0 ? -1.6 : 1.82;
  const cx = x+sin*reach, cz = z-cos*reach;
  return wheelFloor(cx-.96*cos,cz-.96*sin,v.y) === null ||
    wheelFloor(cx+.96*cos,cz+.96*sin,v.y) === null;
}

function rollWheels(v, dt, sin, cos) {
  const forward = v.vx*sin-v.vz*cos, lateral = v.vx*cos+v.vz*sin;
  const tangent = Math.tan(v.steer*.36);
  for (let i=0; i<4; i++) {
    const [x,z] = hubs[i];
    // Project each hub's translation and rotation onto its rolling direction.
    const angle = z < 0 ? Math.atan(tangent/(1-x*tangent/2.1)) : 0;
    const speed = (forward-x*v.yawRate)*Math.cos(angle) + (lateral-z*v.yawRate)*Math.sin(angle);
    v.wheelSpin[i] += speed*dt/.34;
  }
}

function settleChassis(v, dt, previousSpeed, wheelFloor) {
  const sin = Math.sin(v.yaw), cos = Math.cos(v.yaw);
  for (let i=0; i<4; i++) {
    const [x,z] = hubs[i];
    const y = wheelFloor(v.x+x*cos-z*sin,v.z+x*sin+z*cos,v.y);
    v.wheelTravel[i] = clamp((y ?? v.y)-v.y,-.18,.18);
  }
  const [fl,fr,rl,rr] = v.wheelTravel;
  const slope = Math.atan((fl+fr-rl-rr)/4.2), bank = Math.atan((fr+rr-fl-rl)/3.72);
  const acceleration = clamp((v.speed-previousSpeed)/(dt*24),-1,1);
  const cornering = clamp(v.speed*v.yawRate/32,-1,1);
  stepSuspension(v,slope+.042*acceleration,bank+.061*cornering,(fl+fr+rl+rr)/4,dt);
}

function drive(v, dt, throttle, turn, {brake,drift}, terrain) {
  if (dt <= 0) return;
  const previousSpeed = v.speed;
  // At 120 Hz even a 36 m/s car cannot skip a 32 cm wall or shoreline.
  const steps = Math.ceil(dt*120), h = dt/steps;
  for (let i=0; i<steps; i++) {
    const correcting = stepSteering(v,turn,h);
    if (brake || !drift || v.speedMs <= 9.5) v.driftDir = 0;
    else if (!v.driftDir && Math.abs(turn) > .15) v.driftDir = Math.sign(turn);
    if (brake) v.speedMs = approach(v.speedMs,0,ASTRA_SPEC.brakeMs2*h);
    else stepDriveSpeed(v,ASTRA_SPEC,throttle,ASTRA_SPEC.maxSpeedMs*(v.driftDir ? .94 : 1),h);
    stepYawRate(v,ASTRA_SPEC,throttle,correcting,h);
    if (!v.speedMs) v.yawRate = 0;
    v.yaw += v.yawRate*h;
    const sin = Math.sin(v.yaw), cos = Math.cos(v.yaw);
    applyAstraGrip(v,sin,-cos,brake ? -1 : throttle,h);
    // speedMs is the driven speed. Show actual ground speed including lateral slip.
    const speed = Math.hypot(v.vx,v.vz);
    if (!v.speedMs && speed < .08) {
      v.vx = v.vz = v.speed = 0;
      continue;
    }
    const x = v.x+v.vx*h, z = v.z+v.vz*h;
    const y = terrain.driveFloor(x,z,v.y);
    if (y === null || Math.abs(y-v.y) > .62 ||
        terrain.wheelFloor && bumperBlocked(v,x,z,sin,cos,terrain.wheelFloor)) {
      v.yaw -= v.yawRate*h;
      v.vx = v.vz = v.speedMs = v.speed = v.yawRate = v.driftDir = 0;
      break;
    }
    v.x=x; v.y=y; v.z=z;
    v.speed = (v.vx*sin-v.vz*cos < 0 ? -1 : 1)*speed;
    rollWheels(v,h,sin,cos);
  }
  settleChassis(v,dt,previousSpeed,terrain.wheelFloor ?? terrain.driveFloor);
  stepTransmission(v);
  const travelYaw = v.speed > 1 ? Math.atan2(v.vx,-v.vz) : v.yaw;
  const delta = travelYaw-v.followYaw;
  v.followYaw += Math.atan2(Math.sin(delta),Math.cos(delta))*-Math.expm1(-dt*12);
}

function stepFlight(v, h, targetSpeed, turn, lift) {
  // Arcade-scale thrust and drag preserve the old cruise speeds. At cruise
  // the rotor still leans into the drag; on release it tilts back to brake.
  const thrust = 72, drag = .29, trim = Math.asin(targetSpeed*drag/thrust);
  const turnRate = turn*(1.65-.7*Math.min(1,v.speed/48));
  const response = -Math.expm1(-h*6);
  v.yawRate += (turnRate-v.yawRate)*response;
  v.yaw += v.yawRate*h;
  const sin = Math.sin(v.yaw), cos = Math.cos(v.yaw);
  const forward = v.vx*sin-v.vz*cos, lateral = v.vx*cos+v.vz*sin;
  const pitch = clamp((forward-targetSpeed)*.029-trim,-.38,.30);
  // Bank into a turn to supply centripetal acceleration. In a stationary
  // pedal turn there is no sideways thrust and the aircraft stays put.
  const roll = clamp((lateral*1.5-forward*v.yawRate)/thrust,-.52,.52);
  v.pitch += (pitch-v.pitch)*-Math.expm1(-h*8);
  v.roll += (roll-v.roll)*-Math.expm1(-h*7);
  const surge = -thrust*Math.sin(v.pitch)-forward*drag;
  const sway = -thrust*Math.sin(v.roll)-lateral*1.6;
  v.vx += (sin*surge+cos*sway)*h;
  v.vz += (sin*sway-cos*surge)*h;
  v.vy += (lift*16-v.vy)*response;
  if (!lift && Math.abs(v.vy)<.01) v.vy=0;
  if (!targetSpeed && Math.hypot(v.vx,v.vz)<.025 && Math.abs(v.pitch)+Math.abs(v.roll)<.002) {
    v.vx = v.vz = v.pitch = v.roll = 0;
  }
  v.followYaw += (v.yaw-v.followYaw)*-Math.expm1(-h*5);
}

function fly(v, dt, throttle, turn, lift, terrain) {
  if (dt <= 0) return;
  const targetSpeed = throttle*(throttle < 0 ? 18 : 48);
  const steps = Math.ceil(dt*60), h = dt/steps;
  let floor = terrain.flightFloor(v.x,v.z);
  for (let i=0; i<steps; i++) {
    stepFlight(v,h,targetSpeed,turn,lift);
    const x = clamp(v.x+v.vx*h,-806,806), z = clamp(v.z+v.vz*h,-293,293);
    const nextFloor = x===v.x && z===v.z ? floor : terrain.flightFloor(x,z);
    v.y = clamp(v.y+v.vy*h,floor,94);
    // Stop at taller obstacles, but keep independent lift control to clear them.
    if (nextFloor <= v.y+.62) {
      if (Math.abs(x)===806) v.vx=0;
      if (Math.abs(z)===293) v.vz=0;
      v.x=x; v.z=z; floor=nextFloor;
      v.y=Math.max(v.y,floor);
    } else {
      v.vx=v.vz=0;
    }
    if ((v.y<=floor && v.vy<0) || (v.y>=94 && v.vy>0)) v.vy=0;
    v.speed = Math.hypot(v.vx,v.vz);
  }
}

function descend(v, dt, throttle, turn, terrain) {
  // Over a roof or open water, glide to a valid touchdown point. Limit the
  // descent rate to keep enough height to reach it without a final teleport.
  let ground = v.landing ? null : terrain.landingFloor(v.x,v.z);
  if (ground === null) v.landing ??= terrain.findLanding(v.x,v.z,v.yaw);
  if (v.landing) {
    const {point:[x,z],floor} = v.landing;
    const dx=x-v.x, dz=z-v.z, distance=Math.hypot(dx,dz);
    const fraction = distance ? Math.min(1,dt*14/distance) : 1;
    v.x += dx*fraction;
    v.z += dz*fraction;
    v.y = approach(v.y,floor,Math.min(dt*6,Math.abs(v.y-floor)*fraction));
    return fraction === 1 && v.y === floor;
  }
  v.yaw += turn*dt*1.9;
  if (throttle) {
    const x=v.x+Math.sin(v.yaw)*throttle*dt*10, z=v.z-Math.cos(v.yaw)*throttle*dt*10;
    const floor = terrain.landingFloor(x,z);
    if (floor !== null && floor <= v.y) { v.x=x; v.z=z; ground=floor; }
  }
  v.y = Math.max(ground,v.y-dt*6);
  return v.y === ground;
}

export function advance(v, dt, input, terrain) {
  const throttle = clamp(input.throttle,-1,1), turn = clamp(input.turn,-1,1);
  if (v.kind === "astra") drive(v,dt,throttle,turn,input,terrain);
  else if (v.kind === "helicopter") fly(v,dt,throttle,turn,clamp(input.lift ?? 0,-1,1),terrain);
  else return descend(v,dt,throttle,turn,terrain);
  if (!input.looking && Math.abs(v.speed)>1) v.look *= Math.exp(-dt*4);
  return false;
}

export function chaseCamera(v, portrait) {
  const car = v.kind === "astra", heli = v.kind === "helicopter";
  const distance = (car ? 5.9 + Math.abs(v.speed)*.025 : heli ? 14+v.speed*.045 : 10) * (portrait ? 1.34 : 1);
  // Look past the tail from one side, converging on the path ahead. A view
  // directly down the boom hides the cabin as the nose dips under power.
  const yaw = (car || heli ? v.followYaw : v.yaw)+v.look;
  const orbit = yaw + (heli ? .32 : 0), horizontal = Math.cos(v.elevation)*distance;
  const height = (car ? .8 : heli ? 1.7-v.vy*.035 : 2.65) + Math.sin(v.elevation)*distance;
  const view = {eye:[v.x-Math.sin(orbit)*horizontal,v.y+height,v.z+Math.cos(orbit)*horizontal],
    yaw:yaw+(heli ? (portrait ? .29 : .16) : 0), pitch:-v.elevation + (car ? .14 : heli ? .10 : 0)};
  if (car) {
    view.kart = [v.pitch,v.roll,0,v.steer*.36];
    view.kartLift = v.lift;
    // WebGPU retains the previous pose for motion vectors.
    view.wheelSpin = v.wheelSpin.slice();
    view.wheelTravel = v.wheelTravel.slice();
  }
  return view;
}
