import * as T from '../floor-battle/vendor/three.module.min.js';
import {s1Guide} from './guide-frame.js';

const both=[-1,1],half=Math.PI/2;

// The travelling pass sees the cylinder wall at grazing incidence. Turn the
// races, oil grooves and conical end caps as one profile around each tether.
// Everything outside the contact pads stays inside their 1.04 m radial datum.
function turning(profile,segments){
  return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segments);
}
function hose(points,radius){
  const center=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  return new T.TubeGeometry(center,points.length*2,radius,7,false);
}

export function fitDrives({panel,part,rod,cabin,bolt,steel,titanium,charcoal,rubber,bronze,orange,matt}){
  const race=turning([[.989,1.262],[1.019,1.279],[1.019,1.307],[.993,1.312],
    [.993,1.431],[1.019,1.434],[1.019,1.46],[.972,1.473],[.939,1.485],
    [.931,1.55],[.923,1.564],[.919,1.59],[.89,1.605]],32);
  const cone=turning([[.899,1.861],[.959,1.904],[.947,1.952],[.862,1.975],
    [.871,2.063],[.867,2.148],[.847,2.158],[.754,2.195],[.729,2.212],[.648,2.285],
    [.643,2.306],[.564,2.338],[.508,2.417],[.438,2.45]],32);
  const wiper=turning([[.407,2.511],[.436,2.517],[.436,2.571],[.374,2.592],
    [.316,2.598],[.286,2.62],[.248,2.657],[.225,2.657],[.213,2.681],
    [.188,2.681],[.169,2.666],[.157,2.631]],32);
  const gaiter=turning(Array.from({length:13},(_,i)=>[i%2?.162:.132,i*.021-.126]),16);
  const feed=hose([[.285,.658,.015],[.27,.465,.007],[.225,.371,.026],
    [.084,.298,.039],[.019,.219,.017],[0,.082,0],[0,0,0]],.023);
  const returnLine=hose([[.025,.815,0],[.022,.702,.015],[.047,.597,.057],
    [.174,.451,.034],[.24,.323,.021],[.234,.182,.014],[.223,0,0]],.016);
  for(const s of both)for(const z of both){
    const x=s1Guide.xM*s,t=s1Guide.zM*z;
    for(const k of both){
      for(const [shape,paint] of [[race,titanium],[cone,steel],[wiper,matt]])
        part(cabin,shape,paint,x,0,t,1,1,1,k>0?0:Math.PI);
      // Spring-loaded radial dogs and paired cap screws on the shoulder.
      for(let j=0;j<8;j++){
        const a=(j+.5)*Math.PI/4,c=Math.cos(a),d=Math.sin(a);
        panel(charcoal,x+.91*c,k*1.712,t+.91*d,.077,.237,.165,0,-a);
        panel(steel,x+.954*c,k*1.72,t+.954*d,.036,.198,.094,0,-a);
        part(cabin,bolt,titanium,x+.752*c,k*2.204,t+.752*d,.028,.055,.028);
        part(cabin,bolt,bronze,x+.369*c,k*2.588,t+.369*d,.022,.041,.022);
      }
      // Seal at the piston rod and two collars on the cylinder end.
      const rz=-s*k*.947;
      part(cabin,gaiter,rubber,4.827*s,.719*k,2.008*z,1,1,1,0,0,rz);
      for(const [dist,r,c] of [[-.198,.185,titanium],[-.135,.181,bronze],[.139,.193,charcoal]])
        rod(c,s*(5.228+.812*dist),k*(1.012+.584*dist),z*2.008,r,.036,0,rz);
      for(const [u,y] of [[4.54,.51],[5.54,1.23]]){
        part(cabin,bolt,rubber,s*u,k*y,z*2.251,.062,.018,.062,half);
        part(cabin,bolt,steel,s*u,k*y,z*2.263,.047,.021,.047,half);
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3;
          part(cabin,bolt,titanium,s*u+.216*Math.cos(a),k*y+.216*Math.sin(a),z*2.081,.018,.019,.018,half);
        }
      }
      // A pair of flexible service loops leave room for piston travel.
      const rx=k===s?0:Math.PI,turn=s>0?0:Math.PI;
      part(cabin,feed,rubber,4.762*s,.063*k,2.092*z,1,1,1,rx,0,turn);
      part(cabin,returnLine,bronze,4.931*s,.063*k,2.081*z,1,1,1,rx,0,turn);
      panel(steel,5.16*s,.273*k,2.035*z,.105,.083,.214);
    }
    panel(charcoal,4.975*s,0,1.989*z,.553,.401,.232);
    for(const u of [4.762,5.158]){
      panel(steel,u*s,0,2.116*z,.125,.195,.163);
      part(cabin,bolt,titanium,u*s,0,2.206*z,.049,.041,.049,half);
    }
    // Removable jacket sectors. Tracks follow the true azimuth of each panel.
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8,c=Math.cos(a),d=Math.sin(a);
      if(j%4===0)continue;
      const tab=(r,y,w,h,tan,paint)=>panel(paint,x+r*c-tan*d,y,t+r*d+tan*c,.018,h,w,0,-a);
      for(const k of both){
        tab(.998,k*.622,.012,1.094,.164,charcoal);
        tab(1.009,k*.091,.318,.021,0,steel);
        if(j%2){
          tab(1.006,k*.674,.145,.429,0,matt);
          tab(1.013,k*.674,.118,.397,0,charcoal);
          for(let i=-2;i<=2;i++)tab(1.022,k*(.683+i*.069),.102,.019,0,steel);
          tab(1.015,k*.402,.131,.019,0,orange);
        }
      }
    }
  }
}

// Both fore and aft runs use swaged bends with a continuous tangent at the
// elbows. Saddle clamps and couplings sit on the straight portions.
export function fitHull({panel,part,cabin,bolt,steel,titanium,charcoal,rubber,matt,bronze,orange}){
  const harness=hose([[.05,-.044,0],[.093,0,0],[.163,.016,0],[.39,.016,0],[.52,.068,.017],
    [.622,.162,.039],[.686,.181,.054],[1.075,.181,.054],[1.161,.123,.019],[1.17,.08,-.03]],.016);
  // The break in the pressure wall carries a narrow regulator column. Keep
  // the housing behind the eight projecting bezels and clear of the glass.
  panel(charcoal,.819,.58,1.897,.357,.509,.013);
  for(const y of [.121,1.002]){
    panel(steel,.819,y,1.899,.364,.071,.031);
    panel(rubber,.819,y,1.916,.244,.032,.012);
    for(const s of both)part(cabin,bolt,titanium,.819+.151*s,y,1.918,.013,.012,.013,half);
  }
  for(const side of both){
    panel(steel,3.948*side,.533,1.767,.245,1.154,.145);
    for(const k of both){
      panel(matt,3.773*side,.58+k*.343,1.861,.521,.092,.098);
      for(const u of [3.57,3.97])
        part(cabin,bolt,titanium,u*side,.58+k*.343,1.913,.019,.014,.019,half);
    }
    for(const k of both){
      part(cabin,harness,k>0?rubber:bronze,side*2.97,-1.14+k*.036,2.022,1,1,1,0,side>0?0:Math.PI);
      panel(steel,side*3.042,-1.147+k*.036,2.024,.127,.061,.072);
      panel(steel,side*4.102,-1.018+k*.036,2.013,.093,.061,.098);
    }
    panel(charcoal,side*3.758,-.954,2.018,.047,.161,.204);
    for(const u of [1.79,2.58]){
      const x=u*side;
      if(side>0 && u===1.79){
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6;
          part(cabin,bolt,titanium,x+.332*Math.cos(a),-1.08+.332*Math.sin(a),1.944,.016,.031,.016,half);
        }
        part(cabin,bolt,steel,x,-1.08,2.078,.09,.035,.09,half);
        panel(orange,x,-1.08,2.103,.107,.017,.017,0,0,.6);
        continue;
      }
      for(const k of both){
        panel(rubber,x+k*.249,-1.08,2.043,.019,.242,.012);
        for(const y of [-1.38,-.78])part(cabin,bolt,steel,x+k*.283,y,2.007,.018,.019,.018,half);
        panel(charcoal,x,-1.08+k*.239,2.061,.308,.029,.018);
      }
      panel(matt,x,-1.064,2.049,.402,.084,.022);
      for(let i=-3;i<=3;i++)panel(steel,x+.046*i,-1.064,2.062,.017,.071,.012);
    }
    for(let i=0;i<5;i++){
      const x=side*(.43+.86*i);
      // Use the same angle as the header. The return lip covers the joint
      // from above while the canted strips catch light on the ground shot.
      panel(matt,x,1.984,1.685,.845,.043,.221,-.265);
      panel(titanium,x,1.977,1.797,.825,.016,.019,-.265);
      if(i===1||i===4){
        panel(charcoal,x,1.787,1.844,.513,.212,.024,-.265);
        panel(steel,x,1.792,1.853,.463,.177,.031,-.265);
        for(const s of both)panel(matt,x+s*.145,1.794,1.873,.034,.116,.025,-.265);
      }
      panel(charcoal,x,1.595,1.869,.85,.015,.019);
      panel(titanium,x,1.603,1.882,.817,.013,.014);
      panel(steel,x,1.168,1.87,.808,.012,.008);
      panel(matt,x,1.117,1.874,.841,.027,.025);
      panel(charcoal,x,-.046,1.842,.844,.017,.025);
      panel(steel,x,-.51,1.849,.828,.011,.013);
      for(const y of [1.247,-.277])
        panel(matt,x+side*.427,y,1.819,.012,y<0?.45:.282,.068);
      for(const k of both){
        panel(charcoal,x+k*.349,1.765,1.851,.021,.371,.023,-.265);
        panel(titanium,x+k*.328,1.765,1.855,.016,.372,.017,-.265);
        part(cabin,bolt,steel,x+k*.356,1.215,1.868,.01,.013,.01,half);
        for(const y of [1.675,1.911])
          part(cabin,bolt,steel,x+k*.274,y,1.844-.271*(y-1.778),.014,.016,.014,half-.265);
      }
      for(const y of [-.459,1.535])for(let j=-2;j<=2;j++)
        part(cabin,bolt,matt,x+j*.157,y,y<0?1.846:1.866,.016,.005,.016,half);
    }
    // Enlarged service catches and segmented radiator tracks on the roof.
    for(const k of both){
      for(const u of [1.38,1.8,2.46,2.88,3.49,4.3]){
        panel(steel,u*side,2.066,1.227*k,.065,.151,.162);
        part(cabin,bolt,titanium,u*side,2.151,1.227*k,.022,.026,.022);
      }
      for(let j=-5;j<=5;j++)
        panel(j===0?bronze:titanium,side*2.11,2.208,k*.652+j*.033,.749,.023,.012);
    }
  }
}
