// Roof outlines and cornice heights come from the campus building that owns each
// wing. Coordinates stay in campus metres until the drawing is sent to a renderer.
export function drawFestivalRoof({code, outline, eave, treatment}, emit, plant) {
  const up = [0,1,0], n = outline.length;
  const length = (a,b) => Math.hypot(b[0]-a[0],b[1]-a[1]);
  const edges = outline.map((a,i) => {
    const b=outline[(i+1)%n], size=length(a,b);
    return {size,dx:(b[0]-a[0])/size,dz:(b[1]-a[1])/size};
  });
  const axis = edges.reduce((longest, edge)=>edge.size>longest.size?edge:longest);
  const {dx,dz}=axis;
  const us=outline.map(([x,z])=>x*dx+z*dz), vs=outline.map(([x,z])=>z*dx-x*dz);
  const midU=(Math.min(...us)+Math.max(...us))/2, midV=(Math.min(...vs)+Math.max(...vs))/2;
  const halfU=Math.max(...us)-midU, halfV=Math.max(...vs)-midV;
  const area=outline.reduce((sum,[x,z],i)=>{const [a,b]=outline[(i+1)%n];return sum+x*b-a*z;},0)/2;
  const rectangle=n===4 && Math.abs(area)>halfU*halfV*3.78;
  const local=(u,y,v,s=u,t=v)=>[(midU+u)*dx-(midV+v)*dz,y,(midU+u)*dz+(midV+v)*dx,s,t];
  const lower=(p,h)=>[p[0],p[1]-h,p[2],p[3],p[4]];
  function face(kind,a,b,c,d,normal=up) {
    const tri=(p,q,r)=>{
      const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],xx=r[0]-p[0],yy=r[1]-p[1],zz=r[2]-p[2];
      const nx=y*zz-z*yy,ny=z*xx-x*zz,nz=x*yy-y*xx;
      if(nx*nx+ny*ny+nz*nz<1e-10)return;
      if(nx*normal[0]+ny*normal[1]+nz*normal[2]<0)emit(kind,p,r,q);
      else emit(kind,p,q,r);
    };
    tri(a,b,c);if(d)tri(a,c,d);
  }
  function band(a,b,outward) {
    face('ridge',a,b,lower(b,.19),lower(a,.19),outward);
    face('lacquer',lower(a,.19),lower(b,.19),lower(b,.36),lower(a,.36),outward);
  }
  function box(u,v,y,w,d,h,top,side) {
    const ring=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>local(u+a/2,y+h,v+b/2));
    face(top,...ring);
    for(let i=0;i<4;i++){
      const a=ring[i],b=ring[(i+1)%4];
      face(side,a,b,lower(b,h),lower(a,h),[b[2]-a[2],0,a[0]-b[0]]);
    }
  }
  const pitched=rectangle && (treatment==='tower' || treatment==='plant' || treatment==='barrel' ||
    treatment==='solar' || (code==='D9' && treatment==='terrace'));
  if(pitched){
    const span=halfU+1.12, depth=halfV+1.24, rise=Math.max(2.9,Math.min(5.3,depth*.53));
    const hip=treatment==='tower', inset=hip?Math.min(span*.86,depth*.82):.35;
    const usweep=[-1,-.90,-.73,-.48,0,.48,.73,.90,1], courses=[0,.32,.66,1];
    const roofY=(u,t)=>eave+.37+rise*(1-t)**1.52+Math.abs(u)**6*(.34+.64*t*t);
    const tile=(u,t,side)=>local(u*(span-inset*(1-t)),roofY(u,t),side*t*depth,u*(span-inset*(1-t)),t*depth);
    for(const side of [-1,1]){
      for(let i=1;i<usweep.length;i++){
        const a=usweep[i-1],b=usweep[i];
        for(let j=1;j<courses.length;j++){
          const s=courses[j-1],t=courses[j];
          face('tile',tile(a,s,side),tile(b,s,side),tile(b,t,side),tile(a,t,side));
        }
        const A=tile(a,1,side),B=tile(b,1,side);
        band(A,B,[-dz*side,0,dx*side]);
        face('oxblood',lower(A,.36),lower(B,.36),lower(tile(b,.78,side),.45),lower(tile(a,.78,side),.45),[0,-1,0]);
        // The crest is capped with two rounded courses, visible above the sky line.
        const crest=(u,v,h)=>local(u*(span-inset),roofY(u,0)+h,v*side);
        face('ridge',crest(a,.24,0),crest(b,.24,0),crest(b,.12,.23),crest(a,.12,.23));
        face('tileLip',crest(a,.12,.23),crest(b,.12,.23),crest(b,0,.28),crest(a,0,.28));
      }
    }
    for(const end of [-1,1]){
      const out=[end*dx,0,end*dz];
      const endAt=(u,t)=>{
        const y=roofY(end,t)-(1-Math.abs(u)**2)*t*(hip?.60:.34);
        return local(end*(span-inset*(1-t)),y,u*depth*t,u*depth*t,t*inset);
      };
      for(let j=1;j<courses.length;j++)for(let i=1;i<usweep.length;i++){
        const a=usweep[i-1],b=usweep[i],s=courses[j-1],t=courses[j];
        face(hip?'tile':'plaster',endAt(a,s),endAt(b,s),endAt(b,t),endAt(a,t),out);
      }
      for(let i=1;i<usweep.length;i++)band(endAt(usweep[i-1],1),endAt(usweep[i],1),out);
      for(const side of [-1,1])for(let j=1;j<courses.length;j++){
        const a=tile(end,courses[j-1],side),b=tile(end,courses[j],side);
        const lip=p=>[p[0]+out[0]*.13,p[1]+.09,p[2]+out[2]*.13,p[3],p[4]];
        face('tileLip',a,b,lip(b),lip(a));
        face('ridge',lip(a),lip(b),lower(lip(b),.20),lower(lip(a),.20),out);
      }
    }
    return;
  }
  // Offset each roof edge to make a continuous tiled collar around a flat garden.
  // Mitering the re-entrant corners keeps the openings of the bent wings clear.
  const winding=Math.sign(area);
  const offsets=edges.map((e,i)=>{
    const prev=edges[(i+n-1)%n], k=1/Math.max(.44,1+prev.dx*e.dx+prev.dz*e.dz);
    return [winding*(prev.dz+e.dz)*k,-winding*(prev.dx+e.dx)*k];
  });
  const round=treatment==='round', inner=round?1.45:1.95, outer=round?.75:1.08;
  for(let i=0;i<n;i++){
    const j=(i+1)%n, {size,dx:ex,dz:ez}=edges[i], normal=[winding*ez,0,-winding*ex];
    const at=(s,t)=>{
      const u=(1-s)*outline[i][0]+s*outline[j][0],v=(1-s)*outline[i][1]+s*outline[j][1];
      const o=outer*t-inner*(1-t),corner=round?0:.45*Math.max(0,1-Math.min(s,1-s)*size/2.6)**2;
      const x=u+((1-s)*offsets[i][0]+s*offsets[j][0])*o,z=v+((1-s)*offsets[i][1]+s*offsets[j][1])*o;
      return [x,eave+.27+(round?.68:1.24)*(1-t)**1.55+corner*(.3+.7*t),z,s*size,t*(inner+outer)];
    };
    const corners=round || size<4?[0,1]:[0,Math.min(.23,2.5/size),.5,1-Math.min(.23,2.5/size),1];
    for(let k=1;k<corners.length;k++){
      const a=corners[k-1],b=corners[k];
      for(const [s,t] of [[0,.5],[.5,1]])face('tile',at(a,s),at(b,s),at(b,t),at(a,t));
      band(at(a,1),at(b,1),normal);
      face('tileLip',lower(at(a,0),-.035),lower(at(b,0),-.035),lower(at(b,.08),-.035),lower(at(a,.08),-.035));
      face('ridge',at(a,0),at(b,0),lower(at(b,0),.65),lower(at(a,0),.65),normal.map(v=>-v));
    }
  }
  if(round){
    // Two crescent beds hug the oval deck, leaving its centre and existing fittings clear.
    const phase=eave*1.37;
    const bed=(a,r,h)=>local(halfU*r*Math.cos(a),eave+h,halfV*r*Math.sin(a));
    for(const [start,arc] of [[phase,2.10],[phase+3.12,1.18]]){
      for(let i=0;i<8;i++){
        const a=start+arc*i/8,b=start+arc*(i+1)/8;
        face('stone',bed(a,.42,.28),bed(b,.42,.28),bed(b,.72,.28),bed(a,.72,.28));
        face('leaf',bed(a,.46,.31),bed(b,.46,.31),bed(b,.68,.31),bed(a,.68,.31));
        for(const r of [.42,.72]){
          const p=bed(a,r,.28),q=bed(b,r,.28),sign=r>.5?1:-1;
          face('jade',p,q,lower(q,.44),lower(p,.44),[sign*(q[2]-p[2]),0,sign*(p[0]-q[0])]);
        }
      }
    }
    const crown=bed(phase+1.18,.56,.31);
    plant?.(crown[0],crown[1],crown[2],.53+halfU*.012,phase);
  }else if(rectangle && Math.min(halfU,halfV)>4.5){
    const y=eave+1.16,w=halfU-1.90,d=halfV-1.90;
    face('paving',local(-w,y,-d),local(w,y,-d),local(w,y,d),local(-w,y,d));
    for(const side of [-1,1]){
      box(-w*.4,side*(d-.95),y,Math.min(7,w*.85),1.2,.35,'stone','stone');
      box(-w*.4,side*(d-.95),y+.33,Math.min(6.6,w*.80),.94,.33,'leaf','jade');
    }
    const cx=w*.42,aw=Math.min(5.4,w*.74),ad=Math.min(3.7,d*.78);
    for(const a of [-1,1])for(const b of [-1,1])box(cx+a*aw/2,b*ad/2,y,.16,.16,2.25,'bronze','oxblood');
    for(const b of [-1,1])box(cx,b*ad/2,y+2.16,aw+.44,.17,.23,'bronze','oxblood');
    for(let i=0;i<7;i++)box(cx+(i/6-.5)*aw,0,y+2.36,.17,ad+.52,.12,'bronze','ridge');
  }
}
