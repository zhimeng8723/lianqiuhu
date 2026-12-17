const test=require('node:test');
const assert=require('node:assert/strict');
const {start}=require('./base.js');
const assistantHost=require('../../tests/assistant-host.cjs');

test('the launch site opens for free exploration and boarding remains optional',async()=>{
  class Element extends EventTarget{
    constructor(){super();this.style={};this.dataset={};this.hidden=false;}
    append(...nodes){for(const node of nodes){node.parentElement=this;node.onload?.();}}
    contains(){return false;}
    prepend(){} remove(){} focus(){}
    querySelector(selector){return this.children[selector];}
    querySelectorAll(){return [];}
  }
  const view=new Element(),board=new Element(),pad=new Element(),knob=new Element(),canvas=new Element();
  view.children={canvas};
  const stage=new Element();
  const code=new Element();
  view.clientWidth=1280;view.clientHeight=720;
  stage.children={'.lift-view':view,'[data-base=board]':board,'.base-stick':pad,'i':knob,
    'header b':code,'header span':new Element()};
  const back=new Element(),modal=new Element();
  const assistants=assistantHost(modal);
  modal.children={'#lift-back':back};
  const document=new Element();
  document.createElement=()=>stage;
  const window=new Element();
  let nextFrame=0;
  const frames=new Map(),poses=[];
  const previous={document:global.document,window:global.window,Lake3D:global.Lake3D,
    LakeRender:global.LakeRender,requestAnimationFrame:global.requestAnimationFrame,cancelAnimationFrame:global.cancelAnimationFrame};
  Object.assign(global,{document,window,Lake3D:{Mesh:class {}},LakeRender:{visible(){}},
    requestAnimationFrame:fn=>{const id=++nextFrame;frames.set(id,fn);return id;},
    cancelAnimationFrame:id=>frames.delete(id)});
  const controller=new AbortController();
  try{
    start({host:{surface:modal,mountBase:()=>({draw(camera){poses.push([...camera.eye]);}})},
      signal:controller.signal,finish(){}});
    assert.doesNotMatch(stage.innerHTML,/全景飞行|data-base="fly"/);
    assert.match(stage.innerHTML,/乘坐太空电梯/);
    assert.doesNotMatch(stage.innerHTML,/data-base="group"/);
    assert.doesNotMatch(stage.innerHTML,/class="base-flight" hidden/);
    const step=now=>{const [id,fn]=frames.entries().next().value;frames.delete(id);fn(now);};
    step(100);
    const key=new Event('keydown');Object.assign(key,{code:'KeyW'});window.dispatchEvent(key);
    step(150);
    assert.notDeepEqual(poses[1],poses[0]);
    assert.equal(stage.hidden,false);
    await new Promise(setImmediate);
    assert.equal(assistants.length,1);
    assistants[0].onOpenChange(true);
    window.dispatchEvent(key);
    step(200);
    assert.deepEqual(poses[2],poses[1]);
    assistants[0].onOpenChange(false);
    for(const [i,name] of ['S2–S4','S5–S7','S8–S9','S1'].entries()){
      window.dispatchEvent(Object.assign(new Event('keydown'),{code:'KeyV'}));
      step(250+i*50);
      assert.equal(code.textContent,name);
      if(i===3)assert.deepEqual(poses.at(-1),poses[0]);
      else {
        const [x,,z]=poses.at(-1);
        const radius=Math.hypot(x,z-1250);
        assert.ok(radius>165 && radius<250,'look out from inside the ring at the cabin windows');
      }
    }
    board.dispatchEvent(new Event('click'));
    assert.equal(assistants.length,0);
    assert.equal(stage.hidden,true);
    assert.equal(back.textContent,'← 返回发射场');
  }finally{
    controller.abort();
    Object.assign(global,previous);
  }
});
