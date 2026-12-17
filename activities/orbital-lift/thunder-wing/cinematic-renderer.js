/** Three r149 only: full resolution scene plus quarter resolution highlight bloom. */
export function createCinematicRenderer({THREE,renderer,quality='high'}) {
  let width=1,height=1,disposed=false;
  const supported=typeof renderer.setRenderTarget==='function'&&typeof renderer.getRenderTarget==='function'&&typeof renderer.getPixelRatio==='function'&&typeof THREE.WebGLRenderTarget==='function';
  let sceneTarget=null,bloomTarget=null,blurTarget=null,quad=null,postScene=null,postCamera=null,extract=null,blur=null,composite=null;
  const vertex=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
  const blurFunctions=`vec3 filtered(sampler2D image,vec2 uv,vec2 stepSize){vec3 c=texture2D(image,uv).rgb*.227027;c+=texture2D(image,uv+stepSize*1.384615).rgb*.316216;c+=texture2D(image,uv-stepSize*1.384615).rgb*.316216;c+=texture2D(image,uv+stepSize*3.230769).rgb*.070270;c+=texture2D(image,uv-stepSize*3.230769).rgb*.070270;return c;}`;
  // The canvas antialias flag does not apply to offscreen targets. WebGL1 uses
  // this edge filter in the existing composite pass instead of another buffer.
  const antialiasFunctions=`vec3 sceneColor(vec2 uv){vec3 center=texture2D(tScene,uv).rgb;if(useFxaa<.5)return center;vec3 luma=vec3(.299,.587,.114);float m=dot(center,luma);float nw=dot(texture2D(tScene,uv+sceneTexel*vec2(-1.,-1.)).rgb,luma),ne=dot(texture2D(tScene,uv+sceneTexel*vec2(1.,-1.)).rgb,luma),sw=dot(texture2D(tScene,uv+sceneTexel*vec2(-1.,1.)).rgb,luma),se=dot(texture2D(tScene,uv+sceneTexel).rgb,luma);float low=min(m,min(min(nw,ne),min(sw,se))),high=max(m,max(max(nw,ne),max(sw,se)));if(high-low<max(.0312,high*.125))return center;vec2 direction=vec2(-((nw+ne)-(sw+se)),(nw+sw)-(ne+se));float reduce=max((nw+ne+sw+se)*.03125,.0078125);direction=clamp(direction/(min(abs(direction.x),abs(direction.y))+reduce),vec2(-8.),vec2(8.))*sceneTexel;vec3 a=.5*(texture2D(tScene,uv+direction*(-1./6.)).rgb+texture2D(tScene,uv+direction*(1./6.)).rgb);vec3 b=a*.5+.25*(texture2D(tScene,uv+direction*-.5).rgb+texture2D(tScene,uv+direction*.5).rgb);float l=dot(b,luma);return l<low||l>high?a:b;}`;
  if(supported) {
    const targetOptions={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false};
    sceneTarget=new THREE.WebGLRenderTarget(1,1,{...targetOptions,depthBuffer:true});bloomTarget=new THREE.WebGLRenderTarget(1,1,targetOptions);blurTarget=new THREE.WebGLRenderTarget(1,1,targetOptions);
    sceneTarget.texture.name='cinematic-scene';bloomTarget.texture.name='cinematic-bloom';blurTarget.texture.name='cinematic-blur';
    const material=(uniforms,fragment)=>new THREE.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,depthTest:false,depthWrite:false,toneMapped:false});
    extract=material({tScene:{value:sceneTarget.texture},texel:{value:new THREE.Vector2(1,1)}},`varying vec2 vUv;uniform sampler2D tScene;uniform vec2 texel;void main(){vec3 c=(texture2D(tScene,vUv+texel).rgb+texture2D(tScene,vUv-texel).rgb+texture2D(tScene,vUv+vec2(texel.x,-texel.y)).rgb+texture2D(tScene,vUv+vec2(-texel.x,texel.y)).rgb)*.25;float brightness=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.66,.96,brightness),1.);}`);
    blur=material({tImage:{value:bloomTarget.texture},stepSize:{value:new THREE.Vector2(1,0)}},`varying vec2 vUv;uniform sampler2D tImage;uniform vec2 stepSize;${blurFunctions}void main(){gl_FragColor=vec4(filtered(tImage,vUv,stepSize),1.);}`);
    composite=material({tScene:{value:sceneTarget.texture},tBloom:{value:bloomTarget.texture},sceneTexel:{value:new THREE.Vector2(1,1)},useFxaa:{value:0},strength:{value:.26}},`varying vec2 vUv;uniform sampler2D tScene;uniform sampler2D tBloom;uniform vec2 sceneTexel;uniform float useFxaa;uniform float strength;${antialiasFunctions}void main(){vec3 color=sceneColor(vUv)+texture2D(tBloom,vUv).rgb*strength;float vignette=1.-smoothstep(.32,.83,length((vUv-.5)*vec2(1.,.8)))*.17;gl_FragColor=vec4(color*vignette,1.);
      #include <encodings_fragment>
    }`);
    postScene=new THREE.Scene();postCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),extract);quad.frustumCulled=false;quad.name='cinematic-postprocess-quad';postScene.add(quad);
  }
  function setSize(w,h){
    width=Math.max(1,Math.round(w||1));height=Math.max(1,Math.round(h||1));if(!supported)return;
    const ratio=renderer.getPixelRatio()||1;
    const drawingSize=typeof renderer.getDrawingBufferSize==='function'?renderer.getDrawingBufferSize(new THREE.Vector2()):new THREE.Vector2(Math.floor(width*ratio),Math.floor(height*ratio));
    // Match the real output exactly: a second quality cap here blurred phones
    // even when the renderer had already allocated a sharper drawing buffer.
    const fw=Math.max(1,drawingSize.x),fh=Math.max(1,drawingSize.y),bw=Math.max(1,Math.round(fw/4)),bh=Math.max(1,Math.round(fh/4));
    sceneTarget.setSize(fw,fh);bloomTarget.setSize(bw,bh);blurTarget.setSize(bw,bh);extract.uniforms.texel.value.set(1/fw,1/fh);composite.uniforms.sceneTexel.value.set(1/fw,1/fh);
  }
  function setQuality(value){
    quality=['high','medium','low'].includes(value)?value:'high';
    if(composite){
      composite.uniforms.strength.value=quality==='high'?.3:.17;
      const maximum=renderer.capabilities?.maxSamples??2;
      const samples=quality!=='low'&&renderer.capabilities?.isWebGL2&&maximum>=2?2:0;
      composite.uniforms.useFxaa.value=samples?0:1;
      if(sceneTarget.samples!==samples){sceneTarget.samples=samples;sceneTarget.dispose();}
    }
    setSize(width,height);
  }
  function render(scene,camera){
    if(disposed)return;
    if(!supported||quality==='low'){renderer.render(scene,camera);return;}
    const previous=renderer.getRenderTarget();
    renderer.setRenderTarget(sceneTarget);renderer.render(scene,camera);
    quad.material=extract;renderer.setRenderTarget(bloomTarget);renderer.render(postScene,postCamera);
    // Both blur axes run at quarter size. The final full-size composite now
    // reads bloom once instead of doing five blur samples per screen pixel.
    quad.material=blur;blur.uniforms.tImage.value=bloomTarget.texture;blur.uniforms.stepSize.value.set(1/bloomTarget.width,0);
    renderer.setRenderTarget(blurTarget);renderer.render(postScene,postCamera);
    blur.uniforms.tImage.value=blurTarget.texture;blur.uniforms.stepSize.value.set(0,1/blurTarget.height);
    renderer.setRenderTarget(bloomTarget);renderer.render(postScene,postCamera);
    quad.material=composite;renderer.setRenderTarget(previous);renderer.render(postScene,postCamera);
  }
  function dispose(){if(disposed)return;disposed=true;for(const resource of [sceneTarget,bloomTarget,blurTarget,quad?.geometry,extract,blur,composite])resource?.dispose();}
  setQuality(quality);
  return {render,setSize,setQuality,dispose};
}
