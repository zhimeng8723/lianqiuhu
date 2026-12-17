import { buildAstra } from "../activities/kart-race/astra.js";

const navy=0x13293e, teal=0x009d9d, mint=0x45f2d3, glass=0x21506a;
const ivory=0xfff2d8, orange=0xff6a25, metal=0x95b5be;
const paint=47, alloy=14, light=7;

// The airframe and rotor share a pivot. Both renderers can spin the second
// instance using the park clock without changing the mesh or network pose.
function buildHelicopter(Mesh) {
  const body=new Mesh(), rotor=new Mesh();
  body.ellipsoid(0,1.35,.08,1.04,1.04,2.03,ivory,paint,28,14);
  body.ellipsoid(0,1.29,-.9,1.02,.96,1.46,glass,paint,26,14);
  body.ellipsoid(0,.92,-.29,1.06,.62,1.97,teal,paint,28,12);
  body.ellipsoid(0,1.16,-.31,1.08,.23,1.95,orange,paint,28,8);
  body.ellipsoid(0,2.23,.35,.71,.38,1.25,teal,paint,20,8);
  body.beam([0,2.4,0],[0,2.95,0],.107,metal,12,1,alloy);
  body.beam([0,2.66,0],[0,2.86,0],.21,navy,12);
  body.beam([0,1.17,-2.355],[0,1.89,-2.06],.046,ivory);
  body.beam([0,1.89,-2.06],[0,2.26,-.9],.046,ivory);
  body.ellipsoid(0,.83,-2.11,.15,.12,.13,ivory,light);

  // Tapered tail boom, stabilisers and a ducted tail rotor.
  body.beam([0,1.45,1],[0,2.23,5.53],.51,teal,12,.25,paint);
  body.beam([0,1.84,3.22],[0,1.9,3.56],.337,ivory,12,.89);
  body.beam([0,1.9,3.56],[0,1.94,3.79],.304,orange,12,.92);
  body.beam([0,1.49,5.05],[0,2.79,5.54],.24,orange,8,.57,paint);
  body.box(0,1.97,4.26,2.36,.075,.47,ivory,paint);
  const hub=Mesh.tailHub;
  const rim=(a,r=.57)=>[0,hub[1]+r*Math.cos(a),hub[2]+r*Math.sin(a)];
  for(let i=0;i<20;i++) {
    const a=i*Math.PI/10;
    body.beam(rim(a),rim(a+Math.PI/10),.098,orange,7);
    if(i%4===0) body.beam(hub,rim(a,.46),.067,navy,5,.52,Mesh.tailRotor);
  }
  body.beam([-.14,2.8,5.58],[.14,2.8,5.58],.14,ivory,10);
  body.ellipsoid(0,3.48,5.58,.075,.085,.075,0xff3826,light);

  for(const s of [-1,1]) {
    const skid=(y,z)=>[s*1.04,y,z];
    body.beam(skid(.08,-1.61),skid(.08,1.62),.077,navy,9);
    body.beam(skid(.08,-1.61),skid(.33,-1.99),.076,navy,9,.76);
    for(const z of [-.93,.94]) body.beam([s*.65,.78,z],skid(.08,z),.068,metal,8,1,alloy);
    body.ellipsoid(s*.955,1.62,.14,.113,.404,.66,glass,paint,16,8);
    body.beam([s*1.045,1.22,-.54],[s*.846,1.99,-.62],.044,ivory);
    body.beam([s*1.07,1.26,.07],[s*1.01,2.04,.07],.033,ivory);
    body.box(s*1.044,1.08,.36,.055,.052,.24,navy);
    body.beam([s*.44,2.33,.82],[s*.5,2.29,1.65],.18,metal,12,.85,alloy);
    body.beam([s*.5,2.29,1.65],[s*.5,2.29,1.67],.124,navy,12);
    body.box(s*1.14,1.88,4.27,.085,.32,.55,orange,paint);
    body.ellipsoid(s*1.14,2.15,4.32,.07,.065,.083,s<0?0xff3022:mint,light);
  }
  rotor.ellipsoid(0,2.94,0,.31,.14,.31,orange,paint,14,6);
  for(let i=0;i<4;i++) {
    const a=i*Math.PI/2;
    const blade=(r,length,width,color)=>rotor.box(Math.cos(a)*r,2.89,Math.sin(a)*r,length,.053,width,color,paint,a);
    blade(.51,.84,.105,metal);
    // Keep the 4.8 m tips clear of the tail duct throughout the sweep.
    blade(2.575,3.37,.246,navy);
    blade(4.37,.22,.246,ivory);
    blade(4.64,.32,.246,orange);
  }
  return {helicopter:new Float32Array(body.data), helicopterRotor:new Float32Array(rotor.data)};
}

function buildParachute(Mesh) {
  const m=new Mesh();
  // Curved ram-air canopy. Each inflated cell has a top, lining and front lip.
  const panels=[navy,orange,ivory,teal,teal,ivory,orange,ivory,teal,teal,ivory,orange,navy];
  const at=(i,z,h=0)=>{
    const u=i/panels.length*2-1;
    return [u*3.55,5.24-1.04*u*u-.16*z*z+h,z+.28*u*u];
  };
  for(let i=0;i<panels.length;i++) {
    for(const j of [i,i+.5]) {
      const top=z=>at(j,z,.24+(j%1)*.33);
      const next=z=>at(j+.5,z,.24+((j+.5)%1)*.33);
      for(let k=0;k<6;k++) {
        const z=-1.2+k*.4;
        m.quad(top(z),top(z+.4),next(z+.4),next(z),panels[i],paint);
      }
      for(const z of [-1.2,1.2]) m.quad(at(j,z),top(z),next(z),at(j+.5,z),panels[i],paint,[0,0,Math.sign(z)]);
    }
    m.quad(at(i,-1.2),at(i+1,-1.2),at(i+1,1.2),at(i,1.2),panels[i],paint);
    m.beam(at(i,1.2),at(i+1,1.2),.025,mint,5,1,light);
  }
  m.ellipsoid(0,1.08,0,.29,.41,.19,teal,0);
  m.box(0,.79,.11,.42,.62,.23,orange,paint);
  m.ellipsoid(0,1.63,0,.216,.24,.219,ivory,paint,16,9);
  m.ellipsoid(0,1.63,-.076,.221,.133,.192,glass,paint,16,7);
  for(const s of [-1,1]) {
    const tip=s<0?0:panels.length;
    for(let k=0;k<6;k++) {
      const z=-1.2+k*.4;
      m.quad(at(tip,z),at(tip,z+.4),at(tip,z+.4,.24),at(tip,z,.24),navy,paint,[s,0,0]);
    }
    const hand=[s*.51,1.79,-.1], hip=[s*.15,.84,0], knee=[s*.19,.49,-.31];
    m.beam(hip,knee,.127,navy,8);
    m.beam(knee,[s*.21,.1,-.16],.103,navy,8);
    m.box(s*.21,.04,-.24,.215,.134,.35,ivory);
    m.beam([s*.2,1.32,0],hand,.104,teal,8,.7);
    m.beam(hip,hand,.039,navy,6);
    m.ellipsoid(...hand,.093,.115,.097,navy,0);
    for(const u of [0,2,4,6]) for(const z of [-.89,.89])
      m.beam(hand,at(s<0?u:panels.length-u,z),.014,ivory,4);
  }
  return new Float32Array(m.data);
}

export function buildTourModels(Mesh, kartModels) {
  const shadow=new Mesh();
  shadow.ellipsoid(0,.027,0,1.06,.018,1.73,0x293638,0,18,4);
  const {astra,astraLive} = kartModels?.astraLive ? kartModels : buildAstra(Mesh);
  return {astra,astraLive, tourShadow:new Float32Array(shadow.data),
    ...buildHelicopter(Mesh), parachute:buildParachute(Mesh)};
}

export function addVehicle(objects, model, id, position, yaw, time, flight, reducedMotion=false) {
  if (model === "helicopter") {
    let tilt;
    if (flight) {
      // Keep hover corrections visual only, so they never move the camera,
      // change terrain clearance or get published as player movement.
      const hover = reducedMotion ? 0 : Math.max(0,1-flight.speed/12-Math.abs(flight.vy)/12);
      const pitch = flight.pitch + hover*.014*Math.sin(time*1.7);
      const roll = flight.roll + hover*.019*Math.sin(time*1.3);
      const angle = Math.hypot(pitch,roll), scale = angle ? Math.sin(angle)/angle : 1;
      const c = Math.cos(yaw), s = Math.sin(yaw);
      tilt = [(-roll*c-pitch*s)*scale,(pitch*c-roll*s)*scale];
      // The model origin is between the skids. Rotate around the cabin instead.
      const pivot = 1.45;
      position = [position[0]-tilt[0]*pivot,
        position[1]+(1-Math.cos(angle))*pivot+hover*.095*Math.sin(time*2.1),
        position[2]-tilt[1]*pivot];
    }
    objects.push({model,id,position,yaw,tilt},
      {model:"helicopterRotor",id:id+":rotor",position,yaw:yaw+time*17,tilt});
    return;
  }
  objects.push({model,id,position,yaw});
  if (model === "astra" || model === "astraLive")
    objects.push({model:"tourShadow",id:id+":shadow",position,yaw});
}
