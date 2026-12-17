import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as RealThree from './assets/three/build/three.module.js';
import {createFlightCombat} from './flight-combat.js';
const configScope={window:{}};
runInNewContext(readFileSync(new URL('./game-config.js',import.meta.url),'utf8'),configScope);
export const productionConfig=configScope.window.THUNDER_WING_CONFIG;
const definitionSource=readFileSync(new URL('./game3d.js',import.meta.url),'utf8');
const definitionStart=definitionSource.indexOf('const CONFIG='),definitionEnd=definitionSource.indexOf('const app=');
assert.ok(definitionStart>=0&&definitionEnd>definitionStart,'The production plane and upgrade definitions are available');
const definitionScope={window:{THUNDER_WING_CONFIG:productionConfig}};
runInNewContext(`${definitionSource.slice(definitionStart,definitionEnd)};result={planeDefs,upgrades};`,definitionScope);
export const {planeDefs,upgrades}=definitionScope.result;

// Only the browser surface and drawing are mocked. Flight, Three.js transforms,
// weapons, collisions, input handlers, pooling and modal transitions run unchanged.
export function harness(t,{config={},upgradeDefinitions=upgrades,viewport={width:1600,height:900},coarsePointer=false,pixelRatio=1,qualityPreference='auto',decoratePlayer,makePlayer,makeEnemy,makeBoss}={}){
  const elements=new Map(),windowEvents=new Map(),documentEvents=new Map(),frames=new Map();
  let now=0,nextFrame=1,portrait=false,currentMode='hangar',seed=42,disposedGeometry=0,disposedMaterial=0,renderedCamera=null;
  const originalGlobals=new Map(),originalRandom=Math.random;
  const listen=(map,type,callback)=>{if(!map.has(type))map.set(type,[]);map.get(type).push(callback);};
  class Element{
    constructor(tag='div'){
      this.tagName=tag;this.children=[];this.events=new Map();this.dataset={};this.attributes={};this.textContent='';
      this.style={removeProperty(key){delete this[key];}};
      const classes=new Set();this.classList={add:(...names)=>names.forEach(name=>classes.add(name)),remove:(...names)=>names.forEach(name=>classes.delete(name)),contains:name=>classes.has(name),toggle:(name,force)=>{const add=force??!classes.has(name);add?classes.add(name):classes.delete(name);return add;}};
    }
    set id(value){this._id=value;elements.set('#'+value,this);}get id(){return this._id;}
    set innerHTML(value){
      this._html=value;this.children=[];
      for(const match of value.matchAll(/data-upgrade="([^"]+)"/g)){const child=new Element('button');child.dataset.upgrade=match[1];this.append(child);}
    }
    get innerHTML(){return this._html??'';}
    append(child){child.parent=this;this.children.push(child);}
    replaceChildren(...children){this.children=[];for(const child of children)this.append(child);}
    remove(){if(this.parent)this.parent.children=this.parent.children.filter(child=>child!==this);this.parent=null;}
    getContext(){return null;}
    closest(selector){if(selector==='[data-upgrade]'&&this.dataset.upgrade)return this;return this.parent?.closest(selector)??null;}
    setAttribute(key,value){this.attributes[key]=value;}
    addEventListener(type,callback){listen(this.events,type,callback);}
    getBoundingClientRect(){return {left:0,top:0,...viewport};}
    setPointerCapture(){}
    dispatch(type,data={}){
      const event={target:this,currentTarget:this,preventDefault(){},...data};
      for(const callback of this.events.get(type)??[])callback(event);
      if(type==='click')this.onclick?.(event);
    }
    click(){this.dispatch('click');}
  }
  const element=selector=>{if(!elements.has(selector))elements.set(selector,new Element());return elements.get(selector);};
  const doc={visibilityState:'visible',body:new Element('body'),getElementById:id=>element('#'+id),querySelector:element,querySelectorAll:selector=>selector==='.modal'?['#starterModal','#upgradeModal','#pauseModal','#resultModal','#infoModal'].map(element):[],createElement:tag=>new Element(tag),addEventListener:(type,callback)=>listen(documentEvents,type,callback)};
  function setGlobal(key,value){originalGlobals.set(key,Object.getOwnPropertyDescriptor(globalThis,key));Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});}
  setGlobal('document',doc);setGlobal('devicePixelRatio',pixelRatio);setGlobal('innerWidth',viewport.width);setGlobal('innerHeight',viewport.height);setGlobal('location',{search:`?flightTest=1&quality=${qualityPreference}`});
  setGlobal('performance',{now:()=>now});setGlobal('addEventListener',(type,callback)=>listen(windowEvents,type,callback));
  setGlobal('matchMedia',query=>({matches:query==='(pointer:coarse)'?coarsePointer:query.includes('portrait')?portrait:false}));
  setGlobal('requestAnimationFrame',callback=>{const id=nextFrame++;frames.set(id,callback);return id;});setGlobal('cancelAnimationFrame',id=>frames.delete(id));
  Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  t.after(()=>{Math.random=originalRandom;for(const [key,descriptor]of originalGlobals)descriptor?Object.defineProperty(globalThis,key,descriptor):delete globalThis[key];});
  const drawing={pixelRatio:1,width:0,height:0};
  let renders=0,renderedScene=null;
  const presentation=()=>({renders,asteroidUploads:renderedScene?.getObjectByName('cinematic-instanced-asteroids')?.instanceMatrix.version??0});
  class Renderer{setPixelRatio(value){drawing.pixelRatio=value;}setSize(width,height){drawing.width=Math.floor(width*drawing.pixelRatio);drawing.height=Math.floor(height*drawing.pixelRatio);}render(scene,camera){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);renderedCamera=camera;renderedScene=scene;renders++;}}
  const THREE={...RealThree,WebGLRenderer:Renderer};
  function model(){
    const group=new THREE.Group(),geometry=new THREE.BoxGeometry(1,2,5),material=new THREE.MeshStandardMaterial();
    geometry.addEventListener('dispose',()=>disposedGeometry++);material.addEventListener('dispose',()=>disposedMaterial++);
    group.add(new THREE.Mesh(geometry,material));group.userData.canonicalAxes=true;return group;
  }
  const makeModel=model;
  const cfg=structuredClone(productionConfig);
  cfg.stages.forEach(stage=>{stage.duration=600;stage.enemyCap=0;});
  for(const [key,value]of Object.entries(config))cfg[key]=key==='stages'?value:{...cfg[key],...value};
  const sounds=[];
  const audio={lastHit:0,unlock(){},stopMusic(){},startMusic(){},event(type){sounds.push({type,time:now});},tone(type){sounds.push({type,time:now});}};
  const makeShip=(plane,enemy=false,forPreview,variant)=>enemy&&makeEnemy?makeEnemy(THREE,variant):!enemy&&makePlayer?makePlayer(THREE,plane,forPreview,variant):makeModel();
  const combat=createFlightCombat({THREE,config:cfg,app:element('#app'),canvas:element('#game'),audio,planeDefs,upgrades:upgradeDefinitions,makeShip,makeBoss:kind=>makeBoss?makeBoss(THREE,kind):makeModel(),decoratePlayer,setMode:mode=>currentMode=mode,resizeHangar(){}});
  const emit=(map,type,data={})=>{for(const callback of map.get(type)??[])callback({preventDefault(){},...data});};
  const state=()=>JSON.parse(element('#flightTestState').textContent);
  function step(seconds,frameMs=1000/60){
    const end=now+seconds*1000;
    while(now<end-.00001){now=Math.min(end,now+frameMs);const pending=[...frames.values()];frames.clear();for(const callback of pending)callback(now);}
  }
  function qa(label){const panel=element('#flightTestPanel'),button=panel.children.find(child=>child.textContent===label);assert.ok(button,`QA button ${label} exists`);button.click();}
  return {combat,config:cfg,state,step,qa,element,sounds,presentation,drawing:()=>({...drawing}),quality:value=>emit(windowEvents,'thunder-quality',{detail:{quality:value}}),project:position=>new RealThree.Vector3(...position).project(renderedCamera).toArray(),camera:()=>({position:renderedCamera.position.toArray(),quaternion:renderedCamera.quaternion.toArray(),up:renderedCamera.up.toArray(),fov:renderedCamera.fov}),reseed:value=>{seed=value;},resetClock:()=>{now=0;},mode:()=>currentMode,resources:()=>({geometry:disposedGeometry,material:disposedMaterial}),key:(code,type='keydown')=>emit(windowEvents,type,{code,repeat:false}),portrait:value=>{portrait=value;globalThis.innerWidth=value?viewport.height:viewport.width;globalThis.innerHeight=value?viewport.width:viewport.height;emit(windowEvents,'resize');},visibility:value=>{doc.visibilityState=value;emit(documentEvents,'visibilitychange');},choose:id=>{const choices=element('#upgradeChoices');const button=choices.children.find(child=>child.dataset.upgrade===id)??choices.children[0];assert.ok(button,'An upgrade is offered');choices.onclick({target:button});return button.dataset.upgrade;}};
}
