import * as T from '../monster-rise/assets/three.module.js';
import {seeded,texture,TAU} from './workshop.js';

// Two heights of wind-sheared clouds, a silver lining towards the horizon
// and the star field are drawn behind the miniature, at constant screen cost.
export function createSky(scene){
  const rng=seeded(137);
  const tex=texture(256,(ctx,size)=>{
    const pixels=ctx.createImageData(size,size);
    for(let i=0;i<pixels.data.length;i+=4){
      pixels.data[i]=rng()*255;pixels.data[i+1]=rng()*255;pixels.data[i+2]=rng()*255;pixels.data[i+3]=255;
    }
    ctx.putImageData(pixels,0,0);
  });
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.encoding=T.LinearEncoding;
  const uniforms={noiseMap:{value:tex},time:{value:0},ratio:{value:1},act:{value:0},sunrise:{value:0}};
  const mat=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:`varying vec2 st;
      uniform sampler2D noiseMap;
      uniform float time,ratio,act,sunrise;
      float hash(vec2 p){return texture2D(noiseMap,(p+.5)/256.,-10.).r;}
      float noise(vec2 p){
        vec2 f=fract(p);
        return hash(floor(p)+f*f*(3.-2.*f));
      }
      float mist(vec2 p){
        mat2 turn=mat2(1.63,1.27,-1.27,1.63);
        float n=0.,a=.5;
        for(int i=0;i<6;i++){
          n+=noise(p)*a;
          p=turn*p+10.4;
          a*=.51;
        }
        return n;
      }
      void main(){
        vec2 p=vec2((st.x-.5)*ratio,st.y);
        float t=time*.011;
        float town=1.-step(.5,act);
        float dawn=sunrise;
        vec3 base=mix(vec3(.024,.048,.126),vec3(.024,.205,.343),1.-smoothstep(.15,1.1,st.y));
        if(act>2.5)base*=vec3(.65,.61,.79);
        if(act>3.5)base+=vec3(.104,.015,.085);
        base=mix(base,vec3(.22,.41,.64),dawn);
        vec2 star=p*155.;
        vec3 seed=texture2D(noiseMap,(floor(star)+.5)/256.,-10.).rgb;
        float d=length(fract(star)-.5);
        float s=step(.954,seed.r)*(.67+.32*sin(time*1.63+seed.b*35.))*exp(-d*mix(32.,6.,seed.g));
        vec2 light=vec2(.15+.17*town,.35+.23*(1.-town));
        float ray=length(p-light);
        float haze=exp(-ray*2.45);
        vec3 sky=base+mix(vec3(.16,.53,.71),vec3(1.,.57,.29),dawn)*haze+s;
        float streak=noise(vec2((p.x+.45*p.y)*15.+t,1.2));
        sky+=haze*streak*vec3(.10,.16,.19);
        vec2 q=p*vec2(3.4,5.1)+vec2(t,.0);
        float f=mist(q);
        float h=f+.49-st.y*1.38+.17*sin(4.*p.x+2.6)+.11*(1.-town);
        vec3 lit=mix(vec3(.39,.67,.93),vec3(1.,.78,.54),dawn);
        vec3 shadow=mix(vec3(.035,.091,.224),vec3(.42,.29,.49),dawn);
        vec3 cloud=mix(shadow,lit,clamp(1.19-h*2.0,0.,1.)*(.28+haze));
        cloud+=lit*.27*exp(-abs(h-.38)*18.);
        sky=mix(sky,cloud,smoothstep(.29,.47,h)*.93);
        float g=mist(vec2(p.x*5.-t*1.7,p.y*8.+18.))-.98*p.y;
        sky=mix(sky,shadow*(.78+.28*g)+lit*.15*exp(-abs(g-.27)*15.),smoothstep(.19,.35,g));
        vec2 edge=st-.5;
        sky*=1.-.88*dot(edge,edge);
        gl_FragColor=vec4(sky,1.);
      }`
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),mat);
  mesh.frustumCulled=false;
  mesh.renderOrder=-999;
  scene.add(mesh);
  return {update(time,ratio,act,sunrise){
    uniforms.time.value=time;uniforms.ratio.value=ratio;uniforms.act.value=act;uniforms.sunrise.value=sunrise;
  },dispose(){tex.dispose();mat.dispose();mesh.geometry.dispose();mesh.removeFromParent();}};
}

export function clockFace(){
  return texture(1024,(c,size)=>{
    c.translate(size/2,size/2);
    function ring(r,color,width){
      c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    function radial(r,colors){
      const g=c.createRadialGradient(0,0,0,0,0,r);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
      c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
    }
    const ink='#38211b',cream='#ffe2a1',gold='#d69142';
    radial(514,[cream,cream,'#ffedae','#ffc363','#ad541f']);
    radial(337,['#132744','#21496a','#0c1b2e']);
    for(const r of [304,320,328,340,347,454,490,498])ring(r,r<334?gold:ink,r===340?6:3);
    for(let i=0;i<120;i++){
      c.save();c.rotate(i*TAU/120);
      c.fillStyle=ink;
      const w=i%10===0?8:i%2===0?4:2;
      c.fillRect(-w/2,-488,w,w*3+10);
      if(i%10===0){
        c.font='bold 81px "Times New Roman",serif';c.textBaseline='middle';c.textAlign='center';
        c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/10],0,-395,156);
        c.beginPath();c.arc(0,-302,6,0,TAU);c.fillStyle=cream;c.fill();
      }
      c.fillStyle=i%5?gold:cream;c.fillRect(-1,-317,2,i%5?7:22);
      c.restore();
    }
    const rng=seeded(1945);
    for(let i=0;i<480;i++){
      const a=rng()*TAU,r=287*Math.sqrt(rng());
      c.fillStyle=rng()>.6?cream:'#88c8df';
      c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,.5+rng()*1.8,0,TAU);c.fill();
    }
    for(let i=0;i<12;i++){
      c.rotate(TAU/12);c.save();c.translate(0,110);ring(164,'#a57842',1.5);c.restore();
      c.strokeStyle=gold;c.lineWidth=2;
      c.beginPath();c.moveTo(-44,77);c.lineTo(0,i%3?217:276);c.lineTo(44,77);c.stroke();
      c.fillStyle=gold;c.beginPath();c.moveTo(0,235);c.lineTo(6,252);c.lineTo(0,267);c.lineTo(-6,252);c.fill();
    }
    ring(181,gold,3);ring(195,gold,1);ring(106,gold,2);
    radial(95,[ink,'#855332',ink]);ring(90,cream,4);
  });
}
