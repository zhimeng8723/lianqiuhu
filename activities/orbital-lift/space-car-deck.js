// All parts share the climber's local frame. The pressure windows face +Z.
// Keep fittings inside the drive shoes and above the pallet skid plane.
export const SpaceCarDeck=(()=>{
  function assemble({panel,shell,rod,part,cabin,bolt,steel,titanium,charcoal,rubber,
    ivory,orange,grey,amber,red,chalk,matt,bronze}){
    const half=Math.PI/2;
    const stud=(x,y,z,rx=0)=>part(cabin,bolt,titanium,x,y,z,.032,.046,.032,rx);

    // Inspection scuttle with a double lip, four dogging levers and a hinge.
    // A different paint on the insert separates it from the surrounding seal.
    shell(rubber,0,2.054,0,1.78,.083,1.93);
    for(const [y,r,h,paint] of [[2.112,.825,.114,steel],[2.178,.71,.048,rubber],
      [2.21,.649,.071,matt],[2.255,.541,.041,charcoal],[2.282,.19,.036,steel]]){
      rod(paint,0,y,0,r,h);
    }
    for(let j=0;j<12;j++){
      const angle=j*Math.PI/6,x=Math.cos(angle),z=Math.sin(angle);
      stud(x*.772,2.181,z*.772);
      if(j%3===0)panel(grey,x*.496,2.282,z*.496,.25,.06,.081,0,-angle);
    }
    panel(orange,0,2.319,0,.48,.046,.08);
    rod(titanium,0,2.158,-.843,.056,.58,0,half);
    for(const x of [-.25,.25])panel(charcoal,x,2.123,-.843,.091,.192,.145);

    // Rear service airlock. The inset leaves a dark reveal inside the frame.
    shell(charcoal,0,0,-1.87,9.87,3.76,.13);
    shell(grey,0,-.067,-1.958,1.78,2.97,.152);
    shell(rubber,0,-.067,-2.028,1.58,2.77,.107);
    shell(chalk,0,-.067,-2.074,1.414,2.614,.091);
    panel(matt,0,.59,-2.119,.88,.69,.04);
    shell(rubber,0,.59,-2.146,.724,.58,.035);
    shell(steel,0,.59,-2.162,.58,.448,.027);
    panel(orange,0,-.93,-2.125,1.26,.093,.019);
    rod(charcoal,0,-.345,-2.135,.19,.057,-half);
    panel(titanium,0,-.345,-2.174,.46,.061,.05,0,0,.38);
    for(const s of [-1,1]){
      // Radiator beds rise above the original roof seams. Recessed dark
      // channels give the tilted shutter blades a shadow even in flat light.
      const x=2.11*s;
      shell(charcoal,x,2.077,0,2.276,.137,1.99);
      panel(rubber,x,2.149,0,2.123,.036,1.77);
      for(let i=-6;i<=6;i++)
        panel(matt,x+i*.155,2.195,0,.12,.044,1.69,0,0,.39*s);
      for(const side of [-1,1]){
        panel(steel,x,2.193,.874*side,2.22,.099,.078);
        panel(titanium,x+side*.993,2.247,0,.039,.039,1.68);
        for(let i=-1;i<=1;i++)stud(x+i*.849,2.255,.874*side);
      }
      // Shallow power converters over the cross-members, with copper feed
      // lines clamped to the rear sill and a visible turn into each bay.
      shell(rubber,3.98*s,2.054,0,1.34,.142,1.98);
      shell(steel,3.98*s,2.186,0,1.235,.217,1.814);
      shell(matt,3.98*s,2.296,0,1.09,.073,1.613);
      for(let i=0;i<4;i++)panel(charcoal,(3.69+i*.172)*s,2.338,-.23,.095,.031,.711);
      panel(orange,3.98*s,2.34,.501,1.04,.034,.11);
      for(const side of [-1,1]){
        for(const z of [-.684,.688])stud((3.98+side*.433)*s,2.346,z);
        const z=-1.419+side*.085;
        rod(side===1?steel:bronze,2.5*s,2.088,z,.05,4.17,0,half);
        for(const end of [.48,4.52]){
          rod(matt,end*s,2.01,z,.076,.238);
          panel(titanium,(end<1?.612:4.388)*s,2.088,z,.052,.129,.122);
        }
      }
      for(const at of [.87,2.29,3.52])panel(charcoal,at*s,2.083,-1.419,.092,.16,.39);

      // Rear heat exchangers flank the hatch. Their end frames carry a
      // pair of long coolant headers and replace a continuous blank wall.
      // The nearest outboard pivot sweeps to |x| = 4.29 m.
      shell(matt,2.68*s,-.02,-1.96,3.19,3.45,.12);
      for(let i=0;i<3;i++){
        const bx=(1.65+i*1.026)*s;
        shell(i===1?ivory:chalk,bx,.675,-2.02,1,1.85,.126);
        panel(orange,bx,1.39,-2.092,.952,.077,.032);
        for(const y of [-.065,1.15]){
          panel(charcoal,bx,y,-2.096,.341,.074,.039);
          for(const side of [-1,1])stud(bx+side*.36,y,-2.094,half);
        }
        shell(charcoal,bx,-.86,-2.048,.987,.854,.156);
        panel(rubber,bx,-.86,-2.132,.902,.737,.033);
        for(let j=-3;j<=3;j++)panel(steel,bx,-.86+j*.096,-2.169,.824,.041,.104,.41);
      }
      for(const y of [-1.45,-1.622]){
        rod(y< -1.5?matt:bronze,2.68*s,y,-2.115,.053,3.132,0,half);
        for(const at of [1.18,2.164,3.19,4.169])panel(steel,at*s,y,-2.089,.112,.145,.22);
      }
      rod(titanium,.96*s,.02,-2.153,.033,1.82);
      for(const y of [-.85,.89])rod(matt,.96*s,y,-2.035,.061,.313,-half);
      panel(amber,.955*s,1.342,-2.039,.06,.296,.064);
      panel(red,4.25*s,1.493,-2.044,.08,.192,.081);

      // Two longitudinal girders catch the ends of all seven load straps.
      // Braced shock mounts take the load into the pressure shell's end ring.
      panel(charcoal,0,-2.725,s*1.193,7.3,.156,.125);
      panel(steel,0,-2.79,s*1.199,7.423,.042,.178);
      shell(matt,4.169*s,-2.053,0,1.39,.313,2.602);
      for(const side of [-1,1]){
        const z=side*1.061;
        rod(rubber,3.72*s,-2.409,z,.149,.52);
        rod(steel,3.72*s,-2.629,z,.189,.157);
        rod(titanium,4.076*s,-2.391,z,.077,.996,0,-s*.935);
        panel(grey,3.684*s,-2.685,z,.169,.225,.307);
        panel(orange,3.684*s,-2.682,side*1.226,.155,.074,.033);
      }
    }
    // Inspection covers between the transverse skids and ties at the back.
    for(let i=-3;i<=3;i++){
      const x=i*1.02;
      panel(charcoal,x,-2.414,-1.049,.94,.539,.094);
      panel(steel,x,-2.415,-1.114,.063,1.035,.049,0,0,i%2?.997:-.997);
      for(const side of [-1,1])panel(rubber,x+side*.268,-2.736,0,.359,.044,1.647);
    }
  }
  return {assemble};
})();
