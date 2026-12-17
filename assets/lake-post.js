"use strict";

const LakePost=LakeShaders.common+`
@group(0) @binding(1) var direct:texture_2d<f32>;
@group(0) @binding(2) var indirect:texture_2d<f32>;
@group(0) @binding(3) var motion:texture_2d<f32>;
@group(0) @binding(4) var history:texture_2d<f32>;
@group(0) @binding(5) var occlusion:texture_2d<f32>;
@group(0) @binding(6) var linearSampler:sampler;
@group(0) @binding(7) var bloom:texture_2d<f32>;
@group(0) @binding(8) var sceneDepth:texture_depth_2d;
@group(0) @binding(9) var mountains:texture_2d<f32>;
fn depthAt(p:vec2i)->f32 {
  return textureLoad(sceneDepth,clamp(p,vec2i(0),vec2i(textureDimensions(sceneDepth))-1),0);
}
${LakeShaders.finishWGSL}
${LakeShaders.inkFinishWGSL}
// The second difference vanishes on a sloped plane and picks out folds and silhouettes.
fn contourBend(p:vec2i,d:f32,depthRange:f32,widthBias:f32)->vec2f {
  let span=clamp(i32(round(f.cam.screen.y/680.+widthBias)),1,3);
  let dx=vec2i(span,0);let dy=vec2i(0,span);
  return vec2f(depthAt(p-dx)+depthAt(p+dx)-2.*d,depthAt(p-dy)+depthAt(p+dy)-2.*d)/depthRange;
}
fn districtFinish(color:vec3f,p:vec2i)->vec3f {
  let hillPencil=f.lightRight.w*step(.5,f.settings.z);
  if(f.spring<=0. && f.cyberView<=0. && f.inkView<=0. && hillPencil<=0.){return color;}
  let d=depthAt(p);
  let xy=(((vec2f(p)+.5)/f.cam.screen.xy)*vec2f(2,-2)+vec2f(-1,1)-f.cam.screen.zw)/vec2f(f.cam.right.w,f.cam.up.w);
  let ray=f.cam.forward.xyz+f.cam.right.xyz*xy.x+f.cam.up.xyz*xy.y;
  if(d>=1.){
    if(f.inkView>0.){
      let scroll=inkFinish(color,vec2f(0),ray,1.e5,f.cam.eye.xyz,f.inkBounds,1.,f.cam.forward.w,1.);
      if(f.cyberView<=0.){return mix(color,scroll,f.inkView);}
      let city=cyberFinish(color,ray,1.e5,f.cam.eye.xyz,f.cyberBounds,1.,f.settings.x,f.cyberDetail);
      return twilightSky(color,scroll,city,ray,f.inkView,f.cyberView);
    }
    if(f.cyberView>0.){return cyberFinish(color,ray,1.e5,f.cam.eye.xyz,f.cyberBounds,f.cyberView,f.settings.x,f.cyberDetail);}
    return color;
  }
  let near=f.cam.eye.w;let depthRange=1.-d+near/(f.farClip-near);
  let z=near*f.farClip/((f.farClip-near)*depthRange);
  // C alone (including its harbor approach) needs no contour samples.
  if(f.cyberView>0. && f.inkView<=0. && f.spring<=0. && hillPencil<=0.){
    return cyberFinish(color,ray,z,f.cam.eye.xyz,f.cyberBounds,f.cyberView,f.settings.x,f.cyberDetail);
  }
  let w=f.cam.eye.xyz+z*ray;
  let outsideGarden=1.-hillGardenAt(w.xz,f.hillGarden);
  let pencil=hillPencil*(1.-outsideGarden);
  let blossom=f.spring*outsideGarden;
  // Each finish already includes its weight. Add its change from the same base
  // so neighboring styles fade once and each keeps its own stroke width.
  var painted=color;
  if(f.inkView>0.){
    let bend=contourBend(p,d,depthRange,.8);
    painted=inkFinish(color,bend,ray,z,f.cam.eye.xyz,f.inkBounds,f.inkView,f.cam.forward.w,outsideGarden);
  }
  if(pencil>0. || blossom>0.){
    let bend=contourBend(p,d,depthRange,0.);
    if(pencil>0.){painted+=gardenPencil(color,bend,w.xz,z,pencil)-color;}
    if(blossom>0.){painted+=springFinish(color,bend,w,z,blossom)-color;}
  }
  if(f.cyberView>0.){painted+=cyberFinish(color,ray,z,f.cam.eye.xyz,f.cyberBounds,f.cyberView,f.settings.x,f.cyberDetail)-color;}
  return painted;
}
fn readPixel(tex:texture_2d<f32>,p:vec2i)->vec4f{
  return textureLoad(tex,clamp(p,vec2i(0),vec2i(textureDimensions(tex))-1),0);
}
fn positionAt(p:vec2i)->vec3f{
  let z=readPixel(motion,p).w;
  let uv=(vec2f(p)+.5)/f.cam.screen.xy;
  let xy=(uv*vec2f(2,-2)+vec2f(-1,1)-f.cam.screen.zw)/vec2f(f.cam.right.w,f.cam.up.w);
  return vec3f(xy*z,-z);
}
fn sunContact(c:vec3f,normal:vec3f)->f32{
  let light=vec3f(dot(f.sun.xyz,f.cam.right.xyz),dot(f.sun.xyz,f.cam.up.xyz),-dot(f.sun.xyz,f.cam.forward.xyz));
  if(dot(normal,light)<=0.){return 1.;}
  // Offset the receiver by its pixel footprint to avoid hitting the same surface.
  let bias=max(.035,-c.z/(f.cam.screen.y*f.cam.up.w));
  let origin=c+normal*bias*2.;
  for(var i=1;i<=12;i++){
    let t=f32(i)/12.;
    let q=origin+light*(.05+2.8*t*t);
    if(-q.z<=f.cam.eye.w){break;}
    let ndc=q.xy/(-q.z)*vec2f(f.cam.right.w,f.cam.up.w)+f.cam.screen.zw;
    let uv=ndc*vec2f(.5,-.5)+.5;
    if(any(uv<=vec2f(0)) || any(uv>=vec2f(1))){break;}
    let gap=-q.z-readPixel(motion,vec2i(uv*f.cam.screen.xy)).w;
    if(gap>bias && gap<bias+.32){return mix(.50,1.,t*t);}
  }
  return 1.;
}
@fragment fn ao(s:Screen)->@location(0) vec4f{
  let p=vec2i(s.uv*f.cam.screen.xy);let c=positionAt(p);
  if(-c.z>400.){return vec4f(1,1,0,1);}
  // Select derivatives on the same side of a silhouette as the receiver.
  let l=c-positionAt(p-vec2i(1,0));let r=positionAt(p+vec2i(1,0))-c;
  let t=c-positionAt(p-vec2i(0,1));let b=positionAt(p+vec2i(0,1))-c;
  let normal=normalize(cross(select(b,t,abs(t.z)<abs(b.z)),select(r,l,abs(l.z)<abs(r.z)))+vec3f(0,0,.000001));
  let radius=clamp(.85*f.cam.up.w*f.cam.screen.y/max(1.,-c.z),2.,36.);
  var sum=0.;
  for(var i=0u;i<8u;i++){
    let angle=f32(i)*2.39996;let offset=vec2i(round(vec2f(cos(angle),sin(angle))*radius*(.32+.09*f32(i))));
    let d=positionAt(p+offset)-c;let lengthD=max(.001,length(d));
    sum+=max(0.,dot(normal,d)/lengthD-.07)*(1.-smoothstep(.12,2.1,lengthD));
  }
  var contact=1.;
  if(f.settings.z>1.5){contact=sunContact(c,normal);}
  return vec4f(clamp(1.-sum*.22,.46,1.),contact,0,1);
}
fn compose(p:vec2i,visibility:vec2f)->vec3f{
  let lit=readPixel(direct,p);
  return lit.rgb*mix(1.,visibility.y,lit.a)+readPixel(indirect,p).rgb*visibility.x;
}
@fragment fn temporal(s:Screen)->@location(0) vec4f{
  let p=vec2i(s.pos.xy);let visibility=textureSampleLevel(occlusion,linearSampler,s.uv,0.).rg;
  let now=compose(p,visibility);let v=readPixel(motion,p);let oldUV=s.uv+v.xy;
  // A rejected history sample contributes zero, so its four-neighbor clamp is unnecessary.
  let canReproject=f.settings.w>.5&&all(oldUV>vec2f(0))&&all(oldUV<vec2f(1))&&v.z>0.;
  if(!canReproject){return vec4f(now,v.w);}
  let h=textureSampleLevel(history,linearSampler,oldUV,0.);
  let valid=abs(h.a-v.z)<max(.09,.017*v.z);
  if(!valid){return vec4f(now,v.w);}
  var lo=now;var hi=now;
  for(var i=0u;i<4u;i++){
    let step=select(vec2i(0,1),vec2i(1,0),(i&1u)==0u)*select(-1,1,i>=2u);
    let c=compose(p+step,visibility);lo=min(lo,c);hi=max(hi,c);
  }
  let weight=mix(.87,.56,smoothstep(.005,.08,length(v.xy)));
  return vec4f(mix(now,clamp(h.rgb,lo-.012,hi+.012),weight),v.w);
}
@fragment fn bright(s:Screen)->@location(0) vec4f{
  var c=vec3f(0);let texel=1./vec2f(textureDimensions(history));
  for(var i=0u;i<4u;i++){
    let d=vec2f(f32(i&1u),f32(i>>1u))*2.-1.;
    let x=textureSampleLevel(history,linearSampler,s.uv+d*texel,0.).rgb;
    c+=x*max(0.,max(x.r,max(x.g,x.b))-1.18)/max(1.,max(x.r,max(x.g,x.b)));
  }
  return vec4f(c*.25,1);
}
fn bloomAt(uv:vec2f)->vec3f{
  let texel=1./vec2f(textureDimensions(bloom));
  var glow=textureSampleLevel(bloom,linearSampler,uv,0.).rgb*.25;
  for(var i=0u;i<8u;i++){
    let angle=f32(i)*.785398;
    glow+=textureSampleLevel(bloom,linearSampler,uv+texel*vec2f(cos(angle),sin(angle))*2.5,0.).rgb*.09375;
  }
  return glow;
}
@fragment fn blurBloom(s:Screen)->@location(0) vec4f{return vec4f(bloomAt(s.uv),1);}
// Keep the focal plane and cockpit sharp. Reject samples across depth discontinuities.
fn raceFilm(s:Screen)->vec3f{
  let center=textureSampleLevel(history,linearSampler,s.uv,0.);
  if(f.race.x<.5){return center.rgb;}
  let v=readPixel(motion,vec2i(s.pos.xy));
  let radius=smoothstep(.11,.51,length(s.uv-.5));
  let dof=select(0.,smoothstep(f.race.z+1.6,f.race.z+11.,v.w),f.race.z>0.);
  let delta=clamp(v.xy,vec2f(-.055),vec2f(.055))*f.race.y*radius;
  if(dof<.05 && length(delta)<.0007){return center.rgb;}
  var sum=center.rgb;
  var total=1.;
  for(var i=0;i<6;i++){
    let t=f32(i)*1.0472;
    let uv=s.uv+delta*(f32(i)/5.-.5)+vec2f(cos(t),sin(t))*dof*3.2/f.cam.screen.xy;
    let sampleColor=textureSampleLevel(history,linearSampler,uv,0.);
    let weight=1.-smoothstep(.5,max(1.,center.a*.42),abs(sampleColor.a-center.a));
    sum+=sampleColor.rgb*weight;
    total+=weight;
  }
  return sum/total;
}
@fragment fn film(s:Screen)->@location(0) vec4f{
  let color=tone(raceFilm(s)+bloomAt(s.uv)*.065);
  return vec4f(districtFinish(color,vec2i(s.pos.xy)),1);
}
@fragment fn filmPreblurred(s:Screen)->@location(0) vec4f{
  let glow=textureSampleLevel(bloom,linearSampler,s.uv,0.).rgb;
  let color=tone(raceFilm(s)+glow*.065);
  return vec4f(districtFinish(color,vec2i(s.pos.xy)),1);
}
fn luma(c:vec3f)->f32{return dot(c,vec3f(.2126,.7152,.0722));}
fn filmAt(p:vec2i)->vec3f{return tone(readPixel(direct,p).rgb);}
fn brightness(p:vec2i)->f32{return luma(filmAt(p));}
fn edgeEnd(origin:vec2i,along:vec2i,across:vec2i,midpoint:f32,threshold:f32,firstSum:f32)->vec2f{
  let first=.5*firstSum-midpoint;
  if(abs(first)>=threshold){return vec2f(1.,first);}
  for(var i=1u;i<4u;i++){
    let span=1<<i;let p=origin+along*span;
    let delta=.5*(brightness(p)+brightness(p+across))-midpoint;
    if(abs(delta)>=threshold){return vec2f(f32(span),delta);}
  }
  return vec2f(12.,0.);
}
@fragment fn fastAA(s:Screen)->@location(0) vec4f{
  let p=vec2i(s.pos.xy);let dx=vec2i(1,0);let dy=vec2i(0,1);
  let center=filmAt(p);let west=filmAt(p-dx);let east=filmAt(p+dx);let north=filmAt(p-dy);let south=filmAt(p+dy);
  let m=luma(center);let w=luma(west);let e=luma(east);let n=luma(north);let so=luma(south);
  let hi=max(m,max(max(w,e),max(n,so)));let lo=min(m,min(min(w,e),min(n,so)));let range=hi-lo;
  if(range<max(.025,hi*.10)){return vec4f(districtFinish(center,p),1);}
  let nw=brightness(p-dx-dy);let ne=brightness(p+dx-dy);let sw=brightness(p-dx+dy);let se=brightness(p+dx+dy);
  let horizontal=abs(nw+sw-2.*w)+2.*abs(n+so-2.*m)+abs(ne+se-2.*e);
  let vertical=abs(nw+ne-2.*n)+2.*abs(w+e-2.*m)+abs(sw+se-2.*so);
  let alongX=horizontal>=vertical;
  let neg=select(west,north,alongX);let pos=select(east,south,alongX);
  let useNeg=abs(luma(neg)-m)>=abs(luma(pos)-m);let neighbor=select(pos,neg,useNeg);
  let gradient=luma(neighbor)-m;let midpoint=m+.5*gradient;
  let across=select(dx,dy,alongX)*select(1,-1,useNeg);let along=select(dy,dx,alongX);
  // Span 1 uses the same axial and diagonal texels already read for the edge direction.
  let firstA=select(n,w,alongX)+select(select(ne,sw,alongX),nw,useNeg);
  let firstB=select(so,e,alongX)+select(se,select(sw,ne,alongX),useNeg);
  let a=edgeEnd(p,-along,across,midpoint,abs(gradient)*.25,firstA);
  let b=edgeEnd(p,along,across,midpoint,abs(gradient)*.25,firstB);
  let nearest=select(b,a,a.x<b.x);
  let coverage=select(0.,.5-nearest.x/(a.x+b.x),nearest.y*gradient>0.);
  let average=(2.*(w+e+n+so)+nw+ne+sw+se)/12.;
  let subpixel=smoothstep(0.,1.,abs(average-m)/range);
  return vec4f(districtFinish(mix(center,neighbor,max(coverage,.5*subpixel*subpixel)),p),1);
}
`;
