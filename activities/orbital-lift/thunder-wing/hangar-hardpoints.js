import {setEquipmentHighlight} from './hangar-equipment.js';

const SLOTS = [
  {id:'main', label:'主炮', index:0, dx:-24, dy:20},
  {id:'missile', label:'导弹', index:1, dx:27, dy:19},
  {id:'armor', label:'装甲', index:0, dx:-25, dy:-21},
  {id:'engine', label:'引擎', index:1, dx:26, dy:-23},
];
const validSlot = slot => SLOTS.some(item => item.id === slot);
const TOUCH_SIZE=36,LABEL_WIDTH=32,LABEL_HEIGHT=20;
const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;

function positionCandidate(item,x,y,side,width,height) {
  const half=TOUCH_SIZE/2,far=half+item.labelWidth+1;
  const leftMargin=side==='left'?far:half,rightMargin=side==='right'?far:half;
  x=Math.round(Math.max(leftMargin+2,Math.min(width-rightMargin-2,x)));
  y=Math.round(Math.max(half+3,Math.min(height-half-3,y)));
  const touch={left:x-half-2,right:x+half+2,top:y-half-2,bottom:y+half+2};
  const label={left:side==='left'?x-far:x+half-1,right:side==='left'?x-half+1:x+far,top:y-item.labelHeight/2,bottom:y+item.labelHeight/2};
  const preferredX=item.anchorX+item.dx,preferredY=item.anchorY+item.dy;
  const move=item.placed?(x-item.x)**2+(y-item.y)**2:0;
  const cost=(x-preferredX)**2+(y-preferredY)**2+.15*((x-item.anchorX)**2+(y-item.anchorY)**2)+move*.35;
  return {x,y,side,touch,label,cost};
}
function pairCost(a,b) {
  // A touch collision is always more costly than any label or leader movement.
  const touch=intersects(a.touch,b.touch)?1e10:0;
  const label=intersects(a.label,b.label)||intersects(a.label,b.touch)||intersects(a.touch,b.label)?1e8:0;
  return touch+label;
}
function placeButtons(items,width,height) {
  if(!items.length)return;
  const half=TOUCH_SIZE/2,far=half+Math.max(...items.map(item=>item.labelWidth))+3;
  const corners=[[far,half+3,'left'],[width-far,half+3,'right'],[far,height-half-3,'left'],[width-far,height-half-3,'right']];
  let best=null,bestCost=Infinity;
  function consider(placed) {
    let score=0;
    for(let i=0;i<placed.length;i++){score+=placed[i].cost;for(let j=0;j<i;j++)score+=pairCost(placed[i],placed[j]);}
    if(score<bestCost){bestCost=score;best=placed.slice();}
  }
  // A full corner assignment is a collision-free fallback even when the
  // projected mounts converge. Trying all 24 assignments keeps leaders short.
  function cornerAssignments(index,available,placed) {
    if(index===items.length){consider(placed);return;}
    for(const n of available) {
      placed.push(positionCandidate(items[index],...corners[n].slice(0,2),corners[n][2],width,height));
      cornerAssignments(index+1,available.filter(value=>value!==n),placed);placed.pop();
    }
  }
  cornerAssignments(0,[0,1,2,3],[]);
  const choices=items.map(item=>{
    const candidates=[],seen=new Set();
    const add=(x,y,side)=>{
      const candidate=positionCandidate(item,x,y,side,width,height),key=`${candidate.x}:${candidate.y}:${side}`;
      if(!seen.has(key)){seen.add(key);candidates.push(candidate);}
    };
    const px=Math.round(item.anchorX+item.dx),py=Math.round(item.anchorY+item.dy);
    for(const side of ['left','right']) {
      if(item.placed)add(item.x,item.y,side);
      for(const [dx,dy] of [[0,0],[0,-42],[0,42],[-42,0],[42,0],[-42,-42],[42,-42],[-42,42],[42,42],[0,-84],[0,84]])add(px+dx,py+dy,side);
      for(const y of [half+3,height/2,height-half-3])for(const x of [far,width/2,width-far])add(x,y,side);
    }
    return candidates.sort((a,b)=>a.cost-b.cost||a.x-b.x||a.y-b.y||a.side.localeCompare(b.side));
  });
  const minimum=choices.map(list=>list[0].cost),remaining=new Array(items.length+1).fill(0);
  for(let i=items.length-1;i>=0;i--)remaining[i]=remaining[i+1]+minimum[i];
  let visits=0;
  function search(index,score,placed) {
    if(index===items.length){if(score<bestCost){bestCost=score;best=placed.slice();}return;}
    for(const candidate of choices[index]) {
      if(score+candidate.cost+remaining[index+1]>=bestCost)break;
      if(++visits>16000)return;
      let next=score+candidate.cost;
      for(const previous of placed)next+=pairCost(candidate,previous);
      if(next+remaining[index+1]>=bestCost)continue;
      placed.push(candidate);search(index+1,next,placed);placed.pop();
    }
  }
  search(0,0,[]);
  items.forEach((item,index)=>{const point=best[index];item.x=point.x;item.y=point.y;item.side=point.side;item.placed=true;});
}

/** Projected, accessible mount controls and a selection outline owned by this view. */
export function createHardpointControls({THREE, container, canvas, camera, onSelect}) {
  const document=container.ownerDocument;
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  const world=new THREE.Vector3(),projected=new THREE.Vector3(),cameraPoint=new THREE.Vector3();
  let model=null,selected=null,busy=false,disposed=false,outline=null,layoutKey='',measurementKey='';
  const items=SLOTS.map(spec=>{
    const button=document.createElement('button');
    button.type='button';button.className='hardpoint-button';
    button.dataset.hardpointSlot=spec.id;
    button.setAttribute('aria-label',`选择${spec.label}挂点`);
    button.setAttribute('aria-pressed','false');
    const leader=document.createElement('span');leader.className='hardpoint-leader';leader.setAttribute('aria-hidden','true');
    const dot=document.createElement('span');dot.className='hardpoint-dot';dot.setAttribute('aria-hidden','true');
    const label=document.createElement('span');label.className='hardpoint-label';label.textContent=spec.label;
    button.append(leader,dot,label);container.append(button);
    const click=event=>{
      event.stopPropagation();
      if(busy||disposed||!model)return;
      select(spec.id);onSelect?.(spec.id);
    };
    const stop=event=>event.stopPropagation();
    button.addEventListener('click',click);
    button.addEventListener('pointerdown',stop);
    return {...spec,button,leader,label,click,stop,position:new THREE.Vector3(),x:0,y:0,anchorX:0,anchorY:0,labelWidth:LABEL_WIDTH,labelHeight:LABEL_HEIGHT,placed:false,visible:false};
  });

  function clearOutline() {
    if(!outline)return;
    outline.removeFromParent();
    const geometries=new Set(),materials=new Set();
    outline.traverse(object=>{
      if(object.geometry)geometries.add(object.geometry);
      if(object.material)materials.add(object.material);
    });
    geometries.forEach(geometry=>geometry.dispose());materials.forEach(material=>material.dispose());
    outline=null;
  }
  function showOutline() {
    clearOutline();
    if(!model||!selected)return;
    const points=model.userData.hardpoints?.[selected];
    if(!points?.length)return;
    outline=new THREE.Group();outline.name='hangar-hardpoint-highlight';
    outline.userData.ownedHardpoint=true;
    const material=new THREE.LineBasicMaterial({color:0xffcb82,transparent:true,opacity:.9,depthTest:false,depthWrite:false,toneMapped:false});
    for(const point of points) {
      const w=(point.width||((point.radius||2.8)*2))*.6+1.3;
      const d=(point.length||7)*.55+.7,corner=Math.min(w,d)*.4;
      const positions=[];
      for(const x of [-1,1])for(const z of [-1,1]) {
        positions.push(x*w,0,z*(d-corner),x*w,0,z*d,x*w,0,z*d,x*(w-corner),0,z*d);
      }
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      const line=new THREE.LineSegments(geometry,material);
      line.name=`${selected}-socket-outline`;line.userData={ownedHardpoint:true,hardpointSlot:selected};
      line.position.fromArray(point.position);
      if(selected==='engine')line.rotation.x=Math.PI/2;
      else line.position.y+=.8;
      line.renderOrder=20;
      // The visual guide must never intercept a ray intended for the aircraft.
      line.raycast=()=>{};
      outline.add(line);
    }
    model.add(outline);
  }
  function select(slot) {
    if(disposed||!validSlot(slot))return false;
    const changed=selected!==slot;selected=slot;
    for(const item of items) {
      const active=item.id===slot;item.button.classList.toggle('active',active);
      item.button.setAttribute('aria-pressed',String(active));
    }
    if(model)setEquipmentHighlight(model,slot);
    if(changed||!outline)showOutline();
    return true;
  }
  function setModel(next) {
    if(disposed)return;
    clearOutline();
    if(model)setEquipmentHighlight(model,null);
    model=next||null;container.hidden=!model;layoutKey='';
    for(const item of items)item.placed=false;
    if(model) {setEquipmentHighlight(model,selected);showOutline();}
    update();
  }
  function update() {
    if(disposed)return;
    if(!model){for(const item of items)item.button.hidden=true;return;}
    const rect=canvas.getBoundingClientRect(),width=rect.width,height=rect.height;
    if(width<=0||height<=0){for(const item of items)item.button.hidden=true;return;}
    camera.updateMatrixWorld(true);model.updateWorldMatrix(true,true);
    const dimensions=`${width}:${height}`;
    if(measurementKey!==dimensions){
      measurementKey=dimensions;
      for(const item of items){
        const label=item.label.getBoundingClientRect?.();
        item.labelWidth=Math.max(LABEL_WIDTH,label?.width||0);item.labelHeight=Math.max(LABEL_HEIGHT,label?.height||0);
      }
    }
    const visible=[];
    for(const item of items) {
      const points=model.userData.hardpoints?.[item.id];
      if(!points?.length){item.visible=false;item.button.hidden=true;continue;}
      item.position.fromArray(points[Math.min(item.index,points.length-1)].position);
      const equipment=model.userData.explodedAmount>0?model.getObjectByName('hangar-equipment'):null;
      const module=equipment?.children.find(group=>group.userData.slot===item.id&&group.userData.mountIndex===Math.min(item.index,points.length-1));
      if(module)module.getWorldPosition(world);
      else world.copy(item.position).applyMatrix4(model.matrixWorld);
      cameraPoint.copy(world).applyMatrix4(camera.matrixWorldInverse);
      projected.copy(world).project(camera);
      item.visible=cameraPoint.z<0&&projected.z>=-1&&projected.z<=1&&Math.abs(projected.x)<1.02&&Math.abs(projected.y)<1.02;
      item.button.hidden=!item.visible;
      if(!item.visible)continue;
      item.anchorX=(projected.x+1)*width*.5;item.anchorY=(1-projected.y)*height*.5;
      visible.push(item);
    }
    const key=`${dimensions}|${visible.map(item=>`${item.id}:${Math.round(item.anchorX)},${Math.round(item.anchorY)}`).join('|')}`;
    if(key!==layoutKey){placeButtons(visible,width,height);layoutKey=key;}
    for(const item of visible){
      const left=`${item.x}px`,top=`${item.y}px`;
      if(item.button.style.left!==left)item.button.style.left=left;
      if(item.button.style.top!==top)item.button.style.top=top;
      if(item.button.dataset.labelSide!==item.side)item.button.dataset.labelSide=item.side;
      const dx=item.anchorX-item.x,dy=item.anchorY-item.y;
      item.leader.style.width=`${Math.hypot(dx,dy).toFixed(2)}px`;
      item.leader.style.transform=`rotate(${Math.atan2(dy,dx)*180/Math.PI}deg)`;
    }
  }
  function hitSlot(object) {
    for(let current=object;current&&current!==model;current=current.parent) {
      const slot=current.userData.slot||current.userData.moduleSocket;
      if(validSlot(slot))return slot;
      const part=current.userData.airframePart||'';
      if(part.startsWith('armor-'))return 'armor';
      if(part.startsWith('cannon-'))return 'main';
      if(part.startsWith('engine-bay-'))return 'engine';
      if(part==='wing-hardpoint'||part==='hardpoint-latch')return 'missile';
    }
    return null;
  }
  function pick(clientX,clientY) {
    if(disposed||busy||!model)return null;
    const rect=canvas.getBoundingClientRect();
    if(rect.width<=0||rect.height<=0||clientX<rect.left||clientX>rect.left+rect.width||clientY<rect.top||clientY>rect.top+rect.height)return null;
    pointer.set((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2);
    camera.updateMatrixWorld(true);model.updateWorldMatrix(true,true);raycaster.setFromCamera(pointer,camera);
    for(const hit of raycaster.intersectObject(model,true)) {
      if(!hit.object.visible||hit.object.userData.ownedHardpoint)continue;
      const slot=hitSlot(hit.object);
      if(slot){select(slot);onSelect?.(slot);return slot;}
    }
    return null;
  }
  function setBusy(value) {
    busy=Boolean(value);container.classList.toggle('busy',busy);
    container.setAttribute('aria-busy',String(busy));
    for(const {button} of items)button.disabled=busy;
  }
  function dispose() {
    if(disposed)return;
    setModel(null);disposed=true;
    for(const item of items){item.button.removeEventListener('click',item.click);item.button.removeEventListener('pointerdown',item.stop);item.button.remove();}
  }
  container.hidden=true;
  return {setModel,select,update,pick,setBusy,dispose};
}
