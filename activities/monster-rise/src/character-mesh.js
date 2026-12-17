import * as T from '../assets/three.module.js';
T.ColorManagement.legacyMode=false;

// Bake all the contours on one moving joint into a single indexed, tinted mesh.
// A fresh rig can share the buffers without sharing any animation state.
const geometryCache=new Map();
const finishes={
  hide:new T.MeshPhongMaterial({vertexColors:true,flatShading:true,specular:0x181e26,shininess:18}),
  smooth:new T.MeshPhongMaterial({vertexColors:true,specular:0x181e26,shininess:18}),
  silver:new T.MeshStandardMaterial({vertexColors:true,roughness:.37,metalness:.24}),
  light:new T.MeshBasicMaterial({vertexColors:true})
};

export function characterPart(key,draw,finish='smooth'){
  if(!geometryCache.has(key)){
    const shape=new Sculpt();
    draw(shape);
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(shape.positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(shape.colors,3));
    geometry.setIndex(shape.indices);
    geometry.computeVertexNormals();
    geometryCache.set(key,geometry);
  }
  const mesh=new T.Mesh(geometryCache.get(key),finishes[finish]);
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}

class Sculpt {
  positions=[];
  colors=[];
  indices=[];
  tint=new T.Color();

  point(x,y,z,color,shade=1){
    this.tint.setHex(color).multiplyScalar(shade);
    this.colors.push(this.tint.r,this.tint.g,this.tint.b);
    return this.positions.push(x,y,z)/3-1;
  }

  // Cross sections: axis coordinate, two radii, offset on the other axis,
  // sideways offset, optional tint and front dip. Use Z for snouts, claws and tails.
  loft(color,sections,sides=12,axis='y'){
    const alongZ=axis==='z',reverse=(sections[0][0]>sections.at(-1)[0])!==alongZ;
    let previous;
    for(const [i,[at,rx,ry,offset=0,x=0,tint=color,dip=0]] of sections.entries()){
      const start=this.positions.length/3;
      for(let j=0;j<sides;j++){
        const angle=(reverse?-1:1)*j*Math.PI*2/sides;
        const u=x+rx*Math.sin(angle),v=offset+ry*Math.cos(angle);
        this.point(u,alongZ?v:at-dip*Math.cos(angle),alongZ?at:v,tint);
      }
      for(let j=0;j<sides;j++){
        const next=(j+1)%sides;
        if(i)this.indices.push(previous+j,previous+next,start+j,start+j,previous+next,start+next);
        if(j>0&&j<sides-1){
          if(!i)this.indices.push(start,start+j+1,start+j);
          if(i===sections.length-1)this.indices.push(start,start+j,start+j+1);
        }
      }
      previous=start;
    }
  }

  oval(color,x,y,z,w,h,d,sides=10){
    this.loft(color,[-.97,-.65,0,.65,.97].map(t=>{
      const r=Math.sqrt(1-t*t);
      return [y+h*t,w*r,d*r,z,x];
    }),sides);
  }

  // A ridged plate between an outline and two peaks. Keep the edges crisp
  // even on smooth presets. The peak direction also handles mirrored panels.
  plate(color,outline,front,back){
    const normal=new T.Vector3(),axis=new T.Vector3(...front).sub(new T.Vector3(...back));
    const points=outline.map(p=>new T.Vector3(...p));
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length];
      normal.add(new T.Vector3().crossVectors(a,b));
    }
    if(normal.dot(axis)<0)outline=[...outline].reverse();
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length];
      this.indices.push(this.point(...a,color),this.point(...b,color),this.point(...front,color,1.25));
      this.indices.push(this.point(...b,color,.67),this.point(...a,color,.67),this.point(...back,color,.42));
    }
  }
}
