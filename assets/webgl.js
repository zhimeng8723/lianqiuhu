"use strict";

const LakeGL=(()=>{
  const {style}=SakuraTownArt;
  const skyLight=`
  uniform vec3 sun,eye;
  uniform vec4 race,raceCar;
  uniform vec4 hillGarden;
  uniform float hillView,expoView;
  uniform highp sampler2D gardenClouds,gardenLeaves,gardenBrush;
  uniform float dusk,farClip,sightFar,launchZ,spring,pixelClouds,frontlineView,time;
  uniform vec4 cyberBounds,inkBounds,frontlineBounds,harbor;
  uniform float harborView;
  uniform highp sampler2D cityAtlas;
  uniform float inkView,cyberView,cyberDetail;
  uniform highp sampler3D campusLight;
  vec3 districtCoord(vec3 p){return (p.xzy-vec3(${LakeDistrictLight.origin}))/vec3(${LakeDistrictLight.span});}
  vec3 probeCoord(vec3 q){float strip=${LakeDistrictLight.stripIndex};return vec3(${LakeDistrictLight.coordinates});}
  float districtWeight(vec3 q){return ${LakeDistrictLight.weight};}
  float hash(vec2 p){vec3 v=fract(p.xyx*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
  float noise(vec2 p){vec2 i=floor(p),t=fract(p);t=t*t*(3.-2.*t);return mix(mix(hash(i),hash(i+vec2(1,0)),t.x),mix(hash(i+vec2(0,1)),hash(i+1.),t.x),t.y);}
  ${LakeShaders.districtGLSL}
  ${LakeShaders.hillGardenGLSL}
  ${LakeShaders.inkGLSL}
  ${LakeShaders.cloudGLSL}
  ${LakeShaders.horizonGLSL}
  ${style.horizonGLSL}
  vec3 springSky(vec3 ray,bool clouds){
    float h=ray.y+clamp((eye.y-18.)/1050.,0.,.28),t=clamp(h*1.15+.02,0.,1.);
    vec3 c=mix(vec3(${style.sky[0]}),vec3(${style.sky[1]}),smoothstep(0.,.27,t));
    c=mix(c,vec3(${style.sky[2]}),smoothstep(.23,.86,t));
    if(clouds && h<.42)c=festivalHorizon(c,atan(ray.z,ray.x),h,0.);
    return c;
  }
  ${LakeShaders.blendSkyGLSL}
  vec3 sky(vec3 ray,bool clouds){
    if(race.x>1.5)return mix(vec3(.057,.052,.145),vec3(.003,.008,.047),smoothstep(0.,.54,ray.y));
    if(spring>=1.)return springSky(ray,clouds);
    if(cyberView>=1.)return cyberSky(ray,eye.y);
    if(clouds && inkView>=1.)return inkSky(ray,dusk);
    if(harborView>=1.)return harborSky(ray,sun,dusk,time,clouds);
    if(clouds && expoView>=1.){return expoSky(ray,eye.y,time,dusk);}
    float h=max(ray.y,0.);vec3 zenith=mix(vec3(.055,.165,.36),vec3(.06,.093,.19),dusk);
    vec3 color=mix(horizon(ray),mix(zenith,vec3(.12,.21,.32)*(1.-.66*dusk),frontlineView),1.-exp(-3.5*h));
    if(clouds && pixelClouds<1. && frontlineView<1.)color=mix(color,softClouds(color,ray,h,dusk),(1.-pixelClouds)*(1.-frontlineView));
    if(clouds && eye.z>launchZ)color=mix(color,launchSky(ray,sun,time)*(1.-.66*dusk),smoothstep(0.,180.,eye.z-launchZ));
    float a=max(0.,dot(ray,sun));
    if(race.x>.5){
      float glow=pow(max(0.,dot(ray,normalize(vec3(sun.x,.18,sun.z)))),18.);
      float band=1.-smoothstep(.04,.59,h);
      color=mix(color*vec3(.63,.65,.94),vec3(1.46,.52,.16)*(.32+color.r),band*.73);
      color+=glow*vec3(2.15,.94,.27);
    }
    color+=mix(vec3(1.,.81,.54),vec3(1.,.57,.29),dusk)*(pow(a,28.)*.38+smoothstep(.99974,.99993,a)*11.);
    if(clouds && frontlineView>0.)color=mix(color,frontlineClouds(color,ray,sun,dusk,time),frontlineView);
    return blendSky(color,ray,clouds);
  }
  vec3 fog(vec3 color,vec3 ray,float d,vec3 p,float eyeHeight){
    float y=p.y;
    float density=mix(1.,.16,smoothstep(80.,500.,eyeHeight));
    float haze=1.-exp(-(max(d-18.,0.)*(.00012+.00024*exp(-max(y,0.)/24.))+max(d-360.,0.)*.00072)*density);
    haze=max(haze,.17*expoView*smoothstep(155.,495.,d));
    haze=max(haze,.35*spring*smoothstep(140.,530.,d));
    float edge=p.z<launchZ && sightFar<${LakeRender.defaultFar.toFixed(1)}?smoothstep(sightFar*.78,sightFar,d):0.;
    return mix(color,horizon(ray),max(haze,edge));
  }
  vec3 sunlight(){
    if(race.x>1.5)return vec3(.21,.28,.68);
    if(race.x>.5)return vec3(2.05,1.16,.56);
    return mix(vec3(1.92,1.57,1.19),vec3(.48,.29,.19),dusk);
  }
  vec3 celPaint(vec3 a,vec3 n,float visibility){
    vec3 bands=vec3(${style.bands});float light=.5+.5*dot(n,sun);
    float stepBand=mix(mix(bands.x,bands.y,smoothstep(.32,.35,light)),bands.z,smoothstep(.65,.68,light));
    float band=mix(bands.x,stepBand,visibility);
    return a*(.22+.86*band)*mix(vec3(.65,.49,.71),vec3(1.07,.94,.84),band)+vec3(.030,.022,.038);
  }
  `;
  const plantVertex=`layout(location=5) in vec4 plantPose;layout(location=6) in vec4 plantScaleColor;
    mat2 plantRotation(){float c=cos(plantPose.w),s=sin(plantPose.w);return mat2(c,s,-s,c);}
    vec3 plantPoint(vec3 p){p*=plantScaleColor.xyz;p.xz=plantRotation()*p.xz;return p+plantPose.xyz;}`;
  const vertex=cloud=>plantVertex+`layout(location=0) in vec3 position;layout(location=1) in vec3 norm;layout(location=2) in vec4 surface;
  layout(location=3) in vec3 visitorPosition;layout(location=4) in vec2 visitorRotation;
  uniform vec3 eye,forward,right,up,translation;uniform vec2 focal;uniform vec4 rotation;uniform float mirror,nearClip,farClip,instanced;
  uniform float time,flagPulse,plaqueScale;
  ${style.petalGLSL}
  ${LakeShaders.koiMotionGLSL}
  ${LakeShaders.steamGLSL}
  ${LakeShaders.gearGLSL}
  ${LakeShaders.wingGLSL}
  ${LakeShaders.tiltGLSL}
  ${LakeShaders.kartRigGLSL}
  uniform vec4 race,kart,wheelSpin,wheelTravel;
  out vec3 world,n;out vec4 tint;
  void main(){vec2 r=instanced>0.5?visitorRotation:rotation.xy;mat2 rot=mat2(r.x,r.y,-r.y,r.x);
    float scale=surface.w==31. ? clamp(dot(translation-eye,forward)*plaqueScale,.72,9.) : 1.;
    vec3 p=position;n=norm;tint=surface;
    if(surface.w>=64.){
      float part=floor(surface.w/64.);
      p=kartRig(p,part,kart,wheelSpin,wheelTravel,race.w,1.);
      n=kartRig(n,part,kart,wheelSpin,wheelTravel,0.,0.);
      tint.w-=part*64.;
    }
    if(isSpinner(surface.w)){
      p=spinPart(p,surface.w,time,1.);n=spinPart(n,surface.w,time,0.);tint.w=0.;
    }
    if(isWing(surface.w)){
      float angle=stroke(p.z,surface.w,translation,time);
      p=foldWing(p,angle);n=foldWing(n,angle);
      tint.w=surface.w==${Lake3D.Mesh.neonWing}. ? 7. : 0.;
    }
    p.xz=rot*p.xz;n.xz=rot*n.xz;
    p=tiltObject(p,rotation.zw);n=tiltObject(n,rotation.zw);
    world=p*scale+(instanced>0.5?visitorPosition:translation);
    if(surface.w==30. && flagPulse>=0.)world+=n*(.052*surface.r*sin(surface.r*7.-time*2.3));
    if(surface.w==${Lake3D.Mesh.springPetal}.)world+=driftPetal(norm,surface.rgb,time,world-eye);
    if(surface.w==${Lake3D.Mesh.expoSteam}.)world+=steamDrift(surface.rgb,time);
    if(surface.w==${Lake3D.Mesh.holoKoi}.)world+=koiDrift(surface.r,time);
    if(surface.w<0.){
      world=plantPoint(position);n=norm/plantScaleColor.xyz;n.xz=plantRotation()*n.xz;
      int rgb=int(plantScaleColor.w);tint.a=-1.-surface.a;
      // A zero instance tint keeps the tree template's own palette.
      if(rgb!=0 && tint.a!=21. && tint.a<${Lake3D.Mesh.springMatte}.)tint.rgb=vec3(rgb>>16,(rgb>>8)&255,rgb&255)/255.;
    }
    vec3 delta=world*vec3(1,mirror,1)-eye;float d=dot(delta,forward);
    gl_Position=vec4(vec2(dot(delta,right),dot(delta,up))*focal,((farClip+nearClip)*d-2.*farClip*nearClip)/(farClip-nearClip),d);
    ${cloud?"gl_Position.z=min(gl_Position.z,gl_Position.w-.02);":""}
  }`;
  const screen=`out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,1.,1.);}`;
  const treeSurface=skyLight+LakeShaders.hillTreeGLSL+`
  in vec3 world,n;in vec4 tint;uniform float mirror;out vec4 pixel;
  void main(){
    if(mirror<0. && world.y<.018)discard;
    vec3 delta=world-eye*vec3(1,mirror,1);
    vec3 paint=hillTreePaint(tint,world,normalize(n),sun)*mix(1.,.36,dusk);
    pixel=packLight(fog(paint,normalize(delta),length(delta),world,eye.y));
  }`;
  const lightSpace=`uniform vec3 lightRight,lightUp,extent;
    vec3 lightCoord(vec3 p){return vec3(dot(p,lightRight),dot(p,lightUp),-dot(p,sun))/extent;}`;
  // Only the reflection needs to clip the shore plane. Keep the opaque main shader eligible for early depth writes.
  const solid=(mirrored,cached=false)=>skyLight+(cached?LakeShaders.reflectionSkyGLSL:"")+lightSpace+`
  ${LakeShaders.racingSurfaceGLSL}
  ${style.windowGLSL}
  ${style.pavingGLSL}
  ${style.tileGLSL}
  ${style.blossomGLSL}
  in vec3 world,n;in vec4 tint;uniform vec3 translation;uniform float mirror,instanced;
  uniform float flagPulse;
  uniform highp sampler2DShadow shadow;out vec4 pixel;
  float surfaceShadow(vec3 p,vec3 normal,float nl){
    float vis=1.;
    vec3 sp=lightCoord(p)*.5+.5;
    if(nl>.008 && all(greaterThan(sp,vec3(.002)))&&all(lessThan(sp,vec3(.998)))){
      vec2 texel=1./vec2(textureSize(shadow,0));
      vec2 slope=vec2(dot(normal,lightRight),dot(normal,lightUp))*extent.xy/(extent.z*max(.08,nl));
      float bias=.000045+dot(abs(slope),texel)*.82;vis=0.;
      for(int i=0;i<4;i++){vec2 d=(vec2(i&1,i>>1)*2.-1.)*texel*.86;vis+=texture(shadow,vec3(sp.xy+d,sp.z+dot(slope,d)-bias))*.25;}
    }
    return vis;
  }
  void main(){
    ${mirrored?"if(world.y<.018)discard;":""}
    vec3 normal=n*inversesqrt(max(dot(n,n),1e-10)),view=normalize(eye*vec3(1,mirror,1)-world);
    int id=int(round(tint.a));float rough=.72,metal=0.;bool glass=id==4||id==8;
    if(id==${Lake3D.Mesh.hillCrown} || id==${Lake3D.Mesh.hillPetal}){
      vec3 paint=hillPlant(id,tint.rgb,normal,sun)*mix(1.,.36,dusk);
      pixel=packLight(fog(paint,-view,distance(eye*vec3(1,mirror,1),world),world,eye.y));return;
    }
    bool stationary=instanced<0.5 && all(equal(translation,vec3(0.)));
    bool festival=id>=${Lake3D.Mesh.springMatte} && id<=${Lake3D.Mesh.springPetal};
    bool kartRoad=id==45 || id==46;
    float hill=0.;
    if(hillGarden.z>hillGarden.x && stationary && id<30 && id!=7)hill=hillGardenAt(world.xz,hillGarden);
    vec3 q=districtCoord(world+normal*.85);float district=districtWeight(q),openness=1.;
    bool paving=id==${Lake3D.Mesh.springPaving} || id==${Lake3D.Mesh.springMatte};
    bool ground=cyberBounds.w>0. && stationary && normal.y>.45 && (paving || (id<30 && id!=7 && id!=5 && id!=22));
    vec4 field=vec4(1.,.502,.502,1.);
    if(district>0. && (ground || (!festival && !kartRoad && hill<1.)))field=textureLod(campusLight,probeCoord(q),0.);
    vec3 shelter=ground?shelterTint(field.r,normal.y,district):vec3(1.);
    if(festival){
      vec3 a=pow(clamp(tint.rgb,0.,1.),vec3(2.2)),paint;
      if(id==${Lake3D.Mesh.springBlossom}){
        float band=mix(${style.blossomBands[0]},1.,smoothstep(-.03,.03,dot(normal,sun)));
        paint=a*mix(vec3(.86,.71,.86),vec3(1.07,.95,.93),band)*band+vec3(.065,.029,.051);
        paint=flowerWash(paint,world);
      }else if(id==${Lake3D.Mesh.springPetal}){
        paint=mix(vec3(1.,.28,.46),vec3(1.,.83,.81),tint.r);
      }else if(id==${Lake3D.Mesh.springTile}){
        paint=celPaint(pow(vec3(${Lake3D.rgb(SakuraTownArt.pigments.tile)}),vec3(2.2)),normal,surfaceShadow(world,normal,max(0.,dot(normal,sun))))*tileWash(tint.rg);
      }else if(id==${Lake3D.Mesh.springWindow}){
        paint=festivalWindow(tint.rg,round(tint.b));
      }else if(id==${Lake3D.Mesh.springPaper}){
        paint=a*vec3(.80,.64,.44)+vec3(.43,.24,.105);
      }else{
        paint=celPaint(a,normal,surfaceShadow(world,normal,max(0.,dot(normal,sun))));
        if(id==${Lake3D.Mesh.springPaving})paint*=stoneWash(world.xz);
        paint*=shelter;
      }
      pixel=packLight(fog(paint,-view,distance(eye*vec3(1,mirror,1),world),world,eye.y));return;
    }
    vec3 a=pow(tint.rgb,vec3(2.2));
    if(id==30){
      float radius=length((tint.rg-vec2(.34,.5))*vec2(1.55,1.))/(1.+.32*max(0.,flagPulse));
      float line=min(abs(radius-.13),abs(radius-.255));
      float ink=1.-smoothstep(.011,.025+fwidth(radius)*.5,line);
      a=mix(vec3(.021,.205,.265),vec3(.88,.82,.66),ink);
      normal=faceforward(normal,-view,normal);rough=.93;
    }
    vec3 tangent=abs(normal.y)<.8?normalize(vec3(-normal.z+.00001,0,normal.x)):vec3(1,0,0);
    vec2 uv=vec2(dot(world,tangent),abs(normal.y)<.8?world.y:world.z);
    float fine=1.-smoothstep(.12,.75,max(length(dFdx(uv)),length(dFdy(uv))));
    if(kartRoad){
      float vis=surfaceShadow(world,normal,max(0.,dot(normal,sun)));
      vec3 road=raceRoad(world.xz,tint.rg,raceCar,fine,id==46?1.:0.,.29+.88*vis,dot(normal,view));
      pixel=packLight(fog(road,-view,distance(eye,world),world,eye.y));return;
    }
    vec3 hillPaint=vec3(0.);
    if(hill>0.){
      float sunAngle=dot(normal,sun);
      float light=mix(-.30,sunAngle,surfaceShadow(world,normal,max(0.,sunAngle)));
      hillPaint=hillGardenPaint(tint.rgb,world,uv,normal,view,light,fine,time,id)*(1.-.65*dusk);
      if(hill>=1.){
        pixel=packLight(fog(hillPaint*shelter,-view,distance(eye*vec3(1,mirror,1),world),world,eye.y));return;
      }
    }
    float grain=mix(.5,noise(uv*1.8),fine);
    if(glass){rough=.13;a*=.43;} if(id==14){rough=.32;metal=.78;}
    if(id==24){rough=.16;}
    if((id==28 || id==29) && world.z>=launchZ){
      vec3 sheet=launchPlate(uv,fine,id==28?1.:0.);
      a*=sheet.x;rough=sheet.y;metal=sheet.z;
    }
    if(id==15){rough=.42+.18*grain;metal=.55;a*=.92+.12*mix(.5,noise(uv*.65),fine);}
    if(id==16){rough=.24;metal=.48;}
    if(id==47){rough=.185;metal=.29;}
    if(id==48){rough=.38;metal=.33;a*=.75+.32*fract(floor(uv.x*95.)*.5+floor(uv.y*95.)*.5)*fine;}
    if(id==26){rough=.16;}
    if(id==17){rough=.88;a*=.91+.12*mix(.5,noise(uv*.41),fine);}
    // White metal panels run across the H6 crown on the skylights' axes.
    if(id==25){
      vec2 cell=vec2(dot(world.xz,vec2(.427,-.904)),dot(world.xz,vec2(.904,.427)))/vec2(2.2,1.55);
      vec2 fw=max(fwidth(cell),vec2(.001)),dist=abs(fract(cell+.5)-.5);
      vec2 joint=(1.-smoothstep(vec2(.004),vec2(.010)+fw*.5,dist))*min(vec2(1.),.025/fw);
      a*=1.-.36*max(joint.x,joint.y);rough=.51;metal=.16;
    }
    if(id==18){
      rough=.34;metal=.08;vec2 cell=uv/.16,edge=abs(fract(cell+.5)-.5),fw=fwidth(cell);
      float bus=(1.-smoothstep(.014,.035+fw.x,edge.x))*(1.-smoothstep(.12,.7,fw.x));
      a=mix(a*vec3(.57,.68,.88),vec3(.32,.35,.38),bus*.45);
    }
    if(id==19){
      vec2 p=world.xz*2.3;
      normal=normalize(vec3(.045*cos(dot(p,vec2(.58,.40))+time*.72+noise(p*.16)*3.4),1.,.027*cos(dot(p,vec2(-.42,1.09))-time*.85)));
      rough=.095;
    }
    if(id==20){rough=.74+.12*grain;a*=.94+.11*grain;}
    if(id==21){float bark=noise(uv*vec2(16.,1.1));a*=.60+.56*bark;rough=.94;}
    if(id==3||id==11){rough=.57+.16*grain;normal=normalize(normal+tangent*(grain-.5)*.035*fine);}
    if(id==1){
      float turf=dot(a,vec3(.24,.65,.11));a=mix(a,vec3(.86,.92,.70)*turf,.29)*(.75+.28*noise(world.xz*.12));rough=.95;
      if(district>0.){
        float patchTone=noise(world.xz*.34)+.42*noise(world.xz*2.8)*fine;
        a*=mix(vec3(1.),mix(vec3(.62,.64,.51),vec3(1.10,.94,.68),smoothstep(.25,1.,patchTone)),district);
      }
    }
    if(id==5){float leaf=noise(world.xz*2.4+world.y*.77);a=mix(a,vec3(dot(a,vec3(.25,.58,.17)))*vec3(.76,.87,.68),.42)*(.68+.37*leaf);
      normal=normalize(normal+vec3(leaf-.5,grain-.5,.5-leaf)*.35*fine);rough=.8;}
    if(id==22){
      vec2 canopyUV=world.xz*1.15+vec2(.68,-.44)*world.y;
      float clump=noise(canopyUV)*.68+noise(canopyUV*2.8)*.32;
      a*=.68+.66*clump;normal=normalize(normal+vec3(clump-.5,.18,.5-clump)*.42);rough=.93;
    }
    if(id==13){float wood=noise(uv*vec2(.55,7));a*=.78+.38*wood;normal=normalize(normal+tangent*(wood-.5)*.05*fine);}
    bool masonry=id==9 || ((id==0 || id==3 || id==11) && abs(normal.y)<.35 && tint.r>1.28*tint.g);
    if(stationary && (masonry || id==3 || id==11 || id==2 || id==6)){
      vec2 tile=uv/(masonry?vec2(.46,.158):vec2(1.36,.69));
      if(masonry)tile.x+=.5*mod(floor(tile.y),2.);
      vec2 fw=max(fwidth(tile),vec2(.002)),edges=abs(fract(tile+.5)-.5);
      vec2 joints=1.-smoothstep(vec2(.006),vec2(.026)+fw*.42,edges);
      float detail=1.-smoothstep(.18,.75,max(fw.x,fw.y)),seam=max(joints.x,joints.y)*detail;
      if(masonry){a=mix(a*(.94+.29*(hash(floor(tile))-.5)*detail+.06*mix(.5,noise(uv*.75),fine)),vec3(.25,.185,.14),.60*seam);rough=.88-.12*seam;}
      else a*=(.90+.10*mix(.5,noise(uv*.32),fine)+.08*grain*fine)*(1.-.36*seam);
    }
    if(id==10){rough=.49;normal=normalize(normal+tangent*.085*sin(uv.x*30.)*fine);}
    if(id==3 && district>0. && abs(normal.y)<.45 && world.y<.7){
      float wet=district*(1.-smoothstep(.8,3.,field.a*16.))*(1.-smoothstep(.14,.48,world.y+.075*grain));
      a*=1.-.52*wet;rough=mix(rough,.29,wet);
    }
    float nl=max(0.,dot(normal,sun)),nv=max(.015,dot(normal,view)),vis=surfaceShadow(world,normal,nl);
    float cyberWash=0.;vec3 cyberPaint=vec3(0.);
    if(cyberBounds.w>0. && id<30 && id!=7){
      cyberWash=districtAt(world.xz,cyberBounds);
      if(cyberWash>0.){
        float light=mix(.17,.44+.56*smoothstep(.03,.88,nl),vis);
        cyberPaint=cyberSurface(a,uv,world,view,normal,light,fine,id,cyberDetail);
        cyberPaint+=entranceLight(world,view,normal.y,dot(a,vec3(.21,.72,.07)),cyberDetail);
        if(cyberWash>=1.){
          pixel=packLight(fog(cyberPaint*shelter,-view,distance(eye*vec3(1,mirror,1),world),world,eye.y));return;
        }
      }
    }
    vec3 h=normalize(sun+view),f0=mix(vec3(.04),a,metal),F=f0+(1.-f0)*pow(1.-max(0.,dot(view,h)),5.);
    float nh=max(.001,dot(normal,h)),aa=pow(rough,4.),den=nh*nh*(aa-1.)+1.,k=(rough+1.)*(rough+1.)*.125;
    vec3 diff=a*(1.-metal)*(1.-F);
    vec3 c=(diff+aa*F/(3.14159*den*den*4.*(nv*(1.-k)+k)*(nl*(1.-k)+k)))*sunlight()*nl*vis;
    vec3 ambient=diff*mix(vec3(.12,.136,.109),vec3(.30,.38,.49),normal.y*.5+.5)*mix(1.,.34,dusk);
    vec3 ray=reflect(-view,normal);
    vec3 reflectedSky=${cached?"cachedSky(ray)":"sky(ray,false)"};
    ambient+=reflectedSky*(f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.))*(1.-.66*rough);
    if(district>0.){
      openness=clamp(field.r+dot(normal.xz,(field.gb*255.-128.)/127.),0.,1.);
      vec3 fill=mix(vec3(.36,.27,.22),vec3(1.02,1.13,1.33),openness);
      ambient*=mix(vec3(1.),fill,district);
      c*=mix(vec3(1.),vec3(1.13,1.01,.89),district*(1.-dusk));
    }
    c+=ambient;
    if(id==47)c=kartFinish(c,ray,nv,step(1.5,race.x))+a*mix(.17,.64,step(1.5,race.x));
    if(glass){
      vec2 dims=vec2(3.4,3.2);float bay=hash(floor(uv/dims));
      bool facade=stationary && abs(normal.y)<.65;
      vec3 inside=mix(vec3(.024,.030,.031),a,.32);
      float frame=1.;
      if(facade){
        vec2 backUV=(uv-vec2(dot(view,tangent),view.y)*2.3/max(.22,nv))/dims,back=fract(backUV);
        inside=mix(vec3(.045,.050,.049),vec3(.15,.129,.095),hash(floor(backUV)))*(.50+.50*smoothstep(.04,.4,back.y));
        inside*=.6+.4*smoothstep(0.,.13,min(min(back.x,1.-back.x),min(back.y,1.-back.y)));
        float blind=(1.-smoothstep(0.,.025,fract(uv.y/dims.y)-(.16+.75*bay)))*step(.62,bay);
        inside=mix(inside,vec3(.16,.155,.126)*(.72+.28*(.5+.5*cos(uv.y*67.))*fine),blind*.8);
        vec2 panes=uv/vec2(1.7,3.2),fw=max(fwidth(panes),vec2(.001));
        vec2 seal=1.-smoothstep(vec2(.003),vec2(.012)+.35*fw,abs(fract(panes+.5)-.5));
        frame-=.48*max(seal.x,seal.y)*(1.-smoothstep(.06,.24,max(fw.x,fw.y)));
      }
      vec3 env=mix(vec3(.12,.16,.15),reflectedSky,smoothstep(-.2,.12,ray.y));
      inside*=mix(1.,.44+.43*openness,district);
      env*=mix(vec3(1.),vec3(.76,.90,1.04),district);
      c=aa*F/(3.14159*den*den*4.*(nv*(1.-k)+k)*(nl*(1.-k)+k))*sunlight()*nl*vis+
        frame*mix(inside*vec3(.80,.96,1.),env*vec3(.81,.93,.96),.12+.80*pow(1.-nv,5.));
      c+=dusk*vec3(.51,.258,.076)*smoothstep(.56,.9,bay);
    }
    if(id==24){
      vec3 reflected=mix(vec3(.065,.17,.18),reflectedSky,smoothstep(-.28,.14,ray.y));
      float transmission=(.33+.59*smoothstep(-.8,.8,dot(normal.xz,sun.xz)))*(.69+.31*openness);
      vec3 through=a*transmission*mix(1.,.22,dusk);
      c=mix(through,reflected*vec3(.68,.90,.95),.32+.61*pow(1.-nv,5.))
        +aa*F/(3.14159*den*den*4.*(nv*(1.-k)+k)*(nl*(1.-k)+k))*sunlight()*nl*vis;
    }
    if(id==5)c+=a*vec3(.61,.62,.29)*pow(max(dot(-view,sun),0.),2.)*(.35+.65*vis);
    if(id==30)c+=a*(.38+.045*cos(tint.r*7.-(flagPulse<0.?0.:time*2.3)))*mix(1.,.42,dusk);
    if(id==19){
      float waterF=.0204+.9796*pow(1.-nv,5.);
      c=mix(a*(.14+.22*openness),reflectedSky,waterF)
        +aa*F/(3.14159*den*den*4.*(nv*(1.-k)+k)*(nl*(1.-k)+k))*sunlight()*nl*vis;
    }
    if(id==7)c=tint.rgb*1.5;
    if(id==7 && world.z>=launchZ && world.y>75. && tint.g<.25)c*=.38+3.6*pow(.5+.5*cos(time*4.6),9.);
    if(id==${Lake3D.Mesh.cyberScreen})c=cyberPoster(tint.rgb,time);
    if(id==${Lake3D.Mesh.expoSteam})c=vec3(1.02,.94,.81)*(.77+.21*normal.y+.19*nl)*(1.-.65*dusk);
    if(id==${Lake3D.Mesh.holoKoi})c=koiLight(tint.rgb,dot(normal,view),world.y,time);
    if(id==31)c=a*1.4;
    if(id==11||id==12)c+=dusk*a*vec3(.9,.48,.19)*(id==12?1.4:.34+.45*pow(.5+.5*cos(uv.x*1.8),5.));
    if(spring>0. && id<30 && id!=7){
      vec3 paint=celPaint(pow(tint.rgb,vec3(2.2)),normalize(n),vis);
      if(id==1 || id==5 || id==22)paint=mix(paint,vec3(.095,.11,.14),.25);
      c=mix(c,paint,spring*.90);
    }
    c=mix(c,cyberPaint,cyberWash);
    if(inkBounds.w>0. && id<30 && id!=7){
      float wash=districtAt(world.xz,inkBounds);
      if(wash>0.){
        vec2 brushUV=(id==5 || id==22)?world.xz+world.y*vec2(.8,-.64):uv;
        if((id==17 || id==20) && length(n.xz)>.12)brushUV=vec2(dot(world.xz,normalize(vec2(n.z,-n.x))),world.y);
        float light=mix(.17,.48+.52*nl,vis);
        c=mix(c,inkSurface(tint.rgb,brushUV,light,fine,id)*(1.-.64*dusk),wash);
      }
    }
    if(frontlineBounds.z>frontlineBounds.x && id<30 && id!=7)
      c*=frontlineLight(world.xz,frontlineBounds,nl*vis,dusk,normal.y,id);
    c*=mix(vec3(1.),vec3(1.07,.94,.82),expoView);
    if(hill>0.)c=mix(c,hillPaint,hill);
    if(harbor.z>harbor.x && stationary && id<30 && id!=7){
      float weight=harborAt(world.xz,harbor);
      if(weight>0.){
        float light=harborSun(world.xz-world.y*sun.xz/sun.y,time);
        vec3 lit=c*mix(1.,light,smoothstep(.0,.45,nl*vis));
        c=mix(c,harborFinish(lit,normal,view,uv,nl*vis*light,dusk,id),weight);
      }
    }
    pixel=packLight(fog(c*shelter,-view,distance(eye*vec3(1,mirror,1),world),world,eye.y));
  }`;
  const backdrop=skyLight+`in vec2 uv;uniform vec3 forward,right,up;uniform vec2 focal;uniform float mirror;out vec4 pixel;
    vec3 parkBackdrop(vec3 ray){
      if(hillView>0.){
        vec4 cloud=hillCloudLayer(ray,time,dusk);float cover=hillView*cloud.a;
        if(cover>=1.)return cloud.rgb;
        return mix(sky(ray,true),cloud.rgb,cover);
      }
      return sky(ray,true);
    }
    void main(){vec2 st=(uv*2.-1.)/focal;vec3 ray=normalize(forward+right*st.x+up*st.y);ray.y*=mirror;
    vec3 c=parkBackdrop(ray);if(mirror<0.)c=mix(sky(ray,false),c,.34+.40*hillView);pixel=packLight(c);}`;
  const cloudSurface=skyLight+`in vec3 world,n;uniform float mirror;out vec4 pixel;
    void main(){vec3 delta=world-eye*vec3(1,mirror,1);float dist=length(delta);
      vec3 ray=normalize(delta);
      vec3 paint=mix(cloudFace(n,dusk),horizon(ray),.52*smoothstep(170.,430.,dist));
      if(pixelClouds<1.)paint=mix(sky(ray,true),paint,pixelClouds);
      if(mirror<0.)paint=mix(sky(ray,false),paint,.34+.20*pixelClouds);
      pixel=packLight(paint);
    }`;
  const lake=(cached=false)=>skyLight+(cached?LakeShaders.reflectionSkyGLSL:"")+lightSpace+style.waterGLSL+LakeShaders.waterDetailGLSL+`in vec3 world;in vec4 tint;uniform vec3 right,forward;uniform vec2 resolution;
    uniform highp sampler2DShadow shadow;
    uniform float reflectionStrength;uniform sampler2D reflectionMap;out vec4 pixel;
    void main(){
      vec2 p=world.xz,d=vec2(.82,.57),e=vec2(-.36,.933);float foot=max(length(dFdx(p)),length(dFdy(p)));
      p+=vec2(.82,-.57)*noise(p*.22)*1.3;
      float phase=dot(p,d)*.71+time*.72+sin(dot(p,e)*.17-time*.25)*1.4+noise(p*.16)*3.4;
      vec2 slope=(cos(phase)*d*.044+cos(dot(p,e)*1.17-time*.85)*e*.027)*(1.-smoothstep(.45,2.6,foot));
      if(reflectionStrength>0.)slope+=(d*cos(dot(p,d)*4.7+time*1.91+sin(phase))*.021+e*cos(dot(p,e)*6.9-time*2.4)*.014)*(1.-smoothstep(.09,.59,foot));
      vec3 q=districtCoord(world);float district=districtWeight(q),shore=tint.a;
      if(district>0.)shore=mix(shore,textureLod(campusLight,probeCoord(q),0.).a*16.,district);
      float depth=smoothstep(0.,12.,shore);
      float along=dot(world.xz,d),across=dot(world.xz,vec2(-.57,.82));
      float gust=smoothstep(.24,.76,noise(vec2((along+time*1.3)*.042,across*.075)));
      float crest=cos(along*1.85+time*1.7+1.6*sin(across*.28)+2.4*gust);
      float ripple=crest*gust*(1.-smoothstep(.25,1.35,foot))*mix(.35,1.,depth);
      slope=slope*(.65+gust)+d*(.072*ripple);
      vec3 n=normalize(vec3(-slope.x,1.,-slope.y)),view=normalize(eye-world),ray=reflect(-view,n);
      float F=.0204+.9796*pow(1.-clamp(dot(n,view),0.,1.),5.);
      ${cached?"vec3 reflected=cachedSky(ray);":`
      vec2 uv=gl_FragCoord.xy/resolution;
      vec2 offset=vec2(dot(n,right),-dot(n.xz,forward.xz)*.66)*${LakeRender.lakeReflectionDistortion}*mix(.25,1.,depth);
      float edge=smoothstep(0.,.035,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
      vec3 reflected=sky(ray,false);
      if(reflectionStrength>0.)reflected=mix(reflected,unpackLight(texture(reflectionMap,uv+offset*edge)),reflectionStrength);
      `}
      vec3 deep=mix(vec3(.018,.095,.105),vec3(.008,.042,.062)*(.85+.32*noise(world.xz*.025)),district);
      vec3 body=mix(deep,vec3(.19,.23,.15)*(.89+.20*noise(p*1.7)),exp(-max(0.,shore)*vec3(.5,.25,.18)))*mix(1.,.36,dusk)*(1.+.10*ripple);
      float glint=pow(max(0.,dot(ray,sun)),mix(620.,95.,smoothstep(.15,2.,foot)));
      vec3 sp=lightCoord(world)*.5+.5;float sunlit=1.;
      if(all(greaterThan(sp,vec3(.002))) && all(lessThan(sp,vec3(.998))))sunlit=texture(shadow,vec3(sp.xy,sp.z-.00022));
      vec3 color=mix(body*mix(.65,1.,sunlit),reflected,F)+sunlight()*glint*F*2.8*sunlit;
      if(spring>0.){
        color=mix(color,festivalWater(world.xz,view.xz,time,reflected,depth,F),spring);
      }
      if(cyberBounds.w>0.){
        float wash=districtAt(world.xz,cyberBounds);
        if(wash>0.){
          vec3 paint=cyberWater(reflected,world.xz,depth,foot,F,time);
          color=mix(color,paint,wash);
        }
      }
      if(inkBounds.w>0.){
        float wash=districtAt(world.xz,inkBounds);
        if(wash>0.){
          vec3 paint=inkWater(reflected,world.xz,depth,1.-smoothstep(.45,1.55,foot),time);
          color=mix(color,paint*(1.-.64*dusk),wash);
        }
      }
      if(hillGarden.z>hillGarden.x){
        float hill=hillGardenAt(world.xz,hillGarden);
        if(hill>0.)color=mix(color,hillGardenWater(reflected,world.xz,depth,F,ripple,sunlit)*(1.-.65*dusk),hill);
      }
      if(harbor.z>harbor.x){
        float weight=harborAt(world.xz,harbor+vec4(0.,0.,0.,16.*harborView));
        if(weight>0.)color=mix(color,harborWater(reflected,world.xz,depth,F,ripple,glint,sunlit,foot,time,dusk),weight);
        float day=sunlit*(1.-.80*dusk)*(1.-.94*cyberView);
        color=parkWater(color,world.xz,n.xz,shore,foot,time,day,spring);
      }
      pixel=packLight(fog(color,-view,distance(eye,world),world,eye.y));
    }`;
  const finish=`in vec2 uv;uniform highp sampler2D image;uniform vec2 resolution;out vec4 pixel;
    uniform float hillView;
    uniform vec4 hillGarden;
    uniform highp sampler2D sceneDepth,mountains,cityAtlas;
    uniform float dusk;
    uniform float spring,cyberView,cyberDetail,inkView,nearClip,farClip,time;uniform vec4 inkBounds,cyberBounds;
    uniform vec3 eye,forward,right,up;uniform vec2 focal;
    ${LakeShaders.finishGLSL}
    ${LakeShaders.inkFinishGLSL}
    float depthAt(ivec2 p){
      return texelFetch(sceneDepth,clamp(p,ivec2(0),textureSize(sceneDepth,0)-1),0).r;
    }
    vec2 contourBend(ivec2 p,float d,float depthRange,float widthBias){
      int span=clamp(int(round(resolution.y/680.+widthBias)),1,3);
      ivec2 dx=ivec2(span,0),dy=ivec2(0,span);
      return vec2(depthAt(p-dx)+depthAt(p+dx)-2.*d,depthAt(p-dy)+depthAt(p+dy)-2.*d)/depthRange;
    }
    vec3 districtFinish(vec3 color){
      if(spring<=0. && cyberView<=0. && inkView<=0. && hillView<=0.)return color;
      ivec2 p=ivec2(gl_FragCoord.xy);float d=depthAt(p);
      vec2 xy=(uv*2.-1.)/focal;vec3 ray=forward+right*xy.x+up*xy.y;
      if(d>=1.){
        if(inkView>0.){
          vec3 scroll=inkFinish(color,vec2(0),ray,1.e5,eye,inkBounds,1.,dusk,1.);
          if(cyberView<=0.)return mix(color,scroll,inkView);
          vec3 city=cyberFinish(color,ray,1.e5,eye,cyberBounds,1.,time,cyberDetail);
          return twilightSky(color,scroll,city,ray,inkView,cyberView);
        }
        if(cyberView>0.)return cyberFinish(color,ray,1.e5,eye,cyberBounds,cyberView,time,cyberDetail);
        return color;
      }
      float depthRange=1.-d+nearClip/(farClip-nearClip),z=nearClip*farClip/((farClip-nearClip)*depthRange);
      // C alone (including its harbor approach) needs no contour samples.
      if(cyberView>0. && inkView<=0. && spring<=0. && hillView<=0.)
        return cyberFinish(color,ray,z,eye,cyberBounds,cyberView,time,cyberDetail);
      vec3 w=eye+z*ray;
      float outsideGarden=1.-hillGardenAt(w.xz,hillGarden);
      float pencil=hillView*(1.-outsideGarden),blossom=spring*outsideGarden;
      vec3 painted=color;
      if(inkView>0.){
        vec2 bend=contourBend(p,d,depthRange,.8);
        painted=inkFinish(color,bend,ray,z,eye,inkBounds,inkView,dusk,outsideGarden);
      }
      if(pencil>0. || blossom>0.){
        vec2 bend=contourBend(p,d,depthRange,0.);
        if(pencil>0.)painted+=gardenPencil(color,bend,w.xz,z,pencil)-color;
        if(blossom>0.)painted+=springFinish(color,bend,w,z,blossom)-color;
      }
      if(cyberView>0.)painted+=cyberFinish(color,ray,z,eye,cyberBounds,cyberView,time,cyberDetail)-color;
      return painted;
    }
    vec3 film(vec2 p){vec3 x=max(unpackLight(texture(image,p)),0.)*.78;x=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);
      return mix(1.055*pow(x,vec3(1./2.4))-.055,12.92*x,lessThanEqual(x,vec3(.0031308)));}
    float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
    float brightness(vec2 p){return luma(film(p));}
    // Search along the edge for a change in polarity. Read at texel centers
    // so the packed-light fallback is decoded before we average luminance.
    vec2 edgeEnd(vec2 along,vec2 across,float midpoint,float threshold,float firstSum){
      float first=.5*firstSum-midpoint;
      if(abs(first)>=threshold)return vec2(1.,first);
      for(int i=1;i<4;i++){
        float span=float(1<<i);vec2 p=uv+along*span;
        float delta=.5*(brightness(p)+brightness(p+across))-midpoint;
        if(abs(delta)>=threshold)return vec2(span,delta);
      }
      return vec2(12.,0.);
    }
    void main(){
      vec2 dx=vec2(1./resolution.x,0),dy=vec2(0,1./resolution.y);
      vec3 center=film(uv),west=film(uv-dx),east=film(uv+dx),north=film(uv-dy),south=film(uv+dy);
      float m=luma(center),w=luma(west),e=luma(east),n=luma(north),s=luma(south);
      float hi=max(m,max(max(w,e),max(n,s))),lo=min(m,min(min(w,e),min(n,s))),range=hi-lo;
      if(range<max(.025,hi*.10)){pixel=vec4(districtFinish(center),1.);return;}
      float nw=brightness(uv-dx-dy),ne=brightness(uv+dx-dy),sw=brightness(uv-dx+dy),se=brightness(uv+dx+dy);
      float horizontal=abs(nw+sw-2.*w)+2.*abs(n+s-2.*m)+abs(ne+se-2.*e);
      float vertical=abs(nw+ne-2.*n)+2.*abs(w+e-2.*m)+abs(sw+se-2.*s);
      bool alongX=horizontal>=vertical;
      vec3 neg=alongX?north:west,pos=alongX?south:east;
      bool useNeg=abs(luma(neg)-m)>=abs(luma(pos)-m);
      vec3 neighbor=useNeg?neg:pos;
      float gradient=luma(neighbor)-m,midpoint=m+.5*gradient;
      vec2 across=(alongX?dy:dx)*(useNeg?-1.:1.),along=alongX?dx:dy;
      // Reuse the axial and diagonal samples for the first step on each side.
      float firstA=(alongX?w:n)+(useNeg?nw:(alongX?sw:ne));
      float firstB=(alongX?e:s)+(useNeg?(alongX?ne:sw):se);
      vec2 a=edgeEnd(-along,across,midpoint,abs(gradient)*.25,firstA);
      vec2 b=edgeEnd(along,across,midpoint,abs(gradient)*.25,firstB);
      vec2 nearest=a.x<b.x?a:b;
      float coverage=nearest.y*gradient>0. ? .5-nearest.x/(a.x+b.x) : 0.;
      float average=(2.*(w+e+n+s)+nw+ne+sw+se)/12.;
      float subpixel=smoothstep(0.,1.,abs(average-m)/range);
      pixel=vec4(districtFinish(mix(center,neighbor,max(coverage,.5*subpixel*subpixel))),1.);
    }`;

  async function create(canvas,scene,settings,onLost,debug){
    // Only the final screen triangle targets the canvas. All depth-tested
    // passes use their own framebuffer attachments.
    const gl=canvas.getContext("webgl2",{alpha:false,antialias:false,depth:false});
    if(!gl)throw Error("WebGL 2 unavailable");
    const hdr=!!gl.getExtension("EXT_color_buffer_float");
    const multiDraw=gl.getExtension("WEBGL_multi_draw");
    const parallel=gl.getExtension("KHR_parallel_shader_compile");
    const batchFirsts=multiDraw && new Int32Array(32),batchCounts=multiDraw && new Int32Array(32);
    const pack=hdr?"vec4 packLight(vec3 c){return vec4(c,1.);}vec3 unpackLight(vec4 v){return v.rgb;}":
      "vec4 packLight(vec3 c){float m=clamp(ceil(max(max(c.r,c.g),c.b)*255./16.)/255.,1./255.,1.);return vec4(c/(m*16.),m);}vec3 unpackLight(vec4 v){return v.rgb*(16.*v.a);}";
    const resources=[],entrance=LakeShaders.entranceGLSL;
    function make(type){
      const value=gl["create"+type]();resources.push([type,value]);return value;
    }
    // Submit all links before checking any status. A status read on an
    // unfinished shader would serialize the driver's compilation jobs.
    const programs=[];
    function program(vs,fs){
      const id=make("Program"),uniforms=new Map();
      for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,pack+entrance+fs]]){
        const shader=gl.createShader(type);gl.shaderSource(shader,"#version 300 es\nprecision highp float;\n"+src);
        gl.compileShader(shader);
        gl.attachShader(id,shader);gl.deleteShader(shader);
      }
      gl.linkProgram(id);programs.push(id);
      // Uniform values belong to the linked program and survive useProgram.
      // Copy vector components because the caller can mutate a pose in place.
      function set(name,value){
        let slot=uniforms.get(name);
        if(slot===undefined){
          const location=gl.getUniformLocation(id,name);
          slot=location===null?null:{location,previous:typeof value==="number"?undefined:[]};
          uniforms.set(name,slot);
        }
        if(!slot)return;
        if(typeof value==="number"){
          if(Object.is(slot.previous,value))return;
          slot.previous=value;
          gl.uniform1f(slot.location,value);
        }else{
          const previous=slot.previous;
          let changed=false;
          for(let i=0;i<value.length;i++)if(!Object.is(previous[i],value[i])){
            previous[i]=value[i];changed=true;
          }
          if(changed)gl["uniform"+value.length+"fv"](slot.location,value);
        }
      }
      function sampler(name,i){
        const location=gl.getUniformLocation(id,name);
        if(location!==null)gl.uniform1i(location,i);
      }
      return {use:()=>gl.useProgram(id),set,sampler};
    }
    const worldVertex=vertex(false),ground=program(worldVertex,solid(false)),mirrorGround=program(worldVertex,solid(true));
    const hillTrees=scene.garden && program(worldVertex,treeSurface);
    const water=program(worldVertex,lake()),sky=program(screen,backdrop),post=program(screen,finish);
    const cachedGround=program(worldVertex,solid(false,true)),cachedWater=program(worldVertex,lake(true));
    const captureSky=program(screen,skyLight+LakeShaders.reflectionSkyGLSL+`
      out vec4 pixel;void main(){pixel=packLight(skyTableColor(gl_FragCoord.xy));}`);
    const cloud=scene.pixelClouds && program(vertex(true),cloudSurface);
    const depth=program(plantVertex+"layout(location=0) in vec3 position;uniform vec3 sun;"+lightSpace+
      "void main(){vec3 p=plantScaleColor.x>0.?plantPoint(position):position;gl_Position=vec4(lightCoord(p),1.);}","void main(){}");
    try{
      if(scene.load){
        gl.flush();
        scene=await scene.load();
      }
      if(parallel){
        while(programs.some(id=>gl.getProgramParameter(id,parallel.COMPLETION_STATUS_KHR)===false)){
          if(gl.isContextLost())throw Error("WebGL context lost during shader compilation");
          await new Promise(resolve=>setTimeout(resolve,16));
        }
      }
      for(const id of programs){
        if(gl.getProgramParameter(id,gl.LINK_STATUS))continue;
        const logs=[gl.getProgramInfoLog(id),...(gl.getAttachedShaders(id) || []).map(shader=>gl.getShaderInfoLog(shader))];
        throw Error(logs.filter(Boolean).join("\n") || "WebGL program failed to link");
      }
    }catch(error){
      for(const program of programs)gl.deleteProgram(program);
      throw error;
    }
    const uploadMesh=(data,streamed=false,indices)=>{
      const vao=streamed?gl.createVertexArray():make("VertexArray");
      const vertices=streamed?gl.createBuffer():make("Buffer");
      gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      for(const [i,size,offset] of [[0,3,0],[1,3,12],[2,4,24]]){
        gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,40,offset);
      }
      const mesh={vao,count:indices?.length??data.length/10};
      if(indices){
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,make("Buffer"));
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
        mesh.indexBytes=indices.BYTES_PER_ELEMENT;
        mesh.indexType=mesh.indexBytes===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT;
      }
      if(streamed)mesh.dispose=()=>{gl.deleteVertexArray(vao);gl.deleteBuffer(vertices);};
      return mesh;
    };
    const campusGeometry=LakeRender.upload(scene,uploadMesh,undefined,settings.coarse);
    const customModels=new Map();
    function registerModels(models){
      if(!models)return;
      for(const [name,data] of Object.entries(models)){
        if(!data||!data.length||customModels.has(name))continue;
        customModels.set(name,{...uploadMesh(data),bounds:LakeRender.modelBounds(data)});
      }
    }
    const motion=scene.townMotion;
    registerModels(motion?.models);
    const visitorBuffer=make("Buffer");
    gl.bindVertexArray(campusGeometry.visitor.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,visitorBuffer);
    for(const [index,size,offset] of [[3,3,0],[4,2,12]]){
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index,size,gl.FLOAT,false,20,offset);
      gl.vertexAttribDivisor(index,1);
    }
    let visitorData=new Float32Array(0);
    const empty=make("VertexArray");
    gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_3D,make("Texture"));
    gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,...LakeDistrictLight.size,0,gl.RGBA,gl.UNSIGNED_BYTE,scene.campusLight);
    for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,axis,gl.CLAMP_TO_EDGE);
    for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,filter,gl.LINEAR);
    // drawElements takes byte offsets. Cell and LOD ranges stay in vertices.
    const drawOffset=(mesh,first)=>first*(mesh.indexBytes||1);
    function drawAtOffset(mesh,offset,count){
      if(mesh.indexBytes)gl.drawElements(gl.TRIANGLES,count,mesh.indexType,offset);
      else gl.drawArrays(gl.TRIANGLES,offset,count);
    }
    function drawMesh(mesh,first=mesh.first||0,count=mesh.count){
      gl.bindVertexArray(mesh.vao);drawAtOffset(mesh,drawOffset(mesh,first),count);
    }
    function uploadPlants(data){
      const buffer=make("Buffer");
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      return buffer;
    }
    const campusPlants=uploadPlants(campusGeometry.instanceData);
    const districts=new Map();
    let previousRemoved,shadowDirty=false,usingDistrict=false, plantBuffer=campusPlants;
    function registerDistrict(section,name="cf"){
      if(typeof section==="function")return LakeRender.mountDistrict(districts,name,section,campusGeometry,uploadMesh);
      if(!districts.has(name)) districts.set(name,{geometry:LakeRender.upload(section,uploadMesh,campusGeometry),plants:uploadPlants(section.plants.data)});
    }
    function drawPlantInstances(mesh,first,count){
      gl.bindVertexArray(mesh.vao);
      // Each plant LOD owns its VAO. Only the instance range can change.
      if(!mesh.instanceBuffer){
        for(const index of [5,6]){
          gl.enableVertexAttribArray(index);gl.vertexAttribDivisor(index,1);
        }
      }
      if(mesh.instanceBuffer!==plantBuffer || mesh.instanceFirst!==first){
        gl.bindBuffer(gl.ARRAY_BUFFER,plantBuffer);
        gl.vertexAttribPointer(5,4,gl.FLOAT,false,32,first*32);
        gl.vertexAttribPointer(6,4,gl.FLOAT,false,32,first*32+16);
        mesh.instanceBuffer=plantBuffer;mesh.instanceFirst=first;
      }
      gl.drawArraysInstanced(gl.TRIANGLES,0,mesh.count,count);
    }
    const triangle=()=>{gl.bindVertexArray(empty);gl.drawArrays(gl.TRIANGLES,0,3);};
    function allocateTexture(unit){
      const tex=make("Texture");gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
      for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      return tex;
    }
    const shadow=allocateTexture(1),shadowFB=make("Framebuffer");
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    function target(unit){return {unit,fb:make("Framebuffer"),tex:allocateTexture(unit)};}
    const mirrorTarget=target(0),main=target(2);
    mirrorTarget.z=make("Renderbuffer");
    for(const [unit,name,fallback] of [
      [5,"inkLandscape",[242,235,215,255]],[6,"cityAtlas",[28,51,66,255]],
      [7,"hillClouds",[82,157,213,0]],[8,"hillCanopy",[89,130,68,255]],[9,"hillBrush",[188,188,188,255]]
    ]){
      allocateTexture(unit);
      let image=scene[name];
      if(image){
        try{
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
        }catch(error){
          if(error.name!=="SecurityError")throw error;
          console.warn("浏览器拒绝读取园区贴图，已使用备用颜色",name);
          image=null;
        }
      }
      if(!image){
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(fallback));
      }else if(unit===8){
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      }
    }
    if(hillTrees){hillTrees.use();hillTrees.sampler("gardenLeaves",8);}
    sky.use();sky.sampler("gardenClouds",7);
    for(const shader of [ground,mirrorGround,cachedGround]){
      shader.use();shader.sampler("gardenClouds",7);shader.sampler("gardenLeaves",8);shader.sampler("gardenBrush",9);
    }
    main.z=allocateTexture(4);
    for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.NEAREST);
    function sizeTarget(t,w,h,colorOnly=false){
      gl.activeTexture(gl.TEXTURE0+t.unit);gl.bindTexture(gl.TEXTURE_2D,t.tex);
      gl.texImage2D(gl.TEXTURE_2D,0,hdr?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t.tex,0);
      if(colorOnly){
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,null);
      }else if(t===main){
        gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,t.z);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t.z,0);
      }else{
        gl.bindRenderbuffer(gl.RENDERBUFFER,t.z);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,t.z);
      }
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("Incomplete render target");
    }
    const {sun,lightRight,lightUp,farShadow}=LakeRender;
    function light(p){p.set("sun",sun);p.set("lightRight",lightRight);p.set("lightUp",lightUp);p.set("extent",farShadow);}
    for(const shader of [ground,mirrorGround,water,cachedGround,cachedWater]){
      shader.use();shader.sampler("campusLight",3);shader.sampler("shadow",1);light(shader);
    }
    for(const shader of [ground,mirrorGround,cachedGround,post]){shader.use();shader.sampler("cityAtlas",6);}
    for(const shader of [cachedGround,cachedWater]){shader.use();shader.sampler("skyTable",0);}
    water.use();water.sampler("reflectionMap",0);post.use();post.sampler("image",2);post.sampler("sceneDepth",4);post.sampler("mountains",5);
    const waterOcclusion=LakeRender.waterOcclusion(),waterQuery=make("Query");
    let pendingWater;
    let shadowSize=0,key="",lastReflection=-1,oldView,prevLift,oldGlasses=false,skyView;
    const profile=debug?.createProfiler("WebGL 2",canvas,settings,debug.webglTimer(gl),debug.webglCompletion?.(gl));
    function frame(camera,trains,time,visitors=[],treasure,flagPulse=0,benchmark,dynamicObjects=[]){
      const districtKey=camera.district===true ? "cf" : camera.district || false;
      const activeDistrict=districtKey ? districts.get(districtKey) : null;
      const geometry=activeDistrict ? activeDistrict.geometry : campusGeometry;
      plantBuffer=activeDistrict ? activeDistrict.plants : campusPlants;
      const activeKey=activeDistrict ? districtKey : false;
      const glasses=!!camera.glasses;
      if(usingDistrict!==activeKey || oldGlasses!==glasses || prevLift!==camera.orbitalLift || previousRemoved!==camera.removedParts){
        previousRemoved=camera.removedParts;
        usingDistrict=activeKey;oldGlasses=glasses;prevLift=camera.orbitalLift;shadowDirty=true;lastReflection=-1;oldView=null;waterOcclusion.reset();
      }
      profile?.beginRender(benchmark?"high":settings.level);
      const sample=profile?.sample;
      const draw=sample?(mesh,first,count=mesh.count)=>{drawMesh(mesh,first,count);sample.draw(count);}:drawMesh;
      const drawPlants=sample?(mesh,first,count)=>{
        drawPlantInstances(mesh,first,count);sample.draw(mesh.count,count);
      }:drawPlantInstances;
      const tier=benchmark?.tier??settings.tier,[w,h]=benchmark?.size??settings.size(canvas);
      const motionZone=campusGeometry.updateRegions(camera,tier,settings.coarse);
      if(motionZone && !activeDistrict)dynamicObjects=motion.at(time,dynamicObjects,camera,tier,motionZone);
      const detail=camera.aerial?LakeRender.aerialDetail:tier;
      const viewWidth=benchmark?.originalSize[0]??w,viewHeight=benchmark?.originalSize[1]??h;
      const v=LakeRender.view(camera,viewWidth,viewHeight);
      const hillPencil=(benchmark || settings.level==="high" || settings.level==="ray") ? v.hillView : 0;
      const mainPlanes=LakeRender.frustum(v),mainSight=LakeRender.sightSphere(v);
      const waterInView=geometry.waterInView(mainPlanes,mainSight);
      if(visitors.length){
        gl.bindBuffer(gl.ARRAY_BUFFER,visitorBuffer);
        if(visitorData.length<visitors.length*5){
          visitorData=new Float32Array(Math.max(128,visitors.length)*5);
          gl.bufferData(gl.ARRAY_BUFFER,visitorData.byteLength,gl.DYNAMIC_DRAW);
        }
        for(let i=0;i<visitors.length;i++){
          const {position,yaw}=visitors[i];
          visitorData.set(position,i*5);
          visitorData[i*5+3]=Math.cos(yaw);visitorData[i*5+4]=Math.sin(yaw);
        }
        gl.bufferSubData(gl.ARRAY_BUFFER,0,visitorData,0,visitors.length*5);
      }
      // The low tier has no lake mirror. Reuse its colour target for the sky table.
      const table=LakeRender.reflectionSky,low=!benchmark && settings.level==="low";
      const cacheSky=low && table.enabled(settings.level,v,camera.race);
      const rw=low?table.width:Math.max(1,Math.round(viewWidth*tier.reflection));
      const rh=low?table.height:Math.max(1,Math.round(viewHeight*tier.reflection));
      const sizeKey=w+","+h+","+rw+","+rh+","+low;
      if(key!==sizeKey){
        key=sizeKey;canvas.width=w;canvas.height=h;
        sizeTarget(main,w,h);sizeTarget(mirrorTarget,rw,rh,low);skyView=null;lastReflection=-1;waterOcclusion.reset();
      }
      // Poll at most one query and only read it once the GPU has finished.
      if(pendingWater && gl.getQueryParameter(waterQuery,gl.QUERY_RESULT_AVAILABLE)){
        pendingWater(gl.getQueryParameter(waterQuery,gl.QUERY_RESULT));pendingWater=null;
      }
      const potentialStrength=!camera.aerial && waterInView && tier.reflection && benchmark?.lakeReflection!==false?
        1-Math.min(1,Math.max(0,(v.eye[1]-140)/180)):0;
      if(!potentialStrength)waterOcclusion.reset();
      const strength=waterOcclusion.hidden(v,time)?0:potentialStrength;
      gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);
      if(shadowDirty || shadowSize!==tier.shadow){
        const resizeShadow=shadowSize!==tier.shadow;
        shadowDirty=false;shadowSize=tier.shadow;profile?.beginPass("far shadows",shadowSize,shadowSize);
        gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shadow);
        if(resizeShadow)gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
        gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFB);gl.viewport(0,0,shadowSize,shadowSize);gl.clear(gl.DEPTH_BUFFER_BIT);
        depth.use();light(depth);geometry.campus(LakeRender.shadowPlanes([0,0,0],farShadow),v.eye,0,draw,undefined,{drawPlants,drawRange:draw,glasses,orbitalLift:camera.orbitalLift});
        sample?.endPass();
      }
      if(cacheSky && table.changed(v,skyView)){
        profile?.beginPass("Reflection sky",rw,rh);
        gl.bindFramebuffer(gl.FRAMEBUFFER,mirrorTarget.fb);gl.viewport(0,0,rw,rh);
        captureSky.use();captureSky.set("sun",sun);captureSky.set("eye",v.eye);
        for(const name of ["dusk","spring","frontlineView","inkView","expoView","harborView"])captureSky.set(name,v[name]);
        triangle();sample?.draw(3);sample?.endPass();
        skyView=v;
      }
      function setup(p,mirror){
        p.use();
        p.set("raceCar",camera.raceCar || [0,0,0,0]);
        p.set("race",camera.race || [0,0,0,camera.kartLift || 0]);
        p.set("kart",camera.kart || [0,0,0,0]);
        p.set("wheelSpin",camera.wheelSpin || [0,0,0,0]);
        p.set("wheelTravel",camera.wheelTravel || [0,0,0,0]);
        for(const name of ["eye","forward","right","up"])p.set(name,v[name]);p.set("nearClip",v.near);p.set("farClip",v.far);
        p.set("sightFar",v.sightFar);p.set("launchZ",v.launchZ??1e6);
        p.set("hillGarden",v.hillGarden);
        p.set("hillView",v.hillView);
        p.set("focal",[v.fx,v.fy]);p.set("dusk",v.dusk);p.set("spring",v.spring);p.set("sun",sun);p.set("mirror",mirror);p.set("time",time);
        p.set("cyberView",v.cyberView);p.set("cyberDetail",tier.cyberDetail);p.set("cyberBounds",v.cyberBounds);p.set("pixelClouds",v.pixelClouds);
        p.set("expoView",v.expoView);
        p.set("frontlineBounds",v.frontlineBounds);p.set("frontlineView",v.frontlineView);
        p.set("harbor",v.harbor);p.set("harborView",v.harborView);
        p.set("inkBounds",v.inkBounds);p.set("inkView",v.inkView);
        p.set("plaqueScale",LakeRender.plaqueScale(v,canvas.clientHeight));
        p.set("translation",[0,0,0]);p.set("rotation",[1,0,0,0]);
      }
      const cloudOffset=geometry.pixelClouds && v.pixelClouds>0 ? LakeRender.pixelCloudOffset(time) : null;
      function render(t,mirror,width,height,region){
        profile?.beginPass(mirror===1?"Forward":"Mirror",width,height);
        const planes=mirror===1?mainPlanes:(region?.planes??LakeRender.frustum(v,mirror));
        const sight=mirror===1?mainSight:LakeRender.sightSphere(v,mirror);
        const lodHeight=mirror===1?viewHeight:height;
        gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.viewport(0,0,width,height);
        // On tile GPUs discard previous colour contents before applying the mirror scissor.
        gl.clear(settings.coarse?gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT:gl.DEPTH_BUFFER_BIT);
        if(region){gl.enable(gl.SCISSOR_TEST);gl.scissor(region.x,region.y,region.width,region.height);}
        const opaque=cacheSky?cachedGround:mirror===1?ground:mirrorGround;
        setup(opaque,mirror);opaque.set("flagPulse",flagPulse);
        let batchMesh,batchSize=0,batchVertices=0;
        function submitBatch(){
          if(!batchSize)return;
          gl.bindVertexArray(batchMesh.vao);
          if(batchSize===1)drawAtOffset(batchMesh,batchFirsts[0],batchCounts[0]);
          else if(batchMesh.indexBytes)multiDraw.multiDrawElementsWEBGL(gl.TRIANGLES,batchCounts,0,batchMesh.indexType,batchFirsts,0,batchSize);
          else multiDraw.multiDrawArraysWEBGL(gl.TRIANGLES,batchFirsts,0,batchCounts,0,batchSize);
          sample?.draw(batchVertices);
          batchSize=0;batchVertices=0;
        }
        function queueMesh(mesh,first=mesh.first||0,count=mesh.count){
          if(batchMesh?.vao!==mesh.vao || batchSize===batchFirsts.length)submitBatch();
          batchMesh=mesh;batchFirsts[batchSize]=drawOffset(mesh,first);batchCounts[batchSize++]=count;
          batchVertices+=count;
        }
        let drawingTrees=false;
        function drawVegetation(mesh,first,count){
          if(batchSize)submitBatch();
          if(mesh.hillTree && !drawingTrees){setup(hillTrees,mirror);drawingTrees=true;}
          else if(!mesh.hillTree && drawingTrees){opaque.use();drawingTrees=false;}
          drawPlants(mesh,first,count);
        }
        // Batch consecutive ranges of the same static buffer without changing draw order.
        const drawRange=multiDraw?queueMesh:draw;
        geometry.campus(planes,v.eye,detail.foliage*(mirror<0?.62:1),drawRange,
          LakeRender.detailPlane(v,lodHeight,mirror),{drawPlants:drawVegetation,drawRange,multiDraw,sight,glasses,orbitalLift:camera.orbitalLift,
            view:mirror===1?v:undefined,farPlane:LakeRender.distantPlane(v,lodHeight,mirror,detail.farErrorPixels)});
        if(multiDraw)submitBatch();
        if(drawingTrees)opaque.use();
        if(mirror===1 && camera.glasses && !camera.orbitalLift)geometry.drawVirtual(camera.welcomeTrail,planes,sight,draw);
        function drawObject(obj,mesh){
          opaque.set("translation",obj.position);
          opaque.set("rotation",[Math.cos(obj.yaw),Math.sin(obj.yaw),obj.tilt?.[0]??0,obj.tilt?.[1]??0]);
          draw(mesh);
        }
        for(const train of trains)if(LakeRender.instanceVisible(geometry.train.bounds,train,planes,sight))drawObject(train,geometry.train);
        if(visitors.length){
          opaque.set("instanced",1);
          gl.bindVertexArray(geometry.visitor.vao);
          gl.bindBuffer(gl.ARRAY_BUFFER,visitorBuffer);
          LakeRender.visibleRuns(geometry.visitor.bounds,visitors,planes,(first,count)=>{
            gl.vertexAttribPointer(3,3,gl.FLOAT,false,20,first*20);
            gl.vertexAttribPointer(4,2,gl.FLOAT,false,20,first*20+12);
            gl.drawArraysInstanced(gl.TRIANGLES,0,geometry.visitor.count,count);
            sample?.draw(geometry.visitor.count,count);
          },sight);
          opaque.set("instanced",0);
        }
        if(treasure && LakeRender.instanceVisible(geometry.treasure.bounds,treasure,planes,sight))drawObject(treasure,geometry.treasure);
        if(dynamicObjects&&dynamicObjects.length&&customModels.size){
          for(const obj of dynamicObjects){
            if(mirror<0 && obj.visorLabel)continue;
            const mesh=customModels.get(obj.model);
            if(mesh && LakeRender.instanceVisible(mesh.bounds,obj,planes,sight))drawObject(obj,mesh);
          }
        }
        if(cloudOffset){
          setup(cloud,mirror);cloud.set("translation",cloudOffset);draw(geometry.pixelClouds);
        }
        if(mirror===1 && waterInView){
          const surface=cacheSky?cachedWater:water;
          setup(surface,1);surface.set("resolution",[w,h]);surface.set("reflectionStrength",strength);
          const sampleWater=potentialStrength && waterQuery && !pendingWater;
          if(sampleWater)gl.beginQuery(gl.ANY_SAMPLES_PASSED,waterQuery);
          draw(geometry.water);
          if(sampleWater){gl.endQuery(gl.ANY_SAMPLES_PASSED);pendingWater=waterOcclusion.sample(v,time);}
        }
        gl.depthFunc(gl.LEQUAL);gl.depthMask(false);setup(sky,mirror);triangle();gl.depthMask(true);gl.depthFunc(gl.LESS);
        sample?.draw(3);
        if(region)gl.disable(gl.SCISSOR_TEST);
        if(mirror<0 || !(v.spring || v.cyberView || v.inkView || hillPencil))gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT]);
        sample?.endPass();
      }
      const moved=LakeRender.viewChanged(v,oldView);
      if(!strength)lastReflection=-1;
      else if(moved||time-lastReflection>.085||lastReflection<0){
        const region=geometry.reflectionRegion(v,rw,rh);
        render(mirrorTarget,-1,rw,rh,region);lastReflection=time;
      }
      render(main,1,w,h);
      profile?.beginPass("fastAA",w,h);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);post.use();post.set("spring",v.spring);
      post.set("cyberView",v.cyberView);post.set("cyberDetail",tier.cyberDetail);
      post.set("cyberBounds",v.cyberBounds);post.set("time",time);
      post.set("inkView",v.inkView);post.set("inkBounds",v.inkBounds);post.set("dusk",v.dusk);
      post.set("hillView",hillPencil);
      if(v.spring || v.cyberView || v.inkView || hillPencil){
        post.set("hillGarden",v.hillGarden);
        for(const name of ["eye","forward","right","up"])post.set(name,v[name]);
        post.set("nearClip",v.near);post.set("farClip",v.far);post.set("focal",[v.fx,v.fy]);
      }
      post.set("resolution",[w,h]);triangle();oldView=v;
      sample?.draw(3);
      sample?.endPass();profile?.endRender();
    }
    const lost=e=>{e.preventDefault();onLost("WebGL context lost");};canvas.addEventListener("webglcontextlost",lost);
    return {frame,registerModels,registerDistrict,profile,labelOccluded:campusGeometry.labelOccluded,firstFrame(...args){
      if(profile)profile.beginFrame(performance.now());
      frame(...args);profile?.endFrame();gl.finish();if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error("WebGL first frame failed");},
      reset(){lastReflection=-1;oldView=null;waterOcclusion.reset();},dispose(){campusGeometry.releaseRegions();profile?.dispose();customModels.clear();canvas.removeEventListener("webglcontextlost",lost);
        for(const [kind,obj] of resources)gl["delete"+kind](obj);gl.getExtension("WEBGL_lose_context")?.loseContext();}};
  }
  return {create};
})();
