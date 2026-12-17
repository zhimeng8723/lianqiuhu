import{openPixelService as Jh}from"../../../pixel-network.js";(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(i){if(i.ep)return;i.ep=!0;const r=e(i);fetch(i.href,r)}})();const Qh=[{id:0,name:"空气",color:"#ffffff",texture:"air",solid:!1,transparent:!0,hardness:0},{id:1,name:"草方块",color:"#7ca84b",topColor:"#85b653",sideColor:"#96724f",bottomColor:"#806044",texture:"grass",hardness:.3},{id:2,name:"泥土",color:"#97714d",texture:"dirt",hardness:.25},{id:3,name:"石头",color:"#92958d",texture:"stone",hardness:.65},{id:4,name:"橡木",color:"#896b42",topColor:"#b99560",sideColor:"#79603e",texture:"wood",hardness:.5},{id:5,name:"树叶",color:"#5f914b",topColor:"#75a552",texture:"leaves",hardness:.15},{id:6,name:"沙子",color:"#dfce95",texture:"sand",hardness:.2},{id:7,name:"橡木木板",color:"#bc935b",texture:"planks",hardness:.4},{id:8,name:"砖块",color:"#bc745b",texture:"bricks",hardness:.5},{id:9,name:"玻璃",color:"#a9d4d2",texture:"glass",transparent:!0,hardness:.2},{id:10,name:"水",color:"#65b9cc",texture:"water",solid:!1,transparent:!0,hardness:0},{id:11,name:"基岩",color:"#45494b",texture:"stone",hardness:1/0},{id:12,name:"煤矿石",color:"#787d79",texture:"coal",hardness:.75},{id:14,key:"cobblestone",name:"圆石",color:"#7c807d",texture:"cobblestone",hardness:.9,tool:"pickaxe",requiredTier:1},{id:15,key:"workbench",name:"工作台",color:"#a77942",topColor:"#be915c",texture:"workbench",hardness:.6,tool:"axe"},{id:16,key:"furnace",name:"熔炉",color:"#777b79",texture:"furnace",hardness:1.4,tool:"pickaxe",requiredTier:1},{id:17,key:"iron_ore",name:"铁矿石",color:"#998d80",texture:"iron",hardness:1.2,tool:"pickaxe",requiredTier:2},{id:18,key:"gold_ore",name:"金矿石",color:"#b9a057",texture:"gold",hardness:1.3,tool:"pickaxe",requiredTier:3},{id:19,key:"diamond_ore",name:"钻石矿石",color:"#6ba4a6",texture:"diamond",hardness:1.5,tool:"pickaxe",requiredTier:3,drop:104},{id:20,key:"snow",name:"雪块",color:"#eaf2f5",texture:"snow",hardness:.2,tool:"shovel"},{id:21,key:"spruce_log",name:"云杉原木",color:"#57402e",topColor:"#a7845a",texture:"wood",hardness:.5,tool:"axe"},{id:22,key:"spruce_leaves",name:"云杉树叶",color:"#3d6449",texture:"leaves",hardness:.15,drop:100},{id:23,key:"cactus",name:"仙人掌",color:"#4e8645",texture:"cactus",hardness:.25},{id:24,key:"sandstone",name:"砂岩",color:"#d8c58c",texture:"sandstone",hardness:.6,tool:"pickaxe",requiredTier:1},{id:25,key:"torch",name:"火把",color:"#dfaa45",texture:"torch",solid:!1,transparent:!0,hardness:.1,light:12},{id:26,key:"stone_bricks",name:"石砖",color:"#858b89",texture:"stone_bricks",hardness:.9,tool:"pickaxe",requiredTier:1},{id:27,key:"obsidian",name:"黑曜石",color:"#30263f",texture:"obsidian",hardness:4,tool:"pickaxe",requiredTier:4},{id:28,key:"lava",name:"熔岩",color:"#f17825",texture:"lava",solid:!1,transparent:!0,hardness:1/0,placeable:!1,light:15,drop:null},{id:29,key:"bed",name:"床",color:"#b65345",topColor:"#c75449",texture:"bed",hardness:.25,tool:"axe"},{id:30,key:"chest",name:"箱子",color:"#a97d3c",texture:"chest",hardness:.6,tool:"axe"},{id:31,key:"ice",name:"冰",color:"#a4d2ed",texture:"ice",transparent:!0,hardness:.3,drop:null},{id:32,key:"wheat_crop",name:"成熟小麦",color:"#c9b34d",texture:"wheat",solid:!1,transparent:!0,hardness:.1,drop:108,dropCount:2},{id:33,key:"tall_grass",name:"高草",color:"#739b44",texture:"tall_grass",solid:!1,transparent:!0,hardness:.1,drop:null},{id:34,key:"gravel",name:"砂砾",color:"#8f8d87",texture:"gravel",hardness:.3,tool:"shovel"}],tu=[[100,"stick","木棍","#a4804b"],[101,"coal","煤炭 / 木炭","#34363a"],[102,"iron_ingot","铁锭","#d2d6d9"],[103,"gold_ingot","金锭","#efd44c"],[104,"diamond","钻石","#58ddd5"],[105,"apple","苹果","#d74738",4,2.4],[106,"raw_meat","生肉","#d77f76",3,1],[107,"cooked_meat","熟肉","#965735",8,6],[108,"wheat","小麦","#cbb258"],[109,"bread","面包","#c99545",5,3],[110,"string","线","#e5e0d6"],[111,"feather","羽毛","#ecebe1"],[112,"leather","皮革","#a96b42"],[113,"wool","羊毛","#ece8dc"],[114,"arrow","箭","#bba785"],[116,"flint","燧石","#696d72"],[117,"bone","骨头","#d9d2b4"],[118,"rotten_flesh","腐肉","#a2774c",2,0],[119,"gunpowder","火药","#65676b"]].map(([s,t,e,n,i,r])=>({id:s,key:t,name:e,color:n,kind:i?"food":"resource",food:i,saturation:r,texture:t})),Ua=[];for(const[s,[t,e,n,i,r]]of[["wood","木","#a7804b",60,2],["stone","石","#8a8e8d",132,4],["iron","铁","#d2d6d9",251,6],["diamond","钻石","#58ddd5",1562,8],["gold","金","#efd44c",33,10]].entries()){const o=t==="gold"?1:s+1;for(const[a,[l,c]]of[["pickaxe","镐"],["axe","斧"],["sword","剑"],["shovel","锹"]].entries())Ua.push({id:120+s*4+a,key:`${t}_${l}`,name:e+c,color:n,kind:"tool",toolType:l,tier:o,maxDurability:i,speed:r,damage:(l==="sword"?4:l==="axe"?3:2)+o-1,texture:l})}Ua.push({id:115,key:"bow",name:"弓",color:"#ad8550",kind:"tool",toolType:"bow",tier:1,maxDurability:385,speed:1,damage:6,ammo:114,texture:"bow"});const eu=[{id:140,key:"leather_armor",name:"皮革胸甲",color:"#a16c43",armor:3},{id:141,key:"iron_armor",name:"铁胸甲",color:"#d2d6d9",armor:6},{id:142,key:"diamond_armor",name:"钻石胸甲",color:"#58ddd5",armor:8}].map(s=>({...s,kind:"armor",texture:"armor"})),nu={0:{placeable:!1},1:{tool:"shovel",drop:2},2:{tool:"shovel"},3:{tool:"pickaxe",requiredTier:1,drop:14},4:{tool:"axe"},5:{drop:100},6:{tool:"shovel"},7:{tool:"axe"},8:{tool:"pickaxe",requiredTier:1},9:{drop:null},10:{placeable:!1,drop:null},11:{placeable:!1,drop:null},12:{tool:"pickaxe",requiredTier:1,drop:101}};class iu{constructor(){this.blocks=new Map,Qh.forEach(t=>this.register({...t,...nu[t.id]})),[...tu,...Ua,...eu].forEach(t=>this.register(t))}register(t){if(!t||!Number.isInteger(t.id)||t.id<0||t.id>65535)throw new TypeError("Block id must be an integer from 0 to 65535");if(this.blocks.has(t.id))throw new Error(`Block id ${t.id} is already registered`);if(typeof t.name!="string"||!t.name.trim())throw new TypeError("Block name is required");if(typeof t.color!="string"||!/^#[\da-f]{6}$/i.test(t.color))throw new TypeError("Block color must be a six-digit hex color");const e=t.kind??"block",n=Object.freeze({kind:e,key:`block_${t.id}`,placeable:e==="block",solid:e==="block",transparent:e!=="block",hardness:.4,texture:"stone",...t,toolTier:t.tier,durability:t.maxDurability});return this.blocks.set(n.id,n),n}get(t){return this.blocks.get(t)}all(){return[...this.blocks.values()]}}class su{constructor(){this.listeners=new Map}on(t,e){if(typeof e!="function")throw new TypeError("Event listener must be a function");return this.listeners.has(t)||this.listeners.set(t,new Set),this.listeners.get(t).add(e),()=>this.listeners.get(t)?.delete(e)}emit(t,e){for(const n of[...this.listeners.get(t)||[]])n(e)}}class ru{constructor(t,e){this.registry=t,this.events=e,this.mods=new Map}register(t){if(!t||typeof t.id!="string"||!/^[a-z][a-z0-9._-]*$/.test(t.id))throw new TypeError("Mod requires a stable lowercase id");if(this.mods.has(t.id))throw new Error(`Mod ${t.id} is already registered`);if(typeof t.setup!="function")throw new TypeError("Mod requires setup(api)");const e=[],n=Object.freeze({blocks:this.registry,events:Object.freeze({on:(r,o)=>{const a=this.events.on(r,o);return e.push(a),a},emit:(r,o)=>this.events.emit(r,o)})}),i=new Set(this.registry.all().map(r=>r.id));try{t.setup(n);const r=Object.freeze({id:t.id,name:t.name||t.id,version:t.version||"1.0.0",description:t.description||""});return this.mods.set(t.id,r),this.events.emit("mod:loaded",r),r}catch(r){this.mods.delete(t.id),e.forEach(o=>o());for(const o of this.registry.all())i.has(o.id)||this.registry.blocks.delete(o.id);throw r}}list(){return[...this.mods.values()]}}const ou={id:"crystal-garden",name:"水晶花园",version:"1.0.0",description:"为你的建筑加入一抹薄荷色水晶。",setup({blocks:s,events:t}){s.register({id:13,name:"薄荷水晶",color:"#7bd4ba",topColor:"#a2ebd4",texture:"crystal",solid:!0,transparent:!1,hardness:.55}),t.on("world:block-change",e=>{e.id===13&&t.emit("crystal:placed",{x:e.x,y:e.y,z:e.z})})}},au=[ou];function lu(s){for(const t of au)s.register(t);return s.list()}const fs=96,ll=40,Bs=9;function Gc(s){const t=String(s);let e=2166136261;for(let n=0;n<t.length;n++)e=Math.imul(e^t.charCodeAt(n),16777619);return e>>>0}function Ot(s,t,e,n=0){let i=Math.imul(s|0,374761393)^Math.imul(t|0,668265263)^e^Math.imul(n,1274126177);return i=Math.imul(i^i>>>13,1274126177),((i^i>>>16)>>>0)/4294967295}const Bo=s=>s*s*(3-2*s);function cl(s,t,e){const n=Math.floor(s),i=Math.floor(t),r=Bo(s-n),o=Bo(t-i),a=Ot(n,i,e),l=Ot(n+1,i,e),c=Ot(n,i+1,e),h=Ot(n+1,i+1,e);return(a+(l-a)*r)*(1-o)+(c+(h-c)*r)*o}function hl(s,t,e){const n=cl(s/24,t/24,e),i=cl(s/9,t/9,e^913),r=Math.max(0,-t-8)/40,o=Math.sqrt(((s+2)/18)**2+((t+3)/14)**2),a=Math.max(0,1-o)*8;let l=10+n*5+i*2+r*(6+n*8)-a;const c=Math.max(Math.abs(s-12)/7,Math.abs(t-22)/6);return c<1&&(l=12+(l-12)*Bo(c)),Math.max(4,Math.min(29,Math.floor(l)))}function ul(s){const t=Gc(s.seed),e=(n,i,r,o)=>{s.inBounds(n,i,r)&&(s.data[s.index(n,i,r)]=o)};for(let n=s.minZ;n<=s.maxZ;n++)for(let i=s.minX;i<=s.maxX;i++){const r=hl(i,n,t);for(let o=0;o<=Math.max(r,Bs);o++){let a;o===0?a=11:o>r?a=10:o===r?a=r<=Bs+1?6:1:o>r-3?a=r<=Bs+1?6:2:a=Ot(i+o*17,n-o*13,t,7)>.962?12:3,e(i,o,n,a)}}for(let n=-44;n<=42;n+=6)for(let i=-44;i<=42;i+=6){if(Ot(i,n,t,31)<.35)continue;const r=i+Math.floor(Ot(i,n,t,32)*3),o=n+Math.floor(Ot(i,n,t,33)*3),a=hl(r,o,t);if(a<=Bs+1||Math.abs(r-12)<6&&Math.abs(o-22)<6)continue;const l=4+(Ot(r,o,t,34)>.65?1:0);for(let c=l-2;c<=l+1;c++){const h=c>=l?1:2;for(let d=-h;d<=h;d++)for(let u=-h;u<=h;u++)Math.abs(d)===h&&Math.abs(u)===h&&(c===l+1||Ot(r+d,o+u,t,c)<.4)||s.getBlock(r+d,a+c,o+u)===0&&e(r+d,a+c,o+u,5)}for(let c=1;c<=l;c++)e(r,a+c,o,4)}}const Ur=192,dl=Object.freeze([{key:"volcano",name:"黑曜石火山"},{key:"arch",name:"巨石天门"},{key:"mesa",name:"层岩峡谷"},{key:"ice_spires",name:"冰晶群峰"},{key:"floating_island",name:"浮空花园"}]),cu=s=>s*s*(3-2*s),fl=s=>Math.max(0,Math.min(1,s)),Wc=(s,t,e)=>s+(t-s)*e;function hu(s,t,e){if(Ot(s,t,e,401)<.16)return null;const n=s*Ur+50+Math.floor(Ot(s,t,e,402)*92),i=t*Ur+50+Math.floor(Ot(s,t,e,403)*92),r=36+Math.floor(Ot(s,t,e,404)*7);return Math.hypot(n-12,i-22)<r+64?null:{...dl[Math.min(4,Math.floor(Ot(s,t,e,405)*dl.length))],x:n,z:i,radius:r,base:29+Math.floor(Ot(s,t,e,406)*5),rotation:Ot(s,t,e,407)>.5?1:0}}function Xc(s,t,e){const n=hu(Math.floor(s/Ur),Math.floor(t/Ur),e);return n&&Math.hypot(s-n.x,t-n.z)<=n.radius?n:null}function uu(s,t,e){const n=Xc(s,t,e);if(!n)return null;const i=s-n.x,r=t-n.z,o=n.rotation?r:i,a=n.rotation?i:r,l=Math.hypot(i,r),c=cu(fl((n.radius-l)/10)),h={landmark:n,u:o,v:a,distance:l,blend:c,height:n.base};switch(n.key){case"volcano":{h.height=l<7?49:l<11?64-(l-7)*.35:Wc(62,n.base,fl((l-11)/(n.radius-15))),h.biome="mountains";break}case"mesa":{const d=Math.abs(a-Math.sin(o/13)*4),u=47+Math.floor((1-l/n.radius)*3)*3;h.height=d<5?20+d*.45:d<9?24+(d-5)*6:u,h.biome="desert";break}case"ice_spires":{let d=0;for(let u=0;u<7;u++){const m=u*2.399963229728653,g=u===0?0:8+u*2.1,_=u===0?6:3+Ot(n.x,n.z,e,420+u)*3,p=u===0?36:17+Ot(n.x,n.z,e,430+u)*17,f=Math.max(Math.abs(i-Math.cos(m)*g),Math.abs(r-Math.sin(m)*g))/_;d=Math.max(d,p*Math.max(0,1-f))}h.height+=d,h.biome="snow";break}case"arch":h.biome="mountains";break;case"floating_island":h.biome="plains";break}return h}function du(s,t,e){return t?{...s,height:Math.max(6,Math.min(70,Math.floor(Wc(s.height,t.height,t.blend)))),biome:t.blend>.5?e[t.biome]:s.biome,temperature:t.blend>.5&&t.biome==="desert"?.8:t.blend>.5&&t.biome==="snow"?.15:s.temperature,landmark:t.landmark,column:t}:s}function fu(s,t,e,n,i,r){const o=e.column;if(!o||o.blend<.95)return;const{landmark:a,u:l,v:c,distance:h}=o,d=e.height;if(a.key==="volcano")for(let u=Math.max(1,d-7);u<=d;u++)i(s,u,t,h<7&&u>=d-1?28:h>24&&u===d?34:27);else if(a.key==="mesa")for(let u=Math.max(1,d-22);u<=d;u++)i(s,u,t,u===d?6:u%9<2?3:24);else if(a.key==="ice_spires")for(let u=Math.max(1,a.base-2);u<=d;u++)i(s,u,t,u===d?20:u>a.base?31:3);else if(a.key==="arch"&&Math.abs(c)<=4)for(let u=1;u<=28;u++){const m=(l/24)**2+(u/28)**2,g=(l/17)**2+(u/21)**2;m<=1&&g>=1?i(s,a.base+u,t,3):m<=1&&i(s,a.base+u,t,0)}else if(a.key==="floating_island"){const u=s-a.x,m=t-a.z,g=(u/22)**2+(m/18)**2;if(g<=1){const p=Math.floor(59-Math.pow(1-g,.7)*17);for(let f=p;f<=62;f++)i(s,f,t,f===62?1:f>58?2:3);if(Math.abs(u+4)<=1&&Math.abs(m+3)<=1){const f=4-Math.abs(u+4)-Math.abs(m+3);for(let M=p-f;M<p;M++)i(s,M,t,r?13:31)}for(let f=65;f<=68;f++){const M=f>66?1:2;Math.abs(u-2)<=M&&Math.abs(m+2)<=M&&i(s,f,t,5)}if(u===2&&m===-2)for(let f=63;f<=67;f++)i(s,f,t,4);if(u===18&&Math.abs(m)<=1)for(let f=d+1;f<=62;f++)i(s,f,t,10)}}["volcano","ice_spires","mesa"].includes(a.key)&&[23,32,33].includes(n(s,d+1,t))&&i(s,d+1,t,0)}const qc=80,$c=1e6,Yc=3e7,Zn=26,pu=16,pl=Object.freeze({plains:{key:"plains",name:"草原"},forest:{key:"forest",name:"森林"},desert:{key:"desert",name:"沙漠"},snow:{key:"snow",name:"雪原"},mountains:{key:"mountains",name:"山地"},ocean:{key:"ocean",name:"海洋"},river:{key:"river",name:"河流"}}),Jn=s=>s*s*(3-2*s),Ei=(s,t,e)=>s+(t-s)*e;function gn(s,t,e){const n=Math.floor(s),i=Math.floor(t),r=Jn(s-n),o=Jn(t-i);return Ei(Ei(Ot(n,i,e),Ot(n+1,i,e),r),Ei(Ot(n,i+1,e),Ot(n+1,i+1,e),r),o)}function ml(s,t,e,n){const i=Math.floor(t),r=Jn(t-i);return Ei(gn(s,e,n^Math.imul(i,173173)),gn(s,e,n^Math.imul(i+1,173173)),r)}function Nr(s,t,e,n=2){const i=Math.hypot(s-12,t-22),r=gn(s/180,t/180,e^5243),o=gn(s/100,t/100,e^913),a=gn(s/92,t/92,e^5371),l=gn(s/86,t/86,e^7919),c=Math.abs(gn(s/72,t/72,e^9301)-.5),h=gn(s/35,t/35,e^1741),d=gn(s/11,t/11,e^8761);let u=l>.66?"mountains":o<.31?"snow":o>.66?"desert":a>.49?"forest":"plains",m=28+(h-.45)*11+(d-.5)*3;m+=Jn(Math.min(1,Math.max(0,(l-.6)*3.2)))*30,m+=gn(s/18,t/18,e^6113)*5*Jn(Math.min(1,Math.max(0,(o-.6)/.12))),r<.27&&(m=Ei(13+h*7,m,Jn(Math.max(0,(r-.18)/.09))),m<Zn-1&&(u="ocean")),c<.038&&r>.24&&l<.7&&(m=Ei(22+d*2,m,Jn(c/.038)),m<Zn&&(u="river")),i<60&&(m=Ei(30,m,Jn(Math.max(0,(i-16)/44))),u=i<20?"plains":u);const g={height:Math.max(6,Math.min(66,Math.floor(m))),biome:pl[u],temperature:o};return n>=3?du(g,uu(s,t,e),pl):g}function gl(s,t,e,n=2){return Nr(s,t,e,n).height}function mu(s,t,e,n){const i=Ot(Math.floor(s/2)+Math.floor(t/2)*7919,Math.floor(e/2),n,51),r=Ot(s+t*149,e-t*31,n,52);return r>.83?3:t<15&&i>.989?19:t<24&&i>.977?18:t<49&&i>.945?17:i>.898?12:t<21&&i<.0045&&r<.42?13:3}function Hs(s,t,e){const n=s.chunkSize,i=s.height,r=s.seedValue,o=s.generationVersion??2,a=(p,f)=>Nr(p,f,r,o),l=new Uint16Array(n*n*i),c=(p,f,M)=>(f*n+M-e)*n+p-t,h=(p,f,M)=>p>=t&&p<t+n&&M>=e&&M<e+n&&f>=0&&f<i,d=(p,f,M)=>h(p,f,M)?l[c(p,f,M)]:0,u=(p,f,M,b,S=!1)=>{h(p,f,M)&&(!S||!d(p,f,M))&&(l[c(p,f,M)]=b)};for(let p=e;p<e+n;p++)for(let f=t;f<t+n;f++){const M=a(f,p),b=M.height,S=M.biome.key,D=b<=Zn+1,T=b>Zn+1,A=Math.hypot(f-12,p-22)<16,R=Math.floor(f/64),E=Math.floor(p/64),y=R*64+12+Math.floor(Ot(R,E,r,81)*38),C=E*64+12+Math.floor(Ot(R,E,r,82)*38),W=Ot(R,E,r,83)>.67&&Math.hypot(f-y,p-C)<2.4;for(let k=0;k<=Math.max(b,Zn);k++){let B=3;k===0?B=11:k>b?B=M.temperature<.31&&k===Zn?31:10:k===b?B=S==="snow"?20:S==="desert"||D?6:S==="mountains"&&b>47?b>58?20:3:1:k>b-4?B=S==="desert"||D?6:2:S==="desert"&&k>b-8?B=24:B=mu(f,k,p,r),B===13&&!s.registry.get(13)&&(B=3),(B===6||B===3&&k<b-4)&&ml(f/5,k/4,p/5,r^27653)>.77&&(B=34),k>2&&k<=b&&!A&&(k<b-3&&ml(f/24,k/13,p/24,r^17489)>.685||W&&T&&k>=b-10)&&(B=k<6?28:0),u(f,k,p,B)}if(T&&d(f,b,p)===1&&Math.hypot(f-12,p-22)>7){const k=Ot(f,p,r,91);k>.94&&u(f,b+1,p,33),S==="plains"&&k>.993&&u(f,b+1,p,32)}if(S==="desert"&&T&&Ot(f,p,r,92)>.993){const k=2+Math.floor(Ot(f,p,r,93)*2);for(let B=1;B<=k;B++)u(f,b+B,p,23)}M.column&&fu(f,p,M,d,u,!!s.registry.get(13))}for(let p=Math.floor((e-4)/7)*7;p<e+n+4;p+=7)for(let f=Math.floor((t-4)/7)*7;f<t+n+4;f+=7){const M=f+Math.floor(Ot(f,p,r,31)*4),b=p+Math.floor(Ot(f,p,r,32)*4),S=a(M,b),D=S.height,T=S.biome.key;if(S.column?.blend>.5)continue;const A=T==="forest"?.86:T==="snow"?.48:T==="plains"?.18:0;if(Ot(f,p,r,33)>A||D<=Zn+1||Math.hypot(M-12,b-22)<8||Math.hypot(M-6,b-13)<5)continue;const R=T==="snow",E=(R?6:4)+Math.floor(Ot(f,p,r,34)*3);for(let y=R?2:E-2;y<=E+1;y++){const C=R?Math.max(0,3-Math.floor((y-2)/2)):y>=E?1:2;for(let W=-C;W<=C;W++)for(let k=-C;k<=C;k++){if(Math.abs(W)===C&&Math.abs(k)===C&&C>0&&Ot(M+W,b+k,r,y)<.45)continue;const B=d(M+W,D+y,b+k);(B===0||B===33)&&u(M+W,D+y,b+k,R?22:5)}}for(let y=1;y<=E;y++)u(M,D+y,b,R?21:4)}const m=6,g=13,_=gl(m,g,r);for(let p=3;p<=6;p++){const f=p<5?2:1;for(let M=-f;M<=f;M++)for(let b=-f;b<=f;b++){if(p===6&&Math.abs(M)+Math.abs(b)>1)continue;const S=d(m+M,_+p,g+b);(S===0||S===33)&&u(m+M,_+p,g+b,5)}}for(let p=1;p<=5;p++)u(m,_+p,g,4);for(let p=18;p<=19;p++)for(let f=17;f<=19;f++){const M=gl(f,p,r);d(f,M,p)===1&&[0,33].includes(d(f,M+1,p))&&u(f,M+1,p,32)}for(let p=Math.floor((e-8)/128);p<=Math.floor((e+n+8)/128);p++)for(let f=Math.floor((t-8)/128);f<=Math.floor((t+n+8)/128);f++){if(Ot(f,p,r,100)<.58)continue;const M=f*128+30+Math.floor(Ot(f,p,r,101)*65),b=p*128+30+Math.floor(Ot(f,p,r,102)*65),S=a(M,b),D=S.height+1;if(!(S.column?.blend>.2)&&!(D<Zn+3||D>53||Math.hypot(M-12,b-22)<22)){for(let T=-3;T<=3;T++)for(let A=-3;A<=3;A++){u(M+T,D-1,b+A,26);for(let R=0;R<=3;R++){const E=Math.abs(T)===3||Math.abs(A)===3,y=A===3&&Math.abs(T)<=1;u(M+T,D+R,b+A,E&&!y&&Ot(M+T,b+A,r,110+R)>.18+R*.18?26:0)}}u(M-1,D,b-1,30),u(M+1,D,b-1,25)}}return{x:t,z:e,data:l}}const gu=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],ps=[[1,0],[-1,0],[0,1],[0,-1]],li=(s,t,e)=>`${s},${t},${e}`;class _u{constructor({seed:t="MINT-2026",registry:e,events:n,edits:i=[],generationVersion:r=2,streamRadius:o=3,position:a,waterFlow:l=[],deferredStreaming:c=!1,workerFactory:h}={}){if(!e)throw new TypeError("World requires a block registry");this.seed=t,this.seedValue=Gc(t),this.registry=e,this.events=n,this.generationVersion=r===1?1:r===3?3:2,this.chunkSize=pu,this.height=this.generationVersion===1?ll:qc;const d=this.generationVersion===1?fs/2:this.generationVersion===3?Yc:$c;if(this.minX=this.minZ=-d,this.maxX=this.maxZ=d-1,this.streamRadius=Number.isFinite(o)?Math.max(0,Math.min(4,Math.floor(o))):3,this.chunks=new Map,this.edits=new Map,this.editsByChunk=new Map,this.dirtyChunks=new Map,this.removedChunks=new Map,this.waterQueue=new Map,this.waterLevels=new Map,this.flowElapsed=0,this.streamCenter=null,this.deferredStreaming=c&&this.generationVersion!==1,this.wantedChunks=new Map,this.pendingChunks=new Map,this.inflightChunks=new Map,this.readyChunks=new Map,this.nextRequestId=0,this.disposed=!1,this.worker=null,this.workerFailed=!1,this.generationVersion===1&&(this.data=new Uint16Array(fs*fs*ll),ul(this)),this.applyEdits(i),Array.isArray(l))for(const u of l){if(!Array.isArray(u)||u.length!==4)continue;const[m,g,_,p]=u;this.inBounds(m,g,_)&&Number.isInteger(p)&&p>=1&&p<=7&&this.edits.get(li(m,g,_))?.[3]===10&&this.waterLevels.set(li(m,g,_),p)}if(this.generationVersion===1)for(let u=this.minZ;u<=this.maxZ;u+=this.chunkSize)for(let m=this.minX;m<=this.maxX;m+=this.chunkSize)this.markChunkDirty(m,u);else this.updateStreaming(a??{x:12,z:22},{prepare:this.deferredStreaming}),this.deferredStreaming&&this.startWorker(h)}chunkKey(t,e){return`${Math.floor(t/this.chunkSize)*this.chunkSize},${Math.floor(e/this.chunkSize)*this.chunkSize}`}index(t,e,n){if(this.generationVersion===1)return(e*fs+n-this.minZ)*fs+t-this.minX;const i=this.chunkSize;return(e*i+(n%i+i)%i)*i+(t%i+i)%i}inBounds(t,e,n){return Number.isInteger(t)&&Number.isInteger(e)&&Number.isInteger(n)&&t>=this.minX&&t<=this.maxX&&n>=this.minZ&&n<=this.maxZ&&e>=0&&e<this.height}isLoaded(t,e){return this.generationVersion===1?t>=this.minX&&t<=this.maxX&&e>=this.minZ&&e<=this.maxZ:this.chunks.has(this.chunkKey(t,e))}getBlock(t,e,n){return t=Math.floor(t),e=Math.floor(e),n=Math.floor(n),e<0?11:this.inBounds(t,e,n)?this.generationVersion===1?this.data[this.index(t,e,n)]:this.chunks.get(this.chunkKey(t,n))?.data[this.index(t,e,n)]??0:0}isSolid(t,e,n){return this.generationVersion!==1&&e>=0&&e<this.height&&!this.isLoaded(t,n)?!0:this.registry.get(this.getBlock(t,e,n))?.solid===!0}rememberEdit(t,e,n,i){const r=li(t,e,n),o=this.chunkKey(t,n),a=[t,e,n,i];this.edits.set(r,a),this.editsByChunk.has(o)||this.editsByChunk.set(o,new Map),this.editsByChunk.get(o).set(r,a)}setBlock(t,e,n,i){if(!this.inBounds(t,e,n)||e===0||this.registry.get(i)?.kind!=="block"||!this.isLoaded(t,n))return!1;const r=this.getBlock(t,e,n);return r===i||r===11?!1:(this.generationVersion===1?this.data[this.index(t,e,n)]=i:this.chunks.get(this.chunkKey(t,n)).data[this.index(t,e,n)]=i,this.rememberEdit(t,e,n,i),this.waterLevels.delete(li(t,e,n)),this.markVoxelDirty(t,n),this.queueWaterAround(t,e,n),this.events?.emit("world:block-change",{x:t,y:e,z:n,previous:r,id:i}),!0)}markVoxelDirty(t,e){this.markChunkDirty(t,e);const n=(t%this.chunkSize+this.chunkSize)%this.chunkSize,i=(e%this.chunkSize+this.chunkSize)%this.chunkSize;n===0&&this.markChunkDirty(t-1,e),n===this.chunkSize-1&&this.markChunkDirty(t+1,e),i===0&&this.markChunkDirty(t,e-1),i===this.chunkSize-1&&this.markChunkDirty(t,e+1)}markChunkDirty(t,e){if(t<this.minX||t>this.maxX||e<this.minZ||e>this.maxZ||!this.isLoaded(t,e))return;const n=Math.floor(t/this.chunkSize)*this.chunkSize,i=Math.floor(e/this.chunkSize)*this.chunkSize;this.dirtyChunks.set(`${n},${i}`,{x:n,z:i})}consumeDirtyChunks(){const t=[...this.dirtyChunks.values()];return this.dirtyChunks.clear(),t}consumeRemovedChunks(){const t=[...this.removedChunks.values()];return this.removedChunks.clear(),t}updateStreaming(t,{prepare:e=!1}={}){if(this.disposed||this.generationVersion===1||!t||!Number.isFinite(t.x)||!Number.isFinite(t.z)||t.y!==void 0&&!Number.isFinite(t.y))return!1;const n=this.chunkSize,i=this.streamRadius,r=Math.floor(Math.max(this.minX,Math.min(this.maxX,t.x))/n)*n,o=Math.floor(Math.max(this.minZ,Math.min(this.maxZ,t.z))/n)*n,a=`${i}:${r},${o}`;this.streamingPosition={x:t.x,z:t.z};const l=a!==this.streamCenter;if(l){this.streamCenter=a;const c=[];for(let h=-i;h<=i;h++)for(let d=-i;d<=i;d++){const u=r+d*n,m=o+h*n;u>=this.minX&&u<=this.maxX&&m>=this.minZ&&m<=this.maxZ&&c.push({x:u,z:m,distance:d*d+h*h})}c.sort((h,d)=>h.distance-d.distance||h.z-d.z||h.x-d.x),this.wantedChunks=new Map(c.map(h=>[`${h.x},${h.z}`,h]));for(const[h,d]of this.chunks)if(!this.wantedChunks.has(h)){this.chunks.delete(h),this.dirtyChunks.delete(h),this.removedChunks.set(h,{x:d.x,z:d.z});for(const[u,m]of ps)this.markChunkDirty(d.x+u*n,d.z+m*n)}for(const h of this.readyChunks.keys())this.wantedChunks.has(h)||this.readyChunks.delete(h);for(const[h,d]of this.waterQueue)this.isLoaded(d.x,d.z)||this.waterQueue.delete(h);this.refreshPendingChunks()}if(!this.deferredStreaming){for(const[c,h]of this.pendingChunks)this.installChunk(Hs(this,h.x,h.z),c);return this.pendingChunks.clear(),l}if(e){for(const[c,h]of this.wantedChunks)Math.abs(h.x-r)<=n&&Math.abs(h.z-o)<=n&&!this.chunks.has(c)&&this.installChunk(Hs(this,h.x,h.z),c);return this.refreshPendingChunks(),l}return this.processStreaming()||l}ensureSpawnArea(t){return this.updateStreaming(t,{prepare:!0})}refreshPendingChunks(){const t=new Set([...this.inflightChunks.values()].map(e=>e.key));this.pendingChunks=new Map([...this.wantedChunks].filter(([e])=>!this.chunks.has(e)&&!this.readyChunks.has(e)&&!t.has(e)))}installChunk(t,e=`${t.x},${t.z}`){if(this.disposed||!this.wantedChunks.has(e)||this.chunks.has(e))return!1;for(const[n,i,r,o]of this.editsByChunk.get(e)?.values()??[])t.data[this.index(n,i,r)]=o;this.chunks.set(e,t),this.removedChunks.delete(e),this.readyChunks.delete(e),this.pendingChunks.delete(e),this.markChunkDirty(t.x,t.z);for(const[n,i]of ps)this.markChunkDirty(t.x+n*this.chunkSize,t.z+i*this.chunkSize);for(const[n,i,r,o]of this.editsByChunk.get(e)?.values()??[])o===10&&this.queueWaterAround(n,i,r);return!0}startWorker(t){if(!(this.disposed||this.workerFailed))try{if(!t&&typeof Worker>"u"||(this.worker=t?t():new Worker(new URL(""+new URL("ChunkWorker-DDQRYNzh.js",import.meta.url).href,import.meta.url),{type:"module"}),!this.worker))return;this.worker.onmessage=e=>{if(this.disposed)return;const n=e.data,i=this.inflightChunks.get(n?.id);if(i){if(this.inflightChunks.delete(n.id),n.error||n.x!==i.x||n.z!==i.z||!(n.data instanceof Uint16Array)||n.data.length!==this.chunkSize*this.chunkSize*this.height){this.failWorker();return}this.wantedChunks.has(i.key)&&!this.chunks.has(i.key)&&this.readyChunks.set(i.key,{x:n.x,z:n.z,data:n.data}),this.refreshPendingChunks()}},this.worker.onerror=e=>{e.preventDefault?.(),this.failWorker()},this.worker.onmessageerror=()=>this.failWorker()}catch{this.failWorker()}}failWorker(){this.worker?.terminate(),this.worker=null,this.workerFailed=!0,this.inflightChunks.clear(),this.refreshPendingChunks()}processStreaming(){if(this.disposed)return!1;const t=performance.now();[...this.inflightChunks.values()].some(n=>t-n.started>15e3)&&this.failWorker();let e=!1;for(const[n]of this.wantedChunks)if(this.readyChunks.has(n)){e=this.installChunk(this.readyChunks.get(n),n);break}if(this.worker)for(;this.inflightChunks.size+this.readyChunks.size<2&&this.pendingChunks.size;){const[n,i]=this.pendingChunks.entries().next().value;this.pendingChunks.delete(n);const r=++this.nextRequestId;this.inflightChunks.set(r,{...i,key:n,started:t});try{this.worker.postMessage({id:r,x:i.x,z:i.z,seedValue:this.seedValue,generationVersion:this.generationVersion,chunkSize:this.chunkSize,height:this.height,hasCrystal:!!this.registry.get(13)})}catch{this.failWorker();break}}else if(!e&&this.pendingChunks.size){const[n,i]=this.pendingChunks.entries().next().value;e=this.installChunk(Hs(this,i.x,i.z),n)}return e}getStreamingStats(){return{loaded:this.chunks.size,target:this.wantedChunks.size,queued:this.pendingChunks.size,generating:this.inflightChunks.size,ready:this.readyChunks.size,worker:!!this.worker}}dispose(){this.disposed=!0,this.worker?.terminate(),this.worker=null,this.pendingChunks.clear(),this.inflightChunks.clear(),this.readyChunks.clear(),this.wantedChunks.clear(),this.chunks.clear(),this.dirtyChunks.clear(),this.removedChunks.clear(),this.waterQueue.clear()}getBiome(t,e){return this.generationVersion===1?{key:"plains",name:"静谧原野"}:Nr(t,e,this.seedValue,this.generationVersion).biome}getLandmark(t,e){return this.generationVersion===3?Xc(t,e,this.seedValue):null}getTerrainHeight(t,e){return this.generationVersion===1?this.getSurfaceY(t,e):Nr(t,e,this.seedValue,this.generationVersion).height}getSurfaceY(t,e){if(this.generationVersion!==1&&!this.isLoaded(t,e))return this.getTerrainHeight(t,e);for(let n=this.height-1;n>=0;n--)if(this.registry.get(this.getBlock(t,n,e))?.solid===!0)return n;return 0}getSpawn(){return{x:12+.5,y:this.getSurfaceY(12,22)+1.02,z:22+.5}}getEdits(){return[...this.edits.values()].map(t=>[...t])}replaceEdits(t){if(!Array.isArray(t))return;const e=[...this.edits.values()];if(this.edits.clear(),this.editsByChunk.clear(),this.waterQueue.clear(),this.waterLevels.clear(),this.generationVersion===1){ul(this);for(const[n,,i]of e)this.markVoxelDirty(n,i)}else{const n=new Map;for(const[i,r,o]of e){const a=this.chunkKey(i,o),l=this.chunks.get(a);l&&(n.has(a)||n.set(a,Hs(this,l.x,l.z)),l.data[this.index(i,r,o)]=n.get(a).data[this.index(i,r,o)],this.markVoxelDirty(i,o))}}this.applyEdits(t)}getFlowState(){return[...this.waterLevels].map(([t,e])=>[...t.split(",").map(Number),e])}applyEdits(t){if(Array.isArray(t))for(const e of t){if(!Array.isArray(e)||e.length!==4)continue;const[n,i,r,o]=e;!this.inBounds(n,i,r)||i===0||this.registry.get(o)?.kind!=="block"||(this.rememberEdit(n,i,r,o),this.generationVersion===1?this.data[this.index(n,i,r)]=o:this.isLoaded(n,r)&&(this.chunks.get(this.chunkKey(n,r)).data[this.index(n,i,r)]=o),this.markVoxelDirty(n,r))}}queueWaterAround(t,e,n){for(const[i,r,o]of[[0,0,0],...gu]){const a=t+i,l=e+r,c=n+o;l>0&&this.isLoaded(a,c)&&this.getBlock(a,l,c)===10&&this.waterQueue.set(li(a,l,c),{x:a,y:l,z:c})}}flowInto(t,e,n,i){if(e<1||!this.isLoaded(t,n))return!1;const r=this.getBlock(t,e,n);return r!==0&&r!==33&&r!==32||!this.setBlock(t,e,n,10)?!1:(this.waterLevels.set(li(t,e,n),i),!0)}update(t){if(!Number.isFinite(t)||t<=0||(this.flowElapsed+=Math.min(t,.25),this.flowElapsed<.12))return;this.flowElapsed=0;const e=[];for(const n of this.waterQueue)if(e.push(n),e.length===64)break;for(const[n]of e)this.waterQueue.delete(n);for(const[n,{x:i,y:r,z:o}]of e){if(this.getBlock(i,r,o)!==10)continue;let a=this.waterLevels.get(n)??0;if(a){if(ps.some(([h,d])=>this.inBounds(i+h,r,o+d)&&!this.isLoaded(i+h,o+d))){this.waterQueue.set(n,{x:i,y:r,z:o});continue}let c=this.getBlock(i,r+1,o)===10?1:8;for(const[h,d]of ps)this.getBlock(i+h,r,o+d)===10&&(c=Math.min(c,(this.waterLevels.get(li(i+h,r,o+d))??0)+1));if(c>7){this.setBlock(i,r,o,0);continue}c!==a&&(a=c,this.waterLevels.set(n,a),this.queueWaterAround(i,r,o))}const l=this.getBlock(i,r-1,o);if(l===0||l===32||l===33){this.flowInto(i,r-1,o,1);continue}if(!(l===10&&a>0||a>=7))for(const[c,h]of ps)this.flowInto(i+c,r,o+h,a+1)}}}function Ho(s,t,e,n=7){const i=Math.hypot(e.x,e.y,e.z);if(!Number.isFinite(i)||i<1e-10||!Number.isFinite(n)||n<0||![t.x,t.y,t.z].every(Number.isFinite))return null;const r={x:e.x/i,y:e.y/i,z:e.z/i},o={x:Math.floor(t.x),y:Math.floor(t.y),z:Math.floor(t.z)},a={},l={},c={};for(const u of["x","y","z"])a[u]=r[u]>0?1:-1,l[u]=r[u]===0?1/0:Math.abs(1/r[u]),c[u]=r[u]===0?1/0:((r[u]>0?o[u]+1:o[u])-t[u])/r[u];let h=0,d={x:0,y:0,z:0};for(;h<=n;){const u=s.getBlock(o.x,o.y,o.z);if(u!==0&&u!==10)return{...o,id:u,normal:d,distance:h};const m=c.x<=c.y&&c.x<=c.z?"x":c.y<=c.z?"y":"z";h=c[m],o[m]+=a[m],c[m]+=l[m],d={x:0,y:0,z:0},d[m]=-a[m]}return null}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Na="170",vu=0,_l=1,yu=2,jc=1,xu=2,Ln=3,ri=0,We=1,Oe=2,ii=0,Ji=1,vl=2,yl=3,xl=4,Mu=5,xi=100,Su=101,bu=102,Eu=103,wu=104,Tu=200,Au=201,Cu=202,Ru=203,Vo=204,Go=205,Pu=206,Iu=207,Lu=208,Du=209,Uu=210,Nu=211,ku=212,Fu=213,Ou=214,Wo=0,Xo=1,qo=2,es=3,$o=4,Yo=5,jo=6,Ko=7,ka=0,zu=1,Bu=2,Nn=0,Hu=1,Vu=2,Gu=3,Wu=4,Xu=5,qu=6,$u=7,Kc=300,ns=301,is=302,Zo=303,Jo=304,Wr=306,Qo=1e3,Si=1001,ta=1002,Ne=1003,Yu=1004,Vs=1005,Mn=1006,Zr=1007,bi=1008,On=1009,Zc=1010,Jc=1011,Ds=1012,Fa=1013,Ai=1014,Dn=1015,Ns=1016,Oa=1017,za=1018,ss=1020,Qc=35902,th=1021,eh=1022,un=1023,nh=1024,ih=1025,Qi=1026,rs=1027,sh=1028,Ba=1029,rh=1030,Ha=1031,Va=1033,Sr=33776,br=33777,Er=33778,wr=33779,ea=35840,na=35841,ia=35842,sa=35843,ra=36196,oa=37492,aa=37496,la=37808,ca=37809,ha=37810,ua=37811,da=37812,fa=37813,pa=37814,ma=37815,ga=37816,_a=37817,va=37818,ya=37819,xa=37820,Ma=37821,Tr=36492,Sa=36494,ba=36495,oh=36283,Ea=36284,wa=36285,Ta=36286,ju=3200,Ku=3201,ah=0,Zu=1,Qn="",Re="srgb",as="srgb-linear",Xr="linear",ne="srgb",Di=7680,Ml=519,Ju=512,Qu=513,td=514,lh=515,ed=516,nd=517,id=518,sd=519,Aa=35044,Sl="300 es",Un=2e3,kr=2001;class ls{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const i=this._listeners[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,t);t.target=null}}}const Ie=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ar=Math.PI/180,Ca=180/Math.PI;function si(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ie[s&255]+Ie[s>>8&255]+Ie[s>>16&255]+Ie[s>>24&255]+"-"+Ie[t&255]+Ie[t>>8&255]+"-"+Ie[t>>16&15|64]+Ie[t>>24&255]+"-"+Ie[e&63|128]+Ie[e>>8&255]+"-"+Ie[e>>16&255]+Ie[e>>24&255]+Ie[n&255]+Ie[n>>8&255]+Ie[n>>16&255]+Ie[n>>24&255]).toLowerCase()}function Ve(s,t,e){return Math.max(t,Math.min(e,s))}function rd(s,t){return(s%t+t)%t}function Jr(s,t,e){return(1-e)*s+e*t}function yn(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function ie(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}class zt{constructor(t=0,e=0){zt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ve(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*i+t.x,this.y=r*i+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Nt{constructor(t,e,n,i,r,o,a,l,c){Nt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,l,c)}set(t,e,n,i,r,o,a,l,c){const h=this.elements;return h[0]=t,h[1]=i,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],m=n[5],g=n[8],_=i[0],p=i[3],f=i[6],M=i[1],b=i[4],S=i[7],D=i[2],T=i[5],A=i[8];return r[0]=o*_+a*M+l*D,r[3]=o*p+a*b+l*T,r[6]=o*f+a*S+l*A,r[1]=c*_+h*M+d*D,r[4]=c*p+h*b+d*T,r[7]=c*f+h*S+d*A,r[2]=u*_+m*M+g*D,r[5]=u*p+m*b+g*T,r[8]=u*f+m*S+g*A,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+i*r*c-i*o*l}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=h*o-a*c,u=a*l-h*r,m=c*r-o*l,g=e*d+n*u+i*m;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=d*_,t[1]=(i*c-h*n)*_,t[2]=(a*n-i*o)*_,t[3]=u*_,t[4]=(h*e-i*l)*_,t[5]=(i*r-a*e)*_,t[6]=m*_,t[7]=(n*l-c*e)*_,t[8]=(o*e-n*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-i*c,i*l,-i*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Qr.makeScale(t,e)),this}rotate(t){return this.premultiply(Qr.makeRotation(-t)),this}translate(t,e){return this.premultiply(Qr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Qr=new Nt;function ch(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Fr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function od(){const s=Fr("canvas");return s.style.display="block",s}const bl={};function Cs(s){s in bl||(bl[s]=!0,console.warn(s))}function ad(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function ld(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function cd(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Yt={enabled:!0,workingColorSpace:as,spaces:{},convert:function(s,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ne&&(s.r=kn(s.r),s.g=kn(s.g),s.b=kn(s.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(s.applyMatrix3(this.spaces[t].toXYZ),s.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ne&&(s.r=ts(s.r),s.g=ts(s.g),s.b=ts(s.b))),s},fromWorkingColorSpace:function(s,t){return this.convert(s,this.workingColorSpace,t)},toWorkingColorSpace:function(s,t){return this.convert(s,t,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Qn?Xr:this.spaces[s].transfer},getLuminanceCoefficients:function(s,t=this.workingColorSpace){return s.fromArray(this.spaces[t].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,t,e){return s.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}};function kn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function ts(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}const El=[.64,.33,.3,.6,.15,.06],wl=[.2126,.7152,.0722],Tl=[.3127,.329],Al=new Nt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Cl=new Nt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Yt.define({[as]:{primaries:El,whitePoint:Tl,transfer:Xr,toXYZ:Al,fromXYZ:Cl,luminanceCoefficients:wl,workingColorSpaceConfig:{unpackColorSpace:Re},outputColorSpaceConfig:{drawingBufferColorSpace:Re}},[Re]:{primaries:El,whitePoint:Tl,transfer:ne,toXYZ:Al,fromXYZ:Cl,luminanceCoefficients:wl,outputColorSpaceConfig:{drawingBufferColorSpace:Re}}});let Ui;class hd{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ui===void 0&&(Ui=Fr("canvas")),Ui.width=t.width,Ui.height=t.height;const n=Ui.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ui}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Fr("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=kn(r[o]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(kn(e[n]/255)*255):e[n]=kn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let ud=0;class hh{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ud++}),this.uuid=si(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(to(i[o].image)):r.push(to(i[o]))}else r=to(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function to(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?hd.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let dd=0;class ze extends ls{constructor(t=ze.DEFAULT_IMAGE,e=ze.DEFAULT_MAPPING,n=Si,i=Si,r=Mn,o=bi,a=un,l=On,c=ze.DEFAULT_ANISOTROPY,h=Qn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:dd++}),this.uuid=si(),this.name="",this.source=new hh(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new zt(0,0),this.repeat=new zt(1,1),this.center=new zt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Nt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Kc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Qo:t.x=t.x-Math.floor(t.x);break;case Si:t.x=t.x<0?0:1;break;case ta:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Qo:t.y=t.y-Math.floor(t.y);break;case Si:t.y=t.y<0?0:1;break;case ta:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}ze.DEFAULT_IMAGE=null;ze.DEFAULT_MAPPING=Kc;ze.DEFAULT_ANISOTROPY=1;class se{constructor(t=0,e=0,n=0,i=1){se.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*i+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const l=t.elements,c=l[0],h=l[4],d=l[8],u=l[1],m=l[5],g=l[9],_=l[2],p=l[6],f=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-_)<.01&&Math.abs(g-p)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+_)<.1&&Math.abs(g+p)<.1&&Math.abs(c+m+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(c+1)/2,S=(m+1)/2,D=(f+1)/2,T=(h+u)/4,A=(d+_)/4,R=(g+p)/4;return b>S&&b>D?b<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(b),i=T/n,r=A/n):S>D?S<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(S),n=T/i,r=R/i):D<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(D),n=A/r,i=R/r),this.set(n,i,r,e),this}let M=Math.sqrt((p-g)*(p-g)+(d-_)*(d-_)+(u-h)*(u-h));return Math.abs(M)<.001&&(M=1),this.x=(p-g)/M,this.y=(d-_)/M,this.z=(u-h)/M,this.w=Math.acos((c+m+f-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class fd extends ls{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new se(0,0,t,e),this.scissorTest=!1,this.viewport=new se(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Mn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new ze(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,i=t.textures.length;n<i;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new hh(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Ci extends fd{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class uh extends ze{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ne,this.minFilter=Ne,this.wrapR=Si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class pd extends ze{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Ne,this.minFilter=Ne,this.wrapR=Si,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ks{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,o,a){let l=n[i+0],c=n[i+1],h=n[i+2],d=n[i+3];const u=r[o+0],m=r[o+1],g=r[o+2],_=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d;return}if(a===1){t[e+0]=u,t[e+1]=m,t[e+2]=g,t[e+3]=_;return}if(d!==_||l!==u||c!==m||h!==g){let p=1-a;const f=l*u+c*m+h*g+d*_,M=f>=0?1:-1,b=1-f*f;if(b>Number.EPSILON){const D=Math.sqrt(b),T=Math.atan2(D,f*M);p=Math.sin(p*T)/D,a=Math.sin(a*T)/D}const S=a*M;if(l=l*p+u*S,c=c*p+m*S,h=h*p+g*S,d=d*p+_*S,p===1-a){const D=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=D,c*=D,h*=D,d*=D}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,i,r,o){const a=n[i],l=n[i+1],c=n[i+2],h=n[i+3],d=r[o],u=r[o+1],m=r[o+2],g=r[o+3];return t[e]=a*g+h*d+l*m-c*u,t[e+1]=l*g+h*u+c*d-a*m,t[e+2]=c*g+h*m+a*u-l*d,t[e+3]=h*g-a*d-l*u-c*m,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(i/2),d=a(r/2),u=l(n/2),m=l(i/2),g=l(r/2);switch(o){case"XYZ":this._x=u*h*d+c*m*g,this._y=c*m*d-u*h*g,this._z=c*h*g+u*m*d,this._w=c*h*d-u*m*g;break;case"YXZ":this._x=u*h*d+c*m*g,this._y=c*m*d-u*h*g,this._z=c*h*g-u*m*d,this._w=c*h*d+u*m*g;break;case"ZXY":this._x=u*h*d-c*m*g,this._y=c*m*d+u*h*g,this._z=c*h*g+u*m*d,this._w=c*h*d-u*m*g;break;case"ZYX":this._x=u*h*d-c*m*g,this._y=c*m*d+u*h*g,this._z=c*h*g-u*m*d,this._w=c*h*d+u*m*g;break;case"YZX":this._x=u*h*d+c*m*g,this._y=c*m*d+u*h*g,this._z=c*h*g-u*m*d,this._w=c*h*d-u*m*g;break;case"XZY":this._x=u*h*d-c*m*g,this._y=c*m*d-u*h*g,this._z=c*h*g+u*m*d,this._w=c*h*d+u*m*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],d=e[10],u=n+a+d;if(u>0){const m=.5/Math.sqrt(u+1);this._w=.25/m,this._x=(h-l)*m,this._y=(r-c)*m,this._z=(o-i)*m}else if(n>a&&n>d){const m=2*Math.sqrt(1+n-a-d);this._w=(h-l)/m,this._x=.25*m,this._y=(i+o)/m,this._z=(r+c)/m}else if(a>d){const m=2*Math.sqrt(1+a-n-d);this._w=(r-c)/m,this._x=(i+o)/m,this._y=.25*m,this._z=(l+h)/m}else{const m=2*Math.sqrt(1+d-n-a);this._w=(o-i)/m,this._x=(r+c)/m,this._y=(l+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ve(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+i*c-r*l,this._y=i*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-i*a,this._w=o*h-n*a-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,r=this._z,o=this._w;let a=o*t._w+n*t._x+i*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=i,this._z=r,this;const l=1-a*a;if(l<=Number.EPSILON){const m=1-e;return this._w=m*o+e*this._w,this._x=m*n+e*this._x,this._y=m*i+e*this._y,this._z=m*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,a),d=Math.sin((1-e)*h)/c,u=Math.sin(e*h)/c;return this._w=o*d+this._w*u,this._x=n*d+this._x*u,this._y=i*d+this._y*u,this._z=r*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class N{constructor(t=0,e=0,n=0){N.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Rl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Rl.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*i-a*n),h=2*(a*e-r*i),d=2*(r*n-o*e);return this.x=e+l*c+o*d-a*h,this.y=n+l*h+a*c-r*d,this.z=i+l*d+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=i*l-r*a,this.y=r*o-n*l,this.z=n*a-i*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return eo.copy(this).projectOnVector(t),this.sub(eo)}reflect(t){return this.sub(eo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Ve(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const eo=new N,Rl=new ks;class Fs{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(on.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(on.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=on.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,on):on.fromBufferAttribute(r,o),on.applyMatrix4(t.matrixWorld),this.expandByPoint(on);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Gs.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Gs.copy(n.boundingBox)),Gs.applyMatrix4(t.matrixWorld),this.union(Gs)}const i=t.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,on),on.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(ms),Ws.subVectors(this.max,ms),Ni.subVectors(t.a,ms),ki.subVectors(t.b,ms),Fi.subVectors(t.c,ms),Hn.subVectors(ki,Ni),Vn.subVectors(Fi,ki),ci.subVectors(Ni,Fi);let e=[0,-Hn.z,Hn.y,0,-Vn.z,Vn.y,0,-ci.z,ci.y,Hn.z,0,-Hn.x,Vn.z,0,-Vn.x,ci.z,0,-ci.x,-Hn.y,Hn.x,0,-Vn.y,Vn.x,0,-ci.y,ci.x,0];return!no(e,Ni,ki,Fi,Ws)||(e=[1,0,0,0,1,0,0,0,1],!no(e,Ni,ki,Fi,Ws))?!1:(Xs.crossVectors(Hn,Vn),e=[Xs.x,Xs.y,Xs.z],no(e,Ni,ki,Fi,Ws))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,on).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(on).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(An[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),An[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),An[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),An[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),An[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),An[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),An[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),An[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(An),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const An=[new N,new N,new N,new N,new N,new N,new N,new N],on=new N,Gs=new Fs,Ni=new N,ki=new N,Fi=new N,Hn=new N,Vn=new N,ci=new N,ms=new N,Ws=new N,Xs=new N,hi=new N;function no(s,t,e,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){hi.fromArray(s,r);const a=i.x*Math.abs(hi.x)+i.y*Math.abs(hi.y)+i.z*Math.abs(hi.z),l=t.dot(hi),c=e.dot(hi),h=n.dot(hi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const md=new Fs,gs=new N,io=new N;class qr{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):md.setFromPoints(t).getCenter(n);let i=0;for(let r=0,o=t.length;r<o;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;gs.subVectors(t,this.center);const e=gs.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(gs,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(io.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(gs.copy(t.center).add(io)),this.expandByPoint(gs.copy(t.center).sub(io))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Cn=new N,so=new N,qs=new N,Gn=new N,ro=new N,$s=new N,oo=new N;class dh{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Cn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Cn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Cn.copy(this.origin).addScaledVector(this.direction,e),Cn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){so.copy(t).add(e).multiplyScalar(.5),qs.copy(e).sub(t).normalize(),Gn.copy(this.origin).sub(so);const r=t.distanceTo(e)*.5,o=-this.direction.dot(qs),a=Gn.dot(this.direction),l=-Gn.dot(qs),c=Gn.lengthSq(),h=Math.abs(1-o*o);let d,u,m,g;if(h>0)if(d=o*l-a,u=o*a-l,g=r*h,d>=0)if(u>=-g)if(u<=g){const _=1/h;d*=_,u*=_,m=d*(d+o*u+2*a)+u*(o*d+u+2*l)+c}else u=r,d=Math.max(0,-(o*u+a)),m=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(o*u+a)),m=-d*d+u*(u+2*l)+c;else u<=-g?(d=Math.max(0,-(-o*r+a)),u=d>0?-r:Math.min(Math.max(-r,-l),r),m=-d*d+u*(u+2*l)+c):u<=g?(d=0,u=Math.min(Math.max(-r,-l),r),m=u*(u+2*l)+c):(d=Math.max(0,-(o*r+a)),u=d>0?r:Math.min(Math.max(-r,-l),r),m=-d*d+u*(u+2*l)+c);else u=o>0?-r:r,d=Math.max(0,-(o*u+a)),m=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(so).addScaledVector(qs,u),m}intersectSphere(t,e){Cn.subVectors(t.center,this.origin);const n=Cn.dot(this.direction),i=Cn.dot(Cn)-n*n,r=t.radius*t.radius;if(i>r)return null;const o=Math.sqrt(r-i),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,o,a,l;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,i=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,i=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,o=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,o=(t.min.y-u.y)*h),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),d>=0?(a=(t.min.z-u.z)*d,l=(t.max.z-u.z)*d):(a=(t.max.z-u.z)*d,l=(t.min.z-u.z)*d),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Cn)!==null}intersectTriangle(t,e,n,i,r){ro.subVectors(e,t),$s.subVectors(n,t),oo.crossVectors(ro,$s);let o=this.direction.dot(oo),a;if(o>0){if(i)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Gn.subVectors(this.origin,t);const l=a*this.direction.dot($s.crossVectors(Gn,$s));if(l<0)return null;const c=a*this.direction.dot(ro.cross(Gn));if(c<0||l+c>o)return null;const h=-a*Gn.dot(oo);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ue{constructor(t,e,n,i,r,o,a,l,c,h,d,u,m,g,_,p){ue.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,l,c,h,d,u,m,g,_,p)}set(t,e,n,i,r,o,a,l,c,h,d,u,m,g,_,p){const f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=i,f[1]=r,f[5]=o,f[9]=a,f[13]=l,f[2]=c,f[6]=h,f[10]=d,f[14]=u,f[3]=m,f[7]=g,f[11]=_,f[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ue().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/Oi.setFromMatrixColumn(t,0).length(),r=1/Oi.setFromMatrixColumn(t,1).length(),o=1/Oi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){const u=o*h,m=o*d,g=a*h,_=a*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=m+g*c,e[5]=u-_*c,e[9]=-a*l,e[2]=_-u*c,e[6]=g+m*c,e[10]=o*l}else if(t.order==="YXZ"){const u=l*h,m=l*d,g=c*h,_=c*d;e[0]=u+_*a,e[4]=g*a-m,e[8]=o*c,e[1]=o*d,e[5]=o*h,e[9]=-a,e[2]=m*a-g,e[6]=_+u*a,e[10]=o*l}else if(t.order==="ZXY"){const u=l*h,m=l*d,g=c*h,_=c*d;e[0]=u-_*a,e[4]=-o*d,e[8]=g+m*a,e[1]=m+g*a,e[5]=o*h,e[9]=_-u*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const u=o*h,m=o*d,g=a*h,_=a*d;e[0]=l*h,e[4]=g*c-m,e[8]=u*c+_,e[1]=l*d,e[5]=_*c+u,e[9]=m*c-g,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const u=o*l,m=o*c,g=a*l,_=a*c;e[0]=l*h,e[4]=_-u*d,e[8]=g*d+m,e[1]=d,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=m*d+g,e[10]=u-_*d}else if(t.order==="XZY"){const u=o*l,m=o*c,g=a*l,_=a*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=u*d+_,e[5]=o*h,e[9]=m*d-g,e[2]=g*d-m,e[6]=a*h,e[10]=_*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(gd,t,_d)}lookAt(t,e,n){const i=this.elements;return qe.subVectors(t,e),qe.lengthSq()===0&&(qe.z=1),qe.normalize(),Wn.crossVectors(n,qe),Wn.lengthSq()===0&&(Math.abs(n.z)===1?qe.x+=1e-4:qe.z+=1e-4,qe.normalize(),Wn.crossVectors(n,qe)),Wn.normalize(),Ys.crossVectors(qe,Wn),i[0]=Wn.x,i[4]=Ys.x,i[8]=qe.x,i[1]=Wn.y,i[5]=Ys.y,i[9]=qe.y,i[2]=Wn.z,i[6]=Ys.z,i[10]=qe.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],m=n[13],g=n[2],_=n[6],p=n[10],f=n[14],M=n[3],b=n[7],S=n[11],D=n[15],T=i[0],A=i[4],R=i[8],E=i[12],y=i[1],C=i[5],W=i[9],k=i[13],B=i[2],Z=i[6],X=i[10],et=i[14],V=i[3],rt=i[7],dt=i[11],St=i[15];return r[0]=o*T+a*y+l*B+c*V,r[4]=o*A+a*C+l*Z+c*rt,r[8]=o*R+a*W+l*X+c*dt,r[12]=o*E+a*k+l*et+c*St,r[1]=h*T+d*y+u*B+m*V,r[5]=h*A+d*C+u*Z+m*rt,r[9]=h*R+d*W+u*X+m*dt,r[13]=h*E+d*k+u*et+m*St,r[2]=g*T+_*y+p*B+f*V,r[6]=g*A+_*C+p*Z+f*rt,r[10]=g*R+_*W+p*X+f*dt,r[14]=g*E+_*k+p*et+f*St,r[3]=M*T+b*y+S*B+D*V,r[7]=M*A+b*C+S*Z+D*rt,r[11]=M*R+b*W+S*X+D*dt,r[15]=M*E+b*k+S*et+D*St,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],d=t[6],u=t[10],m=t[14],g=t[3],_=t[7],p=t[11],f=t[15];return g*(+r*l*d-i*c*d-r*a*u+n*c*u+i*a*m-n*l*m)+_*(+e*l*m-e*c*u+r*o*u-i*o*m+i*c*h-r*l*h)+p*(+e*c*d-e*a*m-r*o*d+n*o*m+r*a*h-n*c*h)+f*(-i*a*h-e*l*d+e*a*u+i*o*d-n*o*u+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=t[9],u=t[10],m=t[11],g=t[12],_=t[13],p=t[14],f=t[15],M=d*p*c-_*u*c+_*l*m-a*p*m-d*l*f+a*u*f,b=g*u*c-h*p*c-g*l*m+o*p*m+h*l*f-o*u*f,S=h*_*c-g*d*c+g*a*m-o*_*m-h*a*f+o*d*f,D=g*d*l-h*_*l-g*a*u+o*_*u+h*a*p-o*d*p,T=e*M+n*b+i*S+r*D;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/T;return t[0]=M*A,t[1]=(_*u*r-d*p*r-_*i*m+n*p*m+d*i*f-n*u*f)*A,t[2]=(a*p*r-_*l*r+_*i*c-n*p*c-a*i*f+n*l*f)*A,t[3]=(d*l*r-a*u*r-d*i*c+n*u*c+a*i*m-n*l*m)*A,t[4]=b*A,t[5]=(h*p*r-g*u*r+g*i*m-e*p*m-h*i*f+e*u*f)*A,t[6]=(g*l*r-o*p*r-g*i*c+e*p*c+o*i*f-e*l*f)*A,t[7]=(o*u*r-h*l*r+h*i*c-e*u*c-o*i*m+e*l*m)*A,t[8]=S*A,t[9]=(g*d*r-h*_*r-g*n*m+e*_*m+h*n*f-e*d*f)*A,t[10]=(o*_*r-g*a*r+g*n*c-e*_*c-o*n*f+e*a*f)*A,t[11]=(h*a*r-o*d*r-h*n*c+e*d*c+o*n*m-e*a*m)*A,t[12]=D*A,t[13]=(h*_*i-g*d*i+g*n*u-e*_*u-h*n*p+e*d*p)*A,t[14]=(g*a*i-o*_*i-g*n*l+e*_*l+o*n*p-e*a*p)*A,t[15]=(o*d*i-h*a*i+h*n*l-e*d*l-o*n*u+e*a*u)*A,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-i*l,c*l+i*a,0,c*a+i*l,h*a+n,h*l-i*o,0,c*l-i*a,h*l+i*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,o){return this.set(1,n,r,0,t,1,o,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,d=a+a,u=r*c,m=r*h,g=r*d,_=o*h,p=o*d,f=a*d,M=l*c,b=l*h,S=l*d,D=n.x,T=n.y,A=n.z;return i[0]=(1-(_+f))*D,i[1]=(m+S)*D,i[2]=(g-b)*D,i[3]=0,i[4]=(m-S)*T,i[5]=(1-(u+f))*T,i[6]=(p+M)*T,i[7]=0,i[8]=(g+b)*A,i[9]=(p-M)*A,i[10]=(1-(u+_))*A,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let r=Oi.set(i[0],i[1],i[2]).length();const o=Oi.set(i[4],i[5],i[6]).length(),a=Oi.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],an.copy(this);const c=1/r,h=1/o,d=1/a;return an.elements[0]*=c,an.elements[1]*=c,an.elements[2]*=c,an.elements[4]*=h,an.elements[5]*=h,an.elements[6]*=h,an.elements[8]*=d,an.elements[9]*=d,an.elements[10]*=d,e.setFromRotationMatrix(an),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,i,r,o,a=Un){const l=this.elements,c=2*r/(e-t),h=2*r/(n-i),d=(e+t)/(e-t),u=(n+i)/(n-i);let m,g;if(a===Un)m=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===kr)m=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=g,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,o,a=Un){const l=this.elements,c=1/(e-t),h=1/(n-i),d=1/(o-r),u=(e+t)*c,m=(n+i)*h;let g,_;if(a===Un)g=(o+r)*d,_=-2*d;else if(a===kr)g=r*d,_=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-m,l[2]=0,l[6]=0,l[10]=_,l[14]=-g,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Oi=new N,an=new ue,gd=new N(0,0,0),_d=new N(1,1,1),Wn=new N,Ys=new N,qe=new N,Pl=new ue,Il=new ks;class En{constructor(t=0,e=0,n=0,i=En.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],o=i[4],a=i[8],l=i[1],c=i[5],h=i[9],d=i[2],u=i[6],m=i[10];switch(e){case"XYZ":this._y=Math.asin(Ve(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Ve(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ve(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,m),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Ve(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Ve(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,m));break;case"XZY":this._z=Math.asin(-Ve(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Pl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Pl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Il.setFromEuler(this),this.setFromQuaternion(Il,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}En.DEFAULT_ORDER="XYZ";class fh{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let vd=0;const Ll=new N,zi=new ks,Rn=new ue,js=new N,_s=new N,yd=new N,xd=new ks,Dl=new N(1,0,0),Ul=new N(0,1,0),Nl=new N(0,0,1),kl={type:"added"},Md={type:"removed"},Bi={type:"childadded",child:null},ao={type:"childremoved",child:null};class Ee extends ls{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:vd++}),this.uuid=si(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ee.DEFAULT_UP.clone();const t=new N,e=new En,n=new ks,i=new N(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ue},normalMatrix:{value:new Nt}}),this.matrix=new ue,this.matrixWorld=new ue,this.matrixAutoUpdate=Ee.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ee.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new fh,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return zi.setFromAxisAngle(t,e),this.quaternion.multiply(zi),this}rotateOnWorldAxis(t,e){return zi.setFromAxisAngle(t,e),this.quaternion.premultiply(zi),this}rotateX(t){return this.rotateOnAxis(Dl,t)}rotateY(t){return this.rotateOnAxis(Ul,t)}rotateZ(t){return this.rotateOnAxis(Nl,t)}translateOnAxis(t,e){return Ll.copy(t).applyQuaternion(this.quaternion),this.position.add(Ll.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Dl,t)}translateY(t){return this.translateOnAxis(Ul,t)}translateZ(t){return this.translateOnAxis(Nl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Rn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?js.copy(t):js.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),_s.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Rn.lookAt(_s,js,this.up):Rn.lookAt(js,_s,this.up),this.quaternion.setFromRotationMatrix(Rn),i&&(Rn.extractRotation(i.matrixWorld),zi.setFromRotationMatrix(Rn),this.quaternion.premultiply(zi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(kl),Bi.child=t,this.dispatchEvent(Bi),Bi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Md),ao.child=t,this.dispatchEvent(ao),ao.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Rn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Rn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Rn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(kl),Bi.child=t,this.dispatchEvent(Bi),Bi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_s,t,yd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(_s,xd,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));i.material=a}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];i.animations.push(r(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),d=o(t.shapes),u=o(t.skeletons),m=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),m.length>0&&(n.animations=m),g.length>0&&(n.nodes=g)}return n.object=i,n;function o(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}Ee.DEFAULT_UP=new N(0,1,0);Ee.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ee.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const ln=new N,Pn=new N,lo=new N,In=new N,Hi=new N,Vi=new N,Fl=new N,co=new N,ho=new N,uo=new N,fo=new se,po=new se,mo=new se;class je{constructor(t=new N,e=new N,n=new N){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),ln.subVectors(t,e),i.cross(ln);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){ln.subVectors(i,e),Pn.subVectors(n,e),lo.subVectors(t,e);const o=ln.dot(ln),a=ln.dot(Pn),l=ln.dot(lo),c=Pn.dot(Pn),h=Pn.dot(lo),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;const u=1/d,m=(c*l-a*h)*u,g=(o*h-a*l)*u;return r.set(1-m-g,g,m)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,In)===null?!1:In.x>=0&&In.y>=0&&In.x+In.y<=1}static getInterpolation(t,e,n,i,r,o,a,l){return this.getBarycoord(t,e,n,i,In)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,In.x),l.addScaledVector(o,In.y),l.addScaledVector(a,In.z),l)}static getInterpolatedAttribute(t,e,n,i,r,o){return fo.setScalar(0),po.setScalar(0),mo.setScalar(0),fo.fromBufferAttribute(t,e),po.fromBufferAttribute(t,n),mo.fromBufferAttribute(t,i),o.setScalar(0),o.addScaledVector(fo,r.x),o.addScaledVector(po,r.y),o.addScaledVector(mo,r.z),o}static isFrontFacing(t,e,n,i){return ln.subVectors(n,e),Pn.subVectors(t,e),ln.cross(Pn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ln.subVectors(this.c,this.b),Pn.subVectors(this.a,this.b),ln.cross(Pn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return je.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return je.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return je.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return je.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return je.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let o,a;Hi.subVectors(i,n),Vi.subVectors(r,n),co.subVectors(t,n);const l=Hi.dot(co),c=Vi.dot(co);if(l<=0&&c<=0)return e.copy(n);ho.subVectors(t,i);const h=Hi.dot(ho),d=Vi.dot(ho);if(h>=0&&d<=h)return e.copy(i);const u=l*d-h*c;if(u<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(n).addScaledVector(Hi,o);uo.subVectors(t,r);const m=Hi.dot(uo),g=Vi.dot(uo);if(g>=0&&m<=g)return e.copy(r);const _=m*c-l*g;if(_<=0&&c>=0&&g<=0)return a=c/(c-g),e.copy(n).addScaledVector(Vi,a);const p=h*g-m*d;if(p<=0&&d-h>=0&&m-g>=0)return Fl.subVectors(r,i),a=(d-h)/(d-h+(m-g)),e.copy(i).addScaledVector(Fl,a);const f=1/(p+_+u);return o=_*f,a=u*f,e.copy(n).addScaledVector(Hi,o).addScaledVector(Vi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const ph={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Xn={h:0,s:0,l:0},Ks={h:0,s:0,l:0};function go(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class It{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Re){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Yt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=Yt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Yt.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=Yt.workingColorSpace){if(t=rd(t,1),e=Ve(e,0,1),n=Ve(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=go(o,r,t+1/3),this.g=go(o,r,t),this.b=go(o,r,t-1/3)}return Yt.toWorkingColorSpace(this,i),this}setStyle(t,e=Re){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Re){const n=ph[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=kn(t.r),this.g=kn(t.g),this.b=kn(t.b),this}copyLinearToSRGB(t){return this.r=ts(t.r),this.g=ts(t.g),this.b=ts(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Re){return Yt.fromWorkingColorSpace(Le.copy(this),t),Math.round(Ve(Le.r*255,0,255))*65536+Math.round(Ve(Le.g*255,0,255))*256+Math.round(Ve(Le.b*255,0,255))}getHexString(t=Re){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Yt.workingColorSpace){Yt.fromWorkingColorSpace(Le.copy(this),e);const n=Le.r,i=Le.g,r=Le.b,o=Math.max(n,i,r),a=Math.min(n,i,r);let l,c;const h=(a+o)/2;if(a===o)l=0,c=0;else{const d=o-a;switch(c=h<=.5?d/(o+a):d/(2-o-a),o){case n:l=(i-r)/d+(i<r?6:0);break;case i:l=(r-n)/d+2;break;case r:l=(n-i)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Yt.workingColorSpace){return Yt.fromWorkingColorSpace(Le.copy(this),e),t.r=Le.r,t.g=Le.g,t.b=Le.b,t}getStyle(t=Re){Yt.fromWorkingColorSpace(Le.copy(this),t);const e=Le.r,n=Le.g,i=Le.b;return t!==Re?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Xn),this.setHSL(Xn.h+t,Xn.s+e,Xn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Xn),t.getHSL(Ks);const n=Jr(Xn.h,Ks.h,e),i=Jr(Xn.s,Ks.s,e),r=Jr(Xn.l,Ks.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Le=new It;It.NAMES=ph;let Sd=0;class Ii extends ls{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Sd++}),this.uuid=si(),this.name="",this.blending=Ji,this.side=ri,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Vo,this.blendDst=Go,this.blendEquation=xi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new It(0,0,0),this.blendAlpha=0,this.depthFunc=es,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ml,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Di,this.stencilZFail=Di,this.stencilZPass=Di,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ji&&(n.blending=this.blending),this.side!==ri&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Vo&&(n.blendSrc=this.blendSrc),this.blendDst!==Go&&(n.blendDst=this.blendDst),this.blendEquation!==xi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==es&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ml&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Di&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Di&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Di&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(e){const r=i(t.textures),o=i(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class _n extends Ii{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new It(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new En,this.combine=ka,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ye=new N,Zs=new zt;class dn{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Aa,this.updateRanges=[],this.gpuType=Dn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Zs.fromBufferAttribute(this,e),Zs.applyMatrix3(t),this.setXY(e,Zs.x,Zs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix3(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyMatrix4(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.applyNormalMatrix(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ye.fromBufferAttribute(this,e),ye.transformDirection(t),this.setXYZ(e,ye.x,ye.y,ye.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=yn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ie(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=yn(e,this.array)),e}setX(t,e){return this.normalized&&(e=ie(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=yn(e,this.array)),e}setY(t,e){return this.normalized&&(e=ie(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=yn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ie(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=yn(e,this.array)),e}setW(t,e){return this.normalized&&(e=ie(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=ie(e,this.array),n=ie(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=ie(e,this.array),n=ie(n,this.array),i=ie(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=ie(e,this.array),n=ie(n,this.array),i=ie(i,this.array),r=ie(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Aa&&(t.usage=this.usage),t}}class mh extends dn{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class gh extends dn{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ve extends dn{constructor(t,e,n){super(new Float32Array(t),e,n)}}let bd=0;const Qe=new ue,_o=new Ee,Gi=new N,$e=new Fs,vs=new Fs,Ce=new N;class Ke extends ls{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:bd++}),this.uuid=si(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(ch(t)?gh:mh)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Nt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Qe.makeRotationFromQuaternion(t),this.applyMatrix4(Qe),this}rotateX(t){return Qe.makeRotationX(t),this.applyMatrix4(Qe),this}rotateY(t){return Qe.makeRotationY(t),this.applyMatrix4(Qe),this}rotateZ(t){return Qe.makeRotationZ(t),this.applyMatrix4(Qe),this}translate(t,e,n){return Qe.makeTranslation(t,e,n),this.applyMatrix4(Qe),this}scale(t,e,n){return Qe.makeScale(t,e,n),this.applyMatrix4(Qe),this}lookAt(t){return _o.lookAt(t),_o.updateMatrix(),this.applyMatrix4(_o.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Gi).negate(),this.translate(Gi.x,Gi.y,Gi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const o=t[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ve(n,3))}else{for(let n=0,i=e.count;n<i;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Fs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];$e.setFromBufferAttribute(r),this.morphTargetsRelative?(Ce.addVectors(this.boundingBox.min,$e.min),this.boundingBox.expandByPoint(Ce),Ce.addVectors(this.boundingBox.max,$e.max),this.boundingBox.expandByPoint(Ce)):(this.boundingBox.expandByPoint($e.min),this.boundingBox.expandByPoint($e.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new qr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){const n=this.boundingSphere.center;if($e.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];vs.setFromBufferAttribute(a),this.morphTargetsRelative?(Ce.addVectors($e.min,vs.min),$e.expandByPoint(Ce),Ce.addVectors($e.max,vs.max),$e.expandByPoint(Ce)):($e.expandByPoint(vs.min),$e.expandByPoint(vs.max))}$e.getCenter(n);let i=0;for(let r=0,o=t.count;r<o;r++)Ce.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Ce));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Ce.fromBufferAttribute(a,c),l&&(Gi.fromBufferAttribute(t,c),Ce.add(Gi)),i=Math.max(i,n.distanceToSquared(Ce))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new dn(new Float32Array(4*n.count),4));const o=this.getAttribute("tangent"),a=[],l=[];for(let R=0;R<n.count;R++)a[R]=new N,l[R]=new N;const c=new N,h=new N,d=new N,u=new zt,m=new zt,g=new zt,_=new N,p=new N;function f(R,E,y){c.fromBufferAttribute(n,R),h.fromBufferAttribute(n,E),d.fromBufferAttribute(n,y),u.fromBufferAttribute(r,R),m.fromBufferAttribute(r,E),g.fromBufferAttribute(r,y),h.sub(c),d.sub(c),m.sub(u),g.sub(u);const C=1/(m.x*g.y-g.x*m.y);isFinite(C)&&(_.copy(h).multiplyScalar(g.y).addScaledVector(d,-m.y).multiplyScalar(C),p.copy(d).multiplyScalar(m.x).addScaledVector(h,-g.x).multiplyScalar(C),a[R].add(_),a[E].add(_),a[y].add(_),l[R].add(p),l[E].add(p),l[y].add(p))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let R=0,E=M.length;R<E;++R){const y=M[R],C=y.start,W=y.count;for(let k=C,B=C+W;k<B;k+=3)f(t.getX(k+0),t.getX(k+1),t.getX(k+2))}const b=new N,S=new N,D=new N,T=new N;function A(R){D.fromBufferAttribute(i,R),T.copy(D);const E=a[R];b.copy(E),b.sub(D.multiplyScalar(D.dot(E))).normalize(),S.crossVectors(T,E);const C=S.dot(l[R])<0?-1:1;o.setXYZW(R,b.x,b.y,b.z,C)}for(let R=0,E=M.length;R<E;++R){const y=M[R],C=y.start,W=y.count;for(let k=C,B=C+W;k<B;k+=3)A(t.getX(k+0)),A(t.getX(k+1)),A(t.getX(k+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new dn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,m=n.count;u<m;u++)n.setXYZ(u,0,0,0);const i=new N,r=new N,o=new N,a=new N,l=new N,c=new N,h=new N,d=new N;if(t)for(let u=0,m=t.count;u<m;u+=3){const g=t.getX(u+0),_=t.getX(u+1),p=t.getX(u+2);i.fromBufferAttribute(e,g),r.fromBufferAttribute(e,_),o.fromBufferAttribute(e,p),h.subVectors(o,r),d.subVectors(i,r),h.cross(d),a.fromBufferAttribute(n,g),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,p),a.add(h),l.add(h),c.add(h),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let u=0,m=e.count;u<m;u+=3)i.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),o.fromBufferAttribute(e,u+2),h.subVectors(o,r),d.subVectors(i,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ce.fromBufferAttribute(t,e),Ce.normalize(),t.setXYZ(e,Ce.x,Ce.y,Ce.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,d=a.normalized,u=new c.constructor(l.length*h);let m=0,g=0;for(let _=0,p=l.length;_<p;_++){a.isInterleavedBufferAttribute?m=l[_]*a.data.stride+a.offset:m=l[_]*h;for(let f=0;f<h;f++)u[g++]=c[m++]}return new dn(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ke,n=this.index.array,i=this.attributes;for(const a in i){const l=i[a],c=t(l,n);e.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let h=0,d=c.length;h<d;h++){const u=c[h],m=t(u,n);l.push(m)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const i={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){const m=c[d];h.push(m.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const c in i){const h=i[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],d=r[c];for(let u=0,m=d.length;u<m;u++)h.push(d[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,h=o.length;c<h;c++){const d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ol=new ue,ui=new dh,Js=new qr,zl=new N,Qs=new N,tr=new N,er=new N,vo=new N,nr=new N,Bl=new N,ir=new N;class me extends Ee{constructor(t=new Ke,e=new _n){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){const a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const a=this.morphTargetInfluences;if(r&&a){nr.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=a[l],d=r[l];h!==0&&(vo.fromBufferAttribute(d,t),o?nr.addScaledVector(vo,h):nr.addScaledVector(vo.sub(e),h))}e.add(nr)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Js.copy(n.boundingSphere),Js.applyMatrix4(r),ui.copy(t.ray).recast(t.near),!(Js.containsPoint(ui.origin)===!1&&(ui.intersectSphere(Js,zl)===null||ui.origin.distanceToSquared(zl)>(t.far-t.near)**2))&&(Ol.copy(r).invert(),ui.copy(t.ray).applyMatrix4(Ol),!(n.boundingBox!==null&&ui.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ui)))}_computeIntersections(t,e,n){let i;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,m=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,_=u.length;g<_;g++){const p=u[g],f=o[p.materialIndex],M=Math.max(p.start,m.start),b=Math.min(a.count,Math.min(p.start+p.count,m.start+m.count));for(let S=M,D=b;S<D;S+=3){const T=a.getX(S),A=a.getX(S+1),R=a.getX(S+2);i=sr(this,f,t,n,c,h,d,T,A,R),i&&(i.faceIndex=Math.floor(S/3),i.face.materialIndex=p.materialIndex,e.push(i))}}else{const g=Math.max(0,m.start),_=Math.min(a.count,m.start+m.count);for(let p=g,f=_;p<f;p+=3){const M=a.getX(p),b=a.getX(p+1),S=a.getX(p+2);i=sr(this,o,t,n,c,h,d,M,b,S),i&&(i.faceIndex=Math.floor(p/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(o))for(let g=0,_=u.length;g<_;g++){const p=u[g],f=o[p.materialIndex],M=Math.max(p.start,m.start),b=Math.min(l.count,Math.min(p.start+p.count,m.start+m.count));for(let S=M,D=b;S<D;S+=3){const T=S,A=S+1,R=S+2;i=sr(this,f,t,n,c,h,d,T,A,R),i&&(i.faceIndex=Math.floor(S/3),i.face.materialIndex=p.materialIndex,e.push(i))}}else{const g=Math.max(0,m.start),_=Math.min(l.count,m.start+m.count);for(let p=g,f=_;p<f;p+=3){const M=p,b=p+1,S=p+2;i=sr(this,o,t,n,c,h,d,M,b,S),i&&(i.faceIndex=Math.floor(p/3),e.push(i))}}}}function Ed(s,t,e,n,i,r,o,a){let l;if(t.side===We?l=n.intersectTriangle(o,r,i,!0,a):l=n.intersectTriangle(i,r,o,t.side===ri,a),l===null)return null;ir.copy(a),ir.applyMatrix4(s.matrixWorld);const c=e.ray.origin.distanceTo(ir);return c<e.near||c>e.far?null:{distance:c,point:ir.clone(),object:s}}function sr(s,t,e,n,i,r,o,a,l,c){s.getVertexPosition(a,Qs),s.getVertexPosition(l,tr),s.getVertexPosition(c,er);const h=Ed(s,t,e,n,Qs,tr,er,Bl);if(h){const d=new N;je.getBarycoord(Bl,Qs,tr,er,d),i&&(h.uv=je.getInterpolatedAttribute(i,a,l,c,d,new zt)),r&&(h.uv1=je.getInterpolatedAttribute(r,a,l,c,d,new zt)),o&&(h.normal=je.getInterpolatedAttribute(o,a,l,c,d,new N),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a,b:l,c,normal:new N,materialIndex:0};je.getNormal(Qs,tr,er,u.normal),h.face=u,h.barycoord=d}return h}class tn extends Ke{constructor(t=1,e=1,n=1,i=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:o};const a=this;i=Math.floor(i),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],h=[],d=[];let u=0,m=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,i,o,2),g("x","z","y",1,-1,t,n,-e,i,o,3),g("x","y","z",1,-1,t,e,n,i,r,4),g("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new ve(c,3)),this.setAttribute("normal",new ve(h,3)),this.setAttribute("uv",new ve(d,2));function g(_,p,f,M,b,S,D,T,A,R,E){const y=S/A,C=D/R,W=S/2,k=D/2,B=T/2,Z=A+1,X=R+1;let et=0,V=0;const rt=new N;for(let dt=0;dt<X;dt++){const St=dt*C-k;for(let Bt=0;Bt<Z;Bt++){const re=Bt*y-W;rt[_]=re*M,rt[p]=St*b,rt[f]=B,c.push(rt.x,rt.y,rt.z),rt[_]=0,rt[p]=0,rt[f]=T>0?1:-1,h.push(rt.x,rt.y,rt.z),d.push(Bt/A),d.push(1-dt/R),et+=1}}for(let dt=0;dt<R;dt++)for(let St=0;St<A;St++){const Bt=u+St+Z*dt,re=u+St+Z*(dt+1),$=u+(St+1)+Z*(dt+1),nt=u+(St+1)+Z*dt;l.push(Bt,re,nt),l.push(re,$,nt),V+=6}a.addGroup(m,V,E),m+=V,u+=et}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new tn(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function os(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Fe(s){const t={};for(let e=0;e<s.length;e++){const n=os(s[e]);for(const i in n)t[i]=n[i]}return t}function wd(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function _h(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Yt.workingColorSpace}const Td={clone:os,merge:Fe};var Ad=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Cd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class oi extends Ii{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Ad,this.fragmentShader=Cd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=os(t.uniforms),this.uniformsGroups=wd(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const o=this.uniforms[i].value;o&&o.isTexture?e.uniforms[i]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[i]={type:"m4",value:o.toArray()}:e.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class vh extends Ee{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ue,this.projectionMatrix=new ue,this.projectionMatrixInverse=new ue,this.coordinateSystem=Un}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const qn=new N,Hl=new zt,Vl=new zt;class Ge extends vh{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Ca*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Ar*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Ca*2*Math.atan(Math.tan(Ar*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){qn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(qn.x,qn.y).multiplyScalar(-t/qn.z),qn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(qn.x,qn.y).multiplyScalar(-t/qn.z)}getViewSize(t,e){return this.getViewBounds(t,Hl,Vl),e.subVectors(Vl,Hl)}setViewOffset(t,e,n,i,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Ar*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*i/l,e-=o.offsetY*n/c,i*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Wi=-90,Xi=1;class Rd extends Ee{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new Ge(Wi,Xi,t,e);i.layers=this.layers,this.add(i);const r=new Ge(Wi,Xi,t,e);r.layers=this.layers,this.add(r);const o=new Ge(Wi,Xi,t,e);o.layers=this.layers,this.add(o);const a=new Ge(Wi,Xi,t,e);a.layers=this.layers,this.add(a);const l=new Ge(Wi,Xi,t,e);l.layers=this.layers,this.add(l);const c=new Ge(Wi,Xi,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,o,a,l]=e;for(const c of e)this.remove(c);if(t===Un)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===kr)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),m=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,o),t.setRenderTarget(n,2,i),t.render(e,a),t.setRenderTarget(n,3,i),t.render(e,l),t.setRenderTarget(n,4,i),t.render(e,c),n.texture.generateMipmaps=_,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(d,u,m),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class yh extends ze{constructor(t,e,n,i,r,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:ns,super(t,e,n,i,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Pd extends Ci{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new yh(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Mn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new tn(5,5,5),r=new oi({name:"CubemapFromEquirect",uniforms:os(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:We,blending:ii});r.uniforms.tEquirect.value=e;const o=new me(i,r),a=e.minFilter;return e.minFilter===bi&&(e.minFilter=Mn),new Rd(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,i){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,i);t.setRenderTarget(r)}}const yo=new N,Id=new N,Ld=new Nt;class vi{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=yo.subVectors(n,e).cross(Id.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(yo),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Ld.getNormalMatrix(t),i=this.coplanarPoint(yo).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const di=new qr,rr=new N;class Ga{constructor(t=new vi,e=new vi,n=new vi,i=new vi,r=new vi,o=new vi){this.planes=[t,e,n,i,r,o]}set(t,e,n,i,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(i),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Un){const n=this.planes,i=t.elements,r=i[0],o=i[1],a=i[2],l=i[3],c=i[4],h=i[5],d=i[6],u=i[7],m=i[8],g=i[9],_=i[10],p=i[11],f=i[12],M=i[13],b=i[14],S=i[15];if(n[0].setComponents(l-r,u-c,p-m,S-f).normalize(),n[1].setComponents(l+r,u+c,p+m,S+f).normalize(),n[2].setComponents(l+o,u+h,p+g,S+M).normalize(),n[3].setComponents(l-o,u-h,p-g,S-M).normalize(),n[4].setComponents(l-a,u-d,p-_,S-b).normalize(),e===Un)n[5].setComponents(l+a,u+d,p+_,S+b).normalize();else if(e===kr)n[5].setComponents(a,d,_,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),di.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),di.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(di)}intersectsSprite(t){return di.center.set(0,0,0),di.radius=.7071067811865476,di.applyMatrix4(t.matrixWorld),this.intersectsSphere(di)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(rr.x=i.normal.x>0?t.max.x:t.min.x,rr.y=i.normal.y>0?t.max.y:t.min.y,rr.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(rr)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function xh(){let s=null,t=!1,e=null,n=null;function i(r,o){e(r,o),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Dd(s){const t=new WeakMap;function e(a,l){const c=a.array,h=a.usage,d=c.byteLength,u=s.createBuffer();s.bindBuffer(l,u),s.bufferData(l,c,h),a.onUploadCallback();let m;if(c instanceof Float32Array)m=s.FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?m=s.HALF_FLOAT:m=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)m=s.SHORT;else if(c instanceof Uint32Array)m=s.UNSIGNED_INT;else if(c instanceof Int32Array)m=s.INT;else if(c instanceof Int8Array)m=s.BYTE;else if(c instanceof Uint8Array)m=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)m=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:u,type:m,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function n(a,l,c){const h=l.array,d=l.updateRanges;if(s.bindBuffer(c,a),d.length===0)s.bufferSubData(c,0,h);else{d.sort((m,g)=>m.start-g.start);let u=0;for(let m=1;m<d.length;m++){const g=d[u],_=d[m];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++u,d[u]=_)}d.length=u+1;for(let m=0,g=d.length;m<g;m++){const _=d[m];s.bufferSubData(c,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const l=t.get(a);l&&(s.deleteBuffer(l.buffer),t.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const c=t.get(a);if(c===void 0)t.set(a,e(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:i,remove:r,update:o}}class wi extends Ke{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(i),c=a+1,h=l+1,d=t/a,u=e/l,m=[],g=[],_=[],p=[];for(let f=0;f<h;f++){const M=f*u-o;for(let b=0;b<c;b++){const S=b*d-r;g.push(S,-M,0),_.push(0,0,1),p.push(b/a),p.push(1-f/l)}}for(let f=0;f<l;f++)for(let M=0;M<a;M++){const b=M+c*f,S=M+c*(f+1),D=M+1+c*(f+1),T=M+1+c*f;m.push(b,S,T),m.push(S,D,T)}this.setIndex(m),this.setAttribute("position",new ve(g,3)),this.setAttribute("normal",new ve(_,3)),this.setAttribute("uv",new ve(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new wi(t.width,t.height,t.widthSegments,t.heightSegments)}}var Ud=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Nd=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,kd=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Fd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Od=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,zd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Bd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Hd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Vd=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Gd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Wd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Xd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,qd=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,$d=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Yd=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,jd=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Kd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Zd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Jd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Qd=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,tf=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,ef=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,nf=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,sf=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,rf=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,of=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,af=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,lf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,cf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,hf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,uf="gl_FragColor = linearToOutputTexel( gl_FragColor );",df=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ff=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,pf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,mf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,gf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_f=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,vf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,yf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,xf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Mf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Sf=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,bf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ef=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,wf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Tf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Af=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Cf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Rf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Pf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,If=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Lf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Df=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Uf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Nf=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,kf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ff=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Of=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,zf=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Bf=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Hf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Vf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Gf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Wf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Xf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,qf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,$f=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Yf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,jf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Kf=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Zf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Jf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Qf=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,tp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ep=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,np=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ip=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,sp=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,rp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,op=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ap=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,lp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,cp=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,hp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,up=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dp=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,fp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,pp=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,mp=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,gp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,_p=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,vp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,yp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,xp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Mp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Sp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,bp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Ep=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,wp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Tp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ap=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Cp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Rp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Pp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ip=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Lp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Dp=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Up=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Np=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Fp=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Op=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zp=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Hp=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Vp=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Gp=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Wp=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Xp=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qp=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,$p=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Yp=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,jp=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kp=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Zp=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Jp=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Qp=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,em=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,nm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,im=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,sm=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,rm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,om=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,am=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,cm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,hm=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,um=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,dm=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,fm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ft={alphahash_fragment:Ud,alphahash_pars_fragment:Nd,alphamap_fragment:kd,alphamap_pars_fragment:Fd,alphatest_fragment:Od,alphatest_pars_fragment:zd,aomap_fragment:Bd,aomap_pars_fragment:Hd,batching_pars_vertex:Vd,batching_vertex:Gd,begin_vertex:Wd,beginnormal_vertex:Xd,bsdfs:qd,iridescence_fragment:$d,bumpmap_pars_fragment:Yd,clipping_planes_fragment:jd,clipping_planes_pars_fragment:Kd,clipping_planes_pars_vertex:Zd,clipping_planes_vertex:Jd,color_fragment:Qd,color_pars_fragment:tf,color_pars_vertex:ef,color_vertex:nf,common:sf,cube_uv_reflection_fragment:rf,defaultnormal_vertex:of,displacementmap_pars_vertex:af,displacementmap_vertex:lf,emissivemap_fragment:cf,emissivemap_pars_fragment:hf,colorspace_fragment:uf,colorspace_pars_fragment:df,envmap_fragment:ff,envmap_common_pars_fragment:pf,envmap_pars_fragment:mf,envmap_pars_vertex:gf,envmap_physical_pars_fragment:Af,envmap_vertex:_f,fog_vertex:vf,fog_pars_vertex:yf,fog_fragment:xf,fog_pars_fragment:Mf,gradientmap_pars_fragment:Sf,lightmap_pars_fragment:bf,lights_lambert_fragment:Ef,lights_lambert_pars_fragment:wf,lights_pars_begin:Tf,lights_toon_fragment:Cf,lights_toon_pars_fragment:Rf,lights_phong_fragment:Pf,lights_phong_pars_fragment:If,lights_physical_fragment:Lf,lights_physical_pars_fragment:Df,lights_fragment_begin:Uf,lights_fragment_maps:Nf,lights_fragment_end:kf,logdepthbuf_fragment:Ff,logdepthbuf_pars_fragment:Of,logdepthbuf_pars_vertex:zf,logdepthbuf_vertex:Bf,map_fragment:Hf,map_pars_fragment:Vf,map_particle_fragment:Gf,map_particle_pars_fragment:Wf,metalnessmap_fragment:Xf,metalnessmap_pars_fragment:qf,morphinstance_vertex:$f,morphcolor_vertex:Yf,morphnormal_vertex:jf,morphtarget_pars_vertex:Kf,morphtarget_vertex:Zf,normal_fragment_begin:Jf,normal_fragment_maps:Qf,normal_pars_fragment:tp,normal_pars_vertex:ep,normal_vertex:np,normalmap_pars_fragment:ip,clearcoat_normal_fragment_begin:sp,clearcoat_normal_fragment_maps:rp,clearcoat_pars_fragment:op,iridescence_pars_fragment:ap,opaque_fragment:lp,packing:cp,premultiplied_alpha_fragment:hp,project_vertex:up,dithering_fragment:dp,dithering_pars_fragment:fp,roughnessmap_fragment:pp,roughnessmap_pars_fragment:mp,shadowmap_pars_fragment:gp,shadowmap_pars_vertex:_p,shadowmap_vertex:vp,shadowmask_pars_fragment:yp,skinbase_vertex:xp,skinning_pars_vertex:Mp,skinning_vertex:Sp,skinnormal_vertex:bp,specularmap_fragment:Ep,specularmap_pars_fragment:wp,tonemapping_fragment:Tp,tonemapping_pars_fragment:Ap,transmission_fragment:Cp,transmission_pars_fragment:Rp,uv_pars_fragment:Pp,uv_pars_vertex:Ip,uv_vertex:Lp,worldpos_vertex:Dp,background_vert:Up,background_frag:Np,backgroundCube_vert:kp,backgroundCube_frag:Fp,cube_vert:Op,cube_frag:zp,depth_vert:Bp,depth_frag:Hp,distanceRGBA_vert:Vp,distanceRGBA_frag:Gp,equirect_vert:Wp,equirect_frag:Xp,linedashed_vert:qp,linedashed_frag:$p,meshbasic_vert:Yp,meshbasic_frag:jp,meshlambert_vert:Kp,meshlambert_frag:Zp,meshmatcap_vert:Jp,meshmatcap_frag:Qp,meshnormal_vert:tm,meshnormal_frag:em,meshphong_vert:nm,meshphong_frag:im,meshphysical_vert:sm,meshphysical_frag:rm,meshtoon_vert:om,meshtoon_frag:am,points_vert:lm,points_frag:cm,shadow_vert:hm,shadow_frag:um,sprite_vert:dm,sprite_frag:fm},it={common:{diffuse:{value:new It(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Nt},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Nt}},envmap:{envMap:{value:null},envMapRotation:{value:new Nt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Nt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Nt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Nt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Nt},normalScale:{value:new zt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Nt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Nt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Nt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Nt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new It(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new It(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0},uvTransform:{value:new Nt}},sprite:{diffuse:{value:new It(16777215)},opacity:{value:1},center:{value:new zt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Nt},alphaMap:{value:null},alphaMapTransform:{value:new Nt},alphaTest:{value:0}}},vn={basic:{uniforms:Fe([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.fog]),vertexShader:Ft.meshbasic_vert,fragmentShader:Ft.meshbasic_frag},lambert:{uniforms:Fe([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.fog,it.lights,{emissive:{value:new It(0)}}]),vertexShader:Ft.meshlambert_vert,fragmentShader:Ft.meshlambert_frag},phong:{uniforms:Fe([it.common,it.specularmap,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.fog,it.lights,{emissive:{value:new It(0)},specular:{value:new It(1118481)},shininess:{value:30}}]),vertexShader:Ft.meshphong_vert,fragmentShader:Ft.meshphong_frag},standard:{uniforms:Fe([it.common,it.envmap,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.roughnessmap,it.metalnessmap,it.fog,it.lights,{emissive:{value:new It(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ft.meshphysical_vert,fragmentShader:Ft.meshphysical_frag},toon:{uniforms:Fe([it.common,it.aomap,it.lightmap,it.emissivemap,it.bumpmap,it.normalmap,it.displacementmap,it.gradientmap,it.fog,it.lights,{emissive:{value:new It(0)}}]),vertexShader:Ft.meshtoon_vert,fragmentShader:Ft.meshtoon_frag},matcap:{uniforms:Fe([it.common,it.bumpmap,it.normalmap,it.displacementmap,it.fog,{matcap:{value:null}}]),vertexShader:Ft.meshmatcap_vert,fragmentShader:Ft.meshmatcap_frag},points:{uniforms:Fe([it.points,it.fog]),vertexShader:Ft.points_vert,fragmentShader:Ft.points_frag},dashed:{uniforms:Fe([it.common,it.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ft.linedashed_vert,fragmentShader:Ft.linedashed_frag},depth:{uniforms:Fe([it.common,it.displacementmap]),vertexShader:Ft.depth_vert,fragmentShader:Ft.depth_frag},normal:{uniforms:Fe([it.common,it.bumpmap,it.normalmap,it.displacementmap,{opacity:{value:1}}]),vertexShader:Ft.meshnormal_vert,fragmentShader:Ft.meshnormal_frag},sprite:{uniforms:Fe([it.sprite,it.fog]),vertexShader:Ft.sprite_vert,fragmentShader:Ft.sprite_frag},background:{uniforms:{uvTransform:{value:new Nt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ft.background_vert,fragmentShader:Ft.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Nt}},vertexShader:Ft.backgroundCube_vert,fragmentShader:Ft.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ft.cube_vert,fragmentShader:Ft.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ft.equirect_vert,fragmentShader:Ft.equirect_frag},distanceRGBA:{uniforms:Fe([it.common,it.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ft.distanceRGBA_vert,fragmentShader:Ft.distanceRGBA_frag},shadow:{uniforms:Fe([it.lights,it.fog,{color:{value:new It(0)},opacity:{value:1}}]),vertexShader:Ft.shadow_vert,fragmentShader:Ft.shadow_frag}};vn.physical={uniforms:Fe([vn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Nt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Nt},clearcoatNormalScale:{value:new zt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Nt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Nt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Nt},sheen:{value:0},sheenColor:{value:new It(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Nt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Nt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Nt},transmissionSamplerSize:{value:new zt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Nt},attenuationDistance:{value:0},attenuationColor:{value:new It(0)},specularColor:{value:new It(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Nt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Nt},anisotropyVector:{value:new zt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Nt}}]),vertexShader:Ft.meshphysical_vert,fragmentShader:Ft.meshphysical_frag};const or={r:0,b:0,g:0},fi=new En,pm=new ue;function mm(s,t,e,n,i,r,o){const a=new It(0);let l=r===!0?0:1,c,h,d=null,u=0,m=null;function g(M){let b=M.isScene===!0?M.background:null;return b&&b.isTexture&&(b=(M.backgroundBlurriness>0?e:t).get(b)),b}function _(M){let b=!1;const S=g(M);S===null?f(a,l):S&&S.isColor&&(f(S,1),b=!0);const D=s.xr.getEnvironmentBlendMode();D==="additive"?n.buffers.color.setClear(0,0,0,1,o):D==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(s.autoClear||b)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function p(M,b){const S=g(b);S&&(S.isCubeTexture||S.mapping===Wr)?(h===void 0&&(h=new me(new tn(1,1,1),new oi({name:"BackgroundCubeMaterial",uniforms:os(vn.backgroundCube.uniforms),vertexShader:vn.backgroundCube.vertexShader,fragmentShader:vn.backgroundCube.fragmentShader,side:We,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(D,T,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),fi.copy(b.backgroundRotation),fi.x*=-1,fi.y*=-1,fi.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(fi.y*=-1,fi.z*=-1),h.material.uniforms.envMap.value=S,h.material.uniforms.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(pm.makeRotationFromEuler(fi)),h.material.toneMapped=Yt.getTransfer(S.colorSpace)!==ne,(d!==S||u!==S.version||m!==s.toneMapping)&&(h.material.needsUpdate=!0,d=S,u=S.version,m=s.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):S&&S.isTexture&&(c===void 0&&(c=new me(new wi(2,2),new oi({name:"BackgroundMaterial",uniforms:os(vn.background.uniforms),vertexShader:vn.background.vertexShader,fragmentShader:vn.background.fragmentShader,side:ri,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(c)),c.material.uniforms.t2D.value=S,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=Yt.getTransfer(S.colorSpace)!==ne,S.matrixAutoUpdate===!0&&S.updateMatrix(),c.material.uniforms.uvTransform.value.copy(S.matrix),(d!==S||u!==S.version||m!==s.toneMapping)&&(c.material.needsUpdate=!0,d=S,u=S.version,m=s.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function f(M,b){M.getRGB(or,_h(s)),n.buffers.color.setClear(or.r,or.g,or.b,b,o)}return{getClearColor:function(){return a},setClearColor:function(M,b=1){a.set(M),l=b,f(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(M){l=M,f(a,l)},render:_,addToRenderList:p}}function gm(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null);let r=i,o=!1;function a(y,C,W,k,B){let Z=!1;const X=d(k,W,C);r!==X&&(r=X,c(r.object)),Z=m(y,k,W,B),Z&&g(y,k,W,B),B!==null&&t.update(B,s.ELEMENT_ARRAY_BUFFER),(Z||o)&&(o=!1,S(y,C,W,k),B!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return s.createVertexArray()}function c(y){return s.bindVertexArray(y)}function h(y){return s.deleteVertexArray(y)}function d(y,C,W){const k=W.wireframe===!0;let B=n[y.id];B===void 0&&(B={},n[y.id]=B);let Z=B[C.id];Z===void 0&&(Z={},B[C.id]=Z);let X=Z[k];return X===void 0&&(X=u(l()),Z[k]=X),X}function u(y){const C=[],W=[],k=[];for(let B=0;B<e;B++)C[B]=0,W[B]=0,k[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:W,attributeDivisors:k,object:y,attributes:{},index:null}}function m(y,C,W,k){const B=r.attributes,Z=C.attributes;let X=0;const et=W.getAttributes();for(const V in et)if(et[V].location>=0){const dt=B[V];let St=Z[V];if(St===void 0&&(V==="instanceMatrix"&&y.instanceMatrix&&(St=y.instanceMatrix),V==="instanceColor"&&y.instanceColor&&(St=y.instanceColor)),dt===void 0||dt.attribute!==St||St&&dt.data!==St.data)return!0;X++}return r.attributesNum!==X||r.index!==k}function g(y,C,W,k){const B={},Z=C.attributes;let X=0;const et=W.getAttributes();for(const V in et)if(et[V].location>=0){let dt=Z[V];dt===void 0&&(V==="instanceMatrix"&&y.instanceMatrix&&(dt=y.instanceMatrix),V==="instanceColor"&&y.instanceColor&&(dt=y.instanceColor));const St={};St.attribute=dt,dt&&dt.data&&(St.data=dt.data),B[V]=St,X++}r.attributes=B,r.attributesNum=X,r.index=k}function _(){const y=r.newAttributes;for(let C=0,W=y.length;C<W;C++)y[C]=0}function p(y){f(y,0)}function f(y,C){const W=r.newAttributes,k=r.enabledAttributes,B=r.attributeDivisors;W[y]=1,k[y]===0&&(s.enableVertexAttribArray(y),k[y]=1),B[y]!==C&&(s.vertexAttribDivisor(y,C),B[y]=C)}function M(){const y=r.newAttributes,C=r.enabledAttributes;for(let W=0,k=C.length;W<k;W++)C[W]!==y[W]&&(s.disableVertexAttribArray(W),C[W]=0)}function b(y,C,W,k,B,Z,X){X===!0?s.vertexAttribIPointer(y,C,W,B,Z):s.vertexAttribPointer(y,C,W,k,B,Z)}function S(y,C,W,k){_();const B=k.attributes,Z=W.getAttributes(),X=C.defaultAttributeValues;for(const et in Z){const V=Z[et];if(V.location>=0){let rt=B[et];if(rt===void 0&&(et==="instanceMatrix"&&y.instanceMatrix&&(rt=y.instanceMatrix),et==="instanceColor"&&y.instanceColor&&(rt=y.instanceColor)),rt!==void 0){const dt=rt.normalized,St=rt.itemSize,Bt=t.get(rt);if(Bt===void 0)continue;const re=Bt.buffer,$=Bt.type,nt=Bt.bytesPerElement,yt=$===s.INT||$===s.UNSIGNED_INT||rt.gpuType===Fa;if(rt.isInterleavedBufferAttribute){const ot=rt.data,At=ot.stride,Lt=rt.offset;if(ot.isInstancedInterleavedBuffer){for(let Ht=0;Ht<V.locationSize;Ht++)f(V.location+Ht,ot.meshPerAttribute);y.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let Ht=0;Ht<V.locationSize;Ht++)p(V.location+Ht);s.bindBuffer(s.ARRAY_BUFFER,re);for(let Ht=0;Ht<V.locationSize;Ht++)b(V.location+Ht,St/V.locationSize,$,dt,At*nt,(Lt+St/V.locationSize*Ht)*nt,yt)}else{if(rt.isInstancedBufferAttribute){for(let ot=0;ot<V.locationSize;ot++)f(V.location+ot,rt.meshPerAttribute);y.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let ot=0;ot<V.locationSize;ot++)p(V.location+ot);s.bindBuffer(s.ARRAY_BUFFER,re);for(let ot=0;ot<V.locationSize;ot++)b(V.location+ot,St/V.locationSize,$,dt,St*nt,St/V.locationSize*ot*nt,yt)}}else if(X!==void 0){const dt=X[et];if(dt!==void 0)switch(dt.length){case 2:s.vertexAttrib2fv(V.location,dt);break;case 3:s.vertexAttrib3fv(V.location,dt);break;case 4:s.vertexAttrib4fv(V.location,dt);break;default:s.vertexAttrib1fv(V.location,dt)}}}}M()}function D(){R();for(const y in n){const C=n[y];for(const W in C){const k=C[W];for(const B in k)h(k[B].object),delete k[B];delete C[W]}delete n[y]}}function T(y){if(n[y.id]===void 0)return;const C=n[y.id];for(const W in C){const k=C[W];for(const B in k)h(k[B].object),delete k[B];delete C[W]}delete n[y.id]}function A(y){for(const C in n){const W=n[C];if(W[y.id]===void 0)continue;const k=W[y.id];for(const B in k)h(k[B].object),delete k[B];delete W[y.id]}}function R(){E(),o=!0,r!==i&&(r=i,c(r.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:R,resetDefaultState:E,dispose:D,releaseStatesOfGeometry:T,releaseStatesOfProgram:A,initAttributes:_,enableAttribute:p,disableUnusedAttributes:M}}function _m(s,t,e){let n;function i(c){n=c}function r(c,h){s.drawArrays(n,c,h),e.update(h,n,1)}function o(c,h,d){d!==0&&(s.drawArraysInstanced(n,c,h,d),e.update(h,n,d))}function a(c,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,d);let m=0;for(let g=0;g<d;g++)m+=h[g];e.update(m,n,1)}function l(c,h,d,u){if(d===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let g=0;g<c.length;g++)o(c[g],h[g],u[g]);else{m.multiDrawArraysInstancedWEBGL(n,c,0,h,0,u,0,d);let g=0;for(let _=0;_<d;_++)g+=h[_]*u[_];e.update(g,n,1)}}this.setMode=i,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function vm(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const A=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(A){return!(A!==un&&n.convert(A)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){const R=A===Ns&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==On&&n.convert(A)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Dn&&!R)}function l(A){if(A==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp";const h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);const d=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),m=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=s.getParameter(s.MAX_TEXTURE_SIZE),p=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),f=s.getParameter(s.MAX_VERTEX_ATTRIBS),M=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),b=s.getParameter(s.MAX_VARYING_VECTORS),S=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),D=g>0,T=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reverseDepthBuffer:u,maxTextures:m,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:p,maxAttributes:f,maxVertexUniforms:M,maxVaryings:b,maxFragmentUniforms:S,vertexTextures:D,maxSamples:T}}function ym(s){const t=this;let e=null,n=0,i=!1,r=!1;const o=new vi,a=new Nt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){const m=d.length!==0||u||n!==0||i;return i=u,n=d.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,m){const g=d.clippingPlanes,_=d.clipIntersection,p=d.clipShadows,f=s.get(d);if(!i||g===null||g.length===0||r&&!p)r?h(null):c();else{const M=r?0:n,b=M*4;let S=f.clippingState||null;l.value=S,S=h(g,u,b,m);for(let D=0;D!==b;++D)S[D]=e[D];f.clippingState=S,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,u,m,g){const _=d!==null?d.length:0;let p=null;if(_!==0){if(p=l.value,g!==!0||p===null){const f=m+_*4,M=u.matrixWorldInverse;a.getNormalMatrix(M),(p===null||p.length<f)&&(p=new Float32Array(f));for(let b=0,S=m;b!==_;++b,S+=4)o.copy(d[b]).applyMatrix4(M,a),o.normal.toArray(p,S),p[S+3]=o.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,p}}function xm(s){let t=new WeakMap;function e(o,a){return a===Zo?o.mapping=ns:a===Jo&&(o.mapping=is),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===Zo||a===Jo)if(t.has(o)){const l=t.get(o).texture;return e(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const c=new Pd(l.height);return c.fromEquirectangularTexture(s,o),t.set(o,c),o.addEventListener("dispose",i),e(c.texture,o.mapping)}else return null}}return o}function i(o){const a=o.target;a.removeEventListener("dispose",i);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class Mh extends vh{constructor(t=-1,e=1,n=1,i=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=i+e,l=i-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Zi=4,Gl=[.125,.215,.35,.446,.526,.582],Mi=20,xo=new Mh,Wl=new It;let Mo=null,So=0,bo=0,Eo=!1;const yi=(1+Math.sqrt(5))/2,qi=1/yi,Xl=[new N(-yi,qi,0),new N(yi,qi,0),new N(-qi,0,yi),new N(qi,0,yi),new N(0,yi,-qi),new N(0,yi,qi),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)];class ql{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100){Mo=this._renderer.getRenderTarget(),So=this._renderer.getActiveCubeFace(),bo=this._renderer.getActiveMipmapLevel(),Eo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,i,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=jl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Yl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Mo,So,bo),this._renderer.xr.enabled=Eo,t.scissorTest=!1,ar(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===ns||t.mapping===is?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Mo=this._renderer.getRenderTarget(),So=this._renderer.getActiveCubeFace(),bo=this._renderer.getActiveMipmapLevel(),Eo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Mn,minFilter:Mn,generateMipmaps:!1,type:Ns,format:un,colorSpace:as,depthBuffer:!1},i=$l(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=$l(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Mm(r)),this._blurMaterial=Sm(r,t,e)}return i}_compileMaterial(t){const e=new me(this._lodPlanes[0],t);this._renderer.compile(e,xo)}_sceneToCubeUV(t,e,n,i){const a=new Ge(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,u=h.toneMapping;h.getClearColor(Wl),h.toneMapping=Nn,h.autoClear=!1;const m=new _n({name:"PMREM.Background",side:We,depthWrite:!1,depthTest:!1}),g=new me(new tn,m);let _=!1;const p=t.background;p?p.isColor&&(m.color.copy(p),t.background=null,_=!0):(m.color.copy(Wl),_=!0);for(let f=0;f<6;f++){const M=f%3;M===0?(a.up.set(0,l[f],0),a.lookAt(c[f],0,0)):M===1?(a.up.set(0,0,l[f]),a.lookAt(0,c[f],0)):(a.up.set(0,l[f],0),a.lookAt(0,0,c[f]));const b=this._cubeSize;ar(i,M*b,f>2?b:0,b,b),h.setRenderTarget(i),_&&h.render(g,a),h.render(t,a)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=u,h.autoClear=d,t.background=p}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===ns||t.mapping===is;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=jl()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Yl());const r=i?this._cubemapMaterial:this._equirectMaterial,o=new me(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const l=this._cubeSize;ar(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,xo)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Xl[(i-r-1)%Xl.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,i,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,i,"latitudinal",r),this._halfBlur(o,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,o,a){const l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,d=new me(this._lodPlanes[i],c),u=c.uniforms,m=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*Mi-1),_=r/g,p=isFinite(r)?1+Math.floor(h*_):Mi;p>Mi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Mi}`);const f=[];let M=0;for(let A=0;A<Mi;++A){const R=A/_,E=Math.exp(-R*R/2);f.push(E),A===0?M+=E:A<p&&(M+=2*E)}for(let A=0;A<f.length;A++)f[A]=f[A]/M;u.envMap.value=t.texture,u.samples.value=p,u.weights.value=f,u.latitudinal.value=o==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:b}=this;u.dTheta.value=g,u.mipInt.value=b-n;const S=this._sizeLods[i],D=3*S*(i>b-Zi?i-b+Zi:0),T=4*(this._cubeSize-S);ar(e,D,T,3*S,2*S),l.setRenderTarget(e),l.render(d,xo)}}function Mm(s){const t=[],e=[],n=[];let i=s;const r=s-Zi+1+Gl.length;for(let o=0;o<r;o++){const a=Math.pow(2,i);e.push(a);let l=1/a;o>s-Zi?l=Gl[o-s+Zi-1]:o===0&&(l=0),n.push(l);const c=1/(a-2),h=-c,d=1+c,u=[h,h,d,h,d,d,h,h,d,d,h,d],m=6,g=6,_=3,p=2,f=1,M=new Float32Array(_*g*m),b=new Float32Array(p*g*m),S=new Float32Array(f*g*m);for(let T=0;T<m;T++){const A=T%3*2/3-1,R=T>2?0:-1,E=[A,R,0,A+2/3,R,0,A+2/3,R+1,0,A,R,0,A+2/3,R+1,0,A,R+1,0];M.set(E,_*g*T),b.set(u,p*g*T);const y=[T,T,T,T,T,T];S.set(y,f*g*T)}const D=new Ke;D.setAttribute("position",new dn(M,_)),D.setAttribute("uv",new dn(b,p)),D.setAttribute("faceIndex",new dn(S,f)),t.push(D),i>Zi&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function $l(s,t,e){const n=new Ci(s,t,e);return n.texture.mapping=Wr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ar(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function Sm(s,t,e){const n=new Float32Array(Mi),i=new N(0,1,0);return new oi({name:"SphericalGaussianBlur",defines:{n:Mi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Wa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ii,depthTest:!1,depthWrite:!1})}function Yl(){return new oi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Wa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ii,depthTest:!1,depthWrite:!1})}function jl(){return new oi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Wa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ii,depthTest:!1,depthWrite:!1})}function Wa(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function bm(s){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===Zo||l===Jo,h=l===ns||l===is;if(c||h){let d=t.get(a);const u=d!==void 0?d.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return e===null&&(e=new ql(s)),d=c?e.fromEquirectangular(a,d):e.fromCubemap(a,d),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),d.texture;if(d!==void 0)return d.texture;{const m=a.image;return c&&m&&m.height>0||h&&m&&i(m)?(e===null&&(e=new ql(s)),d=c?e.fromEquirectangular(a):e.fromCubemap(a),d.texture.pmremVersion=a.pmremVersion,t.set(a,d),a.addEventListener("dispose",r),d.texture):null}}}return a}function i(a){let l=0;const c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){const l=a.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function Em(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&Cs("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function wm(s,t,e,n){const i={},r=new WeakMap;function o(d){const u=d.target;u.index!==null&&t.remove(u.index);for(const g in u.attributes)t.remove(u.attributes[g]);for(const g in u.morphAttributes){const _=u.morphAttributes[g];for(let p=0,f=_.length;p<f;p++)t.remove(_[p])}u.removeEventListener("dispose",o),delete i[u.id];const m=r.get(u);m&&(t.remove(m),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(d,u){return i[u.id]===!0||(u.addEventListener("dispose",o),i[u.id]=!0,e.memory.geometries++),u}function l(d){const u=d.attributes;for(const g in u)t.update(u[g],s.ARRAY_BUFFER);const m=d.morphAttributes;for(const g in m){const _=m[g];for(let p=0,f=_.length;p<f;p++)t.update(_[p],s.ARRAY_BUFFER)}}function c(d){const u=[],m=d.index,g=d.attributes.position;let _=0;if(m!==null){const M=m.array;_=m.version;for(let b=0,S=M.length;b<S;b+=3){const D=M[b+0],T=M[b+1],A=M[b+2];u.push(D,T,T,A,A,D)}}else if(g!==void 0){const M=g.array;_=g.version;for(let b=0,S=M.length/3-1;b<S;b+=3){const D=b+0,T=b+1,A=b+2;u.push(D,T,T,A,A,D)}}else return;const p=new(ch(u)?gh:mh)(u,1);p.version=_;const f=r.get(d);f&&t.remove(f),r.set(d,p)}function h(d){const u=r.get(d);if(u){const m=d.index;m!==null&&u.version<m.version&&c(d)}else c(d);return r.get(d)}return{get:a,update:l,getWireframeAttribute:h}}function Tm(s,t,e){let n;function i(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,m){s.drawElements(n,m,r,u*o),e.update(m,n,1)}function c(u,m,g){g!==0&&(s.drawElementsInstanced(n,m,r,u*o,g),e.update(m,n,g))}function h(u,m,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,m,0,r,u,0,g);let p=0;for(let f=0;f<g;f++)p+=m[f];e.update(p,n,1)}function d(u,m,g,_){if(g===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let f=0;f<u.length;f++)c(u[f]/o,m[f],_[f]);else{p.multiDrawElementsInstancedWEBGL(n,m,0,r,u,0,_,0,g);let f=0;for(let M=0;M<g;M++)f+=m[M]*_[M];e.update(f,n,1)}}this.setMode=i,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function Am(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case s.TRIANGLES:e.triangles+=a*(r/3);break;case s.LINES:e.lines+=a*(r/2);break;case s.LINE_STRIP:e.lines+=a*(r-1);break;case s.LINE_LOOP:e.lines+=a*r;break;case s.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Cm(s,t,e){const n=new WeakMap,i=new se;function r(o,a,l){const c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=h!==void 0?h.length:0;let u=n.get(a);if(u===void 0||u.count!==d){let E=function(){A.dispose(),n.delete(a),a.removeEventListener("dispose",E)};u!==void 0&&u.texture.dispose();const m=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],f=a.morphAttributes.normal||[],M=a.morphAttributes.color||[];let b=0;m===!0&&(b=1),g===!0&&(b=2),_===!0&&(b=3);let S=a.attributes.position.count*b,D=1;S>t.maxTextureSize&&(D=Math.ceil(S/t.maxTextureSize),S=t.maxTextureSize);const T=new Float32Array(S*D*4*d),A=new uh(T,S,D,d);A.type=Dn,A.needsUpdate=!0;const R=b*4;for(let y=0;y<d;y++){const C=p[y],W=f[y],k=M[y],B=S*D*4*y;for(let Z=0;Z<C.count;Z++){const X=Z*R;m===!0&&(i.fromBufferAttribute(C,Z),T[B+X+0]=i.x,T[B+X+1]=i.y,T[B+X+2]=i.z,T[B+X+3]=0),g===!0&&(i.fromBufferAttribute(W,Z),T[B+X+4]=i.x,T[B+X+5]=i.y,T[B+X+6]=i.z,T[B+X+7]=0),_===!0&&(i.fromBufferAttribute(k,Z),T[B+X+8]=i.x,T[B+X+9]=i.y,T[B+X+10]=i.z,T[B+X+11]=k.itemSize===4?i.w:1)}}u={count:d,texture:A,size:new zt(S,D)},n.set(a,u),a.addEventListener("dispose",E)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",o.morphTexture,e);else{let m=0;for(let _=0;_<c.length;_++)m+=c[_];const g=a.morphTargetsRelative?1:1-m;l.getUniforms().setValue(s,"morphTargetBaseInfluence",g),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function Rm(s,t,e,n){let i=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,d=t.get(l,h);if(i.get(d)!==c&&(t.update(d),i.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),i.get(l)!==c&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),i.set(l,c))),l.isSkinnedMesh){const u=l.skeleton;i.get(u)!==c&&(u.update(),i.set(u,c))}return d}function o(){i=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}class Sh extends ze{constructor(t,e,n,i,r,o,a,l,c,h=Qi){if(h!==Qi&&h!==rs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Qi&&(n=Ai),n===void 0&&h===rs&&(n=ss),super(null,i,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Ne,this.minFilter=l!==void 0?l:Ne,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const bh=new ze,Kl=new Sh(1,1),Eh=new uh,wh=new pd,Th=new yh,Zl=[],Jl=[],Ql=new Float32Array(16),tc=new Float32Array(9),ec=new Float32Array(4);function cs(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=Zl[i];if(r===void 0&&(r=new Float32Array(i),Zl[i]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,s[o].toArray(r,a)}return r}function Te(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Ae(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function $r(s,t){let e=Jl[t];e===void 0&&(e=new Int32Array(t),Jl[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Pm(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Im(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;s.uniform2fv(this.addr,t),Ae(e,t)}}function Lm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Te(e,t))return;s.uniform3fv(this.addr,t),Ae(e,t)}}function Dm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;s.uniform4fv(this.addr,t),Ae(e,t)}}function Um(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,n))return;ec.set(n),s.uniformMatrix2fv(this.addr,!1,ec),Ae(e,n)}}function Nm(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,n))return;tc.set(n),s.uniformMatrix3fv(this.addr,!1,tc),Ae(e,n)}}function km(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Te(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ae(e,t)}else{if(Te(e,n))return;Ql.set(n),s.uniformMatrix4fv(this.addr,!1,Ql),Ae(e,n)}}function Fm(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function Om(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;s.uniform2iv(this.addr,t),Ae(e,t)}}function zm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;s.uniform3iv(this.addr,t),Ae(e,t)}}function Bm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;s.uniform4iv(this.addr,t),Ae(e,t)}}function Hm(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function Vm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Te(e,t))return;s.uniform2uiv(this.addr,t),Ae(e,t)}}function Gm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Te(e,t))return;s.uniform3uiv(this.addr,t),Ae(e,t)}}function Wm(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Te(e,t))return;s.uniform4uiv(this.addr,t),Ae(e,t)}}function Xm(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(Kl.compareFunction=lh,r=Kl):r=bh,e.setTexture2D(t||r,i)}function qm(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||wh,i)}function $m(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||Th,i)}function Ym(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Eh,i)}function jm(s){switch(s){case 5126:return Pm;case 35664:return Im;case 35665:return Lm;case 35666:return Dm;case 35674:return Um;case 35675:return Nm;case 35676:return km;case 5124:case 35670:return Fm;case 35667:case 35671:return Om;case 35668:case 35672:return zm;case 35669:case 35673:return Bm;case 5125:return Hm;case 36294:return Vm;case 36295:return Gm;case 36296:return Wm;case 35678:case 36198:case 36298:case 36306:case 35682:return Xm;case 35679:case 36299:case 36307:return qm;case 35680:case 36300:case 36308:case 36293:return $m;case 36289:case 36303:case 36311:case 36292:return Ym}}function Km(s,t){s.uniform1fv(this.addr,t)}function Zm(s,t){const e=cs(t,this.size,2);s.uniform2fv(this.addr,e)}function Jm(s,t){const e=cs(t,this.size,3);s.uniform3fv(this.addr,e)}function Qm(s,t){const e=cs(t,this.size,4);s.uniform4fv(this.addr,e)}function t0(s,t){const e=cs(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function e0(s,t){const e=cs(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function n0(s,t){const e=cs(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function i0(s,t){s.uniform1iv(this.addr,t)}function s0(s,t){s.uniform2iv(this.addr,t)}function r0(s,t){s.uniform3iv(this.addr,t)}function o0(s,t){s.uniform4iv(this.addr,t)}function a0(s,t){s.uniform1uiv(this.addr,t)}function l0(s,t){s.uniform2uiv(this.addr,t)}function c0(s,t){s.uniform3uiv(this.addr,t)}function h0(s,t){s.uniform4uiv(this.addr,t)}function u0(s,t,e){const n=this.cache,i=t.length,r=$r(e,i);Te(n,r)||(s.uniform1iv(this.addr,r),Ae(n,r));for(let o=0;o!==i;++o)e.setTexture2D(t[o]||bh,r[o])}function d0(s,t,e){const n=this.cache,i=t.length,r=$r(e,i);Te(n,r)||(s.uniform1iv(this.addr,r),Ae(n,r));for(let o=0;o!==i;++o)e.setTexture3D(t[o]||wh,r[o])}function f0(s,t,e){const n=this.cache,i=t.length,r=$r(e,i);Te(n,r)||(s.uniform1iv(this.addr,r),Ae(n,r));for(let o=0;o!==i;++o)e.setTextureCube(t[o]||Th,r[o])}function p0(s,t,e){const n=this.cache,i=t.length,r=$r(e,i);Te(n,r)||(s.uniform1iv(this.addr,r),Ae(n,r));for(let o=0;o!==i;++o)e.setTexture2DArray(t[o]||Eh,r[o])}function m0(s){switch(s){case 5126:return Km;case 35664:return Zm;case 35665:return Jm;case 35666:return Qm;case 35674:return t0;case 35675:return e0;case 35676:return n0;case 5124:case 35670:return i0;case 35667:case 35671:return s0;case 35668:case 35672:return r0;case 35669:case 35673:return o0;case 5125:return a0;case 36294:return l0;case 36295:return c0;case 36296:return h0;case 35678:case 36198:case 36298:case 36306:case 35682:return u0;case 35679:case 36299:case 36307:return d0;case 35680:case 36300:case 36308:case 36293:return f0;case 36289:case 36303:case 36311:case 36292:return p0}}class g0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=jm(e.type)}}class _0{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=m0(e.type)}}class v0{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,o=i.length;r!==o;++r){const a=i[r];a.setValue(t,e[a.id],n)}}}const wo=/(\w+)(\])?(\[|\.)?/g;function nc(s,t){s.seq.push(t),s.map[t.id]=t}function y0(s,t,e){const n=s.name,i=n.length;for(wo.lastIndex=0;;){const r=wo.exec(n),o=wo.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===i){nc(e,c===void 0?new g0(a,s,t):new _0(a,s,t));break}else{let d=e.map[a];d===void 0&&(d=new v0(a),nc(e,d)),e=d}}}class Cr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=t.getActiveUniform(e,i),o=t.getUniformLocation(e,r.name);y0(r,o,this)}}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,o=e.length;r!==o;++r){const a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const o=t[i];o.id in e&&n.push(o)}return n}}function ic(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const x0=37297;let M0=0;function S0(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=i;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}const sc=new Nt;function b0(s){Yt._getMatrix(sc,Yt.workingColorSpace,s);const t=`mat3( ${sc.elements.map(e=>e.toFixed(4))} )`;switch(Yt.getTransfer(s)){case Xr:return[t,"LinearTransferOETF"];case ne:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function rc(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+S0(s.getShaderSource(t),o)}else return i}function E0(s,t){const e=b0(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function w0(s,t){let e;switch(t){case Hu:e="Linear";break;case Vu:e="Reinhard";break;case Gu:e="Cineon";break;case Wu:e="ACESFilmic";break;case qu:e="AgX";break;case $u:e="Neutral";break;case Xu:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const lr=new N;function T0(){Yt.getLuminanceCoefficients(lr);const s=lr.x.toFixed(4),t=lr.y.toFixed(4),e=lr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function A0(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Rs).join(`
`)}function C0(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function R0(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),o=r.name;let a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:s.getAttribLocation(t,o),locationSize:a}}return e}function Rs(s){return s!==""}function oc(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function ac(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const P0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ra(s){return s.replace(P0,L0)}const I0=new Map;function L0(s,t){let e=Ft[t];if(e===void 0){const n=I0.get(t);if(n!==void 0)e=Ft[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return Ra(e)}const D0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function lc(s){return s.replace(D0,U0)}function U0(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function cc(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function N0(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===jc?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===xu?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===Ln&&(t="SHADOWMAP_TYPE_VSM"),t}function k0(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case ns:case is:t="ENVMAP_TYPE_CUBE";break;case Wr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function F0(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case is:t="ENVMAP_MODE_REFRACTION";break}return t}function O0(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case ka:t="ENVMAP_BLENDING_MULTIPLY";break;case zu:t="ENVMAP_BLENDING_MIX";break;case Bu:t="ENVMAP_BLENDING_ADD";break}return t}function z0(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function B0(s,t,e,n){const i=s.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=N0(e),c=k0(e),h=F0(e),d=O0(e),u=z0(e),m=A0(e),g=C0(r),_=i.createProgram();let p,f,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Rs).join(`
`),p.length>0&&(p+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Rs).join(`
`),f.length>0&&(f+=`
`)):(p=[cc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Rs).join(`
`),f=[cc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Nn?"#define TONE_MAPPING":"",e.toneMapping!==Nn?Ft.tonemapping_pars_fragment:"",e.toneMapping!==Nn?w0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ft.colorspace_pars_fragment,E0("linearToOutputTexel",e.outputColorSpace),T0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Rs).join(`
`)),o=Ra(o),o=oc(o,e),o=ac(o,e),a=Ra(a),a=oc(a,e),a=ac(a,e),o=lc(o),a=lc(a),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,p=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,f=["#define varying in",e.glslVersion===Sl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Sl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);const b=M+p+o,S=M+f+a,D=ic(i,i.VERTEX_SHADER,b),T=ic(i,i.FRAGMENT_SHADER,S);i.attachShader(_,D),i.attachShader(_,T),e.index0AttributeName!==void 0?i.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(_,0,"position"),i.linkProgram(_);function A(C){if(s.debug.checkShaderErrors){const W=i.getProgramInfoLog(_).trim(),k=i.getShaderInfoLog(D).trim(),B=i.getShaderInfoLog(T).trim();let Z=!0,X=!0;if(i.getProgramParameter(_,i.LINK_STATUS)===!1)if(Z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,_,D,T);else{const et=rc(i,D,"vertex"),V=rc(i,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(_,i.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+W+`
`+et+`
`+V)}else W!==""?console.warn("THREE.WebGLProgram: Program Info Log:",W):(k===""||B==="")&&(X=!1);X&&(C.diagnostics={runnable:Z,programLog:W,vertexShader:{log:k,prefix:p},fragmentShader:{log:B,prefix:f}})}i.deleteShader(D),i.deleteShader(T),R=new Cr(i,_),E=R0(i,_)}let R;this.getUniforms=function(){return R===void 0&&A(this),R};let E;this.getAttributes=function(){return E===void 0&&A(this),E};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=i.getProgramParameter(_,x0)),y},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=M0++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=D,this.fragmentShader=T,this}let H0=0;class V0{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(i)===!1&&(o.add(i),i.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new G0(t),e.set(t,n)),n}}class G0{constructor(t){this.id=H0++,this.code=t,this.usedTimes=0}}function W0(s,t,e,n,i,r,o){const a=new fh,l=new V0,c=new Set,h=[],d=i.logarithmicDepthBuffer,u=i.vertexTextures;let m=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(E){return c.add(E),E===0?"uv":`uv${E}`}function p(E,y,C,W,k){const B=W.fog,Z=k.geometry,X=E.isMeshStandardMaterial?W.environment:null,et=(E.isMeshStandardMaterial?e:t).get(E.envMap||X),V=et&&et.mapping===Wr?et.image.height:null,rt=g[E.type];E.precision!==null&&(m=i.getMaxPrecision(E.precision),m!==E.precision&&console.warn("THREE.WebGLProgram.getParameters:",E.precision,"not supported, using",m,"instead."));const dt=Z.morphAttributes.position||Z.morphAttributes.normal||Z.morphAttributes.color,St=dt!==void 0?dt.length:0;let Bt=0;Z.morphAttributes.position!==void 0&&(Bt=1),Z.morphAttributes.normal!==void 0&&(Bt=2),Z.morphAttributes.color!==void 0&&(Bt=3);let re,$,nt,yt;if(rt){const ee=vn[rt];re=ee.vertexShader,$=ee.fragmentShader}else re=E.vertexShader,$=E.fragmentShader,l.update(E),nt=l.getVertexShaderID(E),yt=l.getFragmentShaderID(E);const ot=s.getRenderTarget(),At=s.state.buffers.depth.getReversed(),Lt=k.isInstancedMesh===!0,Ht=k.isBatchedMesh===!0,pe=!!E.map,qt=!!E.matcap,_e=!!et,U=!!E.aoMap,Ze=!!E.lightMap,Vt=!!E.bumpMap,Gt=!!E.normalMap,wt=!!E.displacementMap,le=!!E.emissiveMap,Et=!!E.metalnessMap,w=!!E.roughnessMap,v=E.anisotropy>0,F=E.clearcoat>0,Y=E.dispersion>0,K=E.iridescence>0,q=E.sheen>0,xt=E.transmission>0,at=v&&!!E.anisotropyMap,ft=F&&!!E.clearcoatMap,$t=F&&!!E.clearcoatNormalMap,Q=F&&!!E.clearcoatRoughnessMap,pt=K&&!!E.iridescenceMap,Tt=K&&!!E.iridescenceThicknessMap,Ct=q&&!!E.sheenColorMap,mt=q&&!!E.sheenRoughnessMap,Wt=!!E.specularMap,kt=!!E.specularColorMap,oe=!!E.specularIntensityMap,P=xt&&!!E.transmissionMap,st=xt&&!!E.thicknessMap,H=!!E.gradientMap,j=!!E.alphaMap,ut=E.alphaTest>0,ct=!!E.alphaHash,Dt=!!E.extensions;let ge=Nn;E.toneMapped&&(ot===null||ot.isXRRenderTarget===!0)&&(ge=s.toneMapping);const Pe={shaderID:rt,shaderType:E.type,shaderName:E.name,vertexShader:re,fragmentShader:$,defines:E.defines,customVertexShaderID:nt,customFragmentShaderID:yt,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:m,batching:Ht,batchingColor:Ht&&k._colorsTexture!==null,instancing:Lt,instancingColor:Lt&&k.instanceColor!==null,instancingMorph:Lt&&k.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:ot===null?s.outputColorSpace:ot.isXRRenderTarget===!0?ot.texture.colorSpace:as,alphaToCoverage:!!E.alphaToCoverage,map:pe,matcap:qt,envMap:_e,envMapMode:_e&&et.mapping,envMapCubeUVHeight:V,aoMap:U,lightMap:Ze,bumpMap:Vt,normalMap:Gt,displacementMap:u&&wt,emissiveMap:le,normalMapObjectSpace:Gt&&E.normalMapType===Zu,normalMapTangentSpace:Gt&&E.normalMapType===ah,metalnessMap:Et,roughnessMap:w,anisotropy:v,anisotropyMap:at,clearcoat:F,clearcoatMap:ft,clearcoatNormalMap:$t,clearcoatRoughnessMap:Q,dispersion:Y,iridescence:K,iridescenceMap:pt,iridescenceThicknessMap:Tt,sheen:q,sheenColorMap:Ct,sheenRoughnessMap:mt,specularMap:Wt,specularColorMap:kt,specularIntensityMap:oe,transmission:xt,transmissionMap:P,thicknessMap:st,gradientMap:H,opaque:E.transparent===!1&&E.blending===Ji&&E.alphaToCoverage===!1,alphaMap:j,alphaTest:ut,alphaHash:ct,combine:E.combine,mapUv:pe&&_(E.map.channel),aoMapUv:U&&_(E.aoMap.channel),lightMapUv:Ze&&_(E.lightMap.channel),bumpMapUv:Vt&&_(E.bumpMap.channel),normalMapUv:Gt&&_(E.normalMap.channel),displacementMapUv:wt&&_(E.displacementMap.channel),emissiveMapUv:le&&_(E.emissiveMap.channel),metalnessMapUv:Et&&_(E.metalnessMap.channel),roughnessMapUv:w&&_(E.roughnessMap.channel),anisotropyMapUv:at&&_(E.anisotropyMap.channel),clearcoatMapUv:ft&&_(E.clearcoatMap.channel),clearcoatNormalMapUv:$t&&_(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Q&&_(E.clearcoatRoughnessMap.channel),iridescenceMapUv:pt&&_(E.iridescenceMap.channel),iridescenceThicknessMapUv:Tt&&_(E.iridescenceThicknessMap.channel),sheenColorMapUv:Ct&&_(E.sheenColorMap.channel),sheenRoughnessMapUv:mt&&_(E.sheenRoughnessMap.channel),specularMapUv:Wt&&_(E.specularMap.channel),specularColorMapUv:kt&&_(E.specularColorMap.channel),specularIntensityMapUv:oe&&_(E.specularIntensityMap.channel),transmissionMapUv:P&&_(E.transmissionMap.channel),thicknessMapUv:st&&_(E.thicknessMap.channel),alphaMapUv:j&&_(E.alphaMap.channel),vertexTangents:!!Z.attributes.tangent&&(Gt||v),vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!Z.attributes.color&&Z.attributes.color.itemSize===4,pointsUvs:k.isPoints===!0&&!!Z.attributes.uv&&(pe||j),fog:!!B,useFog:E.fog===!0,fogExp2:!!B&&B.isFogExp2,flatShading:E.flatShading===!0,sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:At,skinning:k.isSkinnedMesh===!0,morphTargets:Z.morphAttributes.position!==void 0,morphNormals:Z.morphAttributes.normal!==void 0,morphColors:Z.morphAttributes.color!==void 0,morphTargetsCount:St,morphTextureStride:Bt,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:E.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:ge,decodeVideoTexture:pe&&E.map.isVideoTexture===!0&&Yt.getTransfer(E.map.colorSpace)===ne,decodeVideoTextureEmissive:le&&E.emissiveMap.isVideoTexture===!0&&Yt.getTransfer(E.emissiveMap.colorSpace)===ne,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===Oe,flipSided:E.side===We,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:Dt&&E.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Dt&&E.extensions.multiDraw===!0||Ht)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return Pe.vertexUv1s=c.has(1),Pe.vertexUv2s=c.has(2),Pe.vertexUv3s=c.has(3),c.clear(),Pe}function f(E){const y=[];if(E.shaderID?y.push(E.shaderID):(y.push(E.customVertexShaderID),y.push(E.customFragmentShaderID)),E.defines!==void 0)for(const C in E.defines)y.push(C),y.push(E.defines[C]);return E.isRawShaderMaterial===!1&&(M(y,E),b(y,E),y.push(s.outputColorSpace)),y.push(E.customProgramCacheKey),y.join()}function M(E,y){E.push(y.precision),E.push(y.outputColorSpace),E.push(y.envMapMode),E.push(y.envMapCubeUVHeight),E.push(y.mapUv),E.push(y.alphaMapUv),E.push(y.lightMapUv),E.push(y.aoMapUv),E.push(y.bumpMapUv),E.push(y.normalMapUv),E.push(y.displacementMapUv),E.push(y.emissiveMapUv),E.push(y.metalnessMapUv),E.push(y.roughnessMapUv),E.push(y.anisotropyMapUv),E.push(y.clearcoatMapUv),E.push(y.clearcoatNormalMapUv),E.push(y.clearcoatRoughnessMapUv),E.push(y.iridescenceMapUv),E.push(y.iridescenceThicknessMapUv),E.push(y.sheenColorMapUv),E.push(y.sheenRoughnessMapUv),E.push(y.specularMapUv),E.push(y.specularColorMapUv),E.push(y.specularIntensityMapUv),E.push(y.transmissionMapUv),E.push(y.thicknessMapUv),E.push(y.combine),E.push(y.fogExp2),E.push(y.sizeAttenuation),E.push(y.morphTargetsCount),E.push(y.morphAttributeCount),E.push(y.numDirLights),E.push(y.numPointLights),E.push(y.numSpotLights),E.push(y.numSpotLightMaps),E.push(y.numHemiLights),E.push(y.numRectAreaLights),E.push(y.numDirLightShadows),E.push(y.numPointLightShadows),E.push(y.numSpotLightShadows),E.push(y.numSpotLightShadowsWithMaps),E.push(y.numLightProbes),E.push(y.shadowMapType),E.push(y.toneMapping),E.push(y.numClippingPlanes),E.push(y.numClipIntersection),E.push(y.depthPacking)}function b(E,y){a.disableAll(),y.supportsVertexTextures&&a.enable(0),y.instancing&&a.enable(1),y.instancingColor&&a.enable(2),y.instancingMorph&&a.enable(3),y.matcap&&a.enable(4),y.envMap&&a.enable(5),y.normalMapObjectSpace&&a.enable(6),y.normalMapTangentSpace&&a.enable(7),y.clearcoat&&a.enable(8),y.iridescence&&a.enable(9),y.alphaTest&&a.enable(10),y.vertexColors&&a.enable(11),y.vertexAlphas&&a.enable(12),y.vertexUv1s&&a.enable(13),y.vertexUv2s&&a.enable(14),y.vertexUv3s&&a.enable(15),y.vertexTangents&&a.enable(16),y.anisotropy&&a.enable(17),y.alphaHash&&a.enable(18),y.batching&&a.enable(19),y.dispersion&&a.enable(20),y.batchingColor&&a.enable(21),E.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reverseDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),E.push(a.mask)}function S(E){const y=g[E.type];let C;if(y){const W=vn[y];C=Td.clone(W.uniforms)}else C=E.uniforms;return C}function D(E,y){let C;for(let W=0,k=h.length;W<k;W++){const B=h[W];if(B.cacheKey===y){C=B,++C.usedTimes;break}}return C===void 0&&(C=new B0(s,y,E,r),h.push(C)),C}function T(E){if(--E.usedTimes===0){const y=h.indexOf(E);h[y]=h[h.length-1],h.pop(),E.destroy()}}function A(E){l.remove(E)}function R(){l.dispose()}return{getParameters:p,getProgramCacheKey:f,getUniforms:S,acquireProgram:D,releaseProgram:T,releaseShaderCache:A,programs:h,dispose:R}}function X0(){let s=new WeakMap;function t(o){return s.has(o)}function e(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function n(o){s.delete(o)}function i(o,a,l){s.get(o)[a]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function q0(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function hc(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function uc(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function o(d,u,m,g,_,p){let f=s[t];return f===void 0?(f={id:d.id,object:d,geometry:u,material:m,groupOrder:g,renderOrder:d.renderOrder,z:_,group:p},s[t]=f):(f.id=d.id,f.object=d,f.geometry=u,f.material=m,f.groupOrder=g,f.renderOrder=d.renderOrder,f.z=_,f.group=p),t++,f}function a(d,u,m,g,_,p){const f=o(d,u,m,g,_,p);m.transmission>0?n.push(f):m.transparent===!0?i.push(f):e.push(f)}function l(d,u,m,g,_,p){const f=o(d,u,m,g,_,p);m.transmission>0?n.unshift(f):m.transparent===!0?i.unshift(f):e.unshift(f)}function c(d,u){e.length>1&&e.sort(d||q0),n.length>1&&n.sort(u||hc),i.length>1&&i.sort(u||hc)}function h(){for(let d=t,u=s.length;d<u;d++){const m=s[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:a,unshift:l,finish:h,sort:c}}function $0(){let s=new WeakMap;function t(n,i){const r=s.get(n);let o;return r===void 0?(o=new uc,s.set(n,[o])):i>=r.length?(o=new uc,r.push(o)):o=r[i],o}function e(){s=new WeakMap}return{get:t,dispose:e}}function Y0(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new N,color:new It};break;case"SpotLight":e={position:new N,direction:new N,color:new It,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new It,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new It,groundColor:new It};break;case"RectAreaLight":e={color:new It,position:new N,halfWidth:new N,halfHeight:new N};break}return s[t.id]=e,e}}}function j0(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let K0=0;function Z0(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function J0(s){const t=new Y0,e=j0(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new N);const i=new N,r=new ue,o=new ue;function a(c){let h=0,d=0,u=0;for(let E=0;E<9;E++)n.probe[E].set(0,0,0);let m=0,g=0,_=0,p=0,f=0,M=0,b=0,S=0,D=0,T=0,A=0;c.sort(Z0);for(let E=0,y=c.length;E<y;E++){const C=c[E],W=C.color,k=C.intensity,B=C.distance,Z=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=W.r*k,d+=W.g*k,u+=W.b*k;else if(C.isLightProbe){for(let X=0;X<9;X++)n.probe[X].addScaledVector(C.sh.coefficients[X],k);A++}else if(C.isDirectionalLight){const X=t.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){const et=C.shadow,V=e.get(C);V.shadowIntensity=et.intensity,V.shadowBias=et.bias,V.shadowNormalBias=et.normalBias,V.shadowRadius=et.radius,V.shadowMapSize=et.mapSize,n.directionalShadow[m]=V,n.directionalShadowMap[m]=Z,n.directionalShadowMatrix[m]=C.shadow.matrix,M++}n.directional[m]=X,m++}else if(C.isSpotLight){const X=t.get(C);X.position.setFromMatrixPosition(C.matrixWorld),X.color.copy(W).multiplyScalar(k),X.distance=B,X.coneCos=Math.cos(C.angle),X.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),X.decay=C.decay,n.spot[_]=X;const et=C.shadow;if(C.map&&(n.spotLightMap[D]=C.map,D++,et.updateMatrices(C),C.castShadow&&T++),n.spotLightMatrix[_]=et.matrix,C.castShadow){const V=e.get(C);V.shadowIntensity=et.intensity,V.shadowBias=et.bias,V.shadowNormalBias=et.normalBias,V.shadowRadius=et.radius,V.shadowMapSize=et.mapSize,n.spotShadow[_]=V,n.spotShadowMap[_]=Z,S++}_++}else if(C.isRectAreaLight){const X=t.get(C);X.color.copy(W).multiplyScalar(k),X.halfWidth.set(C.width*.5,0,0),X.halfHeight.set(0,C.height*.5,0),n.rectArea[p]=X,p++}else if(C.isPointLight){const X=t.get(C);if(X.color.copy(C.color).multiplyScalar(C.intensity),X.distance=C.distance,X.decay=C.decay,C.castShadow){const et=C.shadow,V=e.get(C);V.shadowIntensity=et.intensity,V.shadowBias=et.bias,V.shadowNormalBias=et.normalBias,V.shadowRadius=et.radius,V.shadowMapSize=et.mapSize,V.shadowCameraNear=et.camera.near,V.shadowCameraFar=et.camera.far,n.pointShadow[g]=V,n.pointShadowMap[g]=Z,n.pointShadowMatrix[g]=C.shadow.matrix,b++}n.point[g]=X,g++}else if(C.isHemisphereLight){const X=t.get(C);X.skyColor.copy(C.color).multiplyScalar(k),X.groundColor.copy(C.groundColor).multiplyScalar(k),n.hemi[f]=X,f++}}p>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=it.LTC_FLOAT_1,n.rectAreaLTC2=it.LTC_FLOAT_2):(n.rectAreaLTC1=it.LTC_HALF_1,n.rectAreaLTC2=it.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;const R=n.hash;(R.directionalLength!==m||R.pointLength!==g||R.spotLength!==_||R.rectAreaLength!==p||R.hemiLength!==f||R.numDirectionalShadows!==M||R.numPointShadows!==b||R.numSpotShadows!==S||R.numSpotMaps!==D||R.numLightProbes!==A)&&(n.directional.length=m,n.spot.length=_,n.rectArea.length=p,n.point.length=g,n.hemi.length=f,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=b,n.pointShadowMap.length=b,n.spotShadow.length=S,n.spotShadowMap.length=S,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=b,n.spotLightMatrix.length=S+D-T,n.spotLightMap.length=D,n.numSpotLightShadowsWithMaps=T,n.numLightProbes=A,R.directionalLength=m,R.pointLength=g,R.spotLength=_,R.rectAreaLength=p,R.hemiLength=f,R.numDirectionalShadows=M,R.numPointShadows=b,R.numSpotShadows=S,R.numSpotMaps=D,R.numLightProbes=A,n.version=K0++)}function l(c,h){let d=0,u=0,m=0,g=0,_=0;const p=h.matrixWorldInverse;for(let f=0,M=c.length;f<M;f++){const b=c[f];if(b.isDirectionalLight){const S=n.directional[d];S.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(p),d++}else if(b.isSpotLight){const S=n.spot[m];S.position.setFromMatrixPosition(b.matrixWorld),S.position.applyMatrix4(p),S.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),S.direction.sub(i),S.direction.transformDirection(p),m++}else if(b.isRectAreaLight){const S=n.rectArea[g];S.position.setFromMatrixPosition(b.matrixWorld),S.position.applyMatrix4(p),o.identity(),r.copy(b.matrixWorld),r.premultiply(p),o.extractRotation(r),S.halfWidth.set(b.width*.5,0,0),S.halfHeight.set(0,b.height*.5,0),S.halfWidth.applyMatrix4(o),S.halfHeight.applyMatrix4(o),g++}else if(b.isPointLight){const S=n.point[u];S.position.setFromMatrixPosition(b.matrixWorld),S.position.applyMatrix4(p),u++}else if(b.isHemisphereLight){const S=n.hemi[_];S.direction.setFromMatrixPosition(b.matrixWorld),S.direction.transformDirection(p),_++}}}return{setup:a,setupView:l,state:n}}function dc(s){const t=new J0(s),e=[],n=[];function i(h){c.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function l(h){t.setupView(e,h)}const c={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function Q0(s){let t=new WeakMap;function e(i,r=0){const o=t.get(i);let a;return o===void 0?(a=new dc(s),t.set(i,[a])):r>=o.length?(a=new dc(s),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}class tg extends Ii{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=ju,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class eg extends Ii{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const ng=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ig=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function sg(s,t,e){let n=new Ga;const i=new zt,r=new zt,o=new se,a=new tg({depthPacking:Ku}),l=new eg,c={},h=e.maxTextureSize,d={[ri]:We,[We]:ri,[Oe]:Oe},u=new oi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new zt},radius:{value:4}},vertexShader:ng,fragmentShader:ig}),m=u.clone();m.defines.HORIZONTAL_PASS=1;const g=new Ke;g.setAttribute("position",new dn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new me(g,u),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=jc;let f=this.type;this.render=function(T,A,R){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||T.length===0)return;const E=s.getRenderTarget(),y=s.getActiveCubeFace(),C=s.getActiveMipmapLevel(),W=s.state;W.setBlending(ii),W.buffers.color.setClear(1,1,1,1),W.buffers.depth.setTest(!0),W.setScissorTest(!1);const k=f!==Ln&&this.type===Ln,B=f===Ln&&this.type!==Ln;for(let Z=0,X=T.length;Z<X;Z++){const et=T[Z],V=et.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",et,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;i.copy(V.mapSize);const rt=V.getFrameExtents();if(i.multiply(rt),r.copy(V.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/rt.x),i.x=r.x*rt.x,V.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/rt.y),i.y=r.y*rt.y,V.mapSize.y=r.y)),V.map===null||k===!0||B===!0){const St=this.type!==Ln?{minFilter:Ne,magFilter:Ne}:{};V.map!==null&&V.map.dispose(),V.map=new Ci(i.x,i.y,St),V.map.texture.name=et.name+".shadowMap",V.camera.updateProjectionMatrix()}s.setRenderTarget(V.map),s.clear();const dt=V.getViewportCount();for(let St=0;St<dt;St++){const Bt=V.getViewport(St);o.set(r.x*Bt.x,r.y*Bt.y,r.x*Bt.z,r.y*Bt.w),W.viewport(o),V.updateMatrices(et,St),n=V.getFrustum(),S(A,R,V.camera,et,this.type)}V.isPointLightShadow!==!0&&this.type===Ln&&M(V,R),V.needsUpdate=!1}f=this.type,p.needsUpdate=!1,s.setRenderTarget(E,y,C)};function M(T,A){const R=t.update(_);u.defines.VSM_SAMPLES!==T.blurSamples&&(u.defines.VSM_SAMPLES=T.blurSamples,m.defines.VSM_SAMPLES=T.blurSamples,u.needsUpdate=!0,m.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new Ci(i.x,i.y)),u.uniforms.shadow_pass.value=T.map.texture,u.uniforms.resolution.value=T.mapSize,u.uniforms.radius.value=T.radius,s.setRenderTarget(T.mapPass),s.clear(),s.renderBufferDirect(A,null,R,u,_,null),m.uniforms.shadow_pass.value=T.mapPass.texture,m.uniforms.resolution.value=T.mapSize,m.uniforms.radius.value=T.radius,s.setRenderTarget(T.map),s.clear(),s.renderBufferDirect(A,null,R,m,_,null)}function b(T,A,R,E){let y=null;const C=R.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(C!==void 0)y=C;else if(y=R.isPointLight===!0?l:a,s.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const W=y.uuid,k=A.uuid;let B=c[W];B===void 0&&(B={},c[W]=B);let Z=B[k];Z===void 0&&(Z=y.clone(),B[k]=Z,A.addEventListener("dispose",D)),y=Z}if(y.visible=A.visible,y.wireframe=A.wireframe,E===Ln?y.side=A.shadowSide!==null?A.shadowSide:A.side:y.side=A.shadowSide!==null?A.shadowSide:d[A.side],y.alphaMap=A.alphaMap,y.alphaTest=A.alphaTest,y.map=A.map,y.clipShadows=A.clipShadows,y.clippingPlanes=A.clippingPlanes,y.clipIntersection=A.clipIntersection,y.displacementMap=A.displacementMap,y.displacementScale=A.displacementScale,y.displacementBias=A.displacementBias,y.wireframeLinewidth=A.wireframeLinewidth,y.linewidth=A.linewidth,R.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const W=s.properties.get(y);W.light=R}return y}function S(T,A,R,E,y){if(T.visible===!1)return;if(T.layers.test(A.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&y===Ln)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(R.matrixWorldInverse,T.matrixWorld);const k=t.update(T),B=T.material;if(Array.isArray(B)){const Z=k.groups;for(let X=0,et=Z.length;X<et;X++){const V=Z[X],rt=B[V.materialIndex];if(rt&&rt.visible){const dt=b(T,rt,E,y);T.onBeforeShadow(s,T,A,R,k,dt,V),s.renderBufferDirect(R,null,k,dt,T,V),T.onAfterShadow(s,T,A,R,k,dt,V)}}}else if(B.visible){const Z=b(T,B,E,y);T.onBeforeShadow(s,T,A,R,k,Z,null),s.renderBufferDirect(R,null,k,Z,T,null),T.onAfterShadow(s,T,A,R,k,Z,null)}}const W=T.children;for(let k=0,B=W.length;k<B;k++)S(W[k],A,R,E,y)}function D(T){T.target.removeEventListener("dispose",D);for(const R in c){const E=c[R],y=T.target.uuid;y in E&&(E[y].dispose(),delete E[y])}}}const rg={[Wo]:Xo,[qo]:jo,[$o]:Ko,[es]:Yo,[Xo]:Wo,[jo]:qo,[Ko]:$o,[Yo]:es};function og(s,t){function e(){let P=!1;const st=new se;let H=null;const j=new se(0,0,0,0);return{setMask:function(ut){H!==ut&&!P&&(s.colorMask(ut,ut,ut,ut),H=ut)},setLocked:function(ut){P=ut},setClear:function(ut,ct,Dt,ge,Pe){Pe===!0&&(ut*=ge,ct*=ge,Dt*=ge),st.set(ut,ct,Dt,ge),j.equals(st)===!1&&(s.clearColor(ut,ct,Dt,ge),j.copy(st))},reset:function(){P=!1,H=null,j.set(-1,0,0,0)}}}function n(){let P=!1,st=!1,H=null,j=null,ut=null;return{setReversed:function(ct){if(st!==ct){const Dt=t.get("EXT_clip_control");st?Dt.clipControlEXT(Dt.LOWER_LEFT_EXT,Dt.ZERO_TO_ONE_EXT):Dt.clipControlEXT(Dt.LOWER_LEFT_EXT,Dt.NEGATIVE_ONE_TO_ONE_EXT);const ge=ut;ut=null,this.setClear(ge)}st=ct},getReversed:function(){return st},setTest:function(ct){ct?ot(s.DEPTH_TEST):At(s.DEPTH_TEST)},setMask:function(ct){H!==ct&&!P&&(s.depthMask(ct),H=ct)},setFunc:function(ct){if(st&&(ct=rg[ct]),j!==ct){switch(ct){case Wo:s.depthFunc(s.NEVER);break;case Xo:s.depthFunc(s.ALWAYS);break;case qo:s.depthFunc(s.LESS);break;case es:s.depthFunc(s.LEQUAL);break;case $o:s.depthFunc(s.EQUAL);break;case Yo:s.depthFunc(s.GEQUAL);break;case jo:s.depthFunc(s.GREATER);break;case Ko:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}j=ct}},setLocked:function(ct){P=ct},setClear:function(ct){ut!==ct&&(st&&(ct=1-ct),s.clearDepth(ct),ut=ct)},reset:function(){P=!1,H=null,j=null,ut=null,st=!1}}}function i(){let P=!1,st=null,H=null,j=null,ut=null,ct=null,Dt=null,ge=null,Pe=null;return{setTest:function(ee){P||(ee?ot(s.STENCIL_TEST):At(s.STENCIL_TEST))},setMask:function(ee){st!==ee&&!P&&(s.stencilMask(ee),st=ee)},setFunc:function(ee,sn,wn){(H!==ee||j!==sn||ut!==wn)&&(s.stencilFunc(ee,sn,wn),H=ee,j=sn,ut=wn)},setOp:function(ee,sn,wn){(ct!==ee||Dt!==sn||ge!==wn)&&(s.stencilOp(ee,sn,wn),ct=ee,Dt=sn,ge=wn)},setLocked:function(ee){P=ee},setClear:function(ee){Pe!==ee&&(s.clearStencil(ee),Pe=ee)},reset:function(){P=!1,st=null,H=null,j=null,ut=null,ct=null,Dt=null,ge=null,Pe=null}}}const r=new e,o=new n,a=new i,l=new WeakMap,c=new WeakMap;let h={},d={},u=new WeakMap,m=[],g=null,_=!1,p=null,f=null,M=null,b=null,S=null,D=null,T=null,A=new It(0,0,0),R=0,E=!1,y=null,C=null,W=null,k=null,B=null;const Z=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let X=!1,et=0;const V=s.getParameter(s.VERSION);V.indexOf("WebGL")!==-1?(et=parseFloat(/^WebGL (\d)/.exec(V)[1]),X=et>=1):V.indexOf("OpenGL ES")!==-1&&(et=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),X=et>=2);let rt=null,dt={};const St=s.getParameter(s.SCISSOR_BOX),Bt=s.getParameter(s.VIEWPORT),re=new se().fromArray(St),$=new se().fromArray(Bt);function nt(P,st,H,j){const ut=new Uint8Array(4),ct=s.createTexture();s.bindTexture(P,ct),s.texParameteri(P,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(P,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Dt=0;Dt<H;Dt++)P===s.TEXTURE_3D||P===s.TEXTURE_2D_ARRAY?s.texImage3D(st,0,s.RGBA,1,1,j,0,s.RGBA,s.UNSIGNED_BYTE,ut):s.texImage2D(st+Dt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,ut);return ct}const yt={};yt[s.TEXTURE_2D]=nt(s.TEXTURE_2D,s.TEXTURE_2D,1),yt[s.TEXTURE_CUBE_MAP]=nt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),yt[s.TEXTURE_2D_ARRAY]=nt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),yt[s.TEXTURE_3D]=nt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ot(s.DEPTH_TEST),o.setFunc(es),Vt(!1),Gt(_l),ot(s.CULL_FACE),U(ii);function ot(P){h[P]!==!0&&(s.enable(P),h[P]=!0)}function At(P){h[P]!==!1&&(s.disable(P),h[P]=!1)}function Lt(P,st){return d[P]!==st?(s.bindFramebuffer(P,st),d[P]=st,P===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=st),P===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=st),!0):!1}function Ht(P,st){let H=m,j=!1;if(P){H=u.get(st),H===void 0&&(H=[],u.set(st,H));const ut=P.textures;if(H.length!==ut.length||H[0]!==s.COLOR_ATTACHMENT0){for(let ct=0,Dt=ut.length;ct<Dt;ct++)H[ct]=s.COLOR_ATTACHMENT0+ct;H.length=ut.length,j=!0}}else H[0]!==s.BACK&&(H[0]=s.BACK,j=!0);j&&s.drawBuffers(H)}function pe(P){return g!==P?(s.useProgram(P),g=P,!0):!1}const qt={[xi]:s.FUNC_ADD,[Su]:s.FUNC_SUBTRACT,[bu]:s.FUNC_REVERSE_SUBTRACT};qt[Eu]=s.MIN,qt[wu]=s.MAX;const _e={[Tu]:s.ZERO,[Au]:s.ONE,[Cu]:s.SRC_COLOR,[Vo]:s.SRC_ALPHA,[Uu]:s.SRC_ALPHA_SATURATE,[Lu]:s.DST_COLOR,[Pu]:s.DST_ALPHA,[Ru]:s.ONE_MINUS_SRC_COLOR,[Go]:s.ONE_MINUS_SRC_ALPHA,[Du]:s.ONE_MINUS_DST_COLOR,[Iu]:s.ONE_MINUS_DST_ALPHA,[Nu]:s.CONSTANT_COLOR,[ku]:s.ONE_MINUS_CONSTANT_COLOR,[Fu]:s.CONSTANT_ALPHA,[Ou]:s.ONE_MINUS_CONSTANT_ALPHA};function U(P,st,H,j,ut,ct,Dt,ge,Pe,ee){if(P===ii){_===!0&&(At(s.BLEND),_=!1);return}if(_===!1&&(ot(s.BLEND),_=!0),P!==Mu){if(P!==p||ee!==E){if((f!==xi||S!==xi)&&(s.blendEquation(s.FUNC_ADD),f=xi,S=xi),ee)switch(P){case Ji:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case vl:s.blendFunc(s.ONE,s.ONE);break;case yl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case xl:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}else switch(P){case Ji:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case vl:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case yl:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case xl:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}M=null,b=null,D=null,T=null,A.set(0,0,0),R=0,p=P,E=ee}return}ut=ut||st,ct=ct||H,Dt=Dt||j,(st!==f||ut!==S)&&(s.blendEquationSeparate(qt[st],qt[ut]),f=st,S=ut),(H!==M||j!==b||ct!==D||Dt!==T)&&(s.blendFuncSeparate(_e[H],_e[j],_e[ct],_e[Dt]),M=H,b=j,D=ct,T=Dt),(ge.equals(A)===!1||Pe!==R)&&(s.blendColor(ge.r,ge.g,ge.b,Pe),A.copy(ge),R=Pe),p=P,E=!1}function Ze(P,st){P.side===Oe?At(s.CULL_FACE):ot(s.CULL_FACE);let H=P.side===We;st&&(H=!H),Vt(H),P.blending===Ji&&P.transparent===!1?U(ii):U(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),o.setFunc(P.depthFunc),o.setTest(P.depthTest),o.setMask(P.depthWrite),r.setMask(P.colorWrite);const j=P.stencilWrite;a.setTest(j),j&&(a.setMask(P.stencilWriteMask),a.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),a.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),le(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?ot(s.SAMPLE_ALPHA_TO_COVERAGE):At(s.SAMPLE_ALPHA_TO_COVERAGE)}function Vt(P){y!==P&&(P?s.frontFace(s.CW):s.frontFace(s.CCW),y=P)}function Gt(P){P!==vu?(ot(s.CULL_FACE),P!==C&&(P===_l?s.cullFace(s.BACK):P===yu?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):At(s.CULL_FACE),C=P}function wt(P){P!==W&&(X&&s.lineWidth(P),W=P)}function le(P,st,H){P?(ot(s.POLYGON_OFFSET_FILL),(k!==st||B!==H)&&(s.polygonOffset(st,H),k=st,B=H)):At(s.POLYGON_OFFSET_FILL)}function Et(P){P?ot(s.SCISSOR_TEST):At(s.SCISSOR_TEST)}function w(P){P===void 0&&(P=s.TEXTURE0+Z-1),rt!==P&&(s.activeTexture(P),rt=P)}function v(P,st,H){H===void 0&&(rt===null?H=s.TEXTURE0+Z-1:H=rt);let j=dt[H];j===void 0&&(j={type:void 0,texture:void 0},dt[H]=j),(j.type!==P||j.texture!==st)&&(rt!==H&&(s.activeTexture(H),rt=H),s.bindTexture(P,st||yt[P]),j.type=P,j.texture=st)}function F(){const P=dt[rt];P!==void 0&&P.type!==void 0&&(s.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function Y(){try{s.compressedTexImage2D.apply(s,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function K(){try{s.compressedTexImage3D.apply(s,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function q(){try{s.texSubImage2D.apply(s,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function xt(){try{s.texSubImage3D.apply(s,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function at(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function ft(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function $t(){try{s.texStorage2D.apply(s,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Q(){try{s.texStorage3D.apply(s,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function pt(){try{s.texImage2D.apply(s,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Tt(){try{s.texImage3D.apply(s,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Ct(P){re.equals(P)===!1&&(s.scissor(P.x,P.y,P.z,P.w),re.copy(P))}function mt(P){$.equals(P)===!1&&(s.viewport(P.x,P.y,P.z,P.w),$.copy(P))}function Wt(P,st){let H=c.get(st);H===void 0&&(H=new WeakMap,c.set(st,H));let j=H.get(P);j===void 0&&(j=s.getUniformBlockIndex(st,P.name),H.set(P,j))}function kt(P,st){const j=c.get(st).get(P);l.get(st)!==j&&(s.uniformBlockBinding(st,j,P.__bindingPointIndex),l.set(st,j))}function oe(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},rt=null,dt={},d={},u=new WeakMap,m=[],g=null,_=!1,p=null,f=null,M=null,b=null,S=null,D=null,T=null,A=new It(0,0,0),R=0,E=!1,y=null,C=null,W=null,k=null,B=null,re.set(0,0,s.canvas.width,s.canvas.height),$.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ot,disable:At,bindFramebuffer:Lt,drawBuffers:Ht,useProgram:pe,setBlending:U,setMaterial:Ze,setFlipSided:Vt,setCullFace:Gt,setLineWidth:wt,setPolygonOffset:le,setScissorTest:Et,activeTexture:w,bindTexture:v,unbindTexture:F,compressedTexImage2D:Y,compressedTexImage3D:K,texImage2D:pt,texImage3D:Tt,updateUBOMapping:Wt,uniformBlockBinding:kt,texStorage2D:$t,texStorage3D:Q,texSubImage2D:q,texSubImage3D:xt,compressedTexSubImage2D:at,compressedTexSubImage3D:ft,scissor:Ct,viewport:mt,reset:oe}}function fc(s,t,e,n){const i=ag(n);switch(e){case th:return s*t;case nh:return s*t;case ih:return s*t*2;case sh:return s*t/i.components*i.byteLength;case Ba:return s*t/i.components*i.byteLength;case rh:return s*t*2/i.components*i.byteLength;case Ha:return s*t*2/i.components*i.byteLength;case eh:return s*t*3/i.components*i.byteLength;case un:return s*t*4/i.components*i.byteLength;case Va:return s*t*4/i.components*i.byteLength;case Sr:case br:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Er:case wr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case na:case sa:return Math.max(s,16)*Math.max(t,8)/4;case ea:case ia:return Math.max(s,8)*Math.max(t,8)/2;case ra:case oa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case aa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case la:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ca:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case ha:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case ua:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case da:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case fa:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case pa:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case ma:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case ga:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case _a:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case va:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case ya:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case xa:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Ma:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Tr:case Sa:case ba:return Math.ceil(s/4)*Math.ceil(t/4)*16;case oh:case Ea:return Math.ceil(s/4)*Math.ceil(t/4)*8;case wa:case Ta:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function ag(s){switch(s){case On:case Zc:return{byteLength:1,components:1};case Ds:case Jc:case Ns:return{byteLength:2,components:1};case Oa:case za:return{byteLength:2,components:4};case Ai:case Fa:case Dn:return{byteLength:4,components:1};case Qc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}function lg(s,t,e,n,i,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new zt,h=new WeakMap;let d;const u=new WeakMap;let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(w,v){return m?new OffscreenCanvas(w,v):Fr("canvas")}function _(w,v,F){let Y=1;const K=Et(w);if((K.width>F||K.height>F)&&(Y=F/Math.max(K.width,K.height)),Y<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){const q=Math.floor(Y*K.width),xt=Math.floor(Y*K.height);d===void 0&&(d=g(q,xt));const at=v?g(q,xt):d;return at.width=q,at.height=xt,at.getContext("2d").drawImage(w,0,0,q,xt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+q+"x"+xt+")."),at}else return"data"in w&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),w;return w}function p(w){return w.generateMipmaps}function f(w){s.generateMipmap(w)}function M(w){return w.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?s.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function b(w,v,F,Y,K=!1){if(w!==null){if(s[w]!==void 0)return s[w];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let q=v;if(v===s.RED&&(F===s.FLOAT&&(q=s.R32F),F===s.HALF_FLOAT&&(q=s.R16F),F===s.UNSIGNED_BYTE&&(q=s.R8)),v===s.RED_INTEGER&&(F===s.UNSIGNED_BYTE&&(q=s.R8UI),F===s.UNSIGNED_SHORT&&(q=s.R16UI),F===s.UNSIGNED_INT&&(q=s.R32UI),F===s.BYTE&&(q=s.R8I),F===s.SHORT&&(q=s.R16I),F===s.INT&&(q=s.R32I)),v===s.RG&&(F===s.FLOAT&&(q=s.RG32F),F===s.HALF_FLOAT&&(q=s.RG16F),F===s.UNSIGNED_BYTE&&(q=s.RG8)),v===s.RG_INTEGER&&(F===s.UNSIGNED_BYTE&&(q=s.RG8UI),F===s.UNSIGNED_SHORT&&(q=s.RG16UI),F===s.UNSIGNED_INT&&(q=s.RG32UI),F===s.BYTE&&(q=s.RG8I),F===s.SHORT&&(q=s.RG16I),F===s.INT&&(q=s.RG32I)),v===s.RGB_INTEGER&&(F===s.UNSIGNED_BYTE&&(q=s.RGB8UI),F===s.UNSIGNED_SHORT&&(q=s.RGB16UI),F===s.UNSIGNED_INT&&(q=s.RGB32UI),F===s.BYTE&&(q=s.RGB8I),F===s.SHORT&&(q=s.RGB16I),F===s.INT&&(q=s.RGB32I)),v===s.RGBA_INTEGER&&(F===s.UNSIGNED_BYTE&&(q=s.RGBA8UI),F===s.UNSIGNED_SHORT&&(q=s.RGBA16UI),F===s.UNSIGNED_INT&&(q=s.RGBA32UI),F===s.BYTE&&(q=s.RGBA8I),F===s.SHORT&&(q=s.RGBA16I),F===s.INT&&(q=s.RGBA32I)),v===s.RGB&&F===s.UNSIGNED_INT_5_9_9_9_REV&&(q=s.RGB9_E5),v===s.RGBA){const xt=K?Xr:Yt.getTransfer(Y);F===s.FLOAT&&(q=s.RGBA32F),F===s.HALF_FLOAT&&(q=s.RGBA16F),F===s.UNSIGNED_BYTE&&(q=xt===ne?s.SRGB8_ALPHA8:s.RGBA8),F===s.UNSIGNED_SHORT_4_4_4_4&&(q=s.RGBA4),F===s.UNSIGNED_SHORT_5_5_5_1&&(q=s.RGB5_A1)}return(q===s.R16F||q===s.R32F||q===s.RG16F||q===s.RG32F||q===s.RGBA16F||q===s.RGBA32F)&&t.get("EXT_color_buffer_float"),q}function S(w,v){let F;return w?v===null||v===Ai||v===ss?F=s.DEPTH24_STENCIL8:v===Dn?F=s.DEPTH32F_STENCIL8:v===Ds&&(F=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Ai||v===ss?F=s.DEPTH_COMPONENT24:v===Dn?F=s.DEPTH_COMPONENT32F:v===Ds&&(F=s.DEPTH_COMPONENT16),F}function D(w,v){return p(w)===!0||w.isFramebufferTexture&&w.minFilter!==Ne&&w.minFilter!==Mn?Math.log2(Math.max(v.width,v.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?v.mipmaps.length:1}function T(w){const v=w.target;v.removeEventListener("dispose",T),R(v),v.isVideoTexture&&h.delete(v)}function A(w){const v=w.target;v.removeEventListener("dispose",A),y(v)}function R(w){const v=n.get(w);if(v.__webglInit===void 0)return;const F=w.source,Y=u.get(F);if(Y){const K=Y[v.__cacheKey];K.usedTimes--,K.usedTimes===0&&E(w),Object.keys(Y).length===0&&u.delete(F)}n.remove(w)}function E(w){const v=n.get(w);s.deleteTexture(v.__webglTexture);const F=w.source,Y=u.get(F);delete Y[v.__cacheKey],o.memory.textures--}function y(w){const v=n.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),n.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(v.__webglFramebuffer[Y]))for(let K=0;K<v.__webglFramebuffer[Y].length;K++)s.deleteFramebuffer(v.__webglFramebuffer[Y][K]);else s.deleteFramebuffer(v.__webglFramebuffer[Y]);v.__webglDepthbuffer&&s.deleteRenderbuffer(v.__webglDepthbuffer[Y])}else{if(Array.isArray(v.__webglFramebuffer))for(let Y=0;Y<v.__webglFramebuffer.length;Y++)s.deleteFramebuffer(v.__webglFramebuffer[Y]);else s.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&s.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&s.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let Y=0;Y<v.__webglColorRenderbuffer.length;Y++)v.__webglColorRenderbuffer[Y]&&s.deleteRenderbuffer(v.__webglColorRenderbuffer[Y]);v.__webglDepthRenderbuffer&&s.deleteRenderbuffer(v.__webglDepthRenderbuffer)}const F=w.textures;for(let Y=0,K=F.length;Y<K;Y++){const q=n.get(F[Y]);q.__webglTexture&&(s.deleteTexture(q.__webglTexture),o.memory.textures--),n.remove(F[Y])}n.remove(w)}let C=0;function W(){C=0}function k(){const w=C;return w>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+i.maxTextures),C+=1,w}function B(w){const v=[];return v.push(w.wrapS),v.push(w.wrapT),v.push(w.wrapR||0),v.push(w.magFilter),v.push(w.minFilter),v.push(w.anisotropy),v.push(w.internalFormat),v.push(w.format),v.push(w.type),v.push(w.generateMipmaps),v.push(w.premultiplyAlpha),v.push(w.flipY),v.push(w.unpackAlignment),v.push(w.colorSpace),v.join()}function Z(w,v){const F=n.get(w);if(w.isVideoTexture&&wt(w),w.isRenderTargetTexture===!1&&w.version>0&&F.__version!==w.version){const Y=w.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{$(F,w,v);return}}e.bindTexture(s.TEXTURE_2D,F.__webglTexture,s.TEXTURE0+v)}function X(w,v){const F=n.get(w);if(w.version>0&&F.__version!==w.version){$(F,w,v);return}e.bindTexture(s.TEXTURE_2D_ARRAY,F.__webglTexture,s.TEXTURE0+v)}function et(w,v){const F=n.get(w);if(w.version>0&&F.__version!==w.version){$(F,w,v);return}e.bindTexture(s.TEXTURE_3D,F.__webglTexture,s.TEXTURE0+v)}function V(w,v){const F=n.get(w);if(w.version>0&&F.__version!==w.version){nt(F,w,v);return}e.bindTexture(s.TEXTURE_CUBE_MAP,F.__webglTexture,s.TEXTURE0+v)}const rt={[Qo]:s.REPEAT,[Si]:s.CLAMP_TO_EDGE,[ta]:s.MIRRORED_REPEAT},dt={[Ne]:s.NEAREST,[Yu]:s.NEAREST_MIPMAP_NEAREST,[Vs]:s.NEAREST_MIPMAP_LINEAR,[Mn]:s.LINEAR,[Zr]:s.LINEAR_MIPMAP_NEAREST,[bi]:s.LINEAR_MIPMAP_LINEAR},St={[Ju]:s.NEVER,[sd]:s.ALWAYS,[Qu]:s.LESS,[lh]:s.LEQUAL,[td]:s.EQUAL,[id]:s.GEQUAL,[ed]:s.GREATER,[nd]:s.NOTEQUAL};function Bt(w,v){if(v.type===Dn&&t.has("OES_texture_float_linear")===!1&&(v.magFilter===Mn||v.magFilter===Zr||v.magFilter===Vs||v.magFilter===bi||v.minFilter===Mn||v.minFilter===Zr||v.minFilter===Vs||v.minFilter===bi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(w,s.TEXTURE_WRAP_S,rt[v.wrapS]),s.texParameteri(w,s.TEXTURE_WRAP_T,rt[v.wrapT]),(w===s.TEXTURE_3D||w===s.TEXTURE_2D_ARRAY)&&s.texParameteri(w,s.TEXTURE_WRAP_R,rt[v.wrapR]),s.texParameteri(w,s.TEXTURE_MAG_FILTER,dt[v.magFilter]),s.texParameteri(w,s.TEXTURE_MIN_FILTER,dt[v.minFilter]),v.compareFunction&&(s.texParameteri(w,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(w,s.TEXTURE_COMPARE_FUNC,St[v.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Ne||v.minFilter!==Vs&&v.minFilter!==bi||v.type===Dn&&t.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||n.get(v).__currentAnisotropy){const F=t.get("EXT_texture_filter_anisotropic");s.texParameterf(w,F.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,i.getMaxAnisotropy())),n.get(v).__currentAnisotropy=v.anisotropy}}}function re(w,v){let F=!1;w.__webglInit===void 0&&(w.__webglInit=!0,v.addEventListener("dispose",T));const Y=v.source;let K=u.get(Y);K===void 0&&(K={},u.set(Y,K));const q=B(v);if(q!==w.__cacheKey){K[q]===void 0&&(K[q]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,F=!0),K[q].usedTimes++;const xt=K[w.__cacheKey];xt!==void 0&&(K[w.__cacheKey].usedTimes--,xt.usedTimes===0&&E(v)),w.__cacheKey=q,w.__webglTexture=K[q].texture}return F}function $(w,v,F){let Y=s.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(Y=s.TEXTURE_2D_ARRAY),v.isData3DTexture&&(Y=s.TEXTURE_3D);const K=re(w,v),q=v.source;e.bindTexture(Y,w.__webglTexture,s.TEXTURE0+F);const xt=n.get(q);if(q.version!==xt.__version||K===!0){e.activeTexture(s.TEXTURE0+F);const at=Yt.getPrimaries(Yt.workingColorSpace),ft=v.colorSpace===Qn?null:Yt.getPrimaries(v.colorSpace),$t=v.colorSpace===Qn||at===ft?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,v.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,v.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,$t);let Q=_(v.image,!1,i.maxTextureSize);Q=le(v,Q);const pt=r.convert(v.format,v.colorSpace),Tt=r.convert(v.type);let Ct=b(v.internalFormat,pt,Tt,v.colorSpace,v.isVideoTexture);Bt(Y,v);let mt;const Wt=v.mipmaps,kt=v.isVideoTexture!==!0,oe=xt.__version===void 0||K===!0,P=q.dataReady,st=D(v,Q);if(v.isDepthTexture)Ct=S(v.format===rs,v.type),oe&&(kt?e.texStorage2D(s.TEXTURE_2D,1,Ct,Q.width,Q.height):e.texImage2D(s.TEXTURE_2D,0,Ct,Q.width,Q.height,0,pt,Tt,null));else if(v.isDataTexture)if(Wt.length>0){kt&&oe&&e.texStorage2D(s.TEXTURE_2D,st,Ct,Wt[0].width,Wt[0].height);for(let H=0,j=Wt.length;H<j;H++)mt=Wt[H],kt?P&&e.texSubImage2D(s.TEXTURE_2D,H,0,0,mt.width,mt.height,pt,Tt,mt.data):e.texImage2D(s.TEXTURE_2D,H,Ct,mt.width,mt.height,0,pt,Tt,mt.data);v.generateMipmaps=!1}else kt?(oe&&e.texStorage2D(s.TEXTURE_2D,st,Ct,Q.width,Q.height),P&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,Q.width,Q.height,pt,Tt,Q.data)):e.texImage2D(s.TEXTURE_2D,0,Ct,Q.width,Q.height,0,pt,Tt,Q.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){kt&&oe&&e.texStorage3D(s.TEXTURE_2D_ARRAY,st,Ct,Wt[0].width,Wt[0].height,Q.depth);for(let H=0,j=Wt.length;H<j;H++)if(mt=Wt[H],v.format!==un)if(pt!==null)if(kt){if(P)if(v.layerUpdates.size>0){const ut=fc(mt.width,mt.height,v.format,v.type);for(const ct of v.layerUpdates){const Dt=mt.data.subarray(ct*ut/mt.data.BYTES_PER_ELEMENT,(ct+1)*ut/mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,H,0,0,ct,mt.width,mt.height,1,pt,Dt)}v.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,H,0,0,0,mt.width,mt.height,Q.depth,pt,mt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,H,Ct,mt.width,mt.height,Q.depth,0,mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else kt?P&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,H,0,0,0,mt.width,mt.height,Q.depth,pt,Tt,mt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,H,Ct,mt.width,mt.height,Q.depth,0,pt,Tt,mt.data)}else{kt&&oe&&e.texStorage2D(s.TEXTURE_2D,st,Ct,Wt[0].width,Wt[0].height);for(let H=0,j=Wt.length;H<j;H++)mt=Wt[H],v.format!==un?pt!==null?kt?P&&e.compressedTexSubImage2D(s.TEXTURE_2D,H,0,0,mt.width,mt.height,pt,mt.data):e.compressedTexImage2D(s.TEXTURE_2D,H,Ct,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):kt?P&&e.texSubImage2D(s.TEXTURE_2D,H,0,0,mt.width,mt.height,pt,Tt,mt.data):e.texImage2D(s.TEXTURE_2D,H,Ct,mt.width,mt.height,0,pt,Tt,mt.data)}else if(v.isDataArrayTexture)if(kt){if(oe&&e.texStorage3D(s.TEXTURE_2D_ARRAY,st,Ct,Q.width,Q.height,Q.depth),P)if(v.layerUpdates.size>0){const H=fc(Q.width,Q.height,v.format,v.type);for(const j of v.layerUpdates){const ut=Q.data.subarray(j*H/Q.data.BYTES_PER_ELEMENT,(j+1)*H/Q.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,j,Q.width,Q.height,1,pt,Tt,ut)}v.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,pt,Tt,Q.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Ct,Q.width,Q.height,Q.depth,0,pt,Tt,Q.data);else if(v.isData3DTexture)kt?(oe&&e.texStorage3D(s.TEXTURE_3D,st,Ct,Q.width,Q.height,Q.depth),P&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,pt,Tt,Q.data)):e.texImage3D(s.TEXTURE_3D,0,Ct,Q.width,Q.height,Q.depth,0,pt,Tt,Q.data);else if(v.isFramebufferTexture){if(oe)if(kt)e.texStorage2D(s.TEXTURE_2D,st,Ct,Q.width,Q.height);else{let H=Q.width,j=Q.height;for(let ut=0;ut<st;ut++)e.texImage2D(s.TEXTURE_2D,ut,Ct,H,j,0,pt,Tt,null),H>>=1,j>>=1}}else if(Wt.length>0){if(kt&&oe){const H=Et(Wt[0]);e.texStorage2D(s.TEXTURE_2D,st,Ct,H.width,H.height)}for(let H=0,j=Wt.length;H<j;H++)mt=Wt[H],kt?P&&e.texSubImage2D(s.TEXTURE_2D,H,0,0,pt,Tt,mt):e.texImage2D(s.TEXTURE_2D,H,Ct,pt,Tt,mt);v.generateMipmaps=!1}else if(kt){if(oe){const H=Et(Q);e.texStorage2D(s.TEXTURE_2D,st,Ct,H.width,H.height)}P&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,pt,Tt,Q)}else e.texImage2D(s.TEXTURE_2D,0,Ct,pt,Tt,Q);p(v)&&f(Y),xt.__version=q.version,v.onUpdate&&v.onUpdate(v)}w.__version=v.version}function nt(w,v,F){if(v.image.length!==6)return;const Y=re(w,v),K=v.source;e.bindTexture(s.TEXTURE_CUBE_MAP,w.__webglTexture,s.TEXTURE0+F);const q=n.get(K);if(K.version!==q.__version||Y===!0){e.activeTexture(s.TEXTURE0+F);const xt=Yt.getPrimaries(Yt.workingColorSpace),at=v.colorSpace===Qn?null:Yt.getPrimaries(v.colorSpace),ft=v.colorSpace===Qn||xt===at?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,v.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,v.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ft);const $t=v.isCompressedTexture||v.image[0].isCompressedTexture,Q=v.image[0]&&v.image[0].isDataTexture,pt=[];for(let j=0;j<6;j++)!$t&&!Q?pt[j]=_(v.image[j],!0,i.maxCubemapSize):pt[j]=Q?v.image[j].image:v.image[j],pt[j]=le(v,pt[j]);const Tt=pt[0],Ct=r.convert(v.format,v.colorSpace),mt=r.convert(v.type),Wt=b(v.internalFormat,Ct,mt,v.colorSpace),kt=v.isVideoTexture!==!0,oe=q.__version===void 0||Y===!0,P=K.dataReady;let st=D(v,Tt);Bt(s.TEXTURE_CUBE_MAP,v);let H;if($t){kt&&oe&&e.texStorage2D(s.TEXTURE_CUBE_MAP,st,Wt,Tt.width,Tt.height);for(let j=0;j<6;j++){H=pt[j].mipmaps;for(let ut=0;ut<H.length;ut++){const ct=H[ut];v.format!==un?Ct!==null?kt?P&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut,0,0,ct.width,ct.height,Ct,ct.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut,Wt,ct.width,ct.height,0,ct.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):kt?P&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut,0,0,ct.width,ct.height,Ct,mt,ct.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut,Wt,ct.width,ct.height,0,Ct,mt,ct.data)}}}else{if(H=v.mipmaps,kt&&oe){H.length>0&&st++;const j=Et(pt[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,st,Wt,j.width,j.height)}for(let j=0;j<6;j++)if(Q){kt?P&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,pt[j].width,pt[j].height,Ct,mt,pt[j].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Wt,pt[j].width,pt[j].height,0,Ct,mt,pt[j].data);for(let ut=0;ut<H.length;ut++){const Dt=H[ut].image[j].image;kt?P&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut+1,0,0,Dt.width,Dt.height,Ct,mt,Dt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut+1,Wt,Dt.width,Dt.height,0,Ct,mt,Dt.data)}}else{kt?P&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,Ct,mt,pt[j]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,Wt,Ct,mt,pt[j]);for(let ut=0;ut<H.length;ut++){const ct=H[ut];kt?P&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut+1,0,0,Ct,mt,ct.image[j]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+j,ut+1,Wt,Ct,mt,ct.image[j])}}}p(v)&&f(s.TEXTURE_CUBE_MAP),q.__version=K.version,v.onUpdate&&v.onUpdate(v)}w.__version=v.version}function yt(w,v,F,Y,K,q){const xt=r.convert(F.format,F.colorSpace),at=r.convert(F.type),ft=b(F.internalFormat,xt,at,F.colorSpace),$t=n.get(v),Q=n.get(F);if(Q.__renderTarget=v,!$t.__hasExternalTextures){const pt=Math.max(1,v.width>>q),Tt=Math.max(1,v.height>>q);K===s.TEXTURE_3D||K===s.TEXTURE_2D_ARRAY?e.texImage3D(K,q,ft,pt,Tt,v.depth,0,xt,at,null):e.texImage2D(K,q,ft,pt,Tt,0,xt,at,null)}e.bindFramebuffer(s.FRAMEBUFFER,w),Gt(v)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Y,K,Q.__webglTexture,0,Vt(v)):(K===s.TEXTURE_2D||K>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,Y,K,Q.__webglTexture,q),e.bindFramebuffer(s.FRAMEBUFFER,null)}function ot(w,v,F){if(s.bindRenderbuffer(s.RENDERBUFFER,w),v.depthBuffer){const Y=v.depthTexture,K=Y&&Y.isDepthTexture?Y.type:null,q=S(v.stencilBuffer,K),xt=v.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,at=Vt(v);Gt(v)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,at,q,v.width,v.height):F?s.renderbufferStorageMultisample(s.RENDERBUFFER,at,q,v.width,v.height):s.renderbufferStorage(s.RENDERBUFFER,q,v.width,v.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,xt,s.RENDERBUFFER,w)}else{const Y=v.textures;for(let K=0;K<Y.length;K++){const q=Y[K],xt=r.convert(q.format,q.colorSpace),at=r.convert(q.type),ft=b(q.internalFormat,xt,at,q.colorSpace),$t=Vt(v);F&&Gt(v)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,$t,ft,v.width,v.height):Gt(v)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,$t,ft,v.width,v.height):s.renderbufferStorage(s.RENDERBUFFER,ft,v.width,v.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function At(w,v){if(v&&v.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,w),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Y=n.get(v.depthTexture);Y.__renderTarget=v,(!Y.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),Z(v.depthTexture,0);const K=Y.__webglTexture,q=Vt(v);if(v.depthTexture.format===Qi)Gt(v)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,K,0,q):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,K,0);else if(v.depthTexture.format===rs)Gt(v)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,K,0,q):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,K,0);else throw new Error("Unknown depthTexture format")}function Lt(w){const v=n.get(w),F=w.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==w.depthTexture){const Y=w.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),Y){const K=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,Y.removeEventListener("dispose",K)};Y.addEventListener("dispose",K),v.__depthDisposeCallback=K}v.__boundDepthTexture=Y}if(w.depthTexture&&!v.__autoAllocateDepthBuffer){if(F)throw new Error("target.depthTexture not supported in Cube render targets");At(v.__webglFramebuffer,w)}else if(F){v.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(e.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer[Y]),v.__webglDepthbuffer[Y]===void 0)v.__webglDepthbuffer[Y]=s.createRenderbuffer(),ot(v.__webglDepthbuffer[Y],w,!1);else{const K=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,q=v.__webglDepthbuffer[Y];s.bindRenderbuffer(s.RENDERBUFFER,q),s.framebufferRenderbuffer(s.FRAMEBUFFER,K,s.RENDERBUFFER,q)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=s.createRenderbuffer(),ot(v.__webglDepthbuffer,w,!1);else{const Y=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,K=v.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,K),s.framebufferRenderbuffer(s.FRAMEBUFFER,Y,s.RENDERBUFFER,K)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Ht(w,v,F){const Y=n.get(w);v!==void 0&&yt(Y.__webglFramebuffer,w,w.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),F!==void 0&&Lt(w)}function pe(w){const v=w.texture,F=n.get(w),Y=n.get(v);w.addEventListener("dispose",A);const K=w.textures,q=w.isWebGLCubeRenderTarget===!0,xt=K.length>1;if(xt||(Y.__webglTexture===void 0&&(Y.__webglTexture=s.createTexture()),Y.__version=v.version,o.memory.textures++),q){F.__webglFramebuffer=[];for(let at=0;at<6;at++)if(v.mipmaps&&v.mipmaps.length>0){F.__webglFramebuffer[at]=[];for(let ft=0;ft<v.mipmaps.length;ft++)F.__webglFramebuffer[at][ft]=s.createFramebuffer()}else F.__webglFramebuffer[at]=s.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){F.__webglFramebuffer=[];for(let at=0;at<v.mipmaps.length;at++)F.__webglFramebuffer[at]=s.createFramebuffer()}else F.__webglFramebuffer=s.createFramebuffer();if(xt)for(let at=0,ft=K.length;at<ft;at++){const $t=n.get(K[at]);$t.__webglTexture===void 0&&($t.__webglTexture=s.createTexture(),o.memory.textures++)}if(w.samples>0&&Gt(w)===!1){F.__webglMultisampledFramebuffer=s.createFramebuffer(),F.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let at=0;at<K.length;at++){const ft=K[at];F.__webglColorRenderbuffer[at]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,F.__webglColorRenderbuffer[at]);const $t=r.convert(ft.format,ft.colorSpace),Q=r.convert(ft.type),pt=b(ft.internalFormat,$t,Q,ft.colorSpace,w.isXRRenderTarget===!0),Tt=Vt(w);s.renderbufferStorageMultisample(s.RENDERBUFFER,Tt,pt,w.width,w.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+at,s.RENDERBUFFER,F.__webglColorRenderbuffer[at])}s.bindRenderbuffer(s.RENDERBUFFER,null),w.depthBuffer&&(F.__webglDepthRenderbuffer=s.createRenderbuffer(),ot(F.__webglDepthRenderbuffer,w,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(q){e.bindTexture(s.TEXTURE_CUBE_MAP,Y.__webglTexture),Bt(s.TEXTURE_CUBE_MAP,v);for(let at=0;at<6;at++)if(v.mipmaps&&v.mipmaps.length>0)for(let ft=0;ft<v.mipmaps.length;ft++)yt(F.__webglFramebuffer[at][ft],w,v,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+at,ft);else yt(F.__webglFramebuffer[at],w,v,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+at,0);p(v)&&f(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(xt){for(let at=0,ft=K.length;at<ft;at++){const $t=K[at],Q=n.get($t);e.bindTexture(s.TEXTURE_2D,Q.__webglTexture),Bt(s.TEXTURE_2D,$t),yt(F.__webglFramebuffer,w,$t,s.COLOR_ATTACHMENT0+at,s.TEXTURE_2D,0),p($t)&&f(s.TEXTURE_2D)}e.unbindTexture()}else{let at=s.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(at=w.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(at,Y.__webglTexture),Bt(at,v),v.mipmaps&&v.mipmaps.length>0)for(let ft=0;ft<v.mipmaps.length;ft++)yt(F.__webglFramebuffer[ft],w,v,s.COLOR_ATTACHMENT0,at,ft);else yt(F.__webglFramebuffer,w,v,s.COLOR_ATTACHMENT0,at,0);p(v)&&f(at),e.unbindTexture()}w.depthBuffer&&Lt(w)}function qt(w){const v=w.textures;for(let F=0,Y=v.length;F<Y;F++){const K=v[F];if(p(K)){const q=M(w),xt=n.get(K).__webglTexture;e.bindTexture(q,xt),f(q),e.unbindTexture()}}}const _e=[],U=[];function Ze(w){if(w.samples>0){if(Gt(w)===!1){const v=w.textures,F=w.width,Y=w.height;let K=s.COLOR_BUFFER_BIT;const q=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,xt=n.get(w),at=v.length>1;if(at)for(let ft=0;ft<v.length;ft++)e.bindFramebuffer(s.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,xt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,xt.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let ft=0;ft<v.length;ft++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(K|=s.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(K|=s.STENCIL_BUFFER_BIT)),at){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,xt.__webglColorRenderbuffer[ft]);const $t=n.get(v[ft]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,$t,0)}s.blitFramebuffer(0,0,F,Y,0,0,F,Y,K,s.NEAREST),l===!0&&(_e.length=0,U.length=0,_e.push(s.COLOR_ATTACHMENT0+ft),w.depthBuffer&&w.resolveDepthBuffer===!1&&(_e.push(q),U.push(q),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,U)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,_e))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),at)for(let ft=0;ft<v.length;ft++){e.bindFramebuffer(s.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,xt.__webglColorRenderbuffer[ft]);const $t=n.get(v[ft]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,xt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,$t,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,xt.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&l){const v=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[v])}}}function Vt(w){return Math.min(i.maxSamples,w.samples)}function Gt(w){const v=n.get(w);return w.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function wt(w){const v=o.render.frame;h.get(w)!==v&&(h.set(w,v),w.update())}function le(w,v){const F=w.colorSpace,Y=w.format,K=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||F!==as&&F!==Qn&&(Yt.getTransfer(F)===ne?(Y!==un||K!==On)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",F)),v}function Et(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(c.width=w.naturalWidth||w.width,c.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(c.width=w.displayWidth,c.height=w.displayHeight):(c.width=w.width,c.height=w.height),c}this.allocateTextureUnit=k,this.resetTextureUnits=W,this.setTexture2D=Z,this.setTexture2DArray=X,this.setTexture3D=et,this.setTextureCube=V,this.rebindTextures=Ht,this.setupRenderTarget=pe,this.updateRenderTargetMipmap=qt,this.updateMultisampleRenderTarget=Ze,this.setupDepthRenderbuffer=Lt,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=Gt}function cg(s,t){function e(n,i=Qn){let r;const o=Yt.getTransfer(i);if(n===On)return s.UNSIGNED_BYTE;if(n===Oa)return s.UNSIGNED_SHORT_4_4_4_4;if(n===za)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Qc)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Zc)return s.BYTE;if(n===Jc)return s.SHORT;if(n===Ds)return s.UNSIGNED_SHORT;if(n===Fa)return s.INT;if(n===Ai)return s.UNSIGNED_INT;if(n===Dn)return s.FLOAT;if(n===Ns)return s.HALF_FLOAT;if(n===th)return s.ALPHA;if(n===eh)return s.RGB;if(n===un)return s.RGBA;if(n===nh)return s.LUMINANCE;if(n===ih)return s.LUMINANCE_ALPHA;if(n===Qi)return s.DEPTH_COMPONENT;if(n===rs)return s.DEPTH_STENCIL;if(n===sh)return s.RED;if(n===Ba)return s.RED_INTEGER;if(n===rh)return s.RG;if(n===Ha)return s.RG_INTEGER;if(n===Va)return s.RGBA_INTEGER;if(n===Sr||n===br||n===Er||n===wr)if(o===ne)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Sr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===br)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Er)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===wr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Sr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===br)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Er)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===wr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ea||n===na||n===ia||n===sa)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ea)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===na)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ia)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===sa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ra||n===oa||n===aa)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ra||n===oa)return o===ne?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===aa)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===la||n===ca||n===ha||n===ua||n===da||n===fa||n===pa||n===ma||n===ga||n===_a||n===va||n===ya||n===xa||n===Ma)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===la)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===ca)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===ha)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ua)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===da)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===fa)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===pa)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ma)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ga)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===_a)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===va)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ya)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===xa)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ma)return o===ne?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Tr||n===Sa||n===ba)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Tr)return o===ne?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Sa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ba)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===oh||n===Ea||n===wa||n===Ta)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Tr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Ea)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===wa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ta)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ss?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}class hg extends Ge{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class de extends Ee{constructor(){super(),this.isGroup=!0,this.type="Group"}}const ug={type:"move"};class To{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new de,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new de,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new de,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const _ of t.hand.values()){const p=e.getJointPose(_,n),f=this._getHandJoint(c,_);p!==null&&(f.matrix.fromArray(p.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=p.radius),f.visible=p!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),m=.02,g=.005;c.inputState.pinching&&u>m+g?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=m-g&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ug)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new de;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const dg=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fg=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class pg{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new ze,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new oi({vertexShader:dg,fragmentShader:fg,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new me(new wi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class mg extends ls{constructor(t,e){super();const n=this;let i=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,d=null,u=null,m=null,g=null;const _=new pg,p=e.getContextAttributes();let f=null,M=null;const b=[],S=[],D=new zt;let T=null;const A=new Ge;A.viewport=new se;const R=new Ge;R.viewport=new se;const E=[A,R],y=new hg;let C=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let nt=b[$];return nt===void 0&&(nt=new To,b[$]=nt),nt.getTargetRaySpace()},this.getControllerGrip=function($){let nt=b[$];return nt===void 0&&(nt=new To,b[$]=nt),nt.getGripSpace()},this.getHand=function($){let nt=b[$];return nt===void 0&&(nt=new To,b[$]=nt),nt.getHandSpace()};function k($){const nt=S.indexOf($.inputSource);if(nt===-1)return;const yt=b[nt];yt!==void 0&&(yt.update($.inputSource,$.frame,c||o),yt.dispatchEvent({type:$.type,data:$.inputSource}))}function B(){i.removeEventListener("select",k),i.removeEventListener("selectstart",k),i.removeEventListener("selectend",k),i.removeEventListener("squeeze",k),i.removeEventListener("squeezestart",k),i.removeEventListener("squeezeend",k),i.removeEventListener("end",B),i.removeEventListener("inputsourceschange",Z);for(let $=0;$<b.length;$++){const nt=S[$];nt!==null&&(S[$]=null,b[$].disconnect(nt))}C=null,W=null,_.reset(),t.setRenderTarget(f),m=null,u=null,d=null,i=null,M=null,re.stop(),n.isPresenting=!1,t.setPixelRatio(T),t.setSize(D.width,D.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function($){r=$,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){a=$,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return u!==null?u:m},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function($){if(i=$,i!==null){if(f=t.getRenderTarget(),i.addEventListener("select",k),i.addEventListener("selectstart",k),i.addEventListener("selectend",k),i.addEventListener("squeeze",k),i.addEventListener("squeezestart",k),i.addEventListener("squeezeend",k),i.addEventListener("end",B),i.addEventListener("inputsourceschange",Z),p.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(D),i.renderState.layers===void 0){const nt={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(i,e,nt),i.updateRenderState({baseLayer:m}),t.setPixelRatio(1),t.setSize(m.framebufferWidth,m.framebufferHeight,!1),M=new Ci(m.framebufferWidth,m.framebufferHeight,{format:un,type:On,colorSpace:t.outputColorSpace,stencilBuffer:p.stencil})}else{let nt=null,yt=null,ot=null;p.depth&&(ot=p.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,nt=p.stencil?rs:Qi,yt=p.stencil?ss:Ai);const At={colorFormat:e.RGBA8,depthFormat:ot,scaleFactor:r};d=new XRWebGLBinding(i,e),u=d.createProjectionLayer(At),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),M=new Ci(u.textureWidth,u.textureHeight,{format:un,type:On,depthTexture:new Sh(u.textureWidth,u.textureHeight,yt,void 0,void 0,void 0,void 0,void 0,void 0,nt),stencilBuffer:p.stencil,colorSpace:t.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await i.requestReferenceSpace(a),re.setContext(i),re.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function Z($){for(let nt=0;nt<$.removed.length;nt++){const yt=$.removed[nt],ot=S.indexOf(yt);ot>=0&&(S[ot]=null,b[ot].disconnect(yt))}for(let nt=0;nt<$.added.length;nt++){const yt=$.added[nt];let ot=S.indexOf(yt);if(ot===-1){for(let Lt=0;Lt<b.length;Lt++)if(Lt>=S.length){S.push(yt),ot=Lt;break}else if(S[Lt]===null){S[Lt]=yt,ot=Lt;break}if(ot===-1)break}const At=b[ot];At&&At.connect(yt)}}const X=new N,et=new N;function V($,nt,yt){X.setFromMatrixPosition(nt.matrixWorld),et.setFromMatrixPosition(yt.matrixWorld);const ot=X.distanceTo(et),At=nt.projectionMatrix.elements,Lt=yt.projectionMatrix.elements,Ht=At[14]/(At[10]-1),pe=At[14]/(At[10]+1),qt=(At[9]+1)/At[5],_e=(At[9]-1)/At[5],U=(At[8]-1)/At[0],Ze=(Lt[8]+1)/Lt[0],Vt=Ht*U,Gt=Ht*Ze,wt=ot/(-U+Ze),le=wt*-U;if(nt.matrixWorld.decompose($.position,$.quaternion,$.scale),$.translateX(le),$.translateZ(wt),$.matrixWorld.compose($.position,$.quaternion,$.scale),$.matrixWorldInverse.copy($.matrixWorld).invert(),At[10]===-1)$.projectionMatrix.copy(nt.projectionMatrix),$.projectionMatrixInverse.copy(nt.projectionMatrixInverse);else{const Et=Ht+wt,w=pe+wt,v=Vt-le,F=Gt+(ot-le),Y=qt*pe/w*Et,K=_e*pe/w*Et;$.projectionMatrix.makePerspective(v,F,Y,K,Et,w),$.projectionMatrixInverse.copy($.projectionMatrix).invert()}}function rt($,nt){nt===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(nt.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(i===null)return;let nt=$.near,yt=$.far;_.texture!==null&&(_.depthNear>0&&(nt=_.depthNear),_.depthFar>0&&(yt=_.depthFar)),y.near=R.near=A.near=nt,y.far=R.far=A.far=yt,(C!==y.near||W!==y.far)&&(i.updateRenderState({depthNear:y.near,depthFar:y.far}),C=y.near,W=y.far),A.layers.mask=$.layers.mask|2,R.layers.mask=$.layers.mask|4,y.layers.mask=A.layers.mask|R.layers.mask;const ot=$.parent,At=y.cameras;rt(y,ot);for(let Lt=0;Lt<At.length;Lt++)rt(At[Lt],ot);At.length===2?V(y,A,R):y.projectionMatrix.copy(A.projectionMatrix),dt($,y,ot)};function dt($,nt,yt){yt===null?$.matrix.copy(nt.matrixWorld):($.matrix.copy(yt.matrixWorld),$.matrix.invert(),$.matrix.multiply(nt.matrixWorld)),$.matrix.decompose($.position,$.quaternion,$.scale),$.updateMatrixWorld(!0),$.projectionMatrix.copy(nt.projectionMatrix),$.projectionMatrixInverse.copy(nt.projectionMatrixInverse),$.isPerspectiveCamera&&($.fov=Ca*2*Math.atan(1/$.projectionMatrix.elements[5]),$.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(u===null&&m===null))return l},this.setFoveation=function($){l=$,u!==null&&(u.fixedFoveation=$),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=$)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(y)};let St=null;function Bt($,nt){if(h=nt.getViewerPose(c||o),g=nt,h!==null){const yt=h.views;m!==null&&(t.setRenderTargetFramebuffer(M,m.framebuffer),t.setRenderTarget(M));let ot=!1;yt.length!==y.cameras.length&&(y.cameras.length=0,ot=!0);for(let Lt=0;Lt<yt.length;Lt++){const Ht=yt[Lt];let pe=null;if(m!==null)pe=m.getViewport(Ht);else{const _e=d.getViewSubImage(u,Ht);pe=_e.viewport,Lt===0&&(t.setRenderTargetTextures(M,_e.colorTexture,u.ignoreDepthValues?void 0:_e.depthStencilTexture),t.setRenderTarget(M))}let qt=E[Lt];qt===void 0&&(qt=new Ge,qt.layers.enable(Lt),qt.viewport=new se,E[Lt]=qt),qt.matrix.fromArray(Ht.transform.matrix),qt.matrix.decompose(qt.position,qt.quaternion,qt.scale),qt.projectionMatrix.fromArray(Ht.projectionMatrix),qt.projectionMatrixInverse.copy(qt.projectionMatrix).invert(),qt.viewport.set(pe.x,pe.y,pe.width,pe.height),Lt===0&&(y.matrix.copy(qt.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),ot===!0&&y.cameras.push(qt)}const At=i.enabledFeatures;if(At&&At.includes("depth-sensing")){const Lt=d.getDepthInformation(yt[0]);Lt&&Lt.isValid&&Lt.texture&&_.init(t,Lt,i.renderState)}}for(let yt=0;yt<b.length;yt++){const ot=S[yt],At=b[yt];ot!==null&&At!==void 0&&At.update(ot,nt,c||o)}St&&St($,nt),nt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:nt}),g=null}const re=new xh;re.setAnimationLoop(Bt),this.setAnimationLoop=function($){St=$},this.dispose=function(){}}}const pi=new En,gg=new ue;function _g(s,t){function e(p,f){p.matrixAutoUpdate===!0&&p.updateMatrix(),f.value.copy(p.matrix)}function n(p,f){f.color.getRGB(p.fogColor.value,_h(s)),f.isFog?(p.fogNear.value=f.near,p.fogFar.value=f.far):f.isFogExp2&&(p.fogDensity.value=f.density)}function i(p,f,M,b,S){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(p,f):f.isMeshToonMaterial?(r(p,f),d(p,f)):f.isMeshPhongMaterial?(r(p,f),h(p,f)):f.isMeshStandardMaterial?(r(p,f),u(p,f),f.isMeshPhysicalMaterial&&m(p,f,S)):f.isMeshMatcapMaterial?(r(p,f),g(p,f)):f.isMeshDepthMaterial?r(p,f):f.isMeshDistanceMaterial?(r(p,f),_(p,f)):f.isMeshNormalMaterial?r(p,f):f.isLineBasicMaterial?(o(p,f),f.isLineDashedMaterial&&a(p,f)):f.isPointsMaterial?l(p,f,M,b):f.isSpriteMaterial?c(p,f):f.isShadowMaterial?(p.color.value.copy(f.color),p.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(p,f){p.opacity.value=f.opacity,f.color&&p.diffuse.value.copy(f.color),f.emissive&&p.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(p.map.value=f.map,e(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,e(f.alphaMap,p.alphaMapTransform)),f.bumpMap&&(p.bumpMap.value=f.bumpMap,e(f.bumpMap,p.bumpMapTransform),p.bumpScale.value=f.bumpScale,f.side===We&&(p.bumpScale.value*=-1)),f.normalMap&&(p.normalMap.value=f.normalMap,e(f.normalMap,p.normalMapTransform),p.normalScale.value.copy(f.normalScale),f.side===We&&p.normalScale.value.negate()),f.displacementMap&&(p.displacementMap.value=f.displacementMap,e(f.displacementMap,p.displacementMapTransform),p.displacementScale.value=f.displacementScale,p.displacementBias.value=f.displacementBias),f.emissiveMap&&(p.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,p.emissiveMapTransform)),f.specularMap&&(p.specularMap.value=f.specularMap,e(f.specularMap,p.specularMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest);const M=t.get(f),b=M.envMap,S=M.envMapRotation;b&&(p.envMap.value=b,pi.copy(S),pi.x*=-1,pi.y*=-1,pi.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(pi.y*=-1,pi.z*=-1),p.envMapRotation.value.setFromMatrix4(gg.makeRotationFromEuler(pi)),p.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=f.reflectivity,p.ior.value=f.ior,p.refractionRatio.value=f.refractionRatio),f.lightMap&&(p.lightMap.value=f.lightMap,p.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,p.lightMapTransform)),f.aoMap&&(p.aoMap.value=f.aoMap,p.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,p.aoMapTransform))}function o(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,f.map&&(p.map.value=f.map,e(f.map,p.mapTransform))}function a(p,f){p.dashSize.value=f.dashSize,p.totalSize.value=f.dashSize+f.gapSize,p.scale.value=f.scale}function l(p,f,M,b){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.size.value=f.size*M,p.scale.value=b*.5,f.map&&(p.map.value=f.map,e(f.map,p.uvTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,e(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function c(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.rotation.value=f.rotation,f.map&&(p.map.value=f.map,e(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,e(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function h(p,f){p.specular.value.copy(f.specular),p.shininess.value=Math.max(f.shininess,1e-4)}function d(p,f){f.gradientMap&&(p.gradientMap.value=f.gradientMap)}function u(p,f){p.metalness.value=f.metalness,f.metalnessMap&&(p.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,p.metalnessMapTransform)),p.roughness.value=f.roughness,f.roughnessMap&&(p.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,p.roughnessMapTransform)),f.envMap&&(p.envMapIntensity.value=f.envMapIntensity)}function m(p,f,M){p.ior.value=f.ior,f.sheen>0&&(p.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),p.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(p.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,p.sheenColorMapTransform)),f.sheenRoughnessMap&&(p.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,p.sheenRoughnessMapTransform))),f.clearcoat>0&&(p.clearcoat.value=f.clearcoat,p.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(p.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,p.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(p.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===We&&p.clearcoatNormalScale.value.negate())),f.dispersion>0&&(p.dispersion.value=f.dispersion),f.iridescence>0&&(p.iridescence.value=f.iridescence,p.iridescenceIOR.value=f.iridescenceIOR,p.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(p.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,p.iridescenceMapTransform)),f.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),f.transmission>0&&(p.transmission.value=f.transmission,p.transmissionSamplerMap.value=M.texture,p.transmissionSamplerSize.value.set(M.width,M.height),f.transmissionMap&&(p.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,p.transmissionMapTransform)),p.thickness.value=f.thickness,f.thicknessMap&&(p.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=f.attenuationDistance,p.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(p.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(p.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=f.specularIntensity,p.specularColor.value.copy(f.specularColor),f.specularColorMap&&(p.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,p.specularColorMapTransform)),f.specularIntensityMap&&(p.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,f){f.matcap&&(p.matcap.value=f.matcap)}function _(p,f){const M=t.get(f).light;p.referencePosition.value.setFromMatrixPosition(M.matrixWorld),p.nearDistance.value=M.shadow.camera.near,p.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function vg(s,t,e,n){let i={},r={},o=[];const a=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(M,b){const S=b.program;n.uniformBlockBinding(M,S)}function c(M,b){let S=i[M.id];S===void 0&&(g(M),S=h(M),i[M.id]=S,M.addEventListener("dispose",p));const D=b.program;n.updateUBOMapping(M,D);const T=t.render.frame;r[M.id]!==T&&(u(M),r[M.id]=T)}function h(M){const b=d();M.__bindingPointIndex=b;const S=s.createBuffer(),D=M.__size,T=M.usage;return s.bindBuffer(s.UNIFORM_BUFFER,S),s.bufferData(s.UNIFORM_BUFFER,D,T),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,b,S),S}function d(){for(let M=0;M<a;M++)if(o.indexOf(M)===-1)return o.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(M){const b=i[M.id],S=M.uniforms,D=M.__cache;s.bindBuffer(s.UNIFORM_BUFFER,b);for(let T=0,A=S.length;T<A;T++){const R=Array.isArray(S[T])?S[T]:[S[T]];for(let E=0,y=R.length;E<y;E++){const C=R[E];if(m(C,T,E,D)===!0){const W=C.__offset,k=Array.isArray(C.value)?C.value:[C.value];let B=0;for(let Z=0;Z<k.length;Z++){const X=k[Z],et=_(X);typeof X=="number"||typeof X=="boolean"?(C.__data[0]=X,s.bufferSubData(s.UNIFORM_BUFFER,W+B,C.__data)):X.isMatrix3?(C.__data[0]=X.elements[0],C.__data[1]=X.elements[1],C.__data[2]=X.elements[2],C.__data[3]=0,C.__data[4]=X.elements[3],C.__data[5]=X.elements[4],C.__data[6]=X.elements[5],C.__data[7]=0,C.__data[8]=X.elements[6],C.__data[9]=X.elements[7],C.__data[10]=X.elements[8],C.__data[11]=0):(X.toArray(C.__data,B),B+=et.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,W,C.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function m(M,b,S,D){const T=M.value,A=b+"_"+S;if(D[A]===void 0)return typeof T=="number"||typeof T=="boolean"?D[A]=T:D[A]=T.clone(),!0;{const R=D[A];if(typeof T=="number"||typeof T=="boolean"){if(R!==T)return D[A]=T,!0}else if(R.equals(T)===!1)return R.copy(T),!0}return!1}function g(M){const b=M.uniforms;let S=0;const D=16;for(let A=0,R=b.length;A<R;A++){const E=Array.isArray(b[A])?b[A]:[b[A]];for(let y=0,C=E.length;y<C;y++){const W=E[y],k=Array.isArray(W.value)?W.value:[W.value];for(let B=0,Z=k.length;B<Z;B++){const X=k[B],et=_(X),V=S%D,rt=V%et.boundary,dt=V+rt;S+=rt,dt!==0&&D-dt<et.storage&&(S+=D-dt),W.__data=new Float32Array(et.storage/Float32Array.BYTES_PER_ELEMENT),W.__offset=S,S+=et.storage}}}const T=S%D;return T>0&&(S+=D-T),M.__size=S,M.__cache={},this}function _(M){const b={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(b.boundary=4,b.storage=4):M.isVector2?(b.boundary=8,b.storage=8):M.isVector3||M.isColor?(b.boundary=16,b.storage=12):M.isVector4?(b.boundary=16,b.storage=16):M.isMatrix3?(b.boundary=48,b.storage=48):M.isMatrix4?(b.boundary=64,b.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),b}function p(M){const b=M.target;b.removeEventListener("dispose",p);const S=o.indexOf(b.__bindingPointIndex);o.splice(S,1),s.deleteBuffer(i[b.id]),delete i[b.id],delete r[b.id]}function f(){for(const M in i)s.deleteBuffer(i[M]);o=[],i={},r={}}return{bind:l,update:c,dispose:f}}class yg{constructor(t={}){const{canvas:e=od(),context:n=null,depth:i=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=o;const g=new Uint32Array(4),_=new Int32Array(4);let p=null,f=null;const M=[],b=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Re,this.toneMapping=Nn,this.toneMappingExposure=1;const S=this;let D=!1,T=0,A=0,R=null,E=-1,y=null;const C=new se,W=new se;let k=null;const B=new It(0);let Z=0,X=e.width,et=e.height,V=1,rt=null,dt=null;const St=new se(0,0,X,et),Bt=new se(0,0,X,et);let re=!1;const $=new Ga;let nt=!1,yt=!1;const ot=new ue,At=new ue,Lt=new N,Ht=new se,pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let qt=!1;function _e(){return R===null?V:1}let U=n;function Ze(x,I){return e.getContext(x,I)}try{const x={alpha:!0,depth:i,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Na}`),e.addEventListener("webglcontextlost",j,!1),e.addEventListener("webglcontextrestored",ut,!1),e.addEventListener("webglcontextcreationerror",ct,!1),U===null){const I="webgl2";if(U=Ze(I,x),U===null)throw Ze(I)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(x){throw console.error("THREE.WebGLRenderer: "+x.message),x}let Vt,Gt,wt,le,Et,w,v,F,Y,K,q,xt,at,ft,$t,Q,pt,Tt,Ct,mt,Wt,kt,oe,P;function st(){Vt=new Em(U),Vt.init(),kt=new cg(U,Vt),Gt=new vm(U,Vt,t,kt),wt=new og(U,Vt),Gt.reverseDepthBuffer&&u&&wt.buffers.depth.setReversed(!0),le=new Am(U),Et=new X0,w=new lg(U,Vt,wt,Et,Gt,kt,le),v=new xm(S),F=new bm(S),Y=new Dd(U),oe=new gm(U,Y),K=new wm(U,Y,le,oe),q=new Rm(U,K,Y,le),Ct=new Cm(U,Gt,w),Q=new ym(Et),xt=new W0(S,v,F,Vt,Gt,oe,Q),at=new _g(S,Et),ft=new $0,$t=new Q0(Vt),Tt=new mm(S,v,F,wt,q,m,l),pt=new sg(S,q,Gt),P=new vg(U,le,Gt,wt),mt=new _m(U,Vt,le),Wt=new Tm(U,Vt,le),le.programs=xt.programs,S.capabilities=Gt,S.extensions=Vt,S.properties=Et,S.renderLists=ft,S.shadowMap=pt,S.state=wt,S.info=le}st();const H=new mg(S,U);this.xr=H,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){const x=Vt.get("WEBGL_lose_context");x&&x.loseContext()},this.forceContextRestore=function(){const x=Vt.get("WEBGL_lose_context");x&&x.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(x){x!==void 0&&(V=x,this.setSize(X,et,!1))},this.getSize=function(x){return x.set(X,et)},this.setSize=function(x,I,O=!0){if(H.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}X=x,et=I,e.width=Math.floor(x*V),e.height=Math.floor(I*V),O===!0&&(e.style.width=x+"px",e.style.height=I+"px"),this.setViewport(0,0,x,I)},this.getDrawingBufferSize=function(x){return x.set(X*V,et*V).floor()},this.setDrawingBufferSize=function(x,I,O){X=x,et=I,V=O,e.width=Math.floor(x*O),e.height=Math.floor(I*O),this.setViewport(0,0,x,I)},this.getCurrentViewport=function(x){return x.copy(C)},this.getViewport=function(x){return x.copy(St)},this.setViewport=function(x,I,O,z){x.isVector4?St.set(x.x,x.y,x.z,x.w):St.set(x,I,O,z),wt.viewport(C.copy(St).multiplyScalar(V).round())},this.getScissor=function(x){return x.copy(Bt)},this.setScissor=function(x,I,O,z){x.isVector4?Bt.set(x.x,x.y,x.z,x.w):Bt.set(x,I,O,z),wt.scissor(W.copy(Bt).multiplyScalar(V).round())},this.getScissorTest=function(){return re},this.setScissorTest=function(x){wt.setScissorTest(re=x)},this.setOpaqueSort=function(x){rt=x},this.setTransparentSort=function(x){dt=x},this.getClearColor=function(x){return x.copy(Tt.getClearColor())},this.setClearColor=function(){Tt.setClearColor.apply(Tt,arguments)},this.getClearAlpha=function(){return Tt.getClearAlpha()},this.setClearAlpha=function(){Tt.setClearAlpha.apply(Tt,arguments)},this.clear=function(x=!0,I=!0,O=!0){let z=0;if(x){let L=!1;if(R!==null){const tt=R.texture.format;L=tt===Va||tt===Ha||tt===Ba}if(L){const tt=R.texture.type,ht=tt===On||tt===Ai||tt===Ds||tt===ss||tt===Oa||tt===za,gt=Tt.getClearColor(),_t=Tt.getClearAlpha(),Pt=gt.r,Ut=gt.g,vt=gt.b;ht?(g[0]=Pt,g[1]=Ut,g[2]=vt,g[3]=_t,U.clearBufferuiv(U.COLOR,0,g)):(_[0]=Pt,_[1]=Ut,_[2]=vt,_[3]=_t,U.clearBufferiv(U.COLOR,0,_))}else z|=U.COLOR_BUFFER_BIT}I&&(z|=U.DEPTH_BUFFER_BIT),O&&(z|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",j,!1),e.removeEventListener("webglcontextrestored",ut,!1),e.removeEventListener("webglcontextcreationerror",ct,!1),ft.dispose(),$t.dispose(),Et.dispose(),v.dispose(),F.dispose(),q.dispose(),oe.dispose(),P.dispose(),xt.dispose(),H.dispose(),H.removeEventListener("sessionstart",tl),H.removeEventListener("sessionend",el),ai.stop()};function j(x){x.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),D=!0}function ut(){console.log("THREE.WebGLRenderer: Context Restored."),D=!1;const x=le.autoReset,I=pt.enabled,O=pt.autoUpdate,z=pt.needsUpdate,L=pt.type;st(),le.autoReset=x,pt.enabled=I,pt.autoUpdate=O,pt.needsUpdate=z,pt.type=L}function ct(x){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",x.statusMessage)}function Dt(x){const I=x.target;I.removeEventListener("dispose",Dt),ge(I)}function ge(x){Pe(x),Et.remove(x)}function Pe(x){const I=Et.get(x).programs;I!==void 0&&(I.forEach(function(O){xt.releaseProgram(O)}),x.isShaderMaterial&&xt.releaseShaderCache(x))}this.renderBufferDirect=function(x,I,O,z,L,tt){I===null&&(I=pe);const ht=L.isMesh&&L.matrixWorld.determinant()<0,gt=jh(x,I,O,z,L);wt.setMaterial(z,ht);let _t=O.index,Pt=1;if(z.wireframe===!0){if(_t=K.getWireframeAttribute(O),_t===void 0)return;Pt=2}const Ut=O.drawRange,vt=O.attributes.position;let Kt=Ut.start*Pt,ae=(Ut.start+Ut.count)*Pt;tt!==null&&(Kt=Math.max(Kt,tt.start*Pt),ae=Math.min(ae,(tt.start+tt.count)*Pt)),_t!==null?(Kt=Math.max(Kt,0),ae=Math.min(ae,_t.count)):vt!=null&&(Kt=Math.max(Kt,0),ae=Math.min(ae,vt.count));const ce=ae-Kt;if(ce<0||ce===1/0)return;oe.setup(L,z,gt,O,_t);let Be,Jt=mt;if(_t!==null&&(Be=Y.get(_t),Jt=Wt,Jt.setIndex(Be)),L.isMesh)z.wireframe===!0?(wt.setLineWidth(z.wireframeLinewidth*_e()),Jt.setMode(U.LINES)):Jt.setMode(U.TRIANGLES);else if(L.isLine){let Mt=z.linewidth;Mt===void 0&&(Mt=1),wt.setLineWidth(Mt*_e()),L.isLineSegments?Jt.setMode(U.LINES):L.isLineLoop?Jt.setMode(U.LINE_LOOP):Jt.setMode(U.LINE_STRIP)}else L.isPoints?Jt.setMode(U.POINTS):L.isSprite&&Jt.setMode(U.TRIANGLES);if(L.isBatchedMesh)if(L._multiDrawInstances!==null)Jt.renderMultiDrawInstances(L._multiDrawStarts,L._multiDrawCounts,L._multiDrawCount,L._multiDrawInstances);else if(Vt.get("WEBGL_multi_draw"))Jt.renderMultiDraw(L._multiDrawStarts,L._multiDrawCounts,L._multiDrawCount);else{const Mt=L._multiDrawStarts,Tn=L._multiDrawCounts,Qt=L._multiDrawCount,rn=_t?Y.get(_t).bytesPerElement:1,Li=Et.get(z).currentProgram.getUniforms();for(let Xe=0;Xe<Qt;Xe++)Li.setValue(U,"_gl_DrawID",Xe),Jt.render(Mt[Xe]/rn,Tn[Xe])}else if(L.isInstancedMesh)Jt.renderInstances(Kt,ce,L.count);else if(O.isInstancedBufferGeometry){const Mt=O._maxInstanceCount!==void 0?O._maxInstanceCount:1/0,Tn=Math.min(O.instanceCount,Mt);Jt.renderInstances(Kt,ce,Tn)}else Jt.render(Kt,ce)};function ee(x,I,O){x.transparent===!0&&x.side===Oe&&x.forceSinglePass===!1?(x.side=We,x.needsUpdate=!0,zs(x,I,O),x.side=ri,x.needsUpdate=!0,zs(x,I,O),x.side=Oe):zs(x,I,O)}this.compile=function(x,I,O=null){O===null&&(O=x),f=$t.get(O),f.init(I),b.push(f),O.traverseVisible(function(L){L.isLight&&L.layers.test(I.layers)&&(f.pushLight(L),L.castShadow&&f.pushShadow(L))}),x!==O&&x.traverseVisible(function(L){L.isLight&&L.layers.test(I.layers)&&(f.pushLight(L),L.castShadow&&f.pushShadow(L))}),f.setupLights();const z=new Set;return x.traverse(function(L){if(!(L.isMesh||L.isPoints||L.isLine||L.isSprite))return;const tt=L.material;if(tt)if(Array.isArray(tt))for(let ht=0;ht<tt.length;ht++){const gt=tt[ht];ee(gt,O,L),z.add(gt)}else ee(tt,O,L),z.add(tt)}),b.pop(),f=null,z},this.compileAsync=function(x,I,O=null){const z=this.compile(x,I,O);return new Promise(L=>{function tt(){if(z.forEach(function(ht){Et.get(ht).currentProgram.isReady()&&z.delete(ht)}),z.size===0){L(x);return}setTimeout(tt,10)}Vt.get("KHR_parallel_shader_compile")!==null?tt():setTimeout(tt,10)})};let sn=null;function wn(x){sn&&sn(x)}function tl(){ai.stop()}function el(){ai.start()}const ai=new xh;ai.setAnimationLoop(wn),typeof self<"u"&&ai.setContext(self),this.setAnimationLoop=function(x){sn=x,H.setAnimationLoop(x),x===null?ai.stop():ai.start()},H.addEventListener("sessionstart",tl),H.addEventListener("sessionend",el),this.render=function(x,I){if(I!==void 0&&I.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;if(x.matrixWorldAutoUpdate===!0&&x.updateMatrixWorld(),I.parent===null&&I.matrixWorldAutoUpdate===!0&&I.updateMatrixWorld(),H.enabled===!0&&H.isPresenting===!0&&(H.cameraAutoUpdate===!0&&H.updateCamera(I),I=H.getCamera()),x.isScene===!0&&x.onBeforeRender(S,x,I,R),f=$t.get(x,b.length),f.init(I),b.push(f),At.multiplyMatrices(I.projectionMatrix,I.matrixWorldInverse),$.setFromProjectionMatrix(At),yt=this.localClippingEnabled,nt=Q.init(this.clippingPlanes,yt),p=ft.get(x,M.length),p.init(),M.push(p),H.enabled===!0&&H.isPresenting===!0){const tt=S.xr.getDepthSensingMesh();tt!==null&&Kr(tt,I,-1/0,S.sortObjects)}Kr(x,I,0,S.sortObjects),p.finish(),S.sortObjects===!0&&p.sort(rt,dt),qt=H.enabled===!1||H.isPresenting===!1||H.hasDepthSensing()===!1,qt&&Tt.addToRenderList(p,x),this.info.render.frame++,nt===!0&&Q.beginShadows();const O=f.state.shadowsArray;pt.render(O,x,I),nt===!0&&Q.endShadows(),this.info.autoReset===!0&&this.info.reset();const z=p.opaque,L=p.transmissive;if(f.setupLights(),I.isArrayCamera){const tt=I.cameras;if(L.length>0)for(let ht=0,gt=tt.length;ht<gt;ht++){const _t=tt[ht];il(z,L,x,_t)}qt&&Tt.render(x);for(let ht=0,gt=tt.length;ht<gt;ht++){const _t=tt[ht];nl(p,x,_t,_t.viewport)}}else L.length>0&&il(z,L,x,I),qt&&Tt.render(x),nl(p,x,I);R!==null&&(w.updateMultisampleRenderTarget(R),w.updateRenderTargetMipmap(R)),x.isScene===!0&&x.onAfterRender(S,x,I),oe.resetDefaultState(),E=-1,y=null,b.pop(),b.length>0?(f=b[b.length-1],nt===!0&&Q.setGlobalState(S.clippingPlanes,f.state.camera)):f=null,M.pop(),M.length>0?p=M[M.length-1]:p=null};function Kr(x,I,O,z){if(x.visible===!1)return;if(x.layers.test(I.layers)){if(x.isGroup)O=x.renderOrder;else if(x.isLOD)x.autoUpdate===!0&&x.update(I);else if(x.isLight)f.pushLight(x),x.castShadow&&f.pushShadow(x);else if(x.isSprite){if(!x.frustumCulled||$.intersectsSprite(x)){z&&Ht.setFromMatrixPosition(x.matrixWorld).applyMatrix4(At);const ht=q.update(x),gt=x.material;gt.visible&&p.push(x,ht,gt,O,Ht.z,null)}}else if((x.isMesh||x.isLine||x.isPoints)&&(!x.frustumCulled||$.intersectsObject(x))){const ht=q.update(x),gt=x.material;if(z&&(x.boundingSphere!==void 0?(x.boundingSphere===null&&x.computeBoundingSphere(),Ht.copy(x.boundingSphere.center)):(ht.boundingSphere===null&&ht.computeBoundingSphere(),Ht.copy(ht.boundingSphere.center)),Ht.applyMatrix4(x.matrixWorld).applyMatrix4(At)),Array.isArray(gt)){const _t=ht.groups;for(let Pt=0,Ut=_t.length;Pt<Ut;Pt++){const vt=_t[Pt],Kt=gt[vt.materialIndex];Kt&&Kt.visible&&p.push(x,ht,Kt,O,Ht.z,vt)}}else gt.visible&&p.push(x,ht,gt,O,Ht.z,null)}}const tt=x.children;for(let ht=0,gt=tt.length;ht<gt;ht++)Kr(tt[ht],I,O,z)}function nl(x,I,O,z){const L=x.opaque,tt=x.transmissive,ht=x.transparent;f.setupLightsView(O),nt===!0&&Q.setGlobalState(S.clippingPlanes,O),z&&wt.viewport(C.copy(z)),L.length>0&&Os(L,I,O),tt.length>0&&Os(tt,I,O),ht.length>0&&Os(ht,I,O),wt.buffers.depth.setTest(!0),wt.buffers.depth.setMask(!0),wt.buffers.color.setMask(!0),wt.setPolygonOffset(!1)}function il(x,I,O,z){if((O.isScene===!0?O.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[z.id]===void 0&&(f.state.transmissionRenderTarget[z.id]=new Ci(1,1,{generateMipmaps:!0,type:Vt.has("EXT_color_buffer_half_float")||Vt.has("EXT_color_buffer_float")?Ns:On,minFilter:bi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Yt.workingColorSpace}));const tt=f.state.transmissionRenderTarget[z.id],ht=z.viewport||C;tt.setSize(ht.z,ht.w);const gt=S.getRenderTarget();S.setRenderTarget(tt),S.getClearColor(B),Z=S.getClearAlpha(),Z<1&&S.setClearColor(16777215,.5),S.clear(),qt&&Tt.render(O);const _t=S.toneMapping;S.toneMapping=Nn;const Pt=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),f.setupLightsView(z),nt===!0&&Q.setGlobalState(S.clippingPlanes,z),Os(x,O,z),w.updateMultisampleRenderTarget(tt),w.updateRenderTargetMipmap(tt),Vt.has("WEBGL_multisampled_render_to_texture")===!1){let Ut=!1;for(let vt=0,Kt=I.length;vt<Kt;vt++){const ae=I[vt],ce=ae.object,Be=ae.geometry,Jt=ae.material,Mt=ae.group;if(Jt.side===Oe&&ce.layers.test(z.layers)){const Tn=Jt.side;Jt.side=We,Jt.needsUpdate=!0,sl(ce,O,z,Be,Jt,Mt),Jt.side=Tn,Jt.needsUpdate=!0,Ut=!0}}Ut===!0&&(w.updateMultisampleRenderTarget(tt),w.updateRenderTargetMipmap(tt))}S.setRenderTarget(gt),S.setClearColor(B,Z),Pt!==void 0&&(z.viewport=Pt),S.toneMapping=_t}function Os(x,I,O){const z=I.isScene===!0?I.overrideMaterial:null;for(let L=0,tt=x.length;L<tt;L++){const ht=x[L],gt=ht.object,_t=ht.geometry,Pt=z===null?ht.material:z,Ut=ht.group;gt.layers.test(O.layers)&&sl(gt,I,O,_t,Pt,Ut)}}function sl(x,I,O,z,L,tt){x.onBeforeRender(S,I,O,z,L,tt),x.modelViewMatrix.multiplyMatrices(O.matrixWorldInverse,x.matrixWorld),x.normalMatrix.getNormalMatrix(x.modelViewMatrix),L.onBeforeRender(S,I,O,z,x,tt),L.transparent===!0&&L.side===Oe&&L.forceSinglePass===!1?(L.side=We,L.needsUpdate=!0,S.renderBufferDirect(O,I,z,L,x,tt),L.side=ri,L.needsUpdate=!0,S.renderBufferDirect(O,I,z,L,x,tt),L.side=Oe):S.renderBufferDirect(O,I,z,L,x,tt),x.onAfterRender(S,I,O,z,L,tt)}function zs(x,I,O){I.isScene!==!0&&(I=pe);const z=Et.get(x),L=f.state.lights,tt=f.state.shadowsArray,ht=L.state.version,gt=xt.getParameters(x,L.state,tt,I,O),_t=xt.getProgramCacheKey(gt);let Pt=z.programs;z.environment=x.isMeshStandardMaterial?I.environment:null,z.fog=I.fog,z.envMap=(x.isMeshStandardMaterial?F:v).get(x.envMap||z.environment),z.envMapRotation=z.environment!==null&&x.envMap===null?I.environmentRotation:x.envMapRotation,Pt===void 0&&(x.addEventListener("dispose",Dt),Pt=new Map,z.programs=Pt);let Ut=Pt.get(_t);if(Ut!==void 0){if(z.currentProgram===Ut&&z.lightsStateVersion===ht)return ol(x,gt),Ut}else gt.uniforms=xt.getUniforms(x),x.onBeforeCompile(gt,S),Ut=xt.acquireProgram(gt,_t),Pt.set(_t,Ut),z.uniforms=gt.uniforms;const vt=z.uniforms;return(!x.isShaderMaterial&&!x.isRawShaderMaterial||x.clipping===!0)&&(vt.clippingPlanes=Q.uniform),ol(x,gt),z.needsLights=Zh(x),z.lightsStateVersion=ht,z.needsLights&&(vt.ambientLightColor.value=L.state.ambient,vt.lightProbe.value=L.state.probe,vt.directionalLights.value=L.state.directional,vt.directionalLightShadows.value=L.state.directionalShadow,vt.spotLights.value=L.state.spot,vt.spotLightShadows.value=L.state.spotShadow,vt.rectAreaLights.value=L.state.rectArea,vt.ltc_1.value=L.state.rectAreaLTC1,vt.ltc_2.value=L.state.rectAreaLTC2,vt.pointLights.value=L.state.point,vt.pointLightShadows.value=L.state.pointShadow,vt.hemisphereLights.value=L.state.hemi,vt.directionalShadowMap.value=L.state.directionalShadowMap,vt.directionalShadowMatrix.value=L.state.directionalShadowMatrix,vt.spotShadowMap.value=L.state.spotShadowMap,vt.spotLightMatrix.value=L.state.spotLightMatrix,vt.spotLightMap.value=L.state.spotLightMap,vt.pointShadowMap.value=L.state.pointShadowMap,vt.pointShadowMatrix.value=L.state.pointShadowMatrix),z.currentProgram=Ut,z.uniformsList=null,Ut}function rl(x){if(x.uniformsList===null){const I=x.currentProgram.getUniforms();x.uniformsList=Cr.seqWithValue(I.seq,x.uniforms)}return x.uniformsList}function ol(x,I){const O=Et.get(x);O.outputColorSpace=I.outputColorSpace,O.batching=I.batching,O.batchingColor=I.batchingColor,O.instancing=I.instancing,O.instancingColor=I.instancingColor,O.instancingMorph=I.instancingMorph,O.skinning=I.skinning,O.morphTargets=I.morphTargets,O.morphNormals=I.morphNormals,O.morphColors=I.morphColors,O.morphTargetsCount=I.morphTargetsCount,O.numClippingPlanes=I.numClippingPlanes,O.numIntersection=I.numClipIntersection,O.vertexAlphas=I.vertexAlphas,O.vertexTangents=I.vertexTangents,O.toneMapping=I.toneMapping}function jh(x,I,O,z,L){I.isScene!==!0&&(I=pe),w.resetTextureUnits();const tt=I.fog,ht=z.isMeshStandardMaterial?I.environment:null,gt=R===null?S.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:as,_t=(z.isMeshStandardMaterial?F:v).get(z.envMap||ht),Pt=z.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,Ut=!!O.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),vt=!!O.morphAttributes.position,Kt=!!O.morphAttributes.normal,ae=!!O.morphAttributes.color;let ce=Nn;z.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(ce=S.toneMapping);const Be=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,Jt=Be!==void 0?Be.length:0,Mt=Et.get(z),Tn=f.state.lights;if(nt===!0&&(yt===!0||x!==y)){const Je=x===y&&z.id===E;Q.setState(z,x,Je)}let Qt=!1;z.version===Mt.__version?(Mt.needsLights&&Mt.lightsStateVersion!==Tn.state.version||Mt.outputColorSpace!==gt||L.isBatchedMesh&&Mt.batching===!1||!L.isBatchedMesh&&Mt.batching===!0||L.isBatchedMesh&&Mt.batchingColor===!0&&L.colorTexture===null||L.isBatchedMesh&&Mt.batchingColor===!1&&L.colorTexture!==null||L.isInstancedMesh&&Mt.instancing===!1||!L.isInstancedMesh&&Mt.instancing===!0||L.isSkinnedMesh&&Mt.skinning===!1||!L.isSkinnedMesh&&Mt.skinning===!0||L.isInstancedMesh&&Mt.instancingColor===!0&&L.instanceColor===null||L.isInstancedMesh&&Mt.instancingColor===!1&&L.instanceColor!==null||L.isInstancedMesh&&Mt.instancingMorph===!0&&L.morphTexture===null||L.isInstancedMesh&&Mt.instancingMorph===!1&&L.morphTexture!==null||Mt.envMap!==_t||z.fog===!0&&Mt.fog!==tt||Mt.numClippingPlanes!==void 0&&(Mt.numClippingPlanes!==Q.numPlanes||Mt.numIntersection!==Q.numIntersection)||Mt.vertexAlphas!==Pt||Mt.vertexTangents!==Ut||Mt.morphTargets!==vt||Mt.morphNormals!==Kt||Mt.morphColors!==ae||Mt.toneMapping!==ce||Mt.morphTargetsCount!==Jt)&&(Qt=!0):(Qt=!0,Mt.__version=z.version);let rn=Mt.currentProgram;Qt===!0&&(rn=zs(z,I,L));let Li=!1,Xe=!1,us=!1;const he=rn.getUniforms(),pn=Mt.uniforms;if(wt.useProgram(rn.program)&&(Li=!0,Xe=!0,us=!0),z.id!==E&&(E=z.id,Xe=!0),Li||y!==x){wt.buffers.depth.getReversed()?(ot.copy(x.projectionMatrix),ld(ot),cd(ot),he.setValue(U,"projectionMatrix",ot)):he.setValue(U,"projectionMatrix",x.projectionMatrix),he.setValue(U,"viewMatrix",x.matrixWorldInverse);const zn=he.map.cameraPosition;zn!==void 0&&zn.setValue(U,Lt.setFromMatrixPosition(x.matrixWorld)),Gt.logarithmicDepthBuffer&&he.setValue(U,"logDepthBufFC",2/(Math.log(x.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&he.setValue(U,"isOrthographic",x.isOrthographicCamera===!0),y!==x&&(y=x,Xe=!0,us=!0)}if(L.isSkinnedMesh){he.setOptional(U,L,"bindMatrix"),he.setOptional(U,L,"bindMatrixInverse");const Je=L.skeleton;Je&&(Je.boneTexture===null&&Je.computeBoneTexture(),he.setValue(U,"boneTexture",Je.boneTexture,w))}L.isBatchedMesh&&(he.setOptional(U,L,"batchingTexture"),he.setValue(U,"batchingTexture",L._matricesTexture,w),he.setOptional(U,L,"batchingIdTexture"),he.setValue(U,"batchingIdTexture",L._indirectTexture,w),he.setOptional(U,L,"batchingColorTexture"),L._colorsTexture!==null&&he.setValue(U,"batchingColorTexture",L._colorsTexture,w));const ds=O.morphAttributes;if((ds.position!==void 0||ds.normal!==void 0||ds.color!==void 0)&&Ct.update(L,O,rn),(Xe||Mt.receiveShadow!==L.receiveShadow)&&(Mt.receiveShadow=L.receiveShadow,he.setValue(U,"receiveShadow",L.receiveShadow)),z.isMeshGouraudMaterial&&z.envMap!==null&&(pn.envMap.value=_t,pn.flipEnvMap.value=_t.isCubeTexture&&_t.isRenderTargetTexture===!1?-1:1),z.isMeshStandardMaterial&&z.envMap===null&&I.environment!==null&&(pn.envMapIntensity.value=I.environmentIntensity),Xe&&(he.setValue(U,"toneMappingExposure",S.toneMappingExposure),Mt.needsLights&&Kh(pn,us),tt&&z.fog===!0&&at.refreshFogUniforms(pn,tt),at.refreshMaterialUniforms(pn,z,V,et,f.state.transmissionRenderTarget[x.id]),Cr.upload(U,rl(Mt),pn,w)),z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(Cr.upload(U,rl(Mt),pn,w),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&he.setValue(U,"center",L.center),he.setValue(U,"modelViewMatrix",L.modelViewMatrix),he.setValue(U,"normalMatrix",L.normalMatrix),he.setValue(U,"modelMatrix",L.matrixWorld),z.isShaderMaterial||z.isRawShaderMaterial){const Je=z.uniformsGroups;for(let zn=0,Bn=Je.length;zn<Bn;zn++){const al=Je[zn];P.update(al,rn),P.bind(al,rn)}}return rn}function Kh(x,I){x.ambientLightColor.needsUpdate=I,x.lightProbe.needsUpdate=I,x.directionalLights.needsUpdate=I,x.directionalLightShadows.needsUpdate=I,x.pointLights.needsUpdate=I,x.pointLightShadows.needsUpdate=I,x.spotLights.needsUpdate=I,x.spotLightShadows.needsUpdate=I,x.rectAreaLights.needsUpdate=I,x.hemisphereLights.needsUpdate=I}function Zh(x){return x.isMeshLambertMaterial||x.isMeshToonMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isShadowMaterial||x.isShaderMaterial&&x.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(x,I,O){Et.get(x.texture).__webglTexture=I,Et.get(x.depthTexture).__webglTexture=O;const z=Et.get(x);z.__hasExternalTextures=!0,z.__autoAllocateDepthBuffer=O===void 0,z.__autoAllocateDepthBuffer||Vt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),z.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(x,I){const O=Et.get(x);O.__webglFramebuffer=I,O.__useDefaultFramebuffer=I===void 0},this.setRenderTarget=function(x,I=0,O=0){R=x,T=I,A=O;let z=!0,L=null,tt=!1,ht=!1;if(x){const _t=Et.get(x);if(_t.__useDefaultFramebuffer!==void 0)wt.bindFramebuffer(U.FRAMEBUFFER,null),z=!1;else if(_t.__webglFramebuffer===void 0)w.setupRenderTarget(x);else if(_t.__hasExternalTextures)w.rebindTextures(x,Et.get(x.texture).__webglTexture,Et.get(x.depthTexture).__webglTexture);else if(x.depthBuffer){const vt=x.depthTexture;if(_t.__boundDepthTexture!==vt){if(vt!==null&&Et.has(vt)&&(x.width!==vt.image.width||x.height!==vt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");w.setupDepthRenderbuffer(x)}}const Pt=x.texture;(Pt.isData3DTexture||Pt.isDataArrayTexture||Pt.isCompressedArrayTexture)&&(ht=!0);const Ut=Et.get(x).__webglFramebuffer;x.isWebGLCubeRenderTarget?(Array.isArray(Ut[I])?L=Ut[I][O]:L=Ut[I],tt=!0):x.samples>0&&w.useMultisampledRTT(x)===!1?L=Et.get(x).__webglMultisampledFramebuffer:Array.isArray(Ut)?L=Ut[O]:L=Ut,C.copy(x.viewport),W.copy(x.scissor),k=x.scissorTest}else C.copy(St).multiplyScalar(V).floor(),W.copy(Bt).multiplyScalar(V).floor(),k=re;if(wt.bindFramebuffer(U.FRAMEBUFFER,L)&&z&&wt.drawBuffers(x,L),wt.viewport(C),wt.scissor(W),wt.setScissorTest(k),tt){const _t=Et.get(x.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+I,_t.__webglTexture,O)}else if(ht){const _t=Et.get(x.texture),Pt=I||0;U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,_t.__webglTexture,O||0,Pt)}E=-1},this.readRenderTargetPixels=function(x,I,O,z,L,tt,ht){if(!(x&&x.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let gt=Et.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&ht!==void 0&&(gt=gt[ht]),gt){wt.bindFramebuffer(U.FRAMEBUFFER,gt);try{const _t=x.texture,Pt=_t.format,Ut=_t.type;if(!Gt.textureFormatReadable(Pt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Gt.textureTypeReadable(Ut)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}I>=0&&I<=x.width-z&&O>=0&&O<=x.height-L&&U.readPixels(I,O,z,L,kt.convert(Pt),kt.convert(Ut),tt)}finally{const _t=R!==null?Et.get(R).__webglFramebuffer:null;wt.bindFramebuffer(U.FRAMEBUFFER,_t)}}},this.readRenderTargetPixelsAsync=async function(x,I,O,z,L,tt,ht){if(!(x&&x.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let gt=Et.get(x).__webglFramebuffer;if(x.isWebGLCubeRenderTarget&&ht!==void 0&&(gt=gt[ht]),gt){const _t=x.texture,Pt=_t.format,Ut=_t.type;if(!Gt.textureFormatReadable(Pt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Gt.textureTypeReadable(Ut))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(I>=0&&I<=x.width-z&&O>=0&&O<=x.height-L){wt.bindFramebuffer(U.FRAMEBUFFER,gt);const vt=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,vt),U.bufferData(U.PIXEL_PACK_BUFFER,tt.byteLength,U.STREAM_READ),U.readPixels(I,O,z,L,kt.convert(Pt),kt.convert(Ut),0);const Kt=R!==null?Et.get(R).__webglFramebuffer:null;wt.bindFramebuffer(U.FRAMEBUFFER,Kt);const ae=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await ad(U,ae,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,vt),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,tt),U.deleteBuffer(vt),U.deleteSync(ae),tt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(x,I=null,O=0){x.isTexture!==!0&&(Cs("WebGLRenderer: copyFramebufferToTexture function signature has changed."),I=arguments[0]||null,x=arguments[1]);const z=Math.pow(2,-O),L=Math.floor(x.image.width*z),tt=Math.floor(x.image.height*z),ht=I!==null?I.x:0,gt=I!==null?I.y:0;w.setTexture2D(x,0),U.copyTexSubImage2D(U.TEXTURE_2D,O,0,0,ht,gt,L,tt),wt.unbindTexture()},this.copyTextureToTexture=function(x,I,O=null,z=null,L=0){x.isTexture!==!0&&(Cs("WebGLRenderer: copyTextureToTexture function signature has changed."),z=arguments[0]||null,x=arguments[1],I=arguments[2],L=arguments[3]||0,O=null);let tt,ht,gt,_t,Pt,Ut,vt,Kt,ae;const ce=x.isCompressedTexture?x.mipmaps[L]:x.image;O!==null?(tt=O.max.x-O.min.x,ht=O.max.y-O.min.y,gt=O.isBox3?O.max.z-O.min.z:1,_t=O.min.x,Pt=O.min.y,Ut=O.isBox3?O.min.z:0):(tt=ce.width,ht=ce.height,gt=ce.depth||1,_t=0,Pt=0,Ut=0),z!==null?(vt=z.x,Kt=z.y,ae=z.z):(vt=0,Kt=0,ae=0);const Be=kt.convert(I.format),Jt=kt.convert(I.type);let Mt;I.isData3DTexture?(w.setTexture3D(I,0),Mt=U.TEXTURE_3D):I.isDataArrayTexture||I.isCompressedArrayTexture?(w.setTexture2DArray(I,0),Mt=U.TEXTURE_2D_ARRAY):(w.setTexture2D(I,0),Mt=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,I.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,I.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,I.unpackAlignment);const Tn=U.getParameter(U.UNPACK_ROW_LENGTH),Qt=U.getParameter(U.UNPACK_IMAGE_HEIGHT),rn=U.getParameter(U.UNPACK_SKIP_PIXELS),Li=U.getParameter(U.UNPACK_SKIP_ROWS),Xe=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,ce.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,ce.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,_t),U.pixelStorei(U.UNPACK_SKIP_ROWS,Pt),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Ut);const us=x.isDataArrayTexture||x.isData3DTexture,he=I.isDataArrayTexture||I.isData3DTexture;if(x.isRenderTargetTexture||x.isDepthTexture){const pn=Et.get(x),ds=Et.get(I),Je=Et.get(pn.__renderTarget),zn=Et.get(ds.__renderTarget);wt.bindFramebuffer(U.READ_FRAMEBUFFER,Je.__webglFramebuffer),wt.bindFramebuffer(U.DRAW_FRAMEBUFFER,zn.__webglFramebuffer);for(let Bn=0;Bn<gt;Bn++)us&&U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Et.get(x).__webglTexture,L,Ut+Bn),x.isDepthTexture?(he&&U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,Et.get(I).__webglTexture,L,ae+Bn),U.blitFramebuffer(_t,Pt,tt,ht,vt,Kt,tt,ht,U.DEPTH_BUFFER_BIT,U.NEAREST)):he?U.copyTexSubImage3D(Mt,L,vt,Kt,ae+Bn,_t,Pt,tt,ht):U.copyTexSubImage2D(Mt,L,vt,Kt,ae+Bn,_t,Pt,tt,ht);wt.bindFramebuffer(U.READ_FRAMEBUFFER,null),wt.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else he?x.isDataTexture||x.isData3DTexture?U.texSubImage3D(Mt,L,vt,Kt,ae,tt,ht,gt,Be,Jt,ce.data):I.isCompressedArrayTexture?U.compressedTexSubImage3D(Mt,L,vt,Kt,ae,tt,ht,gt,Be,ce.data):U.texSubImage3D(Mt,L,vt,Kt,ae,tt,ht,gt,Be,Jt,ce):x.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,L,vt,Kt,tt,ht,Be,Jt,ce.data):x.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,L,vt,Kt,ce.width,ce.height,Be,ce.data):U.texSubImage2D(U.TEXTURE_2D,L,vt,Kt,tt,ht,Be,Jt,ce);U.pixelStorei(U.UNPACK_ROW_LENGTH,Tn),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,Qt),U.pixelStorei(U.UNPACK_SKIP_PIXELS,rn),U.pixelStorei(U.UNPACK_SKIP_ROWS,Li),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Xe),L===0&&I.generateMipmaps&&U.generateMipmap(Mt),wt.unbindTexture()},this.copyTextureToTexture3D=function(x,I,O=null,z=null,L=0){return x.isTexture!==!0&&(Cs("WebGLRenderer: copyTextureToTexture3D function signature has changed."),O=arguments[0]||null,z=arguments[1]||null,x=arguments[2],I=arguments[3],L=arguments[4]||0),Cs('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(x,I,O,z,L)},this.initRenderTarget=function(x){Et.get(x).__webglFramebuffer===void 0&&w.setupRenderTarget(x)},this.initTexture=function(x){x.isCubeTexture?w.setTextureCube(x,0):x.isData3DTexture?w.setTexture3D(x,0):x.isDataArrayTexture||x.isCompressedArrayTexture?w.setTexture2DArray(x,0):w.setTexture2D(x,0),wt.unbindTexture()},this.resetState=function(){T=0,A=0,R=null,wt.reset(),oe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Un}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Yt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Yt._getUnpackColorSpace()}}class Xa{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new It(t),this.near=e,this.far=n}clone(){return new Xa(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class pc extends Ee{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new En,this.environmentIntensity=1,this.environmentRotation=new En,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class xg{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Aa,this.updateRanges=[],this.version=0,this.uuid=si()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=si()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=si()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const ke=new N;class Or{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyMatrix4(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.applyNormalMatrix(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ke.fromBufferAttribute(this,e),ke.transformDirection(t),this.setXYZ(e,ke.x,ke.y,ke.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=yn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=ie(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=ie(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=ie(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=ie(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=ie(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=yn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=yn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=yn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=yn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=ie(e,this.array),n=ie(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=ie(e,this.array),n=ie(n,this.array),i=ie(i,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=ie(e,this.array),n=ie(n,this.array),i=ie(i,this.array),r=ie(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new dn(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Or(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const e=[];for(let n=0;n<this.count;n++){const i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Ah extends Ii{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new It(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let $i;const ys=new N,Yi=new N,ji=new N,Ki=new zt,xs=new zt,Ch=new ue,cr=new N,Ms=new N,hr=new N,mc=new zt,Ao=new zt,gc=new zt;class Mg extends Ee{constructor(t=new Ah){if(super(),this.isSprite=!0,this.type="Sprite",$i===void 0){$i=new Ke;const e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new xg(e,5);$i.setIndex([0,1,2,0,2,3]),$i.setAttribute("position",new Or(n,3,0,!1)),$i.setAttribute("uv",new Or(n,2,3,!1))}this.geometry=$i,this.material=t,this.center=new zt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Yi.setFromMatrixScale(this.matrixWorld),Ch.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),ji.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Yi.multiplyScalar(-ji.z);const n=this.material.rotation;let i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));const o=this.center;ur(cr.set(-.5,-.5,0),ji,o,Yi,i,r),ur(Ms.set(.5,-.5,0),ji,o,Yi,i,r),ur(hr.set(.5,.5,0),ji,o,Yi,i,r),mc.set(0,0),Ao.set(1,0),gc.set(1,1);let a=t.ray.intersectTriangle(cr,Ms,hr,!1,ys);if(a===null&&(ur(Ms.set(-.5,.5,0),ji,o,Yi,i,r),Ao.set(0,1),a=t.ray.intersectTriangle(cr,hr,Ms,!1,ys),a===null))return;const l=t.ray.origin.distanceTo(ys);l<t.near||l>t.far||e.push({distance:l,point:ys.clone(),uv:je.getInterpolation(ys,cr,Ms,hr,mc,Ao,gc,new zt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function ur(s,t,e,n,i,r){Ki.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(xs.x=r*Ki.x-i*Ki.y,xs.y=i*Ki.x+r*Ki.y):xs.copy(Ki),s.copy(t),s.x+=xs.x,s.y+=xs.y,s.applyMatrix4(Ch)}class Rh extends Ii{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new It(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const zr=new N,Br=new N,_c=new ue,Ss=new dh,dr=new qr,Co=new N,vc=new N;class Sg extends Ee{constructor(t=new Ke,e=new Rh){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)zr.fromBufferAttribute(e,i-1),Br.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=zr.distanceTo(Br);t.setAttribute("lineDistance",new ve(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),dr.copy(n.boundingSphere),dr.applyMatrix4(i),dr.radius+=r,t.ray.intersectsSphere(dr)===!1)return;_c.copy(i).invert(),Ss.copy(t.ray).applyMatrix4(_c);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){const m=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let _=m,p=g-1;_<p;_+=c){const f=h.getX(_),M=h.getX(_+1),b=fr(this,t,Ss,l,f,M);b&&e.push(b)}if(this.isLineLoop){const _=h.getX(g-1),p=h.getX(m),f=fr(this,t,Ss,l,_,p);f&&e.push(f)}}else{const m=Math.max(0,o.start),g=Math.min(u.count,o.start+o.count);for(let _=m,p=g-1;_<p;_+=c){const f=fr(this,t,Ss,l,_,_+1);f&&e.push(f)}if(this.isLineLoop){const _=fr(this,t,Ss,l,g-1,m);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){const a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function fr(s,t,e,n,i,r){const o=s.geometry.attributes.position;if(zr.fromBufferAttribute(o,i),Br.fromBufferAttribute(o,r),e.distanceSqToSegment(zr,Br,Co,vc)>n)return;Co.applyMatrix4(s.matrixWorld);const l=t.ray.origin.distanceTo(Co);if(!(l<t.near||l>t.far))return{distance:l,point:vc.clone().applyMatrix4(s.matrixWorld),index:i,face:null,faceIndex:null,barycoord:null,object:s}}const yc=new N,xc=new N;class bg extends Sg{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)yc.fromBufferAttribute(e,i),xc.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+yc.distanceTo(xc);t.setAttribute("lineDistance",new ve(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class hs extends ze{constructor(t,e,n,i,r,o,a,l,c){super(t,e,n,i,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}}class qa extends Ke{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],o=[],a=[],l=[],c=new N,h=new zt;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let d=0,u=3;d<=e;d++,u+=3){const m=n+d/e*i;c.x=t*Math.cos(m),c.y=t*Math.sin(m),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[u]/t+1)/2,h.y=(o[u+1]/t+1)/2,l.push(h.x,h.y)}for(let d=1;d<=e;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new ve(o,3)),this.setAttribute("normal",new ve(a,3)),this.setAttribute("uv",new ve(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new qa(t.radius,t.segments,t.thetaStart,t.thetaLength)}}const pr=new N,mr=new N,Ro=new N,gr=new je;class Eg extends Ke{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){const i=Math.pow(10,4),r=Math.cos(Ar*e),o=t.getIndex(),a=t.getAttribute("position"),l=o?o.count:a.count,c=[0,0,0],h=["a","b","c"],d=new Array(3),u={},m=[];for(let g=0;g<l;g+=3){o?(c[0]=o.getX(g),c[1]=o.getX(g+1),c[2]=o.getX(g+2)):(c[0]=g,c[1]=g+1,c[2]=g+2);const{a:_,b:p,c:f}=gr;if(_.fromBufferAttribute(a,c[0]),p.fromBufferAttribute(a,c[1]),f.fromBufferAttribute(a,c[2]),gr.getNormal(Ro),d[0]=`${Math.round(_.x*i)},${Math.round(_.y*i)},${Math.round(_.z*i)}`,d[1]=`${Math.round(p.x*i)},${Math.round(p.y*i)},${Math.round(p.z*i)}`,d[2]=`${Math.round(f.x*i)},${Math.round(f.y*i)},${Math.round(f.z*i)}`,!(d[0]===d[1]||d[1]===d[2]||d[2]===d[0]))for(let M=0;M<3;M++){const b=(M+1)%3,S=d[M],D=d[b],T=gr[h[M]],A=gr[h[b]],R=`${S}_${D}`,E=`${D}_${S}`;E in u&&u[E]?(Ro.dot(u[E].normal)<=r&&(m.push(T.x,T.y,T.z),m.push(A.x,A.y,A.z)),u[E]=null):R in u||(u[R]={index0:c[M],index1:c[b],normal:Ro.clone()})}}for(const g in u)if(u[g]){const{index0:_,index1:p}=u[g];pr.fromBufferAttribute(a,_),mr.fromBufferAttribute(a,p),m.push(pr.x,pr.y,pr.z),m.push(mr.x,mr.y,mr.z)}this.setAttribute("position",new ve(m,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}}class He extends Ii{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new It(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new It(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ah,this.normalScale=new zt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new En,this.combine=ka,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class $a extends Ee{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new It(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class Mc extends $a{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ee.DEFAULT_UP),this.updateMatrix(),this.groundColor=new It(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Po=new ue,Sc=new N,bc=new N;class Ph{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new zt(512,512),this.map=null,this.mapPass=null,this.matrix=new ue,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ga,this._frameExtents=new zt(1,1),this._viewportCount=1,this._viewports=[new se(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Sc.setFromMatrixPosition(t.matrixWorld),e.position.copy(Sc),bc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(bc),e.updateMatrixWorld(),Po.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Po),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Po)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Ec=new ue,bs=new N,Io=new N;class wg extends Ph{constructor(){super(new Ge(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new zt(4,2),this._viewportCount=6,this._viewports=[new se(2,1,1,1),new se(0,1,1,1),new se(3,1,1,1),new se(1,1,1,1),new se(3,0,1,1),new se(1,0,1,1)],this._cubeDirections=[new N(1,0,0),new N(-1,0,0),new N(0,0,1),new N(0,0,-1),new N(0,1,0),new N(0,-1,0)],this._cubeUps=[new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,0,1),new N(0,0,-1)]}updateMatrices(t,e=0){const n=this.camera,i=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),bs.setFromMatrixPosition(t.matrixWorld),n.position.copy(bs),Io.copy(n.position),Io.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Io),n.updateMatrixWorld(),i.makeTranslation(-bs.x,-bs.y,-bs.z),Ec.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ec)}}class Tg extends $a{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new wg}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class Ag extends Ph{constructor(){super(new Mh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class Cg extends $a{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ee.DEFAULT_UP),this.updateMatrix(),this.target=new Ee,this.shadow=new Ag}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Na}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Na);class Rg{constructor(t){this.scene=t,this.models=new Map,this.arrows=new Map,this.box=new tn(1,1,1),this.shadowGeometry=new qa(1,16),this.shadowMaterial=new _n({color:"#11150e",transparent:!0,opacity:.18,depthWrite:!1}),this.arrowMaterials=["#8d663e","#d6d7d0","#4d5050"].map(e=>new He({color:e})),this.direction=new N}create(t){const e=new de,n=new de;e.add(n);const i=new Map,r=m=>(i.has(m)||i.set(m,new He({color:m})),i.get(m)),o=(m,g,_,p)=>{const f=new me(this.box,r(g));return f.scale.set(..._),f.position.set(...p),m.add(f),f},a=[],l=(m,g,_,p)=>{const f=new de;return f.position.set(...g),o(f,m,_,[0,-_[1]/2,0]),n.add(f),a.push({pivot:f,phase:p}),f},c=(m,g,_,p=.065,f="#171b17",M=.12)=>{for(const b of[-1,1])o(m,f,[p,p,.012],[b*M,g,_])},h=t.type;let d=null;if(h==="zombie"||h==="skeleton"){const m=h==="skeleton",g=m?"#c6c4b6":"#547d3d",_=m?"#b2b0a2":"#3a8889",p=m?"#b8b8ac":"#454974";l(p,[-.15,.73,0],[m?.12:.25,.73,m?.12:.26],0),l(p,[.15,.73,0],[m?.12:.25,.73,m?.12:.26],Math.PI),o(n,_,[.52,.65,m?.2:.29],[0,1.05,0]);const f=new de;if(f.position.y=1.6,n.add(f),o(f,g,[.48,.48,.46],[0,0,0]),c(f,.035,.238,m?.11:.065),o(f,m?"#42443a":"#344c2a",[m?.23:.18,.055,.012],[0,-.115,.239]),m){o(f,"#45463f",[.055,.07,.013],[0,-.045,.239]);for(let M=0;M<3;M++)o(n,"#e3dfcf",[.55,.07,.25],[0,.9+M*.16,0])}else o(f,"#3e602f",[.12,.07,.014],[-.14,.17,.24]),o(n,"#285f62",[.14,.35,.012],[-.15,1.02,.152]);for(const M of[-1,1]){const b=new de;b.position.set(M*.37,1.3,0),b.rotation.x=m?-.6:-Math.PI/2,o(b,g,[m?.12:.2,.65,m?.12:.22],[0,-.3,0]),n.add(b)}if(m){const M=new de;M.position.set(.37,.97,.42),n.add(M),o(M,"#78542e",[.06,.45,.06],[0,0,0]);const b=o(M,"#78542e",[.06,.24,.06],[0,.3,-.07]);b.rotation.x=-.55;const S=o(M,"#78542e",[.06,.24,.06],[0,-.3,-.07]);S.rotation.x=.55,o(M,"#d3c5a7",[.018,.76,.018],[0,0,-.14])}d=new de,o(d,"#ee7c16",[.58,.76,.07],[0,.45,.21]),o(d,"#f1c53d",[.3,.56,.075],[0,.35,.22]),d.visible=!1,n.add(d)}else if(h==="creeper"){for(const m of[-.2,.2])for(const g of[-.18,.18])l("#446e35",[m,.4,g],[.25,.4,.28],m*g>0?0:Math.PI);o(n,"#629446",[.46,.75,.33],[0,.82,0]),o(n,"#72a851",[.54,.5,.5],[0,1.4,0]);for(const[m,g]of[[-.12,1.45],[.12,1.45]])o(n,"#1e2c18",[.12,.12,.015],[m,g,.258]);o(n,"#1e2c18",[.12,.16,.016],[0,1.3,.258]);for(const m of[-.095,.095])o(n,"#1e2c18",[.09,.14,.016],[m,1.25,.258]);for(const[m,g]of[[-.11,.8],[.09,1],[.16,.6]])o(n,"#82b25d",[.1,.12,.015],[m,g,.173])}else if(h==="spider"){o(n,"#302927",[.7,.45,.75],[0,.5,-.2]),o(n,"#43332e",[.48,.4,.4],[0,.46,.35]);for(const m of[-.15,0,.15])o(n,"#d33424",[.08,.08,.014],[m,.5,.558]);for(const m of[-.075,.075])o(n,"#f04d37",[.06,.06,.014],[m,.61,.558]);for(let m=0;m<4;m++)for(const g of[-1,1]){const _=new de;_.position.set(g*.27,.5,-.48+m*.26);const p=o(_,"#382b28",[.5,.1,.1],[g*.21,0,0]);p.rotation.z=g*.2;const f=o(_,"#241e1d",[.1,.48,.1],[g*.43,-.2,0]);f.rotation.z=g*-.3,n.add(_),a.push({pivot:_,phase:m*Math.PI+(g>0?Math.PI:0),spider:!0})}}else if(h==="chicken"){for(const m of[-.12,.12]){const g=l("#cb9a3b",[m,.26,0],[.06,.26,.06],m<0?0:Math.PI);o(g,"#d5ab45",[.13,.045,.19],[0,-.235,.04])}o(n,"#e4e1ce",[.46,.38,.52],[0,.43,-.05]),o(n,"#f2efdf",[.28,.35,.29],[0,.64,.23]);for(const m of[-1,1])o(n,"#bab8a8",[.07,.26,.34],[m*.26,.44,-.05]);o(n,"#d5a23d",[.22,.1,.14],[0,.65,.43]),o(n,"#ae4234",[.1,.13,.075],[0,.52,.393]);for(const m of[-1,1])o(n,"#24241e",[.055,.055,.015],[m*.095,.73,.384]);o(n,"#d5d2c1",[.17,.24,.08],[0,.57,-.33])}else{const m=h==="cow",g=h==="sheep",_=m?"#594336":g?"#dddccb":"#d48e8c",p=m?"#6f5342":g?"#a2907e":"#bd7776",f=m?.55:.4;for(const b of[-.26,.26])for(const S of[-.36,.36]){const D=l(p,[b,f,S],[.19,f,.2],b*S>0?0:Math.PI);o(D,m?"#2b2925":g?"#655647":"#95615f",[.19,.12,.21],[0,-f+.06,0])}o(n,_,[.76,m?.65:.53,1.05],[0,f+.25,0]);const M=new de;M.position.set(0,m?1.03:.78,.62),n.add(M),o(M,g?p:_,[.46,.48,.43],[0,0,0]),c(M,.035,.222,.07,"#211e1b",.15),o(M,m?"#ab8b7b":g?"#827161":"#e4aaa0",[.3,.19,.12],[0,-.11,.27]);for(const b of[-.08,.08])o(M,"#674d47",[.045,.04,.014],[b,-.09,.337]);if(m){o(M,"#d4cdb0",[.09,.21,.11],[-.25,.28,0]),o(M,"#d4cdb0",[.09,.21,.11],[.25,.28,0]);for(const b of[-1,1])o(n,"#d9d4be",[.015,.32,.31],[b*.388,.82,-.24]),o(n,"#d9d4be",[.015,.22,.28],[b*.388,.96,.3])}else if(g)o(n,"#f0efdc",[.81,.18,1.08],[0,1,0]),o(M,"#e4e2cf",[.5,.13,.43],[0,.26,-.04]);else{for(const b of[-1,1])o(M,"#c98181",[.14,.12,.09],[b*.2,.24,0]);o(n,"#b97775",[.08,.09,.15],[0,.7,-.58])}}const u=new me(this.shadowGeometry,this.shadowMaterial);return u.rotation.x=-Math.PI/2,u.position.y=.008,u.scale.setScalar(t.radius*1.3),e.add(u),this.scene.add(e),{group:e,body:n,materials:i,legs:a,shadow:u,flame:d}}createArrow(){const t=new de,e=(n,i,r)=>{const o=new me(this.box,this.arrowMaterials[n]);o.scale.set(...i),o.position.set(...r),t.add(o)};return e(0,[.035,.035,.62],[0,0,0]),e(2,[.09,.09,.12],[0,0,.35]),e(1,[.17,.025,.17],[0,0,-.24]),e(1,[.025,.17,.17],[0,0,-.24]),this.scene.add(t),t}sync(t=[],e=[]){const n=new Set;for(const r of t){if(r.dead)continue;n.add(r.key);let o=this.models.get(r.key);o||(o=this.create(r),this.models.set(r.key,o)),o.group.position.set(r.position.x,r.position.y,r.position.z),o.group.rotation.y=r.yaw,o.body.position.y=r.moving?Math.sin(r.walkTime*2)*.018:0;for(const l of o.legs)l.spider?l.pivot.rotation.y=r.moving?Math.sin(r.walkTime+l.phase)*.24:0:l.pivot.rotation.x=r.moving?Math.sin(r.walkTime+l.phase)*.5:0;const a=r.fuse>0&&Math.sin(r.fuse*28)>0;o.body.scale.setScalar(1+r.fuse*.035);for(const l of o.materials.values())l.emissive.set(r.hurtTime>0?"#8a1818":a?"#bdbdbd":"#000000");o.shadow.visible=r.grounded,o.flame&&(o.flame.visible=r.burning,o.flame.scale.y=.9+Math.sin(r.age*17)*.15)}for(const[r,o]of this.models)if(!n.has(r)){this.scene.remove(o.group);for(const a of o.materials.values())a.dispose();this.models.delete(r)}const i=new Set;for(const r of e){i.add(r.key);let o=this.arrows.get(r.key);o||(o=this.createArrow(),this.arrows.set(r.key,o)),o.position.set(r.position.x,r.position.y,r.position.z),this.direction.set(r.velocity.x,r.velocity.y,r.velocity.z).normalize(),o.lookAt(o.position.clone().add(this.direction))}for(const[r,o]of this.arrows)i.has(r)||(this.scene.remove(o),this.arrows.delete(r))}dispose(){for(const t of this.models.values()){this.scene.remove(t.group);for(const e of t.materials.values())e.dispose()}for(const t of this.arrows.values())this.scene.remove(t);this.models.clear(),this.arrows.clear(),this.box.dispose(),this.shadowGeometry.dispose(),this.shadowMaterial.dispose();for(const t of this.arrowMaterials)t.dispose()}}function Pg(s){const t=document.createElement("canvas");t.width=t.height=16;const e=t.getContext("2d"),n=(c,h,d,u,m)=>{e.fillStyle=c,e.fillRect(h,d,u,m)},i=(c,h,d,u,m,g=1)=>{const _=Math.max(Math.abs(u-h),Math.abs(m-d));for(let p=0;p<=_;p++)n(c,Math.round(h+(u-h)*p/Math.max(1,_)),Math.round(d+(m-d)*p/Math.max(1,_)),g,g)},r=s.color,o=`#${new It(r).multiplyScalar(.47).getHexString()}`,a=`#${new It(r).lerp(new It("#ffffff"),.35).getHexString()}`,l=s.toolType??s.key;if(s.kind==="tool"&&l!=="bow")i("#392b1b",2,13,10,5,3),i("#936835",3,13,11,5,1),l==="pickaxe"?(i(o,5,2,12,3,3),i(o,12,3,13,7,2),i(r,5,2,12,3,2),n(a,6,2,5,1)):l==="axe"?(n(o,6,1,6,6),n(o,4,3,4,5),n(r,6,2,5,4),n(r,5,4,3,3),n(a,6,2,4,1)):l==="sword"?(i(o,5,8,11,2,3),n(o,12,1,2,2),i(r,6,8,12,2,2),i(a,7,7,12,2),i("#57422a",3,7,8,12,2),i(r,4,7,8,11)):l==="shovel"&&(n(o,9,1,5,5),n(o,8,3,5,4),n(r,10,2,3,3),n(r,9,3,3,3),n(a,10,2,2,1));else if(l==="bow")i("#493622",4,1,11,6,2),i("#493622",11,6,10,10,2),i("#493622",10,10,4,14,2),i("#b68c4c",5,2,11,7),i("#b68c4c",11,8,5,13),i("#ded4b8",4,2,4,14);else if(s.kind==="armor")n(o,3,2,10,12),n(o,1,3,14,5),n(r,4,3,8,10),n(r,2,4,12,3),e.clearRect(6,2,4,3),n(a,4,4,2,7),n(o,7,8,1,5);else if(l==="apple")n("#6c281f",3,5,10,8),n(r,2,6,12,5),n(r,4,4,8,9),n(a,4,6,2,3),n("#68472b",8,1,1,4),n("#659247",9,2,4,2);else if(l==="raw_meat"||l==="cooked_meat"||l==="rotten_flesh")n(o,4,3,8,10),n(o,2,6,12,5),n(r,4,4,8,8),n(r,3,7,10,3),i(a,5,5,10,8,2),n(l==="raw_meat"?"#e9bdb0":"#b28355",5,10,5,1);else if(l==="bread")n(o,2,6,12,6),n(o,4,4,8,8),n(r,3,6,10,5),n(r,5,5,6,6),n(a,5,5,1,4),n(a,8,5,1,4),n(a,11,6,1,3);else if(l==="iron_ingot"||l==="gold_ingot")n(o,2,7,12,5),n(o,4,4,8,7),n(r,3,7,10,4),n(a,5,5,7,3),n(a,3,8,10,1);else if(l==="diamond")n(o,4,2,8,3),n(o,2,5,12,4),i(o,2,8,7,13,2),i(o,12,8,8,13,2),n(r,4,3,8,5),i(r,3,7,7,11,2),i(r,11,7,8,11,2),n(a,5,3,3,4);else if(l==="stick"||l==="arrow"||l==="bone"||l==="feather"){if(i(o,3,12,11,4,2),i(r,4,12,12,4),l==="arrow"&&(n("#c7c7b8",10,2,4,4),n("#e0dac7",2,10,3,3)),l==="bone"&&(n(r,2,10,4,4),n(r,10,2,4,4),n(a,10,2,2,2)),l==="feather")for(let c=0;c<7;c++)i("#eeeadd",4+c,12-c,5+c,6-c,1)}else if(l==="wheat"){i("#88742f",7,3,7,14),i("#b9a24a",4,7,7,12),i("#b9a24a",11,7,7,12);for(let c=0;c<4;c++)n(r,5,2+c*2,2,2),n(a,8,1+c*2,2,2)}else if(l==="string"){const c=[[3,4,11,4],[11,4,12,10],[12,10,5,12],[5,12,3,7],[3,7,8,6],[8,6,9,9],[9,9,6,9]];for(const h of c)i("#736e65",...h,2);for(const h of c)i(r,...h)}else l==="leather"?(n(o,4,3,8,10),n(r,3,4,10,7),n(r,5,2,6,12),e.clearRect(2,7,3,3),e.clearRect(11,7,3,3),n(a,6,4,2,7)):l==="wool"?(n(o,2,4,12,9),n(r,3,3,10,9),n(a,4,4,8,3),n("#bcb9aa",5,8,2,2),n("#bcb9aa",10,9,2,2)):(n(o,4,3,7,10),n(o,2,6,11,6),n(r,4,4,7,8),n(r,3,7,9,4),n(a,5,5,3,2),n(a,9,8,2,2));return t}function Ig(s){const t=Pg(s),e=new hs(t);return e.magFilter=e.minFilter=Ne,e.generateMipmaps=!1,e.colorSpace=Re,{texture:e,icon:t.toDataURL()}}const Xt=16,_r=18,vr=512,Lo=[{normal:[1,0,0],corners:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],shade:.82,tile:1},{normal:[-1,0,0],corners:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],shade:.72,tile:1},{normal:[0,1,0],corners:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],shade:1,tile:0},{normal:[0,-1,0],corners:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],shade:.55,tile:2},{normal:[0,0,1],corners:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],shade:.9,tile:1},{normal:[0,0,-1],corners:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],shade:.78,tile:1}];function Ih(s){let t=s|0;return()=>(t=Math.imul(t^t>>>15,1|t),t^=t+Math.imul(t^t>>>7,61|t),((t^t>>>14)>>>0)/4294967296)}function Es(s,t){const e=new It(s??"#ffffff");return e.multiplyScalar(t),`#${e.getHexString()}`}function Lh(s,t){const e=document.createElement("canvas");e.width=e.height=Xt;const n=e.getContext("2d"),i=Ih(s.id*927+t*123+119),r=s.texture??"",o=(l,c)=>r===l||s.id===c;let a=[s.topColor,s.sideColor,s.bottomColor][t]??s.color??"#888888";o("grass",1)&&(a=t===0?"#84ad50":"#92724d"),o("wood",4)&&(a=t===1?s.id===21?"#57402e":"#876843":s.id===21?"#99734d":"#bd9b67"),o("water",10)&&(a="#70bdd3"),o("leaves",5)&&(a=s.id===22?"#3d6449":"#5e943d"),["iron","gold","diamond"].includes(r)&&(a="#858781"),n.fillStyle=a,n.fillRect(0,0,Xt,Xt);for(let l=0;l<Xt;l++)for(let c=0;c<Xt;c++){const h=.87+i()*.26;n.fillStyle=Es(a,h),n.fillRect(c,l,1,1)}if(o("grass",1)&&t===1)for(let l=0;l<Xt;l++){const c=3+Math.floor(i()*3);n.fillStyle=Es("#78a343",.9+i()*.2),n.fillRect(l,0,1,c)}if(o("grass",1)&&t===0)for(let l=0;l<22;l++)n.fillStyle=i()>.5?"#92b85d":"#709b46",n.fillRect(Math.floor(i()*15),Math.floor(i()*15),2,1);if(o("stone",3)||o("coal",12)||o("bedrock",11))for(let l=0;l<22;l++)n.fillStyle=Es(a,.75+i()*.5),n.fillRect(Math.floor(i()*15),Math.floor(i()*15),2+Math.floor(i()*3),1);if(o("wood",4))if(t===1)for(let l=1;l<Xt;l+=3)n.fillStyle="#695137",n.fillRect(l,Math.floor(i()*3),1,Xt),n.fillStyle="#a48150",n.fillRect(l+1,0,1,Xt);else{n.strokeStyle="#8a6c44",n.lineWidth=1;for(let l=2;l<8;l+=3)n.strokeRect(l+.5,l+.5,15-l*2,15-l*2)}if(o("planks",7))for(let l=3;l<Xt;l+=4)n.fillStyle="#977343",n.fillRect(0,l,Xt,1),n.fillRect(l===7?4:11,l-3,1,3),n.fillStyle="#c8a56a",n.fillRect(0,l+1,Xt,1);if(o("bricks",8)||r==="brick"){n.fillStyle="#d6c4a8";for(let l=3;l<Xt;l+=4){n.fillRect(0,l,Xt,1);for(let c=l%8===3?3:7;c<Xt;c+=8)n.fillRect(c,l-3,1,3)}}if(o("leaves",5))for(let l=0;l<35;l++)n.fillStyle=i()>.5?"#7da94c":"#4e7d37",n.fillRect(Math.floor(i()*15),Math.floor(i()*15),2,2);if(o("coal",12)&&(n.fillStyle="#353a38",[[3,3],[9,2],[7,8],[2,12],[12,11]].forEach(([l,c])=>{n.fillRect(l,c,3,2),n.fillRect(l+1,c-1,2,3)})),o("water",10)){n.fillStyle="#9bd3df";for(let l=0;l<8;l++)n.fillRect(Math.floor(i()*13),Math.floor(i()*16),3,1)}if(o("glass",9)){n.fillStyle="#cce8e4",n.fillRect(0,0,Xt,Xt),n.strokeStyle="#8bbbbb",n.strokeRect(.5,.5,15,15),n.fillStyle="#f4fffa";for(let l=2;l<8;l++)n.fillRect(l,10-l,1,2);for(let l=8;l<12;l++)n.fillRect(l,21-l,1,2)}if(o("crystal",13)&&(n.fillStyle="#b7f6e8",[[3,4],[10,3],[7,11]].forEach(([l,c])=>{n.fillRect(l,c-1,1,4),n.fillRect(l-1,c,3,2)})),["iron","gold","diamond"].includes(r)){const l={iron:"#caa38b",gold:"#e3c553",diamond:"#5cd6d6"}[r];for(const[c,h]of[[3,3],[10,2],[7,8],[2,12],[12,11]])n.fillStyle=Es(l,.65),n.fillRect(c,h,3,3),n.fillStyle=l,n.fillRect(c,h,2,2),n.fillStyle=Es(l,1.2),n.fillRect(c,h,1,1)}if(r==="cobblestone"||r==="stone_bricks"){n.fillStyle="#4f5551";for(let l=3;l<16;l+=4){n.fillRect(0,l,16,1);for(let c=l%8===3?3:7;c<16;c+=8)n.fillRect(c,l-3,1,3)}if(r==="cobblestone")for(let l=0;l<18;l++)n.fillStyle=i()>.5?"#6a716d":"#a3a7a1",n.fillRect(Math.floor(i()*14),Math.floor(i()*14),2,2)}if(["workbench","chest","furnace"].includes(r))if(n.strokeStyle=r==="furnace"?"#4e524e":"#553c23",n.lineWidth=2,n.strokeRect(1,1,14,14),r==="workbench"&&t===0){n.fillStyle="#68462a";for(const l of[5,10])n.fillRect(l,2,1,12),n.fillRect(2,l,12,1)}else r==="furnace"&&t===1?(n.fillStyle="#242923",n.fillRect(3,3,10,3),n.fillRect(3,9,10,5),n.fillStyle="#a9aba2",n.fillRect(4,10,8,1)):r==="chest"?(n.fillStyle="#553d24",n.fillRect(1,6,14,2),t===1&&(n.fillStyle="#d1c7a0",n.fillRect(7,6,3,5))):r==="workbench"&&(n.fillStyle="#78512e",n.fillRect(3,6,3,9),n.fillRect(11,6,2,9));if(r==="cactus")for(let l=2;l<16;l+=4){n.fillStyle="#345d30",n.fillRect(l,0,1,16);for(let c=2+l%3;c<16;c+=5)n.fillStyle="#d5bf80",n.fillRect(l+1,c,1,1)}if(r==="sandstone"){n.fillStyle="#b7a475";for(const l of[5,12])n.fillRect(0,l,16,1)}if(r==="obsidian")for(let l=0;l<18;l++)n.fillStyle=i()>.5?"#4c3e67":"#191723",n.fillRect(Math.floor(i()*14),Math.floor(i()*14),3,2);if(r==="lava")for(let l=0;l<22;l++)n.fillStyle=i()>.5?"#f8c23f":"#a93615",n.fillRect(Math.floor(i()*14),Math.floor(i()*14),3,2);if(r==="bed"&&(t===0?(n.fillStyle="#e2ded0",n.fillRect(1,1,14,5),n.fillStyle="#f4efe2",n.fillRect(2,1,12,3)):(n.fillStyle="#87603a",n.fillRect(0,10,16,6),n.fillStyle="#523c28",n.fillRect(2,13,12,3))),r==="ice"){n.fillStyle="#d2e8f3";for(let l=0;l<12;l++)n.fillRect(l,l,2,1)}if(["torch","wheat","tall_grass"].includes(r))if(n.clearRect(0,0,16,16),r==="torch")n.fillStyle="#8d6134",n.fillRect(6,5,4,11),n.fillStyle="#c6934f",n.fillRect(6,5,2,11),n.fillStyle="#f19b25",n.fillRect(5,1,6,5),n.fillStyle="#fff09c",n.fillRect(6,1,3,3);else for(let l=0;l<7;l++){const c=1+l*2,h=3+Math.floor(i()*6);n.fillStyle=r==="wheat"?"#9c9145":"#5b8b36",n.fillRect(c,h,1,16-h),n.fillStyle=r==="wheat"?"#d5c15a":"#85ae4c";for(let d=h;d<12;d+=3)n.fillRect(c-1,d,3,2)}return e}function Lg(s){const t=s.all().filter(h=>h.id!==0&&h.kind==="block"),e=Math.floor(vr/_r),n=Math.max(128,2**Math.ceil(Math.log2(Math.ceil(t.length*3/e)*_r))),i=document.createElement("canvas");i.width=vr,i.height=n;const r=i.getContext("2d");r.imageSmoothingEnabled=!1;const o=new Map,a=new Map;let l=0;for(const h of t){const d=[],u=[];for(let m=0;m<3;m++){const g=Lh(h,m);u.push(g);const _=l%e*_r+1,p=Math.floor(l/e)*_r+1;r.drawImage(g,_,p),r.drawImage(g,0,0,Xt,1,_,p-1,Xt,1),r.drawImage(g,0,Xt-1,Xt,1,_,p+Xt,Xt,1),r.drawImage(g,0,0,1,Xt,_-1,p,1,Xt),r.drawImage(g,Xt-1,0,1,Xt,_+Xt,p,1,Xt),d.push({u0:_/vr,u1:(_+Xt)/vr,v0:1-(p+Xt)/n,v1:1-p/n}),l++}o.set(h.id,d),a.set(h.id,Dg(u))}const c=new hs(i);return c.magFilter=Ne,c.minFilter=Ne,c.generateMipmaps=!1,c.colorSpace=Re,{texture:c,tiles:o,icons:a}}function Dg(s){const t=document.createElement("canvas");t.width=t.height=64;const e=t.getContext("2d");e.imageSmoothingEnabled=!1;const n=(i,r,o)=>{e.save(),e.setTransform(...r),e.drawImage(i,0,0),e.fillStyle=`rgba(0,0,0,${o})`,e.fillRect(0,0,Xt,Xt),e.restore()};return n(s[1],[1.75,.875,0,1.75,4,18],.14),n(s[1],[1.75,-.875,0,1.75,32,32],.29),n(s[0],[1.75,.875,-1.75,.875,32,4],0),t.toDataURL()}function Ug(){const s=[[[8,8],[7,6],[5,5],[5,2],[3,0]],[[8,8],[10,7],[11,4],[14,3],[15,1]],[[8,8],[7,10],[8,12],[6,14],[6,15]],[[8,8],[10,10],[13,10],[14,13],[15,14]],[[7,10],[4,10],[2,12],[0,11]],[[5,5],[3,6],[1,4],[0,4]],[[11,4],[10,2],[11,0]],[[13,10],[14,7],[15,7]],[[8,12],[11,14],[12,15]],[[4,10],[3,8],[0,8]]];return Array.from({length:10},(t,e)=>{const n=document.createElement("canvas");n.width=n.height=Xt;const i=n.getContext("2d"),r=(a,l)=>{let[c,h]=a;const[d,u]=l,m=Math.abs(d-c),g=-Math.abs(u-h),_=c<d?1:-1,p=h<u?1:-1;let f=m+g;for(;i.fillStyle="rgba(240,240,230,0.22)",i.fillRect(c+1,h+1,1,1),i.fillStyle="rgba(20,18,14,0.88)",i.fillRect(c,h,e>7?2:1,1),!(c===d&&h===u);){const M=f*2;M>=g&&(f+=g,c+=_),M<=m&&(f+=m,h+=p)}};s.forEach((a,l)=>{const c=e+1-Math.max(0,l-2),h=Math.min(a.length-1,Math.ceil(c/2));for(let d=0;d<h;d++)r(a[d],a[d+1])});const o=new hs(n);return o.magFilter=o.minFilter=Ne,o.generateMipmaps=!1,o.colorSpace=Re,o})}function Ng(){const s=document.createElement("canvas");s.width=s.height=32;const t=s.getContext("2d"),e=t.createRadialGradient(16,16,3,16,16,16);return e.addColorStop(0,"rgba(0,0,0,0.28)"),e.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=e,t.fillRect(0,0,32,32),new hs(s)}function wc(){return{positions:[],normals:[],colors:[],uvs:[],indices:[]}}class kg{constructor({canvas:t,world:e,registry:n,coarse:i=!1}){this.world=e,this.registry=n,this.coarse=i,this.scene=new pc,this.skyColor=new It("#8bb9f1"),this.nightColor=new It("#253e58"),this.underwaterColor=new It("#528eab"),this.frameColor=new It,this.scene.background=this.skyColor.clone(),this.scene.fog=new Xa(this.skyColor.clone(),48,118),this.camera=new Ge(68,1,.05,220),this.camera.rotation.order="YXZ",this.renderer=new yg({canvas:t,antialias:!i,alpha:!1,powerPreference:"high-performance"}),this.renderer.outputColorSpace=Re,this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,i?1.5:2)),this.renderer.setClearColor(this.skyColor),this.renderer.toneMapping=Nn,this.atlas=Lg(n),this.itemVisuals=new Map,this.itemDropMaterials=new Map,this.itemGeometry=new wi(1,1);for(const a of n.all().filter(l=>l.kind!=="block"||[25,32,33].includes(l.id))){let l;if(a.kind==="block"){const c=Lh(a,1),h=new hs(c);h.magFilter=h.minFilter=Ne,h.generateMipmaps=!1,h.colorSpace=Re,l={texture:h,icon:c.toDataURL()}}else l=Ig(a);this.itemVisuals.set(a.id,l),this.atlas.icons.set(a.id,l.icon),this.itemDropMaterials.set(a.id,new He({map:l.texture,transparent:!0,alphaTest:.4,side:Oe}))}this.material=new He({map:this.atlas.texture,vertexColors:!0}),this.waterMaterial=new He({map:this.atlas.texture,vertexColors:!0,transparent:!0,opacity:.69,depthWrite:!1,side:Oe}),this.glassMaterial=new He({map:this.atlas.texture,vertexColors:!0,transparent:!0,opacity:.4,depthWrite:!1,side:Oe}),this.emissiveMaterial=new _n({map:this.atlas.texture,vertexColors:!0,alphaTest:.2}),this.plantMaterial=new He({map:this.atlas.texture,vertexColors:!0,alphaTest:.3,side:Oe}),this.chunks=new Map,this.meshQueue=new Map,this.chunkTorches=new Map,this.torchLights=Array.from({length:i?4:8},()=>{const a=new Tg("#ffd484",0,11,1.6);return this.scene.add(a),a}),this.lightElapsed=0,this.creatures=new Rg(this.scene),this.particles=[],this.blockGeometries=new Map,this.dropMeshes=new Map,this.dropShadowGeometry=new wi(.65,.65),this.dropShadowTexture=Ng(),this.dropShadowMaterial=new _n({map:this.dropShadowTexture,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1}),this.elapsed=0,this.walkTime=0,this.ambient=new Mc("#ffffff","#767862",1.05),this.sunLight=new Cg("#fff9e8",.7),this.sunLight.position.set(-45,90,-35),this.scene.add(this.ambient,this.sunLight),this.createSky();const r=new tn(1.008,1.008,1.008),o=new Eg(r);r.dispose(),this.target=new bg(o,new Rh({color:"#171a13",transparent:!0,opacity:.7,depthTest:!0})),this.target.visible=!1,this.target.renderOrder=2,this.scene.add(this.target),this.crackTextures=Ug(),this.breakOverlay=new me(new tn(1.006,1.006,1.006),new _n({map:this.crackTextures[0],transparent:!0,alphaTest:.05,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2})),this.breakOverlay.visible=!1,this.scene.add(this.breakOverlay),this.createHand(),this.resize(),this.rebuildDirtyChunks()}createSky(){this.clouds=new de;const t=this.world.height+16,e=new tn(1,1,1),n=new He({color:"#ffffff",transparent:!0,opacity:.88,fog:!1}),i=Ih(91344);for(let r=0;r<21;r++){const o=new de,a=7+i()*12;for(let l=0;l<3;l++){const c=new me(e,n);c.scale.set(a*(.5+i()*.4),1+i()*1.4,3+i()*5),c.position.set(l*a*.31,i()*.45,(i()-.5)*4),o.add(c)}o.position.set((i()-.5)*210,t+i()*10,(i()-.5)*210),this.clouds.add(o)}this.scene.add(this.clouds),this.sun=new me(new wi(12,12),new _n({color:"#fff4c7",fog:!1,side:Oe})),this.sun.position.set(-65,83,-120),this.sun.lookAt(0,8,0),this.scene.add(this.sun),this.cloudGeometry=e,this.cloudMaterial=n}getBlockIcon(t){return this.atlas.icons.get(t)??""}syncCreatures(t,e){this.creatures.sync(t,e)}getBlockGeometry(t){if(this.blockGeometries.has(t))return this.blockGeometries.get(t);const e=wc();for(const i of Lo){const r=(this.atlas.tiles.get(t)??this.atlas.tiles.get(3))[i.tile],o=e.positions.length/3;for(const a of i.corners)e.positions.push(...a.map(l=>l-.5)),e.normals.push(...i.normal),e.colors.push(i.shade,i.shade,i.shade);e.uvs.push(r.u0,r.v0,r.u1,r.v0,r.u1,r.v1,r.u0,r.v1),e.indices.push(o,o+1,o+2,o,o+2,o+3)}const n=new Ke;return n.setAttribute("position",new ve(e.positions,3)),n.setAttribute("normal",new ve(e.normals,3)),n.setAttribute("color",new ve(e.colors,3)),n.setAttribute("uv",new ve(e.uvs,2)),n.setIndex(e.indices),n.computeBoundingSphere(),this.blockGeometries.set(t,n),n}syncDrops(t){const e=new Set;for(const n of t){e.add(n.key);let i=this.dropMeshes.get(n.key);if(!i){const l=new de,c=new me(this.dropShadowGeometry,this.dropShadowMaterial);c.rotation.x=-Math.PI/2,this.scene.add(l,c),i={group:l,shadow:c},this.dropMeshes.set(n.key,i)}const r=n.count>16?3:n.count>1?2:1;for(;i.group.children.length<r;){const l=this.itemVisuals.has(n.id),c=new me(l?this.itemGeometry:this.getBlockGeometry(n.id),l?this.itemDropMaterials.get(n.id):this.material),h=i.group.children.length;c.scale.setScalar(l?.38:.25),c.position.set(h*.09,h*.045,h*-.055),i.group.add(c)}for(;i.group.children.length>r;)i.group.remove(i.group.children.at(-1));const o=n.phase??0,a=n.grounded?.055+Math.sin(n.age*2.7+o)*.035:0;i.group.position.set(n.position.x,n.position.y+a,n.position.z),i.group.rotation.y=n.age*1.6+o,i.shadow.visible=!1;for(let l=Math.floor(n.position.y-.126);l>=Math.max(0,Math.floor(n.position.y)-3);l--){if(!this.world.isSolid(n.position.x,l,n.position.z))continue;const c=Math.max(0,n.position.y-l-1);i.shadow.visible=c<2.5,i.shadow.position.set(n.position.x,l+1.006,n.position.z),i.shadow.scale.setScalar(1-Math.min(.65,c*.23));break}}for(const[n,i]of this.dropMeshes)e.has(n)||(this.scene.remove(i.group,i.shadow),this.dropMeshes.delete(n))}createHand(){this.handScene=new pc,this.handCamera=new Ge(68,1,.05,10),this.hand=new de,this.handScene.add(this.hand),this.handScene.add(new Mc("#ffffff","#787166",2)),this.handGeometry=new tn(.18,.52,.2),this.handMaterial=new He({color:"#bc8964"}),this.sleeveGeometry=new tn(.186,.28,.206),this.sleeveMaterial=new He({color:"#3c8990"}),this.arm=new de;const t=new me(this.handGeometry,this.handMaterial),e=new me(this.sleeveGeometry,this.sleeveMaterial);e.position.y=-.25,this.arm.add(t,e),this.arm.rotation.set(-.3,0,-.15),this.arm.position.set(.04,-.24,.04),this.hand.add(this.arm),this.heldMaterial=new _n({map:this.atlas.texture,vertexColors:!0}),this.heldItemMaterial=new _n({transparent:!0,alphaTest:.4,side:Oe}),this.heldMesh=new me(this.getBlockGeometry(1),this.heldMaterial),this.heldMesh.scale.setScalar(.38),this.heldMesh.rotation.set(.15,-.5,.1),this.heldMesh.position.set(0,.05,-.06),this.hand.add(this.heldMesh),this.heldId=void 0,this.swingTime=0,this.equipTime=0,this.hand.visible=!1,this.setHeldBlock(null)}setHeldBlock(t){const e=this.registry.get(t)&&![0,10,11].includes(t)?t:null;if(e!==this.heldId){if(this.heldId=e,this.equipTime=.16,this.heldMesh.visible=e!==null,e!==null){const n=this.itemVisuals.has(e);this.heldMesh.geometry=n?this.itemGeometry:this.getBlockGeometry(e),this.heldMesh.material=n?this.heldItemMaterial:this.heldMaterial,this.heldMesh.scale.setScalar(n?.7:.38),this.heldMesh.rotation.set(n?-.08:.15,n?-.15:-.5,n?-.25:.1),n&&(this.heldItemMaterial.map=this.itemVisuals.get(e).texture,this.heldItemMaterial.needsUpdate=!0)}this.arm.visible=e===null}}swing(){this.swingTime<=0&&(this.swingTime=.32)}updateHand(t,e,n,i){if(this.hand.visible=e,!e){this.swingTime=0;return}this.swingTime=Math.max(0,this.swingTime-t),this.equipTime=Math.max(0,this.equipTime-t),i&&this.swingTime<=0&&this.swing();const r=this.swingTime>0?Math.sin((1-this.swingTime/.32)*Math.PI):0,o=n?Math.sin(this.walkTime)*.025:Math.sin(this.elapsed*1.6)*.004,a=Math.min(.58,Math.max(.25,this.camera.aspect*.34));this.hand.position.set(a-r*.24,-.43+o-this.equipTime*1.25+r*.05,-.95-r*.16),this.hand.rotation.set(-r*.65,-r*.35,-r*.4)}resize(){const t=this.renderer.domElement,e=t.clientWidth||window.innerWidth,n=t.clientHeight||window.innerHeight;this.renderer.setSize(e,n,!1),this.camera.aspect=e/Math.max(1,n),this.camera.updateProjectionMatrix(),this.handCamera.aspect=this.camera.aspect,this.handCamera.updateProjectionMatrix()}rebuildDirtyChunks({maxChunks:t=2,budgetMs:e=5}={}){for(const{x:l,z:c}of this.world.consumeRemovedChunks?.()??[]){const h=`${l},${c}`,d=this.chunks.get(h);if(d){for(const u of d.children)u.geometry.dispose();this.scene.remove(d),this.chunks.delete(h)}this.chunkTorches.delete(h),this.meshQueue.delete(h)}for(const l of this.world.consumeDirtyChunks())this.meshQueue.set(`${l.x},${l.z}`,l);const n=this.world.streamingPosition??this.camera.position,i=l=>(l.x+8-n.x)**2+(l.z+8-n.z)**2,r=[...this.meshQueue.values()].sort((l,c)=>i(l)-i(c)),o=performance.now();let a=0;for(const{x:l,z:c}of r){if(a>=t||a&&performance.now()-o>=e)break;this.meshQueue.delete(`${l},${c}`),this.world.isLoaded(l,c)&&(this.buildChunk(l,c),a++)}return a}buildChunk(t,e){const n=`${t},${e}`,i=this.chunks.get(n);if(i){for(const g of i.children)g.geometry.dispose();this.scene.remove(i)}const r=new de;r.position.set(t,0,e);const o=this.world.chunkSize,a=Array.from({length:9},(g,_)=>this.world.chunks?.get(`${t+(_%3-1)*o},${e+(Math.floor(_/3)-1)*o}`)?.data),l=this.world.generationVersion===1?(g,_,p)=>this.world.getBlock(g,_,p):(g,_,p)=>{if(_<0)return 11;if(_>=this.world.height)return 0;const f=g-t,M=p-e;return a[(Math.floor(M/o)+1)*3+Math.floor(f/o)+1]?.[(_*o+(M+o)%o)*o+(f+o)%o]??0},c=Array.from({length:5},wc),h=[],d=(g,_,p,f,M,b,S,D,T=1)=>{for(const A of Lo){const R=this.atlas.tiles.get(_)[A.tile],E=g.positions.length/3;for(const y of A.corners)g.positions.push(p-t+y[0]*b,f+y[1]*S,M-e+y[2]*D),g.normals.push(...A.normal),g.colors.push(T,T,T);g.uvs.push(R.u0,R.v0,R.u1,R.v0,R.u1,R.v1,R.u0,R.v1),g.indices.push(E,E+1,E+2,E,E+2,E+3)}},u=Math.min(t+this.world.chunkSize,this.world.maxX+1),m=Math.min(e+this.world.chunkSize,this.world.maxZ+1);for(let g=Math.max(t,this.world.minX);g<u;g++)for(let _=Math.max(e,this.world.minZ);_<m;_++)for(let p=0;p<this.world.height;p++){const f=l(g,p,_);if(!f)continue;const M=this.registry.get(f);if(!M)continue;if(f===25){d(c[4],f,g+.34,p,_+.34,.32,.82,.32),h.push({x:g+.5,y:p+.75,z:_+.5});continue}if(f===32||f===33){const D=c[4],T=this.atlas.tiles.get(f)[1];for(const A of[!1,!0]){const R=D.positions.length/3,E=g-t,y=_-e;D.positions.push(E,p,y+(A?1:0),E+1,p,y+(A?0:1),E+1,p+.9,y+(A?0:1),E,p+.9,y+(A?1:0));for(let C=0;C<4;C++)D.normals.push(0,1,0),D.colors.push(1,1,1);D.uvs.push(T.u0,T.v0,T.u1,T.v0,T.u1,T.v1,T.u0,T.v1),D.indices.push(R,R+1,R+2,R,R+2,R+3)}continue}const b=f===28?3:f===10?1:M.transparent&&f!==5?2:0,S=c[b];for(const D of Lo){const T=l(g+D.normal[0],p+D.normal[1],_+D.normal[2]),A=this.registry.get(T);if(T===f&&(f===10||M.transparent)||T&&A&&!A.transparent||f===10&&T!==0&&T!==9)continue;const R=(this.atlas.tiles.get(f)??this.atlas.tiles.get(3))[D.tile],E=S.positions.length/3;let y=D.shade;D.normal[1]===0&&l(g,p+1,_)&&(y*=.91);for(const C of D.corners){const W=f===10&&C[1]===1&&l(g,p+1,_)!==10?.1:0;S.positions.push(g-t+C[0],p+C[1]-W,_-e+C[2]),S.normals.push(...D.normal),S.colors.push(y,y,y)}S.uvs.push(R.u0,R.v0,R.u1,R.v0,R.u1,R.v1,R.u0,R.v1),S.indices.push(E,E+1,E+2,E,E+2,E+3)}}c.forEach((g,_)=>{if(!g.positions.length)return;const p=new Ke;p.setAttribute("position",new ve(g.positions,3)),p.setAttribute("normal",new ve(g.normals,3)),p.setAttribute("color",new ve(g.colors,3)),p.setAttribute("uv",new ve(g.uvs,2)),p.setIndex(g.indices),p.computeBoundingSphere();const f=new me(p,[this.material,this.waterMaterial,this.glassMaterial,this.emissiveMaterial,this.plantMaterial][_]);f.renderOrder=_===1?1:0,r.add(f)}),this.scene.add(r),this.chunks.set(n,r),this.chunkTorches.set(n,h)}setTarget(t,e=0){this.target.visible=!!t,this.breakOverlay.visible=!!t&&e>0,t&&(this.target.position.set(t.x+.5,t.y+.5,t.z+.5),this.breakOverlay.position.copy(this.target.position),this.breakOverlay.material.map=this.crackTextures[Math.min(9,Math.floor(e*10))])}burst(t,e,n,i){for(;this.particles.length>140;)this.scene.remove(this.particles.shift().mesh);for(let r=0;r<20;r++){const o=new me(this.getBlockGeometry(i),this.material),a=.045+Math.random()*.055;o.scale.setScalar(a),o.position.set(t+.15+Math.random()*.7,e+.15+Math.random()*.7,n+.15+Math.random()*.7),this.scene.add(o),this.particles.push({mesh:o,size:a,velocity:new N((Math.random()-.5)*3,1+Math.random()*3,(Math.random()-.5)*3),life:.5+Math.random()*.35})}}update(t,{position:e,yaw:n=0,pitch:i=0,time:r=.3,active:o=!1,walking:a=!1,mining:l=!1}={}){if(this.elapsed+=t,a&&o?this.walkTime+=t*9:this.walkTime=0,e&&this.camera.position.set(e.x,e.y+1.62+(a&&o?Math.sin(this.walkTime)*.035:0),e.z),this.camera.rotation.set(i,n,0,"YXZ"),this.updateHand(t,o,a,l),this.clouds.position.x=this.camera.position.x,this.clouds.position.z=this.camera.position.z,this.sun.position.set(this.camera.position.x-65,this.camera.position.y+83,this.camera.position.z-120),this.sun.lookAt(this.camera.position),this.lightElapsed+=t,this.lightElapsed>=.25||t===0){this.lightElapsed=0;const _=[...this.chunkTorches.values()].flat().map(p=>({...p,distance:this.camera.position.distanceToSquared(p)})).filter(p=>p.distance<784).sort((p,f)=>p.distance-f.distance);o&&this.heldId===25&&_.unshift({x:this.camera.position.x+.3,y:this.camera.position.y-.2,z:this.camera.position.z}),this.torchLights.forEach((p,f)=>{const M=_[f];p.intensity=M?3.5:0,M&&p.position.set(M.x,M.y,M.z)})}for(const _ of this.clouds.children)_.position.x+=t*.22,_.position.x>115&&(_.position.x=-115);const c=Number.isFinite(r)?r%1:.3,h=Math.max(.16,Math.sin(c*Math.PI*2)*.5+.5),d=this.frameColor.copy(this.nightColor).lerp(this.skyColor,h),u=this.world.getBlock(this.camera.position.x,this.camera.position.y,this.camera.position.z)===10;this.clouds.visible=!u,this.scene.background.copy(d),this.scene.fog.color.copy(u?this.underwaterColor:d);const m=this.world.generationVersion===1?100:Math.max(16,this.world.streamRadius*this.world.chunkSize-4);this.scene.fog.near=u?.5:m*.48,this.scene.fog.far=u?17:m;const g=this.world.getSurfaceY(this.camera.position.x,this.camera.position.z)>this.camera.position.y+4;this.ambient.intensity=g?.16:.24+h*.81,this.sunLight.intensity=g?.05:.08+h*.62,this.sun.visible=h>.4,this.waterMaterial.opacity=.67+Math.sin(this.elapsed*.6)*.025,this.particles.length&&(this.particles=this.particles.filter(_=>{if(_.life-=t,_.life<=0)return this.scene.remove(_.mesh),!1;_.velocity.y-=t*9;const p=_.mesh.position.y;return _.mesh.position.addScaledVector(_.velocity,t),_.velocity.y<0&&this.world.isSolid(_.mesh.position.x,_.mesh.position.y-_.size/2,_.mesh.position.z)&&(_.mesh.position.y=p,_.velocity.multiplyScalar(.35),_.velocity.y*=-.3),_.mesh.rotation.x+=t*3,_.mesh.rotation.z+=t*4,_.mesh.scale.setScalar(_.size*Math.min(1,_.life*4)),!0}))}render(){this.renderer.render(this.scene,this.camera),this.hand.visible&&(this.renderer.autoClear=!1,this.renderer.clearDepth(),this.renderer.render(this.handScene,this.handCamera),this.renderer.autoClear=!0)}dispose(){if(!this.disposed){this.disposed=!0;for(const t of this.chunks.values())for(const e of t.children)e.geometry.dispose();for(const t of this.blockGeometries.values())t.dispose();this.blockGeometries.clear(),this.dropMeshes.clear(),this.dropShadowGeometry.dispose(),this.dropShadowTexture.dispose(),this.dropShadowMaterial.dispose(),this.handGeometry.dispose(),this.handMaterial.dispose(),this.sleeveGeometry.dispose(),this.sleeveMaterial.dispose(),this.heldMaterial.dispose(),this.heldItemMaterial.dispose(),this.itemGeometry.dispose();for(const t of this.itemVisuals.values())t.texture.dispose();for(const t of this.itemDropMaterials.values())t.dispose();this.itemVisuals.clear(),this.itemDropMaterials.clear(),this.creatures.dispose(),this.chunkTorches.clear(),this.handScene.clear(),this.target.geometry.dispose(),this.target.material.dispose(),this.breakOverlay.geometry.dispose(),this.breakOverlay.material.dispose();for(const t of this.crackTextures)t.dispose();this.cloudGeometry.dispose(),this.cloudMaterial.dispose(),this.sun.geometry.dispose(),this.sun.material.dispose(),this.material.dispose(),this.waterMaterial.dispose(),this.glassMaterial.dispose(),this.emissiveMaterial.dispose(),this.plantMaterial.dispose(),this.atlas.texture.dispose(),this.scene.clear(),this.chunks.clear(),this.meshQueue.clear(),this.particles.length=0,this.atlas.tiles.clear(),this.atlas.icons.clear(),this.renderer.dispose()}}}const De=.3,Tc=1.8,mi=1e-4,Ac=8.1;class Fg{constructor(t){this.world=t,this.position={x:0,y:0,z:0},this.velocity={x:0,y:0,z:0},this.yaw=0,this.pitch=-.1,this.grounded=!1,this.flying=!1,this.inWater=!1,this.walking=!1,this.respawn()}respawn(){Object.assign(this.position,this.world.getSpawn()),this.velocity.x=this.velocity.y=this.velocity.z=0,this.grounded=this._collides({...this.position,y:this.position.y-.03}),this.flying=!1}update(t,e,{mode:n="creative"}={}){if(!Number.isFinite(t)||t<=0)return;t=Math.min(t,.08),n!=="creative"&&(this.flying=!1),this.pitch=Math.max(-1.52,Math.min(1.52,this.pitch));const i=Math.max(1,Math.ceil(t/.012)),r=t/i;let o=Number(e.moveX)||0,a=Number(e.moveZ)||0;const l=Math.hypot(o,a);l>1&&(o/=l,a/=l),this.walking=Math.hypot(o,a)>.1;for(let c=0;c<i;c++){const h=this.position,d=Math.floor(h.x),u=Math.floor(h.y+mi),m=Math.floor(h.z);this.inWater=this.world.getBlock(d,u,m)===10;const g=this.flying?e.sprint?12:7:this.inWater?2.7:e.sprint?7:4.6;this.velocity.x=(o*Math.cos(this.yaw)-a*Math.sin(this.yaw))*g,this.velocity.z=(-o*Math.sin(this.yaw)-a*Math.cos(this.yaw))*g;const _=this._moveAxis("x",this.velocity.x*r),p=this._moveAxis("z",this.velocity.z*r);this.flying?(this.velocity.y=((e.jump?1:0)-(e.descend?1:0))*g,this.grounded=!1):this.inWater?(this.velocity.y=e.jump?3.8:Math.max(-2.5,this.velocity.y-7*r),e.jump&&(_||p)&&h.y+.2>=u+1&&this.world.getBlock(d,u+1,m)!==10&&(this.velocity.y=Ac)):(e.jump&&this.grounded&&(this.velocity.y=Ac,this.grounded=!1),this.velocity.y=Math.max(-32,this.velocity.y-24*r)),this.grounded=!1,this._moveAxis("y",this.velocity.y*r);const f=this.world.minX??-48,M=(this.world.maxX??47)+1,b=this.world.minZ??-48,S=(this.world.maxZ??47)+1;h.x=Math.max(f+De,Math.min(M-De,h.x)),h.z=Math.max(b+De,Math.min(S-De,h.z)),h.y>(this.world.height??40)+35&&(h.y=(this.world.height??40)+35,this.velocity.y=Math.min(0,this.velocity.y)),(h.y<-10||!Object.values(h).every(Number.isFinite))&&this.respawn()}}_moveAxis(t,e){if(!e)return!1;const n=Math.max(1,Math.ceil(Math.abs(e)/.12)),i=e/n;for(let r=0;r<n;r++){const o=this.position[t];if(this.position[t]+=i,this._collides(this.position)){let a=o,l=this.position[t];for(let c=0;c<10;c++)this.position[t]=(a+l)/2,this._collides(this.position)?l=this.position[t]:a=this.position[t];return this.position[t]=a,t==="y"&&i<0&&(this.grounded=!0),this.velocity[t]=0,!0}}return!1}_collides(t){for(let e=Math.floor(t.x-De+mi);e<=Math.floor(t.x+De-mi);e++)for(let n=Math.floor(t.y+mi);n<=Math.floor(t.y+Tc-mi);n++)for(let i=Math.floor(t.z-De+mi);i<=Math.floor(t.z+De-mi);i++)if(this.world.isSolid(e,n,i))return!0;return!1}intersectsBlock(t,e,n){const i=this.position;return i.x+De>t&&i.x-De<t+1&&i.y+Tc>e&&i.y<e+1&&i.z+De>n&&i.z-De<n+1}restore(t){if(!t||!["x","y","z","yaw","pitch"].every(a=>Number.isFinite(t[a])))return!1;const{x:e,y:n,z:i,yaw:r,pitch:o}=t;return e<(this.world.minX??-48)+De||e>(this.world.maxX??47)+1-De||i<(this.world.minZ??-48)+De||i>(this.world.maxZ??47)+1-De||n<0||n>(this.world.height??40)+35||this._collides({x:e,y:n,z:i})?!1:(Object.assign(this.position,{x:e,y:n,z:i}),this.yaw=r,this.pitch=Math.max(-1.52,Math.min(1.52,o)),this.velocity.x=this.velocity.y=this.velocity.z=0,this.grounded=this._collides({x:e,y:n-.03,z:i}),!0)}snapshot(){return{...this.position,yaw:this.yaw,pitch:this.pitch}}}class Og{constructor({canvas:t,onAction:e,onPause:n,onInteract:i,onSelect:r,onInventory:o,onFly:a}={}){this.canvas=t,this.callbacks={onAction:e,onPause:n,onInteract:i,onSelect:r,onInventory:o,onFly:a},this.active=!1,this.keys=new Set,this.moveX=this.moveZ=0,this.jump=this.sprint=this.descend=this.mine=this.place=!1,this.mouseMine=this.mousePlace=!1,this.look={x:0,y:0},this.touchMove={x:0,z:0},this.touchHeld={jump:new Set,mine:new Set,place:new Set},this.listeners=[],this.lookPointer=null,this.joystickPointer=null,this.lastLook={x:0,y:0},this.hadLock=!1,this.pauseRequested=!1,this.pointerQuery=window.matchMedia("(pointer:coarse)"),this.joystick=document.getElementById("joystick"),this.knob=document.getElementById("joystick-knob"),this._bind()}get isCoarse(){return this.pointerQuery.matches}_on(t,e,n,i){t&&(t.addEventListener(e,n,i),this.listeners.push(()=>t.removeEventListener(e,n,i)))}_bind(){this._on(document,"keydown",i=>{if(!this.active||/^(INPUT|TEXTAREA|SELECT)$/.test(i.target?.tagName))return;(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","ShiftLeft","ShiftRight","ControlLeft","ControlRight","KeyE","KeyF","KeyR","KeyQ","Escape"].includes(i.code)||/^Digit[1-9]$/.test(i.code))&&i.preventDefault(),this.keys.add(i.code),this.callbacks.onInteract?.(),i.repeat||(i.code==="Escape"?this._pause():i.code==="KeyE"?this.callbacks.onInventory?.():i.code==="KeyF"?this.callbacks.onFly?.():i.code==="KeyR"?this.callbacks.onAction?.("use"):i.code==="KeyQ"?this.callbacks.onAction?.("drop"):/^Digit[1-9]$/.test(i.code)&&this.callbacks.onSelect?.(Number(i.code.slice(-1))-1)),this._syncMovement()}),this._on(document,"keyup",i=>{this.keys.delete(i.code),this._syncMovement()}),this._on(window,"blur",()=>{this.active&&this._pause(),this.reset()}),this._on(document,"visibilitychange",()=>{document.hidden&&this.active&&this._pause()}),this._on(document,"pointerlockchange",()=>{const i=document.pointerLockElement===this.canvas;this.hadLock&&!i&&this.active&&this._pause(),this.hadLock=i}),this._on(document,"mousemove",i=>{!this.active||document.pointerLockElement!==this.canvas||(this.look.x+=i.movementX*.0022,this.look.y+=i.movementY*.0022)}),this._on(this.canvas,"contextmenu",i=>i.preventDefault()),this._on(this.canvas,"pointerdown",i=>this._startLook(i));const t=document.getElementById("touch-look");t!==this.canvas&&this._on(t,"pointerdown",i=>this._startLook(i));const e=i=>{i.pointerId===this.lookPointer&&(this.lookPointer=null)};this._on(this.canvas,"lostpointercapture",e),t!==this.canvas&&this._on(t,"lostpointercapture",e),this._on(window,"pointermove",i=>{if(!this.active||(i.pointerId===this.joystickPointer&&this._moveJoystick(i),i.pointerId!==this.lookPointer||document.pointerLockElement===this.canvas))return;const r=i.pointerType==="touch"?.004:.0022;this.look.x+=(i.clientX-this.lastLook.x)*r,this.look.y+=(i.clientY-this.lastLook.y)*r,this.lastLook={x:i.clientX,y:i.clientY}},{passive:!1});const n=i=>{i.pointerId===this.lookPointer&&(this.lookPointer=null),i.pointerId===this.joystickPointer&&(this.joystickPointer=null,this.touchMove={x:0,z:0},this.knob&&(this.knob.style.transform="translate(0px, 0px)"));for(const r of Object.values(this.touchHeld))r.delete(i.pointerId);i.pointerType!=="touch"&&((i.button===0||i.type==="pointercancel")&&(this.mouseMine=!1),(i.button===2||i.type==="pointercancel")&&(this.mousePlace=!1)),this._syncMovement()};this._on(window,"pointerup",n),this._on(window,"pointercancel",n),this._on(this.joystick,"pointerdown",i=>{!this.active||this.joystickPointer!==null||(i.preventDefault(),i.stopPropagation(),this.callbacks.onInteract?.(),this.joystickPointer=i.pointerId,this.joystick.setPointerCapture?.(i.pointerId),this._moveJoystick(i))}),this._on(this.joystick,"lostpointercapture",i=>{i.pointerId===this.joystickPointer&&(this.joystickPointer=null,this.touchMove={x:0,z:0},this.knob&&(this.knob.style.transform="translate(0px, 0px)"),this._syncMovement())});for(const i of["jump","mine","place"]){const r=document.getElementById(`touch-${i}`);this._on(r,"contextmenu",a=>a.preventDefault()),this._on(r,"pointerdown",a=>{this.active&&(a.preventDefault(),a.stopPropagation(),this.callbacks.onInteract?.(),this.touchHeld[i].add(a.pointerId),r.setPointerCapture?.(a.pointerId),r.classList.add("pressed"),this._syncMovement(),i!=="jump"&&this.callbacks.onAction?.(i))});const o=a=>{this.touchHeld[i].delete(a.pointerId),r.classList.toggle("pressed",this.touchHeld[i].size>0),this._syncMovement()};this._on(r,"pointerup",o),this._on(r,"pointercancel",o),this._on(r,"lostpointercapture",o)}this._on(this.canvas,"wheel",i=>{!this.active||i.deltaY===0||(i.preventDefault(),this.callbacks.onSelect?.(i.deltaY>0?1:-1,!0))},{passive:!1})}_startLook(t){if(this.active){if(t.preventDefault(),this.callbacks.onInteract?.(),t.pointerType==="touch"){if(this.lookPointer!==null)return;this.lookPointer=t.pointerId,this.lastLook={x:t.clientX,y:t.clientY},t.currentTarget.setPointerCapture?.(t.pointerId);return}t.button===0&&(this.mouseMine=this.mine=!0,this.callbacks.onAction?.("mine")),t.button===2&&(this.mousePlace=this.place=!0,this.callbacks.onAction?.("place")),document.pointerLockElement!==this.canvas&&(this.lookPointer=t.pointerId,this.lastLook={x:t.clientX,y:t.clientY},t.currentTarget.setPointerCapture?.(t.pointerId),this.requestPointerLock())}}_moveJoystick(t){const e=this.joystick.getBoundingClientRect(),n=Math.max(20,Math.min(e.width,e.height)*.32),i=t.clientX-(e.left+e.width/2),r=t.clientY-(e.top+e.height/2),o=Math.hypot(i,r),a=o>n?n/o:1;this.touchMove.x=i*a/n,this.touchMove.z=-r*a/n,o<n*.12&&(this.touchMove={x:0,z:0}),this.knob&&(this.knob.style.transform=`translate(${i*a}px, ${r*a}px)`),this._syncMovement()}_syncMovement(){if(!this.active)return;const t=(...e)=>e.some(n=>this.keys.has(n));this.moveX=(t("KeyD","ArrowRight")?1:0)-(t("KeyA","ArrowLeft")?1:0)+this.touchMove.x,this.moveZ=(t("KeyW","ArrowUp")?1:0)-(t("KeyS","ArrowDown")?1:0)+this.touchMove.z,this.jump=t("Space")||this.touchHeld.jump.size>0,this.sprint=t("ShiftLeft","ShiftRight"),this.descend=t("ControlLeft","ControlRight"),this.mine=this.mouseMine||this.touchHeld.mine.size>0,this.place=this.mousePlace||this.touchHeld.place.size>0}_pause(){this.pauseRequested||!this.active||(this.pauseRequested=!0,this.reset(),this.callbacks.onPause?.())}requestPointerLock(){if(!(!this.active||this.isCoarse||!this.canvas.requestPointerLock||document.pointerLockElement===this.canvas))try{this.canvas.requestPointerLock()?.catch(()=>{})}catch{}}setActive(t){this.active=!!t,this.pauseRequested=!1,this.reset(),this.active?this.requestPointerLock():document.pointerLockElement===this.canvas&&document.exitPointerLock?.()}reset(){this.keys.clear(),this.moveX=this.moveZ=0,this.jump=this.sprint=this.descend=this.mine=this.place=!1,this.mouseMine=this.mousePlace=!1,this.look={x:0,y:0},this.touchMove={x:0,z:0},this.lookPointer=this.joystickPointer=null;for(const t of Object.values(this.touchHeld))t.clear();this.knob&&(this.knob.style.transform="translate(0px, 0px)");for(const t of["jump","mine","place"])document.getElementById(`touch-${t}`)?.classList.remove("pressed")}consumeLook(){const t=this.look;return this.look={x:0,y:0},t}dispose(){this.setActive(!1);for(const t of this.listeners)t();this.listeners.length=0}}const xe=(s,t,e,n,i=1,r="hand")=>({id:s,name:t,ingredients:Object.entries(e).map(([o,a])=>({id:Number(o),count:a})),output:{id:n,count:i},station:r}),Dh=[xe("planks","橡木木板",{4:1},7,4),xe("spruce-planks","云杉木板",{21:1},7,4),xe("sticks","木棍",{7:2},100,4),xe("workbench","工作台",{7:4},15),xe("torches","火把",{101:1,100:1},25,4),xe("wool","羊毛",{110:4},113),xe("flint","研磨燧石",{34:4},116),xe("sandstone","砂岩",{6:4},24),xe("furnace","熔炉",{14:8},16,1,"workbench"),xe("chest","箱子",{7:8},30,1,"workbench"),xe("bed","床",{7:3,113:3},29,1,"workbench"),xe("bread","面包",{108:3},109,1,"workbench"),xe("stone-bricks","石砖",{3:4},26,4,"workbench"),xe("bow","弓",{100:3,110:3},115,1,"workbench"),xe("arrows","箭",{100:1,116:1,111:1},114,4,"workbench"),xe("bone-arrows","骨制箭",{100:1,117:1},114,4,"workbench"),xe("leather-armor","皮革胸甲",{112:8},140,1,"workbench"),xe("iron-armor","铁胸甲",{102:8},141,1,"workbench"),xe("diamond-armor","钻石胸甲",{104:8},142,1,"workbench")];for(const[s,[t,e,n]]of[["wood","木",7],["stone","石",14],["iron","铁",102],["diamond","钻石",104],["gold","金",103]].entries())for(const[i,[r,o,a,l]]of[["pickaxe","镐",3,2],["axe","斧",3,2],["sword","剑",2,1],["shovel","锹",1,2]].entries())Dh.push(xe(`${t}-${r}`,e+o,{[n]:a,100:l},120+s*4+i,1,"workbench"));const Rr=[{id:"iron",name:"冶炼铁锭",input:17,output:102,seconds:6},{id:"gold",name:"冶炼金锭",input:18,output:103,seconds:6},{id:"glass",name:"烧制玻璃",input:6,output:9,seconds:5},{id:"cooked-meat",name:"烤肉",input:106,output:107,seconds:5},{id:"charcoal",name:"烧制木炭",input:4,output:101,seconds:6},{id:"spruce-charcoal",name:"云杉木炭",input:21,output:101,seconds:6},{id:"stone",name:"烧制石头",input:14,output:3,seconds:5}],Do=Object.freeze({101:8,7:1,4:1,21:1,100:1});class zg{constructor(t){this.game=t,this.jobs=[],this.nextKey=1,this.activeFurnace=null}station(t){const{world:e,player:n}=this.game,i=n.position;if(t===16&&this.activeFurnace){const a=this.activeFurnace;if(this.validPosition(a)&&this.loaded(a)&&e.getBlock(a.x,a.y,a.z)===16&&Math.hypot(a.x+.5-i.x,a.y-i.y,a.z+.5-i.z)<4.5)return{...a};this.activeFurnace=null}let r=null,o=4.5;for(let a=Math.floor(i.x)-4;a<=Math.floor(i.x)+4;a++)for(let l=Math.max(1,Math.floor(i.y)-3);l<=Math.floor(i.y)+3;l++)for(let c=Math.floor(i.z)-4;c<=Math.floor(i.z)+4;c++){if(e.getBlock(a,l,c)!==t)continue;const h=Math.hypot(a+.5-i.x,l+.5-(i.y+.5),c+.5-i.z);h<o&&(r={x:a,y:l,z:c},o=h)}return r}statuses(){const t=this.game,e=t.mode==="creative"||!!this.station(15);return Dh.map(n=>{const i=n.ingredients.map(a=>({...a,owned:t.count(a.id)})),r=n.station==="workbench"&&!e,o=t.mode!=="creative"&&i.some(a=>a.owned<a.count);return{...n,ingredients:i,available:!r&&!o,reason:r?"需要靠近已放置的工作台":o?"材料不足":""}})}craft(t){const e=this.statuses().find(n=>n.id===t);if(!e)return!1;if(!e.available)return this.game.tell(e.reason),!1;if(this.game.mode!=="creative")for(const n of e.ingredients)this.game.inventory[n.id]=this.game.count(n.id)-n.count;return this.game.addItem(e.output.id,e.output.count),this.game.assignHotbar(e.output.id),this.game.onEffect?.("craft"),this.game.onMessage?.(`合成成功 · ${e.name} × ${e.output.count}`),!0}fuelFor(t){return[101,7,4,21,100].find(e=>this.game.count(e)>(e===t?1:0))??null}smeltingStatuses(){const t=this.station(16),e=t&&this.jobs.some(n=>this.samePosition(n.position,t));return Rr.map(n=>{const i=this.fuelFor(n.input),r=this.game.count(n.input),o=this.game.mode==="creative",a=t?e?"这座熔炉正在工作或等待取出":!o&&!r?"缺少原料":!o&&i===null?"缺少燃料（煤炭、木板或木棍）":"":"需要靠近已放置的熔炉";return{...n,station:"furnace",ingredients:[{id:n.input,count:1,owned:r}],output:{id:n.output,count:1},available:!a,reason:a,fuelId:i,batch:o?1:Math.min(r-+(i===n.input),Do[i]||1)}})}smelt(t,e){const n=Rr.find(c=>c.id===t),i=this.station(16);if(!n||!i)return this.game.tell("需要靠近已放置的熔炉"),!1;if(this.jobs.length>=32||this.jobs.some(c=>this.samePosition(c.position,i)))return this.game.tell("先取出这座熔炉里的成品"),!1;const r=this.game.mode==="creative";if(e??=this.fuelFor(n.input),!r&&(!Do[e]||this.game.count(e)<1))return this.game.tell("需要煤炭、木板或木棍作为燃料"),!1;const o=r?1:Math.min(Do[e],this.game.count(n.input)-+(e===n.input));if(o<1)return this.game.tell("没有可烧炼的原料"),!1;r||(this.game.inventory[n.input]=this.game.count(n.input)-o,this.game.inventory[e]=this.game.count(e)-1);const a=n.seconds*o,l={key:this.nextKey++,recipeId:t,input:{id:n.input,count:o},output:{id:n.output,count:o},remaining:a,duration:a,position:i};return this.jobs.push(l),this.game.onMessage?.(`开始${n.name} × ${o} · 在世界中等待 ${a} 秒`),this.game.onEffect?.("craft"),l}samePosition(t,e){return t.x===e.x&&t.y===e.y&&t.z===e.z}loaded(t){return this.game.world.isLoaded?.(t.x,t.z)!==!1}validPosition(t){const e=this.game.world;return t&&["x","y","z"].every(n=>Number.isInteger(t[n]))&&t.x>=(e.minX??-48)&&t.x<=(e.maxX??47)&&t.z>=(e.minZ??-48)&&t.z<=(e.maxZ??47)&&t.y>0&&t.y<(e.height??40)}update(t){if(!(!Number.isFinite(t)||t<=0)){for(const e of[...this.jobs])if(this.loaded(e.position)){if(this.game.world.getBlock(e.position.x,e.position.y,e.position.z)!==16){this.breakFurnace(e.position);continue}e.remaining<=0||(e.remaining=Math.max(0,e.remaining-t),e.remaining||(this.game.onMessage?.("熔炉烧炼完成 · 靠近熔炉打开背包取出"),this.game.onEffect?.("craft")))}}}collect(t){const e=this.jobs.find(i=>i.key===Number(t));if(!e||e.remaining>0||!this.loaded(e.position)||this.game.world.getBlock(e.position.x,e.position.y,e.position.z)!==16)return!1;const n=this.game.player.position;return Math.hypot(e.position.x+.5-n.x,e.position.y-n.y,e.position.z+.5-n.z)>4.5?(this.game.tell("请靠近这座熔炉取出成品"),!1):(this.jobs.splice(this.jobs.indexOf(e),1),this.game.addItem(e.output.id,e.output.count),this.game.onEffect?.("pickup",e.output),this.game.onMessage?.(`取出 ${this.game.registry.get(e.output.id).name} × ${e.output.count}`),!0)}breakFurnace(t){for(const e of this.jobs.filter(n=>this.samePosition(n.position,t))){this.jobs.splice(this.jobs.indexOf(e),1);const n=e.remaining>0?e.input:e.output;this.game.drops.spawn(n.id,{x:t.x+.5,y:t.y+.5,z:t.z+.5},n.count)}}snapshot(){return this.jobs.map(t=>({...t,input:{...t.input},output:{...t.output},position:{...t.position}}))}restore(t){if(this.jobs=[],!!Array.isArray(t))for(const e of t.slice(0,32)){const n=Rr.find(o=>o.id===e?.recipeId),i=e?.input?.count,r=e?.position;!n||!Number.isInteger(i)||i<1||i>8||e.input.id!==n.input||e.output?.id!==n.output||e.output?.count!==i||!Number.isFinite(e.remaining)||e.remaining<0||e.remaining>n.seconds*i||!this.validPosition(r)||this.loaded(r)&&this.game.world.getBlock(r.x,r.y,r.z)!==16||this.jobs.some(o=>this.samePosition(o.position,r))||this.jobs.push({key:this.nextKey++,recipeId:n.id,input:{id:n.input,count:i},output:{id:n.output,count:i},remaining:e.remaining,duration:n.seconds*i,position:{...r}})}}}const Hr=Object.freeze({zombie:{name:"僵尸",hostile:!0,health:20,speed:1.7,damage:3,radius:.3,height:1.8},skeleton:{name:"骷髅",hostile:!0,health:20,speed:1.6,damage:3,radius:.28,height:1.8},creeper:{name:"苦力怕",hostile:!0,health:20,speed:1.6,damage:12,radius:.3,height:1.65},spider:{name:"蜘蛛",hostile:!0,health:16,speed:2.6,damage:2,radius:.62,height:.85},pig:{name:"猪",hostile:!1,health:10,speed:1.1,radius:.42,height:.95},cow:{name:"牛",hostile:!1,health:14,speed:1,radius:.45,height:1.35},sheep:{name:"绵羊",hostile:!1,health:10,speed:1.15,radius:.42,height:1.1},chicken:{name:"鸡",hostile:!1,health:4,speed:1.25,radius:.24,height:.8}}),Pa=24,Bg=40,Hg=(s,t,e)=>Math.max(t,Math.min(e,s)),gi=(s,t)=>Math.hypot(s.x-t.x,s.y-t.y,s.z-t.z);function Cc(s,t,e,n,i){let r=0,o=i;for(const a of["x","y","z"]){if(Math.abs(t[a])<1e-9){if(s[a]<e[a]||s[a]>n[a])return null;continue}let l=(e[a]-s[a])/t[a],c=(n[a]-s[a])/t[a];if(l>c&&([l,c]=[c,l]),r=Math.max(r,l),o=Math.min(o,c),r>o)return null}return r}class Vg{constructor({world:t,player:e,registry:n,drops:i,survival:r,onEffect:o}){Object.assign(this,{world:t,player:e,registry:n,drops:i,survival:r,onEffect:o}),this.entities=[],this.projectiles=[],this.nextKey=1,this.nextProjectileKey=1,this.spawnElapsed=0,this.attackCooldown=0,this.mode="survival",this.initialized=!1,this.night=!1}playerAlive(){return!!this.player&&!this.survival?.dead&&this.survival?.health!==0}playerTargetable(){return this.playerAlive()&&this.mode!=="creative"}spawn(t,e=null){const n=Hr[t];if(!n||this.entities.length>=Pa||(e||(e=this.findSpawn(n.hostile?18:8,n.hostile?32:19,n)),!e||!["x","y","z"].every(r=>Number.isFinite(e[r]))))return null;const i={key:this.nextKey++,type:t,...n,maxHealth:n.health,position:{...e},velocity:{x:0,y:0,z:0},yaw:Math.random()*Math.PI*2,grounded:!1,age:0,walkTime:0,moving:!1,hurtTime:0,attackTime:0,decisionTime:0,wanderTime:0,fleeTime:0,fleeFrom:null,pursuing:!1,fuse:0,burnTime:0,burning:!1,dead:!1};return this.collides(i,i.position)?null:(this.entities.push(i),i)}findSpawn(t,e,n){if(!this.playerAlive()||n.hostile&&!this.playerTargetable())return null;const i=this.player.position;for(let r=0;r<24;r++){const o=Math.random()*Math.PI*2,a=t+Math.random()*(e-t),l=Math.floor(i.x+Math.cos(o)*a)+.5,c=Math.floor(i.z+Math.sin(o)*a)+.5;if(l<this.world.minX+1||l>this.world.maxX-1||c<this.world.minZ+1||c>this.world.maxZ-1)continue;const h=this.world.getSurfaceY(l,c)+1.002,d=this.world.getBlock(l,h-.1,c);if(![1,2,3,6,14,20,24].includes(d)||this.world.getBlock(l,h+.2,c)!==0||n.hostile&&this.nearTorch(l,h,c))continue;const u={x:l,y:h,z:c};if(!this.entities.some(m=>gi(m.position,u)<2)&&!this.collides(n,u))return u}return null}nearTorch(t,e,n){for(let i=-5;i<=5;i++)for(let r=-5;r<=5;r++)if(!(i*i+r*r>25)){for(let o=-2;o<=2;o++)if(this.world.getBlock(t+i,e+o,n+r)===25)return!0}return!1}collides(t,e){const n=t.radius;for(let i=Math.floor(e.x-n+.001);i<=Math.floor(e.x+n-.001);i++)for(let r=Math.floor(e.y+.001);r<=Math.floor(e.y+t.height-.001);r++)for(let o=Math.floor(e.z-n+.001);o<=Math.floor(e.z+n-.001);o++)if(this.world.isSolid(i,r,o))return!0;return!1}visible(t,e){const n=gi(t,e);if(n<.01)return!0;const i={x:e.x-t.x,y:e.y-t.y,z:e.z-t.z},r=Ho(this.world,t,i,n);return!r||r.distance>n-.08}moveAxis(t,e,n){if(!n)return;const i=Math.max(1,Math.ceil(Math.abs(n)/.12)),r=n/i;for(let o=0;o<i;o++){const a=t.position[e];if(t.position[e]+=r,!!this.collides(t,t.position)){if(e!=="y"&&t.grounded){const l={...t.position,y:t.position.y+1.01};let c=!1;for(const h of[-t.radius,0,t.radius])for(const d of[-t.radius,0,t.radius])this.world.isSolid(l.x+h,l.y-.05,l.z+d)&&(c=!0);if(!this.collides(t,l)&&c){t.position.y=l.y,t.grounded=!1;continue}}t.position[e]=a,e==="y"?(r<0&&(t.grounded=!0),t.velocity.y=0):(t.velocity[e]=0,(!t.hostile||t.fleeTime>0)&&(t.decisionTime=0),t.type==="spider"&&t.pursuing&&(t.velocity.y=4));break}}}update(t,{time:e=.25,mode:n="survival"}={}){if(!(!Number.isFinite(t)||t<=0)){if(t=Math.min(t,.1),this.mode=n,this.night=Math.sin(e*Math.PI*2)<-.1,this.attackCooldown=Math.max(0,this.attackCooldown-t),this.entities=this.entities.filter(i=>!i.dead&&(this.world.isLoaded?.(i.position.x,i.position.z)??!0)),!this.initialized&&this.playerAlive()){if(this.initialized=!0,!this.entities.length)for(const i of["pig","sheep","cow","chicken","sheep"])this.spawn(i);this.spawnElapsed=7}if(this.spawnElapsed+=t,this.spawnElapsed>=8){this.spawnElapsed=0;const i=this.entities.filter(o=>o.hostile).length,r=this.entities.length-i;if(this.playerAlive()&&r<7&&this.spawn(["pig","cow","sheep","chicken"][Math.floor(Math.random()*4)]),this.night&&this.playerTargetable()&&i<10){const o=["zombie","skeleton","creeper","spider"];this.spawn(o[i%o.length]),i<4&&this.spawn(o[(i+1)%o.length])}}for(const i of this.entities)this.updateEntity(i,t);this.updateProjectiles(t),this.entities=this.entities.filter(i=>!i.dead&&i.position.y>-8&&gi(i.position,this.player.position)<96)}}updateEntity(t,e){if(t.dead)return;t.age+=e,t.hurtTime=Math.max(0,t.hurtTime-e),t.attackTime=Math.max(0,t.attackTime-e),t.fleeTime=Math.max(0,t.fleeTime-e),t.decisionTime-=e,t.wanderTime=Math.max(0,t.wanderTime-e);const n=t.position,i=this.player.position;t.pursuing=t.hostile&&this.playerTargetable();const r=i.x-n.x,o=i.z-n.z,a=Math.hypot(r,o),l={x:n.x,y:n.y+t.height*.8,z:n.z},c={x:i.x,y:i.y+1,z:i.z},h=t.pursuing&&a<28&&Math.abs(i.y-n.y)<12,d=h&&this.visible(l,c);let u=0;if(t.fleeTime>0){const p=t.fleeFrom??i;t.yaw=Math.atan2(n.x-p.x,n.z-p.z),u=t.speed*1.8}else if(h){if(t.yaw=Math.atan2(r,o),u=t.speed,t.type==="skeleton"&&d&&a<10){if(u=a<4?-t.speed*.7:0,t.attackTime===0){t.attackTime=2.4;const p=a/14;this.launch(l,{x:r,y:c.y-l.y+.5*5*p*p,z:o},{owner:t.key,damage:3,speed:14}),this.onEffect?.("shoot",{...n,type:t.type})}}else if(t.type==="creeper")if(d&&a<2.8&&Math.abs(i.y-n.y)<2){if(t.fuse===0&&this.onEffect?.("fuse",{...n}),t.fuse+=e,u=0,t.fuse>=1.65){this.explode(t);return}}else t.fuse=Math.max(0,t.fuse-e*2);else d&&a<t.radius+.85&&Math.abs(i.y-n.y)<1.5&&t.attackTime===0&&(t.attackTime=1.1,this.survival?.damage(t.damage,t.type)&&this.onEffect?.("attack",{...n,type:t.type}));if(u>0&&a>1.5){const p=t.yaw;let f=1/0,M=p;for(const b of[0,.55,-.55,1.1,-1.1,1.65,-1.65]){const S=p+b,D={x:n.x+Math.sin(S)*.8,y:n.y,z:n.z+Math.cos(S)*.8},T={...D,y:D.y+1.01};if(this.collides(t,D)&&this.collides(t,T))continue;const A=Math.hypot(i.x-D.x,i.z-D.z)+Math.abs(b)*.08;A<f&&(f=A,M=S)}t.yaw=M}}else t.fuse=Math.max(0,t.fuse-e*2),t.decisionTime<=0&&(t.decisionTime=2+Math.random()*4,t.yaw=Math.random()*Math.PI*2,t.wanderTime=.7+Math.random()*2),t.wanderTime>0&&(u=t.speed*.45);if(t.burning=!1,["zombie","skeleton"].includes(t.type)&&!this.night&&this.mode!=="creative"){const p=this.world.getBlock(n.x,n.y+.2,n.z)===10,f=this.world.getSurfaceY(n.x,n.z)>n.y+t.height;!p&&!f?(t.burning=!0,t.burnTime+=e,t.burnTime>=1&&(t.burnTime=0,this.hurt(t,2))):t.burnTime=0}t.moving=Math.abs(u)>.1,t.moving&&(t.walkTime+=e*Math.abs(u)*5),t.hurtTime>.12?(t.velocity.x*=Math.exp(-e*5),t.velocity.z*=Math.exp(-e*5)):(t.velocity.x=Math.sin(t.yaw)*u,t.velocity.z=Math.cos(t.yaw)*u);const g=Math.ceil(e/.02),_=e/g;for(let p=0;p<g;p++){const f=this.world.getBlock(n.x,n.y+.3,n.z)===10;t.velocity.y=f?Math.min(2,t.velocity.y+_*8):Math.max(-20,t.velocity.y-_*20),this.moveAxis(t,"x",t.velocity.x*_),this.moveAxis(t,"z",t.velocity.z*_),t.grounded=!1,this.moveAxis(t,"y",t.velocity.y*_)}}getTarget(t,e,n=4.5,i=1/0){const r=Math.hypot(e.x,e.y,e.z);if(!Number.isFinite(r)||r<1e-6)return null;const o={x:e.x/r,y:e.y/r,z:e.z/r};let a=Math.min(n,i),l=null;for(const c of this.entities){if(c.dead)continue;const h=c.position,d=c.radius+.06,u=Cc(t,o,{x:h.x-d,y:h.y,z:h.z-d},{x:h.x+d,y:h.y+c.height,z:h.z+d},a);u!==null&&u<a&&(a=u,l=c)}return l?{entity:l,distance:a}:null}attack(t,e=1){const n=t?.entity??t;if(!this.playerAlive()||this.attackCooldown>0||!this.entities.includes(n)||n.dead)return!1;const i=this.player.position;return!Number.isFinite(e)||e<=0||gi(n.position,i)>5.5||!this.visible({...i,y:i.y+1.62},{...n.position,y:n.position.y+n.height*.6})?!1:(this.attackCooldown=.45,this.survival?.exhaust(.15),this.hurt(n,e,i),this.onEffect?.("hit",{...n.position,type:n.type}),!0)}hurt(t,e,n=null,i=!0){if(!t||t.dead||!Number.isFinite(e)||e<=0)return!1;if(t.health=Math.max(0,t.health-e),t.hurtTime=.35,t.hostile||(t.fleeTime=4,n&&(t.fleeFrom={...n})),n){const r=t.position.x-n.x,o=t.position.z-n.z,a=Math.max(.01,Math.hypot(r,o));t.velocity.x=r/a*4,t.velocity.z=o/a*4,t.velocity.y=3}return t.health<=0&&(t.dead=!0,i&&this.dropLoot(t),this.onEffect?.("creature-death",{...t.position,type:t.type})),!0}dropLoot(t){const e={zombie:[[118,1]],skeleton:[[117,1],[114,2]],creeper:[[119,1]],spider:[[110,2]],pig:[[106,2]],cow:[[106,2],[112,1]],sheep:[[106,1],[113,1]],chicken:[[106,1],[111,2]]}[t.type]??[];for(const[n,i]of e)this.registry.get(n)&&this.drops?.spawn(n,{...t.position,y:t.position.y+.5},i)}explode(t){t.dead=!0;const e={...t.position,y:t.position.y+.8};if(this.playerTargetable()){const n={...this.player.position,y:this.player.position.y+.8},i=gi(e,n);i<5&&this.visible(e,n)&&this.survival?.damage(Math.max(1,14*(1-i/5)),"explosion")}for(const n of this.entities){if(n===t||n.dead)continue;const i=gi(e,{...n.position,y:n.position.y+.7});i<4&&this.visible(e,{...n.position,y:n.position.y+.7})&&this.hurt(n,Math.max(1,14*(1-i/4)),e)}for(let n=-2;n<=2;n++)for(let i=-2;i<=2;i++)for(let r=-2;r<=2;r++){if(n*n+i*i+r*r>5)continue;const o=Math.floor(e.x)+n,a=Math.floor(e.y)+i,l=Math.floor(e.z)+r,c=this.world.getBlock(o,a,l);if(![0,10,11,27,28].includes(c)&&this.world.setBlock(o,a,l,0)&&Math.random()<.3){const h=this.registry.get(c)?.drop,d=h===void 0?c:h;typeof d=="number"&&this.drops?.spawn(d,{x:o+.5,y:a+.5,z:l+.5})}}this.onEffect?.("explode",e)}shoot(t,e,n=6){if(!this.playerAlive()||this.attackCooldown>0)return!1;const i=typeof n=="object"?n:{damage:n};return this.launch(t,e,{...i,owner:"player"})?(this.attackCooldown=.6,this.survival?.exhaust(.1),this.onEffect?.("shoot",t),!0):!1}launch(t,e,{damage:n=6,speed:i=18,owner:r="player"}={}){const o=Math.hypot(e.x,e.y,e.z);return!Number.isFinite(o)||o<1e-6||!Number.isFinite(n)||n<=0||!Number.isFinite(i)||i<=0||i>80||!["x","y","z"].every(a=>Number.isFinite(t[a]))?!1:(this.projectiles.length>=Bg&&this.projectiles.shift(),this.projectiles.push({key:this.nextProjectileKey++,owner:r,damage:n,position:{...t},velocity:{x:e.x/o*i,y:e.y/o*i,z:e.z/o*i},age:0,stuck:!1}),!0)}updateProjectiles(t){!Number.isFinite(t)||t<=0||(this.projectiles=this.projectiles.filter(e=>{if(e.age+=t,e.age>(e.stuck?3:7))return!1;if(e.stuck)return!0;const n=Math.max(1,Math.ceil(Math.hypot(e.velocity.x,e.velocity.y,e.velocity.z)*t/.15)),i=t/n;for(let r=0;r<n;r++){const o={...e.position},a=Math.hypot(e.velocity.x,e.velocity.y,e.velocity.z)*i,l=Ho(this.world,o,e.velocity,a),c=l?.distance??a;if(e.owner==="player"){const h=this.getTarget(o,e.velocity,a,c);if(h)return this.hurt(h.entity,e.damage,o),this.onEffect?.("hit",h.entity.position),!1}else if(this.playerTargetable()){const h=Math.hypot(e.velocity.x,e.velocity.y,e.velocity.z),d=Object.fromEntries(["x","y","z"].map(g=>[g,e.velocity[g]/h])),u=this.player.position,m=Cc(o,d,{x:u.x-.32,y:u.y,z:u.z-.32},{x:u.x+.32,y:u.y+1.8,z:u.z+.32},c);if(m!==null&&m<c)return this.survival?.damage(e.damage,"arrow"),!1}if(l){const h=Math.hypot(e.velocity.x,e.velocity.y,e.velocity.z);for(const d of["x","y","z"])e.position[d]+=e.velocity[d]/h*Math.max(0,l.distance-.02);return e.stuck=!0,e.age=0,!0}for(const h of["x","y","z"])e.position[h]+=e.velocity[h]*i;e.velocity.y-=5*i}return!0}))}snapshot(){return this.entities.filter(t=>!t.dead).map(({type:t,position:e,health:n,yaw:i,age:r})=>({type:t,position:{...e},health:n,yaw:i,age:r}))}restore(t){if(this.entities=[],this.projectiles=[],this.initialized=Array.isArray(t),!!Array.isArray(t))for(const e of t.slice(0,Pa)){if(!e||!Hr[e.type]||!e.position||!Number.isFinite(e.health)||e.health<=0||gi(e.position,this.player.position)>=96)continue;const n=this.spawn(e.type,e.position);n&&(n.health=Hg(e.health,1,n.maxHealth),n.yaw=Number.isFinite(e.yaw)?e.yaw:0,n.age=Number.isFinite(e.age)?Math.max(0,e.age):0)}}}const Gg=Pa,Ps=s=>s!==null&&typeof s=="object"&&!Array.isArray(s)&&(Object.getPrototypeOf(s)===Object.prototype||Object.getPrototypeOf(s)===null),Wg=s=>/^(?:[1-9]\d{0,4})$/.test(s)&&Number(s)<=65535,Vr=(s,t)=>Ps(s)&&["x","y","z"].every(e=>Number.isInteger(s[e]))&&s.x>=t.minX&&s.x<=t.maxX&&s.z>=t.minZ&&s.z<=t.maxZ&&s.y>0&&s.y<t.height;function Uh(s,t={minX:-48,maxX:47,minZ:-48,maxZ:47,height:40}){if(!Ps(s)||!Ps(s.chests)||Object.keys(s.chests).length>512)return null;const e={};let n=0;for(const[r,o]of Object.entries(s.chests)){if(!/^-?\d+,-?\d+,-?\d+$/.test(r)||!Ps(o))return null;const[a,l,c]=r.split(",").map(Number);if(!Vr({x:a,y:l,z:c},t)||r!==`${a},${l},${c}`)return null;const h=Object.entries(o);if(n+=h.length,h.length>512||n>12e3||!h.every(([d,u])=>Wg(d)&&Number.isSafeInteger(u)&&u>=0))return null;e[r]=Object.fromEntries(h)}let i=null;if(s.spawnPoint!==null){const r=s.spawnPoint;if(!Ps(r)||!["x","y","z"].every(o=>Number.isFinite(r[o]))||!Vr(r.bed,t)||r.x<t.minX||r.x>t.maxX+1||r.z<t.minZ||r.z>t.maxZ+1||r.y<1||r.y>=t.height||Math.abs(r.x-r.bed.x-.5)+Math.abs(r.z-r.bed.z-.5)>1.01||Math.abs(r.y-r.bed.y)>.01)return null;i={x:r.x,y:r.y,z:r.z,bed:{x:r.bed.x,y:r.bed.y,z:r.bed.z}}}return{chests:e,spawnPoint:i}}class Xg{constructor({world:t,registry:e,drops:n}){Object.assign(this,{world:t,registry:e,drops:n}),this.chests={},this.spawnPoint=null}key(t){return`${t.x},${t.y},${t.z}`}chest(t){return!Vr(t,this.world)||this.world.getBlock(t.x,t.y,t.z)!==30?null:this.chests[this.key(t)]??={}}transfer(t,e,n,i){const r=this.chest(t);if(!r||!this.registry.get(n))return!1;const o=i==="store"?e.inventory:r,a=i==="store"?r:e.inventory,l=o[n]||0;return l<=0||!Number.isSafeInteger(l+(a[n]||0))?!1:(a[n]=(a[n]||0)+l,delete o[n],!0)}breakBlock({x:t,y:e,z:n,id:i}){if(i===30){const r=this.key({x:t,y:e,z:n});for(const[o,a]of Object.entries(this.chests[r]||{}))this.drops.spawn(Number(o),{x:t+.5,y:e+.5,z:n+.5},a);delete this.chests[r]}i===29&&this.spawnPoint?.bed?.x===t&&this.spawnPoint?.bed?.y===e&&this.spawnPoint?.bed?.z===n&&(this.spawnPoint=null)}safe(t){const{x:e,y:n,z:i}=t;return this.world.isSolid(e,n-.1,i)&&!this.world.isSolid(e,n,i)&&!this.world.isSolid(e,n+1,i)&&![10,28].includes(this.world.getBlock(e,n,i))}setSpawn(t){if(!Vr(t,this.world)||this.world.getBlock(t.x,t.y,t.z)!==29)return!1;for(const[e,n]of[[1,0],[-1,0],[0,1],[0,-1]]){const i={x:t.x+e+.5,y:t.y,z:t.z+n+.5};if(this.safe(i))return this.spawnPoint={...i,bed:{x:t.x,y:t.y,z:t.z}},!0}return!1}getSpawn(){const t=this.world.ensureSpawnArea??this.world.updateStreaming;if(this.spawnPoint){t?.call(this.world,this.spawnPoint);const{bed:e}=this.spawnPoint;if(this.world.getBlock(e.x,e.y,e.z)===29&&this.safe(this.spawnPoint)){const{x:n,y:i,z:r}=this.spawnPoint;return{x:n,y:i,z:r}}}return t?.call(this.world,{x:12,z:22}),this.world.getSpawn()}snapshot(){return{chests:Object.fromEntries(Object.entries(this.chests).map(([t,e])=>[t,{...e}])),spawnPoint:this.spawnPoint?{...this.spawnPoint,bed:{...this.spawnPoint.bed}}:null}}restore(t){const e=Uh(t,this.world);return this.chests=e?.chests??{},this.spawnPoint=e?.spawnPoint??null,!!e}}const Nh=9216*39,xn=s=>s!==null&&typeof s=="object"&&!Array.isArray(s)&&(Object.getPrototypeOf(s)===Object.prototype||Object.getPrototypeOf(s)===null),bn=(s,t,e)=>Number.isFinite(s)&&s>=t&&s<=e,kh=s=>Number.isInteger(s)&&s>0&&s<=65535,Fh=s=>/^(?:[1-9]\d{0,4})$/.test(s)&&kh(Number(s)),Oh=s=>({x:s.x,y:s.y,z:s.z}),zh=(s,t,e,n)=>xn(s)&&bn(s.x,-t,t)&&bn(s.z,-t,t)&&bn(s.y,e,n),Bh=(s,t,e)=>zh(s,t,1,e-1)&&["x","y","z"].every(n=>Number.isInteger(s[n]))&&s.x<t&&s.z<t,qg=s=>xn(s)&&Object.keys(s).length<=512&&Object.entries(s).every(([t,e])=>Fh(t)&&Number.isSafeInteger(e)&&e>=0);function $g(s,t=48,e=40){return!Array.isArray(s)||s.length>128?!1:s.every(n=>n&&Number.isInteger(n.id)&&n.id>0&&n.id<=65535&&![10,11].includes(n.id)&&Number.isInteger(n.count)&&n.count>=1&&n.count<=64&&Number.isFinite(n.age)&&n.age>=0&&n.age<300&&Number.isFinite(n.phase)&&n.position&&n.velocity&&["x","y","z"].every(i=>Number.isFinite(n.position[i])&&Number.isFinite(n.velocity[i])&&Math.abs(n.velocity[i])<=18)&&Math.abs(n.position.x)<=t&&Math.abs(n.position.z)<=t&&n.position.y>=0&&n.position.y<=e+40)}function Yg(s){if(!xn(s)||!["health","hunger","saturation","armor"].every(h=>bn(s[h],0,20))||s.saturation>s.hunger||!bn(s.air,0,10)||!bn(s.exhaustion,0,4)||s.exhaustion===4||s.armorId!==null&&!kh(s.armorId)||s.armorId===null&&s.armor!==0||typeof s.dead!="boolean"||s.dead!==(s.health===0)||typeof s.lastCause!="string"||s.lastCause.length>40)return null;const{health:t,hunger:e,saturation:n,armor:i,armorId:r,air:o,exhaustion:a,dead:l,lastCause:c}=s;return{health:t,hunger:e,saturation:n,armor:i,armorId:r,air:o,exhaustion:a,dead:l,lastCause:c}}function jg(s,t,e){if(!xn(s)||!xn(s.durability)||Object.keys(s.durability).length>512||!Object.entries(s.durability).every(([o,a])=>Fh(o)&&bn(a,Number.MIN_VALUE,1e6))||!Array.isArray(s.furnaceJobs)||s.furnaceJobs.length>32)return null;const n=new Set,i=new Set,r=[];for(const o of s.furnaceJobs){if(!xn(o))return null;const a=Rr.find(h=>h.id===o.recipeId),l=o.input?.count;if(!a||!xn(o.input)||!xn(o.output)||!Number.isSafeInteger(o.key)||o.key<1||i.has(o.key)||!Number.isInteger(l)||l<1||l>8||o.input.id!==a.input||o.output.id!==a.output||o.output.count!==l||o.duration!==a.seconds*l||!bn(o.remaining,0,o.duration)||!Bh(o.position,t,e))return null;const c=`${o.position.x},${o.position.y},${o.position.z}`;if(n.has(c))return null;n.add(c),i.add(o.key),r.push({key:o.key,recipeId:o.recipeId,input:{id:o.input.id,count:l},output:{id:o.output.id,count:l},remaining:o.remaining,duration:o.duration,position:Oh(o.position)})}return{durability:{...s.durability},furnaceJobs:r}}function Kg(s,t,e){if(!Array.isArray(s)||s.length>Gg)return null;const n=[];for(const i of s){if(!xn(i)||typeof i.type!="string"||!Object.hasOwn(Hr,i.type)||!zh(i.position,t,-8,e+40)||!bn(i.health,Number.MIN_VALUE,Hr[i.type].health)||!Number.isFinite(i.yaw)||!bn(i.age,0,Number.MAX_SAFE_INTEGER))return null;n.push({type:i.type,position:Oh(i.position),health:i.health,yaw:i.yaw,age:i.age})}return n}function Zg(s,t,e,n){if(!Array.isArray(s)||s.length>Nh||s.length>t.length)return null;const i=new Map(t.map(([a,l,c,h])=>[`${a},${l},${c}`,h])),r=new Set,o=[];for(const a of s){if(!Array.isArray(a)||a.length!==4||!a.every(Number.isInteger))return null;const[l,c,h,d]=a,u=`${l},${c},${h}`;if(!Bh({x:l,y:c,z:h},e,n)||d<1||d>7||i.get(u)!==10||r.has(u))return null;r.add(u),o.push([...a])}return o}function Rc(s){if(!xn(s)||![1,2].includes(s.version)||!["string","number"].includes(typeof s.seed)||String(s.seed).length>128)return null;const t=s.generationVersion??(s.version===1?1:2);if(![1,2,3].includes(t))return null;const e=t===1?48:t===2?$c:Yc,n=t===1?40:qc;if(typeof s.seed=="number"&&!Number.isFinite(s.seed)||!Array.isArray(s.edits)||s.edits.length>Nh||!s.edits.every(l=>Array.isArray(l)&&l.length===4&&l.every(Number.isInteger)&&l[0]>=-e&&l[0]<e&&l[1]>0&&l[1]<n&&l[2]>=-e&&l[2]<e&&l[3]>=0&&l[3]<=65535))return null;const i=s.player;if(!i||!["x","y","z","yaw","pitch"].every(l=>Number.isFinite(i[l]))||Math.abs(i.x)>e||Math.abs(i.z)>e||i.y<-10||i.y>n+88||Math.abs(i.pitch)>Math.PI/2+.01||!Number.isInteger(s.selected)||s.selected<0||s.selected>8||!["creative","survival"].includes(s.mode)||!Number.isFinite(s.time)||s.time<0||s.inventory!==void 0&&!qg(s.inventory)||s.hotbar!==void 0&&(!Array.isArray(s.hotbar)||s.hotbar.length!==9||!s.hotbar.every(l=>Number.isInteger(l)&&l>0&&l<=65535))||s.drops!==void 0&&!$g(s.drops,e,n))return null;const r={},o={minX:-e,maxX:e-1,minZ:-e,maxZ:e-1,height:n},a={survival:l=>Yg(l),progression:l=>jg(l,e,n),creatures:l=>Kg(l,e,n),objects:l=>Uh(l,o),waterFlow:l=>Zg(l,s.edits,e,n)};for(const[l,c]of Object.entries(a)){if(s[l]===void 0)continue;const h=c(s[l]);if(h===null)return null;r[l]=h}return{version:s.version,seed:s.seed,edits:s.edits.map(l=>[...l]),player:{x:i.x,y:i.y,z:i.z,yaw:i.yaw,pitch:i.pitch},selected:s.selected,mode:s.mode,time:s.time,...s.generationVersion===void 0?{}:{generationVersion:t},...r,...s.inventory===void 0?{}:{inventory:{...s.inventory}},...s.hotbar===void 0?{}:{hotbar:[...s.hotbar]},...s.drops===void 0?{}:{drops:s.drops.map(({id:l,count:c,position:h,velocity:d,age:u,phase:m})=>({id:l,count:c,position:{x:h.x,y:h.y,z:h.z},velocity:{x:d.x,y:d.y,z:d.z},age:u,phase:m}))}}}class Jg{constructor(t,e="blocklands:save:v1"){this.key=e,this.lastError=null;try{this.storage=t===void 0?globalThis.localStorage:t}catch{this.storage=null}}save(t){try{const e=Rc(t);if(!e)throw new Error("Invalid save data");if(!this.storage)throw new Error("Browser storage is unavailable");return this.storage.setItem(this.key,JSON.stringify(e)),this.lastError=null,!0}catch(e){return this.lastError=e.message,!1}}load(){try{if(!this.storage)throw new Error("Browser storage is unavailable");const t=this.storage.getItem(this.key);if(t===null)return this.lastError=null,null;const e=Rc(JSON.parse(t));if(!e)throw new Error("Save data is damaged or uses an unsupported version");return this.lastError=null,e}catch(t){return this.lastError=t.message,null}}clear(){try{if(!this.storage)throw new Error("Browser storage is unavailable");return this.storage.removeItem(this.key),this.lastError=null,!0}catch(t){return this.lastError=t.message,!1}}}const mn=.125,$n=1e-4,Uo=.65,Pc=300,No=128,_i=64;class Hh{constructor({world:t,player:e,registry:n,onPickup:i}){Object.assign(this,{world:t,player:e,registry:n,onPickup:i}),this.items=[],this.nextKey=1,this.mergeElapsed=0}validId(t){return Number.isInteger(t)&&![0,10,11,28].includes(t)&&!!this.registry.get(t)}spawn(t,e,n=1){if(!this.validId(t)||!this.validPosition(e)||!Number.isInteger(n)||n<=0)return null;let i=null,r=Math.min(n,No*_i);for(;r>0;){const o=Math.min(_i,r);if(this.items.length>=No){const c=this.items.find(h=>h.id===t&&h.count+o<=_i&&this.distance(h.position,e)<.7&&this.clearPath(h.position,e));if(c){c.count+=o,c.age=0,i??=c,r-=o;continue}this.items.splice(this.items.reduce((h,d,u,m)=>d.age>m[h].age?u:h,0),1)}const a=Math.random()*Math.PI*2,l={key:this.nextKey++,id:t,count:o,position:{...e},velocity:{x:Math.cos(a)*.8,y:2.4+Math.random()*.5,z:Math.sin(a)*.8},age:0,grounded:!1,phase:Math.random()*Math.PI*2};this.items.push(l),i??=l,r-=o}return i}validPosition(t){return!t||!["x","y","z"].every(e=>Number.isFinite(t[e]))?!1:t.x>=(this.world.minX??-48)&&t.x<=(this.world.maxX??47)+1&&t.z>=(this.world.minZ??-48)&&t.z<=(this.world.maxZ??47)+1&&t.y>=0&&t.y<=(this.world.height??40)+40}distance(t,e){return Math.hypot(t.x-e.x,t.y-e.y,t.z-e.z)}collides(t){for(let e=Math.floor(t.x-mn+$n);e<=Math.floor(t.x+mn-$n);e++)for(let n=Math.floor(t.y-mn+$n);n<=Math.floor(t.y+mn-$n);n++)for(let i=Math.floor(t.z-mn+$n);i<=Math.floor(t.z+mn-$n);i++)if(this.world.isSolid(e,n,i))return!0;return!1}clearPath(t,e){const n=Math.max(1,Math.ceil(this.distance(t,e)/.15));for(let i=1;i<=n;i++){const r=i/n;if(this.world.isSolid(Math.floor(t.x+(e.x-t.x)*r),Math.floor(t.y+(e.y-t.y)*r),Math.floor(t.z+(e.z-t.z)*r)))return!1}return!0}moveAxis(t,e,n){const i=Math.max(1,Math.ceil(Math.abs(n)/.1)),r=n/i;for(let o=0;o<i;o++){const a=t.position[e];if(t.position[e]+=r,!this.collides(t.position))continue;let l=a,c=t.position[e];for(let d=0;d<10;d++)t.position[e]=(l+c)/2,this.collides(t.position)?c=t.position[e]:l=t.position[e];t.position[e]=l;const h=t.velocity[e];t.velocity[e]=e==="y"&&h<-1.5?-h*.22:0,e==="y"&&r<0&&(t.grounded=t.velocity.y===0);break}}escapeSolid(t){if(!this.collides(t.position))return!0;const e=t.position,n=[];for(const r of["x","y","z"])n.push({...e,[r]:Math.floor(e[r])-mn-$n}),n.push({...e,[r]:Math.floor(e[r])+1+mn+$n});n.sort((r,o)=>this.distance(e,r)-this.distance(e,o));const i=n.find(r=>this.validPosition(r)&&!this.collides(r));return i?(Object.assign(t.position,i),!0):!1}update(t){if(!Number.isFinite(t)||t<=0)return;t=Math.min(t,.1);const e=Math.max(1,Math.ceil(t/.0125)),n=t/e,i=[];this.items=this.items.filter(r=>{if(this.world.isLoaded?.(r.position.x,r.position.z)===!1)return!0;if(r.age+=t,r.age>=Pc||!this.validPosition(r.position))return!1;if(!this.escapeSolid(r))return!0;for(let o=0;o<e;o++){const a=this.player.position,l={x:a.x,y:Math.max(a.y+.2,Math.min(a.y+1.4,r.position.y)),z:a.z},c=this.distance(r.position,l),h=r.age>=Uo&&c<1.65&&this.clearPath(r.position,l);if(h&&c<.55)return i.push({id:r.id,count:r.count,position:{...r.position}}),!1;if(h){const m={x:a.x,y:a.y+.65,z:a.z},g=Math.max(.01,this.distance(r.position,m)),_=Math.min(1,n*12);for(const p of["x","y","z"]){const f=(m[p]-r.position[p])/g*4.5;r.velocity[p]+=(f-r.velocity[p])*_}}r.velocity.y=Math.max(-18,r.velocity.y-(h?1.5:16)*n);const d=Math.exp(-(r.grounded?8:.25)*n);r.velocity.x*=d,r.velocity.z*=d,r.grounded=!1,this.moveAxis(r,"x",r.velocity.x*n),this.moveAxis(r,"z",r.velocity.z*n),this.moveAxis(r,"y",r.velocity.y*n);for(const m of["x","z"]){const g=(m==="x"?this.world.minX:this.world.minZ)??-48,_=((m==="x"?this.world.maxX:this.world.maxZ)??47)+1,p=Math.max(g+mn,Math.min(_-mn,r.position[m]));p!==r.position[m]&&(r.velocity[m]*=-.2),r.position[m]=p}const u=(this.world.height??40)+40;r.position.y>u&&(r.position.y=u,r.velocity.y=0)}return!0});for(const r of i)this.onPickup?.(r);this.mergeElapsed+=t,this.mergeElapsed>=.25&&(this.mergeElapsed=0,this.merge())}merge(){for(let t=0;t<this.items.length;t++){const e=this.items[t];if(!(!e.count||e.age<Uo||e.count>=_i))for(let n=t+1;n<this.items.length;n++){const i=this.items[n];if(!i.count||i.id!==e.id||i.age<Uo||this.distance(e.position,i.position)>=.7||!this.clearPath(e.position,i.position))continue;const r=Math.min(_i-e.count,i.count);if(e.count+=r,i.count-=r,e.age=Math.min(e.age,i.age),e.count>=_i)break}}this.items=this.items.filter(t=>t.count>0)}snapshot(){return this.items.map(({id:t,count:e,position:n,velocity:i,age:r,phase:o})=>({id:t,count:e,position:{...n},velocity:{...i},age:r,phase:o}))}restore(t){if(this.items=[],!!Array.isArray(t))for(const e of t.slice(0,No)){if(!e||!this.validId(e.id)||!this.validPosition(e.position)||!Number.isInteger(e.count)||e.count<1||e.count>_i||!Number.isFinite(e.age)||e.age<0||e.age>=Pc)continue;const n=this.spawn(e.id,e.position,e.count);n.age=e.age,n.phase=Number.isFinite(e.phase)?e.phase%(Math.PI*2):0;for(const i of["x","y","z"])n.velocity[i]=Number.isFinite(e.velocity?.[i])?Math.max(-18,Math.min(18,e.velocity[i])):0}}}const Ic=[1,2,3,4,7,8,9,6,13];class Qg{constructor({world:t,player:e,registry:n,events:i,drops:r,survival:o,onEffect:a,onMessage:l}){Object.assign(this,{world:t,player:e,registry:n,events:i,survival:o,onEffect:a,onMessage:l}),this.mode="creative",this.inventory={},this.durability={},this.ownsDrops=!r,this.drops=r??new Hh({world:t,player:e,registry:n,onPickup:c=>{this.collectItem(c.id,c.count),this.onEffect?.("pickup",c)}}),this.hotbar=[...Ic],this.selected=0,this.progress=0,this.miningKey="",this.placeCooldown=0,this.mineCooldown=0,this.messageCooldown=0,this.crafting=new zg(this)}get selectedId(){return this.hotbar[this.selected]}count(t){return this.inventory[t]||0}get furnaceJobs(){return this.crafting.jobs}addItem(t,e=1){const n=this.registry.get(t);return!n||!Number.isSafeInteger(e)||e<1?!1:(!this.count(t)&&n.maxDurability&&(this.durability[t]=n.maxDurability),this.inventory[t]=this.count(t)+e,!0)}hotbarItem(t){return Number.isInteger(t)&&![0,10,11,28].includes(t)&&!!this.registry.get(t)}normalizeHotbar(){const t=new Set,e=Array(9),n=[this.selected,...Array.from({length:9},(r,o)=>o).filter(r=>r!==this.selected)];for(const r of n){const o=this.hotbar[r];this.hotbarItem(o)&&!t.has(o)&&(e[r]=o,t.add(o))}const i=[...Object.keys(this.inventory).map(Number).filter(r=>this.count(r)>0),...Ic,...this.registry.all().map(r=>r.id)];for(let r=0;r<9;r++)if(e[r]===void 0){const o=i.find(a=>this.hotbarItem(a)&&!t.has(a));e[r]=o,t.add(o)}return this.hotbar=e,e}assignHotbar(t,e=this.selected){if(!this.hotbarItem(t)||!Number.isInteger(e)||e<0||e>=9)return!1;this.normalizeHotbar();const n=this.hotbar[e],i=this.hotbar.indexOf(t);return i>=0&&i!==e&&(this.hotbar[i]=n),this.hotbar[e]=t,(e===this.selected||i===this.selected)&&this.resetMining(),!0}collectItem(t,e=1){if(!this.addItem(t,e))return!1;if(this.normalizeHotbar(),!this.hotbar.includes(t)){const n=this.hotbar.findIndex(i=>this.count(i)===0);n>=0&&this.assignHotbar(t,n)}return!0}heldTool(){const t=this.registry.get(this.selectedId);return t?.kind==="tool"&&(this.mode==="creative"||this.count(t.id)>0)?t:null}canHarvest(t){const e=this.registry.get(t);if(!e||e.kind!=="block")return!1;if(this.mode==="creative"||!e.requiredTier)return!0;const n=this.heldTool();return!!n&&n.toolType===e.tool&&n.tier>=e.requiredTier}miningDuration(t){if(this.mode==="creative")return .18;const e=this.registry.get(t),n=this.heldTool(),i=n&&n.toolType===e?.tool?n.speed:1;return Math.max(.15,(e?.hardness??1)*2.5*(this.canHarvest(t)?1:4)/i)}damageTool(t=1){const e=this.heldTool();if(!e||this.mode==="creative"||!Number.isFinite(t)||t<=0)return!1;const n=(this.durability[e.id]??e.maxDurability)-t;return n>0?this.durability[e.id]=n:(this.inventory[e.id]=Math.max(0,this.count(e.id)-1),this.count(e.id)?this.durability[e.id]=e.maxDurability:delete this.durability[e.id],this.onMessage?.(`${e.name}已损坏`),this.onEffect?.("tool-break")),!0}attackDamage(){return this.heldTool()?.damage??1}useSelected(){const t=this.registry.get(this.selectedId);if(!t||!this.survival||this.mode!=="creative"&&this.count(t.id)<1)return!1;if(t.kind==="food")return this.survival.eat(t.food,t.saturation)?(this.mode!=="creative"&&(this.inventory[t.id]=this.count(t.id)-1),this.onEffect?.("eat"),this.onMessage?.(`吃下${t.name}`),!0):(this.tell("你现在还不饿"),!1);if(t.kind==="armor"){const e=this.survival.equipArmor({id:t.id,armor:t.armor});return e===!1?!1:(this.mode!=="creative"&&(this.inventory[t.id]=this.count(t.id)-1,e!=null&&this.addItem(e)),this.onEffect?.("equip"),this.onMessage?.(`已装备${t.name}`),!0)}return!1}recipeStatuses(){return this.crafting.statuses()}smeltingStatuses(){return this.crafting.smeltingStatuses()}craft(t){return this.crafting.craft(t)}smelt(t,e){return this.crafting.smelt(t,e)}collectSmelt(t){return this.crafting.collect(t)}snapshotProgression(){return{durability:{...this.durability},furnaceJobs:this.crafting.snapshot()}}restoreProgression(t){this.durability={};for(const[e,n]of Object.entries(t?.durability??{})){const i=this.registry.get(Number(e));i?.maxDurability&&this.count(e)>0&&Number.isFinite(n)&&n>0&&n<=i.maxDurability&&(this.durability[e]=n)}this.crafting.restore(t?.furnaceJobs)}select(t,e=!1){this.selected=((e?this.selected+t:t)%9+9)%9,this.resetMining()}resetMining(){this.progress=0,this.miningKey=""}reset(){this.resetMining(),this.placeCooldown=this.mineCooldown=0}tell(t){this.messageCooldown>0||(this.messageCooldown=1.2,this.onMessage?.(t))}update(t,e,n){if(!(!Number.isFinite(t)||t<=0)){if(this.ownsDrops&&this.drops.update(t),this.crafting.update(t),this.placeCooldown=Math.max(0,this.placeCooldown-t),this.mineCooldown=Math.max(0,this.mineCooldown-t),this.messageCooldown=Math.max(0,this.messageCooldown-t),e.mine&&n&&n.id!==11&&n.id!==28&&this.mineCooldown===0){const i=`${n.x},${n.y},${n.z}`;i!==this.miningKey&&(this.progress=0,this.miningKey=i),this.progress+=t/this.miningDuration(n.id),this.canHarvest(n.id)||this.tell(`需要${["","木","石","铁","钻石"][this.registry.get(n.id)?.requiredTier]||"合适的"}镐才能获得掉落物`),this.progress>=1&&this.breakBlock(n)}else this.resetMining();e.place&&this.placeCooldown===0&&(this.placeCooldown=.22,this.registry.get(this.selectedId)?.placeable?n&&this.placeBlock(n):this.useSelected())}}breakBlock(t){const e=this.world.getBlock(t.x,t.y,t.z),n=this.registry.get(e);if(e===0||e===10||e===11||e===28||!n||n.kind!=="block")return this.resetMining(),!1;const i=this.canHarvest(e);if(!this.world.setBlock(t.x,t.y,t.z,0))return!1;if(e===16&&this.crafting.breakFurnace(t),this.mode!=="creative"&&i){const r={x:t.x+.5,y:t.y+.5,z:t.z+.5};let o=n.drop===void 0?e:n.drop;e===5&&Math.abs(t.x*31+t.y*17+t.z*13)%4===0&&(o=105),e===34&&Math.abs(t.x*31+t.y*17+t.z*13)%8===0&&(o=116),o!==null&&this.drops.spawn(o,r,n.dropCount??1)}return this.damageTool(this.heldTool()?.toolType==="sword"?2:1),this.events.emit("block:break",{x:t.x,y:t.y,z:t.z,id:e,mode:this.mode}),this.onEffect?.("mine",{...t,id:e}),this.resetMining(),this.mineCooldown=.1,!0}placeBlock(t){const e=this.registry.get(this.selectedId);if(!e?.placeable)return this.useSelected();if(!t||!t.normal||!Math.hypot(t.normal.x,t.normal.y,t.normal.z))return!1;const n=t.x+t.normal.x,i=t.y+t.normal.y,r=t.z+t.normal.z;if(this.player.intersectsBlock(n,i,r))return this.tell("这里离你太近了，后退一点再放置"),!1;const o=this.world.getBlock(n,i,r);if(o!==0&&o!==10&&o!==28&&o!==32&&o!==33)return!1;const a=this.selectedId;return!e.placeable||e.kind!=="block"?!1:this.mode!=="creative"&&this.count(a)<1?(this.tell("材料不足，先挖掘收集方块吧"),!1):this.world.setBlock(n,i,r,a)?(this.mode!=="creative"&&(this.inventory[a]=this.count(a)-1),this.events.emit("block:place",{x:n,y:i,z:r,id:a,mode:this.mode}),this.onEffect?.(a===13?"crystal":"place",{x:n,y:i,z:r,id:a}),!0):(this.tell("已到达这个世界的建造边界"),!1)}craftPlanks(){return this.craft(this.count(4)||this.mode==="creative"?"planks":"spruce-planks")}}const Yn=(s,t,e)=>Math.max(t,Math.min(e,s));class t_{constructor({player:t,world:e,onDeath:n,onHurt:i}){Object.assign(this,{player:t,world:e,onDeath:n,onHurt:i}),this.health=20,this.hunger=20,this.saturation=5,this.armor=0,this.armorId=null,this.air=10,this.exhaustion=0,this.dead=!1,this.mode="survival",this.damageCooldown=0,this.regenElapsed=this.starveElapsed=this.drownElapsed=this.lavaElapsed=0,this.fallPeak=t.position.y,this.wasGrounded=t.grounded,this.lastCause=""}damage(t,e="attack"){if(this.dead||this.mode==="creative"||this.damageCooldown>0||!Number.isFinite(t)||t<=0)return!1;const i=["fall","drowning","starvation","void"].includes(e)?t:Math.max(.5,t*(1-Math.min(20,this.armor)*.04));return this.health=Math.max(0,this.health-i),this.damageCooldown=.65,this.lastCause=e,this.onHurt?.({amount:i,source:e,health:this.health}),this.health===0&&(this.dead=!0,this.onDeath?.({source:e})),!0}exhaust(t){if(!(this.mode==="creative"||this.dead))for(this.exhaustion+=Math.max(0,t);this.exhaustion>=4;)this.exhaustion-=4,this.saturation>0?this.saturation=Math.max(0,this.saturation-1):this.hunger=Math.max(0,this.hunger-1)}eat(t,e=t*.6){return this.dead||this.hunger>=20||!Number.isFinite(t)||t<=0?!1:(this.hunger=Math.min(20,this.hunger+t),this.saturation=Yn(this.saturation+(Number.isFinite(e)?e:0),0,this.hunger),!0)}equipArmor(t){if(!t||!Number.isInteger(t.id)||!Number.isFinite(t.armor)||t.armor<=0)return!1;const e=this.armorId;return this.armorId=t.id,this.armor=Yn(t.armor,0,20),e}update(t,{input:e={},mode:n="survival"}={}){if(!Number.isFinite(t)||t<=0)return;t=Math.min(t,.1),this.mode=n,this.damageCooldown=Math.max(0,this.damageCooldown-t);const i=this.player.position;if(n==="creative"||this.dead){this.fallPeak=i.y,this.wasGrounded=this.player.grounded,this.air=10;return}if(this.player.inWater||this.player.flying)this.fallPeak=i.y;else if(!this.player.grounded)this.fallPeak=Math.max(this.fallPeak,i.y);else{if(!this.wasGrounded){const a=Math.floor(this.fallPeak-i.y-3);a>0&&this.damage(a,"fall")}this.fallPeak=i.y}this.wasGrounded&&!this.player.grounded&&this.player.velocity.y>0&&this.exhaust(e.sprint?.8:.2),this.wasGrounded=this.player.grounded,this.player.walking&&this.exhaust(t*(e.sprint?.65:this.player.inWater?.18:.08));const r=this.world.getBlock(i.x,i.y+1.62,i.z);r===10?(this.air=Math.max(0,this.air-t),this.air===0&&(this.drownElapsed+=t,this.drownElapsed>=1&&(this.drownElapsed=0,this.damage(2,"drowning")))):(this.air=Math.min(10,this.air+t*4),this.drownElapsed=0),this.world.getBlock(i.x,i.y+.1,i.z)===28||r===28?(this.lavaElapsed-=t,this.lavaElapsed<=0&&(this.lavaElapsed=1,this.damage(4,"lava"))):this.lavaElapsed=0,i.y<-5&&this.damage(20,"void"),this.hunger>=18&&this.health<20&&!this.dead?(this.regenElapsed+=t,this.regenElapsed>=4&&(this.regenElapsed=0,this.health=Math.min(20,this.health+1),this.exhaust(3))):this.regenElapsed=0,this.hunger<=0?(this.starveElapsed+=t,this.starveElapsed>=4&&(this.starveElapsed=0,this.damage(1,"starvation"))):this.starveElapsed=0}respawn(t=null){const e=this.world.ensureSpawnArea??this.world.updateStreaming,n=t&&["x","y","z"].every(r=>Number.isFinite(t[r]))&&t.x>=(this.world.minX??-1/0)&&t.x<=(this.world.maxX??1/0)+1&&t.z>=(this.world.minZ??-1/0)&&t.z<=(this.world.maxZ??1/0)+1&&t.y>=0&&t.y<=(this.world.height??1/0)+35;n||e?.call(this.world,{x:12,z:22}),this.player.respawn(),n&&(e?.call(this.world,t),this.player._collides?.(t)?(e?.call(this.world,{x:12,z:22}),this.player.respawn()):(Object.assign(this.player.position,t),this.player.velocity.x=this.player.velocity.y=this.player.velocity.z=0));const i=this.player.position;this.player.grounded=this.world.isSolid?.(i.x,i.y-.03,i.z)??this.player.grounded,this.player.flying=this.player.inWater=this.player.walking=!1,this.health=this.hunger=20,this.saturation=5,this.air=10,this.exhaustion=0,this.dead=!1,this.damageCooldown=2,this.regenElapsed=this.starveElapsed=this.drownElapsed=this.lavaElapsed=0,this.fallPeak=this.player.position.y,this.wasGrounded=this.player.grounded,this.lastCause=""}snapshot(){return{health:this.health,hunger:this.hunger,saturation:this.saturation,armor:this.armor,armorId:this.armorId,air:this.air,exhaustion:this.exhaustion,dead:this.dead,lastCause:this.lastCause}}restore(t){return!t||!["health","hunger","saturation","armor","air","exhaustion"].every(e=>Number.isFinite(t[e]))?!1:(this.health=Yn(t.health,0,20),this.hunger=Yn(t.hunger,0,20),this.saturation=Yn(t.saturation,0,this.hunger),this.armor=Yn(t.armor,0,20),this.armorId=Number.isInteger(t.armorId)&&t.armorId>0?t.armorId:null,this.armorId===null&&(this.armor=0),this.air=Yn(t.air,0,10),this.exhaustion=Yn(t.exhaustion,0,3.9999),this.dead=this.health===0,this.lastCause=typeof t.lastCause=="string"?t.lastCause.slice(0,40):"",this.fallPeak=this.player.position.y,this.wasGrounded=this.player.grounded,!0)}}const Pr=60/72/2,Ir=16,e_=Pr*Ir,n_=.25,yr=[{pad:[41,48,52,57],keys:[65,69,72,76]},{pad:[40,47,50,55],keys:[64,67,71,74]},{pad:[45,52,55,60],keys:[64,67,69,72]},{pad:[43,50,55,59],keys:[62,67,69,71]},{pad:[38,45,48,53],keys:[62,64,65,69]},{pad:[36,43,47,52],keys:[60,64,67,71]},{pad:[41,48,52,57],keys:[65,69,72,76]},{pad:[43,50,57,62],keys:[62,67,69,74]}],Lc=[[0,-1,-1,2,-1,1,-1,-1,3,-1,2,-1,-1,1,-1,-1],[1,-1,-1,-1,2,-1,0,-1,-1,-1,3,-1,2,-1,-1,-1],[2,-1,1,-1,-1,-1,0,-1,1,-1,-1,3,-1,2,-1,-1],[1,-1,-1,2,-1,-1,3,-1,-1,-1,1,-1,0,-1,-1,-1]];class i_{constructor(t,e){this.context=t,this.output=e,this.playing=!1,this.timer=null,this.voices=new Set,this.step=0,this.nextStepTime=0}start(){this.playing||this.context.state==="closed"||(this.playing=!0,this.nextStepTime=this.context.currentTime+.04,this._schedule(),this.timer=setInterval(()=>this._schedule(),100))}stop(){this.playing=!1,this.timer!==null&&clearInterval(this.timer),this.timer=null;const t=this.context.currentTime;for(const e of this.voices){const{oscillator:n,envelope:i,startTime:r}=e;this.context.state==="running"&&r<=t?(i.gain.cancelScheduledValues(t),i.gain.setValueAtTime(Math.max(1e-4,i.gain.value),t),i.gain.exponentialRampToValueAtTime(1e-4,t+.03),n.stop(t+.04)):(n.stop(t),n.disconnect(),i.disconnect(),n.onended=null)}this.voices.clear()}dispose(){this.stop()}_schedule(){if(!this.playing||this.context.state!=="running")return;const t=this.context.currentTime;if(this.nextStepTime<t){const e=Math.ceil((t-this.nextStepTime)/Pr);this.step+=e,this.nextStepTime+=e*Pr}for(;this.nextStepTime<t+n_;)this._playStep(this.step,this.nextStepTime),this.step=(this.step+1)%(Ir*yr.length*2),this.nextStepTime+=Pr}_playStep(t,e){const n=Math.floor(t/Ir),i=t%Ir,r=yr[n%yr.length];i===0&&r.pad.forEach((h,d)=>{this._tone(h,e+d*.025,e_+.5,.042,.9)});const a=Lc[(n+Math.floor(n/yr.length))%Lc.length][i];if(a<0)return;const l=r.keys[a],c=i===0?.17:.14;this._tone(l,e,2.5,c,.012),this._tone(l+12,e,1.25,c*.12,.008)}_tone(t,e,n,i,r){const o=this.context.createOscillator(),a=this.context.createGain(),l={oscillator:o,envelope:a,startTime:e};o.type="sine",o.frequency.setValueAtTime(440*2**((t-69)/12),e),a.gain.setValueAtTime(1e-4,e),a.gain.linearRampToValueAtTime(i,e+r),a.gain.exponentialRampToValueAtTime(1e-4,e+n),o.connect(a),a.connect(this.output),o.onended=()=>{o.disconnect(),a.disconnect(),this.voices.delete(l)},this.voices.add(l),o.start(e),o.stop(e+n+.02)}}class s_{constructor(){let t=null;try{t=document.cookie.match(/(?:^|;\s*)playloop_sound=([01])(?:;|$)/)?.[1]}catch{}const e=new URLSearchParams(location.search).get("playloopSound");this.enabled=(e==="0"||e==="1"?e:t)!=="0",this.context=null,this.master=null,this.music=null,this.musicActive=!1,this.lastStep=0,document.addEventListener("visibilitychange",()=>this._syncMusic()),window.PlayloopAudio={getEnabled:()=>this.enabled,setEnabled:n=>this.setEnabled(n)}}setEnabled(t){this.enabled=!!t,this.master&&this.master.gain.setValueAtTime(this.enabled?.22:0,this.context.currentTime),this._syncMusic();try{document.cookie=`playloop_sound=${this.enabled?"1":"0"}; Path=/; SameSite=Lax`}catch{}document.dispatchEvent(new CustomEvent("soundchange"))}setMusicActive(t){this.musicActive=!!t,this._syncMusic()}_syncMusic(){if(this.music)try{this.musicActive&&this.enabled&&!document.hidden&&this.context.state==="running"?this.music.start():this.music.stop()}catch{}}unlock(){if(this.enabled)try{if(!this.context){const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.context=new t,this.master=this.context.createGain(),this.master.gain.value=this.enabled?.22:0,this.master.connect(this.context.destination),this.music=new i_(this.context,this.master),this.context.addEventListener("statechange",()=>this._syncMusic())}(this.context.state==="suspended"||this.context.state==="interrupted")&&this.context.resume().then(()=>this._syncMusic()).catch(()=>{}),this._syncMusic()}catch{}}play(t="place"){if(!this.enabled||!this.context||this.context.state!=="running")return;const e=this.context.currentTime,n=this.context.createOscillator(),i=this.context.createGain(),r={mine:110,place:185,step:72,select:520,craft:740,crystal:880,pickup:920,hurt:95,hit:130,attack:145,shoot:420,fuse:680,explode:60,eat:260,equip:560,"tool-break":210,"creature-death":85},a={crystal:.28,pickup:.12,step:.045,hurt:.18,explode:.45,shoot:.14,"tool-break":.22}[t]??.09;n.type=["crystal","craft","pickup","equip"].includes(t)?"sine":["hurt","explode","tool-break"].includes(t)?"sawtooth":"triangle",n.frequency.setValueAtTime(r[t]??170,e),n.frequency.exponentialRampToValueAtTime((r[t]??170)*(t==="pickup"?1.6:.5),e+a),i.gain.setValueAtTime(t==="step"?.12:t==="pickup"?.18:.3,e),i.gain.exponentialRampToValueAtTime(.001,e+a),n.connect(i),i.connect(this.master),n.start(e),n.stop(e+a),n.onended=()=>{n.disconnect(),i.disconnect()}}}const Dc={heart:{colors:{a:"#d92e32",b:"#961a27",c:"#ff8280"},rows:["................","................","...###...###....","..#ccc#.#aaa#...",".#ccaaa#aaaaa#..",".#caaaaaaaaaa#..",".#aaaaaaaaaaa#..",".#aaaaaaaaaab#..","..#aaaaaaaab#...","...#aaaaaab#....","....#aaaab#.....",".....#aab#......","......#b#.......",".......#........","................","................"]},hunger:{colors:{a:"#b75d30",b:"#783b23",c:"#e29452",d:"#efe0bc",e:"#aa9b7e"},rows:["................","....####........","..##cccc#.......",".#ccaaaac#......",".#caaaaaa#......",".#aaaaaaab#.....",".#aaaaaaab#.....","..#aaaaabb#.....","...#aabbb#......","....####dd#.....","........#dd#....",".........#dd##..",".........#dded#.","..........#edd#.","...........###..","................"]},armor:{colors:{a:"#c6cccd",b:"#7b878b",c:"#f4f6ef"},rows:["................","...###...###....","..#ccc#.#ccc#...",".#ccaaa#aaaac#..",".#caaaaaaaaac#..",".#baaaaaaaaab#..","..##aaaaaaa##...","...#aaaaaaab#...","...#aaaaaaab#...","...#aaaaaaab#...","...#aaaaaaab#...","...#aaaaaaab#...","...#bbbbbbbb#...","....########....","................","................"]},air:{colors:{a:"#4b9dde",b:"#2c6aab",c:"#d0f1fa",d:"#8bd4f0",e:"#7bc1e8"},rows:["................",".....#####......","...##ccccc##....","..#ccddaaaab#...","..#cddaaaaab#...",".#cddeaaaaaab#..",".#cdeaaaaaaab#..",".#caaaaaaaaab#..",".#caaaaaaaaab#..",".#baaaaaaaaab#..","..#baaaaaabb#...","..#bbbbbbbb#....","...##bbbb##.....",".....####.......","................","................"]},flame:{colors:{a:"#ed7a23",b:"#b9421d",c:"#ffe377",d:"#fff1b5"},rows:["................",".......#........","......#a#.......","......#a#.......",".....#aa#..#....","...#.#aaa##a#...","..#a##aaaaaa#...","..#aaaaacaaaa#..",".#aaaaaccaabb#..",".#aaaccccaabb#..",".#aaccdccaabb#..","..#accdccabb#...","..#bcccccbb#....","...#bbbbbb#.....","....######......","................"]},book:{colors:{a:"#4d873c",b:"#315b2c",c:"#82b861",d:"#f0deb5",e:"#c9b98f"},rows:["................","..###########...",".#ccccccccccb#..",".#caaaaaaaaab#..",".#caaaddaaaab#..",".#caaaddaaaab#..",".#caaddddaaab#..",".#caaaddaaaab#..",".#caaaddaaaab#..",".#caaaaaaaaab#..",".#bbbbbbbbbbb#..",".#deeeeeeeee##..",".#dddddddddd#...","..###########...","................","................"]},arrow:{colors:{a:"#d9d9d1",b:"#8e9086",c:"#f6f6ed"},rows:["................","................",".........#......",".........##.....",".........#c#....","..########ca#...","..#cccccccca#...","..#aaaaaaaaaa#..","..#aaaaaaaaaa#..","..#bbbbbbbba#...","..########ba#...",".........#b#....",".........##.....",".........#......","................","................"]},craft:{colors:{a:"#a77b42",b:"#674726",c:"#d5ac66",d:"#3e2a1c"},rows:["................","..############..",".#cccccccccccc#.",".#caaadaadaaac#.",".#caaadaadaaac#.",".#cddddddddddc#.",".#caaadaadaaac#.",".#caaadaadaaac#.",".#bbbbbbbbbbbb#.",".#baaaaaaaabab#.",".#badadadaabab#.",".#badadadaabab#.",".#babababaabab#.",".#bbbbbbbbbbbb#.","..############..","................"]}},r_={a:"#383333",b:"#252323",c:"#514848",d:"#3c3735",e:"#302c2c"},o_=new Set(["full","half","empty"]),ko=new Map,Lr=(s,t,e,n,i)=>`<rect x="${s}" y="${t}" width="${e}" height="${n}" fill="${i}"/>`;function xr(s,t="full"){if(typeof s!="string"||!Object.hasOwn(Dc,s)||!o_.has(t))return"";const e=`${s}:${t}`;if(!ko.has(e)){const n=Dc[s],i=[];for(let r=0;r<n.rows.length;r++)for(let o=0;o<n.rows[r].length;o++){const a=n.rows[r][o];if(a===".")continue;const l=t==="empty"||t==="half"&&o>=8?r_:n.colors;i.push(Lr(o,r,1,1,a==="#"?"#171515":l[a]??l.a))}ko.set(e,`<svg class="pixel-icon pixel-icon-${s}" data-variant="${t}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${i.join("")}</svg>`)}return ko.get(e)}const a_={A:["01110","11011","11011","11111","11011","11011","11011"],B:["11110","11011","11011","11110","11011","11011","11110"],C:["01111","11000","11000","11000","11000","11000","01111"],D:["11110","11011","11011","11011","11011","11011","11110"],K:["11011","11011","11110","11100","11110","11011","11011"],L:["11000","11000","11000","11000","11000","11000","11111"],N:["10001","11001","11101","10101","10111","10011","10001"],O:["01110","11011","11011","11011","11011","11011","01110"],S:["01111","11000","11000","01110","00011","00011","11110"]};let Mr;function l_(){if(Mr)return Mr;const s=[],t=[],e=[],n=["#e1e2dd","#d4d5cf","#c6c8c2","#babdb7","#aeb1aa","#a2a69e","#959a91"];for(const[o,a]of[..."BLOCKLANDS"].entries()){const l=a_[a];for(let c=0;c<7;c++)for(let h=0;h<5;h++){if(l[c][h]!=="1")continue;const d=4+o*36+h*6,u=4+c*6;s.push(`M${d} ${u}h6v6h-6z`),e.push(Lr(d,u,6,6,n[c])),(c===0||l[c-1][h]!=="1")&&t.push(Lr(d,u,6,1,"#f3f3ec")),(h===0||l[c][h-1]!=="1")&&t.push(Lr(d,u+1,1,5,"#dfe1da"))}}const i=s.join(""),r=[`<path d="${i}" transform="translate(7 12)" fill="#080a09" opacity=".5"/>`];for(let o=8;o>=0;o--)r.push(`<path d="${i}" transform="translate(${Math.floor(o*.65)} ${o})" fill="${o>4?"#3b403b":"#60665e"}" stroke="#20241f" stroke-width="3" stroke-linejoin="miter"/>`);return Mr=`<svg class="pixel-logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 64" width="740" height="128" shape-rendering="crispEdges" role="img" aria-label="BLOCKLANDS" focusable="false">${r.join("")}${e.join("")}${t.join("")}</svg>`,Mr}function c_(){return`<svg class="pixel-player" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 96" width="128" height="192" shape-rendering="crispEdges" role="img" aria-label="角色装备预览" focusable="false">
    <rect x="14" y="89" width="36" height="3" fill="#000" opacity=".35"/>
    <g class="avatar-legs"><path d="M21 57h22v29H21z" fill="#6e5135"/><path d="M31 60h2v26h-2zM21 79h10v7H21zM33 79h10v7H33z" fill="#4b392a"/><path d="M21 61h2v18h-2zM33 63h2v16h-2z" fill="#876440"/><path d="M20 85h12v5H20zM33 85h12v5H33z" fill="#302e28"/><path d="M20 85h12v1H20zM33 85h12v1H33z" fill="#5a5547"/></g>
    <g class="avatar-arms"><path d="M11 31h10v31H11zM43 31h10v31H43z" fill="#bd885f"/><path d="M11 31h10v12H11zM43 31h10v12H43z" fill="#477844"/><path d="M11 33h2v27h-2zM43 43h2v19h-2z" fill="#8b633f"/><path d="M19 43h2v18h-2zM51 43h2v18h-2z" fill="#d5a475"/><path d="M13 60h6v3h-6zM45 60h6v3h-6z" fill="#ab7852"/></g>
    <g class="avatar-shirt"><path d="M21 29h22v31H21z" fill="#51884b"/><path d="M21 29h22v3H21zM21 34h2v23h-2z" fill="#6b9b5d"/><path d="M40 32h3v27h-3zM21 57h22v3H21z" fill="#365d38"/><path d="M28 29h9v5h-9z" fill="#be8b62"/><path d="M29 34h7v2h-7zM29 52h3v4h-3z" fill="#42743e"/><path d="M25 38h3v8h-3zM33 37h2v12h-2z" fill="#5b9350"/><path d="M21 59h22v3H21z" fill="#493c29"/><path d="M30 59h4v3h-4z" fill="#a2925b"/></g>
    <g class="avatar-head"><path d="M22 8h20v21H22z" fill="#bd885f"/><path d="M22 8h20v6H22zM22 14h3v5h-3zM39 14h3v7h-3z" fill="#493426"/><path d="M24 9h6v2h-6zM34 10h6v2h-6z" fill="#644632"/><path d="M25 14h14v11H25z" fill="#ce9b6f"/><path d="M25 18h4v2h-4zM35 18h4v2h-4z" fill="#efe3cb"/><path d="M27 18h2v2h-2zM35 18h2v2h-2z" fill="#365047"/><path d="M30 20h4v3h-4z" fill="#af7951"/><path d="M28 25h8v2h-8z" fill="#70462e"/><path d="M29 25h6v1h-6z" fill="#996542"/><path d="M22 22h3v7h-3zM39 22h3v7h-3zM25 27h14v2H25z" fill="#9e6d49"/></g>
    <g class="avatar-armor-layer" style="display:none"><path d="M11 30h17v5h9v-5h16v12H43v18H21V42H11z" fill="var(--avatar-armor, #c2c9c8)"/><path d="M11 30h17v2H13v8h-2zM37 30h16v2H37zM22 36h2v20h-2z" fill="#f0f2e8"/><path d="M51 33h2v9h-2zM40 35h3v25H21v-3h19zM13 40h8v2h-8z" fill="var(--avatar-armor-shadow, #788781)"/><path d="M31 36h2v18h-2z" fill="#a0ada5"/></g>
  </svg>`}const G=s=>document.getElementById(s),cn=(s,t)=>s.get(Number(t))?.name??"未知物品",h_={zombie:"被僵尸击倒",skeleton:"被骷髅射中",spider:"被蜘蛛击倒",creeper:"被爆炸波及",explosion:"被爆炸波及",fall:"从高处坠落",drowning:"溺水",starvation:"饥饿",lava:"掉进熔岩",attack:"战斗中倒下",void:"坠入深渊"};function u_(s){const t=s.station==="workbench"?3:2,e=Array(t*t).fill(null),n=o=>s.ingredients.find(a=>a.id===o),i=(o,a)=>a.forEach(l=>{e[l]={id:o,count:1}}),r=s.ingredients.find(o=>o.id!==100)?.id;if(s.id.endsWith("-pickaxe"))i(r,[0,1,2]),i(100,[4,7]);else if(s.id.endsWith("-axe"))i(r,[0,1,3]),i(100,[4,7]);else if(s.id.endsWith("-sword"))i(r,[1,4]),i(100,[7]);else if(s.id.endsWith("-shovel"))i(r,[1]),i(100,[4,7]);else if(s.id.endsWith("-armor"))i(r,[0,2,3,4,5,6,7,8]);else if(["chest","furnace"].includes(s.id))i(r,[0,1,2,3,5,6,7,8]);else if(s.id==="bed")i(113,[0,1,2]),i(7,[3,4,5]);else if(s.id==="bow")i(100,[1,3,7]),i(110,[2,5,8]);else if(s.id==="bread")i(108,[3,4,5]);else if(s.id==="stone-bricks")i(r,[0,1,3,4]);else if(s.id==="sticks")i(7,[0,2]);else if(s.id==="torches")i(101,[0]),i(100,[2]);else if(s.id==="arrows")i(116,[1]),i(100,[4]),i(111,[7]);else if(s.id==="bone-arrows")i(117,[1]),i(100,[4]);else{let o=0;for(const a of s.ingredients)for(let l=0;l<a.count&&o<e.length;l++)e[o++]={id:a.id,count:1}}return{size:t,cells:e.map(o=>o&&{...o,missing:n(o.id).owned<n(o.id).count})}}class d_{constructor({registry:t,mods:e,audio:n,callbacks:i}){Object.assign(this,{registry:t,mods:e,audio:n,callbacks:i}),this.modal=null,this.inventoryTab="items",this.itemCategory="all",this.itemSearch="",this.selectedRecipe="planks",this.selectedSmelt="iron",this.inventoryPage=0,this.bookOpen=!1,this.lastSelectedId=null,this.vitalKeys={},this.hoveredItem=null,G("title-logo").innerHTML=l_(),G("inventory-avatar").innerHTML=c_(),G("recipe-book-toggle").innerHTML=xr("book"),this.bind(),this.updateSound(),this.updateDevice(),document.querySelectorAll(".mod-count").forEach(r=>{r.textContent=String(e.list().length).padStart(2,"0")}),window.matchMedia("(pointer:coarse)").addEventListener("change",()=>this.updateDevice()),window.addEventListener("resize",()=>{this.updateDevice(),this.hideTooltip()}),G("mod-list").replaceChildren(...e.list().map(r=>{const o=document.createElement("div");o.className="mod-card";const a=document.createElement("strong");a.textContent=r.name;const l=document.createElement("small");return l.textContent=`v${r.version} · ${r.description}`,o.append(a,l),o}))}bind(){const t=(e,n)=>G(e)?.addEventListener("click",n);t("start-button",()=>this.callbacks.start()),t("resume-button",()=>this.callbacks.resume()),t("pause-button",()=>this.callbacks.pause()),t("save-button",()=>this.callbacks.save(!0)),t("return-button",()=>this.callbacks.home()),t("inventory-button",()=>this.callbacks.inventory()),t("use-item-button",()=>this.callbacks.useItem()),t("respawn-button",()=>this.callbacks.respawn()),t("death-home",()=>this.callbacks.home()),t("chest-store",()=>this.callbacks.chestTransfer(this.inventoryGame.selectedId,"store")),t("help-button",()=>this.openModal("help-modal")),t("mods-button",()=>this.openModal("mods-modal")),t("world-settings-button",()=>{G("confirm-regenerate").hidden=!0,this.openModal("settings-modal")}),t("random-seed",()=>{G("seed-input").value=String(Math.floor(Math.random()*99999999))}),t("regenerate-button",()=>{G("confirm-regenerate").hidden=!1}),t("confirm-regenerate",()=>this.callbacks.regenerate(G("seed-input").value.trim()||"2026")),t("debug-toggle",()=>this.toggleDebug()),t("recipe-book-toggle",()=>{this.bookOpen=!this.bookOpen,this.updateInventory(this.inventoryGame,this.inventoryRenderer)}),t("recipe-book-close",()=>{this.bookOpen=!1,this.updateInventory(this.inventoryGame,this.inventoryRenderer)}),t("craft-action",()=>this.callbacks.craft(this.selectedRecipe)),t("smelt-action",()=>{const e=this.inventoryGame.smeltingStatuses().find(n=>n.id===this.selectedSmelt);e&&this.callbacks.smelt(e.id,e.fuelId)}),t("inventory-page-prev",()=>{this.inventoryPage--,this.updateInventoryItems()}),t("inventory-page-next",()=>{this.inventoryPage++,this.updateInventoryItems()}),document.querySelectorAll("button[data-mode]").forEach(e=>e.addEventListener("click",()=>this.callbacks.mode(e.dataset.mode))),document.querySelectorAll("[data-close]").forEach(e=>e.addEventListener("click",()=>this.callbacks.closeModal())),document.querySelectorAll("[data-inventory-tab]").forEach(e=>e.addEventListener("click",()=>{this.inventoryTab=e.dataset.inventoryTab,this.bookOpen=this.inventoryTab!=="items",this.updateInventory(this.inventoryGame,this.inventoryRenderer)})),G("item-search").addEventListener("input",e=>{this.itemSearch=e.target.value,this.inventoryPage=0,this.updateInventoryItems()}),G("item-category").addEventListener("change",e=>{this.itemCategory=e.target.value,this.inventoryPage=0,this.updateInventoryItems()}),document.querySelectorAll(".sound-button").forEach(e=>e.addEventListener("click",()=>{this.audio.setEnabled(!this.audio.enabled),this.audio.unlock()})),document.addEventListener("soundchange",()=>this.updateSound()),document.addEventListener("keydown",e=>{if(!(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&e.code!=="Escape")){if(e.code==="F3"){e.preventDefault(),e.repeat||this.toggleDebug();return}if(this.modal){if(this.modal==="inventory-modal"&&this.hoveredItem&&/^Digit[1-9]$/.test(e.code)){e.preventDefault();const n=this.hoveredItem;this.callbacks.select(Number(e.code.slice(-1))-1),this.callbacks.pickBlock(n);return}if(e.code==="Escape"||e.code==="KeyE"&&["inventory-modal","chest-modal"].includes(this.modal)){if(e.preventDefault(),e.stopImmediatePropagation(),e.repeat||this.modal==="death-modal")return;this.modal==="pause-modal"?this.callbacks.resume():this.callbacks.closeModal()}if(e.code==="Tab"){const n=[...G(this.modal).querySelectorAll("button:not([disabled]),input:not([disabled]),select:not([disabled])")].filter(o=>o.offsetParent!==null),i=n[0],r=n.at(-1);e.shiftKey&&document.activeElement===i?(e.preventDefault(),r?.focus()):!e.shiftKey&&document.activeElement===r&&(e.preventDefault(),i?.focus())}}}})}updateDevice(){document.body.classList.toggle("coarse",matchMedia("(pointer:coarse)").matches),document.body.classList.toggle("landscape",innerWidth>=innerHeight)}toggleDebug(){G("debug-panel").hidden=!G("debug-panel").hidden,G("debug-toggle")?.setAttribute("aria-pressed",String(!G("debug-panel").hidden))}updateSound(){for(const t of document.querySelectorAll(".sound-button")){t.innerHTML=`<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M2 6h3l4-4v12l-4-4H2z"/>${this.audio.enabled?'<path fill="currentColor" d="M11 5h1v6h-1zm2-2h1v10h-1z"/>':'<path fill="currentColor" d="M11 5h1v2h1V5h1v2h-1v2h1v2h-1V9h-1v2h-1V9h1V7h-1z"/>'}</svg>`;const e=this.audio.enabled?"关闭声音":"开启声音";t.setAttribute("aria-label",e),t.title=e,t.setAttribute("aria-pressed",String(this.audio.enabled))}}openModal(t){this.closeModal(),this.previousFocus=document.activeElement,this.modal=t,G(t).hidden=!1,document.body.classList.add("modal-open"),G(t).querySelector("button,input")?.focus()}closeModal(){this.modal&&(G(this.modal).hidden=!0),this.modal=null,this.hideTooltip(),this.hoveredItem=null,document.body.classList.remove("modal-open"),this.previousFocus?.focus?.({preventScroll:!0})}setScreen(t){this.screen=t,document.body.dataset.screen=t,G("home").hidden=t!=="home",G("hud").hidden=t==="home",G("survival-guide").hidden=!0,G("scene-shade").classList.toggle("in-game",t!=="home")}updateMode(t){this.currentMode=t,document.querySelectorAll("button[data-mode]").forEach(e=>{const n=e.dataset.mode===t;e.classList.toggle("selected",n),e.setAttribute("aria-pressed",String(n))}),G("mode-label").textContent=t==="creative"?"创造模式":"生存模式",document.body.dataset.mode=t,G("fly-hint").hidden=t!=="creative",G("survival-vitals").hidden=t==="creative",this.inventoryPage=0}updateWorld(t,e){G("seed-caption").textContent=`世界种子：${t}`,G("seed-input").value=t,G("start-label").textContent=e?"继续游戏":"单人游戏",G("save-note").textContent=e?"已保存的世界":"开始一场新的冒险",G("pause-world-info").textContent=`世界种子：${t}`}fillSlot(t,e,n,i,{missing:r=!1}={}){if(t.replaceChildren(),t.classList.toggle("missing",r),!e)return;const o=document.createElement("img");if(o.src=i.getBlockIcon(e),o.alt="",t.append(o),n>1){const a=document.createElement("small");a.className="slot-count",a.textContent=n,t.append(a)}}itemTooltip(t,e,n,i=""){t.title=`${n}${i?`
${i}`:""}`;const r=o=>{this.hoveredItem=e;const a=G("item-tooltip");if(!a)return;const l=document.createElement("strong");if(l.textContent=n,a.replaceChildren(l),i){const u=document.createElement("small");u.textContent=i,a.append(u)}a.hidden=!1;const c=t.getBoundingClientRect(),h=o.clientX??c.right,d=o.clientY??c.top;a.style.left=`${Math.max(6,Math.min(innerWidth-a.offsetWidth-6,h+14))}px`,a.style.top=`${Math.max(6,Math.min(innerHeight-a.offsetHeight-6,d-18))}px`,G("inventory-hover").textContent=n};t.addEventListener("pointerenter",r),t.addEventListener("pointermove",r),t.addEventListener("focus",r),t.addEventListener("pointerleave",()=>{this.hoveredItem=null,this.hideTooltip()}),t.addEventListener("blur",()=>{this.hoveredItem=null,this.hideTooltip()})}hideTooltip(){G("item-tooltip")&&(G("item-tooltip").hidden=!0)}slot(t,e,n,i,r=!1){const o=this.registry.get(n),a=document.createElement("button"),l=t.mode==="creative",c=t.count(n),h=l||c>0;if(a.className=`${r?"inventory-item":"slot"}${t.selected===i?" selected":""}`,a.setAttribute("aria-label",`快捷栏 ${i+1} · ${h?`${o.name} · ${l?"无限":c}`:"空"}`),a.setAttribute("aria-pressed",String(t.selected===i)),h&&this.fillSlot(a,n,l?0:c,e),!r){const d=document.createElement("span");d.className="slot-number",d.textContent=i+1,a.append(d)}if(!l&&c&&o.maxDurability){const d=Math.min(1,(t.durability[n]??o.maxDurability)/o.maxDurability);if(d<1){const u=document.createElement("i");u.className="durability-bar",u.style.width=`${d*80}%`,u.style.background=`hsl(${d*120} 90% 43%)`,a.append(u)}}return h&&this.itemTooltip(a,n,o.name,l?"创造物品":`数量：${c}`),a.addEventListener("click",()=>this.callbacks.select(i)),a}updateHotbar(t,e){G("hotbar").replaceChildren(...t.hotbar.map((n,i)=>this.slot(t,e,n,i))),G("selected-name").textContent=t.mode==="creative"||t.count(t.selectedId)>0?cn(this.registry,t.selectedId):"",this.lastSelectedId!==t.selectedId&&(this.lastSelectedId=t.selectedId,clearTimeout(this.selectedNameTimer),G("selected-name").classList.add("visible"),this.selectedNameTimer=setTimeout(()=>G("selected-name").classList.remove("visible"),2200))}updateInventory(t,e){if(!t||!e)return;this.inventoryGame=t,this.inventoryRenderer=e,this.lastInventoryTab!==this.inventoryTab&&this.inventoryTab!=="items"&&(this.bookOpen=!0),this.lastInventoryTab=this.inventoryTab;const n=t.mode==="creative",i=this.inventoryTab==="smelt";G("inventory-shell").classList.toggle("book-open",this.bookOpen),G("inventory-shell").classList.toggle("creative-inventory",n&&this.inventoryTab==="items"),G("inventory-title").textContent=i?"熔炉":n&&this.inventoryTab==="items"?"创造模式物品栏":"物品栏",G("inventory-description").textContent="选择物品放入快捷栏，或将指针停在物品上按 1–9。",G("inventory-items-pane").hidden=!1,G("inventory-profile").hidden=i||n&&this.inventoryTab==="items",G("inventory-craft-pane").hidden=i,G("inventory-smelt-pane").hidden=!i,G("recipe-book").hidden=!this.bookOpen,G("recipe-book-toggle").setAttribute("aria-expanded",String(this.bookOpen)),G("recipe-book-title").textContent=i?"烧炼配方":"配方书",G("crafting-recipes").hidden=i,G("smelting-recipes").hidden=!i,G("inventory-filters").hidden=!n,document.querySelectorAll("[data-inventory-tab]").forEach(h=>{const d=h.dataset.inventoryTab===this.inventoryTab;h.classList.toggle("selected",d),h.setAttribute("aria-selected",String(d))}),this.updateInventoryItems(),this.updateRecipes(),G("inventory-hotbar").replaceChildren(...t.hotbar.map((h,d)=>this.slot(t,e,h,d,!0))),G("inventory-selected").textContent=`快捷栏 ${t.selected+1}`;const r=this.registry.get(t.selectedId),o=n||t.count(r.id)>0,a=r.maxDurability&&t.count(r.id)?` · 耐久 ${Math.ceil(t.durability[r.id]??r.maxDurability)}/${r.maxDurability}`:"";G("inventory-hover").textContent=o?`${r.name}${a}`:"选择物品",G("use-item-button").hidden=!["food","armor"].includes(r.kind)||!o,G("use-item-button").textContent=r.kind==="food"?`食用 ${r.name}`:`装备 ${r.name}`,G("use-item-button").disabled=!o;const l=t.survival?.armorId;G("equipped-label").textContent=l?cn(this.registry,l):"胸甲",this.fillSlot(G("armor-slot"),l,0,e),l||(G("armor-slot").innerHTML=xr("armor","empty")),G("armor-slot").setAttribute("aria-label",l?`已装备${cn(this.registry,l)}`:"未装备胸甲");const c=G("inventory-avatar").querySelector(".avatar-armor-layer");c&&(c.style.display=l?"":"none",G("inventory-avatar").style.setProperty("--avatar-armor",l===142?"#60e4e4":l===141?"#d0d0d0":"#97633d")),this.hideTooltip()}updateInventoryItems(){const t=this.inventoryGame,e=this.inventoryRenderer;if(!t)return;const n=t.mode==="creative",i=this.registry.all().filter(a=>![0,10,11,28].includes(a.id)&&(n||t.count(a.id)>0)&&(!n||(this.itemCategory==="all"||this.itemCategory==="owned"&&t.count(a.id)>0||a.kind===this.itemCategory)&&(!this.itemSearch||a.name.includes(this.itemSearch.trim())))),r=Math.max(1,Math.ceil(i.length/27));this.inventoryPage=Math.max(0,Math.min(r-1,this.inventoryPage));const o=i.slice(this.inventoryPage*27,this.inventoryPage*27+27).map(a=>{const l=document.createElement("button");l.className=`inventory-item${t.selectedId===a.id?" selected":""}`;const c=t.count(a.id),h=`${a.name} · ${n?"无限":`${c} 个`}`;return l.setAttribute("aria-label",h),this.fillSlot(l,a.id,n?0:c,e),this.itemTooltip(l,a.id,a.name,n?"点击放入当前快捷栏":`数量：${c} · 点击放入快捷栏`),l.addEventListener("click",()=>this.callbacks.pickBlock(a.id)),l});for(;o.length<27;){const a=document.createElement("div");a.className="inventory-item empty-slot",a.setAttribute("aria-hidden","true"),o.push(a)}G("inventory-grid").replaceChildren(...o),G("item-result-count").textContent=`${i.length} 种物品`,G("inventory-page-label").textContent=`${this.inventoryPage+1} / ${r}`,G("inventory-page-prev").disabled=this.inventoryPage===0,G("inventory-page-next").disabled=this.inventoryPage===r-1}updateRecipes(){const t=this.inventoryGame,e=this.inventoryRenderer,n=this.inventoryTab==="smelt",i=n?t.smeltingStatuses():t.recipeStatuses(),r=n?"selectedSmelt":"selectedRecipe";i.some(l=>l.id===this[r])||(this[r]=i[0]?.id);const o=i.find(l=>l.id===this[r]);if(G(n?"smelting-recipes":"crafting-recipes").replaceChildren(...i.map(l=>{const c=document.createElement("button");return c.className=`recipe-choice${l.available?" available":" unavailable"}${l.id===this[r]?" selected":""}`,c.setAttribute("aria-label",`选择配方：${l.name}${l.available?" · 可制作":` · ${l.reason}`}`),c.setAttribute("aria-pressed",String(l.id===this[r])),this.fillSlot(c,l.output.id,l.output.count,e),this.itemTooltip(c,null,l.name,l.ingredients.map(h=>`${cn(this.registry,h.id)} ${h.owned}/${h.count}`).join(" · ")+(l.reason?`
${l.reason}`:"")),c.addEventListener("click",()=>{this[r]=l.id,this.updateRecipes(),this.hideTooltip()}),c})),!!o){if(n){const l=t.crafting.station(16),c=l&&t.furnaceJobs.find(h=>t.crafting.samePosition(h.position,l));this.fillSlot(G("furnace-input"),c?.input.id??o.ingredients[0].id,c?.input.count??1,e,{missing:!c&&o.ingredients[0].owned<1&&t.mode!=="creative"}),this.fillSlot(G("furnace-fuel"),o.fuelId??101,1,e,{missing:!c&&o.fuelId===null&&t.mode!=="creative"}),this.fillSlot(G("furnace-output"),c?.output.id??o.output.id,c?.output.count??Math.max(1,o.batch),e),G("furnace-flame").innerHTML=xr("flame",c?.remaining>0?"full":"empty"),G("furnace-progress").max=c?.duration??1,G("furnace-progress").value=c?c.duration-c.remaining:0,G("smelt-action").disabled=!o.available,G("smelt-action").textContent=`烧炼 ${o.name}`,G("smelting-description").textContent=c?c.remaining>0?`烧炼中 · 剩余 ${Math.ceil(c.remaining)} 秒，返回世界继续计时`:"烧炼完成 · 点击下方取出":o.reason||`燃料：${cn(this.registry,o.fuelId??101)} · 返回世界后开始计时`}else{const l=u_(o);G("craft-grid").style.setProperty("--craft-columns",l.size),G("craft-grid").classList.toggle("large",l.size===3),G("craft-grid").replaceChildren(...l.cells.map(c=>{const h=document.createElement("div");return h.className="preview-slot inventory-item",c&&this.fillSlot(h,c.id,c.count,e,{missing:c.missing&&t.mode!=="creative"}),h})),this.fillSlot(G("craft-output"),o.output.id,o.output.count,e),G("craft-recipe-name").textContent=o.name,G("craft-action").disabled=!o.available,G("craft-action").textContent=`制作 ×${o.output.count}`,G("craft-action").setAttribute("aria-label",`制作${o.name}`),G("craft-requirement").textContent=o.reason||(o.station==="workbench"?"工作台配方":"徒手合成")}G("furnace-jobs").replaceChildren(...t.furnaceJobs.map(l=>{const c=document.createElement("div");c.className="furnace-job";const h=document.createElement("img");h.src=e.getBlockIcon(l.output.id),h.alt="";const d=document.createElement("span");d.textContent=`${cn(this.registry,l.output.id)} ×${l.output.count} · ${l.remaining>0?`${Math.ceil(l.remaining)} 秒`:"已完成"}`;const u=document.createElement("button");return u.className="secondary",u.textContent="取出",u.disabled=l.remaining>0,u.setAttribute("aria-label",`取出${cn(this.registry,l.output.id)}`),u.addEventListener("click",()=>this.callbacks.collectSmelt(l.key)),c.append(h,d,u),c}))}}updateChest(t,e,n){this.inventoryGame=e,this.inventoryRenderer=n,G("chest-store").textContent=`存入 ${cn(this.registry,e.selectedId)} ×${e.count(e.selectedId)}`,G("chest-store").disabled=e.count(e.selectedId)<1;const i=Object.entries(t||{}).filter(([,o])=>o>0).map(([o,a])=>{const l=document.createElement("button");return l.className="inventory-item chest-item",this.fillSlot(l,Number(o),a,n),l.setAttribute("aria-label",`取出${cn(this.registry,o)} ×${a}`),this.itemTooltip(l,null,cn(this.registry,o),`数量：${a} · 点击全部取出`),l.addEventListener("click",()=>this.callbacks.chestTransfer(Number(o),"take")),l}),r=i.length===0;for(;i.length<27;){const o=document.createElement("div");o.className="inventory-item empty-slot",i.push(o)}G("chest-content").replaceChildren(...i),G("chest-empty").hidden=!r}updatePips(t,e,n,i=20){const r=Math.ceil(Math.max(0,n));this.vitalKeys[t]!==r&&(this.vitalKeys[t]=r,G(t).innerHTML=Array.from({length:10},(o,a)=>`<span class="pixel-pip">${xr(e,r>=(a+1)*i/10?"full":r>a*i/10?"half":"empty")}</span>`).join(""),G(t).setAttribute("aria-label",`${{heart:"生命",hunger:"饱食",armor:"护甲",air:"空气"}[e]} ${Math.ceil(n)}/${i}`))}updateHUD(t,e,n,i,r,o,a,l=null){const c=t.position;G("coordinates").textContent=`XYZ ${c.x.toFixed(1)} / ${c.y.toFixed(1)} / ${c.z.toFixed(1)}${t.flying?" · 飞行中":""}`,G("day-label").textContent=`第 ${Math.floor(e/600)+1} 天 · ${e/600%1>.5?"夜晚":"白天"}`,G("biome-label").textContent=o?.getBiome(c.x,c.z)?.name??"";const h=o?.getLandmark?.(c.x,c.z);h&&(G("biome-label").textContent+=` · ${h.name}`);const d=o?.getStreamingStats?.();G("chunk-label").textContent=d?`区块 ${d.loaded}/${d.target}${d.queued+d.generating+d.ready?" · 加载中":""}`:"",G("target-label").textContent=l?`${l.name} · ${Math.ceil(l.health)}/${l.maxHealth}`:"",G("target-label").classList.toggle("hostile",!!l?.hostile),G("mine-progress").style.opacity=i>0?"1":"0",G("mine-progress").firstElementChild.style.width=`${Math.min(100,i*100)}%`,!(!r||!a)&&(this.updatePips("health-icons","heart",r.health),this.updatePips("food-icons","hunger",r.hunger),this.updatePips("armor-icons","armor",r.armor),this.updatePips("air-icons","air",r.air,10),G("health-icons").classList.toggle("critical",r.health<=6),G("armor-icons").hidden=r.armor<=0,G("air-icons").hidden=r.air>=10,G("health-value").textContent=`${Math.ceil(r.health)}/20`,G("food-value").textContent=`${Math.floor(r.hunger)}/20`,G("food-meter").value=r.hunger,G("armor-value").textContent=r.armor?`护甲 ${r.armor}`:"",G("air-meter").hidden=r.air>=10,G("air-meter").value=r.air,G("survival-guide").hidden=!0)}showDeath(t,e){const n=typeof t=="string"?t:t?.source;G("death-cause").textContent=h_[n]||"你在冒险中倒下了",G("death-location").textContent=`物品掉落在 X ${Math.floor(e.x)} · Y ${Math.floor(e.y)} · Z ${Math.floor(e.z)}`,this.openModal("death-modal")}showHurt(){G("hurt-overlay").classList.add("visible"),clearTimeout(this.hurtTimer),this.hurtTimer=setTimeout(()=>G("hurt-overlay").classList.remove("visible"),260)}toast(t){clearTimeout(this.toastTimer),G("toast").textContent=t,G("toast").classList.add("visible"),this.toastTimer=setTimeout(()=>G("toast").classList.remove("visible"),3e3)}showPickup(t,e,n){clearTimeout(this.pickupTimer);const i=G("pickup-notice"),r=document.createElement("img");r.src=n.getBlockIcon(t),r.alt="";const o=document.createElement("span");o.textContent=`+${e} ${cn(this.registry,t)}`,i.replaceChildren(r,o),i.classList.add("visible"),this.pickupTimer=setTimeout(()=>i.classList.remove("visible"),1600)}}const f_="lianqiu-blocklands-v1",Vh=1;function ws(s){try{const t=JSON.parse(s?.customRoomProperties||"{}");return t.game!=="blocklands"||t.version!==Vh||!["waiting","playing"].includes(t.phase)||typeof t.seed!="string"||!t.seed||t.seed.length>128||!["creative","survival"].includes(t.mode)?null:t}catch{return null}}function p_(s={}){try{return String(JSON.parse(s.customPlayerProperties||"{}").name||s.playerId).slice(0,24)}catch{return String(s.playerId||"玩家").slice(0,24)}}function jn(s,t,e){let n;return Promise.race([s,new Promise((i,r)=>{n=setTimeout(()=>r(new Error(e)),t)})]).finally(()=>clearTimeout(n))}class m_{constructor(t,{onState:e=()=>{},onEvent:n=()=>{},onMessage:i=()=>{},onError:r=()=>{}}={}){this.sdk=t,this.handlers={onState:e,onEvent:n,onMessage:i,onError:r},this.client=null,this.room=null,this.connected=!1,this.roomConnected=!1,this.closed=!1,this.listeners=[],this.roomListeners=[],this.roomType=f_}get playerId(){return this.client?.playerId||""}get isOwner(){return!!this.room&&this.room.ownerId===this.playerId}get metadata(){return ws(this.room)}notify(){this.handlers.onState(this)}listen(t,e,n){const i=(...r)=>{this.closed||n(...r)};t[e](i),(t===this.client?this.listeners:this.roomListeners).push(()=>t[e].off(i))}async connect(t,e=2e4){if(this.client||this.closed)throw new Error("请销毁旧连接后重新连接。");const{appId:n,clientId:i,openId:r,accessToken:o,appVersion:a="1.0.0"}=t;if(![n,i,r,o].every(c=>typeof c=="string"&&c.trim()))throw new Error("园区游客凭证不完整，请重新连接。");this.playerName=String(t.playerName||"玩家").trim().slice(0,24)||"玩家",this.client=new this.sdk.Client({appId:n,clientId:i,openId:r,accessToken:o,appVersion:a});const l=this.client;for(const c of["autoReconnect","connect"]){const h=l[c];typeof h=="function"&&(l[c]=(...d)=>this.closed?c==="autoReconnect"?Promise.resolve():Promise.reject(new Error("联机连接已关闭。")):h.apply(l,d))}this.listen(l,"onKickOff",()=>{this.connected=!1,this.cancelRoom?.(new Error("当前玩家已在其他客户端登录。")),this.clearRoom(),this.handlers.onError(new Error("当前玩家已在其他客户端登录，请重新连接。")),this.notify()});try{if(await new Promise((c,h)=>{let d=!1;const u=_=>{d||(d=!0,clearTimeout(g),this.cancelInit=null,l.onInitResult.off(m),_?h(_):c())},m=_=>u(_===0?null:Object.assign(new Error("华为联机鉴权失败。"),{code:_})),g=setTimeout(()=>u(new Error("连接华为服务超时，请检查网络后重试。")),e);this.cancelInit=()=>u(new Error("连接已取消。")),l.onInitResult(m),this.initTask=Promise.resolve().then(()=>l.init()),this.initTask.catch(u)}),this.closed)throw new Error("连接已取消。");this.connected=!0,this.notify()}catch(c){throw await this.disconnect().catch(()=>{}),c}}requireLobby(){if(!this.connected||this.closed)throw new Error("请先连接联机服务。");if(this.room)throw new Error("请先离开当前房间。")}requireRoom(){if(this.closed||!this.connected||!this.room||!this.roomConnected)throw new Error("房间连接尚未就绪。")}playerConfig(){return{customPlayerStatus:0,customPlayerProperties:JSON.stringify({name:this.playerName})}}async listRooms(){this.requireLobby();const t=new Map;let e=0;for(let n=0;n<10;n++){const i=await jn(this.client.getAvailableRooms({roomType:this.roomType,offset:e,limit:20,sync:!1}),15e3,"刷新房间列表超时，请重试。");if(this.closed)throw new Error("连接已关闭。");for(const r of i.rooms||[]){const o=ws(r);if(r.roomType!==this.roomType||!o||o.phase!=="waiting"||r.isPrivate===1||r.isLock===1)continue;const a=r.roomId||r.id;a&&t.set(a,{...r,id:a,metadata:o,hostName:p_((r.players||[]).find(l=>l.playerId===r.ownerId)||{playerId:o.hostName||r.ownerId})})}if(!i.hasNext||i.offset===e||i.offset==null)break;e=i.offset}return[...t.values()]}async createRoom({roomName:t,maxPlayers:e=4,seed:n,mode:i="creative"}){this.requireLobby();const r={game:"blocklands",version:Vh,phase:"waiting",seed:String(n||""),mode:i,hostName:this.playerName};if(!ws({customRoomProperties:JSON.stringify(r)}))throw new Error("房间世界设置无效。");if(!Number.isInteger(e)||e<2||e>8)throw new Error("房间人数应为 2 至 8 人。");const o=String(t||`${this.playerName}的房间`).trim().slice(0,40);return await this.enterRoom(()=>this.client.createRoom({roomName:o,roomType:this.roomType,maxPlayers:e,isPrivate:0,isLock:0,customRoomProperties:JSON.stringify(r)},this.playerConfig())),this.room}async joinRoom(t){const e=String(t||"").trim();if(!e||e.length>128)throw new Error("房间号无效。");return await this.enterRoom(()=>this.client.joinRoom(e,this.playerConfig())),this.room}async enterRoom(t,e=15e3){this.requireLobby();let n=null,i=()=>{};const r=a=>{n=a,i(a)},o=this.client;o.onJoinRoomFailed(r);try{this.roomTask=Promise.resolve().then(t);const a=await jn(this.roomTask,e,"进入房间超时，请重试。");if(this.closed)throw new Error("连接已关闭。");const l=ws(a);if(a.roomType!==this.roomType||!l||l.phase!=="waiting"||a.isLock===1)throw new Error("房间已开始游戏或版本不兼容，请选择其他房间。");this.attachRoom(a),await new Promise((h,d)=>{let u=!1;const m=p=>{u||(u=!0,clearTimeout(_),a.onConnect.off(g),this.cancelRoom=null,i=()=>{},p?d(p):h())},g=p=>{p.playerId===this.playerId&&m()},_=setTimeout(()=>m(new Error("加入房间超时，未收到房间连接确认。")),e);a.onConnect(g),this.cancelRoom=m,i=m,n?m(n):this.roomConnected&&m()});const c=this.metadata;if(a.roomType!==this.roomType||!c||c.seed!==l.seed||c.mode!==l.mode)throw new Error("房间世界设置已变更，请重新加入房间。");this.notify()}catch(a){if(this.room&&!this.closed)try{await jn(o.leaveRoom(),5e3,"离开房间超时。")}catch{await this.disconnect().catch(()=>{})}throw!this.room&&!this.closed&&await this.disconnect().catch(()=>{}),this.clearRoom(),this.notify(),a}finally{o.onJoinRoomFailed.off(r)}}attachRoom(t){this.clearRoom(),this.room=t,this.roomConnected=!1;for(const e of["onJoin","onLeave","onConnect","onDisconnect","onRoomPropertiesChange","onUpdateCustomProperties"])this.listen(t,e,n=>{if(this.room!==t)return;n?.playerId===this.playerId&&(e==="onConnect"&&(this.roomConnected=!0),e==="onDisconnect"&&(this.roomConnected=!1,this.cancelRoom?.(new Error("房间连接已断开。"))),e==="onLeave"&&(this.cancelRoom?.(new Error("已离开房间。")),this.clearRoom())),this.notify()});this.listen(t,"onJoinFailed",e=>{this.cancelRoom?.(e),this.handlers.onError(e)}),this.listen(t,"onDismiss",()=>{this.room===t&&(this.cancelRoom?.(new Error("房主已解散房间。")),this.clearRoom(),this.notify())}),this.listen(t,"onRecvFromClient",e=>{this.room===t&&e.roomId===t.id&&typeof e.msg=="string"&&t.players.some(n=>n.playerId===e.sendPlayerId)&&this.handlers.onMessage(e)}),this.listen(t,"onSendToClientFailed",e=>this.handlers.onError(e)),this.notify()}clearRoom(){this.cancelUpdate?.(new Error("已离开房间。"));for(const t of this.roomListeners.splice(0))t();this.room=null,this.roomConnected=!1}async refreshRoom(){this.requireRoom(),await jn(this.room.update(),15e3,"刷新房间超时。"),this.closed||this.notify()}async startGame(t=1e4){if(this.requireRoom(),!this.isOwner)throw new Error("只有房主可以开始游戏。");if(this.metadata?.phase!=="waiting")throw new Error("游戏已经开始。");const e=this.room,n={...this.metadata,phase:"playing",runId:crypto.randomUUID()};return await new Promise((i,r)=>{let o=!1;const a=h=>{o||(o=!0,clearTimeout(c),this.cancelUpdate=null,e.onRoomPropertiesChange.off(l),e.onRoomPropertiesChangeFailed.off(a),h?r(h):i())},l=h=>{const d=ws(h);d?.phase==="playing"&&d.seed===n.seed&&d.runId===n.runId&&h.isLock===1&&a()},c=setTimeout(()=>a(new Error("开始游戏超时，请刷新房间状态后重试。")),t);this.cancelUpdate=a,e.onRoomPropertiesChange(l),e.onRoomPropertiesChangeFailed(a);try{e.updateRoomProperties({isLock:1,customRoomProperties:JSON.stringify(n)})}catch(h){a(h)}}),n}sendMessage(t,e=null){this.requireRoom();const n=typeof t=="string"?t:JSON.stringify(t);if(typeof n!="string"||n.length>512||new TextEncoder().encode(n).length>512)throw new Error("联机消息过大，请拆分后发送。");this.room.sendToClient(e?{type:2,recvPlayerIdList:[e],msg:n}:{type:0,msg:n})}async leaveRoom(){this.room&&(await jn(this.isOwner?this.client.dismissRoom():this.client.leaveRoom(),15e3,"离开房间超时，请重试。"),this.clearRoom(),this.notify())}disconnect(){if(this.disconnectPromise)return this.disconnectPromise;const t=this.isOwner;this.closed=!0,this.cancelInit?.(),this.cancelRoom?.(new Error("连接已关闭。")),this.connected=!1,this.clearRoom();for(const e of this.listeners.splice(0))e();return this.notify(),this.disconnectPromise=(async()=>{await jn(Promise.allSettled([this.initTask,this.roomTask]),1500,"清理联机请求超时。").catch(()=>{}),this.client&&(t&&await jn(this.client.dismissRoom(),2e3,"解散房间超时。").catch(()=>{}),await jn(this.client.destroy(),5e3,"断开联机服务超时。"))})(),this.disconnectPromise}}const Rt=s=>document.getElementById(s),Uc="blocklands-multiplayer-config-v1";function Ya(s){try{return typeof s=="string"?JSON.parse(s)||{}:s||{}}catch{return{}}}function Gh(s){return s?.name||Ya(s?.customPlayerProperties).name||s?.playerId||"玩家"}function Nc(s){const t=s.metadata||s.meta||Ya(s.customRoomProperties),e=Array.isArray(s.players)?s.players:[];return{code:String(s.roomCode||s.id||""),name:s.roomName||"一起建造新世界",owner:s.ownerName||s.hostName||t.ownerName||t.hostName||Gh(e.find(n=>n.playerId===s.ownerId))||"房主",count:s.playerCount??s.currentPlayers??e.length,max:s.maxPlayers||4,playing:t.phase==="playing"||s.phase==="playing"||!!s.isLock,players:e}}class g_{constructor({callbacks:t={}}={}){this.callbacks=t,this.model={connected:!1,busy:!1,room:null,rooms:[],roomConnected:!1,playing:!1,playerId:""},this.shown=!1;let e={};try{e=Ya(localStorage.getItem(Uc))}catch{}Rt("multiplayer-name").value=typeof e.playerName=="string"&&e.playerName.trim()?e.playerName:`玩家 ${crypto.randomUUID().slice(0,4)}`,Rt("multiplayer-room-name").value="一起建造新世界";const n=(o,a)=>Rt(o).addEventListener("click",a);n("multiplayer-button",()=>this.call("open")),n("multiplayer-close",()=>this.call("close")),n("multiplayer-refresh",()=>this.call("refresh")),n("multiplayer-start",()=>this.call("start")),n("multiplayer-resume",()=>this.call("close")),n("multiplayer-room-leave",()=>this.call("leave")),n("multiplayer-leave",()=>this.call("leave")),n("multiplayer-return",()=>this.call("open"));const i=()=>{!this.model.busy&&!this.model.connected&&Rt("multiplayer-name").reportValidity()&&this.call("connect",this.config())},r=()=>{this.model.busy||!this.model.connected||this.model.room||Rt("multiplayer-room-name").reportValidity()&&this.call("create",{roomName:Rt("multiplayer-room-name").value.trim(),maxPlayers:Number(Rt("multiplayer-max-players").value),playerName:Rt("multiplayer-name").value.trim()})};for(const[o,a,l]of[["multiplayer-connect-controls","multiplayer-connect",i],["multiplayer-create-controls","multiplayer-create",r]])n(a,l),Rt(o).addEventListener("keydown",c=>{c.key==="Enter"&&!c.isComposing&&c.target?.tagName==="INPUT"&&(c.preventDefault(),c.repeat||l())});document.addEventListener("keydown",o=>{if(this.shown){if(o.code==="Escape")o.preventDefault(),o.stopImmediatePropagation(),!o.repeat&&!this.model.busy&&this.call("close");else if(o.code==="Tab"){const a=[...Rt("multiplayer-modal").querySelectorAll("button:not(:disabled),input:not(:disabled),select:not(:disabled)")].filter(h=>h.getClientRects().length),l=a[0],c=a.at(-1);o.shiftKey&&document.activeElement===l?(o.preventDefault(),c?.focus()):!o.shiftKey&&document.activeElement===c&&(o.preventDefault(),l?.focus())}}},!0),this.render()}call(t,e){try{Promise.resolve(this.callbacks[t]?.(e)).catch(n=>this.setStatus(n.message||"联机操作失败，请重试。",!0))}catch(n){this.setStatus(n.message||"联机操作失败，请重试。",!0)}}config(){const t={playerName:Rt("multiplayer-name").value.trim()};try{localStorage.setItem(Uc,JSON.stringify(t))}catch{}return t}open(){this.shown||(this.previousFocus=document.activeElement),this.shown=!0,Rt("multiplayer-modal").hidden=!1,document.body.classList.add("modal-open"),Rt("multiplayer-close").focus({preventScroll:!0})}close(){this.shown=!1,Rt("multiplayer-modal").hidden=!0,document.querySelector(".modal-layer:not([hidden])")||document.body.classList.remove("modal-open"),this.previousFocus?.focus?.({preventScroll:!0})}setStatus(t,e=!1){Rt("multiplayer-status").textContent=t||"",Rt("multiplayer-status").classList.toggle("error",!!e),Rt("multiplayer-status").setAttribute("role",e?"alert":"status")}setBusy(t){this.render({busy:t})}render(t={}){Object.assign(this.model,t);const{connected:e,busy:n,room:i,rooms:r,playerId:o,roomConnected:a,playing:l}=this.model;if((t.status!==void 0||typeof t.error=="string")&&this.setStatus(typeof t.error=="string"?t.error:t.status,!!t.error),Rt("multiplayer-modal").setAttribute("aria-busy",String(!!n)),Rt("multiplayer-lobby").hidden=!!i,Rt("multiplayer-room").hidden=!i,Rt("multiplayer-close").disabled=!!n,Rt("multiplayer-connect").textContent=e?"联机服务已连接":n?"正在连接…":"连接联机服务",Rt("multiplayer-connect").disabled=!!(n||e),Rt("multiplayer-name").disabled=!!(n||e),Rt("multiplayer-refresh").disabled=!!(n||!e||i),Rt("multiplayer-create").disabled=!!(n||!e||i),Rt("multiplayer-room-name").disabled=!!(n||i),Rt("multiplayer-max-players").disabled=!!(n||i),Rt("multiplayer-return").hidden=!i,Rt("multiplayer-leave").hidden=!i,Rt("multiplayer-leave").disabled=!!n,Rt("multiplayer-room-leave").disabled=!!n,Rt("multiplayer-resume").hidden=!l,Rt("multiplayer-resume").disabled=!!n,Rt("multiplayer-badge").hidden=!i||!l,this.renderRooms(e?r||[]:[],{busy:n,connected:e}),!i)return;const c=Nc(i),h=String(i.ownerId)===String(o);Rt("multiplayer-current-name").textContent=c.name,Rt("multiplayer-current-count").textContent=`${c.count} / ${c.max} 人`,Rt("multiplayer-room-code").textContent=`房间号：${c.code}${a?"":" · 正在确认连接…"}`,Rt("multiplayer-badge").textContent=`联机 · ${c.count} / ${c.max} 人`,Rt("multiplayer-badge").title=c.name,Rt("multiplayer-start").hidden=!h||l,Rt("multiplayer-start").disabled=!!(n||!a||!c.players.length),Rt("multiplayer-waiting").textContent=l?"游戏进行中。打开菜单时，其他玩家仍可继续游玩。":h?"你是房主。朋友加入后，点击「开始游戏」一起进入新世界。":"已加入房间，等待房主开始游戏…",Rt("multiplayer-member-list").replaceChildren(...c.players.map(d=>{const u=document.createElement("li"),m=document.createElement("span");m.textContent=Gh(d);const g=document.createElement("small");return g.textContent=`${String(d.playerId)===String(o)?"我 · ":""}${String(d.playerId)===String(i.ownerId)?"房主":"玩家"}`,u.append(m,g),u}))}renderRooms(t,{busy:e,connected:n}){const i=Rt("multiplayer-room-list"),r=t.map(o=>{const a=Nc(o),l=a.count>=a.max,c=document.createElement("li");c.className="multiplayer-room-row";const h=document.createElement("div");h.className="multiplayer-room-copy";const d=document.createElement("strong");d.textContent=a.name;const u=document.createElement("small");u.textContent=`房主：${a.owner} · ${a.count} / ${a.max} 人 · ${a.playing?"游戏中":l?"已满员":"等待开始"}`,h.append(d,u);const m=document.createElement("button");return m.className="secondary",m.textContent=a.playing?"游戏中":l?"已满员":"加入",m.disabled=!!(e||a.playing||l||!n),m.setAttribute("aria-label",`加入${a.name}，房主${a.owner}`),m.addEventListener("click",()=>this.call("join",a.code)),c.append(h,m),c});if(!r.length){const o=document.createElement("li");o.className="multiplayer-empty",o.textContent=n?"还没有公开房间。创建一个，等朋友来加入吧！":"连接后即可查看当前房间。",r.push(o)}i.replaceChildren(...r)}}class __{constructor(t){this.callbacks=t,this.session=null,this.rooms=[],this.busy=!1,this.running=!1,this.status="连接后即可查看当前房间。",this.disposed=!1,this.ui=new g_({callbacks:{open:()=>this.open(),close:()=>this.close(),connect:e=>this.action(()=>this.connect(e)),refresh:()=>this.action(()=>this.refresh()),create:e=>this.action(async()=>{await this.session.createRoom({...e,seed:crypto.randomUUID(),mode:"creative"}),this.setStatus("房间已创建，等待朋友加入；由房主开始游戏。")}),join:e=>this.action(async()=>{await this.session.joinRoom(e),this.setStatus("已加入房间，等待房主开始游戏。")}),start:()=>this.action(async()=>{await this.session.startGame(),this.changed()}),leave:()=>this.action(()=>this.leave()),returnToRoom:()=>this.open()}}),this.timer=setInterval(()=>{!this.busy&&this.ui.shown&&this.session?.connected&&this.action(()=>this.session.room?this.session.refreshRoom():this.refresh(),!0)},6e3),this.render()}setStatus(t,e=!1){this.status=t,this.error=e,this.render()}render(){const t=this.session;this.ui.render({connected:!!t?.connected,busy:this.busy,room:t?.room,roomConnected:!!t?.roomConnected,rooms:this.rooms,playerId:t?.playerId,playing:this.running,status:this.status,error:this.error})}async action(t,e=!1){if(!this.busy){this.busy=!0,this.render();try{await t()}catch(n){const i=n?.message||"联机操作失败，请重试。";this.setStatus(i,!0),e||this.callbacks.onError?.(i)}finally{this.busy=!1,this.render()}}}open(){this.callbacks.beforeOpen?.(),this.ui.open(),this.render()}close(){this.busy||(this.running?(this.ui.close(),this.callbacks.onResume?.()):this.session?this.action(async()=>{await this.leave(),this.ui.close()}):this.ui.close())}async connect(t){if(this.session?.connected)return;this.session&&(await this.session.disconnect().catch(()=>{}),this.session=null),this.setStatus("正在连接园区游客联机服务…");const{sdk:e,config:n}=await Jh(()=>this.dispose());if(this.disposed)throw new Error("联机连接已取消。");const i=new m_(e,{onState:()=>{this.session===i&&this.changed()},onError:r=>{this.session===i&&this.setStatus(r.message||"联机连接发生错误。",!0)},onMessage:r=>{this.session===i&&this.callbacks.onMessage?.(r)}});this.session=i;try{await i.connect({...n,appVersion:"1.0.0",playerName:t.playerName?.trim().slice(0,20)||"方境玩家"}),this.setStatus("已连接，选择一个房间加入，或创建自己的房间。"),await this.refresh()}catch(r){throw await i.disconnect().catch(()=>{}),this.session===i&&(this.session=null),r}}async refresh(){!this.session?.connected||this.session.room||(this.rooms=await this.session.listRooms(),this.render())}changed(){const t=this.session;if(this.running&&(!t?.room||t.closed||!t.connected||t.room.ownerId!==this.ownerId)){this.endedRoom=t?.room,this.stop("房主离开或房间连接已结束，已返回单人世界。"),t?.room&&t.leaveRoom().catch(()=>t.disconnect().catch(()=>{})),this.callbacks.onState?.(t),this.render();return}if(!this.running&&t?.roomConnected&&t.room!==this.endedRoom&&t.metadata?.phase==="playing"){this.running=!0,this.ownerId=t.room.ownerId,this.ui.close();try{this.callbacks.onStart(t)}catch(e){this.endedRoom=t.room,this.stop("多人世界加载失败，已返回单人世界。"),this.setStatus(e.message||"多人世界加载失败。",!0),t.leaveRoom().catch(()=>{})}}this.callbacks.onState?.(t),this.render()}stop(t){this.running&&(this.running=!1,this.ownerId=null,this.callbacks.onStop?.(t),this.setStatus(t))}async leave(){const t=this.session;this.session=null,this.stop("已离开房间，单人世界已恢复。"),this.rooms=[],this.render();try{t?.room&&await t.leaveRoom()}finally{await t?.disconnect(),this.setStatus("已离开房间。重新连接可查看公开房间。")}}dispose(){this.disposed=!0,clearInterval(this.timer);const t=this.session;return this.session=null,t?.disconnect().catch(()=>{})}}const kc="blocklands:world:1",Ts=6,Fc=2e5,v_=4096,Kn=s=>Number.isSafeInteger(s)&&s>=0;function y_(s){try{return String(JSON.parse(s.customPlayerProperties||"{}").name||s.playerId).slice(0,24)}catch{return String(s.playerId).slice(0,24)}}function Oc(s){if(!s||typeof s!="object")return null;const t=s.position||s;return!["x","z"].every(e=>Number.isFinite(t[e])&&Math.abs(t[e])<=30000001)||!Number.isFinite(t.y)||Math.abs(t.y)>1e4||!Number.isFinite(s.yaw)||!Number.isFinite(s.pitch)?null:{position:{x:t.x,y:t.y,z:t.z},yaw:s.yaw%(Math.PI*2),pitch:Math.max(-1.52,Math.min(1.52,s.pitch)),walking:!!s.walking}}class x_{constructor({playerId:t,ownerId:e,epoch:n,send:i,getEdits:r=()=>[],applyEdit:o=()=>{},applySnapshot:a=()=>{},validEdit:l=()=>!0,onPlayers:c=()=>{},onTime:h=()=>{},onReady:d=()=>{},onError:u=()=>{}}){this.playerId=t,this.ownerId=e,this.epoch=n,this.send=i,this.getEdits=r,this.applyEdit=o,this.applySnapshot=a,this.validEdit=l,this.onPlayers=c,this.onTime=h,this.onReady=d,this.onError=u,this.members=new Map,this.remotes=new Map,this.poseSequences=new Map,this.operations=new Map,this.revision=0,this.sequence=0,this.operation=0,this.snapshotSequence=0,this.elapsed=0,this.poseElapsed=0,this.timeElapsed=0,this.sendElapsed=0,this.clock=60,this.snapshot=null,this.snapshotQueue=[],this.snapshotCooldown=new Map,this.pending=new Map,this.localOperations=new Map,this.ready=!1,this.started=!1,this.closed=!1,this.applyingRemote=!1,this.lastSnapshotRequest=-1/0,this.requestId=null,this.awaitingSnapshot=!1}get isOwner(){return this.playerId===this.ownerId}emit(t,e={},n){if(this.closed)return!1;try{return this.send({protocol:kc,epoch:this.epoch,type:t,...e},n),!0}catch(i){return this.onError(i),!1}}setMembers(t){this.members=new Map((t||[]).filter(e=>typeof e?.playerId=="string").map(e=>[e.playerId,{...e,name:y_(e)}]));for(const e of this.remotes.keys())this.members.has(e)||this.remotes.delete(e);for(const e of this.poseSequences.keys())this.members.has(e)||this.poseSequences.delete(e);for(const e of this.operations.keys())this.members.has(e)||this.operations.delete(e);this.snapshotQueue=this.snapshotQueue.filter(e=>this.members.has(e.target)),this.publishPlayers()}publishPlayers(){this.onPlayers([...this.remotes].map(([t,e])=>({playerId:t,name:this.members.get(t)?.name||t,...e})))}start(){this.closed||this.started||(this.started=!0,this.isOwner?(this.ready=!0,this.onReady()):this.requestSnapshot(!0))}resync(){if(!(this.closed||!this.started)){if(this.isOwner){this.emit("time",{time:this.clock,revision:this.revision});return}this.ready=!1,this.pending.clear(),this.localOperations.clear(),this.requestSnapshot(!0)}}requestSnapshot(t=!1){if(!(this.isOwner||this.closed)){if(!t&&this.elapsed-this.lastSnapshotRequest<1){this.awaitingSnapshot=!0;return}this.lastSnapshotRequest=this.elapsed,this.awaitingSnapshot=!0,this.requestId=`${this.playerId}:${++this.snapshotSequence}`,this.snapshot=null,this.emit("snapshot-request",{requestId:this.requestId},this.ownerId)}}valid(t){return Array.isArray(t)&&t.length===4&&t.every(Number.isInteger)&&t[1]>0&&t[3]>=0&&this.validEdit(t)}apply(t){this.applyingRemote=!0;try{this.applyEdit([...t])}finally{this.applyingRemote=!1}}localBlockChange(t){if(!this.ready||this.closed||this.applyingRemote)return;const e=Array.isArray(t)?t:[t.x,t.y,t.z,t.id];if(this.valid(e))if(this.isOwner)this.commit(e);else{const n=++this.operation;this.localOperations.set(n,this.elapsed),this.emit("edit-request",{operation:n,edit:e},this.ownerId)||this.requestSnapshot()}}commit(t,e=this.playerId,n=0){this.apply(t),this.revision++,this.emit("edit",{revision:this.revision,edit:t,origin:e,operation:n})}queueSnapshot(t,e){if(typeof e!="string"||e.length>128||this.elapsed-(this.snapshotCooldown.get(t)??-1/0)<.5)return;const n=this.getEdits();if(!Array.isArray(n)||n.length>Fc){this.emit("snapshot-error",{requestId:e},t);return}this.snapshotCooldown.set(t,this.elapsed),this.snapshotQueue=this.snapshotQueue.filter(a=>a.target!==t);const i=Math.ceil(n.length/Ts),r=this.revision,o=(a,l)=>this.snapshotQueue.push({target:t,type:a,data:{requestId:e,...l}});o("snapshot-begin",{total:i,revision:r,time:this.clock});for(let a=0;a<i;a++)o("snapshot-chunk",{index:a,edits:n.slice(a*Ts,(a+1)*Ts).map(l=>[...l])});o("snapshot-end",{})}receive(t,e){if(!(this.closed||!this.started||!t||t.protocol!==kc||t.epoch!==this.epoch||e===this.playerId||!this.members.has(e))){if(t.type==="pose"){const n=Oc(t.pose);if(!n||!Kn(t.sequence)||t.sequence<=(this.poseSequences.get(e)??-1))return;this.poseSequences.set(e,t.sequence),this.remotes.set(e,n),this.publishPlayers();return}if(this.isOwner){t.type==="snapshot-request"&&this.queueSnapshot(e,t.requestId),t.type==="edit-request"&&this.valid(t.edit)&&Kn(t.operation)&&t.operation>(this.operations.get(e)??-1)&&(this.operations.set(e,t.operation),this.commit(t.edit,e,t.operation));return}if(e===this.ownerId){if(t.type==="time"&&Number.isFinite(t.time)&&t.time>=0&&Kn(t.revision)){this.clock=t.time,this.onTime(this.clock),this.ready&&!this.awaitingSnapshot&&t.revision>this.revision&&this.requestSnapshot();return}if(t.type==="edit"&&this.valid(t.edit)&&Kn(t.revision)){if(t.origin===this.playerId&&Kn(t.operation)&&this.localOperations.delete(t.operation),t.revision<=this.revision&&this.ready)return;!this.ready||this.awaitingSnapshot||t.revision!==this.revision+1?(this.pending.size>=v_&&this.pending.clear(),this.pending.set(t.revision,[...t.edit]),this.awaitingSnapshot||this.requestSnapshot()):(this.apply(t.edit),this.revision=t.revision);return}if(t.requestId===this.requestId){if(t.type==="snapshot-error"){this.onError(new Error("房间世界过大，无法同步，请由房主重新创建房间。"));return}if(t.type==="snapshot-begin"){if(!Kn(t.revision)||!Kn(t.total)||t.total>Math.ceil(Fc/Ts)||!Number.isFinite(t.time)||t.time<0)return;this.snapshot={total:t.total,revision:t.revision,time:t.time,chunks:new Map,lastChunk:this.elapsed}}else if(t.type==="snapshot-chunk"&&this.snapshot){if(!Kn(t.index)||t.index>=this.snapshot.total||!Array.isArray(t.edits)||t.edits.length>Ts||!t.edits.every(n=>this.valid(n)))return;this.snapshot.chunks.set(t.index,t.edits.map(n=>[...n])),this.snapshot.lastChunk=this.elapsed}else t.type==="snapshot-end"&&this.snapshot&&this.finishSnapshot()}}}}finishSnapshot(){const t=this.snapshot;if(t.chunks.size!==t.total){this.requestSnapshot();return}const e=[];for(let n=0;n<t.total;n++)e.push(...t.chunks.get(n));this.applyingRemote=!0;try{this.applySnapshot(e)}finally{this.applyingRemote=!1}this.revision=t.revision,this.clock=t.time,this.onTime(this.clock),this.snapshot=null;for(const n of[...this.pending.keys()].sort((i,r)=>i-r)){const i=this.pending.get(n);if(n<=this.revision){this.pending.delete(n);continue}if(n!==this.revision+1){this.requestSnapshot(!0);return}this.apply(i),this.revision=n,this.pending.delete(n)}this.awaitingSnapshot=!1,this.requestId=null,this.localOperations.clear(),this.ready||(this.ready=!0,this.onReady())}tick(t,e,n=this.clock){if(!(this.closed||!this.started||!Number.isFinite(t)||t<0)){if(t=Math.min(t,.25),this.elapsed+=t,this.poseElapsed+=t,this.timeElapsed+=t,this.sendElapsed+=t,this.isOwner&&Number.isFinite(n)&&n>=0&&(this.clock=n),this.poseElapsed>=.1&&this.ready){this.poseElapsed%=.1;const i=Oc(e);i&&this.emit("pose",{sequence:++this.sequence,pose:i})}if(this.isOwner&&this.timeElapsed>=1&&(this.timeElapsed%=1,this.emit("time",{time:this.clock,revision:this.revision})),this.isOwner&&this.sendElapsed>=.05){const i=Math.min(4,Math.floor(this.sendElapsed/.05));this.sendElapsed%=.05;for(let r=0;r<i&&this.snapshotQueue.length;r++){const o=this.snapshotQueue.shift();this.emit(o.type,o.data,o.target)}}!this.isOwner&&(this.awaitingSnapshot&&!this.snapshot&&this.elapsed-this.lastSnapshotRequest>3||this.snapshot&&this.elapsed-this.snapshot.lastChunk>8)&&this.requestSnapshot(),!this.isOwner&&!this.awaitingSnapshot&&[...this.localOperations.values()].some(i=>this.elapsed-i>3)&&this.requestSnapshot()}}dispose(){this.closed=!0,this.ready=!1,this.snapshot=null,this.snapshotQueue.length=0,this.pending.clear(),this.localOperations.clear(),this.members.clear(),this.remotes.clear(),this.poseSequences.clear(),this.operations.clear(),this.onPlayers([])}}const zc=["#3fa8bd","#df8c53","#9c73c7","#71a65c","#dbbe53","#cb698d","#7895d4"];function M_(s){let t=0;for(const e of s)t=Math.imul(t,31)+e.charCodeAt(0)>>>0;return zc[t%zc.length]}function Bc(s){const t=document.createElement("canvas");t.width=512,t.height=80;const e=t.getContext("2d");e.fillStyle="#142129cc",e.fillRect(0,4,t.width,68),e.font="bold 32px sans-serif",e.textAlign="center",e.textBaseline="middle",e.fillStyle="#fff",e.fillText(String(s).slice(0,24),256,40,488);const n=new hs(t);return n.colorSpace=Re,n}class S_{constructor(t){this.scene=t,this.players=new Map,this.elapsed=0}create(t){const e=new de;e.name=`player:${t.playerId}`;const n={skin:new He({color:"#c99c78"}),shirt:new He({color:M_(t.playerId)}),trousers:new He({color:"#3c496d"}),hair:new He({color:"#503d30"}),eyes:new _n({color:"#222c37"})},i=[],r=(d,u,m,g,_,p,f,M=e)=>{const b=new tn(d,u,m);i.push(b);const S=new me(b,n[g]);return S.position.set(_,p,f),M.add(S),S};r(.56,.65,.3,"shirt",0,1.025,0);const o=new de;o.position.y=1.6,e.add(o),r(.49,.46,.46,"skin",0,0,0,o),r(.5,.13,.47,"hair",0,.18,0,o),r(.065,.055,.015,"eyes",-.11,.025,-.237,o),r(.065,.055,.015,"eyes",.11,.025,-.237,o);const a=[];for(const d of[-1,1]){const u=new de;u.position.set(d*.385,1.35,0),e.add(u),r(.2,.4,.28,"shirt",0,-.2,0,u),r(.2,.25,.28,"skin",0,-.525,0,u);const m=new de;m.position.set(d*.145,.7,0),e.add(m),r(.25,.7,.29,"trousers",0,-.35,0,m),a.push({arm:u,leg:m,side:d})}const l=Bc(t.name),c=new Ah({map:l,depthWrite:!1}),h=new Mg(c);return h.position.y=2.18,h.scale.set(2.35,.367,1),e.add(h),e.position.set(t.position.x,t.position.y,t.position.z),e.rotation.y=t.yaw,this.scene.add(e),{group:e,head:o,limbs:a,geometries:i,materials:Object.values(n),labelMaterial:c,texture:l,name:t.name,target:t}}sync(t){const e=new Set;for(const n of t||[]){if(!n?.position||typeof n.playerId!="string")continue;e.add(n.playerId);let i=this.players.get(n.playerId);i||(i=this.create(n),this.players.set(n.playerId,i)),i.target={...n,position:{...n.position}},i.name!==n.name&&(i.texture.dispose(),i.texture=Bc(n.name),i.labelMaterial.map=i.texture,i.labelMaterial.needsUpdate=!0,i.name=n.name)}for(const[n,i]of this.players)e.has(n)||(this.remove(i),this.players.delete(n))}update(t){if(!Number.isFinite(t)||t<0)return;t=Math.min(t,.25),this.elapsed+=t;const e=1-Math.exp(-14*t);for(const n of this.players.values()){const{group:i,target:r,head:o,limbs:a}=n,l=r.position,h=Math.hypot(i.position.x-l.x,i.position.y-l.y,i.position.z-l.z)>12?1:e;i.position.x+=(l.x-i.position.x)*h,i.position.y+=(l.y-i.position.y)*h,i.position.z+=(l.z-i.position.z)*h;const d=Math.atan2(Math.sin(r.yaw-i.rotation.y),Math.cos(r.yaw-i.rotation.y));i.rotation.y+=d*e,o.rotation.x+=(r.pitch-o.rotation.x)*e;const u=r.walking?Math.sin(this.elapsed*10)*.55:0;for(const{arm:m,leg:g,side:_}of a)m.rotation.x+=(u*_-m.rotation.x)*e,g.rotation.x+=(-u*_-g.rotation.x)*e}}remove(t){this.scene.remove(t.group);for(const e of t.geometries)e.dispose();for(const e of t.materials)e.dispose();t.texture.dispose(),t.labelMaterial.dispose()}dispose(){for(const t of this.players.values())this.remove(t);this.players.clear()}}const hn=new iu,ei=new su,Wh=new ru(hn,ei);lu(Wh);const be=new s_,ja=new Jg,Gr=ja.load(),b_=ja.lastError,Ia=document.getElementById("world-canvas"),E_=()=>String(crypto.getRandomValues(new Uint32Array(1))[0]);let Zt,bt,jt,J,Ye,Se,en,fn,fe,lt,te="home",Ri=!1,Fn=!!Gr,Ue=Gr?.time??60,Dr=0,Fo=0,Oo=0,Is=0,Hc=0,zo=!1,Ka,Us=null,Ti,Sn,Pi,La=null,we=!1,ni=!1,ti=!1;function Me(){jt.setHeldBlock(J.mode==="creative"||J.count(J.selectedId)>0?J.selectedId:null),lt&&(lt.updateHotbar(J,jt),lt.modal==="inventory-modal"&&lt.updateInventory(J,jt),lt.modal==="chest-modal"&&lt.updateChest(fn.chest(Us),J,jt))}function Yr(s,t=null){Pi?.dispose(),Pi=null,jt?.dispose(),Zt?.dispose(),fn=null;const e=matchMedia("(pointer:coarse)").matches;Zt=new _u({seed:s,registry:hn,events:ei,edits:t?.edits,generationVersion:t?t.generationVersion??(t.version===1?1:2):3,streamRadius:e?3:4,deferredStreaming:!0,position:t?.player,waterFlow:t?.waterFlow}),bt=new Fg(Zt),bt.yaw=.45,bt.pitch=-.12,t&&(Zt.updateStreaming(t.player),bt.restore(t.player)),jt=new kg({canvas:Ia,world:Zt,registry:hn,coarse:e}),Ye=new Hh({world:Zt,player:bt,registry:hn,onPickup:n=>{J.collectItem(n.id,n.count),be.play("pickup"),Me(),lt?.showPickup(n.id,n.count,jt),ei.emit("item:pickup",{...n,mode:J.mode})}}),fn=new Xg({world:Zt,registry:hn,drops:Ye}),Se=new t_({world:Zt,player:bt,onHurt:()=>{be.play("hurt"),lt?.showHurt()},onDeath:n=>C_(n)}),J=new Qg({world:Zt,player:bt,registry:hn,events:ei,drops:Ye,survival:Se,onEffect:(n,i)=>{be.play(n),n==="mine"&&jt.burst(i.x,i.y,i.z,i.id),(n==="place"||n==="crystal")&&jt.swing(),Me()},onMessage:n=>lt?.toast(n)}),J.survival=Se,J.mode="survival",J.hotbar=[4,7,15,120,122,25,16,105,109],en=new Vg({world:Zt,player:bt,registry:hn,drops:Ye,survival:Se,onEffect:n=>be.play(typeof n=="string"?n:"hit")}),t&&(J.mode=t.mode,J.selected=t.selected,J.inventory={...t.inventory||{}},t.hotbar&&(J.hotbar=t.hotbar.map((n,i)=>hn.get(n)&&![0,10,11,28].includes(n)?n:J.hotbar[i])),J.restoreProgression(t.progression),Ye.restore(t.drops),Se.restore(t.survival),fn.restore(t.objects),en.restore(t.creatures)),J.normalizeHotbar(),jt.syncDrops(Ye.items),jt.syncCreatures(en.entities,en.projectiles),Ue=t?.time??60,Dr=0,Us=null,ei.emit("game:ready",{world:Zt,player:bt})}ei.on("world:block-change",s=>{if(we){Sn?.localBlockChange(s);return}s.previous!==s.id&&[29,30].includes(s.previous)&&fn?.breakBlock({...s,id:s.previous}),s.previous===16&&s.id!==16&&J?.world===Zt&&J.crafting.breakFurnace(s)});function Xh(){return{version:2,generationVersion:Zt.generationVersion,seed:Zt.seed,edits:Zt.getEdits(),player:bt.snapshot(),selected:J.selected,mode:J.mode,time:Ue,inventory:J.inventory,hotbar:J.hotbar,drops:Ye.snapshot(),survival:Se.snapshot(),progression:J.snapshotProgression(),creatures:en.snapshot(),objects:fn.snapshot(),waterFlow:Zt.getFlowState()}}function nn(s=!1){if(we)return s&&lt.toast("多人世界由房间临时共享，退出后恢复单人存档"),!1;if(!Ri)return!1;const t=Xh(),e=ja.save(t);return document.getElementById("pause-save-status").textContent=e?"进度已保存到本机":"本机存储不可用",e?(Fn=!0,zo=!1,ei.emit("game:save",{data:t}),s&&lt.toast("世界、物品与生存进度已保存")):(s||!zo)&&(zo=!0,lt.toast("保存失败：浏览器存储不可用或空间不足")),e}function Za(){jt.update(0,{position:bt.position,yaw:bt.yaw,pitch:bt.pitch,time:Ue/600,active:!0}),lt.updateHUD(bt,Ue,null,0,Se,Zt,J)}function w_(){if(lt.closeModal(),Ri=!0,lt.setScreen("playing"),lt.updateMode(J.mode),Za(),be.unlock(),Is=performance.now(),Se.dead&&J.mode!=="creative"){te="dead",fe.setActive(!1),lt.showDeath(Se.lastCause,bt.position);return}te="playing",fe.setActive(!0),be.setMusicActive(!0),Fn||(lt.toast("先采集原木 → 制作工作台和木镐 · E 查看配方"),nn())}function As(){te!=="playing"&&!(we&&te==="syncing")||(te="paused",be.setMusicActive(!1),fe.setActive(!1),J.reset(),jt.setTarget(null),nn(),lt.openModal("pause-modal"),document.getElementById("pause-description").textContent=we?"联机世界继续运行，其他玩家仍可建造":"游戏已暂停")}function Ls(){we&&(!ni||!ti)||Se.dead&&J.mode!=="creative"||(lt.closeModal(),te="playing",J.reset(),fe.setActive(!0),be.setMusicActive(!0),be.unlock(),Is=performance.now())}function Da(s="items",t=null){te!=="playing"&&te!=="inventory"||(J.crafting.activeFurnace=t?.id===16?{x:t.x,y:t.y,z:t.z}:null,te="inventory",fe.setActive(!1),J.reset(),jt.setTarget(null),lt.inventoryTab=s,lt.updateInventory(J,jt),lt.openModal("inventory-modal"))}function T_(){if(we){Ti.action(()=>Ti.leave());return}nn(),be.setMusicActive(!1),fe.setActive(!1),te="home",lt.closeModal(),lt.setScreen("home"),lt.updateWorld(Zt.seed,Fn),jt.setTarget(null)}function Vc(s,t=!1){J.select(s,t),be.play("select"),Me()}function jr(){const s=Math.cos(bt.pitch);return{x:-Math.sin(bt.yaw)*s,y:Math.sin(bt.pitch),z:-Math.cos(bt.yaw)*s}}function Ja(){return{x:bt.position.x,y:bt.position.y+1.62,z:bt.position.z}}function qh(){return Ho(Zt,Ja(),jr(),J.mode==="creative"?6:4.5)}function $h(s=qh()){if(te!=="playing"||J.placeCooldown>0)return;J.placeCooldown=.28;const t=hn.get(J.selectedId);if(we&&s&&!fe.sprint&&[15,16,29,30].includes(s.id)){lt.toast("多人创造模式中，工作台、熔炉、床和箱子用作建造方块");return}if(we&&J.selectedId===115){lt.toast("多人创造模式支持共同建造");return}if(s&&!fe.sprint){if(s.id===15||s.id===16){Da(s.id===15?"craft":"smelt",s);return}if(s.id===30){Us={x:s.x,y:s.y,z:s.z},te="chest",fe.setActive(!1),J.reset(),jt.setTarget(null),lt.updateChest(fn.chest(Us),J,jt),lt.openModal("chest-modal");return}if(s.id===29){if(!fn.setSpawn(s)){lt.toast("床边需要两格高的空地");return}Ue/600%1>.5?en.entities.some(i=>i.hostile&&Math.hypot(i.position.x-bt.position.x,i.position.z-bt.position.z)<12)?lt.toast("附近有怪物，无法入睡；重生点已设置"):(Ue=(Math.floor(Ue/600)+1)*600+60,lt.toast("一觉到天亮 · 重生点已设置")):lt.toast("重生点已设置 · 夜晚可在床边睡觉"),nn();return}}if(t?.kind==="food"||t?.kind==="armor"){J.useSelected(),Me();return}if(J.selectedId===115){if(J.mode!=="creative"&&(J.count(115)<1||J.count(114)<1)){lt.toast("需要弓和箭");return}en.shoot(Ja(),jr(),6)&&(J.mode!=="creative"&&(J.inventory[114]=J.count(114)-1,J.damageTool(1)),jt.swing(),be.play("shoot"),Me());return}s&&J.placeBlock(s)}function A_(){if(we||te!=="playing"||J.count(J.selectedId)<1)return;const s=jr(),t=bt.position,e=Ye.spawn(J.selectedId,{x:t.x+s.x*.6,y:t.y+1.2,z:t.z+s.z*.6});e&&(e.velocity={x:s.x*4,y:2+s.y*2,z:s.z*4},J.inventory[J.selectedId]--,Me())}function C_(s){if(!J||te==="dead")return;te="dead",be.setMusicActive(!1),fe?.setActive(!1),J.reset(),jt.setTarget(null);const t=bt.position;for(const[e,n]of Object.entries(J.inventory))n>0&&Ye.spawn(Number(e),{x:t.x,y:Math.max(.5,t.y+.6),z:t.z},n);Se.armorId&&Ye.spawn(Se.armorId,{x:t.x,y:Math.max(.5,t.y+.6),z:t.z}),J.inventory={},Se.armor=0,Se.armorId=null,Me(),lt.showDeath(s,t),nn()}function R_(){Se.respawn(fn.getSpawn()),Zt.updateStreaming(bt.position),jt.rebuildDirtyChunks(),jt.syncDrops(Ye.items),Me(),Za(),Ls(),nn()}async function P_(s){if(!we){document.getElementById("confirm-regenerate").disabled=!0,document.getElementById("loading").hidden=!1,lt.closeModal(),await new Promise(t=>requestAnimationFrame(()=>requestAnimationFrame(t)));try{const t=J.mode;Yr(s),J.mode=t,Fn=!1,Ri=!0,nn(),Ri=!1,lt.updateMode(t),lt.updateWorld(s,!1),Me(),lt.toast("新世界已就绪 · 出发寻找远方的奇观")}catch(t){Qa(t)}document.getElementById("loading").hidden=!0,document.getElementById("confirm-regenerate").disabled=!1}}function Qa(s){console.error(s),cancelAnimationFrame(Ka),be.setMusicActive(!1),fe?.setActive(!1),document.getElementById("loading").hidden=!0,document.getElementById("fatal").hidden=!1,document.getElementById("fatal-message").textContent=/WebGL|context/i.test(String(s))?"当前浏览器无法启用 WebGL，请使用支持硬件加速的浏览器。":`加载世界时遇到问题：${s.message||s}`}function I_(s){nn(),La={data:structuredClone(Xh()),started:Ri,hasSave:Fn},we=!0,ni=!1,ti=!0,fe.setActive(!1),te="syncing",be.setMusicActive(!1),lt.closeModal();const t=s.metadata;Yr(t.seed),J.mode="creative",Ri=!0;const e=[...s.room.players].sort((i,r)=>i.playerId.localeCompare(r.playerId));if(e.length>1){const i=Math.max(0,e.findIndex(o=>o.playerId===s.playerId))/e.length*Math.PI*2,r=Zt.getSpawn();bt.position.x=r.x+Math.sin(i)*3,bt.position.z=r.z+Math.cos(i)*3,bt.position.y=Zt.getSurfaceY(Math.floor(bt.position.x),Math.floor(bt.position.z))+1.02,bt.yaw=i}J.hotbar=[1,2,3,4,7,8,9,13,25],lt.updateMode("creative"),lt.updateWorld(Zt.seed,!1),lt.setScreen("playing"),Me(),Za(),document.getElementById("save-button").hidden=!0,document.getElementById("return-button").hidden=!0,document.getElementById("pause-save-status").textContent="房间临时世界 · 不写入单人存档",Pi=new S_(jt.scene);const n=Zt;Sn=new x_({playerId:s.playerId,ownerId:s.room.ownerId,epoch:t.runId||t.seed,send:(i,r)=>s.sendMessage(i,r),getEdits:()=>n.getEdits(),applyEdit:i=>n.applyEdits([i]),applySnapshot:i=>n.replaceEdits(i),validEdit:i=>Array.isArray(i)&&i.length===4&&n.inBounds(...i.slice(0,3))&&i[1]>0&&i[3]!==11&&hn.get(i[3])?.kind==="block",onPlayers:i=>Pi?.sync(i),onTime:i=>{Ue=i},onReady:()=>{!we||Zt!==n||(ni=!0,te=lt.modal==="inventory-modal"?"inventory":lt.modal==="chest-modal"?"chest":"paused",!lt.modal&&!Ti?.ui.shown&&Ls(),lt.toast("多人创造世界已就绪 · E 选择方块，与朋友一起建造"))},onError:i=>{lt.toast(i?.message||"多人同步中断，请重新加入房间"),ni||Ti?.setStatus("正在等待房主同步世界，可离开后重新加入。",!0)}}),Sn.setMembers(s.room.players),Sn.start(),ni||lt.toast("正在同步房主的世界…")}function L_(s){Sn?.dispose(),Sn=null,ni=ti=!1,Pi?.dispose(),Pi=null,fe.setActive(!1),lt.closeModal(),be.setMusicActive(!1),we=!1;const t=La;La=null,t&&(Yr(t.data.seed,t.data),Ri=t.started,Fn=t.hasSave),te="home",lt.setScreen("home"),lt.updateMode(J.mode),lt.updateWorld(Zt.seed,Fn),Me(),document.getElementById("save-button").hidden=!1,document.getElementById("return-button").hidden=!1,document.getElementById("pause-save-status").textContent=Fn?"进度已保存到本机":"自动保存已开启",s&&lt.toast(s)}function Yh(s){if(Ka=requestAnimationFrame(Yh),document.hidden){Is=s;return}const t=Math.min((s-(Is||s))/1e3,.05);Is=s;try{if(Zt.updateStreaming(bt.position),we&&(Ue+=t,Pi?.update(t)),te==="playing"){we||(Ue+=t);const e=fe.consumeLook();if(bt.yaw-=e.x,bt.pitch-=e.y,bt.update(t,Se.hunger<=6&&J.mode!=="creative"?{...fe,sprint:!1}:fe,{mode:J.mode}),Se.update(t,{input:fe,mode:J.mode}),te==="playing"){if(we||(Zt.update(t),en.update(t,{time:Ue/600,mode:J.mode})),te!=="playing")return;const n=qh(),i=en.getTarget(Ja(),jr(),4,n?.distance??1/0);fe.mine&&i&&en.attack(i,J.attackDamage())&&(J.damageTool(1),jt.swing(),Me()),J.update(t,{mine:fe.mine&&!i,place:!1},n),fe.place&&$h(n),Ye.update(t),jt.syncDrops(Ye.items),jt.syncCreatures(en.entities,en.projectiles),jt.setTarget(i?null:n,J.progress),jt.update(t,{position:bt.position,yaw:bt.yaw,pitch:bt.pitch,time:Ue/600,active:!0,walking:bt.walking&&bt.grounded,mining:fe.mine}),Oo+=t,Oo>.08&&(lt.updateHUD(bt,Ue,n,J.progress,Se,Zt,J,i?.entity),Oo=0),ei.emit("game:tick",{dt:t,time:Ue,world:Zt,player:bt}),Fo+=t,bt.walking&&bt.grounded&&Fo>(fe.sprint?.28:.4)&&(be.play("step"),Fo=0),Dr+=t,Dr>15&&(nn(),Dr=0)}}else if(te==="home"){Hc+=t;const e=bt.position;jt.update(t,{position:{x:e.x+10,y:e.y+9,z:e.z+10},yaw:.53+Math.sin(Hc*.035)*.035,pitch:-.28,time:.22})}jt.rebuildDirtyChunks(),jt.render()}catch(e){Qa(e)}}try{Yr(Gr?.seed??E_(),Gr),lt=new d_({registry:hn,mods:Wh,audio:be,callbacks:{start:w_,resume:Ls,pause:As,save:nn,home:T_,inventory:Da,select:Vc,regenerate:P_,respawn:R_,mode:e=>{we||(J.mode=e,e==="creative"&&Se.dead&&Se.respawn(fn.getSpawn()),lt.updateMode(e),Me())},craft:e=>{e?J.craft(e):J.craftPlanks(),Me()},smelt:(e,n)=>{J.smelt(e,n),Me()},collectSmelt:e=>{J.collectSmelt(e),Me()},useItem:()=>{J.useSelected(),Me()},pickBlock:e=>{J.assignHotbar(e)&&(Me(),be.play("select"))},chestTransfer:(e,n)=>{fn.transfer(Us,J,e,n),Me()},closeModal:()=>{te!=="dead"&&(te==="inventory"||te==="chest"?Ls():lt.closeModal())}}}),fe=new Og({canvas:Ia,onPause:As,onInteract:()=>be.unlock(),onSelect:Vc,onAction:e=>{te==="playing"&&(e==="mine"&&jt.swing(),(e==="place"||e==="use")&&$h(),e==="drop"&&A_())},onInventory:()=>Da(),onFly:()=>{if(J.mode!=="creative")return lt.toast("飞行只在创造模式中开启");bt.flying=!bt.flying,bt.velocity.y=0,lt.toast(bt.flying?"飞行已开启 · 空格上升 / Ctrl 下降":"飞行已关闭")}}),Ti=new __({beforeOpen:()=>{te==="playing"&&As(),lt.closeModal(),fe.setActive(!1)},onStart:I_,onStop:L_,onResume:()=>{ni&&ti?Ls():(te="paused",lt.openModal("pause-modal"),document.getElementById("pause-description").textContent="正在同步房间世界，可等待连接恢复或离开房间")},onMessage:e=>{try{Sn?.receive(JSON.parse(e.msg),e.sendPlayerId)}catch{}},onState:e=>{if(!we)return;Sn?.setMembers(e?.room?.players||[]);const n=!!e?.roomConnected;ti&&!n&&(As(),lt.toast("房间连接中断，等待重新连接…")),!ti&&n&&(e.isOwner||(ni=!1,Sn?.resync()),lt.toast("连接已恢复，正在同步世界")),ti=n},onError:e=>lt.toast(e)});let s=performance.now();const t=setInterval(()=>{const e=performance.now(),n=Math.min((e-s)/1e3,1);s=e,!(!we||!ti)&&(document.hidden&&(Ue+=n),Sn?.tick(n,{...bt.snapshot(),walking:te==="playing"&&bt.walking},Ue))},100);document.addEventListener("keydown",e=>{e.code==="Escape"&&!e.repeat&&te==="syncing"&&Ti.open()}),lt.updateMode(J.mode),lt.updateWorld(Zt.seed,Fn),lt.setScreen("home"),Me(),document.getElementById("loading").hidden=!0,b_&&lt.toast("存档暂时无法读取，已准备新世界；开始后会尝试重新保存"),window.addEventListener("resize",()=>jt.resize()),window.addEventListener("pagehide",()=>{nn(),clearInterval(t),Ti?.dispose()}),document.addEventListener("visibilitychange",()=>{document.hidden&&nn()}),Ia.addEventListener("webglcontextlost",e=>{e.preventDefault(),As(),lt.toast("图形上下文已中断，请重新加载")}),Ka=requestAnimationFrame(Yh)}catch(s){Qa(s)}
