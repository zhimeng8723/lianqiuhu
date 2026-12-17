import * as T from '../monster-rise/assets/three.module.js';
import { weakPoint } from './weakness.js';

const cyan=new T.Color(.014,1.36,1.65),amber=new T.Color(1.65,.43,.016);
const violet=new T.Color(.72,.16,1.8),ivory=new T.Color(1.7,1.48,1.02);
const alloy=new T.Color(.19,.24,.3),carbon=new T.Color(.026,.039,.063);
const bronze=new T.Color(.76,.32,.054),amethyst=new T.Color(.39,.15,.76);
const sides=[-1,1],pi=Math.PI;

// The centre and projected radius come directly from the hit sphere. Closed
// sockets have a slit. An open iris and four moving ticks signal vulnerability
// independently of hue. The depth test keeps the signs behind actual cover.
function irisMaterial(clock){
  return new T.ShaderMaterial({
    uniforms:{clock},transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 p;
      varying vec3 hue;
      varying float marked;
      void main(){
        p=uv*2.-1.;
        hue=instanceColor;
        float radius=instanceMatrix[0].x;
        marked=instanceMatrix[1].y;
        vec4 center=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
        center.xy+=p*radius*1.62;
        center.z+=.29*radius;
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      varying vec2 p;
      varying vec3 hue;
      varying float marked;
      uniform float clock;
      void main(){
        vec2 q=p*1.62;
        float r=length(q);
        float angle=atan(q.y,q.x);
        float pulse=.5+.5*sin(6.*clock);
        float exposed=step(1.,hue.g);
        float ticks=step(.73,cos(4.*angle+clock*1.7));
        float rim=1.-smoothstep(.038,.089,abs(r-.88));
        float notch=(1.-smoothstep(.035,.09,abs(r-1.065)))*ticks;
        float disc=1.-smoothstep(.45,.55,r);
        float slit=1.-smoothstep(.07,.115,abs(q.y));
        float inner=disc*mix(slit,1.,exposed);
        float centre=(1.-smoothstep(.09,.29,r))*inner;
        float arc=exp(-abs(r-1.34)*33.)*step(.0,cos(angle*6.-clock*7.))*marked;
        float glow=exp(-abs(r-.86)*5.);
        vec3 col=hue*(.041+.23*glow+rim+notch+inner*(1.+pulse*.64));
        col+=vec3(.95,.97,1.)*(centre+.54*rim+arc);
        float alpha=max(1.-smoothstep(.87,.99,r),glow*.54+arc+notch);
        gl_FragColor=vec4(col,clamp(alpha,0.,1.));
      }`
  });
}

function bevel(points){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  const geometry=new T.ExtrudeGeometry(shape,{
    depth:.8,bevelThickness:.1,bevelSize:.022,bevelSegments:2
  });
  geometry.translate(0,0,-.4);
  return geometry;
}

export function createWeakArt(scene){
  const group=new T.Group();
  group.name='护盾与相位核心';
  scene.add(group);
  const batches=[],clock={value:0},motions=new WeakMap();
  const pose=new T.Object3D(),body=new T.Object3D(),hinge=new T.Object3D();
  const joint=new T.Matrix4(),world=new T.Matrix4();
  // Each batch is shared by the entire squad. No geometry or material is
  // allocated when a new machine appears, changes state or disappears.
  function batch(name,geo,mat,perUnit){
    const mesh=new T.InstancedMesh(geo,mat,perUnit*16);
    mesh.name=name;
    mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.setColorAt(0,cyan);
    mesh.instanceColor.setUsage(T.DynamicDrawUsage);
    mesh.count=0;
    group.add(mesh);batches.push(mesh);
    return mesh;
  }
  const plates=batch('盾甲',bevel([[-.5,-.38],[-.26,-.5],[.23,-.5],[.5,-.35],
    [.5,.32],[.31,.5],[-.25,.5],[-.5,.41]]),
    new T.MeshStandardMaterial({roughness:.34,metalness:.51}),6);
  const accents=batch('导光条',new T.BoxGeometry(),
    new T.MeshBasicMaterial({toneMapped:false}),16);
  const wings=batch('相位翼',bevel([[0,0],[.41,-.14],[.83,-.017],[1,.176],[.46,.105]]),
    new T.MeshBasicMaterial({transparent:true,opacity:.62,depthWrite:false,toneMapped:false}),12);
  const orbits=batch('相位环',new T.TorusGeometry(1,.019,5,48),
    new T.MeshBasicMaterial({toneMapped:false}),3);
  const sigils=batch('弱点',new T.PlaneGeometry(),irisMaterial(clock),1);
  sigils.renderOrder=3;
  function stamp(mesh,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    pose.position.set(x,y,z);
    pose.scale.set(w,h,d);
    pose.rotation.set(rx,ry,rz,'YXZ');
    pose.updateMatrix();
    world.multiplyMatrices(joint,pose.matrix);
    mesh.setMatrixAt(mesh.count,world);
    mesh.setColorAt(mesh.count++,color);
  }
  function bastion(a,open,t){
    let motion=motions.get(a);
    if(!motion){
      motion={spread:open?1:0,last:t};
      motions.set(a,motion);
    }
    const f=1-Math.exp(-Math.max(0,t-motion.last)*15);
    motion.last=t;
    motion.spread+=((open?1:0)-motion.spread)*f;
    // A time stop reveals the centre even when all mechanical motion stalls.
    const spread=open?Math.max(.32,motion.spread):motion.spread;
    for(const s of sides){
      hinge.position.set(s*(.95+.52*spread),1.64-.19*spread,.85-.68*spread);
      hinge.rotation.set(-.04,s*(.24+spread*1.03),-s*(.045+.19*spread),'YXZ');
      hinge.updateMatrix();
      joint.multiplyMatrices(body.matrix,hinge.matrix);
      stamp(plates,carbon,0,0,0,1.18,2.55,.34);
      stamp(plates,bronze,0,0,.14,1.11,2.45,.21);
      stamp(plates,alloy,0,0,.23,.92,2.17,.16);
      const tint=open?cyan:amber;
      stamp(accents,tint,.498*s,0,.259,.065,1.67,.05);
      stamp(accents,tint,-.451*s,0,.32,.05,1.78,.045);
      for(let n=0;n<3;n++){
        const y=-.66+n*.19;
        stamp(accents,n===2&&a.windup?ivory:tint,.026*s,y,.326,.43,.073,.037,0,0,.28*s);
      }
      stamp(accents,tint,0,1,.315,.52,.073,.047);
      stamp(accents,ivory,.32*s,.59,.325,.032,.41,.029);
    }
  }
  function wraith(a,open,t){
    const flutter=Math.sin(t*4.3+a.id),fold=open?.63:1;
    const pulse=open?cyan:violet;
    joint.copy(body.matrix);
    // Tilt the two orbital tracks out of plane so the silhouette changes
    // from crescents to crossing ellipses as the machine phases.
    stamp(orbits,pulse,0,.59,.04,1.08,.82,.91,.31+.23*flutter,t*.85,.45);
    stamp(orbits,amethyst,0,.59,.08,.92,1.05,.86,-.57,-t*.88,-.55);
    for(const s of sides){
      for(let j=0;j<3;j++){
        const angle=.49-.52*j+.15*flutter+.12*Math.sin(t*4.1+j);
        const length=(1.21-.16*j)*fold;
        const x=s*.42,y=.61+.084*(1-j);
        const yaw=(s<0?pi:0)+s*(.29+.22*flutter);
        stamp(wings,open?alloy:amethyst,x,y,0,length,.94,.13,0,yaw,angle);
        stamp(wings,pulse,x,y+.041,.073,length*1.07,.23,.046,0,yaw,angle+.044);
      }
    }
    if(!open){
      const offset=.1+.14*Math.sin(t*9+a.id);
      stamp(orbits,violet,offset,.6,-.11,1.15,.85,.62,.31+.23*flutter,t*.85,.45);
      for(let i=0;i<4;i++){
        const q=(t*.77+i*.25)%1;
        stamp(accents,amethyst,.25*Math.sin(i*2.+t*6),q*1.31,-.15,1.56*(1-q*.5),.014,.021);
      }
    }
  }
  let disposed=false;
  function update(g){
    if(disposed)return;
    const t=clock.value=g.worldTime;
    for(const mesh of batches)mesh.count=0;
    if(g.stage==='play')for(const a of g.enemies){
      if(a.hp<=0||sigils.count>=sigils.instanceMatrix.count)continue;
      const point=weakPoint(g,a);
      if(!point)continue;
      body.position.set(a.x,a.y,a.z);
      body.rotation.y=a.yaw;
      body.updateMatrix();
      const heavy=a.kind==='bastion';
      if(heavy)bastion(a,point.open,t);
      else wraith(a,point.open,t);
      joint.identity();
      stamp(sigils,point.open?cyan:heavy?amber:violet,point.x,point.y,point.z,
        point.radius,a.mark>0?1:0,1);
    }
    for(const mesh of batches){
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor.needsUpdate=true;
    }
  }
  function dispose(){
    if(disposed)return;
    disposed=true;group.removeFromParent();
    for(const mesh of batches){
      mesh.dispose();mesh.geometry.dispose();mesh.material.dispose();
    }
  }
  return {update,dispose};
}
