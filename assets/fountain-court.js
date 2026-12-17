"use strict";

// u points from the fountain toward the rail crossing. Positive v is the
// visitor's left when climbing from the crossing, as in the supplied street photo.
const FountainCourt=(()=>{
  function create(center,upper,base) {
    const yaw=CampusPlan.c1Bearing-Math.PI/2, dx=Math.cos(yaw), dz=Math.sin(yaw);
    const stone=0xd3c4ac,dark=0x958980,cream=0xe2d4be;
    const xyz=(u,v,y)=>[center[0]+u*dx-v*dz,y,center[1]+u*dz+v*dx];
    const local=(x,z)=>[(x-center[0])*dx+(z-center[1])*dz,(z-center[1])*dx-(x-center[0])*dz];
    const xy=(u,v)=>{const [x,,z]=xyz(u,v,0);return [x,z];};
    const radial=(r,i)=>[r*Math.cos(i*Math.PI/32),r*Math.sin(i*Math.PI/32)];
    const opening=Array.from({length:64},(_,i)=>xy(...radial(13,i)));
    const baseAt=(u,v)=>base(...xy(u,v));
    function terrace(u,v) {
      const f=Math.min(1,Math.max(0,(Math.hypot(u,v)-15.8)/14));
      return upper+(baseAt(u,v)-upper)*f*f*(3-2*f);
    }
    function terrain(x,z) {
      if(Math.abs(x-center[0])>30 || Math.abs(z-center[1])>30) return undefined;
      const [u,v]=local(x,z);
      return Math.hypot(u,v)<29.8 ? bank(u,v,terrace(u,v)) : undefined;
    }
    const foot=48,knee=32,crest=20;
    const axis=u=>-1.6+Math.min(21,Math.max(0,u-34))*.1;
    const low=baseAt(foot,axis(foot))+.33, middle=low+.57*(upper-low);
    const approach=(u,v)=>{
      const t=Math.max(0,Math.min(1,(54-u)/6));
      return low*t+(baseAt(u,v)+.09)*(1-t);
    };
    const flights=[
      {a:foot,b:knee+2,n:20,low,high:middle,l:-3.32,r:3.32},
      {a:knee,b:crest,n:16,low:middle,high:upper,l:-4.6,r:-1.6},
      {a:knee,b:crest,n:16,low:middle,high:upper,l:1.6,r:4.6}
    ];
    const stairY=(flight,u)=>flight.low+(flight.high-flight.low)*
      Math.max(0,Math.min(flight.n,Math.floor((flight.a-u)*flight.n/(flight.a-flight.b)+1e-7)))/flight.n;
    // The bottom flight fans out toward the track and narrows at the landing.
    const widthScale=u=>1+.50*Math.max(0,Math.min(1,(u-knee-2)/(foot-knee-2)));
    // Cut the lawn below the stone flights, including their flared outer edges.
    function bank(u,v,y) {
      if(u<crest || u>foot+6) return y;
      const flight=u>=knee+2 ? flights[0] : flights[1];
      const h=u>=foot ? low : u>=knee && u<=knee+2 ? middle : stairY(flight,u);
      const half=(u>knee+2 ? 3.32 : 4.6)*widthScale(u);
      const blend=Math.max(0,Math.min(1,(Math.abs(v-axis(u))-half-.7)/1.6));
      return y+(Math.min(y,h-.28)-y)*(1-blend);
    }
    function near(x,z,m) {
      const [u,v]=local(x,z);
      return Math.hypot(u,v)<16+m || (u>=9-m && u<55+m && v>=axis(u)-5-m && v<=axis(u)+5+m);
    }
    function surface(x,z) {
      const [u,v]=local(x,z);
      if(u < -16 || u>61 || Math.abs(v)>25) return undefined;
      const radius=Math.hypot(u,v);
      if(radius<5.56) return null;
      const d=v-axis(u);
      if(u>foot && u<60.6 && Math.abs(d)<=5.0) return approach(u,v);
      for(const f of flights) if(u<=f.a && u>=f.b && d>=f.l*widthScale(u) && d<=f.r*widthScale(u)) return stairY(f,u);
      if(u>=knee && u<=knee+2 && Math.abs(d)<=4.6) return middle;
      if(u>crest && u<knee && Math.abs(d)<1.6) {
        const lip=knee-.8+.63*Math.cos(Math.PI*d/3.2);
        return u<lip-.12 ? upper : null;
      }
      if(u<=crest && u>=10 && Math.abs(d)<=4.6) return upper;
      return undefined;
    }
    function build(mesh,basin=mesh,lights) {
      const point=p=>xyz(...p),up=[0,1,0];
      const face=(a,b,c,d,color,mat=0,n,target=mesh)=>target.quad(point(a),point(b),point(c),point(d),color,mat,n);
      const beam=(a,b,r,color,mat=0)=>mesh.beam(point(a),point(b),r,color,8,1,mat);
      const block=(u,v,h,du,dv,dh,color,mat=0)=>{
        const [x,y,z]=xyz(u,v,h);mesh.box(x,y,z,du,dh,dv,color,mat,yaw);
      };
      const ring=(r,i,h)=>[...radial(r,i),h];
      // The fountain and arcade are shared by both versions of the court.
      const basinFace=(a,b,c,d,color,mat)=>face(a,b,c,d,color,mat,undefined,basin);
      for(let i=0;i<64;i++) {
        const arc=(a,b,h,color,mat=0,target=basin)=>face(ring(a,i,h),ring(b,i,h),ring(b,i+1,h),ring(a,i+1,h),color,mat,up,target);
        basin.tri(xyz(0,0,upper+.16),point(ring(3.46,i,upper+.16)),point(ring(3.46,i+1,upper+.16)),0x44635c,19,up);
        arc(3.46,3.81,upper+.24,0x978d80);
        if(lights){
          arc(3.51,3.59,upper+.25,0x79e8fa,7,lights);
          if(i%8!==7)arc(5.42,5.51,upper+.455,0xffca84,7,lights);
        }
        basinFace(ring(3.81,i,upper),ring(3.81,i+1,upper),ring(3.81,i+1,upper+.24),ring(3.81,i,upper+.24),dark);
        arc(3.81,5.6,upper+.03,0x708250,1);
        for(const r of [4.78,5.56]) basinFace(ring(r,i,upper+.03),ring(r,i+1,upper+.03),
          ring(r,i+1,upper+.44),ring(r,i,upper+.44),0x51603b,5);
        arc(4.78,5.56,upper+.44,i%3===0 ? 0x687447 : 0x637244,5);
        for(const [a,b,color] of [[5.6,6,stone],[6,6.38,dark],[6.38,9.74,stone],
          [9.74,10.12,dark],[10.12,13.15,stone],[13.15,13.5,dark],[13.5,15.8,stone]]) arc(a,b,upper+.035,color,6,mesh);
        for(let r=15.8;r<29.7;r+=2) {
          const p=(r,j)=>{const [u,v]=radial(r,j);return [u,v,bank(u,v,terrace(u,v))+.026];};
          face(p(r,i),p(r+2,i),p(r+2,i+1),p(r,i+1),0x87936a,1,up);
        }
      }
      // Folded silver ribbons rise and meet over the dark plinth; the openings
      // between the folds are visible in the first second of the fountain clip.
      const [fx,fy,fz]=xyz(0,0,upper+.18);
      basin.beam([fx,fy,fz],[fx,fy+.18,fz],1.58,0x645e57,32);
      for(let j=0;j<5;j++) {
        const inner=j>=3,a=inner ? (j-3)*2.7+.55 : j*2*Math.PI/3+.3;
        const ribbon=(t,q)=>{
          const wave=Math.sin(Math.PI*t),twist=Math.PI*(t-.18);
          const radial=(inner ? .55 : 1.03)-.86*wave+.18*q*Math.sin(twist);
          const tangent=(t-.5)*(inner ? 1.48 : 2.05)+q*Math.cos(twist)*(.26+.18*wave);
          return [Math.cos(a)*radial-Math.sin(a)*tangent,Math.sin(a)*radial+Math.cos(a)*tangent,
            upper+.38+(inner ? .78 : 0)+(inner ? 1.53 : 1.39)*wave+q*.28*Math.sin(twist)];
        };
        for(let i=0;i<42;i++) {
          const t=i/42,q=(i+1)/42,tint=i%3===0 ? 0xaaa695 : 0xc7c3b3;
          if(lights && !inner)lights.beam(point(ribbon(t,1)),point(ribbon(q,1)),.016,0x9ce8f8,4,1,7);
          for(const side of [-1,0]) basinFace(ribbon(t,side),ribbon(t,side+1),ribbon(q,side+1),ribbon(q,side),tint,16);
        }
      }
      const arcadeFace=(a,b,c,d,color,mat,n)=>face(a,b,c,d,color,mat,n,basin);
      // Pale arches carry the copper ring roof. Leave the rail-side stair axis open.
      const soffit=5.95, spring=3.68,arcPoint=(r,angle,h)=>[r*Math.cos(angle),r*Math.sin(angle),upper+h];
      for(let bay=1;bay<=14;bay++) {
        const a=bay*Math.PI/8,b=(bay+1)*Math.PI/8;
        for(let j=0;j<8;j++) {
          const t=j/8,q=(j+1)/8,angle=t=>a+(b-a)*t;
          const arch=t=>spring+(soffit-spring-.22)*Math.sqrt(Math.max(0,1-(2*t-1)**2));
          for(const r of [9.3,11.95]) {
            arcadeFace(arcPoint(r,angle(t),arch(t)),arcPoint(r,angle(q),arch(q)),
              arcPoint(r,angle(q),soffit),arcPoint(r,angle(t),soffit),cream);
          }
          arcadeFace(arcPoint(9.0,angle(t),soffit+.16),arcPoint(12.27,angle(t),soffit+.16),
            arcPoint(12.27,angle(q),soffit+.16),arcPoint(9.0,angle(q),soffit+.16),0xb2806e,15,up);
          arcadeFace(arcPoint(9.0,angle(t),soffit),arcPoint(12.27,angle(t),soffit),
            arcPoint(12.27,angle(q),soffit),arcPoint(9.0,angle(q),soffit),0xd6bca6,0,[0,-1,0]);
          for(const r of [9,12.27]) arcadeFace(arcPoint(r,angle(t),soffit),arcPoint(r,angle(q),soffit),
            arcPoint(r,angle(q),soffit+.16),arcPoint(r,angle(t),soffit+.16),0x9d6b5b);
        }
        for(const ang of bay===14 ? [a,b] : [a]) for(const r of [9.3,11.95]) {
          const [x,y,z]=point(arcPoint(r,ang,0));
          basin.box(x,y,z,.39,spring+.06,.52,0xe3cdb6,0,ang+yaw);
        }
      }
      const step=(u,d,h)=>[u,axis(u)+d*widthScale(u),h];
      function rail(a,b) {
        beam(a,b,.105,cream);
        const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.54);
        for(let i=0;i<count;i++) {
          const p=a.map((v,k)=>v+(b[k]-v)*i/count);
          beam([p[0],p[1],p[2]-.79],[p[0],p[1],p[2]-.40],.080,stone);
          beam([p[0],p[1],p[2]-.41],p,.057,stone);
        }
      }
      for(const f of flights) {
        for(let i=0;i<f.n;i++) {
          const a=f.a+(f.b-f.a)*i/f.n,b=a+(f.b-f.a)/f.n,h=f.low+(f.high-f.low)*i/f.n;
          const next=h+(f.high-f.low)/f.n;
          face(step(a,f.l,h),step(b,f.l,h),step(b,f.r,h),step(a,f.r,h),stone,0,up);
          face(step(b,f.l,h),step(b,f.r,h),step(b,f.r,next),step(b,f.l,next),0xb8aa96);
          for(const d of [f.l,f.r]) face(step(a,d,h),step(b,d,h),step(b,d,low-.2),step(a,d,low-.2),stone);
        }
        for(const d of [f.l,f.r]) {
          rail(step(f.a,d,f.low+.84),step(f.b,d,f.high+.84));
          for(const [u,h] of [[f.a,f.low],[f.b,f.high]]) {
            block(u,axis(u)+d*widthScale(u),h,.38,.40,1.0,cream);
            const [x,y,z]=point(step(u,d,h+1.06));mesh.ellipsoid(x,y,z,.24,.13,.24,stone,0,10,4);
          }
        }
      }
      function flat(a,b,l,r,h) {face(step(a,l,h),step(b,l,h),step(b,r,h),step(a,r,h),stone,6,up);}
      flat(knee,knee+2,-4.6,4.6,middle);flat(10,crest,-4.6,4.6,upper+.02);
      // Retaining wall and recessed arched niche behind the intermediate landing.
      block(knee-.77,axis(knee),middle,1.36,3.25,upper-middle,stone);
      const niche=(a,r,u)=>[u,axis(knee)+r*Math.cos(a),middle+.75+r*Math.sin(a)];
      face(step(knee-.065,-.76,middle),step(knee-.065,.76,middle),step(knee-.065,.76,middle+.76),step(knee-.065,-.76,middle+.76),0x958779);
      for(let i=0;i<20;i++) {
        const a=i*Math.PI/20,b=(i+1)*Math.PI/20;
        mesh.tri(point(step(knee-.062,0,middle+.75)),point(niche(a,.77,knee-.062)),point(niche(b,.77,knee-.062)),0x958779);
        face(niche(a,.77,knee-.04),niche(a,.90,knee-.04),niche(b,.90,knee-.04),niche(b,.77,knee-.04),cream);
      }
      const [bx,by,bz]=point(step(knee+.025,0,middle+.27));
      mesh.ellipsoid(bx,by,bz,.43,.135,.24,0xa99a83,0,12,4);
      for(let i=0;i<18;i++) {
        const lip=t=>step(knee-.8+.63*Math.sin(Math.PI*t),1.6*(2*t-1),upper);
        const a=lip(i/18),b=lip((i+1)/18);
        face(a,b,[b[0],b[1],middle],[a[0],a[1],middle],cream);
        const aa=step(crest,a[1]-axis(a[0]),upper),bb=step(crest,b[1]-axis(b[0]),upper);
        face(aa,a,b,bb,stone,0,up);
        rail([a[0],a[1],upper+.82],[b[0],b[1],upper+.82]);
      }
      const planted=(u,v,height)=>{
        const [x,y,z]=xyz(u,v,baseAt(u,v));
        if(mesh.onTree) { mesh.onTree(x,y,z,height); return; }
        const endTree=mesh.beginTree?.(x,z);
        mesh.beam([x,y,z],[x,y+height*.66,z],.095,0x695f4c,7);
        for(const [r,h] of [[.45,.54],[.34,.76],[.22,.92]])
          mesh.ellipsoid(x,y+height*h,z,height*r,height*r*.76,height*r,0x51684d,5,10,5);
        endTree?.();
      };
      for(const u of [42,47]) for(const d of [-6.8,6.8]) planted(u,axis(u)+d,u===42 ? 2.8 : 2.15);
      for(let i=0;i<6;i++) {
        const a=foot+i*2.1,b=a+2.1,p=(u,d)=>step(u,d,approach(u,axis(u)+d));
        face(p(a,-3.33),p(b,-3.33),p(b,3.33),p(a,3.33),stone,6,up);
      }
      // Flush yellow crosshatching marks the street across the running rails.
      const crossing=(along,across,lift)=>{
        const u=56.4-across,v=axis(56.4)+along;
        return [u,v,baseAt(u,v)+lift];
      };
      face(crossing(-6,-2.1,.216),crossing(6,-2.1,.216),
        crossing(6,2.1,.216),crossing(-6,2.1,.216),0xbeb5aa,6,up);
      for(const sign of [-1,1]) for(let i=-8;i<=8;i+=1.35) {
        const a=Math.max(0,-6-i),b=Math.min(4.1,6-i);
        if(b<=a) continue;
        const p=(t,edge)=>crossing(i+t+edge,sign*(t-2.05),.228);
        face(p(a,-.035),p(b,-.035),p(b,.035),p(a,.035),0xdba64e,3,up);
      }
    }
    // Map the open paving inside the colonnade and both sides of the stair niche.
    const guideWalks=[Array.from({length:65},(_,i)=>xy(...radial(8,i))),
      [xy(34,axis(34)),xy(foot,axis(foot)),xy(60,axis(60))]];
    for (const side of [-3.1,3.1]) {
      guideWalks.push([xy(7,axis(crest)+side),xy(crest,axis(crest)+side),
        xy(knee,axis(knee)+side),xy(knee+2,axis(knee+2))]);
    }
    return {opening,terrain,surface,near,build,guideWalks,cutBank:(x,z,y)=>bank(...local(x,z),y)};
  }
  return {create};
})();
