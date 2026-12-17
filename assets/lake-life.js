"use strict";

// Local +X is the direction of travel. The two wings share the X axis
// with the body so the vertex shader can fold them without opening seams.
const LakeLife=(()=>{
  const {Mesh}=Lake3D,up=[0,1,0];

  function bird(kind){
    const m=new Mesh(),egret=kind==="egret",swift=kind==="swift",brass=kind==="clockwork";
    const white=swift?0x334052:brass?0xe9ab48:0xfff6e2;
    const cover=swift?0x243043:brass?0xa45b26:egret?0xd3e2dd:0x9cb0be;
    const tips=egret?0xabc0c0:brass?0x524032:0x1b263a;
    const length=egret?.41:.29,span=swift?.68:egret?1.03:.93;
    m.ellipsoid(0,0,0,.31,.099,.094,white,0,7,4);
    if(egret){
      m.beam([.12,.015,0],[.23,.15,0],.072,white,5,.76);
      m.beam([.23,.15,0],[length,.13,0],.058,white,5);
    }
    const y=egret?.14:.067;
    m.ellipsoid(length,y,0,.107,.082,.083,white,0,7,4);
    m.beam([length+.078,y,0],[length+(egret?.35:.21),y-.022,0],.038,0xe69d34,5,.12);
    for(const side of [-1,1]){
      m.ellipsoid(length+.043,y+.024,side*.073,.017,.015,.012,tips,0,4,2);
      if(egret)m.beam([-.18,-.04,side*.038],[-.78,-.12,side*.07],.014,tips,4,.68);
      m.tri([0,0,0],[-.52,.06,side*.155],[-.46,.049,0],cover,0,up);
      const p=(x,h,z)=>[x,h,side*z*span],wing=Mesh.birdWing;
      const front=p(.16,0,0),back=p(-.18,0,0),elbow=p(.17,.115,.48),wrist=p(-.128,.09,.53);
      m.quad(front,elbow,wrist,back,white,wing,up);
      m.quad(back,wrist,p(-.24,.062,.48),p(-.27,0,0),cover,wing,up);
      const joint=p(-.035,.068,.77);
      m.tri(elbow,joint,wrist,cover,wing,up);
      const tip=p(-.32,.015,1),second=p(-.36,.022,.895);
      m.tri(joint,tip,wrist,tips,wing,up);
      m.tri(wrist,tip,second,tips,wing,up);
      m.tri(wrist,second,p(-.39,.031,.785),cover,wing,up);
    }
    return new Float32Array(m.data);
  }

  function butterfly(color,edge,neon=false){
    const m=new Mesh(),wing=neon?Mesh.neonWing:Mesh.butterflyWing;
    m.beam([-.09,0,0],[.087,0,0],.012,edge,5,.74,neon?7:0);
    for(const side of [-1,1]){
      const p=(x,z)=>[x,0,side*z],root=p(.012,0);
      const outline=[p(.075,0),p(.17,.156),p(.142,.204),p(-.021,.166),
        p(-.095,.153),p(-.148,.103),p(-.065,0)];
      for(let i=0;i<outline.length-1;i++){
        const a=outline[i],b=outline[i+1];
        const u=p(.8*a[0],Math.abs(a[2])*.82),v=p(.8*b[0],Math.abs(b[2])*.82);
        m.tri(root,u,v,i===3?edge:color,wing,up);
        m.quad(u,a,b,v,edge,wing,up);
      }
      m.beam([.071,0,0],[.139,.045,side*.034],.005,edge,3,.6);
    }
    return new Float32Array(m.data);
  }

  function bee(){
    const m=new Mesh();
    m.box(0,-.12,0,.44,.28,.29,0xfbaa32);
    for(const x of [-.135,-.01])m.box(x,-.123,0,.06,.29,.30,0x493337);
    for(const side of [-1,1]){
      m.box(.226,-.028,side*.092,.016,.083,.047,0x1a2834);
      m.quad([-.15,0,0],[.02,0,0],[.02,.088,side*.38],[-.15,.088,side*.38],0xcafcff,Mesh.butterflyWing,up);
    }
    return new Float32Array(m.data);
  }

  function create(campus,plants=[]){
    const models={
      "lake-egret":bird("egret"),"lake-gull":bird("gull"),
      "lake-swift":bird("swift"),"lake-clockwork":bird("clockwork"),
      "lake-bee":bee(),"lake-blue":butterfly(0x20c7ff,0x222052),
      "lake-gold":butterfly(0xffba32,0x5b2442),
      "lake-neon":butterfly(0x0adeff,0x7729ff,true)
    };
    const pathsByZone={},items=[];
    let nextId=0;
    function route(zone,kind,x,y,z,rx,rz,rate,phase,rise,range,extra=false){
      const model="lake-"+kind;
      const item={model,id:model+"-"+nextId++,position:[x,y,z],yaw:0,noShadow:true};
      const paths=pathsByZone[zone]??=[];
      paths.push({item,x,y,z,rx,rz,rate,phase,rise,range,extra});
    }
    // Stagger the wingbeats and let the outside birds fly a wider arc.
    function flock(zone,kind,center,height,rx,rz,speed,count){
      const [x,z]=campus.mapPoint(center);
      for(let i=0;i<count;i++){
        const delta=(i%2?1:-1)*i*.82;
        route(zone,kind,x,height+i*.58,z,rx+delta,rz+delta,speed/rx,.52-i*4.25/rx,1.25,155,i>=3);
      }
    }
    flock("B","egret",[1285,675],6.45,15,10,5.4,4);
    flock("H","gull",[1173,646],7.7,21,8.8,7.8,5);
    flock("G","swift",[834,467],44,33,24,11,5);
    flock("F","clockwork",[295,453],19,10,5,4.6,3);

    // Select real flower clumps, including the small beds beside the station.
    let flowers=0;
    for(const {kind,pose} of plants){
      if(kind!=="poppy" && kind!=="daisy")continue;
      if(flowers++%4)continue;
      const [x,y,z]=pose;
      route("A",flowers%8===1?"blue":"gold",x,y+1.52,z,1.38,.86,1.1+.27*Math.sin(flowers),flowers*2.4,.41,23,flowers%8!==1);
    }
    function garden(zone,kind,center,count,spacing,radius,height){
      for(let i=0;i<count;i++){
        const [x,z]=campus.mapPoint([center[0]+i*spacing,center[1]]);
        const floor=campus.surface(x,z)??campus.ground(x,z);
        route(zone,kind,x,floor+height+(i%3)*.34,z,radius,radius*.76,
          .67+.14*Math.cos(i),i*2.4,.6,radius>3?57:29,i%2===1);
      }
    }
    garden("D","gold",[656,758],17,7.5,2.34,1.54);
    garden("E","bee",[349,729],5,4.2,1.85,1.72);
    garden("C","neon",[978,758],6,0,5.65,3.25);

    // Reuse poses. Absolute time makes re-entry and camera cuts independent
    // of frame rate, without timers or simulation steps in unloaded regions.
    return {models,at(timeS,camera,tier,zone=LakeRender.motionDistrict(camera)){
      items.length=0;
      const paths=pathsByZone[zone];
      if(!paths)return items;
      const [ex,ey,ez]=camera.eye,low=tier.reflection===0;
      for(const path of paths){
        if(low && path.extra)continue;
        const {item,x,y,z,rx,rz,rate,phase,rise,range}=path;
        const radius=Math.min(camera.far??Infinity,low?range*.8:range)+Math.max(rx,rz);
        if((x-ex)**2+(y-ey)**2+(z-ez)**2>radius*radius)continue;
        const theta=timeS*rate+phase,c=Math.cos(theta),s=Math.sin(theta);
        item.position[0]=x+rx*c;
        item.position[1]=y+rise*(.76*Math.sin(theta*1.83)+.24*Math.cos(phase+timeS*3.1));
        item.position[2]=z+rz*s;
        item.yaw=Math.atan2(rz*c,-rx*s);
        items.push(item);
      }
      return items;
    }};
  }
  return {create};
})();
