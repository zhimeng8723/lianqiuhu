import * as T from '../floor-battle/vendor/three.module.min.js';
import {flightSeat} from './deck-plan.js';
import {fighters} from './wing-flight.js';

// Two pages on one display. Swapping pages never allocates a new texture.
function display(c,rescued){
  const accent=rescued?'#76ffce':'#ffb353';
  c.fillStyle='#071722';c.fillRect(0,0,768,224);
  c.fillStyle=accent;c.fillRect(0,0,9,224);
  c.font='bold 26px monospace';c.fillText('11.01   /   THUNDER WING',39,43);
  c.font='bold 68px sans-serif';c.fillStyle='#effaff';c.fillText('雷霆战机',34,118);
  c.font='bold 31px sans-serif';c.fillStyle=accent;
  c.fillText(rescued?'白鹭号  /  已靠港':'白鹭号  /  紧急呼叫',39,165);
  c.lineWidth=2;c.strokeStyle='#31758c';
  for(const r of [35,67,99]){
    c.beginPath();c.arc(595,112,r,0,Math.PI*2);c.stroke();
  }
  for(let i=-24;i<=24;i++){
    const h=5+Math.pow(Math.cos(i*.44),2)*(1-Math.abs(i)/24)*126;
    c.fillRect(593+i*6,112-h/2,3,h);
  }
}

// Share the hangar's actual hulls, batched and projected in the
// station's existing renderer. The desk works even if the preview is offline.
function projection({createModularAirframe,batchCombatAirframe},id){
  const model=batchCombatAirframe(T,createModularAirframe(T,id));
  const paint=new T.ShaderMaterial({
    transparent:true, toneMapped:false,
    vertexShader:`
      varying vec3 normalV;
      varying vec3 pointV;
      void main(){
        normalV=normalMatrix*normal;
        pointV=(modelViewMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*vec4(pointV,1.);
      }`,
    fragmentShader:`
      varying vec3 normalV;
      varying vec3 pointV;
      void main(){
        vec3 n=normalize(normalV);
        float edge=pow(1.-abs(dot(n,normalize(pointV))),2.);
        float light=max(0.,dot(n,normalize(vec3(-.6,.8,.3))));
        float scan=sin(gl_FragCoord.y*1.8)*.07;
        vec3 color=mix(vec3(.015,.21,.39),vec3(.36,.96,1.),light+edge+scan);
        gl_FragColor=vec4(color,.83+scan);
      }`
  });
  model.traverse(part=>{
    if(part.isMesh){part.material.dispose();part.material=paint;}
  });
  return model;
}

export function buildFlightSeat({box,lamps,metal,room,graphic,decal}){
  const {x,z,w}=flightSeat;
  const screen=graphic(768,448,c=>{
    display(c,true);c.translate(0,224);display(c,false);
  });
  screen.repeat.y=.5;
  decal(screen,x,1.205,z+.096,2.37,.695,-.45,Math.PI);
  const beacon=new T.MeshBasicMaterial({toneMapped:false});
  for(const side of [-1,1]){
    const u=x+side*(w/2-.09);
    box(u,1.31,z+.22,.13,.71,.21,0x425365,metal,.45);
    box(u,1.34,z+.11,.056,.57,.044,0xffffff,beacon,.45);
    box(u,.97,z-.25,.09,.044,.49,0xffffff,beacon);
    for(let i=0;i<3;i++)box(x+side*(.83+i*.13),.61,z-.47,.062,.22,.043,0xffffff,beacon,0,0,-.37);
  }
  box(x,.82,z-.567,w,.041,.024,0xffffff,beacon);
  box(x,1.61,z+.3,1.84,.026,.085,0x6fefff,lamps);
  const fleet=new Map();
  let model,requested=false,disposed=false,changedAt=0;
  return {
    update(t,rescued,eye,fighter=fighters[0].id){
      screen.offset.y=rescued?.5:0;
      beacon.color.setHex(rescued?0x65ffc3:0xffa137);
      if(!requested && eye?.[2]>=23){
        requested=true;
        import('./thunder-wing/modular-airframes.js').then(module=>{
          if(disposed)return;
          for(const {id} of fighters){
            const hull=projection(module,id);
            hull.position.set(x,2.5,z+.54);
            hull.rotation.set(-.55,.85,0,'YXZ');
            hull.visible=false;
            room.add(hull);
            fleet.set(id,hull);
          }
        }).catch(error=>console.warn('11.01 战机投影不可用',error));
      }
      const next=fleet.get(fighter);
      if(!next)return;
      if(model!==next){
        if(model)model.visible=false;
        model=next;model.visible=true;changedAt=t;
      }
      const reveal=T.MathUtils.smoothstep(t-changedAt,0,.42);
      model.scale.set(.027,.003+.024*reveal,.027);
      model.rotation.y=.85+.45*Math.sin(t*.43)+.6*(1-reveal);
    },
    dispose(){disposed=true;}
  };
}
