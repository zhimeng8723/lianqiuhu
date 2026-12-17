import * as T from '../assets/three.module.js';

// A single instanced mesh per type. Face colors are baked once, eliminating
// texture requests and individual draw calls for the boards, rivets and leaves.
const models=new Map();
const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true});
function makeGeometry(kind){
  const positions=[],colors=[],tint=new T.Color();
  function triangle(a,b,c,color,light=1){
    positions.push(...a,...b,...c);
    tint.setHex(color).multiplyScalar(light);
    for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b);
  }
  function panel(a,b,c,d,color,light){
    triangle(a,b,c,color,light);triangle(a,c,d,color,light);
  }
  if(kind==='crate'){
    const timber=[0x91552e,0xaa693b,0x9a5e31,0xb27945,0x965627,0xb67c45];
    for(let side=0;side<4;side++){
      const angle=side*Math.PI/2,s=Math.sin(angle),c=Math.cos(angle);
      const point=(u,y,r)=>[u*c+r*s,y,r*c-u*s];
      const strip=(l,b,r,t,d,color)=>panel(point(l,b,d),point(r,b,d),point(r,t,d),point(l,t,d),color);
      for(let i=0;i<6;i++){
        const x=-.57+i*.19;
        strip(x,.04,x+.182,1.04,.58,timber[(i+side)%6]);
        strip(x,.04,x+.012,1.04,.582,0x633a28);
      }
      for(const k of [-1,1]){
        const x=k*.49;
        strip(x-.063,.013,x+.063,1.067,.633,0x393e40);
        strip(x-.046,.016,x+.046,1.065,.635,0x575e5e);
        for(const y of [.15,.91])strip(x-.018,y-.018,x+.018,y+.018,.637,0xd3c6a2);
      }
      if(side%2){
        for(const y of [.14,.94])strip(-.46,y-.052,.46,y+.052,.59,0xd39d63);
        strip(-.19,.36,.19,.71,.596,0x314649);
        strip(-.12,.505,.12,.57,.598,0xffc764);
        strip(-.032,.42,.032,.65,.598,0xffc764);
      }
    }
    const lid=(l,b,r,t,y,color)=>panel([l,y,b],[l,y,t],[r,y,t],[r,y,b],color);
    for(let i=0;i<6;i++){
      const z=-.57+i*.19;
      lid(-.575,z,.575,z+.183,1.059,timber[i]);
      lid(-.575,z,.575,z+.01,1.061,0x603924);
    }
    for(const d of [-.49,.49]){
      lid(d-.06,-.61,d+.06,.61,1.065,0x485150);
      lid(-.61,d-.06,.61,d+.06,1.07,0x525959);
    }
  }else{
    const greens=[0x375a34,0x739638,0x618e3e,0x94b542,0x84a739];
    for(let i=0;i<112;i++){
      const a=i*2.39996,y=(i+.5)/112,r=Math.sqrt(1-y*y),c=Math.cos(a),s=Math.sin(a);
      const x=.1+.87*c*r,z=.71*s*r,h=.29+.85*y,w=.095+.047*Math.sin(i*13);
      const base=[x-.21*c,h-.14,z-.21*s],tip=[x+.13*c,h+.12+.09*Math.cos(i*7),z+.13*s];
      const left=[x-w*s,h,z+w*c],right=[x+w*s,h,z-w*c],mid=[x,h+.07,z],color=greens[i%5];
      panel(base,left,tip,mid,color,.42+.65*y);
      panel(base,mid,tip,right,color,.31+.52*y);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  return geometry;
}

export function supplyDetail(kind){
  if(!models.has(kind))models.set(kind,makeGeometry(kind));
  const detail=new T.Mesh(models.get(kind),paint);
  detail.userData.lodDetail=true;
  return detail;
}
