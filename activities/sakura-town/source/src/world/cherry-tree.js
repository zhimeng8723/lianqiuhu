import * as THREE from 'three';
import { PAL } from '../vendor/core/palette.js';
import { cel } from '../vendor/core/toon.js';
import { trs, rngKit } from '../vendor/core/util.js';
import { blossomShader } from '../festival-style.js';

const bloomTones = [PAL.blossomLight, PAL.blossom, PAL.blossomDeep];
const blossomPaint = [];
function canopyMaterial(i){
  if(blossomPaint[i])return blossomPaint[i];
  const mat=cel({color:bloomTones[i],bands:'soft',tint:[0xe2c3d2,0xd8b2c6,0xc99cba][i],cache:false});
  const toonHook=mat.onBeforeCompile;
  mat.onBeforeCompile=function(shader,renderer){
    toonHook.call(this,shader,renderer);
    shader.vertexShader='varying vec3 flowerSurface;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec4 sprayPoint=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        sprayPoint=instanceMatrix*sprayPoint;
      #endif
      sprayPoint=modelMatrix*sprayPoint;
      flowerSurface=vec3(sprayPoint.x,sprayPoint.z,-sprayPoint.y);`);
    shader.fragmentShader='varying vec3 flowerSurface;\n'+blossomShader()+'\n'+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=flowerWash(diffuseColor.rgb,flowerSurface);');
  };
  mat.customProgramCacheKey=()=>'sakura-flower-wash-'+i;
  return blossomPaint[i]=mat;
}

const tau = Math.PI * 2;
const front = new THREE.Vector3(0,0,1);

function triangles(positions) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.computeVertexNormals();
  return geometry;
}

// Sample the same scalloped envelope for the crown mesh and its surface flowers.
// Rounded shoulders between tufts keep the unlit paper silhouette readable.
const tufts = [[-.59,.04,.07,.51],[.52,-.06,.14,.49],[.13,.05,.54,.48],
  [-.21,.41,-.13,.48],[.25,.21,-.43,.44],[-.37,-.20,-.40,.37],[.08,-.31,.12,.43]]
  .map(([x,y,z,r])=>({direction:new THREE.Vector3(x,y,z).normalize(),size:r}));
function sprayRadius(normal) {
  let bump=0;
  for (const {direction,size} of tufts) {
    bump=Math.max(bump,size*Math.exp(-4.8*(1-normal.dot(direction))));
  }
  return .53+bump;
}
function makeSpray(slices,rings) {
  const geo=new THREE.SphereGeometry(1,slices,rings);
  const vertices=geo.attributes.position, n=new THREE.Vector3();
  for(let i=0;i<vertices.count;i++) {
    n.fromBufferAttribute(vertices,i).normalize();
    n.multiplyScalar(sprayRadius(n));
    vertices.setXYZ(i,n.x,n.y,n.z);
  }
  geo.computeVertexNormals();
  return geo;
}

// Petals curl up around the stamens, so flowers on the trailing twigs also
// have a silhouette when the viewer sees them edge-on.
function makeFloret() {
  const petals=[], pollen=[];
  for (let j=0;j<5;j++) {
    const a=j*tau/5, s=Math.sin(a), c=Math.cos(a);
    const p=(w,r,h)=>[w*c+r*s,r*c-w*s,h];
    const base=p(0,0,0), rim=[p(-.42,.44,.08),p(-.49,.72,.18),p(-.29,.96,.26),
      p(-.08,1,.28),p(.01,.88,.24),p(.20,.99,.32),p(.42,.87,.23),p(.46,.57,.13)];
    for(let k=0;k<rim.length-1;k++) petals.push(...base,...rim[k+1],...rim[k]);
    pollen.push(...p(-.075,0,.044),...p(.065,.04,.056),...p(.08,.41,.17));
  }
  return {petals:triangles(petals),pollen:triangles(pollen)};
}

const sprayGeometry=makeSpray(18,8), tipGeometry=makeSpray(11,5), floret=makeFloret();
// Tiny overlapping corollas along the outside catch the light individually.
// They share one mesh per spray, including in the baked park model.
function makeOuterFlowers() {
  const points=[],rng=rngKit(71);
  const count=10;
  for(let i=0;i<count;i++) {
    const y=1-2*(i+.5)/count, span=Math.sqrt(1-y*y), a=i*2.39996;
    const n=new THREE.Vector3(span*Math.cos(a),y,span*Math.sin(a));
    const u=new THREE.Vector3(n.z,0,-n.x).normalize(),v=n.clone().cross(u);
    const center=n.clone().multiplyScalar(sprayRadius(n)*.95);
    const radius=rng.range(.11,.185), turn=rng.range(0,tau), rim=[];
    for(let j=0;j<25;j++) {
      const angle=tau*j/25+turn;
      const r=radius*[.65,.94,1,.91,.99][j%5];
      rim.push(center.clone().addScaledVector(u,r*Math.cos(angle)).addScaledVector(v,r*Math.sin(angle))
        .addScaledVector(n,r*.28).toArray());
    }
    const root=center.toArray();
    for(let j=0;j<rim.length;j++)points.push(...root,...rim[j],...rim[(j+1)%rim.length]);
  }
  return triangles(points);
}
const outerFlowers=makeOuterFlowers();
const leafGeometry=triangles([0,0,0, -.24,.44,.06, 0,.50,.19, 0,.50,.19, -.24,.44,.06, .06,1,0,
  0,0,0, 0,.50,.19, .22,.38,.03, .22,.38,.03, 0,.50,.19, .06,1,0]);

// Taper each bough along its bends. Its cross-section travels with the curve,
// so the elbow and the fork share bark all the way to the blossom.
function drawBough(wood, path, radii, sides, barkMarks) {
  let previous, axis = new THREE.Vector3(1,0,0);
  for (const [i,center] of path.entries()) {
    const tangent=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize();
    if (Math.abs(axis.dot(tangent))>.98) {
      if(Math.abs(tangent.x)<.8)axis.set(1,0,0);
      else axis.set(0,0,1);
    }
    axis.addScaledVector(tangent,-axis.dot(tangent)).normalize();
    const cross=tangent.clone().cross(axis), ring=[];
    for (let j=0;j<sides;j++) {
      const angle=j*tau/sides, r=radii[i]*(1+.065*Math.cos(3*angle+.32*i));
      ring.push(center.clone().addScaledVector(axis,r*Math.cos(angle)).addScaledVector(cross,r*Math.sin(angle)).toArray());
    }
    if (previous) for (let j=0;j<sides;j++) {
      const k=(j+1)%sides;
      wood.push(...previous[j],...previous[k],...ring[j], ...previous[k],...ring[k],...ring[j]);
      if(barkMarks && (i+j)%3!==0) {
        // Cherry bark has short horizontal lenticels. Lay each tapered mark on
        // one face rather than painting bands all the way around the trunk.
        const across=new THREE.Vector3().fromArray(previous[j]);
        const bottom=new THREE.Vector3().fromArray(previous[k]).sub(across);
        const corner=new THREE.Vector3().fromArray(ring[j]), top=new THREE.Vector3().fromArray(ring[k]).sub(corner);
        const lift=bottom.clone().cross(corner.clone().sub(across)).normalize().multiplyScalar(radii[i]*.022);
        const sample=(u,v)=>across.clone().addScaledVector(bottom,u).lerp(corner.clone().addScaledVector(top,u),v).add(lift).toArray();
        const h=.18+.11*((i*5+j*3)%6), l=sample(.10,h), r=sample(.77,h+.055);
        barkMarks.push(...l,...r,...sample(.44,h+.083),...l,...sample(.49,h+.011),...r);
      }
    }
    previous=ring;
  }
}

export function buildSakura(ctx,spots) {
  const wood=[], barkMarks=[], sprays=[[],[],[]], tips=[[],[],[]], ivoryFlowers=[], pinkFlowers=[], leaves=[];
  for (const spot of spots) {
    const rng=rngKit(spot.seed??1), scale=spot.scale??1;
    const heading=spot.leanDir??rng.range(0,tau), c=Math.cos(heading), s=Math.sin(heading);
    const habit=Math.abs(spot.seed??1)%3;
    const spread=rng.range(.95,1.08)*[1.05,.91,1.14][habit], height=rng.range(.94,1.04)*[.98,1.08,.94][habit];
    const tilt=spot.lean??[.19,-.08,.13][habit];
    function at(x,y,z) {
      const u=x*spread+Math.sin(tilt)*y, v=z*spread;
      return new THREE.Vector3(spot.x+scale*(c*u-s*v),(spot.y??0)+scale*y*height,spot.z+scale*(s*u+c*v));
    }
    const trunk=[[0,0,0],[-.08,.37,.05],[-.22,1.19,.02],[.07,2.02,-.10],
      [.46,2.72,-.07],[.37,3.47,.11],[.62,4.12,.18],[.97,4.57,.12]].map(p=>at(...p));
    const bough=(points,radii,sides=6)=>drawBough(wood,points,radii.map(r=>r*scale),sides,radii[0]>.10 ? barkMarks : null);
    bough(trunk,[.31,.23,.19,.167,.142,.104,.068,.025],8);

    function spray(center,size,tone) {
      const r=size*scale;
      const matrix=trs(center.x,center.y,center.z,rng.range(-.32,.32),rng.range(0,tau),
        rng.range(-.30,.30),r*rng.range(1.03,1.20),r*rng.range(.79,.98),r);
      const small=size<.69;
      (small?tips:sprays)[spot.tone??tone].push(matrix);
      const a=rng.range(0,tau), slope=rng.range(-.55,.75);
      for(let k=0;k<(small?1:3);k++) {
        const angle=a+.38*k, dir=new THREE.Vector3(Math.cos(angle),slope+.30*Math.sin(k*2),Math.sin(angle)).normalize();
        const point=dir.clone().multiplyScalar(sprayRadius(dir)+.02).applyMatrix4(matrix);
        flower(point,dir.transformDirection(matrix),rng.range(.105,.175));
      }
    }
    function flower(center,normal,radius) {
      const rot=new THREE.Quaternion().setFromUnitVectors(front,normal);
      rot.multiply(new THREE.Quaternion().setFromAxisAngle(front,rng.range(0,tau)));
      const base=new THREE.Matrix4().compose(center,rot,new THREE.Vector3().setScalar(radius*scale));
      (rng.chance(.58)?ivoryFlowers:pinkFlowers).push(base);
    }

    // A low, long arm and successively higher forks give the crown open windows
    // below the flowers. The last rising shoot balances the longer side.
    const phase=heading+rng.range(-.48,.48), count=habit===1?5:4;
    for(let j=0;j<count;j++) {
      const root=trunk[j+2], a=phase+j*2.40+rng.range(-.22,.22);
      const reach=(3.35-.25*j)*spread*rng.range(.89,1.16), rise=(j===0?1.72:1.52)-.07*j;
      const sway=rng.sign()*rng.range(.32,.68);
      const end=(length,y,side)=>root.clone().add(new THREE.Vector3(
        Math.cos(a)*length-Math.sin(a)*side,y*height,Math.sin(a)*length+Math.cos(a)*side).multiplyScalar(scale));
      const elbow=end(reach*.27,.72,-sway*.45), fork=end(reach*.61,rise*.83,sway*.2);
      const shoulder=end(reach*.88,rise*.92,sway), tip=end(reach,rise+.31,sway*.83);
      bough([root,elbow,fork,shoulder,tip],[.135-.012*j,.11-.01*j,.078,.046,.014]);
      const side=end(reach*.66,rise+.60,-sway*1.45);
      bough([fork,end(reach*.62,rise+.19,-sway*.62),side],[.069,.045,.015]);
      const r=rng.range(.83,1.00);
      spray(shoulder,r*1.05,2);
      spray(tip,r,1);
      spray(side,r*.89,j%2?0:1);
      spray(shoulder.clone().lerp(side,.47).addScaledVector(new THREE.Vector3(0,1,0),.48*scale),r*.69,j%3===1?0:1);
      const spur=end(reach*.42,rise*.82,-sway*1.65);
      bough([elbow,end(reach*.33,1.13,-sway*1.20),spur],[.065,.039,.008],5);
      spray(spur,.55,j%2?2:1);

      // A few slim pendant twigs carry smaller buds and open flowers below the mass.
      const twigRoot=j%2?side:shoulder, sign=rng.sign();
      const twig=twigRoot.clone().add(new THREE.Vector3(Math.cos(a+.82*sign)*.73,-.35,Math.sin(a+.82*sign)*.73).multiplyScalar(scale));
      const tail=twig.clone().add(new THREE.Vector3(Math.cos(a+.40*sign)*.55,-.43,Math.sin(a+.40*sign)*.55).multiplyScalar(scale));
      bough([twigRoot,twig,tail],[.036,.022,.007],5);
      for(let k=0;k<5;k++) {
        const u=(k+.65)/5.65, attach=twig.clone().lerp(tail,u), face=a+sign*(k%2?1.31:-.82);
        const bud=attach.clone().add(new THREE.Vector3(.14*Math.cos(face),-.05,.14*Math.sin(face)).multiplyScalar(scale));
        bough([attach,bud],[.012,.006],4);
        flower(bud,new THREE.Vector3(Math.cos(face),rng.range(-.45,.62),Math.sin(face)).normalize(),rng.range(.105,.169));
        if(k===1 || k===4) leaves.push(trs(attach.x,attach.y,attach.z,1.25,face,rng.range(-.6,.6),
          scale*.20,scale*.26,scale*.20));
      }
      // The runner ends in loose flowers; a small cluster sits back at its fork.
      spray(twig,.32+.07*(j%2),j%2?1:0);
    }
    spray(trunk.at(-2),1.11,2);
    spray(trunk.at(-1),1.06,1);
    spray(trunk.at(-1).clone().add(new THREE.Vector3(.22,.60,-.18).multiplyScalar(scale)),.81,0);
    if(spot.collide!==false) {
      const r=.23*scale;
      ctx.collide(spot.x-r,spot.z-r,spot.x+r,spot.z+r,(spot.y??0)+2.5*scale);
    }
  }
  const trunk=new THREE.Mesh(triangles(wood),cel({color:PAL.trunk,bands:3,tint:0x925f78}));
  trunk.name='sakuraWood';trunk.castShadow=true;trunk.receiveShadow=true;ctx.add(trunk);
  const bark=new THREE.Mesh(triangles(barkMarks),cel({color:0x946869,bands:3}));
  bark.name='sakuraBark';bark.userData.nearOnly=true;ctx.add(bark);
  function instances(name,geo,material,list,nearOnly=false) {
    if(!list.length)return;
    const mesh=new THREE.InstancedMesh(geo,material,list.length);
    list.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
    mesh.name=name;mesh.userData.nearOnly=nearOnly;ctx.add(mesh);return mesh;
  }
  const canopies=[];
  for(const [group,geometry,name] of [[sprays,sprayGeometry,'sakuraCanopy'],[tips,tipGeometry,'sakuraCanopyTips']]) {
    for(const [i,list] of group.entries()) {
      const mesh=instances(name+i,geometry,canopyMaterial(i),list);
      if(mesh) {mesh.castShadow=true;canopies.push(mesh);}
    }
  }
  const petalPaint=color=>cel({color,bands:'soft',side:THREE.DoubleSide});
  const petalEdges=[0xffe0dd,0xffc7d1,0xf3aabd];
  for(const [i,list] of sprays.entries()){
    instances('sakuraOuterFlowers'+i,outerFlowers,petalPaint(petalEdges[i]),list,true);
  }
  instances('sakuraPetals',floret.petals,petalPaint(PAL.blossomLight),ivoryFlowers,true);
  instances('sakuraPinkPetals',floret.petals,petalPaint(0xf09dae),pinkFlowers,true);
  instances('sakuraStamens',floret.pollen,petalPaint(0xd1984f),ivoryFlowers.concat(pinkFlowers),true);
  instances('sakuraLeafTips',leafGeometry,petalPaint(0x9a9c68),leaves,true);
  return {wood:trunk,canopies};
}
