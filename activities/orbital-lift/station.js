import * as T from '../floor-battle/vendor/three.module.min.js';
import {s1Guide} from './guide-frame.js';
import {ease,rendezvousSec} from './flight.js?v=drive-1';
import {lampScatter} from './reflections.js?v=capture-1';
import {sections,gallery,garden,drive,bridge as flightDeck,pad,dock} from './deck-plan.js';
import {axisY,radiusM,spokes,rotationAt,deckM,bearingM,serviceM} from './wheel.js';

import {freightY,railM,freightAngle,onRail,gantryAt,tankAt} from './spine-plan.js';
import {buildShipyard,buildPassengerLink} from './shipyard.js';
import {buildHangarShell} from './hangar-shell.js';
import {hatchY,berthLayer} from './terminal-plan.js';

// Synchronous terminal. Everything is in metres relative to the final car centre.
// Only the bearing, spokes and habitation drum spin. Tethers, utility trusses
// and the transfer bridge share the angular velocity of the elevator.
const tau=2*Math.PI,signs=[-1,1];
const enamel=0xb6b4ac,ceramic=0xe1dfd5,grey=0x879097,bay=0x394450,graphite=0x1e2931,
  titanium=0xa3afb7,bronze=0xa98763,copper=0xb76638,ochre=0xbe8c55,
  black=0x11181f,ice=0x9dbfcf,warm=0xe9c997,orange=0xe89c4a;

// A machined edge carries a sliver of reflected light even when both flat
// faces fall in shadow. A single indexed shell uses 44 triangles per part.
export function chamferedBox(){
  const geometry=new T.BoxGeometry(),{position,normal}=geometry.attributes;
  const index=Array.from(geometry.index.array),corners=Array.from({length:8},()=>[]);
  for(let i=0;i<position.count;i++){
    const p=new T.Vector3().fromBufferAttribute(position,i);
    const n=new T.Vector3().fromBufferAttribute(normal,i);
    const corner=(p.x>0?1:0)+(p.y>0?2:0)+(p.z>0?4:0);
    corners[corner].push(i);
    p.multiplyScalar(.955).addScaledVector(n,.0225);
    position.setXYZ(i,p.x,p.y,p.z);
  }
  function triangle(a,b,c){
    const at=i=>new T.Vector3().fromBufferAttribute(position,i);
    const origin=at(a);
    if(at(b).sub(origin).cross(at(c).sub(origin)).dot(origin)>0)index.push(a,b,c);
    else index.push(c,b,a);
  }
  for(let i=0;i<8;i++){
    triangle(...corners[i]);
    for(let axis=0;axis<3;axis++){
      const neighbor=i^(1<<axis);
      if(neighbor<i)continue;
      const shared=j=>corners[j].filter(k=>normal.getComponent(k,axis)===0);
      const [a,b]=shared(i),[c,d]=shared(neighbor);
      triangle(a,b,c);triangle(b,c,d);
    }
  }
  geometry.setIndex(index);
  return geometry;
}

// Offline-style packed PBR detail generated once, in linear colour space.
// R is base reflectance, G roughness variation, B exposed metal after wear,
// A the recess mask. Independent grain scales avoid tiled grime on long rails.
export function hullFinish(interior=false){
  const wheel=interior==='wheel';
  const n=256,pixels=new Uint8Array(n*n*4),scratches=new Float32Array(n*n);
  let seed=1784;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const noise=Float32Array.from({length:n*n},random);
  function patina(x,y,scale){
    const u=x/scale,v=y/scale,i=Math.floor(u),j=Math.floor(v);
    const blend=(a,b,t)=>a+(b-a)*t*t*(3-2*t);
    const k=i+j*n;
    return blend(blend(noise[k],noise[k+1],u-i),blend(noise[k+n],noise[k+n+1],u-i),v-j);
  }
  for(let i=0;i<320;i++){
    const x=random()*n,y=random()*n,slope=(random()-.5)*1.1,span=5+47*random();
    const intensity=random()**2;
    for(let j=0;j<span;j++){
      const k=((Math.floor(y+j*slope)&255)*n)+((Math.floor(x)+j)&255);
      scratches[k]=intensity*Math.sin(Math.PI*j/span);
    }
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=y*n+x,a=Math.min(x,255-x),b=Math.min(y,255-y),rim=Math.min(a,b);
    const grain=noise[k]-.5,brush=noise[y]-.5,soil=patina(x,y,37),mottle=patina(x,y,8);
    const tarnish=soil*.56+mottle*.44;
    const chipped=rim<5 && tarnish+grain*.34>.66;
    const wear=Math.max(scratches[k],chipped?.87:0);
    const seam=interior?rim:Math.min(rim,Math.abs(128-x),Math.abs(128-y));
    let recess=.39*Math.exp(-rim*.14)+.29*Math.exp(-seam*.45);
    const screw=(a-9)**2+(b-9)**2;
    if(screw<10)recess=screw<4?.94:.29;
    if(!interior && x>174 && x<228 && y>20 && y<51)recess=y%5<2?.78:.35;
    pixels[k*4]=Math.min(255,151+tarnish*78+grain*38+brush*19+wear*46);
    pixels[k*4+1]=Math.min(255,73+soil*122+brush*28+grain*37+recess*40);
    pixels[k*4+2]=255*scratches[k];
    pixels[k*4+3]=255*(1-recess);
  }
  const map=new T.DataTexture(pixels,n,n);
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  function surface(roughness,metalness){
    const paint=new T.MeshStandardMaterial({map,roughness,metalness});
    paint.customProgramCacheKey=()=>wheel?'station-wheel':interior?'station-floor':'station-hull';
    paint.onBeforeCompile=shader=>{
      const varying='varying vec4 panelPosition;\nvarying vec2 abrasionUv;\n';
      shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        panelPosition.xyz=(instanceMatrix*vec4(position,1.)).xyz;
        panelPosition.w=fract(float(gl_InstanceID)*.618034);
        vec2 shift=vec2(panelPosition.w,fract(float(gl_InstanceID)*.414214));
        abrasionUv=uv*mix(vec2(1.75),vec2(3.,3.5),shift)+shift;
      `);
      shader.fragmentShader=varying+shader.fragmentShader.replace('#include <map_fragment>',`
        vec4 finish=texture2D(map,vMapUv);
        vec4 scuff=texture2D(map,abrasionUv);
        float wear=max(smoothstep(.78,.98,finish.r)*(1.-finish.a),scuff.b*.51);
        float cavity=finish.a;
        float value=(.57+.46*finish.r+.36*(scuff.r-.72))*(.8+.3*panelPosition.w);
      `).replace('#include <color_fragment>',`
        #include <color_fragment>
        diffuseColor.rgb=mix(diffuseColor.rgb*value,vec3(.43,.45,.46),wear*.68);
      `).replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+.36*(finish.g-.53)+.23*(scuff.g-.51)-.16*wear,.18,.9);
        metalnessFactor=mix(metalnessFactor,.91,wear);
      `).replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        vec3 p=panelPosition.xyz;
        ${wheel?`
          float z=abs(p.z),h=${radiusM}.0-length(p.xy);
          float base=1.-smoothstep(.07,.55,abs(h));
          float wall=smoothstep(3.6,4.88,z);
          float rail=exp(-abs(z-2.33)*5.);
          cavity*=1.-base*(.12+.6*wall-.19*rail);
          // Cast a narrow band of shade beneath each roof frame.
          float bay=abs(fract(atan(p.x,-p.y)*12.732395-.375+.011*p.z+.5)-.5);
          cavity*=.73+.27*smoothstep(.015,.084,bay);
        `:interior?`
          float wall=p.z>5. ? 1. : min(8.62-abs(p.x),4.93-abs(p.z));
          float rim=min(max(p.y,0.),max((p.z>5. ? 4.4 : 4.78)-p.y,0.));
          cavity*=.44+.56*smoothstep(-.08,.75,wall);
          cavity*=.56+.44*smoothstep(.0,.42,rim);
          float dx=abs(mod(p.x+3.,6.)-3.);
          float cabinet=(1.-smoothstep(1.12,1.43,dx))*(1.-smoothstep(-3.86,-3.63,p.z));
          cavity*=1.-.55*cabinet*(1.-smoothstep(.36,.69,p.y));
        `:`
          float r=length(p.xz);
          float deck=1.-smoothstep(0.,22.,abs(p.y-94.));
          float ring=smoothstep(178.,190.,r)*(1.-smoothstep(195.,209.,r));
          cavity*=1.-.43*ring*deck;
          cavity*=.68+.32*smoothstep(8.,60.,r);
        `}
        reflectedLight.directDiffuse*=cavity;
        reflectedLight.indirectDiffuse*=cavity*cavity;
        reflectedLight.directSpecular*=cavity;
        reflectedLight.indirectSpecular*=cavity;
      `);
    };
    return paint;
  }
  return {map,coated:surface(.51,.4),metal:surface(.33,.83)};
}

function solarMap(){
  const n=256,pixels=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const gx=x%32,gy=y%16;
    let v=gx<2||gy<1?240:132+43*Math.sin((x>>5)*173+(y>>4)*7.2);
    if(gx===16)v=205;
    pixels.set([v,v,v,255],4*(y*n+x));
  }
  const map=new T.DataTexture(pixels,n,n);
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  return map;
}

export function createStation(scene){
  const station=new T.Group(),habitat=new T.Group(),bridge=new T.Group(),airlock=new T.Group();
  station.name='Orbital terminal';habitat.name='Rotating habitats';
  bridge.name='Transfer bridge';airlock.name='Capture ring';
  scene.add(station);station.add(habitat,bridge);bridge.add(airlock);
  station.visible=false;
  const {map:plates,coated,metal}=hullFinish(),cells=solarMap();
  const foil=new T.MeshStandardMaterial({map:cells,metalness:.57,roughness:.31});
  const light=new T.MeshBasicMaterial({toneMapped:false});
  const indicator=new T.MeshBasicMaterial({toneMapped:false});
  const pending=new T.Color(orange),latched=new T.Color(0x66ffca);
  const unit=new T.BoxGeometry(),milled=chamferedBox(),tube=new T.CylinderGeometry(1,1,1,12);
  const pin=new T.CylinderGeometry(1,1,1,6),sleeve=new T.CylinderGeometry(1,1,1,48);
  const annulus=new T.TorusGeometry(1,.045,8,64);
  const halos=[];
  function scatter(parent,points){
    const lamps=lampScatter(points);
    parent.add(lamps);halos.push(lamps);
    return lamps;
  }
  const groups=new Map(),temp=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3();
  function emit(parent,shape,paint,color){
    const key=parent.id+'/'+shape.id+'/'+paint.id;
    if(!groups.has(key))groups.set(key,{parent,shape,paint,items:[]});
    temp.updateMatrix();
    groups.get(key).items.push([temp.matrix.clone(),new T.Color(color)]);
  }
  function block(p,x,y,z,w,h,d,c,paint=coated,yaw=0,tilt=0){
    temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(tilt,yaw,0,'YXZ');
    const bevel=paint===coated && (p===airlock || (p===bridge && Math.min(w,h,d)>.17) ||
      ((p===station || p===habitat) && Math.min(w,h,d)>5.7));
    emit(p,bevel?milled:unit,paint,c);
  }
  function rod(p,a,b,r,c,paint=metal,shape=tube){
    temp.position.fromArray(a);
    dir.fromArray(b).sub(temp.position);
    temp.position.addScaledVector(dir,.5);
    temp.scale.set(r,dir.length(),r);temp.quaternion.setFromUnitVectors(up,dir.normalize());
    emit(p,shape,paint,c);
  }
  const beam=(p,a,b,r,c)=>rod(p,a,b,r,c,metal,pin);
  function hoop(p,y,r,c,paint=metal){
    temp.position.set(0,y,0);temp.scale.setScalar(r);temp.rotation.set(Math.PI/2,0,0);
    emit(p,annulus,paint,c);
  }
  function radial(p,angle,r,y,w,h,d,c,paint=coated){
    block(p,r*Math.sin(angle),y,r*Math.cos(angle),w,h,d,c,paint,angle);
  }
  function collar(p,n,r,y,h,d,c,paint=coated){
    for(let i=0;i<n;i++)radial(p,tau*i/n,r,y,2*r*Math.tan(Math.PI/n),h,d,c,paint);
  }
  function shaft(p,x,z,y,h,r,c,paint=metal){
    rod(p,[x,y-h/2,z],[x,y+h/2,z],r,c,paint,p===airlock && r>.5?sleeve:tube);
  }
  function hose(p,path,r,c){
    for(let i=1;i<path.length;i++)rod(p,path[i-1],path[i],r,c);
  }
  // Tangential displacement, height and distance from the tether axis.
  function localFrame(a){
    const sn=Math.sin(a),cs=Math.cos(a);
    return (u,y,r)=>[r*sn+u*cs,y,r*cs-u*sn];
  }
  const antennas=[],runningLights=[],floods=[],lockGlow=[];
  const yard=new T.Group(),port=new T.Group(),roof=new T.Group();
  yard.name='Orbital shipyard';port.name='Departure 01';
  station.add(yard,port,roof);
  buildShipyard(yard,{block,beam,shaft,radial,collar,localFrame,metal,light,foil});
  buildPassengerLink(station,{block,beam,light});
  buildHangarShell(port,{block,beam,metal,light,roof});
  // Annular, open-bore hub. The four guide ribbons pass through its centre.
  for(const [y,r,h,d,color] of [[33,19,6,10,grey],[46,22,20,12,bay],[62,26,13,15,enamel],
    [89,25,42,12,graphite],[120,26,20,15,grey],[151,20,42,12,bay],
    [179,23,16,16,ceramic],[192,16,10,12,grey]]){
    collar(station,24,r,y,h,d,color);
  }
  for(const y of [34,42,52,69,74,113,130,171,188])hoop(station,y,y>130?27:31,titanium);
  for(let i=0;i<24;i++){
    const a=i*tau/24;
    // Recessed inspection hatches around the open end of the docking shaft.
    radial(station,a,19.36,29.94,4.54,.51,8.48,bay);
    radial(station,a,19.36,29.61,3.82,.41,7.68,i%3?grey:bronze);
    radial(station,a,19.28,29.38,3.21,.29,5.67,graphite);
    for(const r of [17.4,18.7,20,21.3])radial(station,a,r,29.17,2.96,.29,.68,titanium,metal);
    radial(station,a,22.61,29.36,3.68,.54,.48,i%3?warm:orange,light);
    for(let j=0;j<4;j++){
      radial(station,a,28,38+j*5,6.8,4.6,4,i%3?grey:enamel);
      radial(station,a,31,38+j*5,5.5,.7,2,j===2?ice:graphite,j===2?light:metal);
    }
    radial(station,a,33,121,7.3,16,6.8,i%4?enamel:copper);
    radial(station,a,26,150,5.8,39,6.1,i%3?grey:bronze);
    radial(station,a,29.2,146,4,16,.5,graphite);
    for(const y of [63,114,125,178])radial(station,a,y===178?31:36,y,4,.6,.55,i%4?warm:ice,light);
    if(i%3===0){
      const x=24*Math.sin(a),z=24*Math.cos(a);
      shaft(station,x,z,191,29,1.7,grey);
      shaft(station,x,z,216,32,.38,titanium);
      shaft(station,x,z,232,1.7,.85,orange,light);
      antennas.push([x,233,z,10,10,orange]);
    }
  }
  // Stationary freight deck. Two opposing breaks let the service cranes
  // straddle tall payloads and leave the nadir view clear from the observatory.
  const railY=freightY;
  for(const [r,y,h,d,c] of [[39,53,13,14,graphite],[44,56,5,7,grey],[39,44,4,11,bay],
    [36,40,2,9,bronze],[32,35,1.5,6,graphite]])collar(station,32,r,y,h,d,c);
  for(let i=0;i<32;i++){
    const a=i*tau/32,point=localFrame(a);
    radial(station,a,40,42,6.5,3.7,8.1,i%4?grey:copper);
    radial(station,a,40,40,5.6,.52,5,black);
    for(const s of signs){
      radial(station,a+s*.039,40,39.6,1.75,.44,3.8,i%4?bronze:titanium,metal);
      beam(station,point(3*s,41,42),point(3*s,36,27),.45,titanium);
    }
    radial(station,a,46.26,50,7.47,3.8,2.4,i%4?bay:ochre);
    radial(station,a,47.57,50,5.11,1.6,.44,black);
    radial(station,a,47.83,50,4.54,.39,.24,i%4?ice:orange,light);
    radial(station,a,32,34,5.7,1.5,4,grey);
    radial(station,a,32,33.14,4,.3,1.3,i%2?warm:ice,light);
  }
  for(let i=0;i<8;i++){
    const a=freightAngle(i),point=localFrame(a);
    radial(station,a,79,railY,7.4,5.2,68,grey);
    radial(station,a,79,47.84,5,.85,66,graphite);
    for(const s of signs){
      for(const t of signs)
        beam(station,point(s*5.2,railY+t*6,45),point(s*5.2,railY+t*6,118),.58,titanium);
      for(let j=0;j<6;j++){
        const r=46+12*j,h=j%2?6:-6;
        beam(station,point(s*5.2,railY+h,r),point(s*5.2,railY-h,r+12),.44,j%3?grey:copper);
      }
      beam(station,point(s*4.8,65,30),point(s*4.8,57,108),.44,bronze);
    }
    for(const r of [52,76,100]){
      radial(station,a,r,railY,12,13.2,3,bay);
      radial(station,a,r,44,10,.93,2.38,ochre);
      radial(station,a,r,43.4,7,.4,.74,warm,light);
    }
  }
  for(let i=0;i<48;i++){
    if(!onRail(i))continue;
    const a=i*tau/48,point=localFrame(a);
    radial(station,a,railM,railY,15.1,7.1,11,graphite);
    for(const s of signs){
      const r=115+s*5.71;
      radial(station,a,r,railY,2*r*Math.tan(Math.PI/48),1.63,1.45,titanium,metal);
      radial(station,a,r,47.1,13.5,1.11,1.85,bronze);
    }
    if(gantryAt(i)){
      // Gantry bays at the ends of each radial span point along the rail.
      radial(station,a,116,railY,17.4,16,20,bay);
      radial(station,a,117,58,16,4.3,16,grey);
      for(const s of signs){
        const at=(r,h)=>point(s*6,h,r);
        beam(station,at(109,50),at(128,35),.82,copper);
        block(station,...at(126,42),3.4,16,5,enamel,coated,a);
        block(station,...at(126,34),3.9,2.4,6,bronze,metal,a);
        block(station,...at(126,32.6),2,.52,4.6,warm,light,a);
        for(const r of [123.43,128.57]){
          block(station,...at(r,41.53),2.83,11.28,.42,bay,coated,a);
          block(station,...at(r,41.63),1.35,9.48,.7,titanium,metal,a);
          block(station,...at(r,39.21),2.97,4,.92,copper,coated,a);
        }
      }
      radial(station,a,126,51,11.2,8,1.21,black);
      for(let k=-2;k<=2;k++)radial(station,a,127,51+k*1.3,9.74,.7,.91,grey);
      radial(station,a,127.68,55.4,10,.64,1.44,ice,light);
      radial(station,a,116,42,13.4,3,13.8,grey);
      radial(station,a,116,40.33,11,.54,11.5,graphite);
      radial(station,a,116,60.22,14.1,.72,13.3,bay);
      for(const s of signs){
        block(station,...point(s*3.43,61,116),6.1,1.7,10.9,titanium,coated,a);
        block(station,...point(s*3.43,61.98,116),5,.36,8.4,graphite,coated,a);
        for(const r of [114,116,118])
          block(station,...point(s*3.43,62.23,r),4.3,.36,.87,bronze,metal,a);
      }
    }else{
      radial(station,a,115,55.5,14.43,2.33,12.6,i%2?grey:enamel);
      radial(station,a,115,56.83,12.7,.48,7.92,bay);
      for(const s of signs){
        block(station,...point(s*3,57.38,115),5.35,1.06,6.7,i%3?grey:bronze,coated,a);
        radial(station,a,115+s*5,56.92,14.93,.76,.94,titanium,metal);
      }
      radial(station,a,115,46.6,13.25,2.95,8.25,i%2?grey:bronze);
      radial(station,a,115,44.96,12.5,.65,5.78,bay);
      for(const r of [113,117])radial(station,a,r,44.51,10.44,.39,.53,i%4?titanium:ice,i%4?metal:light);
      if(tankAt(i)){
        for(const s of signs){
          const center=point(s*3.2,46.3,124);
          shaft(station,center[0],center[2],46.3,12.2,2.97,enamel,coated);
          shaft(station,center[0],center[2],42,1.31,3.11,copper);
        }
        radial(station,a,122,53.35,14,2.82,13,bay);
      }
    }
  }

  // Each spoke carries its own glazed observation wing. Its lift is on
  // the spoke centreline. Never put a solid shell across the lift shaft.
  const wings=new T.Group(),decks=[];
  wings.name='Xingcha deck';
  station.add(wings);
  for(let i=0;i<spokes;i++){
    const deck=new T.Group();
    deck.position.set(0,axisY-pad.z,0);
    deck.rotation.y=i*tau/spokes;
    wings.add(deck);decks.push(deck);
    for(const section of sections){
      if(section===dock)continue;
      const {x0,x1,z0,z1}=section,x=(x0+x1)/2-pad.x,y=(z0+z1)/2,w=x1-x0,h=z1-z0;
      const front=section===gallery?z0-2:z0;
      block(deck,x,(front+z1)/2,deckM-2,w,z1-front,5.2,bay);
      const count=Math.ceil(w/3);
      for(const s of signs){
        for(let j=0;j<count;j++){
          const u=x0-pad.x+(j+.5)*w/count;
          block(deck,u,y,deckM-2+s*2.68,w/count-.1,h-.15,.25,section.id?enamel:grey);
          block(deck,u,y,deckM-2+s*2.86,w/count-.43,h*.54,.15,j%3?grey:bronze);
        }
        beam(deck,[x0-pad.x,z0,deckM-2+s*2.98],[x1-pad.x,z0,deckM-2+s*2.98],.13,titanium);
      }
      if([gallery,garden,drive,flightDeck].includes(section)){
        const s=section===flightDeck?1:-1,face=s>0?z1:front;
        for(let j=-1;j<=1;j++){
          block(deck,x+j*w/3,face+s*.04,deckM-2,w/3-.18,.14,3.6,black);
          block(deck,x+j*w/3,face+s*.14,deckM-2,w/3-.4,.12,.42,section.color,light);
        }
      }
    }
    for(const s of signs){
      block(deck,s*3.86,pad.z,deckM-2,.45,8,5.6,grey);
      block(deck,0,pad.z+s*3.86,deckM-2,8,.45,5.6,bronze);
    }
  }
  // Each radial arm carries an enclosed transfer tube and a triangulated load path.
  const ringY=axisY;
  const bearing=new T.Group();
  station.add(bearing);
  collar(bearing,36,35,ringY,30,10,grey);
  collar(habitat,64,bearingM-2,ringY,8,5,grey);
  for(const y of [80,108])hoop(bearing,y,43,bronze);
  for(let j=0;j<spokes;j++){
    const angle=j*tau/spokes,cs=Math.cos(angle),sn=Math.sin(angle);
    const at=(r,h,u=0)=>[r*sn+u*cs,ringY+h,r*cs-u*sn];
    rod(habitat,at(40,0),at(radiusM,0),3.7,enamel,coated);
    for(const s of signs){
      for(const t of signs)beam(habitat,at(42,11*s,6*t),at(203,5*s,4*t),.9,titanium);
      for(let i=0;i<12;i++){
        const r=42+i*13.3,k=i%2?1:-1;
        beam(habitat,at(r,k*(11-i*.5),s*(6-i/6)),at(r+13.3,-k*(10.5-i*.5),s*(6-(i+1)/6)),.64,grey);
      }
    }
    // Cable trays above the pressure tube. Clamps follow the taper of the
    // truss to keep a continuous maintenance path along its upper chords.
    for(const s of signs){
      beam(habitat,at(41,4.1,s*1.9),at(190,4.1,s*1.9),.48,s>0?bronze:titanium);
      beam(habitat,at(42,10.9,s*5),at(202,4.9,s*3),.27,copper);
    }
    for(let k=0;k<9;k++){
      const r=48+k*18,h=10.78-k*.68;
      radial(habitat,angle,r,ringY,11,13,1.5,k%3?bay:copper);
      radial(habitat,angle,r,ringY+h*.5,10.15,h,1.09,bay);
      radial(habitat,angle,r,ringY+h,12.7,.9,1.57,titanium,metal);
      radial(habitat,angle,r,ringY+h+.5,7.5,.48,1.13,k%3?graphite:ochre);
      radial(habitat,angle,r+8.9,ringY+3.95,2.62,1.26,13.9,k%3?grey:bronze);
      radial(habitat,angle,r+8.9,ringY+4.59,1.06,.42,12.31,bay);
      radial(habitat,angle,r+3.9,ringY+4.83,.77,.18,1.85,k%3?warm:ice,light);
    }
  }
  for(const r of [serviceM,194,210]){
    collar(habitat,80,r,ringY,r===153?5:16,5,graphite,metal);
  }
  for(let i=0;i<80;i++){
    const a=i*tau/80,point=localFrame(a);
    radial(habitat,a,153,ringY,10.9,7,6.5,i%5?grey:copper);
    radial(habitat,a,157,ringY-1,9,.53,1,ice,light);
    // Inner utility loop. Paired lift-out covers expose the continuous
    // coolant mains and a recessed working face towards the central hub.
    radial(habitat,a,153,97.61,10.56,.48,5.83,graphite);
    for(const s of signs){
      radial(habitat,a,153+s*2.47,98.14,12.17,.76,.73,s>0?bronze:titanium,metal);
      block(habitat,...point(s*2.61,98.13,153),4.54,1.08,3.55,i%5?grey:ochre,coated,a);
      block(habitat,...point(s*2.61,98.71,153),3.23,.27,1.32,bay,metal,a);
    }
    radial(habitat,a,149.68,94,9.5,3.66,.78,bay);
    radial(habitat,a,149.23,94,7.59,.6,.23,i%5?ice:warm,light);
    radial(habitat,a,radiusM,ringY,15.52,24,24,i%10===0?copper:i%2?enamel:grey);
    radial(habitat,a,202,ringY-13,14.9,3.2,18,bay);
    radial(habitat,a,204,ringY+13.5,13.9,3.4,16,i%3?grey:bronze);
    for(const s of signs){
      const t=a+s*.017;
      radial(habitat,t,201,ringY+15.6,5.4,1.58,9.4,i%4?enamel:copper);
      radial(habitat,t,200,ringY+16.6,3.8,.55,5.8,bay);
      radial(habitat,t,199,ringY-14.72,5,.76,5.9,i%4?enamel:bronze);
      for(const r of [194,208])radial(habitat,t,r,ringY-14.7,5.4,.74,1.9,titanium,metal);
    }
    radial(habitat,a,210,ringY+15.87,14,1.3,1.2,black);
    radial(habitat,a,210,ringY+16.56,12,.46,.8,i%8?bronze:ice,i%8?metal:light);
    radial(habitat,a,214,ringY,15.9,7,1.45,black,metal);
    radial(habitat,a,189.53,ringY,13.7,7.63,1.28,i%5?grey:bronze);
    radial(habitat,a,188.78,ringY,11.96,5.89,.54,graphite);
    for(const s of signs)
      block(habitat,...point(s*2.93,ringY,188.36),5.42,4.44,.71,i%5?grey:ochre,coated,a);
    for(const s of signs){
      radial(habitat,a,214.6,ringY+s*7.5,15.24,7.2,1.4,i%10?enamel:ochre);
      radial(habitat,a,190,ringY+s*8,12,7,2,bay);
      radial(habitat,a,188.9,ringY+s*8,10,.61,.38,i%5?warm:orange,light);
      for(let k=-2;k<=2;k++){
        radial(habitat,a+k*.0125,215,ringY+s*1.55,1.45,.76,.3,(i*7+k*3+s)%5===0?bay:s===1?warm:ice,light);
      }
    }
    if(i%5===0){
      radial(habitat,a,176,ringY,6,7,40,grey);
      radial(habitat,a,204,ringY,8,30,32,bay);
      radial(habitat,a,220,ringY,6,12,2,copper);
      radial(habitat,a,222,ringY,2,2,2,orange,light);
      // Strengthened nodes every fifth bay carry the radial transfer
      // junctions, external service platforms and the outboard beacons.
      for(const s of signs){
        beam(habitat,point(s*3,96,155),point(s*15,105,191),.68,titanium);
        beam(habitat,point(s*3,92,155),point(s*15,83,191),.68,bronze);
        block(habitat,...point(s*6.85,94,216),5.31,32,7.33,grey,coated,a);
        block(habitat,...point(s*6.85,94,219.8),4.51,23,1.3,graphite,coated,a);
        for(const y of [87,101]){
          block(habitat,...point(s*6.85,y,220.77),3.58,6.42,1.11,bronze,coated,a);
          block(habitat,...point(s*6.85,y,221.42),2.21,4,.32,bay,metal,a);
        }
        radial(habitat,a,202,94+16*s,19.71,3.18,25.3,i%10?grey:enamel);
        radial(habitat,a,201,94+18*s,16.8,1.74,22.1,graphite);
        for(let k=-1;k<=1;k++){
          block(habitat,...point(k*5.24,94+19*s,201),4.73,2.53,18.59,k?grey:copper,coated,a);
          block(habitat,...point(k*5.24,94+20.4*s,201),3.33,.63,12.51,bay,metal,a);
        }
      }
      runningLights.push([224*Math.sin(a),ringY,224*Math.cos(a),13,10,orange]);
    }
    runningLights.push([187*Math.sin(a),ringY-8,187*Math.cos(a),10,5,i%5?warm:ice]);
  }
  // Fixed keel, truss-mounted radiator banks and paired photovoltaic wings.
  // Their swept volumes stay above the spinning drum.
  for(const s of signs){
    for(const dz of signs)for(const dy of signs)
      beam(station,[s*20,181+dy*4,dz*4],[s*346,181+dy*4,dz*4],.74,titanium);
    for(let i=0;i<24;i++){
      const x=s*(24+i*13.4),next=x+s*13.4,k=i%2?1:-1;
      for(const t of signs){
        beam(station,[x,181+k*4,t*4],[next,181-k*4,t*4],.55,enamel);
        beam(station,[x,181+t*4,k*4],[next,181+t*4,-k*4],.55,grey);
      }
      if(i%4===0)block(station,x,181,0,7,12,13,i%8?enamel:bronze);
    }
    for(const t of signs){
      for(let i=0;i<7;i++){
        const z=t*(10+9*i);
        block(station,s*63,181,z,50,1.6,8.64,ceramic,coated);
        block(station,s*63,180,z,2,1.7,9.2,bay);
      }
      for(const offset of [111,154,233,276,319]){
        const x=offset*s,tilt=-.99;
        const tip=[x,181+94*t*Math.cos(tilt),94*t*Math.sin(tilt)];
        rod(station,[x,181,0],tip,.87,titanium);
        for(let k=0;k<10;k++){
          const y=181+(8+k*9)*t*Math.cos(tilt),z=(8+k*9)*t*Math.sin(tilt);
          for(const u of signs){
            block(station,x+u*9.5,y,z,17.65,8.8,.47,0x2c4980,foil,0,tilt);
            block(station,x+u*18.6,y,z,.56,9,.78,bronze,metal,0,tilt);
          }
        }
        block(station,...tip,38,2,2,grey,metal,0,tilt);
      }
    }
    for(const t of signs){
      const x=s*s1Guide.xM,z=t*s1Guide.zM;
      for(const y of [34,116,196]){
        shaft(station,x,z,y,6,.96,titanium);
        beam(station,[x,y,z],[s*19,y,t*12],.82,bronze);
      }
    }
  }

  const shoes=[],hooks=[];
  // The crosshead surrounds the upper transfer tube. No beam crosses the
  // cabin entrance or any of the four through-running guide ribbons.
  for(const y of [10,22,32])for(const t of signs){
    block(bridge,0,y,t*4.48,21,.62,1.97,bay);
    for(let j=-8;j<=8;j++){
      const x=j*1.2;
      beam(bridge,[x-.6,y-.67,t*5.4],[x+.6,y+.6,t*5.4],.081,titanium);
    }
    for(const k of signs)block(bridge,0,y+k*.72,t*5.4,21,.18,.32,grey);
    for(const x of [-6,0,6]){
      block(bridge,x,y-.83,t*4.6,2.4,.18,1.25,black);
      block(bridge,x,y-.96,t*4.6,2.18,.08,.95,warm,light);
      floods.push([x,y-1.1,t*4.6,2.91,1.8,warm]);
    }
  }
  for(const s of signs){
    block(bridge,s*12.5,16,0,4.6,37,9.8,bay);
    for(let i=0;i<6;i++){
      const u=s*(10.51+i*.78);
      block(bridge,u,-2.55,0,.68,.12,9.2,graphite);
      for(const z of [-3,0,3])block(bridge,u,-2.64,z,.57,.22,2.35,i%3?grey:copper);
    }
    for(const t of signs){
      const at=(u,y,z)=>[s*u,y,t*z];
      beam(bridge,at(12,1,3.95),at(24,35,11),.88,grey);
      beam(bridge,at(13,6,3.95),at(18,24,6.65),.44,copper);
      for(let i=0;i<7;i++){
        const y=i*4.9;
        block(bridge,s*12.5,y,t*4.97,4.22,4.7,.62,i%3===0?copper:enamel);
        block(bridge,s*12.5,y,t*5.31,3.51,2.72,.14,graphite);
        for(let k=-2;k<=2;k++)block(bridge,s*12.5,y+k*.43,t*5.42,3.21,.19,.23,grey,metal,.0,.18*t);
        block(bridge,s*12.5,y+1.84,t*5.32,3.04,.18,.22,i%3?ice:warm,light);
        beam(bridge,at(10.4,y-2.35,5.4),at(14.6,y+2.3,5.4),.14,titanium);
      }
      for(let i=0;i<3;i++){
        const x=s*(10.37+.27*i),z=t*3.92;
        shaft(bridge,x,z,16,36,.122,i===0?bronze:titanium);
      }
      for(const k of signs){
        const u=s*(12+.86*k);
        block(bridge,u,-2.82,t*3.5,.55,.11,.99,ice,light);
        floods.push([u,-2.97,t*3.5,1.84,1.1,ice]);
      }
      // Recessed utility bays, cable trays, grates and the guide rail housings.
      for(let i=0;i<5;i++){
        const y=i*5.4+5.2;
        block(bridge,s*10.12,y,t*2.39,.41,5.19,4.6,graphite);
        block(bridge,s*10.03,y,t*2.33,.64,4.26,2.75,grey);
        block(bridge,s*9.68,y,t*2.39,.18,3.67,2.42,bay);
        for(let k=-6;k<=6;k++)block(bridge,s*9.54,y+.23*k,t*2.39,.18,.08,2.14,titanium);
        for(const k of signs)block(bridge,s*9.91,y+2.38*k,t*2.3,.74,.19,4.51,grey);
        block(bridge,s*9.48,y+1.97,t*2.06,.21,.09,2.3,warm,light);
        for(const z of [.39,.61,.86,4.3,4.62]){
          shaft(bridge,s*9.58,t*z,y,5.4,.092,z>.7?titanium:bronze);
          shaft(bridge,s*9.58,t*z,y-1.72,.3,.139,graphite);
        }
      }
      const z=s1Guide.zM*t;
      const shoe=new T.Group();bridge.add(shoe);shoes.push({shoe,s});
      shoe.name='Guide shoe '+s+' '+t;
      block(bridge,s*10.3,0,z,1.7,4.4,2.97,bay);
      for(const k of signs){
        block(bridge,s*9.43,0,z+k*1.3,.24,4.28,.21,grey);
        for(let j=-4;j<=4;j++){
          const y=j*.46;
          rod(bridge,[s*9.26,y,z+k*1.3],[s*9.36,y,z+k*1.3],.065,titanium,metal,pin);
        }
      }
      block(bridge,s*9.41,0,z,.13,1.56,2.33,black);
      for(let i=-4;i<=4;i++){
        block(bridge,s*9.34,.14*i,z,.22,.053,1.66,grey);
      }
      for(const k of signs){
        const y=k*1.1;
        rod(bridge,[s*9.28,y,z],[s*10.65,y,z],.54,graphite);
        for(const [x,r,d,c] of [[9.42,.68,.18,grey],[9.28,.44,.12,bronze],[9.21,.35,.08,titanium]])
          rod(bridge,[s*(x-d/2),y,z],[s*(x+d/2),y,z],r,c);
        rod(shoe,[s*7.61,y,z],[s*9.82,y,z],.25,titanium);
        rod(shoe,[s*7.31,y,z],[s*7.76,y,z],.39,bronze);
        block(shoe,s*7.72,y,z,.61,.72,1.19,copper);
        block(shoe,s*7.69,y,z+.611,.42,.13,.038,0xffffff,indicator);
        rod(shoe,[s*7.99,y,z],[s*8.28,y,z],.37,graphite);
        rod(shoe,[s*8.14,y,z],[s*8.22,y,z],.389,bronze);
        for(const dx of [-.16,.16])for(const dy of [-.22,.22]){
          const x=s*(7.72+dx);
          rod(shoe,[x,y+dy,z+.59],[x,y+dy,z+.63],.048,titanium,metal,pin);
        }
        for(let i=0;i<3;i++){
          const v=z+.29+i*.125;
          hose(bridge,[[s*10.1,y+k,v],[s*9.2,y+k,v],[s*8.99,y+k*.79,v],[s*8.99,y+k*.58,v],
            [s*9.17,y+k*.44,v],[s*9.47,y+k*.44,v]],.051,i===1?bronze:titanium);
        }
      }
      block(shoe,s*7.95,0,z,.74,2.46,1.41,bay);
      for(const [x,r,w,c] of [[7.73,.63,.35,grey],[7.54,.55,.22,titanium],[7.385,.46,.14,bronze],[7.28,.38,.08,black]]){
        rod(shoe,[s*(x-w/2),0,z],[s*(x+w/2),0,z],r,c);
      }
      for(let i=-3;i<=3;i++){
        block(shoe,s*7.99,.232*i,z+.767,.56,.117,.14,grey,metal);
      }
      for(let i=0;i<6;i++)block(bridge,s*9.31,-1.55+i*.6,z+.91,.13,.28,.24,i%2?orange:black,light);
    }
  }
  // Telescoping bellows and load latches at the cabin roof hatch. The ring
  // touches y=2.43 before the dogs move radially under the y=2.28 lip.
  shaft(bridge,0,0,20,23,2.8,grey,coated);
  for(let i=0;i<8;i++)shaft(bridge,0,0,9+i*2.85,.53,3.08,i%3?graphite:copper);
  shaft(bridge,0,0,7.9,2.55,2.15,bay);
  shaft(airlock,0,0,5.25,4.72,1.32,graphite);
  for(let i=0;i<17;i++)shaft(airlock,0,0,3.52+i*.179,.072,1.435,bay);
  for(const [y,r,h,c] of [[3.49,1.61,.074,titanium],[3.28,1.61,.38,grey],[3.07,1.66,.12,bay],[2.91,1.43,.2,bay],[2.73,1.23,.14,titanium]]){
    shaft(airlock,0,0,y,h,r,c);
  }
  hoop(airlock,2.64,.78,bronze);
  shaft(airlock,0,0,2.612,.088,.73,black);
  shaft(airlock,0,0,2.561,.032,.65,grey,coated);
  collar(airlock,32,.97,hatchY+.12,.24,.176,titanium,metal);
  for(let i=0;i<72;i++){
    const a=i*tau/72;
    radial(airlock,a,1.665,3.07,.112,.088,.016,i%3?ochre:graphite);
    if(i%3===0)continue;
    const at=r=>[r*Math.sin(a),3.419,r*Math.cos(a)];
    rod(airlock,at(1.6),at(1.657),.031,titanium,metal,pin);
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12,sn=Math.sin(a),cs=Math.cos(a);
    shaft(airlock,sn*1.32,cs*1.32,3.5,.36,.115,bronze);
    radial(airlock,a,1.622,3.26,.595,.207,.11,black);
    for(const t of [-1,0,1])radial(airlock,a+t*.098,1.683,3.26,.144,.081,.04,0xffffff,indicator);
    lockGlow.push([sn*1.723,3.26,cs*1.723,.63,.29,0xffffff]);
    radial(airlock,a,1.3,2.83,.37,.48,.52,bay);
    radial(airlock,a,1.56,2.85,.32,.24,.047,grey);
    radial(airlock,a,1.59,2.85,.234,.12,.03,black);
    for(const t of signs){
      const at=r=>[r*sn+t*.088*cs,2.85,r*cs-t*.088*sn];
      rod(airlock,at(1.59),at(1.62),.034,bronze,metal,pin);
    }
    if(i%2===0){
      const at=(r,h)=>[r*sn,h,r*cs];
      rod(airlock,at(1.58,3.4),at(1.58,7.41),.123,titanium);
      for(const [y,r,h,c] of [[3.56,.194,.22,bay],[3.72,.157,.09,bronze],[3.85,.132,.072,grey]])
        shaft(airlock,1.58*sn,1.58*cs,y,h,r,c);
      rod(bridge,at(1.58,5.58),at(1.58,8.55),.202,grey);
      rod(bridge,at(1.58,5.58),at(1.58,5.81),.212,bronze);
    }else{
      for(let j=-1;j<=1;j++){
        const at=(r,h)=>[r*sn+j*.108*cs,h,r*cs-j*.108*sn];
        hose(airlock,[at(1.52,3.4),at(1.52,3.76),at(1.68,3.92),at(1.68,6.78)],.041,j?bronze:black);
        shaft(airlock,1.52*sn+j*.108*cs,1.52*cs-j*.108*sn,3.61,.23,.053,titanium);
      }
      for(const y of [4.13,4.69,5.25])radial(airlock,a,1.675,y,.39,.08,.155,grey);
    }
  }
  // Keep the latch paths between the roof radiator beds and between the
  // passive flange's twelve 30-degree-spaced striker plates.
  for(const face of [0,Math.PI])for(const offset of [-43,-21,-9,9,21,43]){
    const a=face+offset*Math.PI/180,sn=Math.sin(a),cs=Math.cos(a);
    radial(airlock,a,1.292,2.65,.171,.164,.49,grey,metal);
    const hook=new T.Group();airlock.add(hook);hooks.push({hook,sn,cs});
    hook.name='Structural latch';
    radial(hook,a,1.15,2.47,.158,.46,.13,copper,metal);
    radial(hook,a,1.062,2.249,.158,.058,.286,titanium,metal);
    radial(hook,a,1.217,2.45,.081,.19,.03,bay,metal);
    radial(hook,a,1.236,2.45,.043,.067,.02,titanium,metal);
  }
  const beacon=scatter(station,antennas);
  scatter(habitat,runningLights).material.uniforms.power.value=.72;
  scatter(bridge,floods).material.uniforms.power.value=.81;
  const lamps=scatter(airlock,lockGlow);
  lamps.material.uniforms.power.value=.73;
  const worklight=new T.PointLight(0xffdda9,42,21,2);
  worklight.position.set(-1,5.35,3.84);bridge.add(worklight);
  const fixedSkin=[];
  for(const {parent,shape,paint,items} of groups.values()){
    const mesh=new T.InstancedMesh(shape,paint,items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    mesh.receiveShadow=(parent===bridge || parent===airlock || parent.parent===bridge || parent.parent===airlock) &&
      paint!==light && paint!==indicator;
    mesh.castShadow=mesh.receiveShadow;
    if(parent===port)mesh.layers.enable(berthLayer);
    parent.add(mesh);
    if(parent===station && paint!==foil)fixedSkin.push(mesh);
  }
  groups.clear();

  function update({timeSec,stationDistanceM,capture,lock,pose}){
    station.visible=timeSec>=rendezvousSec && Number.isFinite(stationDistanceM);
    if(!station.visible)return;
    station.position.y=stationDistanceM;
    // Inside the wheel its detailed pressure frame replaces the solid
    // distance model. The fixed tower and rotating bearing stay in view.
    const inWheel=!!pose?.room?.wheel;
    habitat.visible=!inWheel;
    // Replace the opaque collars and cargo shells with the actual interior.
    bridge.visible=!pose?.room?.spine;
    for(const mesh of fixedSkin)mesh.visible=bridge.visible;
    for(let i=0;i<decks.length;i++)decks[i].visible=pose?.room?.berth!==i;
    wings.rotation.y=bearing.rotation.y=habitat.rotation.y=rotationAt(timeSec);
    const align=ease(0,1,capture),latch=ease(.04,.84,lock);
    airlock.position.y=1.14*(1-align);
    for(const {shoe,s} of shoes)shoe.position.x=s*1.65*(1-align);
    for(const {hook,sn,cs} of hooks){
      const stroke=.31*(1-latch);
      hook.position.set(sn*stroke,0,cs*stroke);
    }
    indicator.color.copy(pending).lerp(latched,ease(.84,1,lock));
    beacon.material.uniforms.power.value=.26+1.5*Math.pow(.5+.5*Math.sin(timeSec*4.2),8);
    lamps.material.uniforms.power.value=.42+.59*latch;
    worklight.intensity=26+31*align;
  }
  function dispose(){
    station.removeFromParent();
    station.traverse(obj=>{if(obj.isInstancedMesh)obj.dispose();});
    for(const mesh of halos){mesh.geometry.dispose();mesh.material.dispose();}
    for(const item of [unit,milled,tube,pin,sleeve,annulus,coated,metal,foil,light,indicator,plates,cells])item.dispose();
  }
  return {update,dispose};
}
