import { createKartAudio } from "../activities/kart-race/audio.js?v=tour-1";

function startAstra(output) {
  const kart = createKartAudio(null, null, output);
  kart.unlock();
  return {
    update({ speedMs = 0, gear = 0, rev, driftDir } = {}, { throttle = 0, brake } = {}) {
      // Reverse engages the engine once forward braking is over.
      kart.updateEngine({
        active:true, vehicle:"astra", speedMs, currentGear:gear, rev,
        throttle:brake ? -1 : speedMs < 0 ? -throttle : throttle,
        drifting:!!driftDir
      });
    },
    stop:kart.dispose
  };
}

// Four blades at 17 rad/s, as in vehicle-models.js. Loop whole revolutions so
// the blade beats stay even when rendering stalls. Each impact drops in pitch.
function rotorBuffer(ctx) {
  const beats = 16, beatHz = 4*17/(2*Math.PI);
  const buffer = ctx.createBuffer(1,Math.round(ctx.sampleRate*beats/beatHz),ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i=0;i<data.length;i++) {
    const beat = i*beats/data.length, phase = beat%1;
    const pulse = phase*15*Math.exp(1-phase*15) * (Math.floor(beat)%4 ? .82 : 1);
    const angle = 2*Math.PI*(6*phase + .7*(1-Math.exp(-12*phase)));
    const air = Math.random()*2-1;
    data[i] = pulse*(.65*Math.sin(angle)+.27*Math.sin(2*angle)+.7*air)
      + .24*air + .055*Math.sin(2*Math.PI*22*beat);
  }
  return buffer;
}

function startHelicopter(output) {
  const ctx = output.context;
  const rotor = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), volume = ctx.createGain();
  rotor.buffer = rotorBuffer(ctx);
  rotor.loop = true;
  filter.type = "lowpass";
  filter.frequency.value = 950;
  volume.gain.value = 0;
  rotor.connect(filter).connect(volume).connect(output);
  rotor.start();
  return {
    update({ speed = 0, vy = 0 } = {}) {
      const cruise = Math.min(1,speed/48), climb = vy/16;
      const now = ctx.currentTime;
      rotor.playbackRate.setTargetAtTime(1+.045*cruise+.055*climb,now,.16);
      filter.frequency.setTargetAtTime(950+1250*cruise+350*climb,now,.11);
      volume.gain.setTargetAtTime(.19+.08*cruise+.065*climb,now,.08);
    },
    stop() {
      volume.gain.setTargetAtTime(0,ctx.currentTime,.015);
      rotor.stop(ctx.currentTime+.09);
    }
  };
}

export function startVehicleAudio(vehicle, output) {
  if (!output || (vehicle.kind !== "astra" && vehicle.kind !== "helicopter")) return;
  try {
    const audio = vehicle.kind === "astra" ? startAstra(output) : startHelicopter(output);
    audio.update(vehicle);
    return audio;
  } catch {
    // Partial Web Audio implementations must not prevent boarding.
  }
}
