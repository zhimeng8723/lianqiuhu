"use strict";

// The C station film follows the entrance from the upper street doors down to the train.
// Dimensions are fitted to the train and neighboring footprints in the game.
const StationHalls=(()=>{
  // Rows of the bilingual station lettering. Render the same sign on both graphics backends.
  const letters={
    "B": [19,0,0,0,0,0,0,0,4088,16376,32760,30776,28728,28728,28728,14392,15416,4088,16376,32760,61496,57400,57400,57400,57400,61496,32760,16376,4088,0,0,0,0],
    "水": [29,0,0,0,0,0,24576,24576,24576,24576,8413184,29417472,31514624,15853566,7464958,4056832,2089728,1008512,483712,942528,942528,1859808,3694688,7889008,15753272,31481884,62939166,125853710,117465094,33583104,32640,16256,0],
    "镇": [29,0,0,0,0,0,393264,393264,134216760,134216728,394232,394236,33552398,33552390,25180167,25180670,33552892,33552432,25180208,33552432,33552432,25181182,33553406,33552432,25180208,25180208,268434992,268435248,2146800,15786480,62945400,117448208,100664320],
    "C": [20,0,0,0,0,0,65024,131008,131040,65776,120,56,28,28,28,14,14,14,14,28,28,60,56,65784,131056,131008,32512,0,0,0,0,0,0],
    "D": [22,0,0,0,0,0,8184,32760,65080,254008,229432,458808,458808,917560,917560,917560,917560,917560,917560,917560,458808,458808,229432,122936,65080,32760,4088,0,0,0,0,0,0],
    "E": [16,0,0,0,0,0,16376,16376,56,56,56,56,56,56,56,8184,8184,56,56,56,56,56,56,56,56,16376,16376,0,0,0,0,0,0],
    "S": [17,0,0,0,0,0,8128,16368,16376,8252,28,28,28,60,120,504,2016,4032,7936,15360,30720,28672,28672,14340,16252,8188,2040,0,0,0,0,0,0],
    "Z": [18,0,0,0,0,0,131070,65534,61440,28672,14336,15360,7168,3584,3840,1792,896,448,448,224,112,112,56,28,28,131070,131071,0,0,0,0,0,0],
    "a": [16,0,0,0,0,0,0,0,0,0,0,0,2016,4088,7736,7176,6144,7936,8176,6652,6172,6158,7182,7182,7964,7164,6384,0,0,0,0,0,0],
    "e": [17,0,0,0,0,0,0,0,0,0,0,0,1984,8176,15480,14364,12316,28684,32766,32766,14,14,28,8220,14456,8176,2016,0,0,0,0,0,0],
    "i": [8,0,0,0,0,24,28,28,0,0,0,0,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,0,0,0,0,0,0],
    "l": [8,0,0,0,0,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,0,0,0,0,0,0],
    "n": [18,0,0,0,0,0,0,0,0,0,0,0,7964,16348,31996,28732,28732,28700,28700,28700,28700,28700,28700,28700,28700,28700,28700,0,0,0,0,0,0],
    "o": [19,0,0,0,0,0,0,0,0,0,0,0,4032,16368,30840,61500,57372,57356,49166,49166,49166,57356,57372,28732,30840,16368,4032,0,0,0,0,0,0],
    "r": [12,0,0,0,0,0,0,0,0,0,0,0,924,2012,2044,60,60,28,28,28,28,28,28,28,28,28,28,0,0,0,0,0,0],
    "t": [11,0,0,0,0,0,0,0,48,56,56,56,1022,1022,56,56,56,56,56,56,56,56,56,56,632,1008,480,0,0,0,0,0,0],
    "中": [29,0,0,0,0,24576,24576,24576,24576,24576,67108860,67108860,50356252,50356252,50356252,50356252,50356252,50356252,50356252,67108860,67108860,50356252,50356252,24576,24576,24576,24576,24576,24576,24576,24576,0,0],
    "区": [29,0,0,0,0,0,67108856,67108856,24,2097432,7340952,3671832,1842712,1850392,948248,520216,253976,245784,516120,1011736,1980440,3939864,7868184,15730584,14681048,4194456,24,134217720,134217720,0,0,0,0],
    "央": [29,0,0,0,0,24576,24576,24576,24576,24576,16777200,16777200,12607536,12607536,12607536,12607536,12607536,12607536,12607536,134217726,134217726,61440,129024,105472,462336,984832,3933152,33030648,132120638,50331660,0,0,0],
    "彩": [29,0,0,0,0,16842496,58785790,29361150,14696576,7922052,3957132,1012492,50836248,50412312,58724376,31457664,15729024,3702782,1998846,983424,33685952,117442016,117444592,62930352,31488408,7365004,3948934,2032006,508288,254336,16768,0,0],
    "春": [29,0,0,24576,24576,24576,67108860,67108860,12288,12288,16777200,16777200,7168,3072,67108860,67108860,787328,3670464,8388592,67108860,129499614,104333766,4194240,4194240,3670464,3670464,3670464,4194240,4194240,3670464,0,0,0],
    "桥": [29,0,0,0,96,32505952,67106912,4192352,393312,394238,394238,458864,134216816,134216944,1671664,3785720,7398008,14708844,62930028,125857382,106980966,6316135,6316130,6316130,6316128,6316128,6303840,6305888,6298720,6295136,6292576,0,0],
    "站": [29,0,0,786480,786544,786528,786656,786496,786432,268177406,268177406,786432,786432,787980,787980,787980,788252,67101464,67101464,50357016,50357144,50356664,50356656,50356608,50359744,50360256,50357244,67100798,67100678,50356224,50356224,0,0],
    "笋": [29,0,0,0,458976,196704,134201328,134201336,1163672,3719580,3203982,7369478,2105858,16777208,16777208,12586496,12586496,268435454,134217726,12586496,12586496,12586496,12584448,16777212,16777212,12584704,896,448,248,62,12,0,0],
    "虹": [29,0,0,0,192,192,134209728,134209728,1573056,1576958,1576958,1576134,1576134,1576134,1576134,1576134,1576134,1576958,1576958,1573062,1573056,1574080,1576128,1576128,1576128,1581048,1581055,134215710,134211584,0,0,0,0],
  };
  function lettering(mesh,text,height,point,color) {
    const scale=height/32, width=c=>c===" " ? 9 : letters[c][0];
    let left=-text.split("").reduce((sum,c)=>sum+width(c),0)*scale/2;
    for(const c of text) {
      if(c!==" ") {
        const [w,...rows]=letters[c];
        rows.forEach((bits,row)=>{
          for(let x=0;x<w;) {
            if(!(bits & (1<<x))) { x++; continue; }
            const start=x++;
            while(x<w && (bits & (1<<x))) x++;
            const a=left+start*scale,b=left+x*scale,y=height-row*scale;
            mesh.quad(point(a,y),point(b,y),point(b,y-scale),point(a,y-scale),color,7);
          }
        });
      }
      left+=width(c)*scale;
    }
  }

  // The circled doorway lies on the long face of the existing northwest wing.
  // t follows the facade and s increases outwards, toward the fountain street.
  function streetEntrance(origin,a,b,upper,ground) {
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const tx=(a[0]-b[0])/length,tz=(a[1]-b[1])/length;
    const point=(t,s,h=0)=>[origin[0]+tx*t-tz*s,upper+h,origin[1]+tz*t+tx*s];
    const local=(x,z)=>[(x-origin[0])*tx+(z-origin[1])*tz,(z-origin[1])*tx-(x-origin[0])*tz];
    const apronLength=14, half=3.85;
    const apron=(t,s)=>{
      const [x,,z]=point(t,apronLength);
      const f=Math.min(1,Math.max(0,s/apronLength));
      return upper+(ground(x,z)+.10-upper)*f;
    };
    function floor(x,z) {
      const [t,s]=local(x,z);
      if(Math.abs(t)>half || s<0 || s>apronLength) return undefined;
      if(Math.abs(s)<.22 && Math.abs(t)>1.98) return null;
      return apron(t,s);
    }
    function blocks(x,z,margin) {
      const [t,s]=local(x,z);
      if(Math.abs(t)>half-margin) return true;
      return Math.abs(s)<margin+.17 && Math.abs(t)>2.04-margin;
    }
    function build(mesh) {
      const yaw=Math.atan2(tz,tx),copper=0xc77e48;
      const box=(t,s,h,w,d,height,color,mat=0)=>{
        const [x,y,z]=point(t,s,h);
        mesh.box(x,y,z,w,height,d,color,mat,yaw);
      };
      const paved=(t,s)=>{const p=point(t,s);p[1]=apron(t,s)+.035;return p;};
      for(let i=0;i<7;i++) {
        const s=apronLength*i/7, next=apronLength*(i+1)/7;
        mesh.quad(paved(-half,s),paved(-half,next),paved(half,next),paved(half,s),0xc7bcaa,6,[0,1,0]);
        for(const t of [-half,half]) {
          const a=paved(t,s),b=paved(t,next);
          mesh.quad(a,b,[b[0],ground(b[0],b[2])-.1,b[2]],[a[0],ground(a[0],a[2])-.1,a[2]],0xb9aa97);
        }
      }
      for(const sign of [-1,1]) {
        box(sign*2.91,0,0,1.78,.16,2.86,0x435354,24);
        for(const t of [2.06,2.92,3.80]) box(sign*t,.11,0,.09,.15,2.98,copper);
        // Open sliding leaves stack against the fixed sidelights.
        box(sign*2.88,.19,.05,1.60,.05,2.72,0x394547,24);
        for(const t of [2.08,3.68]) box(sign*t,.23,.04,.055,.065,2.76,copper);
        box(sign*2.88,.23,.04,1.66,.065,.065,copper);
        box(sign*2.88,.23,1.10,1.60,.022,.035,0xddd9c9);
      }
      box(0,.13,.018,half*2,.26,.025,0x978e80,14);
      box(0,.08,2.86,half*2,.20,.13,copper);
      box(0,.03,2.99,half*2,.17,.46,0x62737a,8);
      for(const t of [-3.79,-1.92,0,1.92,3.79]) box(t,.15,2.99,.08,.10,.47,copper);
      box(0,.82,3.46,half*2+.70,2.14,.18,0x80573f);
      box(0,1.87,3.50,half*2+.70,.07,.13,copper);
      for(const t of [-2.9,-.97,.97,2.9]) box(t,.83,3.44,.030,2.06,.025,0x493f38);
    }
    return {point,local,floor,blocks,build,half,origin,yaw:Math.atan2(tz,tx)};
  }

  function central(left,right,level,point,door,platformBack) {
    const mid=(left+right)/2,upper=level+3.9,roof=8.5;
    const bottom=10.6,top=18.4,steps=24;
    const clamp=v=>Math.max(0,Math.min(1,v));
    const fraction=s=>clamp((s-bottom)/(top-bottom));
    const tread=s=>level+(upper-level)*Math.min(steps,Math.floor(fraction(s)*steps+1e-8))/steps;
    const datum=point(mid,0,0)[1];
    function contains(t,s,m) {
      return t>=left-m && t<=right+m && s>=-3.65-m && s<=door+m;
    }
    function floor(t,s) {
      if(t<left || t>right || s<platformBack || s>door) return undefined;
      const u=Math.abs(t-mid);
      // The sliding entrance and stair dividers have real openings.
      if((s<door-.1 && (t<left+.3 || t>right-.3)) ||
         (Math.abs(s-(bottom-.35))<.43 && Math.abs(u-3.64)<.40) ||
         (Math.abs(s-door)<.15 && u>2.06) ||
         (s>bottom+.25 && s<top-.08 && (Math.abs(u-2.02)<.16 || Math.abs(u-3.79)<.12))) return null;
      if(s>=bottom && u>3.79) return datum+upper;
      if(s>=top) return datum+upper;
      return datum+(u<2.02 ? tread(s) : level+(upper-level)*fraction(s));
    }
    function belt(t,s) {
      const u=t-mid;
      if(Math.abs(u)<2.23 || Math.abs(u)>3.55 || s<bottom-.22 || s>top+.22) return 0;
      return u<0 ? -1.15 : 1.15;
    }
    function build(mesh,{box,skin,rail}) {
      const ivory=0xe5dbcd,brass=0xb18a55,black=0x272c34;
      const slab=(a,b,s,v,h,d,color,mat=0)=>box((a+b)/2,(s+v)/2,h,v-s,d,b-a,color,mat);
      const tile=(a,b,s,v,h,color)=>skin([a,s,h],[a,v,h],[b,v,h],[b,s,h],color,26,[0,1,0]);
      const face=(t,a,b,y,h,color)=>skin([t,a,y],[t,b,y],[t,b,h],[t,a,h],color);
      slab(left,right,-3.65,door,roof,.38,0xb4aaa2);
      slab(left+.48,right-.48,-3.2,door-.4,roof-.13,.13,ivory);
      for(const t of [left+.68,right-.68]) {
        box(t,(door-3.2)/2,roof-.22,door+3.2,.09,.17,0xb4a89a);
        box(t,(door-3.2)/2,roof-.235,door+3.2,.018,.048,0xffeed2,7);
      }
      // Keep the lower trackside bays open to the planted waterfront; a deep band
      // separates these openings from the row of high windows above the train.
      for(const t of [left,mid-3.64,mid+3.64,right]) {
        for(const s of [-3.65,bottom-.35]) {
          box(t,s,0,.78,roof,.76,ivory,0);
          box(t,s,0,.81,2.16,.79,0xe9e6db,16);
          box(t,s,2.16,.80,roof-2.47,.50,0xb9ae9c,0);
        }
      }
      slab(left,right,-3.8,-3.48,4.72,1.56,ivory);
      slab(left,right,-3.8,-3.48,roof-.68,.68,ivory);
      for(let t=left+1.5;t<right;t+=2.8) box(t,-3.65,6.28,.28,roof-.68-6.28,.28,0xc1b29c);
      slab(left+.22,right-.22,-5.95,-4.05,.04,.22,0x817b68);
      slab(left+.35,right-.35,-5.8,-4.20,.26,.06,0x60794c);
      for(const [t,height] of [[left+1.55,1.65],[mid+.65,3.05],[right-1.05,1.38]]) {
        if(mesh.onTree) { mesh.onTree(...point(t,-5,.30),height); continue; }
        const [tx,,tz]=point(t,-5,.30),endTree=mesh.beginTree?.(tx,tz);
        rail([t,-5,.30],[t+.10,-5,height],.086,0x675644);
        for(const [u,h,r] of [[-.28,.32,.32],[.27,.46,.27],[-.23,.64,.28],[.22,.76,.23],[.03,.96,.22]]) {
          const tip=t+u*height;
          rail([t+.06,-5,height*(h-.13)],[tip,-5,height*h],.042,0x675644);
          const [x,y,z]=point(tip,-5,h*height);
          mesh.ellipsoid(x,y,z,r*height,.13*height,r*height*.82,0x456645,5,12,6);
        }
        endTree?.();
      }
      for(const t of [left,right]) {
        face(t,bottom+.25,door,level,roof,0xcbbda9);
        face(t,-3.65,bottom-.35,roof-1,roof,ivory);
        const inner=t===left ? t+.12 : t-.12;
        for(const s of [top+.48,(top+door)*.5,door-.48]) {
          box(inner,s,upper,.50,roof-upper,.26,ivory);
          box(inner,s,upper,.52,1.02,.28,0xd3c8b7,16);
        }
      }
      // A solid landing at each end and a central stone flight flanked by escalators.
      slab(left,right,platformBack,bottom,0,level,ivory);
      slab(left,right,top,door,0,upper,ivory);
      const rise=(upper-level)/steps,run=(top-bottom)/steps;
      for(let i=0;i<steps;i++) {
        const s=bottom+i*run,h=level+i*rise;
        for(const [a,b,metal] of [[mid-3.65,mid-2.08,true],[mid-1.96,mid+1.96,false],[mid+2.08,mid+3.65,true]]) {
          slab(a,b,s,s+run,0,h,metal ? 0x737977 : 0xccbfa9,metal ? 14 : 0);
          slab(a,b,s,s+.036,h,.009,metal ? 0xd2ae62 : 0x948875);
        }
      }
      for(const t of [mid-3.78,mid-2.02,mid+2.02,mid+3.78]) {
        const h=s=>level+(upper-level)*fraction(s);
        const path=[bottom-.48,bottom,top,top+.56];
        for(let i=1;i<path.length;i++) {
          const a=path[i-1],b=path[i];
          skin([t,a,h(a)],[t,b,h(b)],[t,b,h(b)+.26],[t,a,h(a)+.26],0x938d83,14);
          // The stone stair cheeks rise alongside the black escalator handrails.
          if(Math.abs(t-mid)<2.1) {
            skin([t,a,h(a)+.26],[t,b,h(b)+.26],[t,b,h(b)+.80],[t,a,h(a)+.80],ivory,0);
          }
          rail([t,a,h(a)+.94],[t,b,h(b)+.94],.065,black);
          rail([t,a,h(a)+.28],[t,b,h(b)+.28],.046,0xa4b5b5,14);
          rail([t,a,h(a)+.28],[t,a,h(a)+.94],.026,0xafc1bd,14);
        }
      }
      // Raised galleries alongside the stairwell, with glass-edge channels.
      for(const [a,b] of [[left,mid-3.86],[mid+3.86,right]]) {
        slab(a,b,bottom,top,0,upper,ivory);
        const t=a===left ? b : a;
        rail([t,bottom,upper+1],[t,top,upper+1],.043,brass);
        for(let s=bottom;s<=top;s+=1.5) rail([t,s,upper],[t,s,upper+1],.028,brass);
        rail([a,bottom,upper+1],[b,bottom,upper+1],.043,brass);
      }
      for(const [a,b,s,v,h] of [[left+.12,right-.12,top,door,upper],[left+.2,right-.2,2.32,bottom,level]]) {
        tile(a,b,s,v,h+.021,0xe6dcca);
        for(const z of [s+.12,v-.24]) tile(a+.12,b-.12,z,z+.12,h+.036,0x756d63);
        for(const t of [a+.12,b-.24]) tile(t,t+.12,s+.24,v-.24,h+.036,0x756d63);
        const stride=1.16;
        const inset=h===level ? 2.8 : .43;
        for(let i=0;a+inset+(i+1)*stride<b-inset+.43;i++) for(let j=0;s+inset+(j+1)*stride<v;j++) {
          const t=a+inset+i*stride,z=s+inset+j*stride,along=(i+j)%2===0;
          const x=t+(along ? .08 : .43),y=z+(along ? .43 : .08);
          tile(x,x+(along ? 1 : .30),y,y+(along ? .30 : 1),h+.036,0x83796a);
        }
      }
      // The short side wall beyond the waiting bays carries the green shopfront.
      for(const t of [left,right]) face(t,platformBack,bottom+.25,level,roof,ivory);
      const shopT=right-.11;
      face(shopT,7.72,bottom-.65,level+.04,level+2.72,0x394d50);
      for(const s of [7.76,8.80,9.88]) box(shopT-.04,s,level+.04,.045,2.60,.07,brass);
      face(shopT-.08,7.72,bottom-.65,level+2.46,level+2.70,0x43835f);
      face(shopT-.09,7.72,bottom-.65,level+2.42,level+2.46,0x73b1bd);
      // The exit to the street vestibule is directly behind the upper landing.
      for(const [a,b] of [[left,mid-3.85],[mid+3.85,right]]) {
        slab(a,b,door-.11,door+.11,upper,roof-upper,ivory);
      }
      // Match the dark sign, thin brass suspension, red medallion and both lines of text.
      const signS=top+(door-top)*.46, signH=upper+2.04;
      box(mid,signS,signH,.13,.90,4.40,black);
      for(const t of [mid-2.20,mid+2.20]) rail([t,signS,signH],[t,signS,roof],.035,brass);
      for(const h of [signH,signH+.90]) rail([mid-2.2,signS+.08,h],[mid+2.2,signS+.08,h],.023,brass);
      const onSign=(x,y)=>point(mid-x,signS+.073,signH+y);
      lettering(mesh,"C区中央站",.57,(x,y)=>onSign(x,y+.29),0xf5ead8);
      lettering(mesh,"Zone C Central Station",.21,(x,y)=>onSign(x,y+.07),0xf5ead8);
      const medallion=signH+1.17;
      for(const side of [-1,1]) {
        rail([mid+side*2.17,signS,signH+.14],[mid+side*1.55,signS,signH+.92],.029,brass);
        rail([mid+side*1.55,signS,signH+.92],[mid+side*.32,signS,medallion],.029,brass);
      }
      rail([mid,signS-.06,medallion],[mid,signS+.08,medallion],.38,0x963f41);
      rail([mid,signS+.08,medallion],[mid,signS+.10,medallion],.31,black);
      const badge=(u,v)=>point(mid-u,signS+.112,medallion+v);
      mesh.quad(badge(-.22,-.078),badge(.22,-.078),badge(.10,.096),badge(-.22,.096),0xf6ede2,7);
      for(const u of [-.14,-.036,.069]) {
        box(mid-u,signS+.12,medallion+.007,.01,.050,.064,black);
        rail([mid-u,signS+.108,medallion-.090],[mid-u,signS+.127,medallion-.090],.031,0xe5ded0);
      }
    }
    return {floor,contains,belt,build};
  }
  function shelter(mesh,id,{point,start,end,curb},side,soffit,pixel=false) {
    const wood=id==="E",pole=wood ? 0x925c38 : 0xc4b6a1;
    const beam=(a,b,r,color,mat=0)=>mesh.beam(point(...a),point(...b),r,color,8,1,mat);
    const quad=(a,b,c,d,color,mat=0,n)=>mesh.quad(point(...a),point(...b),point(...c),point(...d),color,mat,n);
    const horizontal=(a,b,l,r,y,color,mat)=>quad([a,l,y],[b,l,y],[b,r,y],[a,r,y],color,mat,[0,1,0]);
    const block=(a,b,l,r,y,cap,color)=>{
      horizontal(a,b,l,r,cap,color,3);
      quad([a,r,y],[b,r,y],[b,l,y],[a,l,y],color,3,[0,-1,0]);
      for(const s of [l,r])quad([a,s,y],[b,s,y],[b,s,cap],[a,s,cap],color,3);
      for(const t of [a,b])quad([t,l,y],[t,r,y],[t,r,cap],[t,l,cap],color,3);
    };
    const bays=Math.round((end-start)/4.8);
    for(let i=0;i<bays*2;i++) {
      const a=start+i*2.4,b=a+2.4;
      horizontal(a,b,2.2,8.6,curb,pixel ? 0xa39782 : 0xc4b59f,16);
      horizontal(a,b,2.26,2.49,curb+.01,0xb49a60,0);
      for(const s of [2.2,8.6]) quad([a,s,-.48],[b,s,-.48],[b,s,curb],[a,s,curb],0xa89b89);
    }
    for(const t of [start,end]) quad([t,2.2,-.48],[t,8.6,-.48],[t,8.6,curb],[t,2.2,curb],0xa89b89);
    // The timber canopy has scalloped eaves and four diagonal stays per mast.
    // At Rainbow Bridge the level pale soffit rests on a line of flared piers.
    for(let bay=0;bay<bays;bay++) {
      const a=start+4.8*bay,b=a+4.8,m=(a+b)/2;
      const inner=wood ? 2.12 : 1.8,outer=8.68,center=wood ? 5.4 : 7.88;
      if(pixel){
        block(a,b,inner,outer,4.19,4.58,0x67482f);
        for(let step=0;step<3;step++){
          const inset=.57*(step+1), floor=4.58+step*.45;
          block(a+.08,b-.08,inner+inset,outer-inset,floor,floor+.45,
            [0x9e6742,0xb7804e,0xd1995a][step]);
        }
        block(m-.28,m+.28,center-.29,center+.29,curb,4.19,0x805437);
        block(m-.55,m+.55,center-.68,center+.68,3.76,4.19,0xbc8b54);
        for(const s of [3.5,7.3])block(m-.22,m+.22,s-.22,s+.22,3.89,4.18,0xffd18c);
        continue;
      }
      const roof=(t,s)=>4.11+.66*Math.sin(Math.PI*(t-a)/4.8)+.40*Math.abs(s-5.4)/3.28;
      for(let j=0;wood && j<8;j++) {
        const lo=a+.6*j,hi=lo+.6;
        for(const [l,r] of [[inner,5.4],[5.4,outer]]) {
          const p=[lo,l,roof(lo,l)],q=[hi,l,roof(hi,l)],u=[hi,r,roof(hi,r)],v=[lo,r,roof(lo,r)];
          const above=([t,s,h])=>[t,s,h+.16];
          quad(above(p),above(q),above(u),above(v),wood ? 0x8b7863 : 0xc8c2b6,0,[0,1,0]);
          quad(p,v,u,q,wood ? 0xc0905f : 0xefe4d1,wood ? 13 : 0,[0,-1,0]);
        }
        for(const s of [inner,outer]) {
          const h=roof(lo,s),k=roof(hi,s);
          quad([lo,s,h],[hi,s,k],[hi,s,k+.16],[lo,s,h+.16],wood ? 0x78573e : 0xc2ad94);
        }
      }
      if(wood) {
        beam([m,center,.32],[m,center,3.3],.18,pole,13);
        for(const t of [a,b]) for(const s of [inner,outer]) {
          beam([m,center,2.79],[t,s,roof(t,s)-.05],.085,0x966c49,13);
          beam([t,5.4,roof(t,5.4)-.08],[t,s,roof(t,s)-.08],.068,0x664f3e,13);
        }
      } else {
        for(const s of [center-.22,center+.22]) quad([m-.29,s,curb],[m+.29,s,curb],[m+.29,s,soffit],[m-.29,s,soffit],pole);
        for(const t of [m-.29,m+.29]) quad([t,center-.22,curb],[t,center+.22,curb],[t,center+.22,soffit],[t,center-.22,soffit],pole);
        for(let i=0;i<10;i++) {
          const arc=k=>[center-.21-1.24*(1-Math.cos(k*Math.PI/20)),soffit-.93+.86*Math.sin(k*Math.PI/20)];
          const [s,h]=arc(i),[v,k]=arc(i+1);
          for(const t of [m-.20,m+.20]) quad([t,s,h],[t,v,k],[t,v,soffit],[t,s,soffit],0xb7a58f);
          quad([m-.20,s,h],[m+.20,s,h],[m+.20,v,k],[m-.20,v,k],0xb39e84);
        }
        const [x,y,z]=point(m,4.75,soffit-.08);
        mesh.ellipsoid(x,y,z,.31,.105,.31,0xf2dfb8,7,12,4);
      }
    }
    const t=-8.9,s=5.50,h=2.58,w=wood ? 2.35 : 3.05,black=0x28333c;
    for(const dir of [-1,1]) {
      const at=(u,v,d)=>[t+dir*d,s-side*dir*u,h+v];
      quad(at(-w/2,0,.075),at(w/2,0,.075),at(w/2,.64,.075),at(-w/2,.64,.075),black);
      lettering(mesh,wood ? "E区春笋站" : "D区彩虹桥站",.43,
        (u,v)=>point(...at(u,.095+v,.085)),0xf1e6d1);
    }
    for(const u of [-w*.38,w*.38]) beam([t,s+u,h+.64],[t,s+u,wood ? 4.62 : soffit],.033,0x655a4d);
    if(!wood) {
      beam([t-.07,s,h+.98],[t+.07,s,h+.98],.35,0x8d4c45);
      beam([t-.085,s,h+.98],[t+.085,s,h+.98],.27,black);
      for(const d of [-.095,.095]) quad([t+d,s-.14,h+.90],[t+d,s+.14,h+.90],
        [t+d,s+.14,h+1.06],[t+d,s-.14,h+1.06],0xf2eade,7);
    }
  }
  // B3's lake-facing arcade carries the copper-roofed wing over the railway.
  function waterTown(plan,mapPoint,ground) {
    const {halfLength,shore,back,platformEdge}=plan;
    const [cx,cz]=mapPoint(plan.point(0,0)), base=ground(cx,cz), ceiling=base+4.65;
    const point=(t,s,y)=>[cx+(s-t)*Math.SQRT1_2,y,cz+(s+t)*Math.SQRT1_2];
    const local=(x,z)=>[((z-cz)-(x-cx))*Math.SQRT1_2,((x-cx)+(z-cz))*Math.SQRT1_2];
    const ramp=5.0;
    const level=t=>base+.99*Math.max(0,1-Math.max(0,Math.abs(t)-halfLength)/ramp);
    const bays=10, span=2*halfLength/bays;
    function floor(x,z) {
      if(Math.abs(x-cx)>32 || Math.abs(z-cz)>32) return undefined;
      const [t,s]=local(x,z);
      if(Math.abs(t)>halfLength+ramp || s<platformEdge || s>back) return undefined;
      return level(t);
    }
    function blocks(x,z,margin) {
      const [t,s]=local(x,z);
      if(s>back+margin || s>=back-margin && Math.abs(t)<=plan.joint+margin) return true;
      const pier=-halfLength+Math.round((t+halfLength)/span)*span;
      return Math.abs(t-pier)<.24+margin && Math.abs(s-shore)<.28+margin;
    }
    function build(mesh) {
      const stone=0xe5d5b8, trim=0xc5b598;
      const box=(t,s,y,length,height,width,color,material=3)=>{
        const [x,,z]=point(t,s,y);
        mesh.box(x,y,z,length,height,width,color,material,3*Math.PI/4);
      };
      box(0,(back+shore)/2,ceiling-.32,2*halfLength,.32,back-shore,stone);
      // Leave both track portals open. Across the lake side, each arch has a
      // recessed inner face and a curved soffit visible from the waiting area.
      for(let j=0;j<=bays;j++) {
        const t=-halfLength+j*span;
        box(t,shore,base-.12,.48,ceiling-base+.12,.56,stone);
        if(j===bays) break;
        const edge=(i,s)=>point(t+span/2-(span/2-.24)*Math.cos(i*Math.PI/12),s,
          base+2.65+1.31*Math.sin(i*Math.PI/12));
        for(let i=0;i<12;i++) {
          const a=edge(i,shore-.28),b=edge(i+1,shore-.28),c=edge(i+1,shore+.28),d=edge(i,shore+.28);
          const cap=([x,,z])=>[x,ceiling,z];
          mesh.quad(a,b,cap(b),cap(a),stone,3);
          mesh.quad(d,cap(d),cap(c),c,stone,3);
          mesh.quad(a,d,c,b,trim,3);
        }
      }
      for(const [t,end] of [[-halfLength-ramp,-halfLength],[-halfLength,halfLength],[halfLength,halfLength+ramp]]) {
        const strip=(lo,hi,h,color)=>mesh.quad(point(t,lo,level(t)+h),point(t,hi,level(t)+h),
          point(end,hi,level(end)+h),point(end,lo,level(end)+h),color,6,[0,1,0]);
        strip(platformEdge,back,.018,0xcac0ac);
        strip(platformEdge+.16,platformEdge+.33,.03,0xdab760);
        for(const s of [platformEdge,back]) mesh.quad(point(t,s,base-.06),point(end,s,base-.06),
          point(end,s,level(end)),point(t,s,level(t)),trim,3);
      }
      box(5,4,base+3.14,.15,.72,2.85,0x28333c);
      for(const side of [-1,1]) {
        lettering(mesh,"B区水镇站",.53,(u,v)=>point(5+side*.08,4+side*u,base+3.25+v),0xffedc9);
        mesh.beam(point(5,4+side,base+3.86),point(5,4+side,ceiling-.32),.035,trim,5);
      }
    }
    return {base,ceiling,floor,blocks,build};
  }
  return {central,streetEntrance,lettering,shelter,waterTown};
})();
