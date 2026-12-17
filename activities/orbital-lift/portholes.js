import * as T from '../floor-battle/vendor/three.module.min.js';
import {RoundedBoxGeometry} from '../floor-battle/vendor/RoundedBoxGeometry.js';
import {fitDrives,fitHull} from './car-fittings.js';

// Cut through the pressure wall. The three concentric hollow extrusions leave
// an actual opening through which both ranks of seats are visible in parallax.
function bezel(w,h,r,boreW,boreH,boreR,depth,bevel) {
  function outline(path,w,h,r) {
    const a=w*.5,b=h*.5;
    path.moveTo(-a+r,-b);path.lineTo(a-r,-b);
    path.absarc(a-r,-b+r,r,-Math.PI/2,0);
    path.lineTo(a,b-r);path.absarc(a-r,b-r,r,0,Math.PI/2);
    path.lineTo(-a+r,b);path.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);
    path.lineTo(-a,-b+r);path.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI);
    return path;
  }
  const shape=outline(new T.Shape(),w,h,r);
  shape.holes.push(outline(new T.Path(),boreW,boreH,boreR));
  return new T.ExtrudeGeometry(shape,{depth,curveSegments:5,bevelSegments:2,
    bevelSize:bevel,bevelThickness:bevel});
}

// Separate serial numbers, optical alignment marks and wear for every window.
// A single sheet covers all eight sills. Its opacity falls away from the gasket.
function sillMarkings({part,cabin}){
  const sheet=document.createElement('canvas');
  sheet.width=2048;sheet.height=256;
  const c=sheet.getContext('2d');
  for(let i=0;i<8;i++){
    c.save();c.translate((i%4)*512,128*Math.floor(i/4));
    const dirt=c.createLinearGradient(0,0,0,128);
    dirt.addColorStop(0,'#201a13af');dirt.addColorStop(.59,'#342c1d19');
    dirt.addColorStop(.84,'#32271608');dirt.addColorStop(1,'#150d0451');
    c.fillStyle=dirt;c.fillRect(0,0,512,128);
    c.fillStyle='#283237';c.font='bold 30px monospace';
    c.fillText('P–0'+(i+1),52,98);
    c.font='bold 13px monospace';c.fillText('HERMETIC   /   LQ–07',182,77);
    c.fillRect(182,86,158,3);
    for(let j=0;j<18;j++)c.fillRect(182+j*6,93,j%4===0?4:2,9);
    c.fillStyle='#b24d2a';c.fillRect(144,68,7,34);
    for(let j=0;j<4;j++)c.fillRect(397+j*15,81,10,8);
    c.restore();
  }
  const map=new T.CanvasTexture(sheet);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const ink=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.71});
  ink.addEventListener('dispose',()=>map.dispose());
  const faces=new T.BufferGeometry();
  const position=new T.BufferAttribute(new Float32Array(8*4*3),3);
  const uv=new T.BufferAttribute(new Float32Array(8*4*2),2);
  const index=[];
  for(let i=0;i<32;i+=4)index.push(i,i+1,i+2,i,i+2,i+3);
  faces.setAttribute('position',position);faces.setAttribute('uv',uv);faces.setIndex(index);
  faces.setAttribute('normal',new T.BufferAttribute(new Float32Array(position.count*3),3));
  part(cabin,faces,ink,0,0,0,1,1,1);
  return (x,i)=>{
    for(let j=0;j<4;j++){
      const u=j===1||j===2?1:0,v=j>=2?1:0;
      position.setXYZ(i*4+j,x+(u-.5)*.775,.03+(v-.5)*.101,1.866);
      uv.setXY(i*4+j,(i%4+u)/4,(1-Math.floor(i/4)+v)/2);
      faces.attributes.normal.setXYZ(i*4+j,0,0,1);
    }
  };
}

export function ports(parts){
  const {part,panel,bolt,cabin,glass,steel,titanium,matt,
    charcoal,rubber,grey,ivory,blue,amber,orange,bronze,chalk}=parts;
  fitDrives(parts);fitHull(parts);
  const markSill=sillMarkings(parts);
  // Radii inside the cabin are measured in centimetres. Spend the extra
  // silhouettes on the helmet rims and harnesses, not 32 sides on each lead.
  const tubing=new T.CylinderGeometry(1,1,1,10),padding=new RoundedBoxGeometry(1,1,1,1,.17);
  const dome=new T.SphereGeometry(1,16,10);
  const shell=(...args)=>part(cabin,padding,...args);
  const oval=(...args)=>part(cabin,dome,...args);
  const rod=(paint,x,y,z,r,h,rx=0,rz=0)=>part(cabin,tubing,paint,x,y,z,r,h,r,rx,0,rz);
  const spool=new T.TubeGeometry(new T.CatmullRomCurve3([
    [0,.168,0],[.046,.142,.023],[.056,.092,.04],[.027,.054,.048],
    [.008,.038,.048],[0,0,.014]
  ].map(p=>new T.Vector3(...p))),10,.009,6,false);
  const wall=bezel(.804,1.13,.045,.737,.916,.152,.22,.006);
  const raised=bezel(.721,.897,.149,.646,.81,.123,.074,.012);
  const lip=bezel(.647,.817,.122,.613,.777,.108,.054,.005);
  const seal=bezel(.621,.789,.109,.574,.734,.099,.063,.004);
  const pane=new T.PlaneGeometry(.615,.776);
  const half=Math.PI/2;
  return (x,i)=>{
    const frame=(geometry,mat,z)=>part(cabin,geometry,mat,x,.54,z,1,1,1);
    frame(wall,i%3?ivory:chalk,1.638);frame(raised,titanium,1.858);
    frame(lip,steel,1.891);frame(seal,rubber,1.866);frame(pane,glass,1.907);
    markSill(x,i);
    for(const side of [-1,1]){
      panel(charcoal,x+side*.391,.54,1.739,.054,1.196,.219);
      panel(steel,x+side*.385,.54,1.866,.011,1.028,.009);
      panel(rubber,x,.54+side*.563,1.794,.819,.042,.116);
      panel(charcoal,x,.54+side*.547,1.862,.762,.008,.009);
      for(const k of [-1,1]){
        const dx=x+side*.295,dy=.54+k*.383;
        part(cabin,bolt,charcoal,dx,dy,1.946,.011,.009,.011,half);
        part(cabin,bolt,steel,x+side*.374,.54+k*.494,1.865,.012,.011,.012,half);
        panel(matt,x+side*.388,.54+k*.359,1.872,.032,.072,.014);
        part(cabin,bolt,titanium,x+side*.388,.54+k*.359,1.882,.009,.009,.009,half);
      }
      for(let j=-3;j<=3;j++){
        for(const [u,y] of [[x+j*.069,.54+side*.425],[x+side*.343,.54+j*.089]]){
          part(cabin,bolt,charcoal,u,y,1.945,.011,.009,.011,half);
          part(cabin,bolt,steel,u,y,1.951,.006,.005,.006,half);
        }
      }
      panel(steel,x+side*.305,.54,1.756,.026,.756,.263);
      panel(charcoal,x+side*.313,.54,1.649,.024,.77,.076);
      panel(matt,x+side*.38,.536,.13,.088,1.1,.25);
      // Flush contact strips just behind the pressure boundary.
      panel(rubber,x+side*.288,.532,1.604,.032,.723,.037);
      panel(titanium,x+side*.279,.532,1.611,.009,.651,.026);
      for(let j=0;j<3;j++)
        panel(j===2?amber:steel,x+side*.288,.286+j*.038,1.625,.025,.017,.015);
      // Interior grab loop, foot rail and the hinge for the blackout screen.
      rod(steel,x+side*.261,.532,1.517,.009,.443);
      for(const k of [-1,1]){
        rod(charcoal,x+side*.261,.532+k*.214,1.566,.015,.106,half);
        rod(bronze,x+side*.261,.532+k*.181,1.517,.012,.021);
      }
      panel(rubber,x+side*.233,.147,1.069,.031,.06,.898);
      panel(titanium,x+side*.232,.178,1.054,.015,.011,.783);
      for(const z of [.662,1.458])panel(steel,x+side*.233,.045,z,.036,.179,.049);
    }
    // Interior rack and reading lamps on the far bulkhead.
    panel(charcoal,x,.51,.035,.779,1.18,.145);
    shell(rubber,x,.72,.127,.59,.39,.046);
    panel(matt,x,.72,.153,.535,.33,.013);
    panel(blue,x,.81,.166,.11,.014,.01);
    for(let j=0;j<4;j++)panel(j===0?amber:grey,x-.117+j*.057,.655,.165,.027,.023,.012);
    panel(matt,x,.992,.63,.79,.134,1.29);
    panel(blue,x,.918,.68,.361,.015,.071);
    for(const k of [-1,1]){
      panel(steel,x+k*.172,.918,.68,.035,.02,.096);
      rod(charcoal,x+k*.336,.895,.823,.022,1.31,half);
      for(const z of [.51,.95,1.35])rod(titanium,x+k*.336,.895,z,.032,.022,half);
    }
    for(const row of [0,1]){
      const u=x+(row?.019:-.195)+.061*Math.sin(4.21*i+row);
      const y=.546+.043*Math.cos(1.74*i+row)+(row?0:.056),z=.36+.77*row;
      const cloth=(i+row)%3?matt:bronze;
      shell(rubber,u,y-.153,z-.035,.362,.407,.267);
      for(const k of [-1,1]){
        oval(cloth,u+k*.157,y-.13,z,.082,.138,.091);
        rod(steel,u+k*.111,y-.045,z+.06,.029,.19,.25);
        oval(charcoal,u+k*.111,y+.068,z,.029,.05,.052);
        rod(titanium,u+k*.125,y+.069,z,.026,.019,0,half);
        panel(orange,u+k*.109,y+.09,z+.056,.021,.032,.024);
      }
      // Helmet rear shell, collar, comms pack, and a recessed headrest.
      oval(rubber,u,y+.007,z,.11,.049,.11);
      const yaw=.44*Math.sin(2.14*i+row),tilt=.144*Math.cos(i+row*3),hx=u+.071*yaw;
      const head=(paint,dx,dy,dz,w,h,d,shape=padding,roll=0)=>
        part(cabin,shape,paint,hx+dx*Math.cos(yaw)+dz*Math.sin(yaw),y+dy,
          z-dx*Math.sin(yaw)+dz*Math.cos(yaw),w,h,d,tilt,yaw,roll);
      head(i===3&&row?chalk:ivory,0,.093,0,.117,.117,.128,dome);
      head(matt,0,.071,.004,.119,.056,.132,dome);
      head(charcoal,0,.093,.111,.142,.047,.058);
      head(steel,0,.095,.14,.121,.028,.009);
      head(titanium,0,.1,.148,.093,.008,.008);
      head(orange,.029,.14,.119,.031,.009,.006);
      head(charcoal,0,.194,0,.041,.025,.106);
      for(let j=-2;j<=2;j++)head(rubber,j*.012,.088,.149,.006,.009,.006,parts.box);
      // Shoulder webbing, collar clamps, ear defenders and breathing tubes.
      for(const side of [-1,1]){
        const a=u+side*.115;
        head(charcoal,side*.115,.081,0,.049,.027,.049,tubing,half);
        rod(titanium,hx+side*.126*Math.cos(yaw),y+.081,z-side*.126*Math.sin(yaw),.031,.022,0,half);
        head(orange,side*.089,.128,.087,.016,.048,.022);
        rod(rubber,a,y+.008,z+.042,.014,.132,.36);
        rod(steel,a,y+.041,z+.057,.017,.024,.36);
        panel(orange,u+side*.159,y-.067,z+.042,.062,.129,.109,.38,0,side*.32);
        part(cabin,spool,side<0?rubber:steel,u+side*.149,y-.145,z+.087,1,1,1,0,side<0?Math.PI:0);
        panel(charcoal,u+side*.159,y-.097,z+.099,.044,.032,.023);
        panel(titanium,u+side*.158,y-.091,z+.113,.027,.008,.009);
      }
      shell(steel,u,y-.387,z+.088,.275,.281,.127);
      shell(rubber,u,y-.315,z+.108,.35,.118,.175);
      for(const side of [-1,1]){
        rod(matt,u+side*.128,y-.321,z+.178,.024,.333);
        panel(titanium,u+side*.128,y-.318,z+.204,.048,.018,.027);
      }
      shell(charcoal,u,y-.131,z+.121,.343,.373,.131);
      shell(matt,u,y-.137,z+.185,.282,.26,.041);
      shell(rubber,u,y-.157,z+.204,.201,.128,.023);
      shell(grey,u,y-.151,z+.216,.18,.088,.012);
      panel(charcoal,u,y-.151,z+.224,.149,.066,.006);
      panel(blue,u,y-.127,z+.224,.048,.008,.004);
      for(let j=0;j<5;j++){
        const height=.009+.015*(.5+.5*Math.sin(i*2.16+j*1.7));
        panel(j===4?amber:blue,u-.049+j*.021,y-.17+height/2,z+.229,.011,height,.005);
      }
      for(const side of [-1,1]){
        const a=u+side*.151;
        rod(steel,a,y-.182,z+.178,.015,.265);
        panel(orange,a,y-.131,z+.197,.025,.032,.024);
        for(let k=0;k<3;k++)panel(titanium,a,y-.215+.02*k,z+.191,.033,.006,.009);
        panel(charcoal,u+side*.088,y-.042,z+.206,.061,.026,.017);
        panel(steel,u+side*.088,y-.042,z+.216,.052,.011,.012);
        panel(rubber,u+side*.075,y-.245,z+.206,.074,.014,.011);
        panel(steel,u+side*.061,y-.368,z+.184,.074,.103,.028);
        part(cabin,bolt,titanium,u+side*.061,y-.379,z+.202,.016,.019,.016,half);
      }
      for(let j=-3;j<=3;j++)panel(charcoal,u+.023*j,y-.073,z+.207,.009,.029,.006);
      panel(orange,u,y-.248,z+.213,.043,.013,.009);
    }
  };
}
