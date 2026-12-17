import { CanvasTexture, DoubleSide, MeshBasicMaterial, NearestFilter } from 'three';
import { campusAt, DISTRICT_RADIUS, DISTRICT_SCALE } from '../district-layout.js';
import { waterShader } from '../festival-style.js';

// A small plan of the actual banks supplies the reflected silhouettes on the
// curved game map. Red stores height, green identifies foliage and blue varies bays.
export function createPaintedWater(buildings, [west,north,east,south]) {
  const canvas=document.createElement('canvas');
  canvas.width=384; canvas.height=Math.ceil(384*(south-north)/(east-west));
  const pen=canvas.getContext('2d');
  pen.setTransform(canvas.width/(east-west),0,0,canvas.height/(south-north),0,0);
  pen.translate(-west,-north);
  const ink=(height,vegetation,seed)=>`rgb(${Math.min(255,Math.round(height*4))} ${vegetation} ${seed})`;
  for(const [i,{outline,height}] of buildings.entries()){
    pen.fillStyle=ink(height,0,(i*73)%255); pen.beginPath();
    for(const [j,[x,z]] of outline.entries())j?pen.lineTo(x,z):pen.moveTo(x,z);
    pen.closePath();pen.fill();
  }
  const atlas=new CanvasTexture(canvas);
  atlas.flipY=false;atlas.generateMipmaps=false;atlas.minFilter=atlas.magFilter=NearestFilter;
  const time={value:0}, origin=campusAt({x:0,y:0,z:1});
  const material=new MeshBasicMaterial({side:DoubleSide});
  material.onBeforeCompile=shader=>{
    shader.uniforms.festivalClock=time;shader.uniforms.bankPlan={value:atlas};
    shader.vertexShader='varying vec3 lakePosition;\n'+shader.vertexShader.replace('#include <project_vertex>',
      'lakePosition=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
    shader.fragmentShader=`varying vec3 lakePosition; uniform float festivalClock; uniform sampler2D bankPlan;
      ${waterShader()}
      vec3 paintedLake(){
        vec2 chart=vec2(${origin})+vec2(lakePosition.x,-lakePosition.y)*${DISTRICT_RADIUS.toFixed(1)}/(lakePosition.z*${DISTRICT_SCALE});
        vec3 view=normalize(cameraPosition-lakePosition), up=normalize(lakePosition);
        float tilt=clamp(dot(view,up),0.,1.);
        vec3 tangent=view-up*dot(view,up);
        vec2 across=vec2(-tangent.x,tangent.y)/max(.001,length(tangent.xy));
        float slope=tilt/max(.06,length(tangent));
        vec3 reflected=mix(vec3(.44,.50,.65),vec3(.86,.71,.68),tilt);
        float shore=1.;
        for(int i=1;i<=12;i++){
          float d=float(i)*(2.2+float(i)*.53);
          vec2 site=chart+across*d;
          site+=vec2(.48,.22)*sin(chart.y*2.8+sin(chart.x*.56)+festivalClock*.56);
          vec2 uv=(site-vec2(${west},${north}))/vec2(${east-west},${south-north});
          if(any(lessThan(uv,vec2(0))) || any(greaterThan(uv,vec2(1))))break;
          vec3 bank=texture2D(bankPlan,uv).rgb;
          if(bank.r*63.75<max(.55,d*slope))continue;
          float light=step(.33,fract(dot(site,vec2(.28,.19))+bank.b*3.3))*step(.25,fract(d*slope*.32));
          reflected=bank.g>.6 ? vec3(.88,.49,.60) : bank.g>.15 ? vec3(.23,.35,.25)
            : mix(vec3(.38,.20,.19),vec3(.97,.66,.34),light);
          shore=smoothstep(0.,39.,d);break;
        }
        return festivalWater(chart,across,festivalClock,reflected,shore,1.-tilt);
      }\n`+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=paintedLake();');
  };
  material.customProgramCacheKey=()=>'festival-lake';
  return { material,time, tree(normal,scale,green) {
    const [x,z]=campusAt(normal);
    pen.fillStyle=ink(5.7*scale,green?90:220,103);pen.beginPath();
    pen.ellipse(x,z,2.8*scale,2.3*scale,0,0,2*Math.PI);pen.fill();atlas.needsUpdate=true;
  }};
}
