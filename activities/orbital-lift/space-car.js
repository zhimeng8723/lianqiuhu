import {SpaceCarDeck} from './space-car-deck.js';
import {s1Guide} from './guide-frame.js';

// The park and the travelling close-up use the same cabin in metres.
// Only the tessellation, materials and treatment of sub-centimetre detail differ.
export const SpaceCar=(()=>{
  function assemble(parts){
    const {panel,shell,oval,rod,part,cabin,bolt,mast,strut,markers,glass,steel,titanium,charcoal,rubber,
    ivory,orange,grey,blue,amber,red,chalk,matt,bronze,shellCore,box,port}=parts;
    const half=Math.PI/2;
    // Continuous dark pressure shell. The passenger row is a real recess so
    // helmets, seat rails and window reveals have parallax in the dolly shot.
    shell(rubber,0,0,-.96,10.35,3.96,1.78);
    shell(steel,0,-.98,.13,10.5,1.94,3.28);
    shell(charcoal,0,1.54,.03,10.31,.90,3.46);
    shell(matt,0,-2.01,0,8.28,.29,2.61);
    for(const s of [-1,1]){
      shell(shellCore,4.65*s,.2,0,1.24,3.38,3.56);
      shell(charcoal,4.93*s,.14,0,.73,3.49,3.58);
      for(let i=0;i<5;i++){
        const x=(i+.5)*.86*s;
        panel(i%3===0?chalk:ivory,x,-.89,1.77,.851,1.69,.15);
        panel(i%3===1?chalk:ivory,x,1.348,1.74,.851,.516,.25);
        // The roof shoulder slopes in towards the radiator deck. Its lower
        // lip laps the header strip instead of disappearing inside the hull.
        panel(steel,x,1.778,1.779,.851,.449,.118,-.265);
        panel(steel,x,-1.8,1.68,.84,.28,.26,-.52);
        shell(i%2?charcoal:matt,x,1.988,0,.835,.097,2.68);
        for(const k of [-1,1]){
          for(let j=0;j<5;j++)part(cabin,bolt,steel,x+(j-2)*.157,k===1?1.535:-.459,k===1?1.868:1.848,.011,.012,.011,half);
          panel(titanium,x+k*.354,2.045,.03,.018,.02,2.68);
        }
      }
      // Finned equipment bays, access panels, manifolds and overhead conduit.
      panel(charcoal,2.19*s,-1.08,1.85,1.77,.92,.08);
      for(let i=0;i<2;i++){
        const x=(1.79+i*.79)*s;
        if(s===1&&i===0){
          for(const [r,z,paint] of [[.36,1.9,steel],[.30,1.94,rubber],[.234,1.98,matt],[.125,2.03,titanium]])
            rod(paint,x,-1.08,z,r,.08,half);
        }else{
          shell(grey,x,-1.08,1.92,.717,.78,.16);
          shell(chalk,x,-1.08,2.01,.583,.363,.067);
          panel(s===1?rubber:orange,x,-.94,2.05,.40,.025,.021);
          for(const sign of [-1,1])panel(titanium,x,-1.08+sign*.24,2.027,.42,.06,.067);
        }
      }
      for(const [x,y] of [[3.87,.58],[.44,-1.2],[3.41,-1.46]]){
        const xx=x*s;
        panel(rubber,xx,y,1.91,.46,.57,.12);
        for(let k=-3;k<=3;k++)panel(matt,xx,y+k*.07,1.982,.43,.027,.06,.28);
      }
      for(const y of [1.41,-1.67]){
        rod(titanium,s*2.09,y,1.89,.044,4,0,half);
        for(let i=0;i<6;i++)panel(matt,s*(.32+.74*i),y,1.918,.06,.16,.114);
      }
      for(const dx of [4.21,4.32]){
        rod(steel,s*dx,.07,1.882,.044,2.77);
        for(const y of [-1,0,1])panel(titanium,s*dx,y,1.89,.14,.14,.14);
      }
      // Low access strip and plugged umbilical ports below the observation windows.
      for(const [u,y] of [[3.83,-.44],[1.05,-1.29]]){
        const x=u*s;
        shell(steel,x,y,1.857,.415,.39,.073);
        shell(rubber,x,y,1.9,.352,.321,.034);
        rod(matt,x,y,1.928,.142,.058,half);
        rod(titanium,x,y,1.967,.102,.037,half);
        rod(charcoal,x,y,1.987,.081,.024,half);
        for(const k of [-1,1])panel(bronze,x+k*.035,y,2.003,.018,.089,.016);
      }
      for(const [u,y] of [[1.85,1.23],[3.83,-1.012],[1.23,-.544]]){
        shell(grey,u*s,y,1.875,.29,.094,.055);
        panel(charcoal,u*s,y,1.904,.183,.052,.011);
      }
      shell(charcoal,s*2.14,-1.827,1.834,3.61,.264,.13,-.38);
      for(let j=0;j<27;j++){
        const u=(.49+j*.127)*s;
        panel(j%7===0?titanium:matt,u,-1.83,1.913,.034,.183,.067,-.38);
      }
      for(const k of [-1,1])panel(steel,s*2.14,-1.83+k*.102,1.919+k*.039,3.5,.028,.042);
      for(const z of [-1,1]){
        rod(steel,s*3,2.09,z*1.21,.035,2.75,0,half);
        shell(rubber,s*5.33,0,z*1.14,2.32,2.1,1.46);
        // Four coaxial traction drives. Each steel ribbon passes through
        // successive bearing races, cooling sleeves and sprung terminal shoes.
        const x=s1Guide.xM*s,zz=z*s1Guide.zM;
        part(mast,strut,charcoal,x,0,zz,s1Guide.radiusM,1680,s1Guide.radiusM);
        part(mast,strut,titanium,x+.085,0,zz,.037,1680,.037);
        for(let j=-5;j<=5;j++){
          part(markers,strut,steel,x,j*36,zz,.127,.64,.127);
          part(markers,strut,amber,x,j*36+.23,zz,.129,.086,.129);
        }
        // A pair of articulated yokes take the load into the pressure shell.
        for(const k of [-1,1]){
          const ax=s*4.71,ay=k*1.23;
          shell(ivory,ax,ay,z*1.785,.70,.67,.48);
          shell(charcoal,ax,ay,z*2.035,.52,.49,.075);
          for(let f=-2;f<=2;f++)panel(grey,ax,ay+.071*f,z*2.086,.385,.035,.067,.35);
          const rz=-s*k*.93;
          rod(titanium,5.04*s,.87*k,z*2.008,.104,1.236,0,rz);
          rod(rubber,4.82*s,.712*k,z*2.008,.143,.279,0,rz);
          rod(steel,5.228*s,1.012*k,z*2.008,.176,.448,0,rz);
          for(const [dx,dy] of [[4.54,.51],[5.54,1.23]]){
            for(const [r,d,color] of [[.251,2.01,steel],[.18,2.095,grey],[.139,2.153,charcoal],[.096,2.18,titanium]])
              rod(color,dx*s,k*dy,z*d,r,.14,half);
          }
        }
        // Braided feeds double back under the two pivot arms. Repeated elbows
        // use the same instanced cylinder batches as the pin joints.
        for(let lane=0;lane<4;lane++){
          const y=-1.515-lane*.092;
          const path=[[4.01,y],[4.21,y],[4.29,y+.04],[4.36,y+.18],[4.45,y+.22],[5.29,y+.22],[5.43,y+.28],[5.57,y+.436]];
          for(let j=1;j<path.length;j++){
            const [a,b]=path[j-1],[u,v]=path[j];
            rod([matt,bronze,steel,rubber][lane],s*(u+a)/2,(b+v)/2,z*2.094,.037,
              Math.hypot(u-a,v-b)+.019,0,Math.atan2(s*(a-u),v-b));
          }
          rod(titanium,s*4.079,y,z*2.094,.055,.148,0,half);
        }
        shell(matt,s*3.964,-1.649,z*1.971,.122,.459,.399);
        for(const u of [4.72,5.139])panel(steel,s*u,-1.442,z*2.105,.065,.416,.118);
        rod(charcoal,x,0,zz,.852,4.202);
        rod(steel,x,0,zz,.878,2.57);
        for(let j=0;j<16;j++){
          const a=Math.PI*j/8,dx=Math.cos(a),dz=Math.sin(a);
          const tile=(paint,r,y,w,h,d)=>part(cabin,box,paint,x+r*dx,y,zz+r*dz,d,h,w,0,-a);
          // Alternating curved shrouds, conduit trays, and bolted inspection lids.
          if(j%4===0){
            tile(charcoal,.889,0,.37,2.59,.108);
            for(let lane=-1;lane<=1;lane++){
              const px=x+dx*.978-dz*lane*.094,pz=zz+dz*.978+dx*lane*.094;
              rod(lane===0?bronze:titanium,px,0,pz,.033,2.64);
              for(const k of [-1,1])rod(steel,px,k*1.15,pz,.046,.20);
            }
            for(let k=-1;k<=1;k++)tile(steel,1.02,k*.71,.36,.067,.048);
          }else{
            tile(j%2?matt:grey,.895,0,.35,2.52,.079);
            for(const k of [-1,1]){
              tile(j%2?grey:chalk,.963,k*.65,.357,1.177,.085);
              tile(titanium,1.012,k*1.189,.33,.04,.038);
              if(j%2===0){
                tile(steel,1.013,k*.82,.244,.29,.035);
                tile(charcoal,1.035,k*.82,.19,.208,.017);
                for(let l=-1;l<=1;l++)tile(matt,1.051,k*.82+l*.061,.17,.023,.042);
                tile(orange,1.01,k*.22,.19,.045,.024);
              }
            }
          }
        }
        for(const k of [-1,1]){
          for(const [y,r,h,paint] of [[1.36,1.01,.19,steel],[1.52,.98,.075,bronze],[1.7,.91,.21,matt],
            [1.9,.98,.10,titanium],[2.06,.84,.19,steel],[2.25,.63,.23,charcoal],
            [2.37,.54,.065,orange],[2.49,.43,.18,steel],[s1Guide.tipY-.045,.28,.09,rubber]]){
            rod(paint,x,y*k,zz,r,h);
          }
          for(let j=0;j<12;j++)part(cabin,bolt,titanium,x+.906*Math.cos(j*Math.PI/6),1.47*k,zz+.906*Math.sin(j*Math.PI/6),.046,.064,.046);
          for(let j=0;j<8;j++){
            const a=Math.PI*j/4,dx=Math.cos(a),dz=Math.sin(a);
            const latch=(color,r,y,w,h,d)=>part(cabin,box,color,x+r*dx,k*y,zz+r*dz,d,h,w,0,-a);
            latch(steel,.93,1.72,.32,.51,.155);
            latch(charcoal,1.019,1.72,.22,.35,.044);
            latch(j%2?titanium:bronze,1.044,1.72,.159,.226,.055);
            latch(grey,.731,2.24,.18,.24,.184);
          }
          panel(amber,x,1.73*k,zz+z*1.085,.26,.064,.041);
          shell(matt,s*5.19,k*1.08,1.71*z,.64,.63,.68);
          rod(titanium,s*5.07,k*.84,z*1.68,.131,1.26,0,-k*s*.61);
          shell(steel,x+s*.89,k*1.1,zz,.41,.49,.46);
          panel(red,x+s*1.1,k*1.1,zz,.018,.053,.22);
        }
        for(const dx of [5.49,5.71])rod(steel,s*dx,0,z*.16,.10,3.13,half);
      }
    }
    // Floor pallet, shock mounts and tie-downs visible in the low tracking shot.
    for(let i=-3;i<=3;i++){
      const x=i*1.02;
      shell(i<1?grey:bronze,x,-2.41,0,1,.64,2.03);
      panel(charcoal,x,-2.42,1.024,.95,.59,.04);
      panel(matt,x,-2.42,1.055,.83,.50,.07);
      panel(steel,x,-2.42,1.12,.055,1.12,.058,0,0,.99);
      panel(steel,x,-2.75,0,.11,.13,2.27);
      for(const y of [-2.19,-2.69])panel(titanium,x,y,1.12,1,.043,.052);
    }

    // Each glazed opening sits in a separate load-bearing frame. The close
    // renderer supplies rounded cut-outs and seats in two rows behind it.
    for(let i=0;i<8;i++){
      const x=(i-3.5)*.819+(i<5?-.23:.23);
      if(port)port(x,i);
      else{
        shell(ivory,x,.54,1.79,.812,1.16,.21);
        shell(titanium,x,.54,1.91,.739,.88,.065);
        shell(charcoal,x,.54,1.95,.67,.803,.045);
        shell(rubber,x,.54,1.979,.607,.735,.021);
        panel(matt,x,.23,1.997,.53,.097,.01);
        panel(steel,x,.83,1.997,.482,.036,.01);
      }
    }
    panel(ivory,.819,.54,1.78,.49,1.16,.226);
    for(let i=-3;i<=3;i++)panel(matt,.819,.58+i*.062,1.903,.29,.033,.061);
    for(const x of [-3.61,3.61])panel(chalk,x,.55,1.762,.46,1.31,.17);
    SpaceCarDeck.assemble(parts);
  }

  // Parked cars share the shell. Only S1 owns its cables and index bands here.
  function exterior({panel,rod,oval},includeGuides=false){
    const cabin=0,mast=1,markers=2,box=0,strut=1,bolt=2;
    function part(parent,geometry,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      if(geometry===bolt || (!includeGuides && parent!==cabin) || (parent===markers && y<0))return;
      if(parent===mast)return rod(color,x,1793.8,z,w,3600);
      if(geometry===box)panel(color,x,y,z,w,h,d,rx,ry,rz);
      else rod(color,x,y,z,w,h,rx,rz);
    }
    assemble({panel,shell:panel,oval,rod,part,cabin,bolt,mast,strut,markers,glass,steel,titanium,charcoal,rubber,
      ivory,orange,grey,blue,amber,red,chalk,matt,bronze,shellCore,box});
  }

  const glass=-1,steel=0x707981,titanium=0xb9c6cf,charcoal=0x29333c,rubber=0x101821,
    ivory=0xe4e2d9,orange=0xde5b12,grey=0x879199,blue=0xb1faff,amber=0xffab45,red=0xff4727,
    chalk=0xbcc0bd,matt=0x545e64,bronze=0xb47f4a,shellCore=0x8d999d;
  const isLamp=color=>color===blue||color===amber||color===red;

  function build(mesh,[cx,cz],height,yaw,{includeGuides=true}={}){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const point=(x,y,z)=>[cx+s*x+c*z,height+y,cz-c*x+s*z];
    const coat=color=>isLamp(color)?7:
      color===steel||color===titanium||color===bronze?28:29;
    function panel(color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      if(color===glass||Math.max(w,h,d)<.05)return;
      if(!rx&&!rz){
        mesh.box(...point(x,y-h/2,z),w,h,d,color,coat(color),yaw-Math.PI/2-ry);
        return;
      }
      // Bevel strips on the shoulders and ties below the pallet.
      const corner=(u,v,q)=>{
        const a=u*Math.cos(rz)-v*Math.sin(rz),b=v*Math.cos(rz)+u*Math.sin(rz);
        return point(x+a,y+b*Math.cos(rx)-q*Math.sin(rx),z+b*Math.sin(rx)+q*Math.cos(rx));
      };
      const p=[-d/2,d/2].flatMap(q=>[-h/2,h/2].flatMap(v=>[-w/2,w/2].map(u=>corner(u,v,q))));
      for(const [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4]])
        mesh.quad(p[a],p[b],p[c],p[d],color,coat(color));
    }
    function rod(color,x,y,z,r,h,rx=0,rz=0){
      const end=t=>point(x-t*Math.sin(rz),y+t*Math.cos(rz)*Math.cos(rx),z+t*Math.cos(rz)*Math.sin(rx));
      mesh.beam(end(-h/2),end(h/2),r,color,r>.4?20:r>.09?12:6,1,coat(color));
    }
    const oval=(color,x,y,z,w,h,d)=>mesh.ellipsoid(...point(x,y,z),w,h,d,color,coat(color),7,4);
    exterior({panel,rod,oval},includeGuides);
  }
  return {assemble,build};
})();
