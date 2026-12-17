import * as T from '../monster-rise/assets/three.module.js';

export const TAU=Math.PI*2;
export const gold=0xd99748, light=0xffdc85, brass=0x9f572c, copper=0x733b27, dark=0x132035,
  night=0x20385b, blue=0x23537a, teal=0x257b83, fire=0xffb653, ice=0x65ecff;

export function group(parent,x=0,y=0,z=0) {
  const part=new T.Group();
  part.position.set(x,y,z);
  parent.add(part);
  return part;
}

// Bake each rigid assembly into one lit and one self-lit draw. Shapes share
// unit meshes during construction, never individual materials or scene nodes.
export function workshop(){
  const cache=new Map();
  const tmp=new T.Object3D(), v=new T.Vector3(), n=new T.Matrix3(), c=new T.Color();
  function unit(type,sides=12,top=1){
    const id=type+'-'+sides+'-'+top;
    if(!cache.has(id)){
      const g=type==='box'?new T.BoxGeometry():
        type==='orb'?new T.SphereGeometry(1,sides,8):
        type==='ring'?new T.TorusGeometry(1,top,6,sides).rotateX(Math.PI/2):
        new T.CylinderGeometry(top,1,1,sides);
      cache.set(id,g);
    }
    return cache.get(id);
  }
  function batch(parent,x=0,y=0,z=0) {
    const root=group(parent,x,y,z);
    const parts=[[],[]].map(()=>({p:[],n:[],c:[],i:[]}));
    function add(g,x,y,z,sx,sy,sz,color,rx,ry,rz,lit){
      const a=parts[lit?1:0],offset=a.p.length/3;
      tmp.position.set(x,y,z);
      tmp.rotation.set(rx||0,ry||0,rz||0,'YXZ');
      tmp.scale.set(sx,sy,sz);
      tmp.updateMatrix();
      n.getNormalMatrix(tmp.matrix);
      c.set(color);
      const {position,normal}=g.attributes;
      for(let k=0;k<position.count;k++){
        v.fromBufferAttribute(position,k).applyMatrix4(tmp.matrix);
        a.p.push(v.x,v.y,v.z);
        v.fromBufferAttribute(normal,k).applyMatrix3(n).normalize();
        a.n.push(v.x,v.y,v.z);
        a.c.push(c.r,c.g,c.b);
      }
      for(const i of g.index.array)a.i.push(offset+i);
    }
    function build(shadows=false){
      parts.forEach(({p,n,c,i},k)=>{
        if(!i.length)return;
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(p,3));
        g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
        g.setAttribute('color',new T.Float32BufferAttribute(c,3));
        g.setIndex(i);
        const material=k?new T.MeshBasicMaterial({vertexColors:true}):
          new T.MeshPhongMaterial({vertexColors:true,shininess:32,specular:0x555047});
        const mesh=new T.Mesh(g,material);
        mesh.castShadow=mesh.receiveShadow=shadows&&!k;
        root.add(mesh);
      });
      parts.length=0;
      return root;
    }
    return {root,build,
      box:(x,y,z,w,h,d,col,ry=0,rz=0,rx=0,lit=false)=>add(unit('box'),x,y,z,w,h,d,col,rx,ry,rz,lit),
      orb:(x,y,z,r,col,lit=false,sy=1,sz=1)=>add(unit('orb'),x,y,z,r,r*sy,r*sz,col,0,0,0,lit),
      cyl:(x,y,z,r,h,col,sides=32,top=1,lit=false,ry=0)=>add(unit('cyl',sides,top),x,y,z,r,h,r,col,0,ry,0,lit),
      ring:(x,y,z,r,t,col,lit=false,sides=48)=>add(unit('ring',sides,Math.round(t/r*1000)/1000),x,y,z,r,r,r,col,0,0,0,lit)
    };
  }
  function clear(){cache.forEach(g=>g.dispose());cache.clear();}
  return {batch,clear};
}

export function gear(shop,parent,x,y,z,r,teeth=24,col=gold,vertical=false) {
  const mount=group(parent,x,y,z);
  if(vertical)mount.rotation.x=Math.PI/2;
  const b=shop.batch(mount);
  b.ring(0,0,0,r*.88,r*.084,col,false,teeth*2);
  b.ring(0,r*.06,0,r*.91,r*.016,light,false,teeth*2);
  b.ring(0,0,0,r*.74,r*.024,brass);
  for(let i=0;i<teeth;i++){
    const a=i*TAU/teeth;
    b.box(Math.sin(a)*r*.96,0,Math.cos(a)*r*.96,r*2.93/teeth,r*.105,r*.17,col,a);
  }
  for(let i=0;i<6;i++){
    const a=i*TAU/6;
    b.box(Math.sin(a)*r*.47,0,Math.cos(a)*r*.47,r*.09,r*.1,r*.74,col,a);
    b.cyl(Math.sin(a)*r*.83,r*.07,Math.cos(a)*r*.83,r*.026,r*.06,light,8);
  }
  b.cyl(0,0,0,r*.24,r*.16,brass);
  b.cyl(0,r*.08,0,r*.19,r*.08,col);
  b.cyl(0,r*.13,0,r*.108,r*.1,dark,8);
  return b.build();
}

export function texture(size,paint) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  paint(canvas.getContext('2d'),size);
  const tex=new T.CanvasTexture(canvas);
  tex.encoding=T.sRGBEncoding;
  return tex;
}

export function haloTexture(){
  return texture(128,(ctx,s)=>{
    const g=ctx.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);
    for(const [at,alpha] of [[0,1],[.08,.8],[.18,.46],[.4,.16],[.7,.045],[1,0]])
      g.addColorStop(at,'rgba(255,255,255,'+alpha+')');
    ctx.fillStyle=g;ctx.fillRect(0,0,s,s);
  });
}
export function glow(parent,tex,x,y,z,size,color=fire,opacity=.68){
  const m=new T.SpriteMaterial({map:tex,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
  const node=new T.Sprite(m);
  node.position.set(x,y,z);node.scale.setScalar(size);
  parent.add(node);
  return node;
}
export function disposeTree(root){
  root.traverse(obj=>{
    if(!obj.isSprite)obj.geometry?.dispose();
    obj.material?.dispose();
  });
  root.removeFromParent();
}

export function seeded(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
