"use strict";

const LakeShaders=(()=>{
  const {style}=SakuraTownArt;

  function shaderSyntax(wgsl) {
    const f32=wgsl?"f32":"float", vec2=wgsl?"vec2f":"vec2", vec3=wgsl?"vec3f":"vec3", vec4=wgsl?"vec4f":"vec4";
    const args=(...pairs)=>pairs.map(([type,name])=>wgsl?`${name}:${type}`:`${type} ${name}`).join(",");
    const fn=(type,name,...pairs)=>wgsl?`fn ${name}(${args(...pairs)})->${type}`:`${type} ${name}(${args(...pairs)})`;
    const local=type=>wgsl?"let":type;
    return {f32,vec2,vec3,vec4,fn,local};
  }

  // Campus loads after the shader library. Capture the anchors once when each
  // backend compiles its programs, keeping the rain mask and light pools aligned.
  function entranceShader(wgsl) {
    const campus=typeof Campus==="undefined" ? null : Campus;
    const route=campus?.welcomeRoute, door=route?.toPlatform[1] ?? [0,0];
    const yaw=route?.yaw ?? 0;
    function anchor(name,values){
      const type="vec"+values.length+(wgsl?"f":"");
      return "const "+(wgsl?"":type+" ")+name+"="+type+"("+values.map(v=>v.toFixed(6)).join(",")+");\n";
    }
    return anchor("stationDoor",door)+anchor("stationAxis",[Math.sin(yaw),-Math.cos(yaw)])+
      anchor("stationLamp",route?.sign ?? [0,0,0]);
  }

  function washBoundsShader(wgsl) {
    const {f32,vec2,vec3,vec4,fn,local}=shaderSyntax(wgsl);
    return `
${fn(f32,"districtAt",[vec2,"p"],[vec4,"bounds"])} {
  ${local(vec2)} inset=min(p-bounds.xy,bounds.zw-p);
  return smoothstep(0.,15.,min(inset.x,inset.y));
}
${fn(f32,"hillGardenAt",[vec2,"p"],[vec4,"bounds"])} {
  // Follow A's diagonal west shore so the shell station on H's peninsula stays outside.
  ${local(f32)} shore=p.x-bounds.x-1.42*max(0.,p.y-bounds.w+83.);
  return districtAt(p,bounds)*smoothstep(0.,15.,shore);
}
// Campus.welcomeRoute in metres, measured across the C6 entrance and down to the train.
${fn(vec2,"stationHall",[vec2,"p"])} {
  ${local(vec2)} offset=p-stationDoor;
  return ${vec2}(dot(offset,${vec2}(-stationAxis.y,stationAxis.x)),dot(offset,stationAxis));
}
${fn(vec3,"gardenPencil",[vec3,"color"],[vec2,"bend"],[vec2,"p"],[f32,"z"],[f32,"strength"])} {
  ${local(f32)} crease=max(max(bend.x,bend.y),-.28*min(bend.x,bend.y));
  // A one-pixel stem or petal can have a large depth jump on both axes.
  // Leave its pigment visible while retaining the pencil on long edges.
  ${local(f32)} thin=smoothstep(.006,.055,min(abs(bend.x),abs(bend.y)));
  ${local(f32)} pressure=(.54+.10*sin(p.x*1.74+p.y*.91))*(1.-.76*thin);
  ${local(f32)} line=smoothstep(.0018,.021,crease)*pressure*(1.-.52*smoothstep(60.,280.,z));
  ${local(vec3)} pencil=min(color,${vec3}(.23,.235,.20)+.17*color);
  return mix(color,pencil,line*strength);
}`;
  }

  // Keep cutout edges out of the opaque campus shader on both backends.
  function hillTreeShader(wgsl){
    const {f32,vec2,vec3,vec4,fn,local}=shaderSyntax(wgsl);
    const sample=wgsl?"textureSample(gardenLeaves,linearSampler,tint.xy)":"texture(gardenLeaves,tint.xy)";
    const fallback=wgsl?"textureDimensions(gardenLeaves).x==1u":"textureSize(gardenLeaves,0).x==1";
    return `
${fn(vec3,"hillTreePaint",[vec4,"tint"],[vec3,"p"],[vec3,"n"],[vec3,"sunDir"])} {
  ${local(f32)} sunward=dot(n,sunDir);
  ${local(f32)} patches=noise(p.xz*.83+p.y*${vec2}(.35,-.64));
  if(tint.w<30.){
    ${local(f32)} grain=noise(p.xz*21.+p.y*${vec2}(.61,-.41));
    ${local(f32)} band=smoothstep(-.18,.62,sunward+.57*(grain-.5)+.91*(patches-.5));
    return mix(${vec3}(.061,.042,.049),${vec3}(.30,.156,.073),band)*(.70+.46*grain);
  }
  ${local(vec4)} dab=${sample};
  if(dab.a<.46 || (${fallback} && distance(tint.xy,${vec2}(.5))>.46)){discard;}
  ${local(f32)} sunlit=smoothstep(-.47,.87,sunward);
  ${local(f32)} light=smoothstep(.22,1.19,tint.z+.41*sunlit+.26*(patches-.5));
  ${local(vec3)} shade=${vec3}(.017,.060,.064)+dab.rgb*dab.rgb*${vec3}(.16,.38,.55);
  ${local(vec3)} tips=dab.rgb*dab.rgb*${vec3}(1.44,1.27,.83)+${vec3}(.025,.037,.010);
  ${local(f32)} warmth=noise(p.xz*.081);
  return mix(shade,tips,light)*mix(${vec3}(.68,.86,1.13),${vec3}(1.34,1.12,.76),warmth);
}`;
  }

  function hillGardenShader(wgsl) {
    const {f32,vec2,vec3,vec4,fn,local}=shaderSyntax(wgsl);
    const variable=wgsl?"var":vec3;
    const sample=(name,uv)=>wgsl?`textureSampleLevel(${name},linearSampler,${uv},0.)`:`textureLod(${name},${uv},0.)`;
    return `
${fn(vec4,"hillCloudLayer",[vec3,"ray"],[f32,"time"],[f32,"dusk"])} {
  // Mirror at both ends of the painted panorama so turning through north has no seam.
  ${local(f32)} azimuth=${wgsl?"atan2":"atan"}(ray.z,ray.x+.000001)*.15915494;
  ${local(f32)} u=1.-abs(2.*fract(azimuth+.61+time*.00029)-1.);
  ${local(f32)} v=clamp(.955-1.52*ray.y,.004,.997);
  ${local(vec4)} texel=${sample("gardenClouds",vec2+"(u,v)")};
  ${local(vec3)} rgb=texel.rgb*texel.rgb;
  ${local(vec3)} pigment=rgb/(1.28-.99*rgb);
  ${local(vec3)} zenith=${vec3}(.024,.17,.44);
  return ${vec4}(mix(pigment,zenith,smoothstep(.49,.625,ray.y))*mix(${vec3}(1.),${vec3}(.52,.34,.39),dusk),texel.a*smoothstep(-.03,.08,ray.y));
}
${fn(vec3,"hillLeafColor",[vec2,"uv"],[f32,"shade"])} {
  ${local(vec4)} dab=${sample("gardenLeaves","uv")};
  ${local(vec3)} leaf=mix(${vec3}(.075,.15,.047),dab.rgb*dab.rgb,dab.a);
  return leaf*(.58+1.10*shade)*${vec3}(1.14,1.03,.81);
}
${fn(vec3,"hillPlant",[wgsl?"i32":"int","id"],[vec3,"tint"],[vec3,"n"],[vec3,"sunDir"])} {
  if(id==${Lake3D.Mesh.hillPetal}){return tint*tint*${vec3}(1.26,1.08,1.18);}
  ${local(f32)} sunward=smoothstep(-.24,.47,dot(n,sunDir));
  ${local(vec3)} leaves=hillLeafColor(tint.rg,tint.b);
  return leaves*mix(${vec3}(.58,.75,.91),${vec3}(1.18,1.10,.87),sunward)*(.51+.57*tint.b);
}
${fn(vec3,"hillBrush",[vec2,"uv"],[vec2,"swatch"])} {
  ${local(vec2)} tile=.015+.97*abs(2.*fract(uv)-1.);
  ${local(vec3)} sampleColor=${sample("gardenBrush","(swatch+tile)*.5")}.rgb;
  return sampleColor*sampleColor;
}
${fn(vec3,"hillGardenPaint",[vec3,"tint"],[vec3,"p"],[vec2,"uv"],[vec3,"normal"],[vec3,"toEye"],[f32,"light"],[f32,"fine"],[f32,"time"],[wgsl?"i32":"int","material"])} {
  ${local(vec3)} shadow=${vec3}(.34,.43,.55);
  ${local(vec3)} sun=${vec3}(1.23,1.10,.83);
  ${local(f32)} band=.40*smoothstep(-.16,.02,light)+.60*smoothstep(.28,.42,light);
  ${local(vec3)} daylight=mix(shadow,sun,band);
  if(material==5 || material==22 || material==1){
    // Paint broad clumps into the existing crowns; the small dabs fade with the pixel footprint.
    ${local(vec2)} leafUV=p.xz+p.y*${vec2}(.72,-.49);
    ${local(f32)} clump=noise(leafUV*.66);
    ${local(f32)} dab=mix(.5,noise(leafUV*2.9),fine);
    ${local(f32)} leafBand=smoothstep(-.04,.10,light+.78*(clump-.5)+.25*(dab-.5));
    ${local(f32)} tip=smoothstep(.53,.70,light+.66*(clump-.5)+.44*(dab-.5));
    ${variable} pigment=mix(${vec3}(.050,.125,.082),${vec3}(.27,.43,.105),leafBand);
    pigment=mix(pigment,${vec3}(.66,.76,.21),tip)*(.76+.47*tint.g);
    if(material==1){
      ${local(vec3)} grass=hillBrush(leafUV*.071,${vec2}(0.,1.));
      ${local(vec3)} turf=mix(${vec3}(.066,.17,.084),${vec3}(.36,.53,.12),smoothstep(.12,.86,clump));
      return mix(turf,grass*1.08,.29+.31*fine)*daylight;
    }
    // The ochre shrubs in the raised flower beds carry cream and coral blossoms.
    if(tint.r>tint.g && material==5){
      ${local(vec3)} bloom=mix(${vec3}(1.16,.56,.42),${vec3}(1.38,1.20,.66),smoothstep(.35,.60,clump));
      ${local(f32)} blossom=smoothstep(.51,.72,dab)*smoothstep(.27,.55,clump);
      pigment=mix(pigment,bloom*daylight,blossom);
      if(p.y<3.){pigment=mix(pigment,${vec3}(.78,.67,.34)*daylight,.6);}
    }
    ${local(f32)} stipple=smoothstep(.53,.69,.57*clump+.43*dab);
    ${local(vec2)} brushUV=.24+.48*abs(fract(leafUV*${vec2}(.11,.14))*2.-1.);
    ${local(vec3)} leaves=hillLeafColor(brushUV,.32+.48*leafBand+.2*tip);
    return mix(pigment*(.77+.34*clump+.17*dab),leaves,.54+.32*fine)+${vec3}(.038,.042,.015)*stipple;
  }
  // One continuous gouache swatch in the upper half of the garden atlas.
  // Project in metres along the face, never repeat the shape of a window.
  ${local(vec2)} surfaceUV=uv+${vec2}(.19*p.z,.13*p.x);
  ${local(f32)} wash=noise(surfaceUV*${vec2}(.12,.19));
  ${local(vec2)} brush=.008+.984*fract(surfaceUV*${vec2}(.041,.078)+.065*wash);
  ${local(vec3)} paint=${sample("gardenBrush","brush*"+vec2+"(1.,.5)")}.rgb;
  ${local(f32)} dry=(paint.g-.69)*(.56+1.44*fine);
  ${local(f32)} warmth=clamp(1.8*(paint.r-paint.b),0.,1.);
  if(material==4 || material==8 || material==24){
    ${local(vec3)} ray=reflect(-toEye,normal);
    ${local(f32)} skyline=ray.y+.15*(wash-.5)+.11*dry;
    ${local(f32)} crown=noise(ray.xz*13.+p.xz*.046);
    ${local(vec3)} foliage=mix(${vec3}(.018,.055,.063),${vec3}(.21,.32,.122),smoothstep(.39,.63,crown+.6*dry));
    ${variable} sky=mix(${vec3}(.39,.66,.68),${vec3}(.048,.24,.44),smoothstep(.02,.5,skyline));
    ${local(f32)} clouds=${wgsl?"f.lightRight.w":"hillView"};
    if(clouds>0. && ray.y>0.){
      ${local(vec4)} cloud=hillCloudLayer(ray,time,0.);
      sky=mix(sky,cloud.rgb,.43*cloud.a*clouds);
    }
    ${local(vec3)} reflection=mix(foliage,sky,smoothstep(.024,.11,skyline-.16*(crown-.5)));
    ${local(vec3)} ink=${vec3}(.019,.032,.062);
    if(material==8 && tint.b>2.){
      // Keep the lobby deep behind the canopy, with fine bronze glazing bars.
      ${local(vec2)} door=tint.rg+.0018*dry;
      ${local(f32)} bar=min(abs(fract(door.x*8.+.5)-.5),abs(door.y-.55)*4.);
      ${local(f32)} frame=1.-smoothstep(.026,.066,bar);
      ${local(f32)} glow=smoothstep(.41,.48,door.y)*(1.-smoothstep(.49,.525,door.y));
      ${local(f32)} shelter=1.-smoothstep(.54,.94,door.y);
      ${local(vec3)} lobby=ink+glow*${vec3}(.27,.145,.05)*wash;
      ${local(vec3)} doors=mix(lobby,reflection,.05+.12*shelter);
      return mix(doors,${vec3}(.024,.021,.032)+.074*wash*band,frame)*(.65+.42*shelter+.34*dry);
    }
    if(material==8 && tint.b>1.){
      // Glazing carries the bay's own coordinates, including the real 3.12 m floor rhythm.
      ${local(vec2)} pane=${vec2}(tint.r,fract(tint.g));
      ${local(f32)} room=fract(tint.b+floor(tint.g)*.38197);
      ${local(f32)} hem=.94-.34*room+.025*dry;
      ${local(f32)} blind=smoothstep(.76,.84,room)*smoothstep(hem-.023,hem,pane.y);
      ${local(f32)} reveal=smoothstep(.025,.061,pane.x+.023*dry)*(1.-smoothstep(.92,.975,pane.x));
      ${local(f32)} lintel=1.-smoothstep(.76,.82,pane.y+.055*pane.x+.057*dry);
      ${local(f32)} gleam=smoothstep(.85,.93,fract(.4*pane.x+.61*pane.y+room+.064*dry));
      ${local(vec3)} interior=mix(ink,${vec3}(.10,.20,.204),room);
      ${variable} paneColor=mix(interior,reflection,.19+.39*room);
      paneColor=mix(paneColor,${vec3}(.69,.515,.29)*(.84+dry),blind*.79);
      paneColor+=${vec3}(.42,.346,.18)*fine*room*(1.-smoothstep(.010,.028,abs(pane.x-.073+.017*dry)))*lintel;
      paneColor+=${vec3}(.15,.19,.18)*gleam*room*fine;
      return mix(ink,paneColor,(.20+.80*reveal*lintel)*(.78+.21*band))*(.88+.23*wash+.41*dry);
    }
    return mix(ink,reflection,.12+.43*smoothstep(.22,.32,tint.g))*(.78+.28*band+.28*dry);
  }
  ${local(vec3)} base=tint*tint;
  ${local(f32)} enamel=${wgsl?"select(0.,1.,material==17)":"(material==17 ? 1. : 0.)"};
  ${local(f32)} brick=(1.-enamel)*smoothstep(.12,.23,tint.r-tint.g);
  ${local(vec3)} body=mix(base,base*${vec3}(1.14,.69,.63),brick);
  // Broad cool shadows break around smaller dry strokes. The actual sun
  // visibility keeps columns, recesses and eaves in the correct light.
  ${local(f32)} pool=noise(p.xz*.042+p.y*${vec2}(.041,-.023));
  ${local(f32)} lit=smoothstep(.28,.39,pool+.16*(wash-.5)+.12*dry);
  ${local(f32)} shade=smoothstep(-.28,-.10,light+.098*dry);
  ${local(f32)} direct=lit*shade*(.55+.45*smoothstep(.02,.32,light));
  ${local(vec3)} cool=mix(${vec3}(.21,.29,.49),${vec3}(.43,.57,.76),shade);
  ${local(vec3)} key=mix(cool,${vec3}(1.48,1.18,.79),direct);
  ${local(vec3)} scumble=mix(${vec3}(.73,.86,1.17),${vec3}(1.14,1.01,.83),warmth);
  ${local(f32)} sweep=smoothstep(.33,.63,wash+.54*dry);
  ${local(vec3)} bounce=${vec3}(.034,.032,.055)*(1.-direct);
  return body*key*scumble*(.77+.27*sweep+.42*dry)+bounce+
    ${vec3}(.135,.10,.047)*direct*smoothstep(.14,.32,dry);
}
${fn(vec3,"hillGardenWater",[vec3,"reflected"],[vec2,"p"],[f32,"depth"],[f32,"fresnel"],[f32,"ripple"],[f32,"sunlit"])} {
  ${local(vec3)} blue=mix(${vec3}(.22,.48,.39),${vec3}(.035,.24,.29),depth);
  ${local(f32)} fleck=smoothstep(.53,.75,ripple)*smoothstep(.52,.76,noise(p*${vec2}(.82,2.65)))*sunlit;
  return mix(blue*(.62+.38*sunlit),reflected,.13+.55*fresnel)+fleck*${vec3}(.65,.73,.53);
}`;
  }

  // Shortest rotation from vertical to an instance's up vector, after yaw.
  // This lets independently spinning parts share the same tilted axis.
  function tiltShader(wgsl) {
    const {f32,vec2,vec3,fn,local}=shaderSyntax(wgsl);
    return `
${fn(vec3,"tiltObject",[vec3,"p"],[vec2,"tilt"])} {
  if(dot(tilt,tilt)==0.){return p;}
  ${local(f32)} up=sqrt(max(0.,1.-dot(tilt,tilt)));
  ${local(f32)} d=dot(p.xz,tilt);
  ${local(vec2)} xz=p.xz+tilt*(p.y-d/(1.+up));
  return ${vec3}(xz.x,p.y*up-d,xz.y);
}`;
  }

  // ASTRA 63: the high bits identify sprung body, driver and four wheel hubs.
  // World, shadow and motion-vector passes use the same articulation.
  function kartRig(wgsl) {
    const {f32,vec3,vec4,fn,local}=shaderSyntax(wgsl);
    return `
${fn(vec3,"kartRig",[vec3,"p"],[f32,"part"],[vec4,"pose"],[vec4,"spins"],[vec4,"travel"],[f32,"lift"],[f32,"point"])} {
  if(part>=3.){
    ${local(wgsl?"i32":"int")} wheel=${wgsl?"i32":"int"}(part-3.);
    ${local(f32)} right=2.*step(.5,fract(part*.5+.5))-1.;
    ${local(f32)} rear=step(4.5,part);
    ${local(vec3)} hub=${vec3}(right*.93,.34,rear*2.1-1.05)*point;
    ${local(vec3)} q=p-hub;
    ${local(f32)} spin=pose.z+spins[wheel];
    ${local(f32)} y=q.y*cos(spin)+q.z*sin(spin)+travel[wheel]*point;
    ${local(f32)} z=q.z*cos(spin)-q.y*sin(spin);
    ${local(f32)} tangent=tan(pose.w);
    ${local(f32)} turn=atan(tangent/(1.-right*.93*tangent/2.1))*(1.-rear);
    return hub+${vec3}(q.x*cos(turn)-z*sin(turn),y,q.x*sin(turn)+z*cos(turn));
  }
  ${local(f32)} lean=pose.y*(1.-2.6*step(1.5,part));
  ${local(f32)} base=.34*point;
  ${local(f32)} x=p.x*cos(lean)-(p.y-base)*sin(lean);
  ${local(f32)} y=p.x*sin(lean)+(p.y-base)*cos(lean);
  return ${vec3}(x,base+y*cos(pose.x)-p.z*sin(pose.x)+lift*point,y*sin(pose.x)+p.z*cos(pose.x));
}`;
  }

  function racingSurface(wgsl) {
    const {f32,vec2,vec3,vec4,fn,local}=shaderSyntax(wgsl);
    return `
${fn(vec3,"raceRoad",[vec2,"p"],[vec2,"lane"],[vec4,"car"],[f32,"fine"],[f32,"wet"],[f32,"light"],[f32,"facing"])} {
  ${local(f32)} x=lane.x*2.-1.;
  ${local(f32)} s=lane.y*1000.;
  ${local(f32)} grit=(noise(p*38.)-.5)*fine;
  ${local(f32)} wear=noise(p*.63)+.15*noise(p*6.);
  ${local(f32)} groove=1.-smoothstep(.025,.125,abs(abs(x+.025*sin(s*.2))-.31));
  ${local(f32)} seal=1.-smoothstep(.002,.011,abs(fract(s*.076+noise(p*.91)*.04)-.5));
  ${local(f32)} cracks=1.-smoothstep(.002,.018,abs(noise(p*.55)+grit*.085-.43));
  ${local(f32)} pool=smoothstep(.41,.72,wear+grit*.25);
  ${local(vec3)} tar=${vec3}(.085,.091,.107)*(1.+grit*.79-.24*groove-.25*seal-.36*cracks*fine+.12*wear);
  ${local(f32)} stripe=1.-smoothstep(.005,.015,abs(abs(x)-.75));
  ${local(f32)} lamps=pow(max(0.,cos(s*.393+grit*.22)),6.);
  ${local(f32)} smear=pow(max(.0,1.-abs(abs(x)-.68+grit*.15)),6.);
  ${local(vec3)} neon=mix(${vec3}(.012,.41,.74),${vec3}(.79,.035,.23),smoothstep(-.24,.24,x));
  ${local(f32)} fresnel=pow(1.-clamp(facing,0.,1.),3.);
  ${local(vec2)} d=p-car.xy;
  ${local(vec2)} axis=${vec2}(cos(car.z),sin(car.z));
  ${local(vec2)} localXZ=${vec2}(dot(d,axis),dot(d,${vec2}(-axis.y,axis.x)));
  ${local(f32)} shade=1.-smoothstep(.64,1.46,length(localXZ*${vec2}(.87,.56)));
  ${local(f32)} tire=1.-smoothstep(.14,.49,length((abs(localXZ)-${vec2}(.93,1.05))*${vec2}(1.25,.81)));
  ${local(f32)} contact=1.-car.w*max(shade*.86,tire*.97);
  return contact*((tar*(1.-.68*wet)+stripe*${vec3}(.22,.215,.196))*light
    +${vec3}(.15,.17,.22)*fresnel*(.22+pool)*(.45+wet)
    +wet*neon*smear*(.038+.38*lamps)*(.28+pool+grit*.45));
}
${fn(vec3,"kartFinish",[vec3,"base"],[vec3,"ray"],[f32,"nv"],[f32,"wet"])} {
  ${local(f32)} edge=pow(1.-clamp(nv,0.,1.),4.);
  ${local(f32)} strip=pow(max(0.,1.-abs(ray.y-.25)),32.);
  ${local(vec3)} rim=mix(${vec3}(1.,.72,.4),${vec3}(.21,.78,1.),wet);
  return base+rim*((.17+.28*edge)*strip+.16*edge);
}`;
  }

  function gearShader(wgsl){
    const {f32,vec3,fn,local}=shaderSyntax(wgsl);
    return `
${fn("bool","isSpinner",[f32,"material"])} {
  return floor(material)==${Lake3D.Mesh.expoGear}. || material==${Lake3D.Mesh.tailRotor}.;
}
${fn(vec3,"spinPart",[vec3,"p"],[f32,"material"],[f32,"timeS"],[f32,"point"])} {
  if(material==${Lake3D.Mesh.tailRotor}.){
    ${local(vec3)} hub=${vec3}(${Lake3D.Mesh.tailHub})*point;
    ${local(vec3)} q=p-hub;
    ${local(f32)} phase=timeS*36.;
    return hub+${vec3}(q.x,q.y*cos(phase)-q.z*sin(phase),q.y*sin(phase)+q.z*cos(phase));
  }
  ${local(f32)} angle=(material-${Lake3D.Mesh.expoGear}.5)*timeS;
  ${local(f32)} c=cos(angle);
  ${local(f32)} s=sin(angle);
  return ${vec3}(c*p.x-s*p.y,s*p.x+c*p.y,p.z);
}
`;
  }

  // The wing roots lie on the local X axis. Keep the body rigid and let
  // each side fold about its own shoulder, with long glides between beats.
  function wingShader(wgsl){
    const {f32,vec3,fn,local}=shaderSyntax(wgsl);
    return `
${fn("bool","isWing",[f32,"id"])} {
  return id>=${Lake3D.Mesh.birdWing}. && id<=${Lake3D.Mesh.neonWing}.;
}
${fn(f32,"stroke",[f32,"span"],[f32,"id"],[vec3,"origin"],[f32,"timeS"])} {
  ${local(f32)} seed=origin.x*.28+origin.z*.18;
  if(id==${Lake3D.Mesh.birdWing}.){
    ${local(f32)} beat=smoothstep(-.3,.64,sin(timeS*1.24+seed));
    return sign(span)*(.17+(.05+.57*beat)*sin(timeS*13.6+seed));
  }
  return sign(span)*(.58+.69*sin(timeS*30.+seed));
}
${fn(vec3,"foldWing",[vec3,"p"],[f32,"angle"])} {
  ${local(f32)} c=cos(angle);
  ${local(f32)} s=sin(angle);
  return ${vec3}(p.x,c*p.y+s*p.z,c*p.z-s*p.y);
}
`;
  }

  function steamShader(wgsl){
    const {f32,vec3,fn,local}=shaderSyntax(wgsl);
    return `
${fn(vec3,"steamDrift",[vec3,"data"],[f32,"time"])} {
  ${local(f32)} phase=data.r*6.283185-time*1.6;
  ${local(f32)} rise=data.g;
  return ${vec3}(rise*.65*sin(phase),.32*sin(phase+.72),rise*.57*cos(phase))*(.35+rise);
}
`;
  }

  function koiMotionShader(wgsl){
    const {f32,vec3,fn,local}=shaderSyntax(wgsl);
    return `
${fn(vec3,"koiDrift",[f32,"along"],[f32,"time"])} {
  ${local(f32)} tail=1.-along;
  return ${vec3}(.32*sin(time*.41),.19*sin(time*.83),(.10+1.16*tail*tail)*sin(time*1.82-along*4.2));
}`;
  }

  function harborShader(wgsl) {
    const {f32,vec2,vec3,vec4,fn,local}=shaderSyntax(wgsl);
    const variable=wgsl?"var":vec3;
    return `
${fn(f32,"harborAt",[vec2,"p"],[vec4,"bounds"])} {
  ${local(f32)} west=p.x-bounds.x-max(0.,bounds.y+60.-p.y);
  return districtAt(p,bounds)*smoothstep(0.,15.,west);
}
${fn(vec3,"harborSky",[vec3,"ray"],[vec3,"sun"],[f32,"dusk"],[f32,"timeS"],["bool","clouds"])} {
  ${local(f32)} h=max(ray.y,0.);
  ${local(f32)} alignment=max(dot(ray,sun),0.);
  ${local(vec3)} haze=${vec3}(.69,.88,.98)+pow(alignment,6.)*${vec3}(.62,.34,.09);
  ${variable} skyLight=mix(haze,${vec3}(.025,.225,.52),1.-exp(-5.4*h));
  skyLight+=${vec3}(1.,.84,.58)*(.52*pow(alignment,34.)+10.*smoothstep(.99973,.99994,alignment));
  if(clouds && h>.004){
    // A low bank of sunlit cumulus below thin, faster wisps.
    ${local(vec2)} plume=ray.xz/(h+.34)*${vec2}(3.7,4.1)+${vec2}(9.5-timeS*.021,6.7);
    ${local(f32)} wisp=noise(plume*${vec2}(.57,2.5)-${vec2}(timeS*.012,0.));
    skyLight=mix(skyLight,${vec3}(.96,1.16,1.34),.21*smoothstep(.53,.87,wisp)*smoothstep(.1,.6,h));
    ${local(vec2)} q=plume+noise(plume*1.48)*${vec2}(.48,.67)+noise(plume*5.1)*${vec2}(.11,.24);
    ${local(f32)} coarse=noise(q*.82)*.56+noise(q*1.83)*.24;
    ${local(f32)} density=coarse+.11*noise(q*4.42)+.06*noise(q*10.1)+.03*noise(q*23.4);
    ${local(f32)} cover=smoothstep(.46,.625,density)*smoothstep(.004,.13,h)*(1.-smoothstep(.53,.91,h));
    ${local(f32)} edge=coarse-.56*noise(q*.82+sun.xz*.24)-.24*noise(q*1.83+sun.xz*.49);
    ${local(f32)} glow=smoothstep(-.09,.11,edge+.14*(.58-density)+.06*alignment);
    ${local(vec3)} cloud=mix(${vec3}(.49,.64,.81),${vec3}(1.94,1.89,1.72),glow);
    skyLight=mix(skyLight,cloud,cover);
  }
  return skyLight*mix(${vec3}(1.),${vec3}(.46,.35,.38),dusk);
}
${fn(f32,"harborSun",[vec2,"p"],[f32,"timeS"])} {
  ${local(vec2)} q=p*${vec2}(.012,.017)-${vec2}(timeS*.012,0.);
  return .76+.24*smoothstep(.24,.69,noise(q)+.15*noise(q*2.4));
}
${fn(vec3,"harborFinish",[vec3,"lit"],[vec3,"n"],[vec3,"viewDir"],[vec2,"uv"],[f32,"exposure"],[f32,"dusk"],[wgsl?"i32":"int","material"])} {
  // Keep the renderer's cast shadows and reflections. Warm the sun-facing
  // stone and add the blue bounce from the lake on the shaded elevations.
  ${local(f32)} light=smoothstep(.02,.64,exposure);
  ${local(vec3)} grade=mix(${vec3}(.82,1.02,1.16),${vec3}(1.18,1.07,.97),light);
  ${variable} finish=lit*grade+${vec3}(.004,.011,.014)*(1.-light);
  if(material==8 || material==24){
    ${local(f32)} skyBand=smoothstep(-.3,.58,reflect(-viewDir,n).y);
    ${local(f32)} bay=hash(floor(uv/${vec2}(1.7,3.15)));
    ${local(vec3)} glass=mix(${vec3}(.014,.021,.030),${vec3}(.070,.145,.205),skyBand)*(.65+.48*bay);
    finish=lit*${vec3}(.46,.53,.61)+glass*(.52+.32*light);
    if(material==24){finish+=${vec3}(.005,.026,.032);}
  }
  if(material==25){finish=lit*${vec3}(1.06,1.11,1.15)+${vec3}(.024,.045,.060);}
  if(material==18){finish=lit*${vec3}(.74,1.1,1.53);}
  return mix(finish,lit,dusk*.72);
}
${fn(vec3,"harborWater",[vec3,"reflection"],[vec2,"p"],[f32,"depth"],[f32,"fresnel"],[f32,"ripple"],[f32,"glint"],[f32,"sunlit"],[f32,"foot"],[f32,"timeS"],[f32,"dusk"])} {
  ${local(f32)} swell=noise(p*.065+${vec2}(timeS*.021,0.));
  ${local(vec2)} wind=${vec2}(p.x*.80+p.y*.6,p.y*.8-p.x*.6);
  ${local(f32)} detail=1.-smoothstep(.16,1.3,foot);
  ${local(f32)} chop=noise(wind*${vec2}(4.9,1.81)+${vec2}(timeS*.79,swell*2.));
  ${local(vec3)} lagoon=mix(${vec3}(.053,.267,.228),${vec3}(.016,.115,.132),depth);
  ${local(f32)} wave=.76+.42*swell+.15*ripple+detail*(chop-.5)*.40;
  ${local(vec3)} body=lagoon*wave*mix(.54,1.,sunlit)*(1.-.63*dusk);
  ${local(f32)} flecks=smoothstep(.88,1.04,chop+.13*ripple)*detail;
  ${local(vec3)} shine=${vec3}(1.8,1.65,1.32)*(glint*(.24+fresnel*2.)+.096*flecks)*sunlit*(1.-.85*dusk);
  return mix(body*harborSun(p,timeS),reflection,.041+.86*fresnel)+shine;
}`;
  }

  // Shaders load before Campus. Resolve the actual bridge axes and moorings once
  // when the backend compiles its water pass, without a per-frame object buffer.
  function waterDetailShader(wgsl) {
    const {f32,vec2,vec3,fn,local}=shaderSyntax(wgsl);
    const number=n=>n.toFixed(6);
    const point=xy=>vec2+"("+xy.map(number).join(",")+")";
    const areas=[];
    function near(center,axis,radius,body){
      areas.push(`
  if(inWaterDisc(p-${point(center)},${number(radius*radius)})){
    ${local(vec2)} offset=p-${point(center)};
    ${local(vec2)} axis=${point(axis)};
    ${local(vec2)} uv=${vec2}(dot(offset,axis),dot(offset,${vec2}(-axis.y,axis.x)));
    ${body}
  }`);
    }
    if(typeof Campus!=="undefined" && Campus.mapPoint){
      if(typeof HarborCircuit!=="undefined" && HarborCircuit.moorings.length){
        // Reject the whole marina before testing individual hulls.
        const boats=HarborCircuit.moorings.map(([x,z,yaw,size])=>({p:Campus.mapPoint([x,z]),yaw,size,r:5*size+4}));
        const lo=[0,1].map(i=>Math.min(...boats.map(b=>b.p[i]-b.r)));
        const hi=[0,1].map(i=>Math.max(...boats.map(b=>b.p[i]+b.r)));
        areas.push(`
  if(p.x>${number(lo[0])} && p.x<${number(hi[0])} && p.y>${number(lo[1])} && p.y<${number(hi[1])}){`);
        for(const {p,yaw,size,r} of boats){
          near(p,[Math.cos(yaw),Math.sin(yaw)],r,
            `return hullRipples(lake,uv,${number(size)},0.,timeS,detail,day);`);
        }
        areas.push("\n  }");
      }
      if(typeof InkTown!=="undefined"){
        const {point,axis}=InkTown.mooring;
        near(Campus.mapPoint(point),axis,8,"return hullRipples(lake,uv,1.,1.,timeS,detail,day);");
      }
      for(const {kind,start,end,axis,width,run} of Campus.bridges||[]){
        const center=start.map((n,i)=>(n+end[i])*.5);
        if(kind==="avenue"){
          near(center,axis,run*.5+8,`return mix(lake,moonLight(lake,uv,${number(run*.5)},tilt,foot,timeS),detail);`);
        }
        if(kind==="stone"){
          // Four pairs of feet span the three arches between 24.7% and 87.1% of the deck.
          near(center,axis,run*.5,`${local(f32)} stepM=${number(.208*run)};
    ${local(f32)} along=uv.x+${number(.253*run)};
    ${local(vec2)} pier=${vec2}(along-clamp(floor(along/stepM+.5),0.,3.)*stepM,abs(uv.y)-${number(width*.5+.1)});
    return contactWater(lake,length(pier)-.35,pier,0.,timeS,detail,day);`);
        }
      }
    }
    return `
${fn("bool","inWaterDisc",[vec2,"offset"],[f32,"radiusSquared"])} {
  return dot(offset,offset)<radiusSquared;
}
${fn(vec3,"contactWater",[vec3,"base"],[f32,"gap"],[vec2,"uv"],[f32,"ink"],[f32,"timeS"],[f32,"detail"],[f32,"day"])} {
  if(gap>=3.6){return base;}
  // A tight waterline stays legible even when reflections are disabled.
  ${local(f32)} edge=1.-smoothstep(0.,.65,gap);
  ${local(f32)} phase=gap*5.7-timeS*2.5+.41*sin(uv.x*1.7+uv.y*2.8-timeS);
  ${local(f32)} broken=.50+.50*sin(dot(uv,${vec2}(2.17,.83))+timeS*1.45);
  ${local(f32)} ring=smoothstep(.58,.99,cos(phase))*smoothstep(.11,.39,gap)
    *(1.-smoothstep(.36,3.6,gap))*broken*detail;
  ${local(vec3)} tint=mix(${vec3}(.31,.55,.58),${vec3}(-.19,-.15,-.11),ink);
  return base*(1.-.37*edge*detail)+tint*ring*(.35+.65*day);
}
${fn(vec3,"hullRipples",[vec3,"base"],[vec2,"uv"],[f32,"size"],[f32,"ink"],[f32,"timeS"],[f32,"detail"],[f32,"day"])} {
  ${local(vec2)} hull=uv/size;
  ${local(f32)} along=clamp(hull.x,mix(-2.8,-2.12,ink),mix(3.8,2.12,ink));
  ${local(f32)} beam=mix(1.05-.56*smoothstep(1.5,4.,along),.58-.23*smoothstep(.6,2.3,abs(along)),ink);
  ${local(f32)} gap=(length(hull-${vec2}(along,0.))-beam)*size;
  return contactWater(base,gap,uv,ink,timeS,detail,day);
}
${fn(vec3,"moonLight",[vec3,"lake"],[vec2,"uv"],[f32,"halfSpan"],[vec2,"tilt"],[f32,"foot"],[f32,"timeS"])} {
  // The bridge's light grid rides the wave normals and dissolves into open water.
  ${local(vec2)} bent=uv+tilt*1.95;
  ${local(f32)} fade=(1.-smoothstep(.60,.96,abs(uv.x)/halfSpan))*(1.-smoothstep(10.,24.,abs(uv.y)));
  ${local(vec2)} grid=abs(fract(bent*.20+.50)-.50)*5.;
  ${local(f32)} line=1.-smoothstep(.02,.08+foot*.46,min(grid.x,grid.y));
  ${local(f32)} pulse=.5+.5*cos(bent.x*.28-timeS*1.6);
  ${local(f32)} arc=1.-smoothstep(.1,1.7,abs(abs(bent.y)-7.6));
  return lake+${vec3}(.013,.52,.68)*fade*(.24+.76*pulse)*
    (.31*arc+line*min(1.,.12/max(.01,foot)));
}
${fn(vec3,"parkWater",[vec3,"base"],[vec2,"p"],[vec2,"tilt"],[f32,"shore"],[f32,"foot"],[f32,"timeS"],[f32,"day"],[f32,"spring"])} {
  if(foot>=1.5){return base;}
  ${local(f32)} detail=1.-smoothstep(.33,1.5,foot);
  ${wgsl?"var":vec3} shallows=base;
  if(shore<7.){
    // Refracted sunlight crosses the shallows in two moving wave trains.
    ${local(vec2)} uv=p+tilt*.93;
    ${local(f32)} lens=abs(sin(uv.x*3.3+uv.y*1.6+timeS*.85)+.77*sin(uv.y*4.1-uv.x*.6-timeS*.61));
    ${local(f32)} caustic=(1.-smoothstep(.015,.15,lens))*(1.-smoothstep(.04,.39,foot));
    ${local(f32)} shelf=1.-smoothstep(.75,7.,shore);
    ${local(f32)} waterline=1.-smoothstep(.38,1.95,shore);
    shallows=base*(1.-.27*waterline)+${vec3}(.046,.137,.109)*shelf*day*(.31+.69*caustic);
    if(spring>0. && foot<.16){
      ${local(vec2)} drift=p*1.7+${vec2}(.092,.04)*timeS+tilt;
      ${local(f32)} seed=hash(floor(drift));
      ${local(vec2)} petal=fract(drift)-.5+.4*(fract(seed*${vec2}(8.4,6.1))-.5);
      ${local(f32)} pink=1.-smoothstep(.060,.115,length(petal*${vec2}(1.,1.85)));
      shallows=mix(shallows,${vec3}(1.4,.57,.72),pink*smoothstep(.49,.77,seed)*shelf*spring*(1.-smoothstep(.045,.16,foot)));
    }
  }
  // Facets facing the wind catch a brief sky highlight between the longer ripples.
  ${local(f32)} sparkle=smoothstep(.104,.154,dot(tilt,${vec2}(.82,.57)));
  ${local(vec3)} lake=mix(base,shallows+${vec3}(.48,.57,.53)*day*sparkle,detail);${areas.join("")}
  return lake;
}`;
  }

  // Share district masks and lighting between WebGPU and WebGL.
  function districtShader(wgsl) {
    const {f32,vec2,vec3,fn,local}=shaderSyntax(wgsl);
    return `
${washBoundsShader(wgsl)}
${harborShader(wgsl)}
${fn(vec3,"launchPlate",[vec2,"uv"],[f32,"detail"],[f32,"alloy"])} {
  // Mill sheets, bead-blasted edges, and a second scale of rain streaks.
  ${local(vec2)} panel=uv/${vec2}(4.2,2.1);
  ${local(vec2)} edge=abs(fract(panel+.5)-.5);
  ${local(f32)} joint=min(edge.x*2.,edge.y);
  ${local(f32)} seam=(1.-smoothstep(.001,.012,joint))*detail;
  ${local(f32)} lip=(1.-smoothstep(.011,.023,joint))*detail-seam;
  ${local(f32)} streak=noise(uv*${vec2}(2.7,.26));
  ${local(f32)} brushedGrain=noise(uv*${vec2}(24.,86.));
  ${local(f32)} dry=noise(uv*.165);
  ${local(f32)} mottle=.77+.28*dry+.13*hash(floor(panel))+.17*(streak+brushedGrain-1.)*detail;
  return ${vec3}(mottle*(1.-.61*seam)+.23*lip,
    .5+.22*dry-.23*alloy-.15*lip, .21+.51*alloy-.08*dry);
}
${fn(vec3,"launchSky",[vec3,"ray"],[vec3,"sun"],[f32,"timeS"])} {
  ${local(f32)} h=max(0.,ray.y);
  ${local(vec2)} uv=ray.xz/(.08+h)*1.48+${vec2}(.009,.003)*timeS;
  ${local(f32)} base=noise(uv)+.56*noise(uv*2.17)+.28*noise(uv*4.92);
  ${local(f32)} vapour=base+.15*noise(uv*11.3)+.076*noise(uv*24.7)+.031*noise(uv*51.8);
  ${local(f32)} glow=pow(max(.0,dot(ray,sun)),7.);
  ${local(vec3)} air=mix(${vec3}(.72,.75,.76),${vec3}(.027,.098,.21),1.-exp(-4.*h));
  ${local(vec3)} cloud=mix(${vec3}(.47,.53,.62),${vec3}(1.78,1.63,1.47),
    smoothstep(.57,1.32,vapour+.43*glow));
  return mix(air,cloud,smoothstep(.7,1.27,vapour)*smoothstep(.015,.26,h))+
    ${vec3}(.82,.56,.32)*glow;
}
${fn(vec3,"frontlineLight",[vec2,"p"],[wgsl?"vec4f":"vec4","bounds"],[f32,"sunlit"],[f32,"dusk"],[f32,"upward"],[wgsl?"i32":"int","material"])} {
  // Taper the east edge along the avenue towards Moon Bridge.
  ${local(f32)} approach=bounds.z-p.x-.44*max(0.,p.y-bounds.w+125.);
  ${local(f32)} weight=districtAt(p,bounds)*smoothstep(0.,12.,approach);
  if(weight<=0.){return ${vec3}(1.);}
  ${local(vec3)} shade=${vec3}(.60,.70,.81);
  ${local(vec3)} sun=${vec3}(1.42,.98,.62);
  ${wgsl?"var":"vec3"} finish=mix(shade,sun,smoothstep(.06,.54,sunlit));
  if(upward>.7 && (material==3 || material==6 || material==17)){
    // Broad weathering remains legible on the roofs and concrete even from the bridge.
    ${local(f32)} weather=.74+.26*noise(p*.22)+.13*noise(p*.89);
    finish*=${vec3}(.60,.66,.71)*weather;
  }
  return mix(${vec3}(1.),finish,weight*(1.-.64*dusk));
}
${fn(vec3,"signSpill",[vec3,"p"],[vec3,"viewDir"],[vec3,"lamp"],[vec3,"color"],[f32,"wet"])} {
  ${local(vec2)} delta=p.xz-lamp.xz;
  ${local(f32)} h=max(.0,lamp.y-p.y);
  ${local(vec2)} reflected=delta-viewDir.xz*h/max(.19,abs(viewDir.y));
  return color*(2.8/(13.+dot(delta,delta))+.95*wet/(1.+dot(reflected,reflected)*.19));
}
${fn(vec3,"entranceLight",[vec3,"p"],[vec3,"viewDir"],[f32,"upward"],[f32,"value"],[f32,"quality"])} {
  // Work in the same scene units as the lamp geometry. Restrict wet mirror streaks
  // to the street, leaving the stair treads lit by the warm ceiling strips.
  if(p.y>10. || abs(p.x-stationDoor.x)>34. || abs(p.z-stationDoor.y)>34.){return ${vec3}(0.);}
  ${local(f32)} floorFace=smoothstep(.47,.93,upward);
  ${local(f32)} diffuse=.32+.68*min(1.,1.6*value);
  ${local(vec2)} hall=stationHall(p.xz);
  ${local(f32)} side=abs(hall.x);
  if(side<5.6 && hall.y> -9. && hall.y<30.){
    ${local(f32)} width=1.-smoothstep(5.15,5.6,side);
    ${local(f32)} door=1.-smoothstep(2.,7.,abs(hall.y+1.));
    ${local(f32)} lamps=smoothstep(-1.,3.,hall.y)*(1.-smoothstep(23.,30.,hall.y));
    ${local(f32)} pool=.55+.45*cos((hall.y-3.)*1.04);
    ${local(f32)} rail=abs(side-2.03);
    ${local(f32)} jamb=1./(1.+3.7*rail*rail+.50*hall.y*hall.y);
    ${local(f32)} ceiling=max(0.,p.y-8.);
    ${local(f32)} strip=1./(1.+.52*(side-4.52)*(side-4.52));
    ${local(vec3)} warm=${vec3}(.28,.156,.075)*lamps*(.14+.33*floorFace+.23*pool+strip*(.50+.20*ceiling));
    ${local(vec3)} cyan=${vec3}(.012,.28,.34)*(jamb+.27*door+.095*lamps*floorFace);
    ${local(f32)} falloff=width*(1.-smoothstep(9.55,10.,p.y));
    ${wgsl?"var":"vec3"} fill=(warm+cyan)*diffuse;
    if(hall.y<0. && floorFace>0. && quality>.5){
      ${local(f32)} wet=.22+.78*smoothstep(.26,.76,noise(hall*${vec2}(2.4,5.7)));
      ${local(vec3)} spill=signSpill(p,viewDir,stationLamp,${vec3}(.014,.135,.165),wet);
      fill+=spill*floorFace*smoothstep(0.,1.,-hall.y)*(1.-smoothstep(6.,9.,-hall.y));
    }
    return fill*falloff;
  }
  return ${vec3}(0.);
}
${fn(vec3,"shelterTint",[f32,"visibleSky"],[f32,"upward"],[f32,"weight"])} {
  // Broad, cool shade under tree belts, porticos and eaves. The daylight field
  // already contains roof and canopy horizons, including on the lowest tier.
  ${local(f32)} cover=weight*(1.-smoothstep(.07,.94,visibleSky))*smoothstep(.45,.94,upward);
  return mix(${vec3}(1.),${vec3}(.62,.72,.83),cover);
}
${fn(vec3,"cyberSurface",[vec3,"base"],[vec2,"uv"],[vec3,"world"],[vec3,"viewDir"],[vec3,"surfaceN"],[f32,"light"],[f32,"detail"],[wgsl?"i32":"int","material"],[f32,"quality"])} {
  ${local(f32)} upward=surfaceN.y;
  ${local(f32)} value=dot(base,${vec3}(.21,.72,.07));
  ${local(f32)} patina=noise(uv*${vec2}(.63,.26));
  if(material==28 || material==29){
    // C1 gantry and passenger car. Two local pools of light complement the
    // cool sky and the pink reflections of the surrounding neon facades.
    ${local(vec3)} rel=world-${vec3}(67.08,6.23,153.08);
    ${local(vec3)} lampDir=${vec3}(1.16,2.56,-4.06)-rel;
    ${local(f32)} d2=dot(lampDir,lampDir);
    ${local(f32)} lampFalloff=(.22+.78*max(0.,dot(surfaceN,lampDir)/sqrt(d2+.01)))/(1.+d2*.65);
    ${local(vec2)} ringDelta=${vec2}(length(rel.xz)-6.2,rel.y-6.2);
    ${local(f32)} ringLight=1./(1.+3.*dot(ringDelta,ringDelta));
    ${local(vec3)} r=reflect(-viewDir,surfaceN);
    ${local(f32)} rim=pow(1.-min(1.,abs(dot(surfaceN,viewDir))),3.);
    ${local(f32)} sky=.14+.86*smoothstep(-.18,.74,r.y);
    ${local(f32)} line=pow(max(0.,1.-abs(r.y-.32)*3.),8.);
    ${local(f32)} alloy=1.-.74*step(28.5,${wgsl?"f32":"float"}(material));
    ${local(f32)} scuff=noise(uv*${vec2}(13.,71.))-.5;
    ${local(vec3)} sheen=${vec3}(.10,.18,.28)*sky+${vec3}(.44,.61,.76)*line;
    ${local(vec3)} bounce=${vec3}(1.55,.57,.115)*lampFalloff+${vec3}(.043,.35,.40)*ringLight;
    ${local(vec3)} ambient=${vec3}(.63,.71,.82)*(.78+.41*light+.21*upward);
    ${local(vec3)} plate=base*(ambient+bounce)*(.78+.33*patina+.17*scuff*detail);
    return plate+(sheen*(.17+rim)+bounce*.15)*alloy*(.36+value+.17*scuff*detail);
  }
  if(material==6 && upward>.9 && abs(world.y-6.265)<.03){
    ${local(f32)} radius=length(world.xz-${vec2}(67.08,153.08));
    if(radius<9.0){
      ${local(f32)} wet=.28+.72*noise(uv*${vec2}(2.2,17.));
      ${local(vec3)} gate=signSpill(world,viewDir,${vec3}(68.45,9.31,148.27),${vec3}(.64,.27,.078),wet);
      ${local(vec3)} foot=${vec3}(.007,.12,.15)*exp(-2.3*abs(radius-5.4))*wet;
      return (gate+foot)*(1.-smoothstep(7.,9.,radius))+base*.031+${vec3}(.008,.014,.02);
    }
  }
  ${local(f32)} highStreet=smoothstep(97.,114.,world.x)*(1.-smoothstep(248.,262.,world.x))*(1.-smoothstep(8.0,11.5,abs(world.z-154.8)));
  ${local(vec3)} metal=(base*.039+${vec3}(.014,.024,.036)*(.28+value))*(.35+.85*light)*(.72+.52*patina);
  if(material==4 || material==8){
    ${local(vec2)} cell=uv/${vec2}(1.8,3.25);
    ${local(f32)} bay=hash(floor(cell));
    ${local(vec2)} pane=fract(cell);
    ${local(vec3)} glazing=mix(${vec3}(.005,.014,.024),${vec3}(.026,.068,.084),patina)*(.62+.52*pane.y);
    ${local(vec3)} lit=mix(${vec3}(.29,.48,.52),${vec3}(1.15,.48,.16),smoothstep(.78,.96,bay));
    ${local(f32)} jamb=smoothstep(.02,.095,min(pane.x,1.-pane.x))*smoothstep(.015,.085,min(pane.y,1.-pane.y));
    ${local(f32)} interior=.23+.77*pane.y*pane.y;
    ${local(f32)} blinds=.71+.29*smoothstep(.22,.74,fract(cell.y*6.))*detail;
    ${local(f32)} shop=(1.-smoothstep(8.,11.,world.y))*(.40+.60*jamb);
    return glazing+lit*jamb*blinds*interior*smoothstep(.64,.82,bay)+shop*lit*(.07+.15*blinds);
  }
  if(upward>.65 && world.y<10. && (material!=1 || highStreet>.02) && material!=5 && material!=22){
    if(quality<.5){return metal*.71+${vec3}(.004,.009,.014);}
    if(quality<1.5){
      ${local(f32)} pool=max(0.,1.-abs(world.z-154.8)/11.)*(.5+.5*cos(world.x*.39));
      return metal*.71+highStreet*pool*${vec3}(.018,.040,.056);
    }
    ${local(f32)} grit=noise(world.xz*${vec2}(.8,3.7));
    ${local(f32)} wet=.26+.74*smoothstep(.28,.68,noise(world.xz*.37));
    // The quay lamps follow the 16-plan-unit spacing in CyberDistrict.waterfront.
    ${local(f32)} lampX=98.04+13.76*clamp(round((world.x-98.04)/13.76),0.,11.);
    // Lamp positions are the C1, C2, C3 and C5 street fronts in campus metres.
    ${local(vec3)} lamps=signSpill(world,viewDir,${vec3}(75.,15.,161.),${vec3}(.91,.034,.32),wet)
      +signSpill(world,viewDir,${vec3}(126.,15.,161.),${vec3}(.025,.56,.74),wet)
      +signSpill(world,viewDir,${vec3}(198.,14.,175.),${vec3}(.96,.30,.056),wet)
      +signSpill(world,viewDir,${vec3}(135.,15.,123.),${vec3}(.17,.59,.61),wet)
      +signSpill(world,viewDir,${vec3}(lampX,5.6,92.83),${vec3}(.72,.32,.12),wet);
    ${local(vec3)} pavement=metal*.71+lamps*(.36+.89*grit)+${vec3}(.009,.020,.032)*wet;
    if(highStreet<.01){return pavement;}
    // Reflect the opposite storefront in the wet street. Broken patches of
    // standing water catch the artwork while the high points stay rough.
    ${local(f32)} wall=mix(146.6,163.2,step(viewDir.z,0.));
    ${local(f32)} travel=(world.z-wall)/(sign(viewDir.z)*max(.08,abs(viewDir.z))+.0001);
    ${local(f32)} projected=world.x-viewDir.x*travel;
    ${local(f32)} storey=world.y+viewDir.y*travel-5.;
    ${local(f32)} strip=fract(projected/15.8+.12*(grit-.5));
    ${local(f32)} screen=smoothstep(.02,.12,strip)*(1.-smoothstep(.65,.84,strip))*smoothstep(.0,2.,storey)*(1.-smoothstep(13.,18.,storey));
    if(travel<0. || screen<=0.){return pavement;}
    ${local(vec2)} uvSign=${vec2}((floor(fract(floor(projected/15.8)*.382+.21)*6.)+clamp(strip/.84,.01,.99))/6.,mix(.992,.415,clamp(storey/16.+.06*grit,0.,1.)));
    ${local(vec2)} smear=${vec2}(.003,.033+.04*grit);
    ${local(vec3)} reflected=.5*(${wgsl?"textureSampleLevel(cityAtlas,linearSampler,uvSign-smear,0.)":"textureLod(cityAtlas,uvSign-smear,0.)"}.rgb
      +${wgsl?"textureSampleLevel(cityAtlas,linearSampler,uvSign+smear,0.)":"textureLod(cityAtlas,uvSign+smear,0.)"}.rgb);
    ${local(f32)} puddles=smoothstep(.34,.69,grit)*smoothstep(.28,.57,noise(world.xz*${vec2}(.28,.83)));
    return pavement+pow(reflected,${vec3}(1.9))*highStreet*screen*wet*puddles*.48;
  }
  if(material==1 || material==5 || material==22){return base*${vec3}(.037,.058,.095)*(.37+.54*light);}
  if(material==18){return metal+${vec3}(.007,.025,.038)*(.48+.52*light);}
  return metal;
}
${fn(vec3,"cyberPoster",[vec3,"tint"],[f32,"time"])} {
  // The panorama occupies the first 415 rows of the 1536 x 1024 atlas.
  ${local(vec2)} st=clamp(tint.xy,${vec2}(.006),${vec2}(.994));
  ${local(vec2)} uv=${vec2}((round(tint.z*5.)+st.x)/6.,mix(.407,.998,st.y));
  ${local(vec3)} ink=${wgsl?"textureSampleLevel(cityAtlas,linearSampler,uv,0.)":"textureLod(cityAtlas,uv,0.)"}.rgb;
  return pow(ink,${vec3}(2.2))*(1.58+.17*smoothstep(.97,1.,fract(st.y-time*.073)));
}
${fn(vec3,"koiLight",[vec3,"uv"],[f32,"facing"],[f32,"height"],[f32,"time"])} {
  ${local(f32)} rim=pow(1.-clamp(abs(facing),0.,1.),2.6);
  ${local(f32)} scan=.73+.27*cos(height*21.-time*3.4);
  if(uv.z>.9){return ${vec3}(1.6,1.05,.40);}
  if(uv.z>.3){
    ${local(f32)} ray=pow(.5+.5*cos(uv.y*74.),5.);
    return (${vec3}(.012,.14,.22)+${vec3}(.11,.83,.88)*ray+${vec3}(.15,.31,.43)*rim)*scan;
  }
  ${local(f32)} a=uv.y*6.2831853;
  ${local(vec2)} skin=${vec2}(uv.x*8.8+.7*sin(a),2.75*cos(a)+1.90*sin(a));
  ${local(f32)} mark=smoothstep(.49,.58,noise(skin)*.74+.26*sin(a));
  ${local(vec3)} pigment=mix(${vec3}(.035,.33,.41),${vec3}(.81,.18,.28),mark);
  ${local(vec2)} scale=fract(uv.xy*${vec2}(34.,20.)+${vec2}(.5*step(.5,fract(uv.y*10.)),0.))-.5;
  ${local(f32)} glint=(1.-smoothstep(.026,.12,abs(length(scale)-.40)))*.12*(1.-smoothstep(.75,.87,uv.x));
  return (pigment*(.45+.60*rim)+${vec3}(.09,.49,.55)*glint+${vec3}(.46,1.12,1.17)*rim)*scan;
}
${fn(vec3,"cyberWater",[vec3,"reflected"],[vec2,"p"],[f32,"depth"],[f32,"foot"],[f32,"fresnel"],[f32,"time"])} {
  ${local(f32)} band=noise(p*${vec2}(.19,.045));
  ${local(f32)} crest=noise(p*${vec2}(.62,2.5)+${vec2}(0.,time*.38));
  ${local(vec3)} neon=mix(${vec3}(.035,.56,.65),${vec3}(.68,.028,.35),smoothstep(.39,.62,noise(p*.095)));
  ${local(vec3)} body=mix(${vec3}(.015,.065,.078),${vec3}(.009,.030,.047),depth);
  ${local(f32)} detail=1.-smoothstep(.45,1.55,foot);
  ${local(vec3)} lake=body*.39+reflected*(.19+.68*fresnel)+neon*.16*smoothstep(.54,.81,band)*smoothstep(.43,.77,crest)*detail;
  if(foot>=.21){return lake;}
  // Keep each expanding rain ring inside its own jittered cell.
  ${local(vec2)} uv=p*.83;
  ${local(f32)} seed=hash(floor(uv));
  ${local(vec2)} hit=fract(uv)-.5+.46*(fract(seed*${vec2}(5.81,17.11))-.5);
  ${local(f32)} t=fract(time*(.76+.48*seed)+seed);
  ${local(f32)} ring=1.-smoothstep(.008,.023+.16*foot,abs(length(hit)-t*.29));
  ${local(f32)} fade=smoothstep(0.,.10,t)*(1.-smoothstep(.19,.82,t))*(1.-smoothstep(.024,.21,foot));
  return lake+(${vec3}(.017,.032,.04)+neon*.065)*ring*fade;
}
${fn(vec3,"cyberSky",[vec3,"ray"],[f32,"eyeY"])} {
  ${local(f32)} altitude=ray.y+clamp((eyeY-7.)/850.,0.,.32);
  ${local(f32)} az=fract(${wgsl?'atan2':'atan'}(ray.z,ray.x+.000001)/6.2831853+.5)*112.;
  ${local(f32)} tower=hash(${vec2}(floor(az),4.));
  ${local(f32)} x=fract(az);
  ${local(f32)} roof=.025+.135*tower+.042*step(.77,tower)*step(.26,x)*step(x,.76);
  ${local(f32)} facade=(1.-smoothstep(roof-.001,roof+.001,altitude))*step(.055,x)*step(x,.95);
  ${local(vec3)} haze=mix(${vec3}(.12,.19,.255),${vec3}(.018,.031,.074),smoothstep(-.03,.61,altitude));
  ${local(f32)} windows=step(.72,hash(${vec2}(floor(az*8.),floor(altitude*270.))))*step(.62,fract(altitude*270.))*step(.44,fract(az*8.));
  return mix(haze,${vec3}(.048,.078,.112)+${vec3}(.080,.12,.12)*windows,facade*.74*smoothstep(-.035,.064,altitude));
}`;
  }

  // B's pigment follows the masonry, timber grain and roof ribs in world space.
  function inkShader(wgsl) {
    const {f32,vec2,vec3,fn,local}=shaderSyntax(wgsl);
    return `
${fn(vec3,"inkSurface",[vec3,"base"],[vec2,"uv"],[f32,"light"],[f32,"detail"],[wgsl?"i32":"int","material"])} {
  ${local(f32)} pool=.66*noise(uv*.47)+.34*noise(uv*1.46);
  ${local(f32)} dry=smoothstep(.46,.59,pool);
  ${local(f32)} wash=(.80+.34*pool+.09*dry)*(.48+.52*light);
  ${local(f32)} value=dot(base,${vec3}(.24,.65,.11));
  ${local(vec3)} ink=${vec3}(.023,.033,.034);
  ${local(vec3)} paper=${vec3}(1.28,1.19,1.01);
  if(material==5 || material==22 || material==1){
    ${local(f32)} leaf=smoothstep(.24,.67,value+.20*(pool-.5));
    ${local(vec3)} green=mix(${vec3}(.045,.13,.098),${vec3}(.42,.54,.20),leaf);
    if(material==1){return mix(green,paper,.24+.25*pool)*wash;}
    return mix(ink,green,.28+.72*smoothstep(.21,.77,.65*pool+.35*light))*wash;
  }
  if(material==10 || material==17 || material==18 || material==20){
    ${local(f32)} clay=smoothstep(.10,.32,base.r-base.g);
    ${local(vec3)} tile=mix(${vec3}(.14,.184,.205),${vec3}(.73,.30,.177),clay);
    ${local(f32)} rib=smoothstep(.43,.94,cos(uv.x*9.+.48*pool))*detail;
    return mix(ink,tile,smoothstep(.11,.56,value))*wash*(1.-.34*rib);
  }
  if(material==4 || material==8 || material==24){
    return mix(ink,${vec3}(.26,.375,.39),.23+.29*dry+.23*light)*wash;
  }
  if(material==13 || material==21){
    ${local(f32)} fibre=noise(uv*${vec2}(.55,7.));
    return mix(${vec3}(.077,.048,.034),${vec3}(.98,.56,.28),smoothstep(.18,.79,value)*(.73+.27*fibre))*wash;
  }
  ${local(f32)} warm=smoothstep(.045,.25,base.r-base.g);
  ${local(f32)} earth=smoothstep(.045,.19,base.g-base.b);
  ${local(vec3)} brick=mix(${vec3}(.76,.282,.205),${vec3}(1.03,.55,.27),earth);
  ${local(vec3)} pigment=mix(paper,brick,warm);
  return mix(ink,pigment,smoothstep(.10,.80,value))*wash;
}
${fn(vec3,"inkWater",[vec3,"reflected"],[vec2,"p"],[f32,"depth"],[f32,"detail"],[f32,"time"])} {
  ${local(vec2)} flow=${vec2}(dot(p,${vec2}(.65,.76)),dot(p,${vec2}(-.76,.65)));
  ${local(f32)} tide=.56*noise(p*.077)+.44*noise(flow*${vec2}(.14,.58));
  ${local(vec2)} uv=flow/${vec2}(3.8,1.05)+${vec2}(.19*sin(flow.y),.23*sin(flow.x*.32+time*.28)+.47*tide);
  ${local(f32)} seed=hash(floor(uv));
  ${local(vec2)} mark=fract(uv)-${vec2}(.49,.3+.38*seed);
  ${local(f32)} value=clamp(dot(reflected,${vec3}(.24,.65,.11)),0.,1.);
  ${local(f32)} deposit=.30+.31*smoothstep(.26,.78,tide)+.30*(1.-value);
  ${local(vec3)} jade=mix(${vec3}(.99,1.13,1.01),${vec3}(.085,.31,.285),deposit*(.87+.13*depth));
  ${local(f32)} ripple=(1.-smoothstep(.04,.13,abs(mark.y+.33*mark.x*mark.x)))
    *(1.-smoothstep(.09,.44,abs(mark.x)))*smoothstep(.47,.72,seed);
  return jade*(.78+.22*value-.25*ripple*detail);
}
${fn(vec3,"inkSky",[vec3,"ray"],[f32,"dusk"])} {
  // Sample the horizontal direction on a circle so the ridges meet at every bearing.
  ${local(vec2)} az=ray.xz/max(.001,length(ray.xz));
  ${local(f32)} farRidge=.04+.18*noise(az*4.5)+.034*noise(az*14.)+.008*noise(az*58.);
  ${local(f32)} nearRidge=.014+.11*noise(az*6.2+8.)+.023*noise(az*21.)+.012*noise(az*49.);
  ${local(f32)} farInk=(1.-smoothstep(farRidge-.009,farRidge+.009,ray.y))*smoothstep(-.04,farRidge,ray.y);
  ${local(f32)} nearInk=(1.-smoothstep(nearRidge-.005,nearRidge+.005,ray.y))*smoothstep(-.034,nearRidge,ray.y);
  ${local(vec2)} slope=az*43.+ray.y*${vec2}(36.,-74.);
  ${local(f32)} textureWash=.60*noise(slope)+.40*noise(slope*2.6);
  ${local(f32)} brush=smoothstep(.38,.60,textureWash);
  ${local(vec3)} paper=${vec3}(1.68,1.56,1.32);
  return mix(paper,${vec3}(.12,.15,.13),.48*farInk+.60*nearInk*(.40+.60*brush))*(1.-.62*dusk);
}`;
  }

  // Atmospheric perspective beyond the neon-lit blocks, after tone mapping.
  function cyberFinishShader(wgsl) {
    const {f32,vec2,vec3,vec4,fn,local}=shaderSyntax(wgsl);
    return `
${fn(vec3,"cyberFinish",[vec3,"color"],[vec3,"ray"],[f32,"z"],[vec3,"eye"],[vec4,"bounds"],[f32,"strength"],[f32,"time"],[f32,"quality"])} {
  ${local(f32)} horiz=max(.0001,length(ray.xz));
  ${local(f32)} rangeM=z*horiz;
  if(quality<1.5 && rangeM<=34.){return color;}
  ${local(f32)} localBlock=districtAt(eye.xz+ray.xz*z,bounds);
  if(quality<1.5 && localBlock>=1.){return color;}
  ${local(f32)} v=.351-.85*(ray.y/horiz+eye.y/440.);
  // The street-level skyline is a panorama. Fade it out before it folds over the ground.
  ${local(f32)} farCity=smoothstep(102.,228.,rangeM)*(1.-localBlock)*(1.-smoothstep(.363,.455,v))*(1.-smoothstep(34.,125.,eye.y));
  ${local(f32)} exterior=(1.-localBlock)*smoothstep(34.,140.,rangeM);
  ${wgsl?"var night":"vec3 night"}=mix(color,color*${vec3}(.13,.21,.30)+${vec3}(.011,.019,.033),exterior);
  night*=1.+smoothstep(65.,260.,eye.y)*.62*exterior;
  night=mix(night,${vec3}(.091,.15,.21),smoothstep(45.,180.,eye.y)*smoothstep(230.,700.,rangeM));
  if(quality<1.5 && farCity<=0.){return mix(color,night,strength);}
  ${local(f32)} angle=${wgsl?"atan2":"atan"}(ray.z,ray.x+.000001);
  if(farCity>0.){
    ${local(f32)} u=1.-abs(2.*fract(angle*.15915494+.40)-1.);
    ${local(vec2)} uv=${vec2}(clamp(u,.001,.999),clamp(v,.002,.402));
    ${local(vec3)} art=${wgsl?"textureSampleLevel(cityAtlas,linearSampler,uv,0.)":"textureLod(cityAtlas,uv,0.)"}.rgb;
    ${local(vec3)} sky=mix(art*${vec3}(.83,.87,.93),${vec3}(.041,.069,.105),smoothstep(.0,.19,max(-v,v-.400)));
    night=mix(night,sky,farCity);
  }
  if(quality<1.5){return mix(color,night,strength);}
  ${local(vec2)} rainUV=${vec2}(angle*106.+ray.y*9.,ray.y/horiz*29.+time*4.9);
  ${local(vec2)} cell=floor(rainUV);
  ${local(f32)} seed=fract(sin(dot(cell,${vec2}(23.41,71.13)))*4375.17);
  ${local(vec2)} drop=fract(rainUV);
  ${local(f32)} streak=(1.-smoothstep(.012,.088,abs(drop.x-seed)))*smoothstep(.58,.95,drop.y)*step(.78,seed);
  ${local(vec2)} hall=stationHall(eye.xz);
  ${local(f32)} shelter=(1.-smoothstep(4.9,5.3,abs(hall.x)))*smoothstep(-1.8,.3,hall.y)
    *(1.-smoothstep(32.,34.,hall.y))*(1.-smoothstep(9.45,9.85,eye.y));
  return mix(color,night+${vec3}(.07,.096,.12)*streak*(1.-shelter),strength);
}`;
  }

  function transitionFinishShader(wgsl) {
    const {f32,vec2,vec3,fn,local}=shaderSyntax(wgsl);
    return `
// B's paper horizon and C's rain-lit city meet at dusk. Keep bright windows visible.
${fn(vec3,"twilightSky",[vec3,"color"],[vec3,"scroll"],[vec3,"city"],[vec3,"ray"],[f32,"inkWeight"],[f32,"cityWeight"])} {
  // Both weights are positive here. A third district can occupy the rest of the sky.
  ${local(f32)} coverage=inkWeight+cityWeight;
  ${local(f32)} nightWeight=cityWeight/coverage;
  ${local(f32)} fogBand=4.*nightWeight*(1.-nightWeight);
  ${local(f32)} altitude=ray.y/max(length(ray.xz),.01);
  ${local(f32)} upper=smoothstep(.065,.51,altitude);
  ${local(vec3)} horizonColor=mix(${vec3}(.96,.64,.47),${vec3}(.56,.37,.57),nightWeight);
  ${local(vec3)} skyTop=mix(${vec3}(.32,.50,.76),${vec3}(.05,.10,.36),nightWeight);
  ${local(vec3)} tint=mix(horizonColor,skyTop,upper);
  ${local(f32)} gleam=smoothstep(.34,.83,max(max(city.r,city.g),city.b));
  ${local(f32)} haze=fogBand*(.60+.17*upper-.34*gleam);
  return mix(color,mix(mix(scroll,city,nightWeight),tint,haze),min(1.,coverage));
}
${fn(vec3,"springFinish",[vec3,"color"],[vec2,"bend"],[vec3,"w"],[f32,"z"],[f32,"strength"])} {
  ${local(f32)} convex=max(0.,bend.x)+max(0.,bend.y);
  ${local(f32)} concave=max(0.,-bend.x)+max(0.,-bend.y);
  ${local(f32)} sens=${style.sensitivity};${local(f32)} crease=${style.crease};
  ${local(f32)} stroke=max(smoothstep(sens*.32,sens,convex),smoothstep(crease,crease*3.4,concave)*${style.creaseAmount});
  if(stroke<=0.){return color;}
  ${local(f32)} pressure=.73+.13*sin(dot(w,${vec3}(.62,.45,.34))+.7*sin(w.z*1.4));
  ${local(vec3)} ink=mix(pow(${vec3}(${style.ink}),${vec3}(1./2.2)),color*.62,.24);
  return mix(color,min(color,ink),stroke*pressure*strength*(1.-smoothstep(${style.fade[0]}.0,${style.fade[1]}.0,z)));
}`;
  }

  function inkFinishShader(wgsl) {
    const {f32,vec2,vec3,vec4,fn,local}=shaderSyntax(wgsl);
    return `
${fn(vec3,"inkFinish",[vec3,"color"],[vec2,"bend"],[vec3,"ray"],[f32,"z"],[vec3,"eye"],[vec4,"bounds"],[f32,"strength"],[f32,"dusk"],[f32,"outsideGarden"])} {
  ${local(vec2)} hit=eye.xz+ray.xz*z;
  ${local(f32)} localWash=districtAt(hit,bounds);
  ${local(f32)} horizonDistance=z*length(ray.xz);
  ${local(f32)} mist=smoothstep(175.,390.,horizonDistance);
  // The last visible bank can be much closer than the painted hills. Bring the
  // scroll in before the spherical sight cut turns it into a white silhouette.
  // Keep A's nearby garden in its own pigments when looking north from B.
  ${local(f32)} rangeFade=smoothstep(.68,.95,z*length(ray)/${wgsl?"f.sightFar":"farClip"});
  ${local(f32)} beyond=max(rangeFade,outsideGarden*max(smoothstep(255.,470.,horizonDistance),mist*(1.-localWash)));
  ${local(f32)} pressure=.68+.18*sin(dot(hit,${vec2}(.61,.83))+.85*sin(hit.x*2.));
  ${local(f32)} edge=max(max(bend.x,bend.y),-.45*min(bend.x,bend.y));
  ${local(f32)} stroke=smoothstep(.0009,.012,edge)*pressure;
  ${local(vec3)} paper=${vec3}(.968,.942,.872);
  ${local(vec3)} line=mix(${vec3}(.065,.086,.092),color*.37,.50);
  ${local(vec3)} drawn=mix(color,line,stroke*(.81-.49*mist));
  ${local(vec2)} paperUV=${vec2}(fract(hit.x*.013+eye.y*.007),.022+.12*fract((hit.y+ray.y*z)*.03));
  ${local(vec3)} fibre=${wgsl?"textureSampleLevel(mountains,linearSampler,paperUV,0.)":"textureLod(mountains,paperUV,0.)"}.rgb;
  ${local(vec3)} town=mix(color,mix(drawn,paper,.19*mist)*(.80+.21*fibre),localWash*outsideGarden);
  // Hang the mountain scroll at the distant shoreline. Mirror its two ends at the azimuth seam.
  ${local(f32)} angle=${wgsl?'atan2':'atan'}(ray.z,ray.x+.000001);
  ${local(f32)} u=1.-abs(2.*fract(angle*.159154943+.51)-1.);
  ${local(f32)} v=.84-2.25*(ray.y/max(.001,length(ray.xz))+eye.y/420.);
  ${local(vec2)} uv=${vec2}(u,clamp(v,.005,.995));
  ${local(vec3)} scroll=${wgsl?"textureSampleLevel(mountains,linearSampler,uv,0.)":"textureLod(mountains,uv,0.)"}.rgb;
  ${local(f32)} margin=max(1.-smoothstep(-.04,.16,v),smoothstep(.89,1.05,v));
  ${local(vec3)} landscape=mix(scroll,paper,margin)*(1.-.27*dusk);
  return mix(color,mix(town,landscape,beyond),strength);
}
${transitionFinishShader(wgsl)}`;
  }

  function cloudShader(wgsl) {
    const {f32,vec2,vec3,fn,local}=shaderSyntax(wgsl);
    return `
${fn(f32,"cloudDensity",[vec2,"xz"],[f32,"h"])} {
  ${local(vec2)} p=xz/(h+.17)*${vec2}(1.4,2.1)+${vec2}(16.7,3.1);
  return .54*noise(p)+.27*noise(p*2.07)+.13*noise(p*4.3)+.06*noise(p*9.1);
}
${fn(vec3,"softClouds",[vec3,"skyColor"],[vec3,"ray"],[f32,"h"],[f32,"dusk"])} {
  ${local(f32)} v=cloudDensity(ray.xz,h);
  ${local(vec3)} tint=mix(${vec3}(1.22,1.25,1.26),${vec3}(.44,.35,.34),dusk)*(.83+.23*v);
  return mix(skyColor,tint,smoothstep(.48,.72,v)*smoothstep(.015,.18,h)*.83);
}
${fn(vec3,"expoHorizon",[f32,"dusk"])} {
  return mix(${vec3}(.86,.69,.51),${vec3}(.52,.22,.12),dusk);
}
// Two banks of sunlit steam. Sampling the same field a little higher gives each
// billow a bright upper lip and a cooler, shadowed underside.
${fn(f32,"expoVapour",[vec2,"p"])} {
  ${local(f32)} billow=1.-abs(noise(p)*2.-1.);
  return .55*noise(p*.55)+.22*billow+.16*noise(p*2.35)+.07*noise(p*5.8);
}
${fn(vec3,"expoSky",[vec3,"ray"],[f32,"height"],[f32,"timeS"],[f32,"dusk"])} {
  ${local(f32)} h=max(0.,ray.y+clamp((height-12.)*.00165,0.,.29));
  ${local(vec2)} p=ray.xz/(h+.28)*${vec2}(3.45,4.6)+${vec2}(timeS*.022,5.7);
  ${local(f32)} density=expoVapour(p);
  ${local(f32)} slope=expoVapour(p-${vec2}(.17,.095))-density;
  ${local(f32)} bank=smoothstep(.415,.60,density+.008*(1.-h));
  ${local(f32)} rim=smoothstep(.32,.47,density)*(1.-smoothstep(.47,.58,density));
  ${local(vec3)} clear=mix(expoHorizon(dusk),${vec3}(.043,.22,.28)*(1.-.62*dusk),1.-exp(-4.1*h));
  ${local(vec3)} cloud=mix(${vec3}(.34,.33,.34),${vec3}(1.54,1.23,.86),smoothstep(-.19,.12,slope+.51-density));
  ${local(vec3)} light=cloud+${vec3}(.45,.30,.13)*rim;
  return mix(clear,light*mix(${vec3}(1.),${vec3}(.55,.35,.27),dusk),bank*smoothstep(0.,.11,h));
}
${fn(vec3,"frontlineHaze",[vec3,"ray"],[vec3,"sun"],[f32,"dusk"])} {
  ${local(f32)} west=pow(max(0.,dot(ray,sun)),3.);
  return mix(${vec3}(.50,.59,.68),${vec3}(1.18,.82,.49),west)*mix(1.,.42,dusk);
}
${fn(vec3,"frontlineClouds",[vec3,"skyColor"],[vec3,"ray"],[vec3,"sun"],[f32,"dusk"],[f32,"timeS"])} {
  if(ray.y<=.006){return skyColor;}
  // Project a continuous cloud deck across the hemisphere. Stretch along the wind
  // and fade at the horizon before the most distant bands become subpixel.
  ${local(vec2)} wind=${vec2}(.94,.342);
  ${local(vec2)} across=${vec2}(-wind.y,wind.x);
  ${local(vec2)} plane=ray.xz/(ray.y+.14);
  ${local(vec2)} p=${vec2}(dot(plane,wind)*1.35-timeS*.009,dot(plane,across)*3.6)+${vec2}(7.3,18.4);
  ${local(f32)} curl=noise(p*.56);
  ${local(vec2)} q=p+${vec2}(.34,1.05)*curl;
  ${local(f32)} sheet=noise(q)*.58+noise(q*2.13)*.28+noise(q*5.07)*.14;
  ${local(f32)} cover=smoothstep(.34,.62,sheet)*smoothstep(.006,.12,ray.y);
  ${local(f32)} lit=smoothstep(.12,.96,dot(ray,sun));
  ${local(f32)} hem=(1.-smoothstep(.43,.63,sheet))*(.24+.76*lit);
  ${local(vec3)} underside=mix(${vec3}(.32,.39,.48),${vec3}(.16,.19,.25),smoothstep(.45,.78,sheet));
  ${local(vec3)} rim=mix(${vec3}(.85,.87,.90),${vec3}(1.60,1.09,.59),lit);
  ${local(vec3)} cloud=mix(underside,rim,hem)*mix(${vec3}(1.),${vec3}(.54,.44,.46),dusk);
  return mix(skyColor,cloud,cover*.93);
}
${fn(vec3,"cloudFace",[vec3,"normal"],[f32,"dusk"])} {
  ${local(vec3)} bottom=${vec3}(.83,.91,1.03);
  ${local(vec3)} top=${vec3}(1.40,1.42,1.45);
  ${local(vec3)} side=mix(${vec3}(.91,.99,1.10),${vec3}(1.23,1.28,1.33),.50+.30*normal.x+.20*normal.z);
  ${local(vec3)} light=mix(mix(side,bottom,step(.5,-normal.y)),top,step(.5,normal.y));
  return light*mix(${vec3}(1.),${vec3}(.46,.38,.35),dusk);
}`;
  }
  // The CPU already split the available light between districts. Use the
  // same base for each contribution so a second blend can't erase the first.
  function horizonShader(wgsl){
    const {f32,vec3,fn,local}=shaderSyntax(wgsl);
    const u=wgsl?"f.":"",sun=wgsl?"f.sun.xyz":"sun",dusk=wgsl?"f.cam.forward.w":"dusk";
    return `
${fn(vec3,"horizon",[vec3,"ray"])} {
  ${local(f32)} warm=pow(max(0.,dot(ray,${sun})),5.);
  ${local(vec3)} base=mix(${vec3}(.49,.66,.86)+warm*${vec3}(.58,.23,.02),${vec3}(.25,.27,.35)+warm*${vec3}(.9,.31,.075),${dusk});
  return base+(frontlineHaze(ray,${sun},${dusk})-base)*${u}frontlineView
    +(mix(${vec3}(${style.sky[0]}),${vec3}(.46,.48,.62),.36)-base)*${u}spring
    +(${vec3}(.095,.14,.19)-base)*${u}cyberView
    +(${vec3}(1.68,1.56,1.32)*(1.-.62*${dusk})-base)*${u}inkView
    +(expoHorizon(${dusk})-base)*${u}expoView;
}`;
  }

  function blendSkyShader(wgsl){
    const {vec3,fn}=shaderSyntax(wgsl);
    const u=wgsl?"f.":"",sun=wgsl?"f.sun.xyz":"sun",dusk=wgsl?"f.cam.forward.w":"dusk";
    const height=wgsl?"f.cam.eye.y":"eye.y",time=wgsl?"f.settings.x":"time";
    return `
${fn(vec3,"blendSky",[vec3,"base"],[vec3,"ray"],["bool","clouds"])} {
  ${wgsl?"var":vec3} light=base;
  if(${u}spring>0.){light+=(springSky(ray,clouds)-base)*${u}spring;}
  if(${u}cyberView>0.){light+=(cyberSky(ray,${height})-base)*${u}cyberView;}
  if(clouds && ${u}inkView>0.){light+=(inkSky(ray,${dusk})-base)*${u}inkView;}
  if(${u}harborView>0.){light+=(harborSky(ray,${sun},${dusk},${time},clouds)-base)*${u}harborView;}
  if(clouds && ${u}expoView>0.){light+=(expoSky(ray,${height},${time},${dusk})-base)*${u}expoView;}
  return light;
}`;
  }
  // Use a fourth root on the sun axis to resolve the tiny solar disc. Row 64
  // lies on the horizon, with room below it for the elevated spring skyline.
  function reflectionSkyShader(wgsl){
    const {f32,vec2,vec3,fn,local}=shaderSyntax(wgsl);
    const {width,height}=LakeRender.reflectionSky;
    const sun=wgsl?"f.sun.xyz":"sun";
    return `
${fn(vec3,"skyTableColor",[vec2,"pixel"])} {
  ${local(vec2)} p=(pixel-.5)/${vec2}(256.,128.);
  ${local(f32)} h=p.y-.5;
  ${local(f32)} alignment=1.-p.x*p.x*p.x*p.x;
  // sky(..., false) only needs ray.y and dot(ray, sun) in supported zones.
  return sky(${vec3}((alignment-h*${sun}.y)/${sun}.x,h,0.),false);
}
${wgsl?"@group(0) @binding(14) var skyTable:texture_2d<f32>;":"uniform highp sampler2D skyTable;"}
${fn(vec3,"cachedSky",[vec3,"ray"])} {
  ${local(f32)} u=sqrt(sqrt(1.-clamp(dot(ray,${sun}),0.,1.)));
  ${local(vec2)} uv=${vec2}(u*256.+.5,ray.y*128.+64.5)/${vec2}(${width}.,${height}.);
  return ${wgsl?"textureSampleLevel(skyTable,linearSampler,uv,0.).rgb":"unpackLight(textureLod(skyTable,uv,0.))"};
}`;
  }
  const common=`
struct View {
  eye:vec4f, right:vec4f, up:vec4f, forward:vec4f, screen:vec4f,
}
struct Frame {
  hillGarden:vec4f, expoView:f32, sightFar:f32, launchZ:f32,
  cam:View, prev:View, sun:vec4f, lightRight:vec4f, lightUp:vec3f, cyberDetail:f32,
  extent:vec3f, harborView:f32, nearCenter:vec4f, settings:vec4f, probe:vec4f,
  flagPulse:f32, farClip:f32, plaqueScale:f32, spring:f32,
  cyberBounds:vec4f, pixelClouds:f32, cyberView:f32, inkView:f32, frontlineView:f32, inkBounds:vec4f, frontlineBounds:vec4f,
  harbor:vec4f, race:vec4f, kart:vec4f, oldKart:vec4f, oldLift:f32, raceCar:vec4f,
  wheelSpin:vec4f, oldWheelSpin:vec4f, wheelTravel:vec4f, oldWheelTravel:vec4f,
}
@group(0) @binding(0) var<uniform> f:Frame;
@group(0) @binding(10) var cityAtlas:texture_2d<f32>;
fn uvOf(clip:vec4f)->vec2f { return clip.xy/max(.0001,clip.w)*vec2f(.5,-.5)+.5; }
fn project(p:vec3f,c:View)->vec4f {
  let d=p-c.eye.xyz;
  let z=dot(d,c.forward.xyz);
  let xy=vec2f(dot(d,c.right.xyz)*c.right.w,dot(d,c.up.xyz)*c.up.w);
  let n=c.eye.w;let far=f.farClip;
  return vec4f(xy+z*c.screen.zw,(z-n)*far/(far-n),z);
}
fn clipLight(p:vec3f,center:vec3f,extent:vec3f)->vec4f {
  let d=p-center;
  return vec4f(dot(d,f.lightRight.xyz)/extent.x,dot(d,f.lightUp.xyz)/extent.y,
    .5-.5*dot(d,f.sun.xyz)/extent.z,1.);
}
fn nearExtent()->vec3f {return vec3f(f.nearCenter.ww,f.extent.z);}
fn hash(p:vec2f)->f32 {
  var v=fract(vec3f(p.xyx)*vec3f(.1031,.1030,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
fn noise(p:vec2f)->f32 {
  let i=floor(p);var t=fract(p);t=t*t*(3.-2.*t);
  return mix(mix(hash(i),hash(i+vec2f(1,0)),t.x),mix(hash(i+vec2f(0,1)),hash(i+1.),t.x),t.y);
}
${districtShader(true)}
${inkShader(true)}
${cloudShader(true)}
${horizonShader(true)}
${style.horizonWGSL}
fn springSky(ray:vec3f,clouds:bool)->vec3f {
  let h=ray.y+clamp((f.cam.eye.y-18.)/1050.,0.,.28);let t=clamp(h*1.15+.02,0.,1.);
  var c=mix(vec3f(${style.sky[0]}),vec3f(${style.sky[1]}),smoothstep(0.,.27,t));
  c=mix(c,vec3f(${style.sky[2]}),smoothstep(.23,.86,t));
  if(clouds && h<.42){c=festivalHorizon(c,atan2(ray.z,ray.x),h,0.);}
  return c;
}
${blendSkyShader(true)}
fn sky(ray:vec3f,clouds:bool)->vec3f {
  if(f.race.x>1.5){
    return mix(vec3f(.057,.052,.145),vec3f(.003,.008,.047),smoothstep(0.,.54,ray.y));
  }
  if(f.spring>=1.){return springSky(ray,clouds);}
  if(f.cyberView>=1.){return cyberSky(ray,f.cam.eye.y);}
  if(clouds && f.inkView>=1.){return inkSky(ray,f.cam.forward.w);}
  if(clouds && f.expoView>=1.){return expoSky(ray,f.cam.eye.y,f.settings.x,f.cam.forward.w);}
  let h=max(ray.y,0.);let dusk=f.cam.forward.w;
  if(f.harborView>=1.){return harborSky(ray,f.sun.xyz,dusk,f.settings.x,clouds);}
  let zenith=mix(vec3f(.055,.165,.36),vec3f(.06,.093,.19),dusk);
  var c=mix(horizon(ray),mix(zenith,vec3f(.12,.21,.32)*(1.-.66*dusk),f.frontlineView),1.-exp(-3.5*h));
  if(clouds && f.pixelClouds<1. && f.frontlineView<1.){c=mix(c,softClouds(c,ray,h,dusk),(1.-f.pixelClouds)*(1.-f.frontlineView));}
  if(clouds && f.cam.eye.z>f.launchZ){
    c=mix(c,launchSky(ray,f.sun.xyz,f.settings.x)*(1.-.66*dusk),smoothstep(0.,180.,f.cam.eye.z-f.launchZ));
  }
  if(f.race.x>.5){
    let glow=pow(max(0.,dot(ray,normalize(vec3f(f.sun.x,.18,f.sun.z)))),18.);
    let band=1.-smoothstep(.04,.59,h);
    c=mix(c*vec3f(.63,.65,.94),vec3f(1.46,.52,.16)*(.32+c.r),band*.73);
    c+=glow*vec3f(2.15,.94,.27);
  }
  let alignment=max(0.,dot(ray,f.sun.xyz));
  c+=mix(vec3f(1.,.81,.54),vec3f(1.,.57,.29),dusk)*(pow(alignment,28.)*.38+smoothstep(.99974,.99993,alignment)*11.);
  if(clouds && f.frontlineView>0.){c=mix(c,frontlineClouds(c,ray,f.sun.xyz,dusk,f.settings.x),f.frontlineView);}
  return blendSky(c,ray,clouds);
}
fn lightColor()->vec3f{
  if(f.race.x>1.5){return vec3f(.21,.28,.68);}
  if(f.race.x>.5){return vec3f(2.05,1.16,.56);}
  return mix(vec3f(1.92,1.57,1.19),vec3f(.48,.29,.19),f.cam.forward.w);
}
fn fogAmount(distance:f32,p:vec3f)->f32{
  let height=p.y;
  let density=mix(1.,.16,smoothstep(80.,500.,f.cam.eye.y));
  let mist=1.-exp(-(max(distance-18.,0.)*(.00012+.00028*exp(-max(height,0.)/24.-max(f.cam.eye.y,0.)/65.))+max(distance-360.,0.)*.00072)*density);
  let warmMist=max(mist,.17*f.expoView*smoothstep(155.,495.,distance));
  let haze=max(warmMist,.35*f.spring*smoothstep(140.,530.,distance));
  if(p.z>=f.launchZ || f.sightFar>=${LakeRender.defaultFar.toFixed(1)}){return haze;}
  return max(haze,smoothstep(f.sightFar*.78,f.sightFar,distance));
}
fn waveNormal(p:vec2f,t:f32,foot:f32)->vec3f {
  let d=vec2f(.82,.57);let e=vec2f(-.36,.933);
  let phase=dot(p,d)*.71+t*.72+sin(dot(p,e)*.17-t*.25)*1.4+noise(p*.16)*3.4;
  let coarse=(cos(phase)*d*.044+cos(dot(p,e)*1.17-t*.85)*e*.027)*(1.-smoothstep(.45,2.6,foot));
  if(f.settings.y<=0.){return normalize(vec3f(-coarse.x,1.,-coarse.y));}
  let fine=(d*cos(dot(p,d)*4.7+t*1.91+sin(phase))* .021+e*cos(dot(p,e)*6.9-t*2.4)*.014)*(1.-smoothstep(.09,.59,foot));
  return normalize(vec3f(-coarse.x-fine.x,1.,-coarse.y-fine.y));
}
fn schlick(c:f32)->f32{return pow(1.-clamp(c,0.,1.),5.);}
fn tone(c:vec3f)->vec3f {
  let x=max(c,vec3f(0.))*.78;
  let mapped=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),vec3f(0.),vec3f(1.));
  return select(1.055*pow(mapped,vec3f(1./2.4))-.055,12.92*mapped,mapped<=vec3f(.0031308));
}
struct Screen {@builtin(position) pos:vec4f,@location(0) uv:vec2f}
@vertex fn screen(@builtin(vertex_index) i:u32)->Screen{
  let p=vec2f(f32((i<<1u)&2u),f32(i&2u));
  return Screen(vec4f(p*vec2f(2.,-2.)+vec2f(-1.,1.),1.,1.),p);
}
`;
  function sceneShader(cached){
    return common+`
@group(0) @binding(1) var farMap:texture_depth_2d;
@group(0) @binding(2) var nearMap:texture_depth_2d;
@group(0) @binding(3) var shadowSampler:sampler_comparison;
@group(0) @binding(4) var lakeMirror:texture_2d<f32>;
@group(0) @binding(5) var linearSampler:sampler;
@group(0) @binding(6) var districtProbe:texture_cube<f32>;
@group(0) @binding(7) var campusLight:texture_3d<f32>;
@group(0) @binding(8) var mirrorDepth:texture_depth_2d;
@group(0) @binding(11) var gardenClouds:texture_2d<f32>;
@group(0) @binding(12) var gardenLeaves:texture_2d<f32>;
@group(0) @binding(13) var gardenBrush:texture_2d<f32>;
${cached ? reflectionSkyShader(true)+`
@fragment fn captureSky(s:Screen)->@location(0) vec4f{return vec4f(skyTableColor(s.pos.xy),1);}
` : ""}
${hillGardenShader(true)}
fn districtCoord(p:vec3f)->vec3f {
  return (p.xzy-vec3f(${LakeDistrictLight.origin}))/vec3f(${LakeDistrictLight.span});
}
fn probeCoord(q:vec3f)->vec3f {let strip=${LakeDistrictLight.stripIndex};return vec3f(${LakeDistrictLight.coordinates});}
fn districtWeight(q:vec3f)->f32 {return ${LakeDistrictLight.weight};}
struct Vertex {
  @builtin(instance_index) instance:u32,
  @location(0) p:vec3f,@location(1) n:vec3f,@location(2) tint:vec4f,
  @location(3) offset:vec4f,@location(4) oldOffset:vec4f,@location(5) tilt:vec4f,
}
struct Surface {
  @builtin(position) pos:vec4f,@location(0) world:vec3f,@location(1) normal:vec3f,
  @location(2) tint:vec4f,@location(3) oldClip:vec4f,
  @location(4) @interpolate(flat) instance:u32,
}
fn rotate(p:vec3f,a:f32)->vec3f{return vec3f(cos(a)*p.x-sin(a)*p.z,p.y,sin(a)*p.x+cos(a)*p.z);}
${style.petalWGSL}
${koiMotionShader(true)}
${steamShader(true)}
${gearShader(true)}
${wingShader(true)}
${tiltShader(true)}
${kartRig(true)}
${racingSurface(true)}
fn worldPoint(v:Vertex)->vec3f{
  var local=select(v.p,v.p*v.oldOffset.xyz,v.tint.w<0.);
  if(v.tint.w>=64.){local=kartRig(local,floor(v.tint.w/64.),f.kart,f.wheelSpin,f.wheelTravel,f.race.w,1.);}
  if(isSpinner(v.tint.w)){local=spinPart(local,v.tint.w,f.settings.x,1.);}
  if(isWing(v.tint.w)){local=foldWing(local,stroke(v.p.z,v.tint.w,v.offset.xyz,f.settings.x));}
  if(v.tint.w==31.){
    local*=clamp(dot(v.offset.xyz-f.cam.eye.xyz,f.cam.forward.xyz)*f.plaqueScale,.72,9.);
  }
  if(v.tint.w==30. && f.flagPulse>=0.){
    local+=v.n*(.052*v.tint.r*sin(v.tint.r*7.-f.settings.x*2.3));
  }
  if(v.tint.w==${Lake3D.Mesh.springPetal}.){
    local+=driftPetal(v.n,v.tint.rgb,f.settings.x,v.p-f.cam.eye.xyz);
  }
  if(v.tint.w==${Lake3D.Mesh.expoSteam}.){local+=steamDrift(v.tint.rgb,f.settings.x);}
  if(v.tint.w==${Lake3D.Mesh.holoKoi}.){local+=koiDrift(v.tint.r,f.settings.x);}
  return tiltObject(rotate(local,v.offset.w),v.tilt.xy)+v.offset.xyz;
}
fn vert(v:Vertex,mirror:f32)->Surface{
  let p=worldPoint(v);
  if(v.tint.w<0.){
    let rgb=u32(v.oldOffset.w);
    let color=vec3f(f32(rgb>>16u),f32((rgb>>8u)&255u),f32(rgb&255u))/255.;
    let id=-1.-v.tint.w;
    let tint=vec4f(select(color,v.tint.rgb,rgb==0u || id==21. || id>=${Lake3D.Mesh.springMatte}.),id);
    return Surface(project(p*vec3f(1,mirror,1),f.cam),p,rotate(v.n/v.oldOffset.xyz,v.offset.w),tint,project(p,f.prev),0u);
  }
  var previousLocal=v.p;
  var normal=v.n;
  var tint=v.tint;
  if(v.tint.w>=64.){
    let part=floor(v.tint.w/64.);
    tint.w-=64.*part;
    previousLocal=kartRig(v.p,part,f.oldKart,f.oldWheelSpin,f.oldWheelTravel,f.oldLift,1.);
    normal=kartRig(v.n,part,f.kart,f.wheelSpin,f.wheelTravel,0.,0.);
  }
  if(isSpinner(v.tint.w)){
    previousLocal=spinPart(v.p,v.tint.w,f.sun.w,1.);
    normal=spinPart(v.n,v.tint.w,f.settings.x,0.);
    tint.w=0.;
  }
  if(v.tint.w==${Lake3D.Mesh.expoSteam}.){previousLocal+=steamDrift(v.tint.rgb,f.sun.w);}
  if(isWing(v.tint.w)){
    previousLocal=foldWing(v.p,stroke(v.p.z,v.tint.w,v.oldOffset.xyz,f.sun.w));
    normal=foldWing(v.n,stroke(v.p.z,v.tint.w,v.offset.xyz,f.settings.x));
    tint.w=select(0.,7.,v.tint.w==${Lake3D.Mesh.neonWing}.);
  }
  if(v.tint.w==${Lake3D.Mesh.holoKoi}.){previousLocal+=koiDrift(v.tint.r,f.sun.w);}
  if(v.tint.w==${Lake3D.Mesh.springPetal}.){
    previousLocal+=driftPetal(v.n,v.tint.rgb,f.sun.w,v.p-f.prev.eye.xyz);
  }
  if(v.tint.w==31.){
    previousLocal*=clamp(dot(v.oldOffset.xyz-f.prev.eye.xyz,f.prev.forward.xyz)*f.plaqueScale,.72,9.);
  }
  let old=tiltObject(rotate(previousLocal,v.oldOffset.w),v.tilt.zw)+v.oldOffset.xyz;
  return Surface(project(p*vec3f(1,mirror,1),f.cam),p,tiltObject(rotate(normal,v.offset.w),v.tilt.xy),tint,project(old,f.prev),v.instance);
}
@vertex fn world(v:Vertex)->Surface{return vert(v,1.);}
@vertex fn mirrored(v:Vertex)->Surface{return vert(v,-1.);}
@vertex fn farDepth(v:Vertex)->@builtin(position) vec4f{return clipLight(worldPoint(v),vec3f(0),f.extent.xyz);}
@vertex fn nearDepth(v:Vertex)->@builtin(position) vec4f{return clipLight(worldPoint(v),f.nearCenter.xyz,nearExtent());}
fn pcf(map:texture_depth_2d,clip:vec4f,n:vec3f,extent:vec3f)->f32 {
  let uv=uvOf(clip);
  if(any(uv<vec2f(.002))||any(uv>vec2f(.998))||clip.z<0.||clip.z>1.){return 1.;}
  let ndl=max(.08,dot(n,f.sun.xyz));
  let texel=1./vec2f(textureDimensions(map));
  let slope=vec2f(dot(n,f.lightRight.xyz),-dot(n,f.lightUp.xyz))*extent.xy/(extent.z*ndl);
  let bias=.000045+dot(abs(slope),texel)*.82;
  var sum=0.;
  for(var j=0u;j<4u;j++){
    let d=(vec2f(f32(j&1u),f32(j>>1u))*2.-1.)*texel*.86;
    sum+=textureSampleCompareLevel(map,shadowSampler,uv+d,clip.z+dot(slope,d)-bias);
  }
  return sum*.25;
}
fn visibility(w:vec3f,n:vec3f)->f32{
  if(dot(n,f.sun.xyz)<=.008){return 1.;}
  let clip=clipLight(w,f.nearCenter.xyz,nearExtent());
  let edge=max(abs(clip.x),abs(clip.y));
  // Only sample both cascades in the blend band.
  if(f.settings.z>=.5 && edge<=.84){return pcf(nearMap,clip,n,nearExtent());}
  let far=pcf(farMap,clipLight(w,vec3f(0),f.extent.xyz),n,f.extent.xyz);
  if(f.settings.z<.5 || edge>=.99){return far;}
  return mix(pcf(nearMap,clip,n,nearExtent()),far,smoothstep(.84,.99,edge));
}
struct Lighting {direct:vec3f,ambient:vec3f}
${style.windowWGSL}
${style.pavingWGSL}
${style.tileWGSL}
${style.blossomWGSL}
fn celPaint(a:vec3f,n:vec3f,shadow:f32)->vec3f {
  let bands=vec3f(${style.bands});let light=.5+.5*dot(n,f.sun.xyz);
  let stepBand=mix(mix(bands.x,bands.y,smoothstep(.32,.35,light)),bands.z,smoothstep(.65,.68,light));
  let band=mix(bands.x,stepBand,shadow);
  return a*(.22+.86*band)*mix(vec3f(.65,.49,.71),vec3f(1.07,.94,.84),band)+vec3f(.030,.022,.038);
}
fn shade(v:Surface,mirror:f32)->Lighting {
  let w=v.world;let id=i32(round(v.tint.a));let eye=f.cam.eye.xyz*vec3f(1,mirror,1);
  let view=normalize(eye-w);var n=v.normal*inverseSqrt(max(dot(v.normal,v.normal),1e-10));
  if(id==${Lake3D.Mesh.hillCrown} || id==${Lake3D.Mesh.hillPetal}){
    let paint=hillPlant(id,v.tint.rgb,n,f.sun.xyz)*mix(1.,.36,f.cam.forward.w);
    let haze=fogAmount(distance(eye,w),w);
    return Lighting(mix(paint*.80,horizon(-view),haze),paint*.20*(1.-haze));
  }
  let festival=id>=${Lake3D.Mesh.springMatte} && id<=${Lake3D.Mesh.springPetal};
  let kartRoad=id==45 || id==46;
  var hill=0.;
  if(f.hillGarden.z>f.hillGarden.x && v.instance==0u && id<30 && id!=7){
    hill=hillGardenAt(w.xz,f.hillGarden);
  }
  let q=districtCoord(w+n*.85);let district=districtWeight(q);
  let paving=id==${Lake3D.Mesh.springPaving} || id==${Lake3D.Mesh.springMatte};
  let ground=f.cyberBounds.w>0. && v.instance==0u && n.y>.45 && (paving || (id<30 && id!=7 && id!=5 && id!=22));
  var field=vec4f(1.,.502,.502,1.);
  if(district>0. && (ground || (!festival && !kartRoad && hill<1.))){
    field=textureSampleLevel(campusLight,linearSampler,probeCoord(q),0.);
  }
  var shelter=vec3f(1.);
  if(ground){shelter=shelterTint(field.r,n.y,district);}
  if(festival){
    let a=pow(clamp(v.tint.rgb,vec3f(.003),vec3f(1.)),vec3f(2.2));var paint:vec3f;
    if(id==${Lake3D.Mesh.springBlossom}){
      let band=mix(${style.blossomBands[0]},1.,smoothstep(-.03,.03,dot(n,f.sun.xyz)));
      paint=a*mix(vec3f(.86,.71,.86),vec3f(1.07,.95,.93),band)*band+vec3f(.065,.029,.051);
      paint=flowerWash(paint,w);
    }else if(id==${Lake3D.Mesh.springPetal}){
      paint=mix(vec3f(1.,.28,.46),vec3f(1.,.83,.81),v.tint.r);
    }else if(id==${Lake3D.Mesh.springTile}){
      paint=celPaint(pow(vec3f(${Lake3D.rgb(SakuraTownArt.pigments.tile)}),vec3f(2.2)),n,visibility(w,n))*tileWash(v.tint.rg);
    }else if(id==${Lake3D.Mesh.springWindow}){
      paint=festivalWindow(v.tint.rg,round(v.tint.b));
    }else if(id==${Lake3D.Mesh.springPaper}){
      paint=a*vec3f(.80,.64,.44)+vec3f(.43,.24,.105);
    }else{
      paint=celPaint(a,n,visibility(w,n));
      if(id==${Lake3D.Mesh.springPaving}){paint*=stoneWash(w.xz);}
      paint*=shelter;
    }
    let haze=fogAmount(distance(eye,w),w);
    return Lighting(mix(paint*.84,horizon(-view),haze),paint*.16*(1.-haze));
  }
  let axis=select(vec3f(1,0,0),normalize(vec3f(-n.z+.00001,0,n.x)),abs(n.y)<.8);
  let uv=vec2f(dot(w,axis),select(w.z,w.y,abs(n.y)<.8));
  let fine=1.-smoothstep(.12,.75,max(length(dpdx(uv)),length(dpdy(uv))));
  if(kartRoad){
    let wet=select(0.,1.,id==46);
    let road=raceRoad(w.xz,v.tint.rg,f.raceCar,fine,wet,.29+.88*visibility(w,n),dot(n,view));
    let haze=fogAmount(distance(eye,w),w);
    return Lighting(mix(road*.76,sky(-view,false),haze),road*.24*(1.-haze));
  }
  var hillPaint=vec3f(0.);
  if(hill>0.){
    let light=mix(-.30,dot(n,f.sun.xyz),visibility(w,n));
    hillPaint=hillGardenPaint(v.tint.rgb,w,uv,n,view,light,fine,f.settings.x,id)*(1.-.65*f.cam.forward.w);
    if(hill>=1.){
      hillPaint*=shelter;
      let haze=fogAmount(distance(eye,w),w);
      return Lighting(mix(hillPaint*.82,horizon(-view),haze),hillPaint*.18*(1.-haze));
    }
  }
  let grain=mix(.5,noise(uv*1.8),fine);
  var a=pow(max(v.tint.rgb,vec3f(.003)),vec3f(2.2));
  var rough=.72;var metal=0.;let glass=id==4||id==8;
  if(id==30){
    let radius=length((v.tint.rg-vec2f(.34,.5))*vec2f(1.55,1.)) / (1.+.32*max(0.,f.flagPulse));
    let line=min(abs(radius-.13),abs(radius-.255));
    let ink=1.-smoothstep(.011,.025+fwidth(radius)*.5,line);
    a=mix(vec3f(.021,.205,.265),vec3f(.88,.82,.66),ink);
    n=faceForward(n,-view,n);rough=.93;
  }
  if(id==15){rough=.42+.18*grain;metal=.55;a*=.92+.12*mix(.5,noise(uv*.65),fine);}
  if(id==16){rough=.24;metal=.48;}
  if(id==47){rough=.185;metal=.29;}
  if(id==48){rough=.38;metal=.33;a*=.75+.32*fract(floor(uv.x*95.)*.5+floor(uv.y*95.)*.5)*fine;}
  if(id==26){rough=.16;}
  if(id==17){rough=.88;a*=.91+.12*mix(.5,noise(uv*.41),fine);}
  if(id==25){
    let cell=vec2f(dot(w.xz,vec2f(.427,-.904)),dot(w.xz,vec2f(.904,.427)))/vec2f(2.2,1.55);
    let fw=max(fwidth(cell),vec2f(.001));let dist=abs(fract(cell+.5)-.5);
    let joint=(1.-smoothstep(vec2f(.004),vec2f(.010)+fw*.5,dist))*min(vec2f(1.),.025/fw);
    a*=1.-.36*max(joint.x,joint.y);rough=.51;metal=.16;
  }
  if(id==18){
    rough=.34;metal=.08;
    let cell=uv/.16;let edge=abs(fract(cell+.5)-.5);let fw=fwidth(cell);
    let bus=(1.-smoothstep(.014,.035+fw.x,edge.x))*(1.-smoothstep(.12,.7,fw.x));
    a=mix(a*vec3f(.57,.68,.88),vec3f(.32,.35,.38),bus*.45);
  }
  if(id==19){n=waveNormal(w.xz*2.3,f.settings.x,max(length(dpdx(uv)),length(dpdy(uv))));rough=.095;}
  if(id==20){rough=.74+.12*grain;a*=.94+.11*grain;}
  if(id==21){let bark=noise(uv*vec2f(16.,1.1));a*=.60+.56*bark;rough=.94;}
  if(glass){rough=.13;a*=.43;}
  if(id==24){rough=.16;}
  if((id==28 || id==29) && w.z>=f.launchZ){
    let sheet=launchPlate(uv,fine,select(0.,1.,id==28));
    a*=sheet.x;rough=sheet.y;metal=sheet.z;
  }
  if(id==14){rough=.32;metal=.78;}
  if(id==3||id==11){rough=.57+.16*grain;n=normalize(n+axis*(grain-.5)*.035*fine);}
  if(id==1){
    let turf=dot(a,vec3f(.24,.65,.11));
    a=mix(a,vec3f(.86,.92,.70)*turf,.29)*(.75+.28*noise(w.xz*.12));rough=.95;
    if(district>0.){
      let patchTone=noise(w.xz*.34)+.42*noise(w.xz*2.8)*fine;
      a*=mix(vec3f(1.),mix(vec3f(.62,.64,.51),vec3f(1.10,.94,.68),smoothstep(.25,1.,patchTone)),district);
    }
  }
  if(id==5){
    let leaf=noise(w.xz*2.4+w.y*.77);
    a=mix(a,vec3f(dot(a,vec3f(.25,.58,.17)))*vec3f(.76,.87,.68),.42)*(.68+.37*leaf);
    n=normalize(n+vec3f(leaf-.5,grain-.5,.5-leaf)*.35*fine);rough=.8;
  }
  if(id==22){
    let canopyUV=w.xz*1.15+vec2f(.68,-.44)*w.y;
    let clump=noise(canopyUV)*.68+noise(canopyUV*2.8)*.32;
    a*=.68+.66*clump;n=normalize(n+vec3f(clump-.5,.18,.5-clump)*.42);rough=.93;
  }
  if(id==13){let wood=noise(uv*vec2f(.55,7.));a*=.78+.38*wood;n=normalize(n+axis*(wood-.5)*.05*fine);}
  let masonry=id==9 || ((id==0 || id==3 || id==11) && abs(n.y)<.35 && v.tint.r>1.28*v.tint.g);
  if(v.instance==0u && (masonry || id==3 || id==11 || id==2 || id==6)){
    var tile=uv/select(vec2f(1.36,.69),vec2f(.46,.158),masonry);
    if(masonry){tile.x+=.5*(floor(tile.y)-2.*floor(tile.y*.5));}
    let fw=max(fwidth(tile),vec2f(.002));let edges=abs(fract(tile+.5)-.5);
    let joints=1.-smoothstep(vec2f(.006),vec2f(.026)+fw*.42,edges);
    let detail=1.-smoothstep(.18,.75,max(fw.x,fw.y));
    let seam=max(joints.x,joints.y)*detail;
    if(masonry){
      a=mix(a*(.94+.29*(hash(floor(tile))-.5)*detail+.06*mix(.5,noise(uv*.75),fine)),vec3f(.25,.185,.14),.60*seam);
      rough=.88-.12*seam;
    }else{a*=(.90+.10*mix(.5,noise(uv*.32),fine)+.08*grain*fine)*(1.-.36*seam);}
  }
  if(id==10){rough=.49;n=normalize(n+axis*.085*sin(uv.x*30.)*fine);}
  if(id==3 && district>0. && abs(n.y)<.45 && w.y<.7){
    let wet=district*(1.-smoothstep(.8,3.,field.a*16.))*(1.-smoothstep(.14,.48,w.y+.075*grain));
    a*=1.-.52*wet;rough=mix(rough,.29,wet);
  }
  let l=f.sun.xyz;let h=normalize(l+view);let nv=max(.015,dot(n,view));let nl=max(0.,dot(n,l));
  let shadow=visibility(w,n);
  var cyberWash=0.;var cyberPaint=vec3f(0.);
  if(f.cyberBounds.w>0. && id<30 && id!=7){
    cyberWash=districtAt(w.xz,f.cyberBounds);
    if(cyberWash>0.){
      let light=mix(.17,.44+.56*smoothstep(.03,.88,nl),shadow);
      cyberPaint=cyberSurface(a,uv,w,view,n,light,fine,id,f.cyberDetail);
      cyberPaint+=entranceLight(w,view,n.y,dot(a,vec3f(.21,.72,.07)),f.cyberDetail);
      if(cyberWash>=1.){
        cyberPaint*=shelter;
        let haze=fogAmount(distance(eye,w),w);
        return Lighting(mix(cyberPaint*.81,horizon(-view),haze),cyberPaint*.19*(1.-haze));
      }
    }
  }
  let nh=max(.001,dot(n,h));let vh=max(.0,dot(view,h));
  let f0=mix(vec3f(.04),a,metal);let F=f0+(1.-f0)*schlick(vh);
  let alpha2=pow(rough,4.);let denom=nh*nh*(alpha2-1.)+1.;
  let D=alpha2/(3.14159*denom*denom);
  let k=(rough+1.)*(rough+1.)*.125;
  let spec=D*F/(4.*(nv*(1.-k)+k)*(nl*(1.-k)+k));
  let diff=a*(1.-metal)*(1.-F);
  var direct=(diff+spec)*lightColor()*nl*shadow;
  let ray=reflect(-view,n);
  let env=${cached?"cachedSky(ray)":"sky(ray,false)"};
  let irradiance=mix(vec3f(.12,.136,.109),vec3f(.30,.38,.49),n.y*.5+.5)*mix(1.,.34,f.cam.forward.w);
  var ambient=diff*irradiance+env*(f0+(max(vec3f(1.-rough),f0)-f0)*schlick(nv))*(1.-.66*rough);
  if(id==47){
    ambient=kartFinish(ambient,ray,nv,step(1.5,f.race.x))+diff*mix(.17,.72,step(1.5,f.race.x));
    if(f.probe.w>0.){ambient+=.16*textureSampleLevel(districtProbe,linearSampler,ray*vec3f(1,1,-1),0.).rgb;}
  }
  var openness=1.;
  if(district>0.){
    openness=clamp(field.r+dot(n.xz,(field.gb*255.-128.)/127.),0.,1.);
    let fill=mix(vec3f(.36,.27,.22),vec3f(1.02,1.13,1.33),openness);
    ambient*=mix(vec3f(1.),fill,district);
    direct*=mix(vec3f(1.),vec3f(1.13,1.01,.89),district*(1.-f.cam.forward.w));
  }
  if(glass){
    let dims=vec2f(3.4,3.2);let bay=hash(floor(uv/dims));
    let facade=v.instance==0u && abs(n.y)<.65;
    var inside=mix(vec3f(.024,.030,.031),a,.32);
    if(facade){
      let backUV=(uv-vec2f(dot(view,axis),view.y)*2.3/max(.22,nv))/dims;
      let back=fract(backUV);let local=fract(uv/dims);
      inside=mix(vec3f(.045,.050,.049),vec3f(.15,.129,.095),hash(floor(backUV)))*(.50+.50*smoothstep(.04,.4,back.y));
      let reveal=min(min(back.x,1.-back.x),min(back.y,1.-back.y));
      inside*=.6+.4*smoothstep(0.,.13,reveal);
      let blind=(1.-smoothstep(0.,.025,local.y-(.16+.75*bay)))*step(.62,bay);
      inside=mix(inside,vec3f(.16,.155,.126)*(.72+.28*(.5+.5*cos(uv.y*67.))*fine),blind*.8);
    }
    var reflected=mix(vec3f(.12,.16,.15),env,smoothstep(-.2,.12,ray.y));
    if(f.probe.w>0.){
      let weight=f.probe.w*(1.-smoothstep(80.,210.,distance(w,f.probe.xyz)));
      reflected=mix(reflected,textureSampleLevel(districtProbe,linearSampler,ray*vec3f(1,1,-1),0.).rgb,weight);
    }
    direct=spec*lightColor()*nl*shadow;
    inside*=mix(1.,.44+.43*openness,district);
    reflected*=mix(vec3f(1.),vec3f(.76,.90,1.04),district);
    ambient=mix(inside*vec3f(.80,.96,1.),reflected*vec3f(.81,.93,.96),.12+.80*schlick(nv));
    if(facade){
      let panes=uv/vec2f(1.7,3.2);let edge=abs(fract(panes+.5)-.5);let fw=max(fwidth(panes),vec2f(.001));
      let seal=1.-smoothstep(vec2f(.003),vec2f(.012)+.35*fw,edge);
      ambient*=1.-.48*max(seal.x,seal.y)*(1.-smoothstep(.06,.24,max(fw.x,fw.y)));
    }
    direct+=f.cam.forward.w*vec3f(.51,.258,.076)*smoothstep(.56,.9,bay);
  }
  if(id==24){
    // H6's uninterrupted insulating glass looks through the hall to daylight on the opposite bank.
    var reflected=mix(vec3f(.065,.17,.18),env,smoothstep(-.28,.14,ray.y));
    if(f.probe.w>0.){
      reflected=mix(reflected,textureSampleLevel(districtProbe,linearSampler,ray*vec3f(1,1,-1),0.).rgb,f.probe.w);
    }
    let transmission=(.33+.59*smoothstep(-.8,.8,dot(n.xz,l.xz)))*(.69+.31*openness);
    let through=a*transmission*mix(1.,.22,f.cam.forward.w);
    ambient=mix(through,reflected*vec3f(.68,.90,.95),.32+.61*schlick(nv));
    direct=spec*lightColor()*nl*shadow;
  }
  if(id==26 && f.probe.w>0.){
    // Correct the near-floor capture for the distance across the station concourse.
    let reflectedAt=w+ray*10.-f.probe.xyz;
    let reflected=textureSampleLevel(districtProbe,linearSampler,reflectedAt*vec3f(1,1,-1),0.).rgb;
    let weight=f.probe.w*(1.-smoothstep(12.,20.,distance(w,f.probe.xyz)));
    ambient=mix(ambient,reflected,weight*(.16+.52*schlick(nv)));
  }
  if(id==5){direct+=a*vec3f(.61,.62,.29)*pow(max(dot(-view,l),0.),2.)*(.35+.65*shadow);}
  if(id==30){
    // Diffuse light passes through the thin cloth under the platform canopy.
    let wind=select(f.settings.x*2.3,0.,f.flagPulse<0.);
    direct+=a*(.38+.045*cos(v.tint.r*7.-wind))*mix(1.,.42,f.cam.forward.w);
  }
  if(id==19){
    var reflection=env;
    if(f.probe.w>0.){reflection=mix(env,textureSampleLevel(districtProbe,linearSampler,ray*vec3f(1,1,-1),0.).rgb,f.probe.w);}
    ambient=mix(a*(.14+.22*openness),reflection,.0204+.9796*schlick(nv));
    direct=spec*lightColor()*nl*shadow;
  }
  if(id==7){direct=v.tint.rgb*1.5;ambient=vec3f(0);}
  if(id==7 && w.z>=f.launchZ && w.y>75. && v.tint.g<.25){
    direct*=.38+3.6*pow(.5+.5*cos(f.settings.x*4.6),9.);
  }
  if(id==${Lake3D.Mesh.cyberScreen}){direct=cyberPoster(v.tint.rgb,f.settings.x);ambient=vec3f(0);}
  if(id==${Lake3D.Mesh.expoSteam}){
    direct=vec3f(1.02,.94,.81)*(.77+.21*n.y+.19*nl)*(1.-.65*f.cam.forward.w);
    ambient=vec3f(0);
  }
  if(id==${Lake3D.Mesh.holoKoi}){direct=koiLight(v.tint.rgb,dot(n,view),w.y,f.settings.x);ambient=vec3f(0);}
  if(id==31){direct=a*1.4;ambient=vec3f(0);}
  if(id==11||id==12){direct+=f.cam.forward.w*a*vec3f(.9,.48,.19)*select(.34+.45*pow(.5+.5*cos(uv.x*1.8),5.),1.4,id==12);}
  if(f.spring>0. && id<30 && id!=7){
    var paint=celPaint(pow(v.tint.rgb,vec3f(2.2)),normalize(v.normal),shadow);
    if(id==1 || id==5 || id==22){paint=mix(paint,vec3f(.095,.11,.14),.25);}
    let weight=f.spring*.90;
    direct=mix(direct,paint*.8,weight);ambient=mix(ambient,paint*.2,weight);
  }
  direct=mix(direct,cyberPaint*.81,cyberWash);ambient=mix(ambient,cyberPaint*.19,cyberWash);
  if(f.inkBounds.w>0. && id<30 && id!=7){
    let wash=districtAt(w.xz,f.inkBounds);
    if(wash>0.){
      var brushUV=select(uv,w.xz+w.y*vec2f(.8,-.64),id==5 || id==22);
      if((id==17 || id==20) && length(v.normal.xz)>.12){
        let ridgeAxis=normalize(vec2f(v.normal.z,-v.normal.x));
        brushUV=vec2f(dot(w.xz,ridgeAxis),w.y);
      }
      let light=mix(.17,.48+.52*nl,shadow);
      let paint=inkSurface(v.tint.rgb,brushUV,light,fine,id)*(1.-.64*f.cam.forward.w);
      direct=mix(direct,paint*.81,wash);ambient=mix(ambient,paint*.19,wash);
    }
  }
  if(f.frontlineBounds.z>f.frontlineBounds.x && id<30 && id!=7){
    let grade=frontlineLight(w.xz,f.frontlineBounds,nl*shadow,f.cam.forward.w,n.y,id);
    direct*=grade;ambient*=grade;
  }
  direct*=mix(vec3f(1.),vec3f(1.09,.94,.78),f.expoView);
  ambient*=mix(vec3f(1.),vec3f(1.02,.95,.89),f.expoView);
  let fog=fogAmount(distance(eye,w),w);
  if(hill>0.){direct=mix(direct,hillPaint*.82,hill);ambient=mix(ambient,hillPaint*.18,hill);}
  if(f.harbor.z>f.harbor.x && v.instance==0u && id<30 && id!=7){
    let weight=harborAt(w.xz,f.harbor);
    if(weight>0.){
      let light=harborSun(w.xz-w.y*f.sun.xz/f.sun.y,f.settings.x);
      let paint=harborFinish(direct*light+ambient,n,view,uv,nl*shadow*light,f.cam.forward.w,id);
      direct=mix(direct,paint*.75,weight);ambient=mix(ambient,paint*.25,weight);
    }
  }
  return Lighting(mix(direct*shelter,horizon(-view),fog),ambient*shelter*(1.-fog));
}
struct GBuffer {@location(0) direct:vec4f,@location(1) indirect:vec4f,@location(2) motion:vec4f}
fn velocity(p:vec4f,old:vec4f)->vec4f{
  return vec4f(uvOf(old)-p.xy/f.cam.screen.xy,old.w,1./max(p.w,.00001));
}
${hillTreeShader(true)}
fn hillTree(v:Surface,mirror:f32)->vec3f{
  let delta=v.world-f.cam.eye.xyz*vec3f(1,mirror,1);
  let paint=hillTreePaint(v.tint,v.world,normalize(v.normal),f.sun.xyz)*mix(1.,.36,f.cam.forward.w);
  return mix(paint,horizon(normalize(delta)),fogAmount(length(delta),v.world));
}
@fragment fn treeHigh(v:Surface)->GBuffer{
  let paint=hillTree(v,1.);
  return GBuffer(vec4f(paint*.8,1),vec4f(paint*.2,1),velocity(v.pos,v.oldClip));
}
@fragment fn treeForward(v:Surface)->@location(0) vec4f{return vec4f(hillTree(v,1.),1);}
@fragment fn treeMirror(v:Surface)->@location(0) vec4f{
  if(v.world.y<.018){discard;}return vec4f(hillTree(v,-1.),1);
}
@fragment fn solidHigh(v:Surface)->GBuffer{
  let s=shade(v,1.);return GBuffer(vec4f(s.direct,1),vec4f(s.ambient,1),velocity(v.pos,v.oldClip));
}
@fragment fn solidForward(v:Surface)->@location(0) vec4f{
  let s=shade(v,1.);return vec4f(s.direct+s.ambient,1);
}
@fragment fn solidMirror(v:Surface)->@location(0) vec4f{
  if(v.world.y<.018){discard;}let s=shade(v,-1.);return vec4f(s.direct+s.ambient,1);
}
fn cloudVertex(v:Vertex,mirror:f32)->Surface{
  var s=vert(v,mirror);
  // Beyond the scenery range, keep clouds behind the visible geometry and ahead of the sky.
  s.pos.z=min(s.pos.z,s.pos.w-.01);
  return s;
}
@vertex fn cloudWorld(v:Vertex)->Surface{return cloudVertex(v,1.);}
@vertex fn cloudReflected(v:Vertex)->Surface{return cloudVertex(v,-1.);}
fn voxelCloud(v:Surface,mirror:f32)->vec3f{
  let delta=v.world-f.cam.eye.xyz*vec3f(1,mirror,1);
  let dist=length(delta);
  let ray=normalize(delta);
  var paint=mix(cloudFace(v.normal,f.cam.forward.w),horizon(ray),.52*smoothstep(170.,430.,dist));
  // Blend the cloud faces into the same sky as their surroundings. A
  // screen-space discard pattern crawls across the blocks during flight.
  if(f.pixelClouds<1.){paint=mix(sky(ray,true),paint,f.pixelClouds);}
  if(mirror<0.){return mix(sky(ray,false),paint,.34+.20*f.pixelClouds);}
  return paint;
}
@fragment fn cloudHigh(v:Surface)->GBuffer{
  return GBuffer(vec4f(voxelCloud(v,1.),0),vec4f(0),velocity(v.pos,v.oldClip));
}
@fragment fn cloudForward(v:Surface)->@location(0) vec4f{return vec4f(voxelCloud(v,1.),1);}
@fragment fn cloudMirror(v:Surface)->@location(0) vec4f{return vec4f(voxelCloud(v,-1.),1);}
fn rayAt(uv:vec2f)->vec3f{
  let st=(uv*vec2f(2,-2)+vec2f(-1,1)-f.cam.screen.zw)/vec2f(f.cam.right.w,f.cam.up.w);
  return normalize(f.cam.forward.xyz+st.x*f.cam.right.xyz+st.y*f.cam.up.xyz);
}
fn parkBackdrop(ray:vec3f)->vec3f{
  if(f.lightRight.w>0.){
    let cloud=hillCloudLayer(ray,f.settings.x,f.cam.forward.w);
    let cover=f.lightRight.w*cloud.a;
    if(cover>=1.){return cloud.rgb;}
    return mix(sky(ray,true),cloud.rgb,cover);
  }
  return sky(ray,true);
}
@fragment fn skyHigh(s:Screen)->GBuffer{
  let ray=rayAt(s.uv);let old=project(f.prev.eye.xyz+ray*(3200./max(.01,dot(ray,f.cam.forward.xyz))),f.prev);
  return GBuffer(vec4f(parkBackdrop(ray),0),vec4f(0),vec4f(uvOf(old)-s.uv,3200.,3200.));
}
@fragment fn skyForward(s:Screen)->@location(0) vec4f{return vec4f(parkBackdrop(rayAt(s.uv)),1);}
@fragment fn skyMirror(s:Screen)->@location(0) vec4f{
  let ray=rayAt(s.uv)*vec3f(1,-1,1);
  return vec4f(mix(sky(ray,false),parkBackdrop(ray),.34+.40*f.lightRight.w),1);
}
// Compare the ray and the nearest reflected surface in camera-space metres.
fn mirrorGap(clip:vec4f)->f32{
  let size=vec2i(textureDimensions(mirrorDepth));
  let pixel=clamp(vec2i(uvOf(clip)*vec2f(size)),vec2i(0),size-1);
  let z=textureLoad(mirrorDepth,pixel,0);
  let near=f.cam.eye.w;
  return clip.w-near/(1.-z*(1.-near/f.farClip));
}
fn traceLakeReflection(p:vec3f,ray:vec3f,fallback:vec3f)->vec3f{
  let flip=vec3f(1,-1,1);
  let origin=project(p*flip,f.cam);
  let stepClip=project((p+ray)*flip,f.cam)-origin;
  var lo=0.;var travel=.35;
  for(var i=0;i<28;i++){
    let clip=origin+travel*stepClip;
    let uv=uvOf(clip);
    if(clip.w<=f.cam.eye.w || clip.w>=f.farClip || any(uv<=vec2f(0)) || any(uv>=vec2f(1))){break;}
    if(mirrorGap(clip)>=0.){
      var hi=travel;
      for(var j=0;j<6;j++){
        let mid=(lo+hi)*.5;
        if(mirrorGap(origin+mid*stepClip)>=0.){hi=mid;}else{lo=mid;}
      }
      let hit=origin+hi*stepClip;
      let hitUV=uvOf(hit);
      // Reject depth discontinuities at silhouettes and feather the image boundary.
      let confidence=1.-smoothstep(.18,.55+hit.w*.003,mirrorGap(hit));
      let edge=min(hitUV,1.-hitUV);
      let color=textureSampleLevel(lakeMirror,linearSampler,hitUV,0.).rgb;
      return mix(fallback,color,confidence*smoothstep(.002,.025,min(edge.x,edge.y)));
    }
    lo=travel;travel=travel*1.23+.25;
  }
  return fallback;
}
${style.waterWGSL}
fn waterColor(v:Surface)->vec3f{
  let p=v.world;let view=normalize(f.cam.eye.xyz-p);
  let foot=max(length(dpdx(p.xz)),length(dpdy(p.xz)));
  let n=waveNormal(p.xz+vec2f(.82,-.57)*noise(p.xz*.22)*1.3,f.settings.x,foot);
  let q=districtCoord(p);let district=districtWeight(q);
  var shore=v.tint.a;
  if(district>0.){shore=mix(shore,textureSampleLevel(campusLight,linearSampler,probeCoord(q),0.).a*16.,district);}
  let depth=smoothstep(0.,12.,shore);
  // A drifting patch of wind raises short trains of ripples, fading toward the bank.
  let along=dot(p.xz,vec2f(.82,.57));let across=dot(p.xz,vec2f(-.57,.82));
  let gust=smoothstep(.24,.76,noise(vec2f((along+f.settings.x*1.3)*.042,across*.075)));
  let crest=cos(along*1.85+f.settings.x*1.7+1.6*sin(across*.28)+2.4*gust);
  let ripple=crest*gust*(1.-smoothstep(.25,1.35,foot))*mix(.35,1.,depth);
  let slope=(-n.xz/n.y)*(.65+gust)+vec2f(.82,.57)*(.072*ripple);
  let normal=normalize(vec3f(-slope.x,1.,-slope.y));
  let ray=reflect(-view,normal);let F=.0204+.9796*schlick(dot(normal,view));
${cached ? "  let reflected=cachedSky(ray);" : `
  let uv=v.pos.xy/f.cam.screen.xy;
  let distortion=vec2f(dot(normal,f.cam.right.xyz),dot(normal.xz,f.cam.forward.xz)*.66)*${LakeRender.lakeReflectionDistortion};
  let edge=smoothstep(0.,.035,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  var mirror=textureSampleLevel(lakeMirror,linearSampler,clamp(uv+distortion*edge*(.25+.75*depth),vec2f(.001),vec2f(.999)),0.).rgb;
  if(f.settings.z>1.5 && f.settings.y>0.){
    // Fine capillary waves contribute to the glint; the broader facets carry the shoreline image.
    let facet=normalize(vec3f(-slope.x*.38,1.,-slope.y*.38));
    let reflectedRay=reflect(-view,facet);
    if(reflectedRay.y>0.){mirror=traceLakeReflection(p,reflectedRay,mirror);}
  }
  let reflected=mix(sky(ray,false),mirror,f.settings.y);
`}
  let trans=exp(-max(0.,shore)*vec3f(.5,.25,.18));
  let bed=vec3f(.19,.23,.15)*(.89+.20*noise(p.xz*1.7));
  let deep=mix(vec3f(.018,.095,.105),vec3f(.008,.042,.062)*(.85+.32*noise(p.xz*.025)),district);
  let body=mix(deep,bed,trans)*mix(1.,.36,f.cam.forward.w)*(1.+.10*ripple);
  let glint=pow(max(0.,dot(ray,f.sun.xyz)),mix(620.,95.,smoothstep(.15,2.,foot)));
  let sunlit=visibility(p,vec3f(0,1,0));
  var color=mix(body*mix(.65,1.,sunlit),reflected,F)+lightColor()*glint*F*2.8*sunlit;
  if(f.spring>0.){
    color=mix(color,festivalWater(p.xz,view.xz,f.settings.x,reflected,depth,F),f.spring);
  }
  if(f.cyberBounds.w>0.){
    let wash=districtAt(p.xz,f.cyberBounds);
    if(wash>0.){
      let paint=cyberWater(reflected,p.xz,depth,foot,F,f.settings.x);
      color=mix(color,paint,wash);
    }
  }
  if(f.inkBounds.w>0.){
    let wash=districtAt(p.xz,f.inkBounds);
    if(wash>0.){
      let paint=inkWater(reflected,p.xz,depth,1.-smoothstep(.45,1.55,foot),f.settings.x);
      color=mix(color,paint*(1.-.64*f.cam.forward.w),wash);
    }
  }
  if(f.hillGarden.z>f.hillGarden.x){
    let hill=hillGardenAt(p.xz,f.hillGarden);
    if(hill>0.){color=mix(color,hillGardenWater(reflected,p.xz,depth,F,ripple,sunlit)*(1.-.65*f.cam.forward.w),hill);}
  }
  if(f.harbor.z>f.harbor.x){
    let weight=harborAt(p.xz,f.harbor+vec4f(0.,0.,0.,16.*f.harborView));
    if(weight>0.){
      let sea=harborWater(reflected,p.xz,depth,F,ripple,glint,sunlit,foot,f.settings.x,f.cam.forward.w);
      color=mix(color,sea,weight);
    }
    let day=sunlit*(1.-.80*f.cam.forward.w)*(1.-.94*f.cyberView);
    color=parkWater(color,p.xz,normal.xz,shore,foot,f.settings.x,day,f.spring);
  }
  return mix(color,horizon(-view),fogAmount(distance(p,f.cam.eye.xyz),p));
}
@fragment fn waterHigh(v:Surface)->GBuffer{
  return GBuffer(vec4f(waterColor(v),0),vec4f(0),velocity(v.pos,v.oldClip));
}
@fragment fn waterForward(v:Surface)->@location(0) vec4f{return vec4f(waterColor(v),1);}
`;
  }
  return {hillGardenGLSL:hillGardenShader(false),hillTreeGLSL:hillTreeShader(false),common,
    get scene(){return sceneShader(false);},get cachedScene(){return sceneShader(true);},
    get reflectionSkyGLSL(){return reflectionSkyShader(false);},
    get parkDetailWGSL(){return waterDetailShader(true)+entranceShader(true);},
    get entranceWGSL(){return entranceShader(true);},
    get entranceGLSL(){return entranceShader(false);},
    get waterDetailGLSL(){return waterDetailShader(false);},
    inkFinishGLSL:inkFinishShader(false),inkFinishWGSL:inkFinishShader(true),inkGLSL:inkShader(false),districtGLSL:districtShader(false),finishGLSL:washBoundsShader(false)+cyberFinishShader(false),
    finishWGSL:cyberFinishShader(true),koiMotionGLSL:koiMotionShader(false),steamGLSL:steamShader(false),
    tiltGLSL:tiltShader(false),kartRigGLSL:kartRig(false),racingSurfaceGLSL:racingSurface(false),
    horizonGLSL:horizonShader(false),blendSkyGLSL:blendSkyShader(false),
    gearGLSL:gearShader(false),wingGLSL:wingShader(false),cloudGLSL:cloudShader(false),
    samplePhase:[1.22,1.04,1.05,1.09,1.01,1.1,1.03]};
})();
