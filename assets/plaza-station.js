"use strict";

// Local axes: x runs from the entrance footbridge to the square, z along the train.
const PlazaStation = {
  create({bounds:[west,north,east,south]}, mapPoint, ground) {
    const midZ=(north+south)/2, width=south-north, mx=x=>mapPoint([x,447])[0];
    const railX=mx(158), base=ground(railX,midZ)+.16, rise=4.25;
    const trackY=base+rise, deck=trackY+.78, edge=railX+1.76;
    const foot=mx(164), head=mx(175);
    const halfStair=2.85, steps=30;
    const brick=0x985547, ivory=0xe9dfcd, iron=0x3b3636, brass=0xae8757;
    const bays=[[-.372,.145],[-.193,.058],[0,.228],[.193,.058],[.372,.145]];
    const columns=[north+4.8,south-4.8].map(z=>[foot+1.1,z]);
    for (const z of [north+.42,south-.42]) {
      for (const x of [railX-3.4,railX+3.4,head]) columns.push([x,z]);
    }
    const stairY=(i)=>base+(deck-base)*i/steps;

    function blocks(x,z,margin) {
      if (columns.some(([a,b])=>Math.abs(x-a)<.47+margin && Math.abs(z-b)<.47+margin)) return true;
      if (Math.min(Math.abs(x-west),Math.abs(x-east))>.43+margin) return false;
      return !bays.some(([c,w])=>Math.abs(z-midZ-c*width)<w*width/2-margin);
    }

    function surface(x,z,fromHeight) {
      if (x<west || x>east || z<north || z>south) return undefined;
      const side=Math.abs(z-midZ);
      if (side<=halfStair && x>=foot && x<head) {
        return stairY(Math.floor((x-foot)/(head-foot)*steps));
      }
      if (x<head && (fromHeight<deck-1 || (fromHeight===undefined && side<=halfStair && x<foot))) return base;
      if (x<edge && x>railX-1.76) return fromHeight===undefined ? base : null;
      return deck;
    }

    function build(mesh) {
      function slab(x1,x2,z1,z2,y,h,color,material=3) {
        mesh.box((x1+x2)/2,y,(z1+z2)/2,x2-x1,h,z2-z1,color,material);
      }
      function railing(a,b,height=.91) {
        const top=p=>[p[0],p[1]+height,p[2]];
        mesh.beam(top(a),top(b),.054,iron,6);
        const count=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.43);
        for (let i=0;i<=count;i++) {
          const p=a.map((n,k)=>n+(b[k]-n)*i/count);
          mesh.beam(p,top(p),.025,iron,4);
        }
      }
      const ceiling=deck+5.1, cornice=ceiling+3.25;
      // A through-opening with a stone lining, a brick spandrel and a recessed soffit.
      function arch(point,center,radius,spring,height,cap,bottom) {
        const rim=(a,r,h,d)=>point(center-r*Math.cos(a),spring+h*Math.sin(a),d);
        for (let i=0;i<14;i++) {
          const a=Math.PI*i/14,b=Math.PI*(i+1)/14;
          for (const d of [0,-.62]) {
            const p=rim(a,radius,height,d), q=rim(b,radius,height,d);
            mesh.quad(p,q,[q[0],cap,q[2]],[p[0],cap,p[2]],brick,9);
            mesh.quad(rim(a,radius,height,d),rim(b,radius,height,d),
              rim(b,radius+.20,height+.22,d+.025),rim(a,radius+.20,height+.22,d+.025),ivory,3);
          }
          mesh.quad(rim(a,radius,height,0),rim(b,radius,height,0),
            rim(b,radius,height,-.62),rim(a,radius,height,-.62),ivory,3);
        }
        for (const s of [-1,1]) {
          const u=center+s*radius, p=point(u,bottom,-.31);
          mesh.box(p[0],bottom,p[2],.66,spring-bottom,.19,ivory,3);
        }
      }
      for (const side of [-1,1]) {
        const x=side<0 ? west : east;
        const sill=side<0 ? base : deck;
        const point=(z,y,d)=>[x+side*d,y,z];
        let previous=north;
        for (const [c,w] of bays) {
          const z=midZ+c*width,r=w*width/2;
          slab(x-.32,x+.32,previous,z-r,sill,ceiling-sill,brick,9);
          const small=w<.1, spring=ceiling-r-(small ? 1.38 : .73);
          arch(point,z,r,spring,r,ceiling,sill);
          if (small && side<0) {
            arch(point,z,r,deck-1.58,r,deck,base);
            slab(x-.39,x+.39,z-r-.10,z+r+.10,deck-.08,.16,ivory);
          }
          previous=z+r;
        }
        slab(x-.32,x+.32,previous,south,sill,ceiling-sill,brick,9);
        slab(x-.32,x+.32,north,south,ceiling,cornice-ceiling,brick,9);
        for (const [center,count] of [[-.36,4],[0,7],[.36,4]]) {
          for (let i=0;i<count;i++) {
            const z=midZ+center*width+(i-(count-1)/2)*1.72;
            const pane=point(z,ceiling+.44,.35);
            mesh.box(pane[0],pane[1],z,.055,1.98,1.32,0x465866,8);
            // The glazed opening is cut to an arch by the brick above it.
            const front=(u,y,d)=>point(u,y,d+.41);
            arch(front,z,.66,ceiling+1.75,.67,cornice-.20,ceiling+.44);
          }
          const span=((count-1)*1.72+1.54)/2;
          slab(x-.46,x+.46,midZ+center*width-span,midZ+center*width+span,ceiling+.31,.14,ivory);
        }
        for (const factor of [-.23,.23]) {
          const z=midZ+factor*width;
          slab(x-.48,x+.48,z-.23,z+.23,base,cornice-base,brick,9);
        }
        slab(x-.40,x+.40,midZ-.25,midZ+.25,ceiling-.83,.61,ivory);
      }
      for (const z of [north,south]) {
        // Large end portals frame the train as it enters the platform hall.
        slab(west,east,z-.30,z+.30,ceiling-.25,cornice-ceiling+.25,brick,9);
        const bays=[west+.42,railX-3.4,railX+3.4,head,east-.42];
        for (let i=1;i<bays.length;i++) {
          const left=bays[i-1]+.42,right=bays[i]-.42;
          const crown=(t,d)=>[left+(right-left)*(1-Math.cos(t))/2,
            ceiling-1.78+1.42*Math.sin(t),z+d];
          for (let j=0;j<12;j++) {
            const a=Math.PI*j/12,b=Math.PI*(j+1)/12;
            for (const d of [-.30,.30]) {
              const p=crown(a,d),q=crown(b,d);
              mesh.quad(p,q,[q[0],ceiling,q[2]],[p[0],ceiling,p[2]],ivory,3);
            }
            mesh.quad(crown(a,-.30),crown(b,-.30),crown(b,.30),crown(a,.30),ivory,3);
          }
        }
      }
      slab(west-.55,east+.55,north-.55,south+.55,cornice,.25,ivory);
      slab(west-.82,east+.82,north-.82,south+.82,cornice+.25,.30,0x594c46);
      slab(west+.4,east-.4,north+.4,south-.4,cornice+.55,.09,0x768053,1);
      slab(west,east,north,south,ceiling,.21,ivory);
      slab(west,east,north,south,base-.12,.12,0xcbbfae,6);
      // Landing and platform surround the open stairwell. The rail bed has its own deck.
      for (const [l,r,a,b] of [[west,railX-1.76,north,south],[edge,foot,north,south],
        [foot,head,north,midZ-halfStair],[foot,head,midZ+halfStair,south],[head,east,north,south]]) {
        slab(l,r,a,b,deck-.55,.55,ivory,6);
      }
      slab(edge+.15,edge+.34,north,south,deck,.024,0xb99860);
      // Dark stone borders in the west vestibule and around the upper landing.
      for (const dz of [-halfStair-.4,halfStair+.4]) {
        slab(west+.35,foot,midZ+dz-.07,midZ+dz+.07,base,.015,iron);
        slab(foot,east-.35,midZ+dz-.07,midZ+dz+.07,deck,.015,iron);
      }
      for (const z of [north+.7,south-.7]) slab(edge+.48,east-.5,z,z+.085,deck,.022,iron);
      for (const [x,z] of columns) {
        mesh.box(x,base,z,.90,ceiling-base,.90,ivory,3);
        mesh.box(x,deck,z,1.00,.23,1.00,iron,3);
        mesh.box(x,ceiling-.55,z,1.30,.55,1.30,ivory,3);
      }
      for (let i=0;i<steps;i++) {
        const l=foot+(head-foot)*i/steps,r=foot+(head-foot)*(i+1)/steps;
        slab(l,r,midZ-halfStair,midZ+1.32,base-.02,stairY(i)-base+.02,ivory);
        slab(l,r,midZ+1.32,midZ+halfStair,base-.02,stairY(i)-base+.02,0x5a5d5a);
      }
      for (const dz of [-halfStair,1.32,halfStair])
        railing([foot,base,midZ+dz],[head,deck,midZ+dz]);
      for (const dz of [1.32,halfStair]) {
        const side=(x,y)=>[x,y,midZ+dz];
        mesh.quad(side(foot,base),side(foot,base+.79),side(head,deck+.79),side(head,deck),0x938879,3);
        mesh.beam(side(foot,base+.87),side(head,deck+.87),.064,brass,6);
      }
      for (const dz of [-halfStair,halfStair])
        railing([foot,deck,midZ+dz],[head,deck,midZ+dz]);
      railing([foot,deck,midZ-halfStair],[foot,deck,midZ+halfStair]);
      railing([west+.74,deck,north],[west+.74,deck,south]);

      // Stained-glass ceiling above the stair, with amber borders and a teal inlay.
      const lampLeft=foot-1.4,lampRight=head+.9,halfLight=3.6;
      slab(lampLeft-.18,lampRight+.18,midZ-halfLight-.18,midZ+halfLight+.18,ceiling-.16,.14,iron);
      for (let i=0;i<10;i++) for (let j=0;j<6;j++) {
        const x=lampLeft+(lampRight-lampLeft)*i/10,z=midZ-halfLight+j*halfLight/3;
        const border=i===0 || i===9 || j===0 || j===5;
        slab(x+.045,x+(lampRight-lampLeft)/10-.045,z+.045,z+halfLight/3-.045,
          ceiling-.19,.04,border ? 0xe8b459 : 0xffe8b3,7);
        if (border) mesh.box(x+(lampRight-lampLeft)/20,ceiling-.21,z+halfLight/6,.21,.03,.21,0x5a997f,7,.785);
      }
      // Black suspended station board, as seen from both the train and footbridge.
      const signX=west+.85,signY=deck+2.90;
      mesh.box(signX,signY,midZ,.13,.74,3.65,0x262e38,3);
      const glyphs=[
        [[[0,1],[0,0],[.8,0]],[[0,.47],[.65,.47]]],
        [[[.12,.07],[.94,.07]],[[.12,.07],[.12,.94],[.96,.94]],[[.30,.25],[.78,.78]],[[.78,.25],[.28,.77]]],
        [[[.48,.02],[.60,.18]],[[.11,.28],[.96,.28]],[[.19,.28],[.15,.69],[.02,.94]]],
        [[[.18,.13],[.18,.82]],[[.01,.42],[.36,.42]],[[.02,.87],[.35,.73]],[[.42,.14],[.85,.14],[.47,.46],[.94,.46],[.85,.92],[.68,.92]],[[.63,.48],[.38,.84]],[[.80,.50],[.57,.90]]],
        [[[.20,.08],[.24,.20]],[[.03,.30],[.44,.30]],[[.10,.39],[.16,.66]],[[.37,.37],[.27,.73]],[[.02,.80],[.45,.69]],[[.63,.06],[.63,.51]],[[.63,.25],[.95,.25]],[[.51,.51],[.93,.51],[.93,.93],[.51,.93],[.51,.51]]]
      ];
      for (const side of [-1,1]) glyphs.forEach((strokes,j)=>{
        const at=([u,v])=>[signX+side*.085,signY+.59-v*.45,midZ-side*((j-2)*.60+(u-.5)*.48)];
        for (const line of strokes) for (let i=1;i<line.length;i++) mesh.beam(at(line[i-1]),at(line[i]),.021,ivory,4);
      });
      for (const dz of [-1.55,1.55]) mesh.beam([signX,signY+.74,midZ+dz],[signX,ceiling,midZ+dz],.035,brass,4);
      for (const z of [north+3.1,south-3.1]) {
        const x=foot+.3;
        mesh.beam([x,ceiling,z],[x,deck+3.04,z],.045,iron,4);
        mesh.box(x,deck+2.20,z,1.45,.84,.14,iron,3);
        for (const s of [-1,1]) mesh.box(x,deck+2.27,z+s*.08,1.30,.69,.025,0x68bcc5,7);
        for (const dz of [-2,0,2]) mesh.box(edge+.72,deck,z+dz,.10,.85,.10,iron,3);
        mesh.box(edge+.72,deck+.76,z,.06,.085,4,0x9d3b40);
      }

      // The west forecourt has two curved planting strips and banks of parked yellow scooters.
      const forecourt=base+.018;
      slab(mx(124),west,north-1.8,south+1.8,forecourt-.09,.09,0xd5c6ad,6);
      for (const s of [-1,1]) {
        const curve=(i,r,y)=>[mx(124)+Math.sin(i*Math.PI/24)*r,y,midZ+s*(width*.65-Math.cos(i*Math.PI/24)*r)];
        for (const r of [7.1,8.2]) for (let i=0;i<12;i++) {
          for (const [l,h,color] of [[r,r+.70,0x879057],[r+.70,r+.83,ivory]]) {
            mesh.quad(curve(i,l,forecourt+.045),curve(i+1,l,forecourt+.045),
              curve(i+1,h,forecourt+.045),curve(i,h,forecourt+.045),color,3,[0,1,0]);
          }
        }
        for (let i=0;i<16;i++) {
          const byWall=i<9, x=byWall ? west-1.5 : mx(127)+(i-9)*.77;
          const z=midZ+s*(byWall ? 6+i*.90 : 8.8+(i-9)*.19);
          const dx=byWall ? 1 : .25,dz=byWall ? 0 : s*.968;
          const point=(u,y,v=0)=>[x+dx*u-dz*v,forecourt+y,z+dz*u+dx*v];
          for (const axle of [-.53,.52]) mesh.beam(point(axle,.23,-.09),point(axle,.23,.09),.21,iron,8);
          mesh.beam(point(-.50,.40),point(.22,.32),.14,0xe9b52e,6);
          mesh.beam(point(.22,.32),point(.50,.87),.14,0xefbc33,6);
          mesh.beam(point(.50,.87),point(.42,1.08),.041,brass,5);
          mesh.beam(point(.42,1.08,-.25),point(.42,1.08,.25),.042,iron,5);
          mesh.box(x-dx*.37,forecourt+.64,z-dz*.37,.49,.13,.30,0x534d48,3,Math.atan2(dz,dx));
          mesh.beam(point(-.35,.41),point(-.35,.64),.074,0xb5aaa0,5);
        }
      }
    }
    return {build,blocks,surface,trackY,deck};
  }
};
