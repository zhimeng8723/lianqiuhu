import * as T from '../floor-battle/vendor/three.module.min.js';

// Small linear HDR lighting probe. Broad pale sky, a copper ground bounce,
// broken strip lights on the truss and several stops of headroom for the sun.
export function reflections(renderer){
  const width=256,height=128,pixels=new Float32Array(width*height*4);
  for(let row=0;row<height;row++)for(let i=0;i<width;i++){
    const a=(i/width-.5)*Math.PI*2,y=Math.sin((row/height-.5)*Math.PI);
    const sky=Math.max(y,0),ground=Math.max(0,-y);
    const haze=.22*Math.exp(-Math.abs(y+.06)*6);
    const sun=19*Math.exp(-Math.pow((a-.83)*7,2)-Math.pow((y-.55)*11,2));
    const strip=Math.abs(y-.19)<.032&&Math.sin(a*16)>.05?3.9:0;
    const reflector=Math.abs(Math.sin(a*3+.3))<.12&&y<.63&&y>-.46?1.1:0;
    pixels.set([.026+sky*.56+ground*.34+haze+sun+strip+reflector*.64,
      .04+sky*.78+ground*.22+haze+sun*.84+strip*.79+reflector*.8,
      .067+sky+ground*.15+haze+sun*.58+strip*.51+reflector,1],(row*width+i)*4);
  }
  const source=new T.DataTexture(pixels,width,height,T.RGBAFormat,T.FloatType);
  source.mapping=T.EquirectangularReflectionMapping;source.needsUpdate=true;
  const generator=new T.PMREMGenerator(renderer);
  const result=generator.fromEquirectangular(source);
  generator.dispose();source.dispose();
  return result;
}

// Small, depth-tested point-spread kernels on the actual work lamps. All
// lenses in an assembly share one draw, no fullscreen postprocessing pass.
export function lampScatter(emitters){
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,
    uniforms:{power:{value:1}},
    vertexShader:`
      varying vec2 offset;
      varying vec3 radiance;
      void main(){
        offset=uv*2.-1.;
        radiance=instanceColor;
        vec4 origin=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
        origin.xy+=offset*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        gl_Position=projectionMatrix*origin;
      }`,
    fragmentShader:`
      uniform float power;
      varying vec2 offset;
      varying vec3 radiance;
      void main(){
        float r2=dot(offset,offset);
        float disk=max(0.,1.-r2);
        float glow=disk*disk/(1.+38.*r2);
        float streak=exp(-abs(offset.y)*92.)*disk*disk;
        gl_FragColor=vec4(radiance,power*(glow+.13*streak));
      }`
  });
  const halos=new T.InstancedMesh(new T.PlaneGeometry(),material,emitters.length);
  const matrix=new T.Matrix4(),tint=new T.Color();
  emitters.forEach(([x,y,z,w,h,color],i)=>{
    matrix.makeScale(w,h,1).setPosition(x,y,z);
    halos.setMatrixAt(i,matrix);
    halos.setColorAt(i,tint.setHex(color));
  });
  halos.frustumCulled=false;
  halos.renderOrder=2;
  return halos;
}
