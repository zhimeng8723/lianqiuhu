// Background for S1 only. The playable volume ends at the deck parapet.
export function buildHarbor(mesh,{anchor:[cx,cz],half,floor}){
  const point=(x,y,z)=>[cx+x,y,cz+z];
  const box=(x,y,z,w,h,d,c)=>mesh.box(...point(x,y,z),w,h,d,c,29);
  const strut=(a,b,r,c)=>mesh.beam(point(...a),point(...b),r,c,5,1,28);
  const steel=0x60707a,black=0x182933,red=0x974229,white=0xb2bbba;
  const sea=2,R=5800;
  mesh.quad(point(-R,sea,-R),point(-R,sea,R),point(R,sea,R),point(R,sea,-R),0x326577,19);
  // Two receding, broken ridges. Share each seam vertex with the next strip.
  for(const layer of [0,1]){
    const segments=512,rows=6;
    const strips=Array.from({length:segments},(_,i)=>{
      const t=2*Math.PI*i/segments+layer*1.7;
      const h=65+layer*85+92*Math.sin(5*t)+46*Math.cos(12*t)+22*Math.cos(52*t)+11*Math.sin(91*t)+6*Math.sin(173*t);
      const r=1800+layer*920+142*Math.cos(9*t)+40*Math.cos(39*t);
      return Array.from({length:rows+1},(_,k)=>{
        const f=k/rows,d=r+130*k;
        const y=-13+h*f**1.3+f*(16*Math.cos(t*31+3*f)+8*Math.sin(t*131+5*f));
        return point(d*Math.sin(t),y,d*Math.cos(t));
      });
    });
    const normals=strips.map((strip,i)=>strip.map((p,k)=>{
      const a=strips[(i+1)%segments][k],b=strips[(i+segments-1)%segments][k];
      const c=strip[Math.min(k+1,rows)],d=strip[Math.max(k-1,0)];
      const [u,v,w]=c.map((value,n)=>value-d[n]);
      const [x,y,z]=a.map((value,n)=>value-b[n]);
      const normal=[v*z-w*y,w*x-u*z,u*y-v*x],length=Math.hypot(...normal);
      return normal.map(value=>value/length);
    }));
    for(let i=0;i<segments;i++)for(let k=0;k<rows;k++){
      const j=(i+1)%segments,color=layer?0x425861:0x2e4544;
      mesh.tri(strips[i][k],strips[i][k+1],strips[j][k+1],color,17,[normals[i][k],normals[i][k+1],normals[j][k+1]]);
      mesh.tri(strips[i][k],strips[j][k+1],strips[j][k],color,17,[normals[i][k],normals[j][k+1],normals[j][k]]);
    }
  }
  for(const sign of [-1,1]){
    // Parallel sea walls and protective aprons at water level.
    for(const [offset,width,h,c] of [[6,12,18,steel],[18,13,8,black],[32,16,3,steel]]){
      box(sign*(half+offset),0,0,width,h,1500,c);
      box(0,0,sign*(half+offset),1580,h,width,c);
    }
    for(let i=-14;i<=14;i++){
      box(sign*(half+10),0,i*51,8,floor,8,black);
      box(i*51,0,sign*(half+10),8,floor,8,black);
    }
    const pier=sign*943;
    box(pier,0,114,368,12,102,steel);
    box(sign*1090,0,110,86,14,705,black);
    box(sign*1090,14,110,85,2,704,steel);
    for(let i=0;i<3;i++){
      const z=i*189-98;
      for(const s of [-1,1]){
        const p=(x,y,d)=>[sign*(1090+x),y,z+d*s];
        strut(p(-28,16,20),p(9,77,12),3,red);
        strut(p(28,16,20),p(9,77,12),3,red);
        strut(p(9,77,12),p(9,126,8),2,red);
        for(const x of [-55,100])strut(p(9,126,8),p(x,77,12),.85,black);
        box(sign*1110,75,z+s*12,178,5,4,red);
        strut(p(73,75,3),p(73,37,3),.7,black);
      }
      box(sign*1090,68,z,54,7,32,white);
      box(sign*1163,34,z,6,4,17,red);
      for(let j=0;j<5;j++)for(let k=0;k<3;k++){
        box(sign*(1060+16*k),16,z+46+j*11,15,6+((j+2*k+i)%4)*3,10,[red,black,white,steel][(i+j+k)%4]);
      }
    }
    // A supply vessel moored alongside the crane runway.
    const x=sign*1185,z=110+sign*58;
    box(x,1,z,62,8,316,red);
    box(x,9,z,62,16,316,black);
    box(x,25,z-116,48,27,38,white);
    box(x,52,z-116,54,6,39,black);
    box(x,58,z-116,55,2,40,white);
    box(x,60,z-116,3,20,3,steel);
    for(let i=0;i<8;i++)box(x,25,z-72+29*i,54,6,25,i%3?steel:red);
  }
}
