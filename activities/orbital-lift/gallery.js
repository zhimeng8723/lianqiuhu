import * as T from '../floor-battle/vendor/three.module.min.js';
import {lampScatter} from './reflections.js?v=capture-1';
import {chamferedBox,hullFinish} from './station.js?v=drive-1';
import {buildDeck} from './deck.js';

const half=Math.PI/2,tau=2*Math.PI,both=[-1,1];
const ivory=0xbabbb5,silver=0xa0a9ae,slate=0x505964,carbon=0x283039,seal=0x0c121a,
  ochre=0xb46732,brass=0xb4976b,ice=0xbaddf0,warm=0xfdd8a8,amber=0xf4af4f,mint=0x71dfcd;
const desks=[['供能','POWER'],['通信','COMMS'],['观测','OPTICS']];

function graphic(w,h,draw){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

// One stencil sheet for the removable cabinet doors. The serials stay legible
// when the visitor walks up to a rack without adding 64 material changes.
function nameplates(doors){
  const positions=[],uv=[],index=[];
  const map=graphic(1024,512,c=>{
    doors.forEach(([x,y,z,w,yaw,row],i)=>{
      const u=i%4,v=Math.floor(i/4);
      c.save();c.translate(u*256,v*32);
      c.fillStyle='#202730';c.fillRect(0,0,256,32);
      c.fillStyle=i%7?'#b5bdbe':'#dfa057';c.fillRect(6,4,8,24);
      c.font='bold 21px monospace';
      c.fillText('07 / '+row+'-'+String(i+1).padStart(2,'0'),23,23);
      for(let j=0;j<22;j++)c.fillRect(158+j*4,6,1+(j*17+i*11)%3,19);
      c.restore();
      const dx=w*.5*Math.cos(yaw),dz=-w*.5*Math.sin(yaw),h=w/16;
      positions.push(x-dx,y-h,z-dz,x+dx,y-h,z+dz,x+dx,y+h,z+dz,x-dx,y+h,z-dz);
      const l=u/4,b=1-(v+1)/16;
      uv.push(l,b,l+.25,b,l+.25,b+.0625,l,b+.0625);
      const k=i*4;
      index.push(k,k+1,k+2,k,k+2,k+3);
    });
  });
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(index);geometry.computeVertexNormals();
  return new T.Mesh(geometry,new T.MeshStandardMaterial({map,roughness:.51,metalness:.27}));
}

function readout(id){
  return graphic(1024,256,c=>{
    const accent='#63ffdc';
    const bg=c.createLinearGradient(0,0,940,230);
    bg.addColorStop(0,'#183645');bg.addColorStop(1,'#071b29');
    c.fillStyle=bg;c.fillRect(0,0,1024,256);
    c.fillStyle='#35515c';
    for(let i=0;i<32;i++)c.fillRect(32*i,0,1,256);
    for(let i=0;i<8;i++)c.fillRect(0,32*i,1024,1);
    c.fillStyle=accent;c.fillRect(0,0,11,256);
    c.font='bold 26px monospace';c.fillText('S1  /  0'+(id+1)+'     '+desks[id][1],46,55);
    c.font='bold 98px sans-serif';c.fillStyle='#ebfeff';c.fillText(desks[id][0],39,166);
    c.fillStyle=accent;c.fillRect(46,204,22,22);
    c.font='bold 25px sans-serif';c.fillText('运行正常',85,226);
    c.lineWidth=4;c.strokeStyle=accent;
    if(id===0){
      for(let j=0;j<4;j++){
        const x=400+j*105;
        c.strokeRect(x,52,76,148);
        for(let k=0;k<6;k++)c.fillRect(x+9,174-k*22,58,15);
        c.fillRect(x+19,41,38,8);
      }
    }else if(id===1){
      c.beginPath();
      for(let i=0;i<450;i++){
        const t=i/450;
        c.lineTo(370+i,127+Math.sin(t*54)*Math.sin(t*Math.PI)*(.31+.69*Math.sin(t*12)**2)*95);
      }
      c.stroke();
      for(let j=0;j<=30;j++)c.fillRect(370+j*15,217,2,j%5===0?12:6);
    }else{
      for(const r of [41,85,100]){
        c.beginPath();c.arc(588,128,r,0,tau);c.stroke();
      }
      c.fillRect(458,127,260,2);c.fillRect(587,12,2,232);
      c.fillRect(579,119,18,18);
    }
    for(let i=0;i<9;i++){
      c.fillStyle=i%3?'#719daa':'#c4f8ff';
      c.fillRect(880,38+i*22,106,5);c.fillStyle='#143041';
      c.fillRect(893+i*9,38+i*22,8,5);
    }
    // Recessed LCD under the retaining lip.
    const shade=c.createLinearGradient(0,0,0,256);
    shade.addColorStop(0,'#02080dde');shade.addColorStop(.076,'#040f222a');
    shade.addColorStop(.57,'#12304400');shade.addColorStop(.965,'#02132413');
    shade.addColorStop(1,'#00080c88');
    c.fillStyle=shade;c.fillRect(0,0,1024,256);
    c.fillStyle='#05132122';
    for(let i=0;i<64;i++)c.fillRect(0,i*4,1024,1);
  });
}


// The light from the window skims along the deck. Small area shadows under
// the three plinths and cabinet bases stay put as the blinds retract.
function deckLight(geometry){
  const paint=new T.ShaderMaterial({
    uniforms:{sun:{value:0}},transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 deck;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        deck=world.xz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      uniform float sun;
      varying vec2 deck;
      void main(){
        float x=abs(deck.x),z=deck.y;
        float side=smoothstep(6.7,8.3,x),rear=smoothstep(3.,4.65,z);
        float edge=max(max(side,rear),1.-smoothstep(-4.68,-3.05,z));
        float dx=abs(x-6.*floor((x+3.)/6.));
        vec2 outside=max(vec2(dx-1.29,z+3.78),vec2(0.));
        float contact=exp(-length(outside)*3.65);
        float occlusion=max(edge*.66,contact*.91);
        float rail=exp(-abs(x-1.8)*8.);
        float spill=exp(-abs(z+3.79)*2.8)*(1.-smoothstep(.81,1.24,dx));
        float bounce=rail*.32+spill*.29;
        float alpha=occlusion+bounce*(1.-occlusion);
        vec3 haze=mix(vec3(.019,.026,.05),vec3(.29,.72,1.)*(.81+.19*sun),bounce/max(alpha,.01));
        gl_FragColor=vec4(haze,alpha);
      }`
  });
  const mesh=new T.Mesh(geometry,paint);
  mesh.rotation.x=-half;mesh.position.y=.003;
  mesh.scale.set(18,10,1);
  return mesh;
}

// Cabin-local metres. -Z faces the planet, +Z leads into the transfer lock.
export function createGallery(scene){
  const room=new T.Group();
  room.name='星槎 · 观景舱 07';
  scene.add(room);
  const {coated:panel,metal}=hullFinish(true);
  const enamel=new T.MeshStandardMaterial({roughness:.64,metalness:.06});
  const lamps=new T.MeshBasicMaterial({toneMapped:false});
  const cube=new T.BoxGeometry(),milled=chamferedBox(),cylinder=new T.CylinderGeometry(1,1,1,12),unitQuad=new T.PlaneGeometry();
  const batches=new Map(),transform=new T.Object3D(),up=new T.Vector3(0,1,0),vector=new T.Vector3();
  const shutters=[],glints=[],doors=[];
  // Give each wing its own instance bounds so looking out of 07 does
  // not submit the whole deck behind the camera.
  const wings=new Map();
  let buildingDeck=false;
  function emit(parent,shape,paint,color){
    if(buildingDeck && parent===room){
      const {x,z}=transform.position;
      const wing=z>23?'bridge':x>9?'garden':x< -9?'drive':'hub';
      if(!wings.has(wing)){
        const group=new T.Group();
        wings.set(wing,group);
        room.add(group);
      }
      parent=wings.get(wing);
    }
    const key=parent.id+'/'+shape.id+'/'+paint.id;
    if(!batches.has(key))batches.set(key,{parent,shape,paint,items:[]});
    transform.updateMatrix();
    batches.get(key).items.push([transform.matrix.clone(),new T.Color(color)]);
  }
  function box(x,y,z,w,h,d,color,paint=panel,rx=0,ry=0,rz=0,parent=room){
    transform.position.set(x,y,z);transform.scale.set(w,h,d);
    transform.rotation.set(rx,ry,rz,'YXZ');
    const bevel=(paint===panel || paint===metal)&&Math.min(w,h,d)>.046;
    emit(parent,bevel?milled:cube,paint,color);
  }
  function rod(a,b,r,color,paint=metal,parent=room){
    vector.fromArray(b);transform.position.fromArray(a);vector.sub(transform.position);
    transform.position.addScaledVector(vector,.5);transform.scale.set(r,vector.length(),r);
    transform.quaternion.setFromUnitVectors(up,vector.normalize());
    emit(parent,cylinder,paint,color);
  }
  function decal(map,x,y,z,w,h,rx=0,ry=0){
    const paint=new T.MeshStandardMaterial({map,color:0x24394b,emissiveMap:map,
      emissive:0xffffff,emissiveIntensity:.93,envMapIntensity:.35,roughness:.44,metalness:.05,toneMapped:false});
    const mesh=new T.Mesh(unitQuad,paint);
    mesh.position.set(x,y,z);mesh.scale.set(w,h,1);mesh.rotation.set(rx,ry,0,'YXZ');
    room.add(mesh);
    return mesh;
  }
  // Deck plates, cable raceways and recessed footlights. Dark reveals carry
  // the contact shadow under the consoles even when the blinds are closed.
  box(0,-.092,0,18.2,.17,10.2,seal,enamel);
  box(0,4.92,0,18.2,.23,10.2,seal,enamel);
  const deck=deckLight(unitQuad);
  room.add(deck);
  for(let j=0;j<10;j++){
    const z=j-4.5;
    for(let i=-7;i<=7;i++){
      const x=i*1.2;
      box(x,-.035,z,1.186,.07,.985,Math.abs(i)<2?0x506071:0x3a4859);
      if(Math.abs(i)%3===1)box(x,.002,z+.38,.18,.005,.044,carbon,enamel);
      if(j%2===0)box(x,4.78,z+.5,1.174,.08,1.968,Math.abs(i)<2?slate:carbon);
    }
    for(const s of both){
      box(s*1.8,.005,z,.223,.012,.994,carbon,metal);
      box(s*1.8,.014,z,.066,.012,.79,ice,lamps);
      for(const t of both){
        box(s*1.8+t*.071,.014,z,.024,.018,.982,silver,metal);
        box(s*1.8,.018,z+t*.402,.097,.031,.034,slate);
        rod([s*1.8,0,z+t*.458],[s*1.8,.017,z+t*.458],.018,silver);
      }
      box(s*1.63,.004,z,.025,.006,.983,ivory);
      box(s*7.91,.024,z,.77,.06,.984,seal);
      for(let i=0;i<14;i++)box(s*7.91,.062,z-.46+i*.07,.72,.021,.031,slate,metal);
    }
  }
  // Overhead service channels. Blue inspection bars and warmer utility lamps
  // are recessed so their reflectors and edge clips remain visible in profile.
  for(const s of both){
    for(const u of [1.77,4.5,7.76]){
      const x=s*u;
      box(x,4.57,0,.82,.36,10,carbon);
      for(const dx of [-.38,.38])box(x+dx,4.42,0,.055,.24,10,silver,metal);
      for(let i=0;i<5;i++){
        const z=i*2-4;
        box(x,4.379,z,.55,.07,1.74,seal);
        for(const dx of [-.109,.109])box(x+dx,4.322,z,.133,.048,1.56,u===4.5?warm:ice,lamps);
        for(const dz of [-.79,.79])box(x,4.312,z+dz,.57,.082,.062,silver,metal);
        glints.push([x,4.279,z,.76,.39,u===4.5?warm:ice]);
      }
    }
    for(let i=0;i<5;i++){
      const z=i*2-4;
      for(let j=0;j<4;j++){
        const x=s*(6.36+j*.206);
        rod([x,4.51,z-1],[x,4.51,z+1],.081,j===1?brass:silver);
      }
      box(s*6.68,4.49,z,.974,.24,.079,slate);
      box(s*3.1,4.66,z,1.531,.22,1.835,ivory);
      for(let j=-4;j<=4;j++)box(s*3.1,4.53,z+.132*j,1.05,.044,.057,carbon,enamel);
    }
  }
  // Three pressure-rated apertures with clipped corners. Keep the centre
  // glass uninterrupted between the two deep load-bearing jambs.
  const panes=[[-6.15,5.01],[0,6.61],[6.15,5.01]];
  for(const s of both){
    box(0,2.4+s*2.199,-4.949,18.1,.438,.413,carbon,enamel);
    box(s*8.733,.24,-4.738,.596,.481,.517,slate);
  }
  for(const [x,width] of panes){
    for(const s of both){
      const y=2.4+s*1.91;
      box(x,y,-4.986,width+.18,.183,.42,seal,enamel);
      box(x,y+s*.13,-4.82,width+.18,.16,.46,silver,metal);
      box(x,y+s*.285,-4.715,width+.18,.29,.53,ivory);
      for(const t of both){
        const u=x+t*width*.5;
        if(s===1)box(u,2.4,-4.976,.14,3.86,.44,seal,enamel);
        box(u-t*.211,y-s*.21,-4.967,.802,.177,.44,seal,enamel,0,0,-s*t*Math.PI/4);
        box(u-t*.151,y-s*.149,-4.79,.772,.153,.35,silver,metal,0,0,-s*t*Math.PI/4);
        box(u-t*.08,y-s*.07,-4.666,.666,.145,.34,slate,panel,0,0,-s*t*Math.PI/4);
      }
      for(let i=-3;i<=3;i++){
        box(x+i*.568,y+s*.145,-4.57,.051,.071,.05,carbon,metal);
        box(x+i*.568,y+s*.145,-4.533,.021,.039,.031,brass,metal);
      }
      for(let i=-2;i<=2;i++){
        const u=x+width*i*.182;
        box(u,y+s*.30,-4.436,width*.168,.199,.069,slate);
        box(u,y+s*.30,-4.397,width*.15,.126,.029,seal,enamel);
        for(const t of both)box(u,y+s*.30+t*.027,-4.37,width*.139,.016,.021,silver,metal);
      }
    }
    rod([x-width*.522,.664,-4.513],[x+width*.522,.664,-4.513],.041,silver);
    for(const t of both)rod([x+t*width*.39,.31,-4.517],[x+t*width*.39,.664,-4.517],.033,silver);
    box(x,4.598,-4.453,width-.23,.265,.212,carbon);
    box(x,4.461,-4.421,width-.48,.048,.13,ice,lamps);
    for(const t of both)glints.push([x+t*width*.37,4.43,-4.39,1.45,.38,ice]);
  }
  for(const s of both)for(const u of [3.475,8.82]){
    const x=s*u;
    box(x,2.4,-4.959,.355,4.8,.65,carbon);
    box(x,2.4,-4.615,.219,4.614,.184,silver,metal);
    box(x,2.4,-4.485,.158,3.84,.113,ivory);
    for(const side of both){
      box(x,2.4+side*1.705,-4.43,.29,.317,.174,slate);
      box(x,2.4+side*1.705,-4.329,.203,.141,.056,ochre);
      for(const h of [-.084,.084])rod([x+h,2.4+side*1.705,-4.34],[x+h,2.4+side*1.705,-4.283],.024,silver);
      box(x,2.4+side*.864,-4.417,.034,.494,.016,ice,lamps);
    }
    for(let j=-3;j<=3;j++)box(x,2.4+j*.069,-4.411,.09,.029,.036,carbon);
  }
  // Eight telescopic armour leaves retract on independent tracks. Positions
  // are absolute so resetting a mission always re-seals the window.
  for(const s of both)for(let i=0;i<4;i++){
    const leaf=new T.Group();
    room.add(leaf);leaf.position.z=-5.32-i*.136;
    shutters.push({leaf,s,i});
    const plate=(u,y,z,w,h,d,c,m)=>box(s*u,y,z,w,h,d,c,m,0,0,0,leaf);
    plate(0,2.4,0,2.278,4.5,.081,slate);
    for(let j=0;j<3;j++){
      const y=.93+1.46*j;
      plate(0,y,.056,2.072,1.36,.047,0x8494a0);
      plate(0,y,.087,1.81,.976,.031,0x586a79);
      plate(0,y,.108,1.756,.907,.016,slate);
      for(const t of both){
        plate(t*.951,y,.091,.059,.861,.021,carbon);
        plate(t*.951,y,.108,.033,.492,.021,silver,metal);
      }
    }
    plate(-1.067,2.4,.089,.071,4.45,.057,carbon);
    plate(-1.068,2.4,.121,.033,3.93,.019,i===0?amber:brass,i===0?lamps:metal);
    for(let j=-4;j<=4;j++)
      box(0,2.4+j*.094,.121,1.68,.04,.022,j===0?ochre:carbon,enamel,0,0,0,leaf);
  }
  // The low centre display preserves the view of Earth.
  for(let i=0;i<desks.length;i++){
    const x=(i-1)*6,y=i===1?.863:1.207,z=-4.125,tilt=i===1?-.716:-.36;
    const chassis=(dx,dy,dz,w,h,d,c,m)=>box(x+dx,y+dy*Math.cos(tilt)-dz*Math.sin(tilt),
      z+dy*Math.sin(tilt)+dz*Math.cos(tilt),w,h,d,c,m,tilt);
    const dial=(dx,dy,dz,r,depth,c,paint=metal)=>{
      transform.position.set(x+dx,y+dy*Math.cos(tilt)-dz*Math.sin(tilt),
        z+dy*Math.sin(tilt)+dz*Math.cos(tilt));
      transform.scale.set(r,depth,r);transform.rotation.set(half+tilt,0,0);
      emit(room,cylinder,paint,c);
    };
    box(x,.018,-4.299,2.77,.056,1.348,seal);
    box(x,.085,-4.286,2.53,.108,.945,slate);
    box(x,y*.45,-4.309,2.157,y*.77,.711,carbon);
    box(x,.209,-3.948,1.934,.045,.044,ice,lamps);
    for(const s of both){
      box(x+s*1.105,y*.43,-4.3,.184,y*.79,.788,ivory);
      box(x+s*1.106,.238,-3.894,.138,.109,.035,carbon);
      rod([x+s*1.106,.238,-3.89],[x+s*1.106,.238,-3.849],.041,brass);
      rod([x+s*1.106,.238,-3.851],[x+s*1.106,.238,-3.846],.024,seal);
      for(let k=0;k<2;k++){
        const u=x+s*(1.303-k*.144);
        rod([u,.031,-3.705],[u,.058,-3.705],.033,silver);
        rod([u,.055,-3.705],[u,.061,-3.705],.017,seal);
      }
      rod([x+s*.944,.127,-3.89],[x+s*.944,y-.352,-3.89],.035,silver);
      for(const h of [.148,y-.364])box(x+s*.944,h,-3.915,.1,.088,.152,slate);
      for(let j=0;j<5;j++)box(x+s*.621,.295+.048*j,-3.938,.485,.023,.067,slate,metal);
      chassis(s*1.131,0,0,.199,.689,.264,silver,metal);
      chassis(s*1.131,.183,.148,.121,.145,.031,mint,lamps);
      chassis(s*1.131,.183,.119,.156,.18,.064,seal);
      for(let j=0;j<5;j++)chassis(s*1.131,.124+j*.026,.165,.129,.009,.006,carbon);
      // Knurled rotary selector, retained shaft and index tick.
      const u=s*1.131;
      dial(u,-.081,.146,.095,.032,seal);
      dial(u,-.081,.166,.084,.019,silver);
      dial(u,-.081,.19,.073,.052,carbon);
      dial(u,-.081,.217,.065,.008,brass);
      dial(u,-.081,.223,.057,.007,slate);
      for(let k=0;k<12;k++){
        const a=tau*k/12;
        dial(u+Math.sin(a)*.07,-.081+Math.cos(a)*.07,.19,.007,.051,silver);
      }
      chassis(u,-.044,.229,.007,.042,.006,ivory);
      for(const h of [.306,.046,-.27]){
        dial(u,h,.14,.023,.025,carbon);
        dial(u,h,.155,.017,.01,silver);
        dial(u,h,.161,.008,.003,seal);
      }
    }
    chassis(0,0,0,2.183,.686,.223,carbon);
    chassis(0,0,.113,2.043,.552,.045,seal,enamel);
    decal(readout(i),x,y-.139*Math.sin(tilt),z+.139*Math.cos(tilt),1.971,.493,tilt);
    chassis(0,.309,.109,1.938,.024,.033,seal);
    chassis(0,.309,.128,1.877,.009,.009,mint,lamps);
    for(const s of both){
      chassis(s*.997,0,.137,.014,.51,.019,slate,metal);
      chassis(0,s*.255,.137,1.999,.013,.019,slate,metal);
      for(const dx of [.646,.972])dial(s*dx,.275,.137,.009,.019,silver);
    }
    chassis(0,-.333,.168,2.16,.082,.407,slate);
    chassis(0,-.33,.379,2.065,.043,.024,seal);
    for(const s of both){
      chassis(s*.819,-.33,.398,.293,.011,.021,mint,lamps);
    }
    box(x,.381,-3.942,.544,.238,.048,slate);
    box(x,.381,-3.911,.439,.114,.026,seal,enamel);
    for(let j=-3;j<=3;j++)box(x+j*.053,.381,-3.89,.026,.056,.026,j<0?silver:mint,j<0?metal:lamps);
    for(let j=-12;j<=12;j++){
      chassis(j*.079,-.28,.272,.068,.035,.1,seal);
      chassis(j*.079,-.255,.272,.061,.025,.087,Math.abs(j)%5===2?silver:carbon,metal);
      if(j%3===0)chassis(j*.079,-.241,.276,.027,.004,.011,mint,lamps);
      else{
        chassis(j*.079,-.241,.253,.027,.003,.004,ivory);
        if(j%2)chassis(j*.079,-.241,.265,.005,.003,.017,ivory);
      }
    }
  }
  // Side utility racks. Rows of line-replaceable units share a power bus,
  // removable handles, recessed grilles and quarter-turn fasteners.
  for(const s of both){
    box(s*9.066,2.399,0,.19,4.93,10.26,carbon);
    for(let j=0;j<5;j++){
      const z=j*2-4;
      box(s*8.816,2.4,z,.343,4.385,1.925,slate);
      for(const k of both){
        box(s*8.516,2.4,z+k*.925,.45,4.517,.084,silver,metal);
        box(s*8.343,3.581,z+k*.869,.33,.937,.073,ice,lamps);
        rod([s*8.243,.331,z+k*.91],[s*8.243,3.069,z+k*.91],.043,brass);
        for(let b=0;b<4;b++)box(s*8.28,.31+b*.899,z+k*.916,.221,.088,.132,silver,metal);
      }
      for(let k=0;k<4;k++){
        const y=.765+k*.934;
        box(s*8.457,y,z,.428,.883,1.608,k===2?carbon:ivory);
        box(s*8.224,y,z,.053,.541,1.172,seal,enamel);
        if(k===2){
          for(let a=0;a<9;a++){
            box(s*8.18,y,z-.478+a*.117,.048,.38,.074,slate);
            box(s*8.14,y+.134,z-.478+a*.117,.035,.048,.044,a%4===0?amber:mint,lamps);
          }
        }else{
          for(let a=-3;a<=3;a++)box(s*8.182,y+a*.063,z,.066,.028,1.032,slate,metal,0,0,s*.31);
        }
        for(const t of both){
          rod([s*8.16,y-.182,z+t*.689],[s*8.16,y+.182,z+t*.689],.036,ochre);
          for(const a of both)rod([s*8.16,y+a*.149,z+t*.689],[s*8.28,y+a*.149,z+t*.689],.032,slate);
        }
        box(s*8.216,y-.346,z-.364,.067,.058,.434,slate);
        doors.push([s*8.181,y-.346,z-.364,.393,-s*half,k===2?'DC':'AC']);
        for(let a=0;a<3;a++)box(s*8.213,y-.343,z+.45+a*.079,.085,.046,.051,a===j%3?ochre:slate);
      }
    }
    for(let i=0;i<4;i++){
      const y=4.192+i*.135;
      rod([s*8.181,y,-4.47],[s*8.181,y,4.64],.055,i?slate:brass);
    }
  }
  // Circular pressure tunnel at the aft bulkhead, with actual depth between
  // three ribs. The rear placard faces a visitor returning from the window.
  for(const s of both){
    box(s*5.32,2.4,5.037,7.40,4.8,.27,slate);
    for(let i=0;i<4;i++){
      const x=s*(2.563+i*1.754);
      box(x,2.4,4.848,1.704,4.565,.193,ivory);
      box(x,2.376,4.69,1.36,3.824,.172,slate);
      for(let k=0;k<3;k++){
        const y=1.207+k*1.163;
        box(x,y,4.566,1.21,1.043,.095,carbon);
        box(x,y,4.503,1.103,.954,.055,(i+k)%3?silver:ivory);
        doors.push([x-s*.094,y+.313,4.474,.572,Math.PI,s>0?'SB':'PA']);
        box(x,y-.29,4.463,.644,.096,.035,seal);
        box(x,y-.29,4.436,.429,.038,.053,brass,metal);
        box(x+s*.397,y+.328,4.466,.16,.044,.041,ochre);
        for(const t of both){
          const u=x-s*.527,v=y+t*.238;
          box(u,v,4.469,.106,.178,.038,carbon);
          rod([u,v-.072,4.448],[u,v+.072,4.448],.027,silver);
          rod([x+s*.422,v-.132,4.477],[x+s*.422,v-.132,4.45],.027,slate);
        }
      }
      box(x,4.318,4.579,1.408,.054,.168,warm,lamps);
    }
  }
  room.add(nameplates(doors));
  box(0,4.049,5.029,3.41,1.642,.29,carbon);
  for(const s of both){
    box(s*1.743,1.701,6.584,.426,3.453,3.02,seal,enamel);
    box(s*1.12,.032,6.5,.058,.027,3,ice,lamps);
  }
  box(0,3.45,6.43,3.369,.353,3.21,seal,enamel);
  box(0,-.072,6.5,3.296,.143,3.02,slate);
  for(let i=0;i<24;i++){
    const a=tau*i/24,sn=Math.sin(a),cs=Math.cos(a);
    if(cs<-.71)continue;
    box(sn*1.604,1.671+cs*1.604,6.49,.431,.174,3.03,slate,panel,0,0,-a);
    for(const z of [4.916,6.09,7.441]){
      box(sn*1.56,1.671+cs*1.56,z,.433,.247,.25,i%3===0?ochre:silver,metal,0,0,-a);
      box(sn*1.427,1.671+cs*1.427,z,.374,.041,.12,i%6===0?ice:carbon,i%6===0?lamps:panel,0,0,-a);
    }
    box(sn*1.786,1.671+cs*1.786,4.96,.502,.31,.279,carbon,panel,0,0,-a);
    box(sn*1.803,1.671+cs*1.803,4.782,.379,.061,.101,i%3===0?amber:brass,i%3===0?lamps:metal,0,0,-a);
    rod([sn*1.694,1.671+cs*1.694,4.816],[sn*1.694,1.671+cs*1.694,4.716],.036,silver);
  }
  const placard=graphic(1024,192,c=>{
    c.fillStyle='#142636';c.fillRect(0,0,1024,192);
    c.fillStyle='#65daff';c.fillRect(0,0,16,192);c.font='bold 126px monospace';c.fillText('08',830,139);
    c.fillStyle='#d6f6fc';c.font='bold 76px sans-serif';c.fillText('中枢大厅　↑',58,99);
    c.font='bold 34px monospace';c.fillStyle='#7aa4b5';c.fillText('XINGCHA   /   ORBITAL HUB',61,157);
  });
  decal(placard,0,4.032,4.863,3.271,.613,0,Math.PI);
  buildingDeck=true;
  const extension=buildDeck({room,box,rod,decal,graphic,lamps,metal,enamel,glints,transform,emit});
  for(const {parent,shape,paint,items} of batches.values()){
    const mesh=new T.InstancedMesh(shape,paint,items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    parent.add(mesh);
  }
  batches.clear();
  const glow=lampScatter(glints);
  room.add(glow);
  const bounce=new T.PointLight(0x80caff,0,11,2),practical=new T.PointLight(0xffbd84,0,10,2);
  bounce.position.set(0,3.68,-3.79);practical.position.set(-3.71,3.91,2.14);
  room.add(bounce,practical);
  function update(open,timeSec,systems,eye){
    extension.update(timeSec,systems,eye);
    const amount=T.MathUtils.clamp(open,0,1);
    for(const {leaf,s,i} of shutters){
      const offset=i*2.25+Math.min(9.06-i*2.25,amount*9.06);
      leaf.position.x=s*(offset+1.125);
      leaf.visible=offset<9.01;
    }
    glow.material.uniforms.power.value=.36-.13*amount;
    deck.material.uniforms.sun.value=amount;
    bounce.intensity=5+30*amount;
    practical.intensity=23-12*amount;
  }
  function dispose(){
    extension.dispose();
    room.removeFromParent();
    const resources=new Set();
    room.traverse(item=>{
      if(!item.isMesh)return;
      if(item.isInstancedMesh)item.dispose();
      resources.add(item.geometry);resources.add(item.material);
      if(item.material.map)resources.add(item.material.map);
    });
    for(const item of resources)item.dispose();
  }
  update(0,0);
  return {update,dispose};
}
