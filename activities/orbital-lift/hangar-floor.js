import * as T from '../floor-battle/vendor/three.module.min.js';
import {berths} from './hangar-plan.js';
import {hall,launchGate} from './hangar-port.js';

const depth=hall.rear-hall.front;

function atlas(size,paint){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  paint(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.anisotropy=4;
  return map;
}

// One 12 m square of replaceable deck plating. The hatch, countersunk screws
// and drain grates are shallow enough to bake into the same material mask.
function deckPlates(){
  let seed=731;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const plates=atlas(1024,c=>{
    function rect(x,y,w,h,value){
      c.fillStyle='rgb('+value+','+value+','+value+')';
      c.fillRect(x,y,w,h);
    }
    rect(0,0,1024,1024,28);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=i*256,y=j*256;
      rect(x+1,y+1,254,254,102+random()*28);
      rect(x+2,y+2,252,1,198);
      rect(x+2,y+2,1,252,166);
      rect(x+3,y+252,249,2,84);
      for(const dx of [8,248])for(const dy of [8,64,192,248]){
        rect(x+dx-1,y+dy,3,3,199);
        rect(x+dx-1,y+dy-1,3,3,35);
      }
      if((i+j*2)%7===1){
        rect(x+29,y+46,131,158,40);
        rect(x+32,y+49,125,152,186);
        rect(x+34,y+51,123,150,108);
        rect(x+87,y+61,26,7,43);
        for(let v=0;v<6;v++)rect(x+54,y+142+v*6,84,3,71);
      }
      if((i+2*j)%5===2){
        rect(x+32,y+28,48,3,184);
        for(let n=0;n<9;n++)rect(x+32+n*5,y+34,2,7,174);
      }
    }
    for(const x of [501,523]){
      rect(x-2,0,2,1024,194);
      rect(x,0,21,1024,33);
      for(let i=0;i<1024;i+=5)rect(x,i,21,1.6,119);
    }
    for(let i=0;i<4700;i++){
      c.globalAlpha=.12+.28*random();
      c.strokeStyle=i%3?'#f4f4f4':'#393939';
      c.lineWidth=.8;
      const x=random()*1024,y=random()*1024;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+random()**3*67,y+random()**3*17);c.stroke();
    }
  });
  plates.wrapS=plates.wrapT=T.RepeatWrapping;
  return plates;
}

function deckStencils(tugs){
  return atlas(2048,c=>{
    const yellow='#fca92a',white='#efebe4';
    c.scale(2048/hall.width,2048/depth);c.translate(hall.width/2,-hall.front);
    function line(color,width,...points){
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();
      for(const [x,z] of points)c.lineTo(x,z);
      c.stroke();
    }
    for(const s of [-1,1]){
      const x=s*38;
      const edge=launchGate.x+s*(launchGate.width/2-2);
      line(yellow,.16,[x,hall.rear],[x,-14],[edge,-28],[edge,hall.front]);
      for(let z=-46;z<44;z+=5)line(white,.12,[x-s*.5,z],[x-s*.5,z+2]);
      for(let z=-45;z<-23;z+=3){
        const p=launchGate.x+s*10;
        line(white,.35,[p-1,z],[p,z-.72],[p+1,z]);
      }
    }
    line(yellow,.19,[-7,45],[-7,28],[9,24],[12,18],[12,-5],[launchGate.x,-24],[launchGate.x,hall.front]);
    line(yellow,.12,[-15,46],[-15,25],[-20,22],[-37,22]);
    for(let z=-6;z<24;z+=6)for(let i=0;i<2;i++){
      const x=z<18?10:7;
      line(white,.28,[x-.92,z+i*.78],[x,z+i*.78-.64],[x+.92,z+i*.78]);
    }
    berths.forEach(({x,z,yawRad})=>{
      c.save();c.translate(x,z);c.rotate(-yawRad);
      for(const s of [-1,1]){
        line(yellow,.12,[s*9,8.6],[s*9,-8.6],[s*7.6,-10],[s*3,-10]);
        line(white,.17,[s*9,7.4],[s*9,8.6],[s*7.6,10],[s*3,10]);
        line(white,.17,[s*9,-7.4],[s*9,-8.6],[s*7.6,-10],[s*6,-10]);
        line(yellow,.22,[s*5,11.8],[s*8,11.8]);
        for(let j=0;j<6;j++)line(yellow,.16,[s*(5+j*.46),12.3],[s*(5.35+j*.46),12.8]);
      }
      for(let j=-9;j<10;j+=2)line(white,.08,[0,j],[0,j+1]);
      c.restore();
    });
    // Stencils face arriving pilots from the ends of the three walkways.
    // Keep the first number clear of the rails on both sides of the ramp.
    c.textAlign='center';c.textBaseline='middle';c.font='900 112px sans-serif';
    [[-9.78,16.14,.08],[-21.2,5.9,-.3],[19.3,6.4,.78]].forEach(([x,z,angle],i)=>{
      c.save();c.translate(x,z);c.rotate(angle);
      c.scale(i ? .032 : .028,i ? .048 : .037);
      c.clearRect(-74,-56,148,112);
      c.fillStyle='#ffffff';c.fillText(berths[i].number,0,0);
      c.clearRect(-70,-3,140,3);
      c.restore();
    });
    // Bake contact darkening for the static towing units into the same sheet.
    for(const [x,z] of tugs)for(const offset of [0,5.19]){
      c.save();c.translate(x+offset,z);c.scale(3.7,1.84);
      const shade=c.createRadialGradient(0,0,.36,0,0,1);
      shade.addColorStop(0,'#000e');shade.addColorStop(1,'#0000');
      c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
    }
  });
}

// Broad reflections of the sun and the hangar opening on brushed steel.
// Sampling them analytically avoids a second geometry pass over the fleet.
export function buildApron(scene,wearMap,tugs){
  const plates=deckPlates(),lines=deckStencils(tugs);
  const paint=new T.ShaderMaterial({
    uniforms:{plates:{value:plates},lines:{value:lines},wear:{value:wearMap}},
    vertexShader:`
      varying vec3 deck;
      varying vec2 stencil;
      void main(){
        stencil=uv;
        deck=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(deck,1.);
      }`,
    fragmentShader:`
      varying vec3 deck;
      varying vec2 stencil;
      uniform sampler2D plates,lines,wear;
      void main(){
        vec2 p=deck.xz;
        vec4 mark=texture2D(lines,stencil);
        float plate=texture2D(plates,p/12.+.19).r;
        vec4 grit=texture2D(wear,p*.36);
        vec4 stain=texture2D(wear,p*.105+vec2(.2,.6));
        float abrasion=grit.r+stain.r-1.45;
        float ink=mark.a*smoothstep(.75,1.14,stain.r+grit.g);
        vec3 paint=mix(vec3(.078,.088,.105),mark.rgb*mark.rgb*.83,ink);
        vec3 eye=normalize(cameraPosition-deck);
        vec2 sight=normalize(eye.xz+vec2(.00001));
        float cone=smoothstep(-22.,-6.,p.x-.05*p.y)*(1.-smoothstep(29.,42.,p.x));
        float front=1.-smoothstep(-42.,25.,p.y);
        float edge=min(43.-abs(p.x),46.-p.y);
        float shade=.28+.72*smoothstep(.0,10.,edge);
        float ramp=length(max(abs(p-vec2(-11.,32.))-vec2(5.,14.),vec2(0.)));
        shade*=.32+.68*smoothstep(.0,2.,ramp);
        vec3 base=paint*(.64+cone*front*.69)*(.77+abrasion);
        float spread=abs(sight.x-.05+.18*abrasion);
        float gloss=exp(-spread*11.)+.45*exp(-spread*3.);
        float beam=exp(-abs(eye.y-.09)*5.);
        float sun=gloss*beam*cone*smoothstep(.12,.8,sight.y);
        float grain=clamp(.75+abrasion*3.+(stain.g-.5)*1.8,.12,1.8);
        vec3 shine=vec3(1.,.49,.21)*sun*grain*(.33+front*1.5);
        float fresnel=pow(1.-abs(eye.y),3.);
        shine+=vec3(.09,.16,.28)*fresnel*cone*front*max(0.,sight.y);
        float work=pow(.5+.5*cos(p.y*.63+p.x*.14+stain.g),12.);
        shine+=vec3(.18,.091,.04)*work*grain*fresnel;
        vec3 color=(base+shine*(1.-ink*.6))*shade*plate*2.18;
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(hall.width,depth),paint);
  mesh.rotation.x=-Math.PI/2;mesh.position.z=(hall.rear+hall.front)/2;
  mesh.name='hangar-apron';scene.add(mesh);
  return {dispose(){plates.dispose();lines.dispose();}};
}
